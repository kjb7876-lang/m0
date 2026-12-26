"""R2403 재해 시트 가운데 불·연기·가스: fluid.py 로 실제 흐름을 계산해 찍고, 먹빛 단계와 테를 입힌다. /tmp/bv/bin/python simfx.py <출력> <이름,…>"""
import os,sys,math
from disasters import *
from fluid import *
SOOT=[(0,'#0a0807'),(.22,'#231c18'),(.45,'#4d4138'),(.7,'#85766a'),(1,'#cdbfae')]; HOT=[(0,'#2a0805'),(.16,'#7a1c0c'),(.36,'#cf4416'),(.6,'#f58a34'),(.82,'#ffc870'),(1,'#fff1c6')]
def ink(li,he,a,smoke=SOOT,hot=HOT,hk=1.,gain=1.25,cut=.06,W=0,H=0,al=1.):
    """빛·열·가림 → 칸 그림. 가장자리는 조여 또렷하게"""
    C=Cell(W,H); m=smooth(cut,cut+.5,a); c=ramp(np.clip(li*gain,0,1),smoke); h=np.clip(he*hk,0,1)[...,None]; k=smooth(.06,.3,h); C.rgb=(c*(1-k)+ramp(np.clip(he*hk,0,1),hot)*k)*m[...,None]; C.a=m; C.rgb*=al; C.a=C.a*al; return C
def blast(W,H,ax,ay,N):
    U=26; g=Gas((116,116,112),U,3); R=g.r; n1=g.noise(9); out=[]; px=W*.46/1.6
    B=[(0,0,.35,.42)]+[(math.cos(a)*.42,math.sin(a)*.42,.22,.3) for a in np.arange(7)/7*TAU+R.uniform(-.2,.2,7)]
    for (x,y,z,r) in B:
        d=np.sqrt((g.x-x)**2+(g.y-y)**2+(g.z-z)**2); m=np.clip((r*(.7+.75*n1)-d)/.12,0,1); g.h=np.maximum(g.h,m*1.35); g.d=np.maximum(g.d,m*.9)
    rr=np.sqrt(g.x**2+g.y**2+(g.z-.2)**2); src=np.exp(-(rr/.34)**2)*(.3+1.4*g.noise(8))
    def up(s,dt): s.V[2]+=dt*U*9*np.exp(-(rr/.5)**2)*(s.t<.2)
    shots=[.03,.07,.12,.18,.25,.33,.42,.52,.63,.75,.88,1.02,1.17,1.33,1.5,1.7]; i=0
    while i<N:
        g.step(.0165,buoy=9,weight=.6,conf=.7,cool=.9 if g.t<.2 else 2.6,fade=.2 if g.t<1 else 1.3,drag=1.4,force=up,src=src*46*max(0,1-g.t/.17),turb=26)
        if g.t>=shots[i]:
            li,he,a=render(g,W*2,H*2,ax,ay,px*2,sig=.3,glow=.42); out.append((i,li,he,a)); i+=1
    res=[]
    for i,li,he,a in out:
        u=(i+.5)/N; f=1-smooth(.7,1,u); x,y,r,t=gr(W,H,ax,ay,W*.46); C=ink(li,he,a,W=W,H=H,hk=1.15,gain=.86,al=f); G=Cell(W,H); s=smooth(.98,.35,r+(noise(691,t/TAU*4,r*.5,5)-.5)*.4)*min(1,u*8); G.over(ramp(s,[(0,ROCK[1]),(1,'#060404')]),s*.8*f); crack(G,x,y,np.random.default_rng(28),11,.9*min(1,.4+u*5),FIRE,f*(1-smooth(.3,.7,u)),.5,.011)
        G.rgb=C.rgb+G.rgb*(1-C.a[...,None]); G.a=C.a+G.a*(1-C.a); R=np.random.default_rng(27)
        for j in range(22 if i>1 else 0):
            b=-np.pi*R.uniform(.04,.96); v=R.uniform(.6,1.2); q=min(1,u*1.25); k=1-(1-q)**2; qx,qy=np.cos(b)*v*k*.86,np.sin(b)*v*k*.9-.1+q*q*.78; s=R.uniform(.025,.055)*(1-q*.35)
            if qy<.1: shard(G,x,y,qx,qy,b+q*7*(1 if j&1 else -1),-s,s*1.1,s*.6,('#0b0a0b','#241f1d','#4b423c','#85776b') if j%3 else FIRE,f,j)
        res.append(G.grow(1.6,'#080505',.6).image())
    return res
def face(X,Y,cx,cy,s,seed,open_=1.,tilt=0.):
    """연기 속에 떠오르는 얼굴: 뚫린 눈 둘과 벌어진 입. (어둠 0~1, 밝은 뼈마루 0~1)"""
    x=(X-cx)/s; y=(Y-cy)/s; c,q=math.cos(tilt),math.sin(tilt); x,y=x*c+y*q,-x*q+y*c; n=noise(seed,x*.5,y*.5,5)-.5; n2=noise(seed+1,x*.5+3,y*.5,5)-.5; x=x+n*.17; y=y+n2*.17
    e=np.minimum(np.hypot((x+.36)/.21,(y+.2)/.27),np.hypot((x-.36)/.23,(y+.16)/.25)); m=np.hypot(x/(.24-.05*(y-.6)),(y-.62)/(.2+.34*open_)); d=np.maximum(smooth(1.25,.6,e),smooth(1.2,.6,m)); b=smooth(1.9,1.35,np.minimum(e,m))*(1-smooth(1.35,1.1,np.minimum(e,m)))
    o=smooth(1.25,.75,np.hypot(x/.95,(y-.12)/1.25)); return d*o,b*o
def haunt(li,a,F,k=1.):
    for d,b in F: li=np.clip(li*(1-d*.9*k)+b*.16*k,0,1)
    return li
def up2(W,H,ax,ay,u):
    """두 배 촘촘한 좌표(시뮬레이션 그림과 같은 크기)"""
    Y,X=np.mgrid[0:H*2,0:W*2].astype(np.float32); return (X-W*2*ax)/(u*2),(Y-H*2*ay)/(u*2)
def weave(fr,N):
    """N 장 더 돌린 뒤 앞뒤를 섞어 이음매 없는 한 바퀴로"""
    out=[]
    for i in range(N):
        w=smooth(0,1,i/N); w=float(w); A,B=fr[i+N],fr[i]; ka=(1-w); al=A[2]*ka+B[2]*w; m=np.maximum(al,1e-4); out.append((*( (A[c]*A[2]*ka+B[c]*B[2]*w)/m for c in (0,1)),al))
    return out
def blaze(W,H,ax,ay,N):
    """불길: 밑동에서 실제로 타올라 갈라지고 끊기는 불. 이음매 없는 한 바퀴"""
    U=34; g=Gas((84,84,118),U,5); px=W*.46/.84; n1=g.noise(11); fr=[]; rr=np.hypot(g.x,g.y)
    def src(s,dt):
        m=0
        for j in range(9):
            b=j*2.399+.3*math.sin(s.t*2.3+j); q=.16+.6*math.sqrt(j/9); e=np.exp(-((s.x-q*math.cos(b))**2+(s.y-q*math.sin(b))**2)/(.017+.012*(j%3)))*(s.z<.12)*(s.z>-.02)*(.72+.38*math.sin(s.t*(5+j%4)+j*2)); m=np.maximum(m,e)
        s.h=np.maximum(s.h,m*1.05); s.d=np.maximum(s.d,m*.2); s.V[0]-=dt*U*1.3*s.x*(s.z<1.4); s.V[1]-=dt*U*1.3*s.y*(s.z<1.4)
    for _ in range(46): g.step(.02,buoy=17,weight=0,conf=.9,cool=2.5,fade=2.2,drag=.4,force=src,turb=15)
    for _ in range(2*N):
        for _ in range(3): g.step(.02,buoy=17,weight=0,conf=.9,cool=2.5,fade=2.2,drag=.4,force=src,turb=15)
        fr.append(render(g,W*2,H*2,ax,ay,px*2,sig=.10,glow=.30))
    res=[]
    for li,he,a in weave(fr,N):
        C=ink(li,he,a,smoke=[(0,'#0c0605'),(.5,'#2a1410'),(1,'#5a3226')],W=W,H=H,hk=1.3,gain=.8,cut=.14); G=Cell(W,H); x,y,r,t=gr(W,H,ax,ay,W*.46); s=smooth(1.0,.4,r+(noise(695,t/TAU*4,r*.5,5)-.5)*.5); G.over(ramp(s,[(0,'#1c0d08'),(1,'#050303')]),s*.8); G.rgb=C.rgb+G.rgb*(1-C.a[...,None]); G.a=C.a+G.a*(1-C.a); res.append(G.grow(1.4,'#0c0403',.7).image())
    return res
def fog(W,H,ax,ay,N):
    """독안개: 바닥을 기어 소용돌이로 감기는 무거운 가스. 그 속에서 얼굴들이 떠올랐다 가라앉는다"""
    U=30; g=Gas((140,140,40),U,9); px=W*.46/2.1; n1=g.noise(16); n2=g.noise(26); fr=[]; rr=np.hypot(g.x,g.y); th=np.arctan2(g.y,g.x); G4=[(0,'#070a04'),(.25,'#161d0c'),(.5,'#3c4a1a'),(.76,'#7c7f36'),(1,'#cdca86')]
    def src(s,dt):
        arm=np.cos(th*3+rr*4.2-s.t*2.6); q=np.roll(n1,int(s.t*22),0); m=smooth(.25,.9,arm+(q-.5)*1.7)*smooth(1.75,1.3,rr)*smooth(.05,.3,rr)*(s.z<.16)*(s.z>0); s.d=np.maximum(s.d,m*1.1); s.V[2]+=dt*U*3.4*m*(n2>.55)
        k=dt*U*2.1*np.exp(-((rr-1.0)/.8)**2); s.V[0]+=-s.y*k; s.V[1]+=s.x*k; k=dt*U*3.2*np.clip(rr-1.6,0,1); s.V[0]-=s.x*k; s.V[1]-=s.y*k
    st=lambda:g.step(.03,buoy=0,weight=1.3,conf=.8,cool=1,fade=1.5,drag=.7,force=src,turb=16)
    for _ in range(60): st()
    for _ in range(2*N):
        for _ in range(3): st()
        fr.append(render(g,W*2,H*2,ax,ay,px*2,sig=.2,glow=.1))
    X,Y=up2(W,H,ax,ay,W*.46); res=[]
    for i,(li,he,a) in enumerate(weave(fr,N)):
        F=[]
        for j,(cx,cy,s,o) in enumerate([(-.45,-.12,.25,0),(.4,-.16,.28,.36),(-.02,.12,.23,.68)]):
            q=(i/N+o)%1; k=float(smooth(0,.25,q)*smooth(.95,.6,q)); d,b=face(X,Y,cx+.05*q,cy-.12*q,s*(.85+.25*q),710+j*3,.5+.8*q,(-.2,.18,.05)[j]); F.append((d*k,b*k))
        fa=sum(d+b for d,b in F)
        # 가장자리는 계산 칸 옆벽이 아니라 소용돌이 팔을 따라 풀린다. 팔 사이는 깊고 어둡게
        ph=math.tau*i/N; Rr=np.hypot(X,Y*2.); Th=np.arctan2(Y*2.,X); arm=np.cos(Th*3+Rr*5.5-ph*3); nz=noise(716,X*1.6+math.cos(ph)*.12,Y*3.2+math.sin(ph)*.12,6,oct=3)-.5; pin=smooth(.12,.45,Rr); a=a*smooth(1.04+.08*arm,.42+.1*arm,Rr+nz*.55)*(1-.3*pin*smooth(.4,-.7,arm+nz)); li=li*(1-.38*pin*smooth(.6,-.8,arm+nz*1.4))
        C=ink(haunt(li,a,F),he*0,np.maximum(a,np.clip(fa,0,1)*.6*smooth(.02,.2,a)),smoke=G4,W=W,H=H,gain=.84,cut=.04); res.append(C.grow(1.5,'#070a03',.6).image())
    return res
def nuke(W,H,ax,ay,N):
    """큰 폭발: 불덩이가 기둥을 끌고 솟아 버섯구름이 되고, 갓 속에서 거대한 얼굴이 입을 벌린다"""
    U=22; g=Gas((108,108,132),U,12); px=W*.46/2.3; n1=g.noise(9); out=[]; rr=np.hypot(g.x,g.y); n2=g.noise(22); d=np.sqrt(rr**2+(g.z-.55)**2); m=np.clip((.6*(.5+.7*n1+.55*n2)-d)/.12,0,1); g.h+=m*(1.1+1.*n2); g.d+=m; m=np.clip((1.35-rr+(n1-.5)*.8+(n2-.5)*.7)/.3,0,1)*np.clip((.22-g.z)/.1,0,1)*(g.z>0); g.d=np.maximum(g.d,m*.9); src=np.exp(-(d/.4)**2)*(.1+1.1*n1+1.*n2)
    def f(s,dt):
        m=np.exp(-(rr/.26)**2)*(s.z<.6)*(s.z>0)*(s.t<1.7); s.d=np.maximum(s.d,m*.9); s.h=np.maximum(s.h,m*(.95 if s.t<.7 else .5)); k=dt*U*3.4*np.exp(-((s.z-.5)/.6)**2)*np.clip(1.4-rr,0,1)*(s.t>.15); s.V[0]-=s.x*k; s.V[1]-=s.y*k
    shots=[.04,.08,.12,.17,.23,.3,.38,.47,.57,.68,.79,.91,1.03,1.16,1.29,1.42,1.55,1.68,1.81,1.94,2.07,2.2,2.33,2.46]; i=0
    while i<N:
        g.step(.02,buoy=7.2,weight=.1,conf=.75,cool=.55 if g.t<.8 else 1.1,fade=.12 if g.t<1.7 else .9,drag=.55,force=f,src=src*40*max(0,1-g.t/.2),turb=34 if g.t<.4 else 16)
        if g.t>=shots[i]: hi=float((g.d*g.z).sum()/max(1e-3,g.d.sum())); out.append((*render(g,W*2,H*2,ax,ay,px*2,sig=.24,glow=.4),hi)); i+=1
    X,Y=up2(W,H,ax,ay,W*.46); res=[]
    for i,(li,he,a,hi) in enumerate(out):
        u=(i+.5)/N; fd=float(1-smooth(.78,1,u)); k=float(smooth(.3,.5,u)); row=(a*(np.abs(X)<.5)).sum(1); top=np.argmax(row>6)/ (H*2); cy=(top*H*2-H*2*ay)/(W*.92)+.54; d,b=face(X,Y,0,cy,.52,731,.3+1.1*float(smooth(.4,.7,u)),.04); n=noise(733,X*1.3,Y*1.3+i*.05,7); nf=noise(734,X*3,Y*3+i*.09,7)
        if i>10: a=a*smooth(1.0,.76,np.abs(X)+(n-.5)*.42+(nf-.5)*.14) # 계산 칸의 옆벽에 닿은 연기는 풀어 준다
        hot=he*(.52+.95*n)*(.8+.4*nf); deep=smooth(.45,1,d)*smooth(-.25,.55,(Y-cy)/.6+.35*(n-.5)); em=deep*(.12+.42*smooth(.3,.8,nf)) # 눈·입은 깊은 구멍: 가장자리는 어둡고 속바닥에서만 잉걸불이 비친다
        C=ink(haunt(li*(.95+.1*nf),a,[(d*k,b*k)]),hot*(1-k)+em*k*fd,a,W=W,H=H,hk=1.2,gain=.95,al=fd); G=Cell(W,H); x,y,r,t=gr(W,H,ax,ay,W*.46); s=smooth(1.05,.3,r+(noise(696,t/TAU*4,r*.5,5)-.5)*.4)*min(1,u*8); G.over(ramp(s,[(0,ROCK[1]),(1,'#050303')]),s*.85*fd); crack(G,x,y,np.random.default_rng(38),13,1.0*min(1,.35+u*5),FIRE,fd*(1-smooth(.4,.8,u)),.5,.012); G.rgb=C.rgb+G.rgb*(1-C.a[...,None]); G.a=C.a+G.a*(1-C.a); ex=smooth(0,.1,np.minimum(X/(W/(W*.46))+ax,1-ax-X/(W/(W*.46)))); G.rgb*=ex[...,None]; G.a=G.a*ex; res.append(G.grow(1.8,'#080505',.6).image())
    return res
GHOST=[(0,'#020909'),(.5,'#07211f'),(1,'#0f3c38')]
COLD=[(0,'#04100f'),(.2,'#0b3a3a'),(.45,'#1d8a7c'),(.7,'#7fdcb4'),(1,'#eafbe4')]
def wisp(W,H,ax,ay,N):
    """도깨비불: 푸르게 타는 작은 혼불. 불 속에서 눈구멍 뚫린 얼굴이 웃는다"""
    U=34; g=Gas((64,64,110),U,15); px=W*.46/1.0; n1=g.noise(11); fr=[]
    def src(s,dt):
        a=s.t*3.1; d=np.sqrt((s.x-.05*math.cos(a))**2+(s.y)**2+(s.z-.36)**2); q=np.roll(n1,int(s.t*60),2); m=np.clip((.36-d+(q-.5)*.3)/.1,0,1); s.h=np.maximum(s.h,m*1.2); s.d=np.maximum(s.d,m*.25); s.V[0]-=dt*U*3*s.x; s.V[1]-=dt*U*3*s.y; s.V[0]+=dt*U*1.5*math.sin(a)*(s.z>.7)
    for _ in range(40): g.step(.02,buoy=9,weight=0,conf=.8,cool=2.9,fade=3.2,drag=.4,force=src,turb=9)
    for _ in range(2*N):
        for _ in range(4): g.step(.02,buoy=9,weight=0,conf=.8,cool=2.9,fade=3.2,drag=.4,force=src,turb=9)
        fr.append(render(g,W*2,H*2,ax,ay+.12,px*2,sig=.1,glow=.34))
    X,Y=up2(W,H,ax,ay+.12,W*.46); res=[]
    for i,(li,he,a) in enumerate(weave(fr,N)): d,b=face(X,Y,.02*math.sin(i/N*TAU),-.4,.44,751,.55+.25*math.sin(i/N*TAU),.12*math.sin(i/N*TAU)); C=ink(li,he*(1-d*.86),a,smoke=GHOST,hot=COLD,W=W,H=H,hk=1.35,cut=.1); res.append(C.grow(1.5,'#020a0a',.85).image())
    return res
def wisphit(W,H,ax,ay,N):
    """도깨비불이 터진다: 푸른 불이 사방으로 찢기며 흩어진다"""
    U=30; g=Gas((108,108,96),U,17); px=W*.46/1.35; n1=g.noise(10); out=[]; d=np.sqrt(g.x**2+g.y**2+(g.z-.42)**2); m=np.clip((.34*(.7+.7*n1)-d)/.1,0,1); g.h+=m*1.5; g.d+=m*.4; src=np.exp(-(d/.3)**2)*(.3+1.5*g.noise(9)); i=0
    while i<N:
        g.step(.016,buoy=6,weight=0,conf=.9,cool=1.6,fade=2.2,drag=1.2,src=src*60*max(0,1-g.t/.13),turb=26)
        if g.t>=.06+.05*i+.0022*i*i: out.append(render(g,W*2,H*2,ax,ay,px*2,sig=.12,glow=.42)); i+=1
    X,Y=up2(W,H,ax,ay,W*.46); res=[]
    for i,(li,he,a) in enumerate(out):
        u=(i+.5)/N; f=float(1-smooth(.6,1,u)); k=float(smooth(.12,.3,u)*smooth(.8,.5,u)); d,b=face(X,Y,0,-.42-.1*u,.42+.2*u,757,.5+1.2*u,-.06); C=ink(li,he*(1-d*.85*k)+b*.1*k,a,smoke=GHOST,hot=COLD,W=W,H=H,hk=1.35,cut=.16,al=f); G=Cell(W,H); x,y,r,t=gr(W,H,ax,ay,W*.46); s=smooth(.8,.2,r+(noise(697,t/TAU*4,r*.5,5)-.5)*.5)*min(1,u*8); G.over(hexc('#03100f'),s*.7*f); G.rgb=C.rgb+G.rgb*(1-C.a[...,None]); G.a=C.a+G.a*(1-C.a); res.append(G.grow(1.6,'#020a0a',.8).image())
    return res
SIM=dict(blast=blast,blaze=blaze,fog=fog,nuke=nuke,wisp=wisp,wisphit=wisphit)
if __name__=='__main__':
    import time
    for k in sys.argv[2].split(','):
        t=time.time(); w,h,ax,ay,n,_=SPEC[k]; c=SIM[k](w,h,ax,ay,n); fit(c,6 if w<384 else 4,f'{sys.argv[1]}/{k}.webp'); preview(c,f'{sys.argv[1]}/_{k}.jpg',step=max(1,n//8),cols=8); print(k,os.path.getsize(f'{sys.argv[1]}/{k}.webp')//1024,'KB',round(time.time()-t),'s')
