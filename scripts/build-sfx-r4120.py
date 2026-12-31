#!/usr/bin/env python3
"""R4124 보스 소리(무너짐·국면·무거운 발걸음) — OpenGameArt CC0 녹음을 섞고 다듬는다. 코드로 만든 파형은 쓰지 않는다.
사용: python3 -I scripts/build-sfx-r4120.py <묶음을 풀어 둔 폴더>   (폴더 안 어디에 있든 파일 이름으로 찾는다)  필요: ffmpeg, numpy
기준: docs/sound-rules.md (150Hz 아래 8% 이하, 2~5kHz 35% 이하, 올라오는 시간 5ms 이상, 피크 -6~-14.5dB, 보스 길이 상한 1.7초)."""
import hashlib,json,pathlib,subprocess,sys
import numpy as np
ROOT=pathlib.Path(__file__).resolve().parents[1];OUT=ROOT/'r96/runtime-text/assets/r4120/sfx';OUT.mkdir(parents=True,exist_ok=True);SRC=pathlib.Path(sys.argv[1]);SR=44100
OGA='https://opengameart.org/content/'
PACK={'wm':('100 CC0 metal and wood SFX','rubberduck',OGA+'100-cc0-metal-and-wood-sfx'),'v2':('100 CC0 SFX #2','rubberduck',OGA+'100-cc0-sfx-2'),'rpg':('80 CC0 RPG SFX','rubberduck',OGA+'80-cc0-rpg-sfx'),'th':('Thwack Sounds','Jordan Irwin (AntumDeluge)',OGA+'thwack-sounds')}
used=[]
def load(pack,name,rate=1.0):
    p=next(q for q in sorted(SRC.rglob(name)) if not q.name.startswith('._'));used.append((pack,name,hashlib.sha256(p.read_bytes()).hexdigest()))
    af=f'asetrate={int(SR*rate)},aresample={SR}';y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar',str(SR),'-af',af,'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
    y=y/(np.abs(y).max()+1e-9);return y[max(0,int(np.argmax(np.abs(y)>.3))-int(.006*SR)):]  # 앞의 빈 곳을 자른다(발걸음이 늦게 들리지 않게)
def filt(y,lo=None,hi=None,order=4):
    X=np.fft.rfft(y,len(y)*2);f=np.fft.rfftfreq(len(y)*2,1/SR);H=np.ones_like(f)
    if lo:H/=np.sqrt(1+(lo/np.maximum(f,1))**(2*order))
    if hi:H/=np.sqrt(1+(f/hi)**(2*order))
    return np.fft.irfft(X*H)[:len(y)]
def put(mix,y,at,g):
    i=int(at*SR);n=min(len(y),len(mix)-i)
    if n>0:mix[i:i+n]+=y[:n]*g
def fade(y,a,r):
    n=len(y);e=np.ones(n);A=max(1,int(a*SR));B=int(r*SR);e[:A]=.5-.5*np.cos(np.pi*np.arange(A)/A);e[n-B:]*=.5+.5*np.cos(np.pi*np.arange(B)/B);return y*e
def stat(y):
    X=np.abs(np.fft.rfft(y))**2;f=np.fft.rfftfreq(len(y),1/SR);T=X.sum()+1e-12;e=np.abs(y);pk=e.max();on=np.argmax(e>=pk*.1);top=np.argmax(e>=pk*.9)
    return dict(peakDb=round(float(20*np.log10(pk)),2),low150=round(float(X[f<150].sum()/T),3),mid2k5k=round(float(X[(f>2000)&(f<5000)].sum()/T),3),onsetMs=round(float(top-on)/SR*1000,1),duration=round(len(y)/SR,3))
files={}
def save(name,mix,peak,lo=130,hi=4200,a=.012,r=.25):
    global used
    y=filt(filt(mix,lo,None,5),None,hi);y=fade(y,a,r);y*=10**(peak/20)/np.abs(y).max();p=OUT/(name+'.ogg')
    subprocess.run(['ffmpeg','-v','error','-y','-f','f64le','-ar',str(SR),'-ac','1','-i','-','-c:a','libvorbis','-q:a','4','-fflags','+bitexact','-flags:a','+bitexact','-map_metadata','-1',str(p)],input=y.astype('<f8').tobytes(),check=True)
    b=p.read_bytes();back=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float)
    src=[dict(file=n,sha256=h,pack=PACK[k][0],author=PACK[k][1],page=PACK[k][2],license='CC0-1.0') for k,n,h in dict.fromkeys(used)];used=[]
    files[name]=dict(path='assets/r4120/sfx/'+name+'.ogg',bytes=len(b),sha256=hashlib.sha256(b).hexdigest(),**stat(back),sources=src);print(name,stat(back),len(b))
Z=lambda s:np.zeros(int(s*SR))
# 무너짐: 천둥의 몸통을 바탕에 깔고, 느리게 늘인 쇠·나무 부딪힘이 두 번, 돌 부스러기가 흩어진다
for i,(a,b,s1,s2,ra) in enumerate([('metal_slam_01.ogg','wood_slam_02.ogg','stones_01.ogg','stones_03.ogg',.62),('wood_slam_03.ogg','metal_sheet_06.ogg','stones_04.ogg','stones_02.ogg',.7)],1):
    m=Z(1.68);put(m,filt(load('v2','sfx100v2_thunder_01.ogg',1.35),140,1200),0,.8);put(m,load('wm',a,ra),.02,.95);put(m,load('wm',b,ra*.9),.34,.6)
    put(m,filt(load('rpg',s1,.7),200,2600),.2,.34);put(m,filt(load('rpg',s2,.62),200,2200),.62,.28);save(f'boss-fall-{i}',m,-7.5,hi=3400,r=.6)
# 국면: 뒤집은 천둥이 부풀어 오르다가 한 번 크게 부딪히고 돌이 튄다
for i,(a,s1,ra,sw) in enumerate([('metal_slam_01.ogg','stones_04.ogg',.8,1.5),('wood_slam_03.ogg','stones_01.ogg',.85,1.7)],1):
    m=Z(1.5);t=filt(load('v2','sfx100v2_thunder_01.ogg',sw),180,1600)[:int(.62*SR)][::-1];t=t*np.linspace(0,1,len(t))**1.6;put(m,t,0,.75);put(m,load('wm',a,ra),.56,1.0);put(m,filt(load('v2','sfx100v2_thunder_01.ogg',1.6),160,1300),.6,.5);put(m,filt(load('rpg',s1,.75),200,2600),.7,.3)
    save(f'boss-turn-{i}',m,-8.5,hi=3400,r=.4)
# 무거운 발걸음: 둔한 부딪힘 + 발밑 돌가루
for i,(a,s1,ra) in enumerate([('wood_slam_01.ogg','stones_04.ogg',.72),('wood_slam_04.ogg','stones_01.ogg',.8),('wood_slam_02.ogg','stones_04.ogg',.5),('wood_slam_01.ogg','stones_01.ogg',.6)],1):
    m=Z(.52);put(m,load('wm',a,ra),.0,1.0);put(m,filt(load('th','thwack-06.wav',.8),150,1200),.03,.45);put(m,filt(load('rpg',s1,.8),250,2400),.05,.2);save(f'boss-step-{i}',m,-9.5,lo=140,hi=2600,a=.022,r=.18)
(OUT/'index.json').write_text(json.dumps(dict(schema='storyworld.r4120.sfx/v1',note='OpenGameArt CC0 녹음을 섞어 다듬음(scripts/build-sfx-r4120.py). 귀로 듣는 검증은 하지 못함.',checked='2026-12-31',files=files),ensure_ascii=False,indent=1)+'\n')
