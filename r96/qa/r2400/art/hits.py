"""영웅 일곱의 적중 시트 (한 칸 192, 12칸, +x = 때린 방향)"""
import sys,numpy as np
from lib import *
N=12;W=192
PAL=dict(hwando=('#0d0f16','#7f8aa0','#D6DEEA','#ffffff','#FFC648'),seoha=('#0a1c33','#2f86c9','#78CEFF','#eaf9ff','#E2E8F2'),neon=('#04221f','#128a78','#3EE6C1','#dcfff6','#E2E8F2'),
 michaela=('#22030d','#7d1029','#B21A3E','#ffd9e2','#E2E8F2'),lauren=('#14062b','#5b2bb0','#A462FF','#f0e0ff','#E2E8F2'),hunter=('#2a0803','#b5310b','#FF6028','#ffe9b8','#E2E8F2'),slayer=('#1a0206','#7c0a1e','#DE1634','#ffd3d0','#E2E8F2'),ego=('#0b0608','#8c2019','#cc3428','#ffffff','#f4efe6'),persona=('#14060a','#7c1712','#cc3428','#ffd9cc','#efe4d6'),gunner=('#07102f','#274fc4','#467CFF','#e4eeff','#E2E8F2'))
def kite(cx,cy,ang,l0,l1,wd):
    c,s=np.cos(ang),np.sin(ang); f=lambda a,b:(cx+c*a-s*b,cy+s*a+c*b); return [f(l0,0),f(l0+(l1-l0)*.36,wd),f(l1,0),f(l0+(l1-l0)*.36,-wd)]
def shard(C,x,y,cx,cy,ang,l0,l1,wd,pal,al=1.,seed=0):
    """면이 갈린 결정 한 조각: 밝은 면·어두운 면·날"""
    P=kite(cx,cy,ang,l0,l1,wd); d=poly(x,y,P); e=.012; m=smooth(-e,e,d)
    side=(-(x-cx)*np.sin(ang)+(y-cy)*np.cos(ang)); along=((x-cx)*np.cos(ang)+(y-cy)*np.sin(ang)-l0)/max(l1-l0,1e-3); n=noise(seed,x*.6,y*.6,5)
    up=np.sign(np.cos(ang)) or 1; v=np.where(side*up<0,.74,.42)+along*.16+(n-.5)*.24; rim=smooth(.035,.0,np.abs(d-.012))*.5+smooth(.02,0,np.abs(side))*.35
    C.over(ramp(np.clip(v+rim,0,1),[(0,pal[0]),(.35,pal[1]),(.68,pal[2]),(1,pal[3])]),m*al)
def drops(C,x,y,rng,n,u,pal,r0,r1,size,spread=np.pi,grav=.25,stretch=2.4,col=None):
    for i in range(n):
        a=rng.normal(0,spread*.5) if spread<3 else rng.uniform(-np.pi,np.pi); v=rng.uniform(r0,r1); s=size*rng.uniform(.5,1.25); life=rng.uniform(.65,1.); k=u/life
        if k>=1: continue
        q=1-(1-k)**2.4; px,py=np.cos(a)*v*q,np.sin(a)*v*q+grav*k*k; vx,vy=np.cos(a)*v*(1-k)**1.4,np.sin(a)*v*(1-k)**1.4+grav*k; t=np.arctan2(vy,vx); X=(x-px)*np.cos(t)+(y-py)*np.sin(t); Y=-(x-px)*np.sin(t)+(y-py)*np.cos(t)
        S=s*(1-k**3); L=1+stretch*(1-k); d=np.hypot(X/L*np.where(X>0,1.5,.8),Y)/max(S,1e-4); m=smooth(1.,.72,d); C.over(ramp(np.clip(1.05-d,0,1),[(0,pal[0]),(.3,pal[1]),(.65,pal[2]),(1,col or pal[3])]),m)
def seoha(i):
    u=(i+.6)/N; pal=PAL['seoha']; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(3); g=1-(1-min(1,u/.24))**3; fade=1-smooth(.5,.96,u)
    puff=smooth(.75*g+.08,.1,np.hypot(x*.9,y)+(noise(4,x*.5+u*.1,y*.5,4)-.5)*.6)*(1-smooth(.25,.8,u)); C.over(ramp(noise(5,x*.5,y*.5-u*.2,5),[(0,pal[1]),(1,pal[2])]),puff*.3)
    A=[(R.uniform(1.2,5.1),R.uniform(.2,.38),R.uniform(.035,.06)) for _ in range(8)]+[(.95,.5,.06),(-.9,.46,.055),(.62,.36,.05)]+[(-.42,.8,.115),(.36,.72,.1),(-.03,1.02,.15)]; dim=('#081627','#1f5f9b','#4fa6dd','#a9dcf7')
    for j,(a,l,w) in enumerate(A):
        big=j>=len(A)-3; brk=smooth(.42,.95,u); off=brk*(.25+.2*(j%3)/2); shard(C,x,y,np.cos(a)*off,np.sin(a)*off+brk*brk*.12,a+brk*(.5 if j&1 else -.5),(.04+.1*g)*(1-brk*.2),l*g*(1-.45*brk),w*(1-.35*brk)*min(1,g*1.2),pal if big else dim,fade,j)
    drops(C,x,y,np.random.default_rng(8),16,u,pal,.55,1.05,.028,1.5,.22)
    return C.grow(1.6,pal[0],.72).image()
def neon(i):
    u=(i+.6)/N; pal=PAL['neon']; x,y=grid(W,W); C=Cell(W,W); fl=[1,1,.92,.9,.75,.62,.55,.4,.3,.2,.1,.05][i]; R=np.random.default_rng(100+i//2); S=[]
    for k in range(6):
        a=(k/6)*TAU+R.uniform(-.35,.35); a=a*.75 if abs(a)<np.pi else a; l=R.uniform(.5,.88)*(1.1 if np.cos(a)>.2 else .72)*min(1,.55+u*2.2); r0=smooth(.3,.95,u)*l*.75; S+=segs(0,(np.cos(a)*r0,np.sin(a)*r0),(np.cos(a)*l,np.sin(a)*l),4,.13,.5,R,1.)
    d=dist_segs(x,y,S); th=.034*(1-u*.55); C.over(hexc(pal[1]),smooth(th*3.6,0,d)*.5*fl); C.over(ramp(np.clip(1-d/th,0,1),[(0,pal[2]),(.45,pal[2]),(1,pal[3])]),smooth(th*1.15,th*.6,d)*min(1,fl*1.5))
    b=smooth(.34*(1-u*.6),.02,np.hypot(x,y)+(noise(6,x,y,6)-.5)*.2)*(1-smooth(.12,.45,u)); C.over(ramp(b,[(0,pal[2]),(1,pal[3])]),b)
    drops(C,x,y,np.random.default_rng(21),13,u,pal,.5,1.,.036,3.2,.3,1.6)
    return C.grow(2.2,pal[0],.78).image()
def lauren(i):
    u=(i+.6)/N; pal=PAL['lauren']; x,y=grid(W,W); C=Cell(W,W); r=np.hypot(x,y*1.12); t=np.arctan2(y*1.12,x)
    inn=smooth(0,.38,u); pop=smooth(.3,.96,u)
    # 안으로 감기는 초승달 다섯: 모였다가(핵) 한 번에 갈라진다
    if u<.5:
        rr=.88-.66*inn; ph=(t+np.log(r+.08)*2.1+u*9)/TAU*5; s=np.abs(np.mod(ph,1)-.5)*2; body=smooth(.46,.86,s+(noise(9,t/TAU*2,r*.8-u,5)-.5)*.55)*smooth(rr+.14,rr-.04,r)*smooth(rr-.52,rr-.22,r); C.over(ramp(np.clip(s*.75+(noise(10,t/TAU*3,r,6)-.5)*.5,0,1),[(0,pal[1]),(.55,pal[2]),(1,pal[3])]),body*.95)
    cr=.21*smooth(0,.3,u)*(1-smooth(.3,.5,u))
    if cr>.01:
        b1=noise(12,t/TAU*2+u*.8,r*1.4+u*.3,5); b2=noise(13,t/TAU*5+u,r*.5,8,oct=3); rr=r*(1+(b1-.5)*.75+(b2-.5)*.32); hal=smooth(cr*2.1,cr*.9,rr)*(.35+.65*smooth(.3,.62,b2)); C.over(ramp(np.clip(b2*.9+.1,0,1),[(0,pal[1]),(.6,pal[2]),(1,'#cda6ff')]),hal*.9)
        k=smooth(cr*1.12,cr*.55,rr); C.over(ramp(np.clip(b1*1.1-.2,0,1),[(0,'#0b0418'),(.6,'#1c0b38'),(1,pal[1])]),k*.92)
    if pop>0:
        R=np.random.default_rng(5); f=1-smooth(.7,1,u); ring=.5+.34*(1-(1-pop)**2.2); w=.165*(1-pop)**1.2+.04; nn=noise(11,t/TAU*2+u*.25,.3+r*.35,6)-.5; n3=noise(14,t/TAU*9+u*.4,r*2.6,8,oct=3)-.5
        for k_ in range(4): # 한 번에 갈라져 나가는 찢긴 초승달 넷: 앞은 두껍고 뒤는 실처럼 가늘다. 몸 자리(가운데)는 비운다
            sp=(.62,.5,.58,.44)[k_]*(1-.25*pop); dl=(t-(k_*TAU/4+(.1,-.16,.2,-.05)[k_]+u*1.7)+np.pi)%TAU-np.pi; z=np.clip(dl/sp,-1,1); tp=np.clip(1-np.abs(z)**1.6,0,1)*(.45+.55*(z+1)/2)*1.25; rc=ring*(1.02-.11*z)+nn*.05; d=np.abs(r-rc)/np.maximum(w*tp,1e-3); m=smooth(1.05,.6,d+n3*.9*(.5+pop))*(np.abs(dl)<sp)*smooth(.3+.45*pop*pop,.12+.4*pop*pop,-n3-nn*.5+.1*pop)
            C.over(ramp(np.clip(1.02-d*.75+n3*.8,0,1),[(0,pal[1]),(.62,pal[2]),(1,'#b684ff')]),m*f)
        for j in range(11):
            a=R.uniform(-np.pi,np.pi); q=ring*R.uniform(.72,1.05); shard(C,x,y,np.cos(a)*q,np.sin(a)*q,a+R.uniform(-.7,.7),-.09*(1-pop*.6),.12*(1-pop*.6),.035,(pal[0],pal[1],pal[2],'#b684ff'),f,j)
    return C.grow(2.,pal[0],.82).image()
def flame(C,x,y,u,seed,pal,size,ang=0.,wide=.9,out=0.,bend=0.):
    """한 갈래 불혀: 끝이 뾰족하게 갈라진다. out 이 오르면 뿌리부터 비고, 남은 끝은 잡음을 따라 불티로 끊긴다(통째로 옅어지지 않는다)"""
    c,s=np.cos(ang),np.sin(ang); X=(x*c+y*s)/size; Y=(-x*s+y*c)/size; Y=Y+bend*np.clip(X,0,1.4)**2; q=np.clip(X,0,1.3); n=noise(seed,X*.22-u*.75,Y*.8,5); n2=noise(seed+1,X*.34-u*1.2,Y*1.7,8,oct=4)
    half=wide*.3*np.clip(1.06-q,0,1)**.8*(.3+1.25*q)*np.clip((X+.1)/.1,0,1)**.5; v=1-np.abs(Y+(n-.5)*.5*q)/np.maximum(half,.012); v=np.where((X<-.1)|(q>1.05),-1,v-(n2-.38)*1.7*q)
    root=out*1.12; v=v-smooth(root+.16,root-.12,X)*2.4*min(1.,out*6)-smooth(.16,1.,out)*(.35+1.5*smooth(.3,.62,noise(seed+2,X*.75-u*.5,Y*1.3,11,oct=3)))
    C.over(ramp(np.clip(v,0,1),[(0,pal[0]),(.1,'#8f1d0a'),(.26,'#d23a16'),(.5,pal[2]),(.8,'#ff9a45'),(1,pal[3])]),smooth(.0,.16,v))
def hunter(i):
    u=(i+.6)/N; pal=PAL['hunter']; x,y=grid(W,W,cx=.44,unit=W*.52); C=Cell(W,W); g=1-(1-min(1,u/.2))**2.4; o=smooth(.08,.9,u)
    for j,(a,s,w,b) in enumerate(((2.35,.5,.8,.2),(-2.45,.5,.8,-.2),(1.25,.68,.78,.3),(-1.3,.72,.78,-.25),(.62,.9,.76,.2),(-.6,.92,.76,-.2),(0.02,1.08,.7,.06))): flame(C,x,y,u+j*.17,61+j*3,pal,s*(.45+.55*g)*.9,a,w*(1-.25*u),o,b)
    b=smooth(.2*(1-u*.8),.03,np.hypot(x,y))*(1-smooth(.08,.24,u)); C.over(hexc('#fff3d0'),b)
    drops(C,x,y,np.random.default_rng(14),26,u,pal,.5,1.08,.021,1.6,-.12,3.4,'#ffd98a')
    return C.grow(1.4,pal[0],.6).image()
def gunner(i):
    u=(i+.6)/N; pal=PAL['gunner']; x,y=grid(W,W,cx=.46); C=Cell(W,W); g=1-(1-min(1,u/.2))**3; f=1-smooth(.4,.95,u); R=np.random.default_rng(12)
    r=np.hypot(x,y); t=np.arctan2(y,x); pw=smooth(.55*g+.05,.05,r+(noise(31,x*.6,y*.6,5)-.5)*.5)*(1-smooth(.15,.6,u)); C.over(ramp(noise(32,x*.7,y*.7,6),[(0,pal[1]),(1,pal[2])]),pw*.6)
    # 총알이 뚫고 나가는 긴 날 하나와 옆으로 갈라진 날들
    for j,(a,l,w) in enumerate([(2.45,.42,.05),(-2.4,.44,.05),(1.45,.5,.05),(-1.5,.52,.05),(.72,.62,.06),(-.68,.64,.06),(.3,.74,.06),(-.28,.76,.06),(0,1.0,.085)]):
        rr=smooth(.2,.9,u)*l*.6; shard(C,x,y,0,0,a,rr+.03,l*g+rr*.35,w*(1-u*.75),pal,f,j)
    # 깨진 기억 조각(네모 유리)
    for j in range(12):
        a=R.normal(0,1.0); v=R.uniform(.5,1.); k=u/R.uniform(.7,1.); 
        if k>=1: continue
        q=v*(1-(1-k)**2.2); s=R.uniform(.035,.07)*(1-k**2); th=R.uniform(0,3)+k*3*R.choice([-1,1]); px,py=np.cos(a)*q,np.sin(a)*q+.18*k*k; sq=abs(np.cos(k*5+j))*.7+.3; P=[(px+np.cos(th+o)*s,py+np.sin(th+o)*s*sq) for o in (0,TAU/4,TAU/2,TAU*3/4)]; d=poly(x,y,P); C.over(ramp(np.clip(.55+(j%3)*.2+d*4,0,1),[(0,pal[1]),(.6,pal[2]),(1,pal[3])]),smooth(-.01,.008,d))
    b=smooth(.22,.02,r)*(1-smooth(.08,.32,u)); C.over(hexc('#ffffff'),b)
    return C.grow(1.7,pal[0],.78).image()
def crescent(x,y,R,A,wd,seed,p=1.,dry=.4,tail=0.):
    """붓으로 휘두른 초승달. 원점이 배의 가운데, +x 가 벤 쪽. 돌려주는 값 = 깊이(0~1), 획을 따라간 자리(0~1), 바깥 날에서 안으로 들어온 만큼(0~1)
    p = 그은 만큼, dry = 붓털이 갈라진 정도, tail = 꼬리부터 사라진 만큼"""
    X=x+R; r=np.hypot(X,y); s=np.arctan2(y,X)/A*.5+.5; k=np.clip(s,0,1); w=wd*(np.clip(4*k*(1-k),0,1)**.75)*(.7+.6*k); o=R+.02; q=(o-r)/np.maximum(w,.006)
    b=noise(seed,k*.22,(o-r)*2.6,9,oct=3); v=np.minimum(1.-q,q*7+.35); v=np.where((s<=0)|(s>=1),-1,v)-(b>.55)*dry*(.25+np.clip(q,0,1.2))*1.3-smooth(p-.18,p+.02,k)*2-smooth(tail+.02,tail-.2,k)*2*(tail>0); return v,k,np.clip(q,0,1)
def hwando(i):
    u=(i+.6)/N; pal=PAL['hwando']; x,y=grid(W,W); C=Cell(W,W); p=min(1.1,.5+u*5); f=1-smooth(.5,1,u); ta=smooth(.3,1.,u)*.95
    # 비스듬한 두 획: 뒤는 옅은 먹, 앞은 짙은 먹에 은빛 날
    c0,s0=np.cos(.62),np.sin(.62); v,k,q=crescent((x*c0+y*s0)-.06,(-x*s0+y*c0),.95,.95,.2,47,p,.8,ta); C.over(ramp(q,[(0,'#5a6377'),(1,'#1b1f2a')]),smooth(0,.22,v)*f*.72)
    c1,s1=np.cos(-.42),np.sin(-.42); X,Y=x*c1+y*s1,-x*s1+y*c1; v,k,q=crescent(X-.2,Y,.98,1.05,.3,41,p,.5+u*.8,ta); C.over(ramp(np.clip(q*1.1+(noise(42,k*.4,q*.8,8,oct=3)-.5)*.35,0,1),[(0,pal[3]),(.16,pal[2]),(.3,pal[1]),(.44,'#222735'),(1,'#07080d')]),smooth(0,.2,v)*f)
    drops(C,x-.18,y,np.random.default_rng(6),16,u,('#050609','#0d0f16','#1b1f2a'),.35,.8,.036,1.3,.3,2.2,'#39404f'); drops(C,x-.18,y,np.random.default_rng(16),8,u,('#3b2404','#a86b10',pal[4]),.4,.85,.014,1.1,.1,3.4,'#fff0c0')
    return C.image()
def slayer(i):
    """굵은 피 초승달 하나가 넓게 베고 지나가며 핏방울을 끌고 간다"""
    u=(i+.6)/N; pal=PAL['slayer']; x,y=grid(W,W); C=Cell(W,W); p=min(1.1,.5+u*5); f=1-smooth(.5,1,u); ta=smooth(.3,1.,u)*.95; c1,s1=np.cos(.3),np.sin(.3); X,Y=x*c1+y*s1,-x*s1+y*c1
    v,k,q=crescent(X-.16,Y,.9,1.2,.36,71,p,1.25+u*.8,ta); v=v-(noise(74,k*.16,q*1.9,12,oct=3)<.36)*(q>.22)*1.2; n=noise(72,k*.3,q*1.6,9,oct=3); C.over(ramp(np.clip(q*1.05+(n-.5)*.5,0,1),[(0,pal[3]),(.07,'#ff5a5f'),(.17,pal[2]),(.4,pal[1]),(.75,pal[0]),(1,'#0c0103')]),smooth(0,.2,v)*f)
    drops(C,x-.1,y,np.random.default_rng(26),17,u,(pal[0],pal[1],'#b30f27'),.35,.92,.04,1.5,.36,2.4,pal[2]); drops(C,x-.1,y,np.random.default_rng(27),7,u,('#5d6472','#a9b3c4',pal[4]),.5,.9,.018,1.,.1,3.6,'#ffffff')
    return C.grow(1.5,pal[0],.6).image()
def ego(i):
    """환도의 두 획에 언주 핏빛 날"""
    u=(i+.6)/N; pal=PAL['ego']; x,y=grid(W,W); C=Cell(W,W); p=min(1.1,.5+u*5); f=1-smooth(.5,1,u); ta=smooth(.3,1.,u)*.95
    c0,s0=np.cos(.62),np.sin(.62); v,k,q=crescent((x*c0+y*s0)-.06,(-x*s0+y*c0),.95,.95,.2,47,p,.8,ta); C.over(ramp(q,[(0,pal[2]),(1,'#3a100d')]),smooth(0,.22,v)*f*.8)
    c1,s1=np.cos(-.42),np.sin(-.42); X,Y=x*c1+y*s1,-x*s1+y*c1; v,k,q=crescent(X-.2,Y,.98,1.05,.32,41,p,.5+u*.8,ta); C.over(ramp(np.clip(q*1.1+(noise(42,k*.4,q*.8,8,oct=3)-.5)*.35,0,1),[(0,pal[3]),(.12,'#ffd9d0'),(.24,pal[2]),(.42,'#2a0d0c'),(1,'#080506')]),smooth(0,.2,v)*f)
    drops(C,x-.18,y,np.random.default_rng(6),16,u,('#060304','#120708','#241011'),.35,.8,.036,1.3,.3,2.2,'#4a2320'); drops(C,x-.18,y,np.random.default_rng(16),9,u,(pal[0],pal[1],pal[2]),.4,.8,.026,1.1,.1,3.,'#ffd9d0')
    return C.image()
def persona(i):
    """협주: 팽팽하던 붉은 현 다섯이 맞은 자리에서 끊어져 말려 올라가고, 금 간 흰 가면 조각이 튄다"""
    # R3270: 지금 게임에 쓰는 페르소나 시트는 qa/r3270/art.py 가 굽는다(붉은 현·가면 조각이 번잡하다는 사용자 말). 이 함수는 옛 그림의 기록이다
    u=(i+.6)/N; pal=PAL['persona']; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(17); f=1-smooth(.55,1,u); snap=smooth(.1,.75,u); g=min(1,.55+u*4)
    # 활을 긋듯 지나간 짙은 언주 획
    c1,s1=np.cos(-.2),np.sin(-.2); X,Y=x*c1+y*s1,-x*s1+y*c1; v,k,q=crescent(X-.42,Y,1.05,.9,.17,93,min(1.1,.5+u*5),.9+u*.8,smooth(.25,.9,u)*.95); C.over(ramp(np.clip(q*1.1+(noise(94,k*.4,q*.8,8,oct=3)-.5)*.4,0,1),[(0,pal[3]),(.14,'#ff6a4d'),(.32,pal[2]),(.6,pal[1]),(1,pal[0])]),smooth(0,.2,v)*f)
    for j in range(5):
        o=(j-2)*.24+R.uniform(-.03,.03); an=R.uniform(-.13,.13)+(j-2)*.09; ca,sa=np.cos(an),np.sin(an); X=x*ca+y*sa; Y=-x*sa+y*ca-o*.8; q=np.abs(X); ln=(.95-.1*abs(j-2))*g; gap=snap*.62
        curl=snap*(.55+.1*j)*np.clip(1-(q-gap)/.45,0,1)**2*(-1 if j<2 or(j==2 and i%2) else 1); vib=.016*np.sin(X*34+u*60+j)*(1-snap)*np.clip(1-q/ln,0,1); d=np.abs(Y-curl*.42-vib); wd=(.017-.0025*abs(j-2))*(1-.45*u)*np.clip((ln-q)/.3,0,1)**.5; m=smooth(wd+.007,wd-.004,d)*(q<ln)*smooth(gap-.02,gap+.05,q)
        C.over(ramp(np.clip(1-d/np.maximum(wd,.004),0,1),[(0,pal[1]),(.5,pal[2]),(1,pal[3])]),m*f)
    b=smooth(.1*(1-u*.8),.02,np.hypot(x*.8,y*1.25)+(noise(91,x,y,6)-.5)*.3)*(1-smooth(.1,.34,u)); C.over(ramp(b,[(0,pal[2]),(1,pal[3])]),b)
    # 가면 조각: 휜 흰 도자기, 붉은 금
    for j in range(7):
        a=R.normal(0,1.15); v=R.uniform(.45,.95); k=min(1,u/R.uniform(.85,1.05)); q=max(.24,v*(1-(1-k)**2.4)); s0=R.uniform(.07,.14)*min(1,u*8)*(1-.4*k); th=R.uniform(0,6)+k*3*R.choice([-1,1]); px,py=np.cos(a)*q+.04,np.sin(a)*q*.95+.22*k*k; n=5; P=[(px+np.cos(th+o*TAU/n)*s0*r0,py+np.sin(th+o*TAU/n)*s0*r0*.72) for o,r0 in enumerate(R.uniform(.6,1.15,n))]; P=[P[z] for z in range(n)]
        d=poly(x,y,P); X=((x-px)*np.cos(th)+(y-py)*np.sin(th))/s0; Y=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/s0; cr=smooth(.09,.02,np.abs(Y-.25*np.sin(X*4+j)))*.8
        C.over(ramp(np.clip(.62-Y*.5+(noise(92+j,X*.2,Y*.2,5)-.5)*.25,0,1),[(0,'#4a2a2a'),(.4,'#b79f92'),(.75,pal[4]),(1,'#fffaf2')]),smooth(-.004,.012,d)*f); C.over(hexc(pal[2]),cr*smooth(0,.012,d)*f)
    # 반쪽 가면: 눈구멍이 뚫린 채 돌며 떨어진다
    k=min(1,u/1.02); q=1-(1-k)**2.4; z=.21*min(1,.5+u*5)*(1-.25*k); th=.12-k*.75; px,py=.12+.42*q,-.3-.3*q+.42*k*k; X=((x-px)*np.cos(th)+(y-py)*np.sin(th))/z; Y=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/z
    edge=.12*np.abs(((Y*2.6+.3)%1)*2-1)-.06; d=np.minimum(1-np.hypot(X*1.25,Y*(.86 if True else 1)),X+.18+edge); eye=np.hypot((X-.36)*2.3,(Y+.16+.35*(X-.36))*6.6); lip=smooth(.05,.01,np.abs(Y-.52-.1*np.sin(X*5)))*(X<.42)
    C.over(ramp(np.clip(.95-.55*np.clip(X,0,1)-.25*np.abs(Y)+(noise(97,X*.2,Y*.2,5)-.5)*.2,0,1),[(0,'#5a3a36'),(.4,'#c3ad9f'),(.75,pal[4]),(1,'#fffaf2')]),smooth(-.01,.05,d)*f); C.over(hexc('#16060a'),smooth(1.05,.8,eye)*smooth(0,.05,d)*f); C.over(hexc(pal[2]),np.maximum(smooth(.28,.05,np.abs(eye-1.25))*.7,lip)*smooth(0,.05,d)*f)
    drops(C,x,y,np.random.default_rng(29),12,u,(pal[0],pal[1],pal[2]),.4,.95,.022,1.8,.2,2.8,'#ff8a70')
    return C.grow(.9,pal[0],.6).image()
def michaela(i):
    u=(i+.6)/N; pal=PAL['michaela']; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(9); f=1-smooth(.6,1,u); r=np.hypot(x,y); 
    gl=smooth(.42,.05,r+(noise(51,x*.5,y*.5,5)-.5)*.35)*(1-smooth(.1,.5,u)); C.over(ramp(gl,[(0,pal[2]),(1,'#ff9db2')]),gl*.45)
    for j in range(11):
        a=j/11*TAU+R.uniform(-.16,.16); v=R.uniform(.52,.92); k=min(1,u/R.uniform(.85,1.05)); q=v*(1-(1-k)**2.6); th=a+R.uniform(-.8,.8)+k*2.4*R.choice([-1,1]); q=max(q,.2+.1*(j%3)); s=R.uniform(.12,.18)*(min(1,.45+u*4))*(1-.35*k); sq=.35+.6*abs(np.cos(k*4+j)); px,py=np.cos(a)*q,np.sin(a)*q*.95+.2*k*k; X=((x-px)*np.cos(th)+(y-py)*np.sin(th))/s; Y=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/(s*sq)
        w=.62*np.sqrt(np.clip(1-X*X,0,1))*(1+.35*X)-.2*np.exp(-((X-1)/.16)**2); d=w-np.abs(Y); vein=smooth(.1,.0,np.abs(Y+.12*X*X))*.18; C.over(ramp(np.clip(.32+.42*(X*.5+.5)+.25*Y+vein+(noise(52+j%4,X*.3,Y*.3,5)-.5)*.25,0,1),[(0,pal[0]),(.3,pal[1]),(.66,pal[2]),(1,'#ff9db2')]),smooth(0,.1,d)*f); C.over(hexc('#2a0410'),smooth(.0,.05,d)*smooth(.16,.05,d)*.75*f)
    drops(C,x,y,np.random.default_rng(19),10,u,('#6d7688','#aab4c6',pal[4]),.6,1.05,.022,3.2,.05,2.6,'#ffffff')
    return C.grow(1.4,pal[0],.72).image()
F=dict(seoha=seoha,neon=neon,lauren=lauren,hunter=hunter,gunner=gunner,hwando=hwando,michaela=michaela,slayer=slayer,ego=ego,persona=persona)
def clear(im,i):
    """맞은 몸이 보이게: .1초(셋째 칸)까지는 다 보이고, .16초부터 몸 자리(가운데)는 .4 로 옅어진다. 게임에서 .666 을 곱하면 .27 (R1369 몸 위 적중 .28 이하)"""
    k=[0,0,0,.5,.85][i] if i<5 else 1.; a=np.asarray(im).astype(np.float32); y,x=np.mgrid[0:W,0:W]; r=np.hypot(x-W/2+.5,y-W/2+.5)/(W/2); m=1-k*.6*smooth(.74,.51,r); a[...,3]*=m; return Image.fromarray((a+.5).clip(0,255).astype(np.uint8),'RGBA')
if __name__=='__main__':
    for h in (sys.argv[2].split(',') if len(sys.argv)>2 else F): c=[clear(F[h](i),i) for i in range(N)]; sheet(c,6,f'{sys.argv[1]}/hit-{h}.webp'); preview(c,f'{sys.argv[1]}/_hit-{h}.jpg',cols=12)
