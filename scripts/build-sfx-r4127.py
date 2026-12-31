#!/usr/bin/env python3
"""R4126·R4127 — 옛 다듬기(R542·R543·R544·R546)에서 찌그러진 효과음을 같은 원본으로 다시 다듬고, 몬스터 울음을 만든다.
까닭: 옛 도구는 첫 단계를 16비트로 적어서 1.0 을 넘은 꼭대기가 잘렸다(늑대 으르렁은 파형의 15% 가 찌그러짐). 여기서는 끝까지 실수(f32)로 다룬다.
자르는 자리·높이·거르기·페이드는 옛 표(ROWS)를 그대로 읽어 쓴다. 옛 파일은 지우지 않고 새 폴더에 적는다. 새로 사거나 만든 소리는 없다.
사용: python3 scripts/build-sfx-r4127.py   (/mnt/project-files 의 원본, ffmpeg·numpy 필요). CI 는 index.json 의 해시만 대조한다."""
import numpy as np,subprocess,json,hashlib,pathlib,re
SR=44100;ROOT=pathlib.Path(__file__).resolve().parents[1];OUT=ROOT/'r96/runtime-text/assets/r4127/sfx';OUT.mkdir(parents=True,exist_ok=True)
MNT=pathlib.Path('/mnt/project-files');USER='사용자 제공 효과음(2026-11-10 프로젝트 업로드)';EL='ElevenLabs text-to-sound v2 로 2026-11-10 생성(이번에 새로 만들지 않음)'
SRC={'r542':(MNT/'sfx-sources-r542',USER),'r543':(MNT/'sfx-sources-r542',USER),'r544':(MNT/'elevenlabs-r544/raw',EL),'r546':(MNT/'elevenlabs-r546/raw',EL)}
def old(r):
    t=(ROOT/f'scripts/build-sfx-{r}.py').read_text();i=t.index('\nROWS={');ns={}
    exec('A,S=-9,-9\n'+t[i:t.index('\ndef dec')],ns);return ns['ROWS']
run=lambda a:subprocess.run(['ffmpeg','-v','error',*a],capture_output=True,check=True).stdout
def cut(src,ss,dur,rate,hp,lp,dbl):
    af=f'aformat=sample_fmts=fltp,asetrate={int(SR*rate)},aresample={SR},'+','.join([f'highpass=f={hp}']*(2 if dbl else 1)+[f'lowpass=f={lp}']*(3 if dbl else 1))
    b=['-ss',str(ss),'-t',str(dur),'-i',str(src),'-ar',str(SR),'-ac','1','-af',af]
    x=np.frombuffer(run(b+['-c:a','pcm_f32le','-f','f32le','-']),'<f4').astype(float);i=np.frombuffer(run(b+['-c:a','pcm_s16le','-f','s16le','-']),'<i2')
    return x,int((np.abs(i.astype(int))>=32767).sum())
def shape(x,fi,fo,peak,lift=1):
    x=x.copy();n=len(x)
    if lift<1:# 울음 뒤쪽을 살린다: 큰 데는 그대로, 작아진 데만 최대 10dB
        w=int(.03*SR);e=np.sqrt(np.convolve(x*x,np.hanning(w)/np.hanning(w).sum(),'same')+1e-9);x*=np.minimum(10**.5,(e/e.max())**(lift-1))
    ni=max(2,int(fi*SR));no=min(int(fo*SR),n-ni);x[:ni]*=np.sin(np.linspace(0,np.pi/2,ni))**2;x[-no:]*=np.cos(np.linspace(0,np.pi/2,no))**2
    return np.concatenate([x*10**(peak/20)/np.abs(x).max(),np.zeros(int(.012*SR))])
rows={}
def put(name,x,meta):
    o=OUT/(name+'.ogg');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libvorbis','-q:a','5','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact',str(o)],input=x.astype('<f4').tobytes(),check=True)
    b=o.read_bytes();y=np.frombuffer(run(['-i',str(o),'-ac','1','-ar',str(SR),'-f','f32le','-']),'<f4').astype(float);S=np.abs(np.fft.rfft(y))**2;f=np.fft.rfftfreq(len(y),1/SR)
    rows[name]={'path':f'assets/r4127/sfx/{name}.ogg',**meta,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'clipped':int((np.abs(x)>=.999).sum()+(np.abs(y)>=.999).sum()),'duration':round(len(y)/SR,3),'peakDb':round(20*np.log10(np.abs(y).max()),2),
        'lowShare150':round(float(S[f<150].sum()/S.sum()),4),'harshShare2to5k':round(float(S[(f>=2000)&(f<5000)].sum()/S.sum()),4)}
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
LONG={'growl-1':160,'growl-2':130,'growl-3':175}# 0.55초에서 잘라 내던 뒤쪽 여운까지, 웅웅거리는 낮은 데는 더 걷는다(고역통과 Hz)
for r,(d,origin) in SRC.items():
    for k,v in old(r).items():
        src=d/(v[0] if v[0].endswith('.mp3') else v[0]+'.mp3');ss,dur=v[1],v[2];rate,(hp,lp,fi,fo,peak)=(1.0,v[3:8]) if r=='r542' else (v[3],v[4:9]);dbl=r in('r544','r546')
        _,bad=cut(src,ss,dur,rate,hp,lp,dbl)
        if not bad:continue
        if k in LONG:dur,fo,hp=.8,.4,LONG[k]
        x,_=cut(src,ss,dur,rate,hp,lp,dbl)
        put(f'{r}-{k}',shape(x,fi,min(fo,dur/rate*.7),peak),{'replaces':f'assets/{r}/sfx/{k}.ogg','oldClipped':bad,'source':src.name,'origin':origin,'sourceSha256':sha(src),'trim':[ss,dur],'rate':rate})
#  울음: (원본, 시작, 길이, 높이, 고역통과, 저역통과, 페이드인, 페이드아웃, 피크, 뒤쪽 살리기, 쓰임)
W,G,D='wolf_growl_3.mp3','goblin_vocalizations_1.mp3','devil_roar_1.mp3'
CRY={'howl-1':(W,0,1.03,1.0,175,3400,.03,.22,-9,.65,'늑대·사냥개 하울링'),'howl-2':(W,0,1.03,.92,165,3200,.03,.24,-9,.65,'하울링, 조금 낮게'),'howl-3':(W,0,1.03,1.09,185,3500,.03,.2,-9,.65,'하울링, 조금 높게'),
 'fox-1':(W,0,1.03,1.32,140,3600,.02,.2,-10,.7,'여우 울음, 높고 짧게'),'fox-2':(W,0,1.03,1.45,150,3700,.02,.2,-10,.7,'여우 울음 변주'),
 'goblin-1':(G,.12,.92,.92,150,3600,.02,.18,-10,1,'고블린 외침'),'goblin-2':(G,1.0,.72,.97,150,3600,.03,.25,-10,1,'고블린 외침 변주'),
 'demon-1':(D,0,.95,1.08,110,3200,.03,.4,-10,1,'뿔·염소머리 악마의 포효'),'demon-2':(D,1.56,.68,.92,110,3000,.03,.3,-10,1,'악마의 포효 변주')}
for k,(f,ss,dur,rate,hp,lp,fi,fo,peak,lift,use) in CRY.items():
    s=SRC['r542'][0]/f;x,_=cut(s,ss,dur,rate,hp,lp,False);put(k,shape(x,fi,fo,peak,lift),{'use':use,'source':f,'origin':USER,'sourceSha256':sha(s),'trim':[ss,dur],'rate':rate,'lift':lift})
(OUT/'index.json').write_text(json.dumps({'revision':'R4127','generator':'scripts/build-sfx-r4127.py','files':rows},ensure_ascii=False,indent=1)+'\n')
for k,v in rows.items():print(f"{k:20s}",v['bytes'],v['duration'],v['peakDb'],'낮',v['lowShare150'],'날',v['harshShare2to5k'],'옛 잘림',v.get('oldClipped','-'),'지금',v['clipped'])
print(len(rows),sum(v['bytes'] for v in rows.values()))
