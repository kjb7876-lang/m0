# 3부(u20x)·쉼터(l30x) 겹치기
from comp import *; import c1
from c1 import table,layers,after,EM,SOIL,GREY
from c2 import bolt
def dusk(a): # 색이 거의 없는 밝은 면(깃·돌)만 검푸르게 눌러, 검은 날개가 회색으로 뜨지 않게 한다. 금장식과 푸른 빛줄기는 그대로
    b=a.copy(); c=b[...,:3]; mx=c.max(-1); sa=(mx-c.min(-1))/np.maximum(mx,1e-3); w=np.clip((.34-sa)/.12,0,1)*np.clip((.86-mx)/.12,0,1); q=np.stack([np.interp(mx,[0,.25,.42,.60,.86],v) for v in ([.05,.13,.25,.40,.66],[.05,.14,.28,.44,.71],[.07,.19,.37,.56,.82])],-1); b[...,:3]=c*(1-w[...,None])+q*w[...,None]; return b.astype(F)
def drone():
    base=table('drone',(burst(50,10,8,x=128,sp=16,up=5,r=(11,20)),GREY,.5),(EM(51,9.9,22,vx=80,vy=(40,150),size=(1.0,2.1),spread=14),'#ffb0a0','#8a1014'),None,'#ff5a4a',41,(18.5,23),ap=(0,3))(); fr=[]
    for f,a in enumerate(base): # 붉은 조준빛이 자리를 훑다가 한 점으로 모인다
        k=rp(f,2,5)*(1-rp(f,10.5,13)); w=34*(1-rp(f,4,9.5))+5; y0=96+(f>=8)*18; t=np.clip((Yg-y0)/(202-y0),0,1); q=np.clip(1-np.abs(Xg-128)/(3+w*t),0,1)**.7*(t>0)*(Yg<206); ring=np.clip(1-np.abs(np.hypot((Xg-128),(Yg-203)/.45)-w-6)/2.6,0,1); L=np.dstack([np.broadcast_to(hexc('#ff4a42'),(N,N,3)),np.clip(q*.34+ring*.95,0,1)*k]).astype(F); fr.append(over(L,a))
    return fr
def gate():
    base=table('gate',(burst(52,8.2,16,sp=24,up=6,r=(15,28),w=46),GREY,.62),(EM(53,9.4,26,y=150,vx=80,vy=(20,150),g=20,size=(1.1,2.4),spread=44),'#f4ffff','#6a9aa4'),None,'#cfeef4',43,(18.5,23))(); fr=[]
    for f,a in enumerate(base): # 문 안의 흰빛은 안쪽으로 깊어지고, 바닥으로 길게 새어 나온다
        k=rp(f,8.8,10.4)*(1-rp(f,14,19)); L=a[...,:3].min(-1); m=np.clip((L-.72)/.2,0,1)*(Yg>40)*(a[...,3]>.5); d=np.clip(np.hypot((Xg-128)/62,(Yg-120)/92),0,1); a=a.copy(); a[...,:3]=a[...,:3]*(1-m[...,None])+(hexc('#ffffff')*(1-d[...,None])+hexc('#8fbccb')*d[...,None])*m[...,None]
        t=np.clip((Yg-196)/44,0,1); w=46+44*t; q=np.clip(1-np.abs(Xg-128)/w,0,1)**.6*(t>0)*(1-t)*.62*k; fr.append(over(np.dstack([np.broadcast_to(hexc('#8db8c6'),(N,N,3)),q]).astype(F),a))
    return fr
def eye():
    base=table('eye',None,(EM(54,10,18,y=140,vx=70,vy=(10,90),g=80,size=(1.0,2.0),spread=60),'#c8d8e8','#1c2430'),None,'#4a5a72',45,(18,23))(); S=Cloud(55); R=S.r; fr=[]
    for i in range(26): an=R.uniform(0,6.28); S.add(R.uniform(1,15),128+np.cos(an)*54,116+np.sin(an)*46,np.cos(an)*5,np.sin(an)*4-3,8,R.uniform(16,30),R.uniform(7,12),z=np.sin(an)*9,drag=.2,rise=1.2,e0=.15)
    for f,a in enumerate(base): b,fn=split(S.at(f)); fr.append(layers(f,[puffs(b+fn,'#07070c','#1a1b26','#3e4258',soft=.55,amax=.62*(1-rp(f,17,23))),a]))
    return fr
T=dict(drone=drone,gate=gate,eye=eye,
 press=table('press',(burst(56,9.6,14,sp=22,up=5,r=(13,25),w=30),GREY,.6),(EM(57,9.6,32,y=130,vx=120,vy=(-20,170),g=170,size=(1.2,2.6),spread=10),'#ffe0a0','#c0401a'),None,'#ff9a5a',47,(18.5,23)),
 vortex=table('vortex',None,(EM(58,10,20,y=112,vx=110,vy=(-60,110),g=20,size=(1.0,2.2),spread=30),'#c8d0ff','#2a3070'),None,'#8f9ce8',49,(20,23.4),pre=lambda f:glowdisc(128,112,84,78,'#2a2f6a',.55*rp(f,2,9)*(1-rp(f,13,19)))),
 dogtag=table('dogtag',(burst(59,9.8,8,y=150,sp=18,up=5,r=(10,18)),GREY,.4),(EM(60,9.7,30,y=128,vx=115,vy=(-10,150),g=170,size=(1.1,2.4),spread=50),'#ffd0a0','#c0301a'),None,'#ff7a4a',51,(18.5,23),ap=(0,3.5)),
 scroll=table('scroll',None,(EM(61,10.5,18,y=120,vx=80,vy=(0,120),g=60,size=(1.0,2.0),spread=40),'#ff9a8a','#8a1018'),None,'#d83a3a',53,(19.5,23.3)),
 cables=table('cables',(burst(62,9.6,16,sp=26,up=5,r=(13,25),w=60),('#0c1314','#2c4240','#86a8a0'),.55),(EM(63,9.6,32,vx=100,vy=(30,150),size=(1.0,2.2),spread=74),'#d0fff2','#1f8a78'),(9.4,71,'#48e0c0',86,8),'#5affdc',55,(18,23)),
 club=table('club',(burst(64,9.6,22,x=150,sp=30,up=9,r=(16,32),w=34),SOIL,.76),(EM(65,9.8,16,x=150,vx=90,vy=(40,150),size=(1.2,2.4),spread=30),'#e0c49a','#5a3a1c'),(9.4,81,'#8a4a20',92,10),'#a8763a',57,(18.5,23),ap=(0,3)),
 sixblades=table('sixblades',(burst(66,9.4,14,sp=20,up=7,r=(14,26)),('#12141c','#343a4c','#8c96b0'),.6),(EM(67,9.6,30,vx=85,vy=(60,190),size=(1.1,2.4),spread=30),'#e4ecff','#3a56a8'),(9.4,91,'#7fa0ff',80,6),'#9fb8ff',59,(18,23),ap=(0,4),grade=dusk),
)
if __name__=='__main__': run(T)
