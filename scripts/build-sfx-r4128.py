#!/usr/bin/env python3
"""R4128·R4129 — 칼이 몸에 닿는 무게(몸통)와 적의 예고음·휘두름을 만든다.
 body-<재질>-<l|h><1|2>  타격음 아래에 섞는 몸통. 줄어드는 울림(코드) + 이미 갖고 있던 녹음에서 떼어 낸 결. 무게는 150~400Hz 에서 나온다(150Hz 아래는 걷어 낸다).
 tell-<갈래>-<1..4>       차오르다가 때리는 순간 끝나는 예고음. 길이 .4 .7 1.1 1.6초. 거꾸로 돌린 종·쇠 울림과 바람 결.
 swing-<l|h><1|2>         적이 휘두르는 바람 소리.
새로 사거나 만들어 달라고 한 소리는 없다(ElevenLabs 원본은 2026-11 에 이미 만든 것). 끝까지 실수(f32)로 다룬다.
사용: python3 scripts/build-sfx-r4128.py   (/mnt/project-files 의 원본, ffmpeg·numpy 필요). CI 는 index.json 의 해시만 대조한다."""
import numpy as np,subprocess,json,hashlib,pathlib
SR=44100;ROOT=pathlib.Path(__file__).resolve().parents[1];OUT=ROOT/'r96/runtime-text/assets/r4128/sfx';OUT.mkdir(parents=True,exist_ok=True)
MNT=pathlib.Path('/mnt/project-files');EL='ElevenLabs text-to-sound v2 로 2026-11 에 만들어 둔 원본(이번에 새로 만들지 않음) + 코드로 만든 울림'
run=lambda a,**k:subprocess.run(['ffmpeg','-v','error',*a],capture_output=True,check=True,**k).stdout
used={}
def raw(rel,ss=0,dur=None):
    p=MNT/rel;used[p.name]=hashlib.sha256(p.read_bytes()).hexdigest()
    x=np.frombuffer(run(['-i',str(p),'-ac','1','-ar',str(SR),'-f','f32le','-']),'<f4').astype(float);a=int(ss*SR);return x[a:a+int(dur*SR)] if dur else x[a:]
def band(x,lo,hi,w=.25):# 부드러운 띠 거르기(옥타브의 w 만큼 비탈)
    n=len(x)+4096;S=np.fft.rfft(x,n);f=np.maximum(np.fft.rfftfreq(n,1/SR),1);g=1/(1+np.exp(-np.log2(f/lo)/w*6))/(1+np.exp(np.log2(f/hi)/w*6));return np.fft.irfft(S*g,n)[:len(x)]
unit=lambda x:x/(np.sqrt((x**2).mean())+1e-12)
def fit(x,n):return np.pad(x,(0,max(0,n-len(x))))[:n]
def onset(x,pre=.004):i=int(np.argmax(np.abs(x)>=np.abs(x).max()*.25));return x[max(0,i-int(pre*SR)):]
rng=np.random.default_rng(4128);T=lambda s:np.arange(int(s*SR))/SR
def mode(t,f,d,drop=0,ph=0):return np.sin(2*np.pi*(f*t+f*drop*.03*(1-np.exp(-t/.03)))+ph)*np.exp(-t/d)
rows={}
def put(name,x,peak,fi,fo,meta):
    x=x.copy();n=len(x);ni=max(2,int(fi*SR));no=min(int(fo*SR),n-ni);x[:ni]*=np.sin(np.linspace(0,np.pi/2,ni))**2;x[-no:]*=np.cos(np.linspace(0,np.pi/2,no))**2;x*=10**(peak/20)/np.abs(x).max()
    o=OUT/(name+'.ogg');run(['-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libvorbis','-q:a','4','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact',str(o)],input=x.astype('<f4').tobytes())
    b=o.read_bytes();y=np.frombuffer(run(['-i',str(o),'-ac','1','-ar',str(SR),'-f','f32le','-']),'<f4').astype(float);S=np.abs(np.fft.rfft(y))**2;f=np.fft.rfftfreq(len(y),1/SR);sh=lambda l,h:round(float(S[(f>=l)&(f<h)].sum()/S.sum()),4)
    w=int(.03*SR);e=np.sqrt(np.convolve(y*y,np.ones(w)/w,'same')+1e-12);k=len(y)//3
    rows[name]={'path':f'assets/r4128/sfx/{name}.ogg',**meta,'origin':EL,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'clipped':int((np.abs(x)>=.999).sum()+(np.abs(y)>=.999).sum()),'duration':round(len(y)/SR,3),'peakDb':round(20*np.log10(np.abs(y).max()),2),
        'peakAt':round(float(e.argmax()/SR),3),'firstThirdDb':round(float(20*np.log10(e[:k].max()/e.max())),1),'lowShare150':sh(0,150),'body150to400':sh(150,400),'harshShare2to5k':sh(2000,5000)}

# ── 몸통 ── (울림: [높이, 잦아드는 시간, 크기], 결: (원본, 띠, 크기, 잦아드는 시간))
H='elevenlabs-r780';E='elevenlabs-r544/raw'
def find(n):
    c=sorted(p for p in MNT.glob(H+'/**/'+n+'.mp3'));return str(c[0].relative_to(MNT))
S3,K2,SLIME,MACH,SL2=find('slayer_3'),find('kill_2'),f'{E}/slime_hit_1.mp3',f'{E}/mach_hit_2.mp3',find('slayer_2')
KEEP={}
BODY={'flesh':([(215,.062,1),(292,.045,.55),(398,.028,.25)],.9,[(S3,170,700,.55,.07),(SLIME,600,1900,.22,.05)]),
 'metal':([(232,.06,1),(337,.085,.6),(561,.1,.2),(913,.09,.1)],.35,[(MACH,170,900,.5,.09),(K2,300,1500,.18,.05)]),
 'stone':([(198,.05,1),(263,.04,.7),(371,.03,.35)],.5,[(K2,170,800,.6,.07),(SL2,500,1500,.22,.035)]),
 'wood':([(238,.045,1),(377,.035,.55),(612,.024,.28)],.25,[(S3,180,900,.45,.045)]),
 'glass':([(246,.05,1),(352,.05,.5),(1120,.09,.14),(1580,.07,.08)],.3,[(K2,200,900,.4,.05)]),
 'shade':([(206,.09,1),(311,.08,.45)],.7,[(S3,170,600,.4,.09),(SLIME,500,1400,.12,.1)])}
for m,(modes,drop,tex) in BODY.items():
    for w,k,L in(('l',1,.2),('h',1.75,.34)):
        for v,r in((1,1.0),(2,1.055)):
            t=T(L);x=sum(a*mode(t,f*r*(.94 if w=='h' else 1),d*k,drop) for f,d,a in modes)
            if w=='h':x+=.35*np.roll(x,int(.021*SR))*(t>.021)# 센 한 방은 두 겹으로 눌린다
            x=unit(x)
            for s,lo,hi,a,d in tex:x+=a*unit(fit(band(onset(raw(s)),lo,hi),len(t))*np.exp(-t/(d*k)))
            if w=='h':KEEP[m,v]=x
            put(f'body-{m}-{w}{v}',band(x,165,2600),-6,.003,.06 if w=='l' else .12,{'use':'타격음 아래에 섞는 몸통','material':m,'weight':w,'source':'코드로 만든 울림 + '+', '.join(s.split('/')[-1] for s,*_ in tex)})

# ── 예고 ── 거꾸로 돌린 울림: 천천히 차오르다가 때리는 순간 끝난다
AT='elevenlabs-r546/raw/atk_slayer_1.mp3';BELL='elevenlabs-r1212/raw/amb_bell-1.mp3';CLANK='elevenlabs-r1212/raw/amb_clank-1.mp3';GUST='elevenlabs-r1212/raw/amb_gust-1.mp3'
def ring(t,R,fs,wob=0,long=2.6):# 끝(R)에서 거꾸로 센 울림
    u=np.maximum(0,R-t);return sum(a*np.sin(2*np.pi*f*(t+wob*np.sin(2*np.pi*5.5*t)/100)+i)*np.exp(-u/(R*d*long)) for i,(f,d,a) in enumerate(fs))
def tex(s,t,R,lo,hi):# 녹음을 거꾸로 돌려 결로 쓴다
    x=onset(raw(s))[:int(R*SR)];return unit(fit(np.concatenate([np.zeros(max(0,int(R*SR)-len(x))),x[::-1]]),len(t)) if np.abs(x).max()>0 else np.zeros(len(t)))
def rough(t,rate):return .62+.38*np.sin(2*np.pi*rate*t+1.7*np.sin(2*np.pi*3.1*t))
TELL={'blade':lambda t,R:unit(ring(t,R,[(612,.34,1),(947,.3,.75),(1466,.24,.4),(1930,.2,.18)],long=3.4))+.55*unit(band(tex(CLANK,t,R,0,0),450,1900)),
 'beast':lambda t,R:unit(band(np.sign(np.sin(2*np.pi*(96*t+22*t*t/R)))*rough(t,27)+.5*rng.standard_normal(len(t)),330,1150)*1.0)+.5*unit(band(rng.standard_normal(len(t)),500,1500)),
 'shade':lambda t,R:unit(ring(t,R,[(523,.36,1),(554,.34,.7),(831,.3,.45),(1245,.24,.25)],.6))+.5*unit(band(tex(BELL,t,R,0,0),400,1800))+.35*unit(band(rng.standard_normal(len(t)),600,1500)),
 'doom':lambda t,R:unit(ring(t,R,[(220,.4,.9),(330,.38,1),(466,.34,.8),(698,.3,.55),(1108,.24,.3)],.3))+.5*unit(band(tex(BELL,t,R,0,0),300,1600))+.3*unit(band(rng.standard_normal(len(t)),300,1100)),
 'shot':lambda t,R:unit(np.sin(2*np.pi*(520*t+260*t*t/R))+.55*np.sin(2*np.pi*(783*t+390*t*t/R)+.6)+.3*np.sin(2*np.pi*(1040*t+520*t*t/R)))+.4*unit(band(rng.standard_normal(len(t)),700,1900))}
NAMES={'blade':'코드 울림, amb_clank-1.mp3','beast':'코드로 만든 낮은 으르렁과 숨','shade':'코드 울림, amb_bell-1.mp3','doom':'코드 울림, amb_bell-1.mp3','shot':'코드로 만든 차오르는 음'}
RISES=[.4,.7,1.1,1.6];FLOOR={'blade':.42,'beast':.17,'shade':.3,'doom':.3,'shot':.15}# 앞쪽부터 들려야 피할 틈이 있다
for k,f in TELL.items():
    for i,R in enumerate(RISES):
        t=T(R+.09);env=np.where(t<R,(FLOOR[k]+(1-FLOOR[k])*np.clip(t/R,0,1)**1.7),np.maximum(0,1-(t-R)/.09)**1.5);put(f'tell-{k}-{i+1}',band(f(t,R)*env,200,2400),-9,.05,.05,{'use':'적의 예고음','rise':R,'source':NAMES[k]})

# ── 휘두름 ──
for w,L,lo,hi,r in(('l',.24,420,1900,1.0),('h',.36,230,1500,.8)):
    for v in(1,2):
        t=T(L);c=.09 if w=='l' else .13;sw=np.exp(-((t-c)/(.045 if w=='l' else .075))**2);x=unit(band(fit(raw(AT,.28),len(t)),lo,hi))+.9*unit(band(rng.standard_normal(len(t)),lo,hi*(.8+.1*v)));put(f'swing-{w}{v}',band(x*sw,lo,hi),-10,.012,.08,{'use':'적이 휘두르는 바람 소리','source':'atk_slayer_1.mp3 + 코드 바람'})
# ── 보스가 치는 둔한 소리(R4131) ── 센 몸통을 낮추고, 큰 팔이 지나가는 바람을 앞에 깐다. 영웅의 칼 소리(1kHz 위)와 헷갈리지 않게 낮은 데만
for m in('wood','flesh','metal','stone'):
    for v in(1,2):
        b=KEEP[m,v];n=int(.46*SR);k=(.86,.8)[v-1];b=unit(np.interp(np.arange(n)*k,np.arange(len(b)),b,right=0));t=T(.46)[:n];x=b+.22*unit(band(rng.standard_normal(n),200,620))*np.exp(-((t-.05)/.09)**2)
        put(f'blow-{m}-{v}',band(x,175,950),-7,.006,.16,{'use':'보스의 팔이나 무기가 영웅에게 닿는 둔한 소리','material':m,'source':f'body-{m}-h{v} 를 낮춘 것 + 코드 바람'})
(OUT/'index.json').write_text(json.dumps({'revision':'R4128','generator':'scripts/build-sfx-r4128.py','sources':used,'files':rows},ensure_ascii=False,indent=1)+'\n')
for k,v in rows.items():print(f"{k:16s}",v['bytes'],v['duration'],v['peakDb'],'꼭대기',v['peakAt'],'앞',v['firstThirdDb'],'낮',v['lowShare150'],'몸',v['body150to400'],'날',v['harshShare2to5k'],'잘림',v['clipped'])
print(len(rows),sum(v['bytes'] for v in rows.values()))
