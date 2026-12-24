# R1647 다시 그린 셋 겹치기: 미카엘라 성벽 · 상대 초인 진동 칼날 · 스토리텔러 바늘과 책
from comp import *; import c1, math
from c1 import table,layers,after,EM,SOIL,GREY,streak
from c2 import aura,FR,bolt
from c4 import STONE,DARKG,COLD,SAND,lift,rimlit,both
from c5 import VIO,INKY,PAPER,ICEY,topfade,cloudlet,edge,boom,flash,seq,swoosh
PALE=('#23262f','#666d7c','#bcc3d0')
def rampart2():
    base=table('rampart2',(burst(340,9.8,20,sp=30,up=8,r=(15,29),w=62),PALE,.60),(EM(341,10,34,y=150,vx=105,vy=(20,190),g=160,size=(1.1,2.5),spread=50,over=3),'#ffe8c0','#a8743a'),None,'#aab6cc',342,(19,23.3),ap=(0,1.6),grade=topfade(2,22))(); A=cloudlet(343,[(.4,5.5,14,128,203,66,5,12,24,0,-4,1.1),(13.2,16.0,20,128,196,74,7,14,29,0,-4,1.3)],PALE,.56)
    return [layers(f,[glowdisc(128,170,40,40,'#ffcf86',.45*rp(f,5,9)*(1-rp(f,10.4,12.4))),a,glowdisc(134,160,34,26,'#fff0cc',.75*(f>=10)*(1-rp(f,10,12.2))) if 10<=f<12.2 else None,fade(A(f),1-rp(f,19,22.6))]) for f,a in enumerate(base)]
def _jobs(): # 칼날 각을 입체와 똑같이 셈해 잔광 자리를 맞춘다(두 번째 날은 반대쪽)
    ei=lambda u,p:max(0,min(1,u))**p; r=lambda f,a,b:max(0,min(1,(f-a)/(b-a))); L=lambda f,t0:-.10+1.36*ei(r(f,t0+.3,t0+3.1),1.5); D=math.cos(.5); J={}
    for f in (11,12,13): a=L(f,9.8)*.92; J[f]=[(128-94.8*.22*D,204,58,158,max(-.1,a-.95),a-.04,.95)]
    for f in (13,14,15,16): a=-L(min(f,15.1),12.0)*.92; J.setdefault(f,[]).append((128+94.8*.22*D,206,58,158,min(.1,a+.95),a+.04,.95*(1-.5*(f>15))))
    return J
PB=_jobs()
def trail(f):
    if f not in PB: return None
    o=empty()
    for q in PB[f]: o=over(o,swoosh({f:q})(f))
    return o
def book_ink(f): return cloudlet(353,[(10.4,14.5,18,128,158,40,18,14,27,0,-8,1.5)],INKY,.50)(f)
T=dict(
 rampart2=rampart2,
 phaseblade2=table('phaseblade2',(burst(280,9.0,12,sp=24,up=7,r=(12,23),w=50),GREY,.48),(EM(281,9.0,74,y=192,vx=160,vy=(60,280),g=260,size=(1.0,2.8),spread=50,over=6),'#ffe6bc','#e0481c'),None,'#ff7a3a',282,(18.6,23),pre=trail,post=lambda f:glowdisc(124,196,46,22,'#ff6a30',.55*rp(f,9,10.2)*(1-rp(f,11,14)))),
 inkhook2=table('inkhook2',(burst(350,9.8,10,sp=24,up=8,r=(14,26),w=34,rise=1.2),INKY,.50),(EM(351,9.8,30,y=160,vx=120,vy=(60,230),g=230,size=(1.2,3.0),spread=30,over=2.5),'#3a3654','#07060c'),None,'#8a7a5a',352,(18.6,23.2),ap=(0,2.4),grade=topfade(2,20),post=book_ink),
)
if __name__=='__main__': run(T)
