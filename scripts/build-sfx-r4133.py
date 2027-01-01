#!/usr/bin/env python3
"""R4133 — 소리가 없던 재해 16종의 소리. 이미 갖고 있던 녹음(ElevenLabs 로 2026-11 에 만들어 둔 원본)과 코드로 만든 결만 섞는다. 새로 사거나 만들어 달라고 한 소리는 없다.
재생 사슬의 길이 상한이 1.2초(special)라 모두 1.18초 아래로 만들고, 가장 센 때(peakAt)를 적어 두면 게임이 재해가 닿는 순간에 그때를 맞춘다.
끝까지 실수(f32)로 다룬다. 사용: python3 scripts/build-sfx-r4133.py (/mnt/project-files 의 원본, ffmpeg·numpy 필요). CI 는 index.json 의 해시만 대조한다."""
import numpy as np,subprocess,json,hashlib,pathlib,importlib.util,sys
ROOT=pathlib.Path(__file__).resolve().parents[1];RT=ROOT/'r96/runtime-text';DIR='assets/r4133/sfx/';OUT=RT/DIR;OUT.mkdir(parents=True,exist_ok=True);MNT=pathlib.Path('/mnt/project-files')
spec=importlib.util.spec_from_file_location('audit',ROOT/'scripts/audit-sfx-r1049.py');A=importlib.util.module_from_spec(spec);spec.loader.exec_module(A)
SR=44100;run=lambda a,**k:subprocess.run(['ffmpeg','-v','error',*a],capture_output=True,check=True,**k).stdout
dec=lambda p:np.frombuffer(run(['-i',str(p),'-ac','1','-ar',str(SR),'-f','f32le','-']),'<f4').astype(float)
R12,R54='elevenlabs-r1212/raw','elevenlabs-r544/raw';used={};memo={}
def raw(name,d=R12):
    p=MNT/d/(name+'.mp3')
    if not p.exists():p=sorted(MNT.glob(d.split('/')[0]+'/**/'+name+'.mp3'))[0]
    if p not in memo:memo[p]=dec(p)
    used[p.name]=hashlib.sha256(p.read_bytes()).hexdigest();return memo[p]
def band(x,lo,hi,w=.25):
    n=len(x)+4096;S=np.fft.rfft(x,n);f=np.maximum(np.fft.rfftfreq(n,1/SR),1);g=1/(1+np.exp(-np.log2(f/lo)/w*6))/(1+np.exp(np.log2(f/hi)/w*6));return np.fft.irfft(S*g,n)[:len(x)]
unit=lambda x:x/(np.sqrt((x**2).mean())+1e-12)
def fit(x,n):return np.pad(x,(0,max(0,n-len(x))))[:n]
def onset(x,pre=.004):i=int(np.argmax(np.abs(x)>=np.abs(x).max()*.25));return x[max(0,i-int(pre*SR)):]
def speed(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def at(x,s,n):i=int(s*SR);return fit(np.concatenate([np.zeros(max(0,i)),x[max(0,-i):]]),n)# x 를 s 초에 놓는다
def loud(x,sec):# 가장 센 sec 초를 골라낸다
    n=int(sec*SR);e=np.cumsum(x*x);i=int(np.argmax(e[n:]-e[:-n])) if len(x)>n+1 else 0;return fit(x[i:],n)
rng=np.random.default_rng(4133);noise=lambda n:rng.standard_normal(n);T=lambda s:np.arange(int(s*SR))/SR
def swell(t,p,a=2.2,d=.3):return np.where(t<p,.16+.84*np.clip(t/p,0,1)**a,np.exp(-(np.maximum(0,t-p))/d))# p 초까지 차오르고 d 로 잦아든다
def hitenv(t,p,d):return np.where(t<p,0,np.exp(-np.maximum(0,t-p)/d)*np.sin(np.pi/2*np.clip((t-p)/.012,0,1))**2)
def rev(name,d,t,p,sec):# 거꾸로 돌려 p 에서 끝난다
    x=loud(onset(raw(name,d)),sec)[::-1];return unit(at(x,p-len(x)/SR,len(t)))

def blizzard(v,t,p):
    n=len(t);g=band(loud(raw(f'amb_gust-{v}'),len(t)/SR+.001)[:n],260,1500);x=unit(g*swell(t,p,1.3,.38))+.8*unit(band(noise(n),420,1500)*swell(t,p,1.6,.3));ice=onset(raw(f'glass_hit_{v}',R54));return x+.75*unit(at(band(speed(ice,.86),700,2600),p-.01,n)*hitenv(t,p-.01,.16))
def poison(v,t,p):
    n=len(t);h=unit(band(noise(n),420,1700)*swell(t,p,1.1,.34)*(1+.35*np.sin(2*np.pi*(9+2*v)*t)));b=sum(at(band(onset(speed(raw(f'slime_hit_{1+(i+v)%3}',R54),.8+.13*i)),220,1100)*(.9-.12*i),p+.02+.17*i,n) for i in range(5));return h+.85*unit(b)
def bomb(v,t,p):
    n=len(t);b=band(speed(onset(raw(f'amb_boom-{v}')),1.5),170,1300);return unit(at(b,p-.004,n)*hitenv(t,p-.004,.3))+.8*unit(band(noise(n),240,1500)*hitenv(t,p,.13))+.35*unit(band(noise(n),500,1900)*(rng.random(n)>.9985).astype(float).cumsum()%2*hitenv(t,p+.1,.3))
def flood(v,t,p):
    n=len(t);w=loud(raw('water','elevenlabs-r664'),len(t)/SR+.4*v)[int(.4*(v-1)*SR):];return unit(fit(band(w,200,1500),n)*swell(t,p,1.5,.36))+.9*unit(band(noise(n),260,1300)*swell(t,p,2.1,.28))+.5*unit(at(band(onset(raw(f'slime_death_{v}',R54)),240,1300),p-.02,n)*hitenv(t,p-.02,.3))
def wisp(v,t,p):
    n=len(t);w=rev(f'amb_whisper-{v}',R12,t,p+.05,.75);f=470*(1+.05*v)*(1+.25*np.clip(t/p,0,1)**2);ph=2*np.pi*np.cumsum(f)/SR;s=(np.sin(ph+.5*np.sin(2*np.pi*5.5*t))+.5*np.sin(1.502*ph))*swell(t,p,1.8,.14);return unit(band(w,350,1800)*swell(t,p,1.4,.12))+.38*unit(s)+.8*unit(band(noise(n),350,1500)*swell(t,p,2.6,.13))
def nukerise(v,t,p):
    n=len(t);return unit(band(noise(n),240,1000)*swell(t,p,2.4,.05))+.7*rev('amb_boom-3',R12,t,p,1.0)*swell(t,p,1.2,.05)+.5*unit(band(noise(n),600,1800)*swell(t,p,3.5,.04))
def nuke(v,t,p):
    n=len(t);b=band(speed(onset(raw('amb_boom-4')),1.35),165,1000);return unit(at(b,p-.004,n)*hitenv(t,p-.004,.6))+.9*unit(band(noise(n),200,1100)*hitenv(t,p,.4)*(1+.3*np.sin(2*np.pi*7*t)))+.5*unit(band(noise(n),300,1700)*hitenv(t,p,.09))
def bloodrain(v,t,p):
    n=len(t);x=np.zeros(n)
    for i in range(13):x+=at(band(onset(speed(raw(f'amb_drip-{1+i%4}'),.62+.05*((i*7+v*3)%9))),240,1700),.05+i*.078+rng.random()*.03,n)*(.5+.5*rng.random())
    for i in range(5):x+=.9*at(band(onset(speed(raw(f'slime_hit_{1+(i+v)%3}',R54),1.15+.1*i)),260,1300),.1+i*.19,n)*.5
    return unit(x*swell(t,p,.7,.5))+.45*unit(band(noise(n),350,1500)*swell(t,p,.7,.5))
def eclipse(v,t,p):
    n=len(t);u=np.maximum(0,p-t);r=sum(a*np.sin(2*np.pi*f*t+i) for i,(f,a) in enumerate([(247,1),(262,.8),(370,.7),(392,.6),(554,.45)]))*np.exp(-u/.33)*np.where(t<p,1,np.exp(-np.maximum(0,t-p)/.1));return .6*unit(r)+1.15*unit(band(noise(n),220,1000)*swell(t,p,1.9,.11))+.6*rev('amb_bell-2',R12,t,p,.8)*np.where(t<p,1,0)+.8*unit(band(noise(n),200,800)*hitenv(t,p-.01,.1))
def filth(v,t,p):
    n=len(t);x=unit(at(band(onset(speed(raw(f'slime_death_{v}',R54),.9)),200,1300),p-.006,n)*hitenv(t,p-.006,.34));b=sum(at(band(onset(speed(raw(f'slime_hit_{1+(i+v)%3}',R54),.7+.1*i)),200,900),.01+i*.05,n)*.35 for i in range(3));return x+.25*unit(b)+.6*unit(band(noise(n),280,1300)*hitenv(t,p,.16))
def plague(v,t,p):
    n=len(t);x=unit(at(band(onset(speed(raw(f'slime_hit_{v}',R54),.78)),220,1400),p-.006,n)*hitenv(t,p-.006,.14));return x+.6*unit(band(noise(n),300,1500)*swell(t,p+.01,1,.16)*(1+.6*np.sin(2*np.pi*31*t)))+.35*unit(at(band(onset(speed(raw(f'slime_death_{v}',R54),1.3)),300,1300),p+.1,n)*hitenv(t,p+.1,.2))
def confuse(v,t,p):
    n=len(t);a=noise(n);r=3.2+1.6*t/p;m=.5+.5*np.sin(2*np.pi*np.cumsum(r)/SR+v);x=band(a,300,800)*m+band(a,800,1700)*.6*(1-m);f=390*(1+.12*np.sin(2*np.pi*np.cumsum(r)/SR))*(1+.04*v);ph=2*np.pi*np.cumsum(f)/SR;return unit(x*swell(t,p,1.3,.2))+.32*unit((np.sin(ph)+.7*np.sin(1.06*ph+1)+.4*np.sin(1.49*ph))*swell(t,p,1.3,.22))+.35*rev(f'amb_whisper-{v+1}',R12,t,p+.03,.6)*swell(t,p,1,.15)
def mirage(v,t,p):
    n=len(t);return unit(band(rev(f'amb_whisper-{v+2}',R12,t,p+.06,.9),350,1800)*swell(t,p,1,.12))+.5*rev(f'amb_chime-{v}',R12,t,p,.85)*np.where(t<p,1,0)+.8*unit(band(noise(n),400,1700)*swell(t,p,2.8,.1))
def dread(v,t,p,big=0):
    n=len(t);h=band(speed(onset(raw(f'amb_heart-{v}')),1.9 if not big else 1.65),165,900);d=.16 if not big else .3;k=sum(a*np.sin(2*np.pi*f*t)*hitenv(t,p,.05*(1+big)) for f,a in((196,1),(262,.6),(341,.4)));x=.7*unit(at(h,p-.006,n)*hitenv(t,p-.006,d))+.6*unit(k)+1.15*unit(band(noise(n),190,900)*hitenv(t,p,.06*(1+big)))
    return x+.35*unit(at(x,.17,n)*hitenv(t,p+.16,.09))+(.5*unit(band(noise(n),250,1000)*hitenv(t,p,.35)) if big else 0)
def timeslip(v,t,p):
    n=len(t);x=np.zeros(n);g=.17;s=p
    while s>.02:x+=at(band(loud(onset(raw(f'amb_tick-{v}')),.09),400,2300),s-.01,n)*(.35+.65*(s/p));s-=g;g*=.86 if g>.07 else 1
    return .9*unit(x)+.5*rev(f'kairo_chime-{v}',R12,t,p,.8)*np.where(t<p,1,np.exp(-np.maximum(0,t-p)/.08))+unit(band(noise(n),400,1500)*swell(t,p,2.5,.13))
def overload(v,t,p):
    n=len(t);z=(rng.random(n)>.9965).astype(float)*rng.choice([-1,1],n);b=band(np.sign(np.sin(2*np.pi*(118+5*v)*t+3*np.sin(2*np.pi*23*t)))*(.6+.4*noise(n)),330,1700);return unit(band(z,400,2200)*hitenv(t,p,.25))+.8*unit(b*hitenv(t,p,.17))+.45*unit(at(band(onset(raw(f'amb_glitch-{v}')),350,2000),p-.006,n)*hitenv(t,p-.006,.25))+.6*unit(band(noise(n),300,1500)*hitenv(t,p,.05))
def brand(v,t,p):
    n=len(t);s=band(loud(raw(f'burn-{v}','elevenlabs-r972'),len(t)/SR+.001)[:n],350,1900);e=np.sqrt(np.convolve(s*s,np.ones(4410)/4410,'same')+1e-9);return .8*unit(fit(s/e,n)*swell(t,p,2.2,.16))+.55*rev(f'amb_clank-{v}',R12,t,p,.7)*np.where(t<p,1,0)+unit(band(noise(n),350,1600)*swell(t,p,2.6,.15))+.9*unit(at(band(onset(raw(f'amb_clank-{v+1}')),300,1500),p-.006,n)*hitenv(t,p-.006,.12))
# 이름: (만드는 법, 길이, 가장 센 때, 장수, 설명)
MAKE={'blizzard':(blizzard,1.15,.32,2,'눈바람이 몰아치고 얼음이 깨짐'),'poison':(poison,1.15,.16,2,'독안개가 새어 나오고 끓음'),'bomb':(bomb,1.1,.03,2,'폭발'),'flood':(flood,1.18,.7,2,'물이 밀려와 부딪침'),'wisp':(wisp,1.0,.7,3,'도깨비불이 숨소리처럼 날아듦'),
 'nukeRise':(nukerise,1.15,1.05,1,'핵폭발 앞의 차오름'),'nuke':(nuke,1.18,.03,1,'핵폭발'),'bloodrain':(bloodrain,1.15,.5,3,'굵은 피가 쏟아짐'),'eclipse':(eclipse,1.15,.85,1,'빛이 사라지며 내려앉음'),'filth':(filth,.95,.12,3,'오물이 솟구침'),'plague':(plague,.7,.06,3,'고름집이 터짐'),
 'confuse':(confuse,.85,.55,2,'빙글빙글 도는 바람'),'mirage':(mirage,1.1,.85,2,'거꾸로 도는 속삭임'),'dread':(dread,.5,.03,2,'가까운 심장 박동'),'dreadBig':(lambda v,t,p:dread(v,t,p,1),.9,.03,1,'마지막 큰 박동'),'timeslip':(timeslip,1.05,.8,2,'빨라지는 시계 소리가 거꾸로 감김'),'overload':(overload,.8,.03,2,'전기가 튐'),'brand':(brand,1.1,.8,2,'낙인이 달아올라 찍힘')}
def tone(y):
    y=band(y,150,3600);n=max(len(y),SR);e=np.abs(np.fft.rfft(y*np.hanning(len(y)),n))**2;b=np.bincount((np.fft.rfftfreq(n,1/SR)//40).astype(int),e);return round(float(np.sort(b)[-3:].sum()/b.sum()),3)
only=sys.argv[1:];files=[] if not only else [f for f in json.load(open(OUT/'index.json'))['files'] if f['name'] not in only]
for name,(fn,L,p,count,why) in MAKE.items():
    if only and name not in only:continue
    rng=np.random.default_rng(4133+sum(map(ord,name)))
    for v in range(1,count+1):
        used.clear();t=T(L);x=band(fn(v,t,p),175,2600);ni,no=int(.008*SR),int(min(.14,L*.25)*SR);x[:ni]*=np.sin(np.linspace(0,np.pi/2,ni))**2;x[-no:]*=np.cos(np.linspace(0,np.pi/2,no))**2;gain=.3/np.abs(x).max();o=OUT/f'{name}-{v}.ogg';kind='r4133'+name[0].upper()+name[1:]
        for _ in range(6):# 재생 사슬을 지난 뒤의 꼭대기를 -11dB 로
            y=np.clip(x*gain,-.98,.98);run(['-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libvorbis','-q:a','4','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact',str(o)],input=y.astype('<f4').tobytes())
            m=A.measure({'kind':kind,'cat':'보스','sub':'','role':'special','reach':'쓰임','path':DIR+o.name,'remapTo':None},{},{})
            if 'error' in m:sys.exit(m['error'])
            if abs(m['peakDb']+11)<.6:break
            gain*=10**((-11-m['peakDb'])/20)
        z=dec(o);w=int(.03*SR);e=np.sqrt(np.convolve(z*z,np.ones(w)/w,'same')+1e-12);S=np.abs(np.fft.rfft(z))**2;f=np.fft.rfftfreq(len(z),1/SR);b=o.read_bytes()
        row={'name':name,'kind':kind,'path':DIR+o.name,'use':why,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'sources':dict(used) or {'code':'코드로 만든 결'},'origin':'ElevenLabs text-to-sound v2 로 2026-11 에 만들어 둔 원본(이번에 새로 만들지 않음) + 코드로 만든 결','dur':round(len(z)/SR,3),'peakAt':round(float(e.argmax()/SR),3),
            **{k:float(m[k]) for k in('peakDb','riseMs','low150','harsh')},'violations':m['violations'],'tone':tone(z),'clipped':int((np.abs(y)>=.979).sum()+(np.abs(z)>=.999).sum()),'endDb':round(float(20*np.log10((np.abs(z[-int(.005*SR):]).max()+1e-9)/np.abs(z).max())),1)}
        files.append(row);print(o.name,{k:row[k] for k in('bytes','dur','peakAt','peakDb','riseMs','low150','harsh','tone','clipped','endDb','violations')},'body150_400',round(float(S[(f>150)&(f<400)].sum()/S.sum()),2),flush=True)
order=list(MAKE);files.sort(key=lambda f:(order.index(f['name']),f['path']));(OUT/'index.json').write_text(json.dumps({'revision':'R4133','generator':'scripts/build-sfx-r4133.py','files':files},ensure_ascii=False,indent=1)+'\n');print(len(files),sum(f['bytes'] for f in files))
