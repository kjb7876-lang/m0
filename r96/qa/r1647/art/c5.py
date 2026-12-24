# R1647 사몽·역행·엔딩 보스 겹치기(s8~s12)
from comp import *; import c1
from c1 import table,layers,after,EM,SOIL,GREY,streak
from c2 import aura,FR,bolt
from c4 import STONE,DARKG,COLD,SAND,lift,rimlit,both,rimtime
VIO=('#0a0710','#2a2038','#6a5a80'); INKY=('#040307','#141020','#3c3654'); PAPER=('#2a251c','#7a6e58','#c8bb9e'); ICEY=('#1c2c36','#5c8496','#cfe8f2')
def topfade(y0,y1,also=None): # 칸 위로 이어지는 부분은 어둠에 스며들게 한다
    def g(a): b=(also(a) if also else a).copy(); b[...,3]*=np.clip((Yg-y0)/(y1-y0),0,1); return b
    return g
def cloudlet(seed,jobs,col,amax,soft=.5): # jobs: (칸0,칸1,개수,x,y,퍼짐x,퍼짐y,r0,r1,vx,vy,오름)
    C=Cloud(seed); R=C.r
    for f0,f1,n,x,y,sx,sy,r0,r1,vx,vy,rise in jobs:
        for _ in range(n): C.add(R.uniform(f0,f1),x+R.uniform(-1,1)*sx,y+R.uniform(-1,1)*sy,vx+R.uniform(-8,8),vy+R.uniform(-5,5),7,R.uniform(r0,r1),R.uniform(7,12),z=R.uniform(-8,8),drag=.2,rise=rise,e0=.15)
    return lambda f:puffs(C.at(f),*col,soft=soft,amax=amax)
def legfade(a,k=64): # 다리 위쪽은 늘 어둠에서 나온다: 그 칸에서 가장 높은 또렷한 줄부터 아래로 k 만큼 스며 나온다
    ys=np.where((a[...,3]>.5).sum(1)>14)[0]
    if not len(ys) or ys[0]>120: return a
    b=a.copy(); w=.5+.25*T1[(Yi*1.0).astype(int)%512,(Xi*1.0+60).astype(int)%512]*.5; b[...,3]*=np.clip((Yi-ys[0]-2-8*w)/k,0,1)**1.25; return b
def edge(also=None,l=0,r=0,t=0): # 칸 가장자리로 이어지는 부분을 어둠에 스며들게 한다
    def g(a): b=(also(a) if also else a).copy(); b[...,3]*=np.clip((Xi-1)/l,0,1) if l else 1; b[...,3]*=np.clip((N-2-Xi)/r,0,1) if r else 1; b[...,3]*=np.clip((Yi-1)/t,0,1) if t else 1; return b
    return g
def boom(seed,x,y,t0,col,hot=('#8a2410','#e06a20','#ffd890'),n=36,sp=16,glow='#c2401a',v=(10,32),r=(14,26),rise=1.7): # 터지는 순간: 속이 달아오른 연기 덩어리가 부풀어 검은 연기로 식는다
    S=Cloud(seed); H=Cloud(seed+1); R=S.r
    for i in range(n): a=R.uniform(-3.0,-.14); q=R.uniform(*v); S.add(t0+R.uniform(0,1.7),x+R.uniform(-1,1)*sp,y+R.uniform(-1,1)*sp*.4,np.cos(a)*q,np.sin(a)*q*1.05,7,R.uniform(*r),R.uniform(6.5,10),z=R.uniform(-8,8),drag=.34,rise=rise,e0=.28,g=R.uniform(.5,1.15))
    for i in range(n//2): a=R.uniform(-2.8,-.34); q=R.uniform(v[0]*.6,v[1]*.8); H.add(t0+R.uniform(0,1.3),x+R.uniform(-1,1)*sp*.7,y+R.uniform(-1,1)*sp*.3,np.cos(a)*q,np.sin(a)*q,5,R.uniform(r[0]*.55,r[1]*.62),R.uniform(2.6,4.6),z=R.uniform(-4,8),drag=.42,rise=rise*.8,e0=.12)
    return lambda f:layers(f,[puffs(S.at(f),*col,soft=.50,amax=.93,glow=glow,warp=.95),puffs(H.at(f),*hot,soft=.75,amax=.95,warp=1.1)])
def flash(x,y,rx,ry,col,a,f0,f1): return lambda f:glowdisc(x,y,rx,ry,col,a*(f>=f0)*(1-rp(f,f0,f1))) if f0<=f<f1 else None
def seq(*q): # 여러 겹(빈 것은 건너뛴다)
    def go(f):
        o=empty()
        for p in q:
            a=p(f)
            if a is not None: o=over(o,a)
        return o
    return go
def swoosh(jobs): # 칼날이 지나간 자리에 남는 초승달 잔광: jobs={칸:(중심x,중심y,안 반지름,밖 반지름,꼬리각,머리각,세기)} 각은 위가 0, 오른쪽이 +
    def go(f):
        if f not in jobs: return None
        cx,cy,r0,r1,a0,a1,k=jobs[f]; dx=(Xg-cx); dy=(cy-Yg)/.883; r=np.hypot(dx,dy); an=np.arctan2(dx,dy); t=np.clip((an-a0)/(a1-a0+1e-6),0,1)*((an-a0)*(an-a1)<=0); n=tex(T1,an*46+300,r*1.1+40); w=(r1-r0)*(.10+.62*t**1.3); q=(r1-2-r)/w; b=np.clip(1-np.abs(q*2-1)**2.2,0,1)*(q>0)*(q<1); al=np.clip(b*t**1.15*(.88+.35*n)*k,0,1)*(Yg<204); h=np.clip(1-np.abs(q-.22)/.24,0,1)*t**1.6; c=hexc('#5a0a12')+(hexc('#ff7a50')-hexc('#5a0a12'))*np.clip(h,0,1)[...,None]; return np.dstack([c,al]).astype(F)
    return go
def horn():
    base=table('firsthorn',(burst(320,10,12,x=66,sp=16,up=6,r=(11,20),w=24),SOIL,.5),(EM(321,9.8,30,x=170,y=116,vx=150,vy=(-60,90),g=40,size=(1.0,2.4),spread=10),'#ffb8a0','#8a1a18'),None,'#c84050',322,(18,23),pre=aura(118,86,70,'#5a0f1a',.45,6,10,17))(); fr=[]; R=np.random.default_rng(323); S=[(R.uniform(0,6.283),R.uniform(.85,1.15),R.uniform(12,22),R.uniform(0,99)) for _ in range(44)]
    for f,a in enumerate(base): # 나팔 입에서 밀려 나오는 거친 먼지 고리 둘
        L=[]
        for t0,mx in ((9.7,92),(11.6,74)):
            u=(f-t0)/6.5
            if not 0<=u<1: continue
            rr=18+mx*(1-(1-u)**2.2); P=[dict(x=172+np.cos(b)*rr*.62*k+u*14,y=112+np.sin(b)*rr*.92*k,r=q*(.55+.75*u),a=(1-u)**.7*.9,e=.10+.85*u,s=s) for b,k,q,s in S]; L.append(puffs(P,'#16100c','#5a4a3a','#b8a488',soft=.6,amax=.62))
        fr.append(layers(f,[a]+L))
    return fr
def shell():
    base=table('snipershell',(burst(330,9.6,22,x=118,sp=26,up=10,r=(15,29),w=40),STONE,.62),(EM(331,9.8,54,x=122,y=172,vx=190,vy=(40,290),g=190,size=(1.1,2.9),spread=20,over=2.4),'#ffe0a0','#c8501c'),(9.4,332,'#c8401a',86,9),'#ffb060',333,(18.5,23),ap=(3.0,5.6),grade=edge(None,0,20,16))(); A=boom(334,122,170,10.4,('#0b0908','#2e2622','#766a5e'),n=46,sp=20,v=(20,62),r=(17,33),rise=2.0); fr=[]
    for f,a in enumerate(base):
        L=[]
        if 4<=f<=10: # 날아온 길에 남는 뜨거운 바람
            t=np.clip((Yg-14)/(196-14),0,1); cx=128+66*(1-t); w=3+9*t; y1=200-83.7*(.98*.82*(1-rp(f,3.5,10)**1.6))-4; n=tex(T1,Xg*1.2+40+f*13,Yg*.2+90); q=np.clip(1.1-np.abs(Xg-cx-4)/(w*np.clip(1+.4*n,.5,1.6)),0,1)*(Yg<y1)*t**1.1; L.append(np.dstack([np.broadcast_to(hexc('#d8b890'),(N,N,3)),q*.40*rp(f,4,7)]).astype(F))
        L+= [glowdisc(122,164,74,56,'#ff7a30',.70*rp(f,10.0,11.2)*(1-rp(f,12.0,15))),a if f<12 else None,edge(None,10,10,34)(fade(A(f),1-rp(f,17.5,21.5))),None if f<12 else a_front(a,f)]; fr.append(layers(f,L))
    return fr
def a_front(a,f): # 터진 뒤에는 돌판과 벌어진 탄피가 연기 앞에 드러난다
    b=a.copy(); b[...,3]*=np.clip((Yg-(168-10*rp(f,12,16)*7))/16,0,1); return b
def seal():
    base=table('sealstamp',(burst(270,9.6,16,sp=26,up=5,r=(13,25),w=50),PAPER,.55),(EM(271,12.0,46,y=196,vx=46,vy=(50,170),g=-20,size=(1.0,2.4),spread=62,over=8),'#ffb868','#a8300f'),None,'#ff7a2a',272,(18.5,23),ap=(0,2.6))(); return [layers(f,[a,glowdisc(128,203,58,24,'#ff2a1a',.42*rp(f,12,13.5)*(1-rp(f,17,21)))]) for f,a in enumerate(base)]
def ramp_():
    base=table('rampart',(burst(340,9.8,24,sp=28,up=8,r=(16,31),w=56),('#1c1a1c','#5a5654','#b0aaa2'),.66),(EM(341,10,34,y=150,vx=95,vy=(20,190),g=150,size=(1.1,2.5),spread=56,over=4),'#ffe8c0','#a8743a'),None,'#e8c890',342,(19,23.3),ap=(0,2.6),grade=lift(1.10,(1.0,.98,.96)))(); D=cloudlet(343,[(12.8,16,16,128,196,60,6,14,28,0,-3,1.4)],('#1c1a1c','#5a5654','#b0aaa2'),.60); return [layers(f,[glowdisc(124,120,54,70,'#ffc070',.55*rp(f,10,12.4)*(1-rp(f,15.5,19.5))),a,D(f)]) for f,a in enumerate(base)]
import math
def _pb(): # 칼날 각을 입체와 똑같이 셈해 잔광 자리를 맞춘다
    from math import sin
    ei=lambda u,p:max(0,min(1,u))**p; eo=lambda u,p:1-(1-max(0,min(1,u)))**p; r=lambda f,a,b:max(0,min(1,(f-a)/(b-a))); A=lambda f:-1.42+2.90*(ei(r(f,5.6,10.2),1.9)*.52+eo(r(f,10.2,15.2),1.7)*.48); B=lambda f:1.50-3.0*(ei(r(f,10.4,13.0),1.5)*.55+eo(r(f,13.0,16.6),1.6)*.45); J={}
    for f in (8,9,10,11): J[f]=(128-94.8*.30*sin(A(f)),200+83.7*.45,60,156,max(-1.45,A(f)-1.15),A(f)-.05,.95)
    for f in (13,14,15,16): J[f]=(128-94.8*.30*sin(B(f)),204+83.7*.45,60,152,min(1.45,B(f)+1.15),B(f)+.05,.95)
    return J
PB=_pb()
T=dict(
 rootcore=table('rootcore',(burst(250,9.4,14,sp=22,up=9,r=(14,27)),VIO,.55),(EM(251,9.8,30,x=132,y=120,vx=110,vy=(10,170),g=90,size=(1.0,2.4),spread=26),'#d8b0ff','#5a1f86'),None,'#a05ac8',253,(18,23),ap=(0,2.6),pre=both(aura(120,96,84,'#4a1a5a',.42,6,11,18),rimlit('rootcore','#a04ad0',.45),rimtime('rootcore','#d08cff',{10:.95,11:.80,12:.45},3.2))),
 stitch=table('stitch',(burst(255,9.6,8,sp=18,up=5,r=(11,20)),SOIL,.42),(EM(256,9.8,26,y=170,vx=90,vy=(40,170),g=140,size=(1.0,2.2),spread=34),'#ffa8a0','#7a0f1a'),None,'#c84050',257,(18,23),ap=(0,3),grade=topfade(4,26)),
 patrol=table('patrol',(burst(260,9.6,18,x=134,sp=25,up=6,r=(14,27),w=40),STONE,.62),(EM(261,9.7,22,x=136,vx=95,vy=(40,170),size=(1.0,2.2),spread=36),'#ffc0b0','#8a1a20'),(9.4,262,'#a01c28',80,8),'#c84050',263,(18.5,23),ap=(0,3.2),grade=legfade,pre=cloudlet(264,[(12.7,13.6,10,84,222,20,4,11,20,0,-2,1.0)],STONE,.55)),
 loopring=table('loopring',(burst(266,9.8,12,sp=22,up=6,r=(13,24),w=40),DARKG,.52),(EM(267,9.8,34,y=120,vx=120,vy=(0,190),g=150,size=(1.1,2.5),spread=60),'#ffb0a8','#8a101c'),None,'#c84050',268,(18,23),ap=(0,3),pre=both(aura(118,88,86,'#5a0f1a',.50,5,10,17),rimlit('loopring','#d8304a',.40))),
 tide=table('tide',(burst(273,10.4,14,sp=30,up=6,r=(15,28),w=56),VIO,.50),(EM(274,10.2,40,y=196,vx=130,vy=(60,230),g=230,size=(1.2,2.8),spread=70,over=3),'#c8a8ff','#2a1250'),None,'#a05ac8',275,(18.5,23),wet=True,ap=(0,3),pre=rimlit('tide','#8a4ad0',.40),grade=lift(1.10,(1.02,.98,1.04))),
 sealstamp=seal,
 phaseblade=table('phaseblade',(burst(280,9.0,14,sp=26,up=7,r=(12,24),w=54),GREY,.50),(EM(281,8.0,66,y=196,vx=150,vy=(60,260),g=240,size=(1.0,2.6),spread=70,over=7),'#ffe0b0','#d0401c'),None,'#ff7a3a',282,(18,23),pre=lambda f:(lambda J:swoosh(J)(f))(PB)),
 cmdwire=table('cmdwire',(burst(285,9.6,14,x=183,sp=20,up=7,r=(12,23),w=18),STONE,.58),(EM(286,10.8,40,x=118,y=112,vx=120,vy=(-40,150),g=220,size=(1.0,2.5),spread=8,over=3.5),'#ffd8c8','#d01824'),None,'#e0303a',287,(18,23),pre=rimlit('cmdwire','#d01828',.45),post=flash(118,108,26,24,'#ff6a5a',.7,11,12.6)),
 mirrormask=table('mirrormask',(burst(290,9.8,8,sp=20,up=5,r=(11,21)),VIO,.42),(EM(291,9.8,34,y=130,vx=110,vy=(-10,170),g=160,size=(1.0,2.5),spread=40),'#f4f0ff','#6a4a8a'),None,'#c84a6a',292,(18,23),ap=(0,3),pre=aura(118,80,92,'#3a1440',.55,4,10,17)),
 shutter=table('shutter',(burst(295,10.0,20,sp=26,up=5,r=(14,27),w=52),SOIL,.60),(EM(296,12.0,44,y=170,vx=60,vy=(20,170),g=-10,size=(1.0,2.5),spread=52,over=6),'#ffc070','#c0340f'),None,'#ff7a2a',297,(18.5,23),ap=(0,2.6),pre=aura(128,86,88,'#ff5a1a',.46,12,15,20),post=lambda f:seq(cloudlet(298,[(12.5,16,10,128,96,40,10,11,21,0,-7,1.1)],('#0c0a0a','#2c2624','#6a5e58'),.45),lambda f:glowdisc(128,116,52,62,'#ff6a20',.30*rp(f,12.5,15)*(1-rp(f,17,20))))(f)),
 clap=table('clap',(burst(300,9.8,16,sp=28,up=8,r=(15,29),w=40),ICEY,.50),(EM(301,9.9,44,y=112,vx=140,vy=(-60,170),g=120,size=(1.1,2.8),spread=18,over=3),'#f8fdff','#5aa0c4'),None,'#b0e4ff',302,(18,23),ap=(0,3),post=flash(128,112,60,56,'#eaf8ff',.85,10,12.4)),
 gavelruler=table('gavelruler',(burst(305,9.6,18,x=140,sp=27,up=6,r=(14,27),w=50),PAPER,.58),(EM(306,9.7,26,x=142,vx=100,vy=(50,190),size=(1.0,2.3),spread=40),'#fff0c8','#8a6a34'),None,'#e8c070',307,(18.5,23),ap=(0,3)),
 papercastle=table('papercastle',(burst(310,9.8,18,sp=26,up=6,r=(14,27),w=56),PAPER,.58),(EM(311,9.8,34,y=130,vx=90,vy=(10,170),g=110,size=(1.0,2.4),spread=60),'#ffe8a8','#a8702a'),None,'#ffd070',312,(18.5,23),ap=(0,2.6)),
 firsthorn=horn,
 snipershell=shell,
 inkhook=table('inkhook',(burst(350,9.8,16,sp=26,up=11,r=(17,31),w=30,rise=1.4),INKY,.62),(EM(351,9.8,34,y=176,vx=110,vy=(70,230),g=220,size=(1.2,3.0),spread=26,over=2.5),'#4a4468','#08060e'),None,'#6a5a90',352,(18,23),ap=(0,2.6),grade=topfade(2,22),post=cloudlet(353,[(11.5,16,18,128,150,44,22,16,30,0,-6,1.6)],INKY,.58)),
 sleevehorn=table('sleevehorn',(burst(355,10,12,x=112,sp=22,up=6,r=(13,25),w=30),DARKG,.50),(EM(356,10.2,46,x=104,y=108,vx=70,vy=(30,170),g=-30,size=(1.2,3.0),spread=30,over=5),'#ffe8b8','#c8843a'),None,'#e8a850',357,(18,23),ap=(0,3),pre=both(aura(108,92,82,'#5a1a12',.45,4,9,14),rimlit('sleevehorn','#a03a2a',.40)),post=flash(98,116,44,40,'#ffd08a',.8,10,13)),
 rampart=ramp_,
)
if __name__=='__main__': run(T)
