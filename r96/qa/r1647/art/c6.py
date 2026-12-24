# R1647 스토리 보스 다시 그린 그림 겹치기(b1~)
from comp import *; import c1
from c1 import table,layers,after,EM,SOIL,GREY,streak
from c2 import aura,FR,bolt
from c4 import STONE,DARKG,COLD,SAND,lift,rimlit,both,rimtime
from c5 import VIO,INKY,PAPER,ICEY,topfade,cloudlet,legfade,edge,boom,flash,seq
def gate2():
    base=table('gate2',(burst(52,8.2,16,sp=24,up=6,r=(15,28),w=46),GREY,.62),(EM(53,10.2,60,y=150,vx=-6,vy=(-20,120),g=-20,size=(1.1,2.6),spread=70,over=5),'#f4ffff','#6a9aa4'),None,'#cfeef4',43,(18.5,23))(); fr=[]; R=np.random.default_rng(521); W=[(R.uniform(0,6.283),R.uniform(70,112),R.uniform(0,5),R.uniform(4,9)) for _ in range(46)]
    for f,a in enumerate(base): # 문 안의 흰빛은 안쪽으로 깊어지고, 바닥으로 길게 새어 나온다. 부딪힌 뒤엔 둘레의 티끌을 빨아들인다
        k=rp(f,8.8,10.4)*(1-rp(f,15,18.5)); wide=1-.96*rp(f,12.5,17.2)**1.7; L=a[...,:3].min(-1); m=np.clip((L-.72)/.2,0,1)*(Yg>40)*(a[...,3]>.5); d=np.clip(np.hypot((Xg-128)/max(10,62*wide),(Yg-120)/92),0,1); a=a.copy(); a[...,:3]=a[...,:3]*(1-m[...,None])+(hexc('#ffffff')*(1-d[...,None])+hexc('#8fbccb')*d[...,None])*m[...,None]
        t=np.clip((Yg-196)/46,0,1); w=(50+50*t)*(.35+.65*wide); q=np.clip(1-np.abs(Xg-128)/w,0,1)**.6*(t>0)*(1-t)*.80*k; o=over(np.dstack([np.broadcast_to(hexc('#a8d0dc'),(N,N,3)),q]).astype(F),glowdisc(128,120,84*(.5+.5*wide),84,'#7fa9b6',.42*k)); o=over(o,a)
        al=np.zeros((N,N),F) # 빨려 드는 바람결
        for an,rr,t0,l in W:
            u=(f-10.4-t0)/l
            if not 0<u<1: continue
            r=rr*(1-u**1.4); b=an+1.6*u; x,y=128+np.cos(b)*r,118+np.sin(b)*r*.86; tx,ty=np.cos(b)*(8+10*u),np.sin(b)*(8+10*u)*.86; b_=win((x+x+tx)/2,(y+y+ty)/2,16)
            if not b_: continue
            X=Xg[b_[0]:b_[1],b_[2]:b_[3]]-x; Y=Yg[b_[0]:b_[1],b_[2]:b_[3]]-y; q2=np.clip((X*tx+Y*ty)/(tx*tx+ty*ty),0,1); dd=np.hypot(X-q2*tx,Y-q2*ty); al[b_[0]:b_[1],b_[2]:b_[3]]=np.maximum(al[b_[0]:b_[1],b_[2]:b_[3]],np.clip(1.6*(1-q2)+.4-dd,0,1)*.8*np.sin(np.pi*u))
        fr.append(over(o,np.dstack([np.broadcast_to(hexc('#e4f6fa'),(N,N,3)),al]).astype(F)))
    return fr
def eye2():
    base=table('eye2',None,(EM(54,11.8,42,y=120,vx=120,vy=(-20,170),g=190,size=(1.2,2.8),spread=30,over=2.2),'#cfd8e4','#0c0e16'),None,'#5a6480',45,(17.5,23))(); S=Cloud(55); R=S.r; fr=[]
    for i in range(26): an=R.uniform(0,6.28); S.add(R.uniform(1,12),128+np.cos(an)*54,116+np.sin(an)*46,np.cos(an)*5,np.sin(an)*4-3,8,R.uniform(16,30),R.uniform(7,12),z=np.sin(an)*9,drag=.2,rise=1.2,e0=.15)
    for i in range(22): an=R.uniform(0,6.28); S.add(R.uniform(11.8,13.4),128+np.cos(an)*20,130+np.sin(an)*16,np.cos(an)*34,np.sin(an)*20-8,8,R.uniform(17,32),R.uniform(7,11),z=np.sin(an)*9,drag=.3,rise=1.4,e0=.2)
    edge2=rimtime('eye2','#7c98d8',{11:.30,12:.62,13:.66,14:.62,15:.56,16:.48,17:.38,18:.26,19:.14},1.9) # 검은 조각이 어두운 바닥에 묻히지 않게 가는 푸른 테
    for f,a in enumerate(base): b,fn=split(S.at(f)); fr.append(layers(f,[puffs(b+fn,'#07070c','#1a1b26','#3e4258',soft=.55,amax=.66*(1-rp(f,18,23))),glowdisc(128,116,70,60,'#8a1a22',.34*rp(f,8.5,11)*(1-rp(f,11.8,14))),edge2(f),a]))
    return fr
T=dict(gate2=gate2,eye2=eye2,
 sundial2=table('sundial2',(burst(301,9.4,18,sp=26,up=7,r=(14,27),w=54),VIO,.56),(EM(302,9.8,44,y=180,vx=70,vy=(40,210),g=60,size=(1.0,2.5),spread=64,over=5),'#d8c0ff','#4a2a86'),(9.6,303,'#8a5ae0',88,10),'#9a70f0',304,(18.5,23),ap=(0,3),pre=aura(180,90,34,'#5a2ab0',.42,6,11,17)),
)
if __name__=='__main__': run(T)
