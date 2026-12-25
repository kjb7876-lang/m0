# R1647 스토리 보스 다시 그린 그림 겹치기 2차(b2~): 1부 여덟
from comp import *; import c1, math
from c1 import table,layers,after,EM,SOIL,GREY,streak
from c2 import aura,FR,bolt,potshade
from c4 import STONE,DARKG,COLD,SAND,lift,rimlit,both
from c3 import dusk
from c5 import VIO,INKY,PAPER,ICEY,topfade,cloudlet,legfade,edge,boom,flash,seq,swoosh
PALE=('#23262f','#666d7c','#bcc3d0'); BOGC=('#15180a','#4a5220','#a4ab52')
def thud(seed,t0,x,y,col,amax=.6,n=16,sp=26,r=(13,26),up=7,sx=26): # 늦게 떨어지는 것이 일으키는 먼지
    return cloudlet(seed,[(t0,t0+1.4,n,x,y,sx,5,r[0],r[1],0,-up*.6,1.2)],col,amax)
def glow(x,y,rx,ry,col,a,t0,t1,t2,t3): return lambda f:glowdisc(x,y,rx,ry,col,a*rp(f,t0,t1)*(1-rp(f,t2,t3))) if t0<f<t3 else None
def stack(*L): # 여러 겹을 차례로 얹는다
    def g(f):
        o=empty()
        for q in L:
            a=q(f)
            if a is not None: o=over(o,a)
        return o
    return g
def dull(k,t=(1,1,1)): # 채도를 k 만큼 뺀다
    def go(a): b=a.copy(); c=b[...,:3]; L=(c*np.array([.3,.59,.11],F)).sum(-1,keepdims=True); b[...,:3]=np.clip((c*(1-k)+L*k)*np.array(t,F),0,1); return b
    return go
def soft(k,at=.55): # 하얗게 날아간 밝은 면을 k 만큼 눌러 결을 살린다
    def go(a): b=a.copy(); c=b[...,:3]; L=(c*np.array([.3,.59,.11],F)).sum(-1,keepdims=True); b[...,:3]=c*(1-k*np.clip((L-at)/(1-at),0,1)); return b
    return go
def con(k,mid=.42): # 명암 벌리기
    def go(a): b=a.copy(); b[...,:3]=np.clip((b[...,:3]-mid)*k+mid,0,1); return b
    return go
def chain_(*q): # 색 손질을 차례로
    def go(a):
        for g in q: a=g(a)
        return a
    return go
T=dict(
 root2=table('root2',(burst(403,9.0,14,x=112,sp=18,up=11,r=(15,28)),SOIL,.68),(EM(404,12.6,30,x=196,y=194,vx=80,vy=(50,180),size=(1.1,2.4),spread=24),'#ff8a60','#6a1414'),(3,411,'#d12835',62,9),'#8a2c26',403,(19,23),post=thud(405,12.5,194,197,SOIL,.66,18)),
 bog2=table('bog2',(burst(412,10,12,sp=17,up=12,r=(16,28),rise=1.0),BOGC,.46),None,None,'#b8c850',411,(19,23),wet=True,post=cloudlet(413,[(13.2,16.5,12,128,176,40,10,13,25,0,-6,1.4)],BOGC,.34)),
 pillar2=table('pillar2',(burst(418,8.8,14,sp=18,up=8,r=(14,26)),('#121016','#36303e','#8a8096'),.66),(EM(419,10.4,40,y=120,vx=95,vy=(20,170),size=(1.1,2.5),spread=26,over=3),'#e8c0ff','#5a2a90'),(3,451,'#9a4ae8',72,9),'#a860f0',409,(19,23),post=stack(glow(128,112,46,60,'#a860f0',.42,9.2,10.6,11.4,13.6),thud(420,12.6,172,196,('#121016','#36303e','#8a8096'),.56,12,20),thud(421,13.8,92,196,('#121016','#36303e','#8a8096'),.56,12,20))),
 scalpel2=table('scalpel2',None,(EM(409,8.6,14,x=128,y=190,vx=56,vy=(30,110),g=200,size=(1.0,2.0),spread=56,over=3),'#e8f6f2','#5a7a74'),None,'#6a8a84',407,(19,23),ap=(0,3),pre=glow(128,196,80,22,'#0c1614',.55,1,4,19,23)),
 syringe2=table('syringe2',None,(EM(420,12.6,34,y=120,vx=110,vy=(20,170),g=230,size=(1.2,2.6),spread=26,over=2.4),'#e6fff2','#33601c'),None,'#8fc84a',411,(19,23),ap=(0,3.0),post=cloudlet(422,[(12.8,16,12,128,150,34,16,14,26,0,-8,1.5)],('#10180a','#44662a','#b4d884'),.36),grade=dull(.48,(1.02,.94,.80))),
 crownfall2=table('crownfall2',(burst(422,9.4,16,sp=20,up=8,r=(14,26)),GREY,.62),(EM(423,9.8,32,vx=95,vy=(60,190),size=(1.2,2.5),spread=36),'#ffe6a0','#8a4a14'),(9.4,461,'#c03a24',72,9),'#e8b04a',413,(19,23),ap=(0,3.4)),
 halo2=table('halo2',None,(EM(424,11.2,46,y=112,vx=105,vy=(-40,130),g=120,size=(1.2,2.6),spread=56,over=3,life=(5,10)),'#fff0c0','#b07a24'),None,'#ffd98a',415,(18.6,22.8),ap=(0,2.6),pre=aura(112,76,72,'#c08a3a',.32,7,10,14),k=.1),
 snail2=table('snail2',(burst(426,9.4,12,x=100,sp=18,up=6,r=(13,25)),('#15121a','#3c3648','#948ca8'),.46),None,None,'#a79fc8',417,(19,23),post=thud(427,14.2,92,194,('#15121a','#3c3648','#948ca8'),.50,14,22)),
)
def bolts(col,jobs): # 정한 칸에만 치는 번개 줄기 {칸:[(x0,y0,x1,y1,굵기,세기)…]}
    def g(f):
        L=jobs.get(f)
        if not L: return None
        o=empty()
        for i,(x0,y0,x1,y1,w,k) in enumerate(L): o=over(o,bolt(f*11+i,x0,y0,x1,y1,w,col,jag=.24,a=k))
        return o
    return g
def embers(seed,t0,n,hot,cold,**k): # 두 번째로 튀는 불티
    E=EM(seed,t0,n,**k); return lambda f:sparks([(x,y,vx,vy,z,b) for x,y,vx,vy,z,b in E.at(f)],hot,cold)
T['scalpel2']=table('scalpel2',None,(EM(409,8.6,14,x=128,y=190,vx=56,vy=(30,110),g=200,size=(1.0,2.0),spread=56,over=3),'#e8f6f2','#5a7a74'),None,'#6a8a84',407,(19,23),ap=(0,3),pre=glow(128,196,80,22,'#0c1614',.55,1,4,19,23),grade=dull(.22,(1.0,.97,.95)))
RUSTY=('#12100e','#3c342c','#94877a')
T.update(
 mirror2=table('mirror2',None,(EM(428,10.6,40,y=128,vx=110,vy=(-30,150),g=70,size=(1.1,2.3),spread=36,over=2),'#eafff6','#3f9a86'),None,'#a8ffe4',419,(19.4,23),post=stack(embers(429,15.2,30,'#eafff6','#3f9a86',y=190,vx=90,vy=(40,170),g=200,size=(1.0,2.2),spread=34),thud(430,15.2,128,197,COLD,.40,14,24,(12,22))),grade=chain_(dull(.66,(.74,.83,.79)),con(1.30,.42),soft(.30,.62))),
 pot2=table('pot2',(burst(430,11.2,10,x=168,sp=15,up=12,r=(14,25),rise=1.5),('#1c2008','#5c6a1e','#c2d060'),.40),None,None,'#c8e05a',421,(19,23),ap=(0,3.0),post=cloudlet(431,[(13.6,16.6,16,150,176,44,14,15,28,0,-7,1.5)],('#1c2008','#5c6a1e','#c2d060'),.38),grade=dull(.46,(.96,.88,.74))),
 spears2=table('spears2',(burst(436,8.8,16,sp=22,up=8,r=(14,26),w=40),('#141212','#3e3934','#948a7e'),.62),(EM(437,9.4,22,vx=70,vy=(80,200),size=(1.1,2.3),spread=50),'#ffe2a0','#8a5a20'),None,'#e8b45a',427,(19,23),post=stack(embers(438,11.4,24,'#ffe2a0','#8a5a20',vx=100,vy=(70,190),size=(1.1,2.3),spread=50),thud(439,16.4,128,196,('#141212','#3e3934','#948a7e'),.62,22,36,(14,27),sx=52))),
 press2=table('press2',(burst(456,9.6,12,sp=22,up=5,r=(13,24),w=30),GREY,.56),(EM(457,9.6,30,y=134,vx=110,vy=(-20,160),g=170,size=(1.2,2.5),spread=10),'#ffe0a0','#c0401a'),None,'#ff9a5a',447,(19,23),post=stack(embers(458,12.2,44,'#ffe0a0','#c0401a',y=130,vx=140,vy=(-20,190),g=170,size=(1.2,2.8),spread=12),thud(459,15.3,70,197,GREY,.60,14,26,(13,25),sx=30),thud(460,15.5,186,197,GREY,.60,14,26,(13,25),sx=30))),
 dogtag2=table('dogtag2',(burst(462,9.8,8,y=156,sp=18,up=5,r=(10,18)),GREY,.38),(EM(463,9.9,46,y=132,vx=125,vy=(-10,170),g=170,size=(1.1,2.6),spread=44),'#ffd0a0','#c0301a'),None,'#ff7a4a',451,(19,23),ap=(0,3.0),post=thud(464,12.2,128,197,GREY,.58,16,28,(13,25),sx=34)),
 cables2=table('cables2',(burst(465,9.6,16,sp=26,up=5,r=(13,24),w=58),('#0c1314','#2c4240','#86a8a0'),.52),(EM(466,9.6,30,vx=100,vy=(30,150),size=(1.0,2.2),spread=70),'#d0fff2','#1f8a78'),(9.4,471,'#48e0c0',76,8),'#5affdc',455,(19,23),post=stack(bolts('#48e0c0',{10:[(56,190,128,176,2.4,.9),(202,190,128,176,2.4,.9)],11:[(62,184,104,204,2.0,.8),(196,186,150,206,2.0,.8)],12:[(120,140,184,176,2.4,.9),(110,170,60,150,2.0,.7)],13:[(150,150,96,184,2.4,.9),(170,176,206,160,2.0,.7)],14:[(128,178,176,160,2.0,.6)]}),embers(467,12.4,20,'#d0fff2','#1f8a78',y=170,vx=90,vy=(40,170),size=(1.0,2.1),spread=30))),
 club2=table('club2',(burst(468,9.6,16,x=150,sp=26,up=8,r=(15,28),w=30),SOIL,.70),(EM(469,9.8,12,x=150,vx=90,vy=(40,150),size=(1.2,2.4),spread=30),'#e0c49a','#5a3a1c'),(9.4,481,'#8a4a20',80,10),'#a8763a',457,(19,23),ap=(0,2.6),post=stack(thud(482,13.8,152,195,SOIL,.76,26,36,(15,31),9,sx=36),embers(483,14.0,26,'#e8c898','#5a3a1c',x=152,vx=120,vy=(60,210),size=(1.2,2.8),spread=26))),
 sixblades2=table('sixblades2',(burst(484,9.4,12,sp=20,up=7,r=(14,25)),('#12141c','#343a4c','#8c96b0'),.56),(EM(485,9.6,26,vx=85,vy=(60,190),size=(1.1,2.4),spread=30),'#e4ecff','#3a56a8'),(9.4,491,'#7fa0ff',70,6),'#9fb8ff',459,(19,23),ap=(0,3.4),grade=dusk,pre=glow(126,160,40,58,'#5a78e0',.50,10.4,12.4,13.2,16.4),post=embers(486,12.4,30,'#f0f4ff','#3a56a8',y=170,vx=80,vy=(60,230),g=110,size=(1.0,2.4),spread=14)),
)

# --- b4: 대수문장 04·09, 파란 집행자, 그레이트 01·02·03·05·06, 7·8부 앞쪽 ---
SANDY=('#0a0a12','#26263a','#6a74a8')
def lamps2(f): # 켜진 등의 푸른 번짐과, 하나씩 터질 때의 번쩍임, 웅덩이에 비친 빛
    d=rp(f,8,10)**2; z0=.24*(1-d)-1.9*(1-ease(rp(f,0,3.5))); L=[]; n=0
    for i,tb in enumerate((10.7,11.5,12.3)):
        on=rp(f,1+i*3,2.2+i*3)*(f<tb); y=200-(83.7*(.84+i*.345+z0)-1)*.80; n+=on/3
        if on>0 and y<200: L.append(glowdisc(181,y,32,24,'#4fa4ff',.52*on))
        if tb<=f<tb+2.2: L.append(glowdisc(181,y,42,31,'#8accff',.80*(1-rp(f,tb,tb+2.2))))
    if n>0: L.append(glowdisc(146,203,56,17,'#58b4ff',.60*n*ease(rp(f,3,6))))
    o=empty()
    for a in L: o=over(o,a)
    return o
T.update(
 scythe2=table('scythe2',(burst(6,8.8,20,x=106,sp=26,up=9,r=(16,30)),SANDY,.80),(EM(7,9.4,34,x=96,vx=90,vy=(30,150),g=190,size=(1.1,2.3),spread=22),'#b4c6ff','#23233a'),None,'#6f86e0',5,(19,23),post=stack(thud(601,12.0,120,204,SANDY,.56,14,30,(13,25),7,sx=36),thud(602,14.8,156,194,SANDY,.62,18,24,(14,27),12,sx=28))),
 dial2=table('dial2',(burst(8,9.2,12,sp=20,up=6,r=(13,24)),('#16201f','#48605c','#a9c4bc'),.6),(EM(9,9.8,28,vx=86,vy=(40,160),size=(1.1,2.4),spread=28),'#d6fff4','#2f7a70'),(9.4,21,'#4fb8a6',64,8),'#9ff0e0',7,(19,23),ap=(0,4.5),post=stack(embers(603,12.0,24,'#d6fff4','#2f7a70',y=150,vx=100,vy=(10,150),size=(1.0,2.2),spread=30),thud(604,14.0,128,197,('#16201f','#48605c','#a9c4bc'),.44,14,24,(12,23)))),
 signal2=table('signal2',(burst(10,9.4,12,x=178,sp=20,up=6,r=(12,22)),('#0e1318','#38444e','#93a6b4'),.5),(EM(11,9.6,20,x=178,vx=84,vy=(40,140),size=(1.0,2.0)),'#d8f0ff','#2a62b8'),None,'#4f9ae8',9,(19,23),post=stack(lamps2,embers(605,10.7,16,'#e4f6ff','#2a62b8',x=181,y=141,vx=120,vy=(-20,120),g=220,size=(1.0,2.3),spread=6,over=1),embers(606,11.5,16,'#e4f6ff','#2a62b8',x=181,y=118,vx=120,vy=(-20,120),g=220,size=(1.0,2.3),spread=6,over=1),embers(607,12.3,18,'#e4f6ff','#2a62b8',x=181,y=95,vx=120,vy=(-20,120),g=220,size=(1.0,2.3),spread=6,over=1),thud(608,15.1,98,198,('#0e1318','#38444e','#93a6b4'),.46,14,26,(12,23),sx=36))),
 ribs2=table('ribs2',(burst(91,9.2,16,sp=21,up=9,r=(15,29)),SOIL,.66),(EM(92,9.8,16,vx=80,vy=(60,170),g=210,size=(1.2,2.4),spread=34),'#efe0c4','#6a5238'),(3,95,'#a8382c',66,8),'#c8a884',93,(19,23),post=stack(embers(609,12.2,34,'#f4e8d0','#6a5238',y=150,vx=150,vy=(10,200),g=210,size=(1.2,2.8),spread=20),thud(610,12.3,128,182,('#1c1410','#5a4a3c','#b8a48c'),.56,20,34,(14,28),12,sx=24))),
 splitwall2=table('splitwall2',(burst(96,9.4,18,sp=23,up=7,r=(14,27),w=46),GREY,.62),(EM(97,9.8,26,y=146,vx=84,vy=(20,150),size=(1.2,2.4),spread=44),'#ff9a80','#7a1418'),(9.4,98,'#d12835',70,9),'#d0584a',99,(19,23),post=stack(thud(611,12.4,76,194,GREY,.68,18,30,(15,29),10,sx=24),thud(612,12.7,180,194,GREY,.68,18,30,(15,29),10,sx=24))),
 timering2=table('timering2',(burst(106,10,12,sp=20,up=7,r=(13,24)),SAND,.5),(EM(107,9.8,28,y=130,vx=90,vy=(-10,150),g=50,size=(1.0,2.1),spread=54),'#dfe4ff','#4a4a96'),None,'#a8a8f0',108,(19,23),ap=(0,3.5),pre=aura(126,74,70,'#30306e',.45,4,10,16),post=stack(thud(613,11.6,128,196,SAND,.50,18,34,(14,27),8,sx=34),thud(614,16.0,128,197,SAND,.46,14,36,(13,24),6,sx=40)),grade=dull(.28,(.96,.96,.90))),
 palm2=table('palm2',(burst(111,9.4,20,sp=23,up=7,r=(14,28),w=34),STONE,.70),(EM(112,9.8,18,vx=90,vy=(30,140),size=(1.1,2.2),spread=42),'#ffeec0','#8a6a2a'),(9.4,113,'#c8a040',74,8),'#e8d090',114,(19.5,23),ap=(0,4),post=stack(thud(615,13.0,128,196,STONE,.60,18,28,(13,26),12,sx=30),embers(616,15.0,34,'#fff4d8','#8a6a2a',y=138,vx=130,vy=(0,170),g=180,size=(1.1,2.6),spread=22),thud(617,15.1,128,140,('#3a342c','#8a8070','#e0d6c4'),.42,14,30,(12,24),4,sx=18))),
 levstone2=table('levstone2',(burst(116,9.2,20,sp=24,up=9,r=(14,28),w=38),GREY,.70),(EM(117,9.6,20,vx=88,vy=(60,180),size=(1.1,2.3),spread=36),'#e0ccff','#4a2a86'),(9.4,118,'#8a5ae0',72,8),'#9a70f0',119,(19,23),pre=both(aura(196,68,18,'#6a3ac0',.55,1,8,12),aura(198,86,20,'#7a4ae0',.60,10.4,12.4,15.4)),post=stack(thud(618,14.4,92,196,GREY,.62,16,26,(14,27),10,sx=26),thud(619,14.9,166,197,GREY,.62,16,26,(14,27),10,sx=26),embers(620,14.4,28,'#e0ccff','#4a2a86',vx=110,vy=(50,190),size=(1.1,2.5),spread=52))),
 wavefan2=table('wavefan2',(burst(123,9.6,10,sp=20,up=5,r=(12,21)),COLD,.42),(EM(124,9.6,28,y=138,vx=100,vy=(-20,120),g=30,size=(1.0,2.1),spread=46),'#d8f4ff','#2a6a8a'),None,'#8fdcf4',125,(19,23),grade=dull(.46,(.90,.95,.98))),
 claw2=table('claw2',(burst(126,9.4,16,sp=21,up=8,r=(14,26)),DARKG,.66),(EM(127,9.6,20,vx=84,vy=(60,180),size=(1.1,2.4),spread=32),'#ffb4a8','#6a0f1a'),(9.4,128,'#b8283a',72,8),'#c8404e',129,(19,23),ap=(0,3.5),grade=lift(1.55,(1.04,1.0,.94)),pre=both(aura(198,96,34,'#d8304a',.62,1,8,18),rimlit('claw2','#d8303f',.36)),post=stack(thud(621,12.6,128,197,DARKG,.58,14,28,(13,25),10,sx=30),thud(622,14.6,128,197,DARKG,.58,14,28,(13,25),10,sx=30),embers(623,12.8,16,'#ffb4a8','#6a0f1a',vx=90,vy=(60,170),size=(1.0,2.2),spread=30))),
)

# --- b5: 7부 문 · 6부 · 8부 · 교단 중간보스 / b6: 4부 정예 수문장 여덟 ---
def pswoosh(jobs): # 매달린 추가 지나간 자리의 잔광. 각은 아래가 0, 오른쪽이 +
    def go(f):
        if f not in jobs: return None
        cx,cy,r0,r1,a0,a1,k=jobs[f]; dx=(Xg-cx); dy=(cy-Yg)/.883; r=np.hypot(dx,dy); an=np.arctan2(dx,-dy); t=np.clip((an-a0)/(a1-a0+1e-6),0,1)*((an-a0)*(an-a1)<=0); n=tex(T1,an*46+300,r*1.1+40); w=(r1-r0)*(.10+.62*t**1.3); q=(r1-2-r)/w; b=np.clip(1-np.abs(q*2-1)**2.2,0,1)*(q>0)*(q<1); al=np.clip(b*t**1.15*(.88+.35*n)*k,0,1)*(Yg<206); h=np.clip(1-np.abs(q-.22)/.24,0,1)*t**1.6; c=hexc('#4a0810')+(hexc('#ff6a4a')-hexc('#4a0810'))*np.clip(h,0,1)[...,None]; return np.dstack([c,al]).astype(F)
    return go
from comp import tex,T1,Xg,Yg,hexc
STEAM=('#2a2c30','#6c7278','#c4ccd2'); TEAL=('#0c1512','#2c463a','#84b098'); FOG=('#1a2226','#54686e','#b8cace')
T.update(
 goldport2=table('goldport2',(burst(136,9.4,16,sp=22,up=6,r=(13,25),w=44),GREY,.60),(EM(137,9.6,22,y=158,vx=80,vy=(20,150),size=(1.1,2.2),spread=44),'#fff0b8','#96702a'),None,'#ffd070',138,(19.5,23),post=stack(thud(631,13.2,96,195,GREY,.62,16,28,(14,27),9,sx=30),thud(632,13.4,166,195,GREY,.62,16,28,(14,27),9,sx=30),embers(633,13.4,30,'#fff0b8','#96702a',y=182,vx=110,vy=(40,190),size=(1.1,2.6),spread=50))),
 compass2=table('compass2',(burst(141,9.4,10,sp=20,up=6,r=(12,22)),SOIL,.42),(EM(142,10.2,34,y=136,vx=130,vy=(10,170),g=190,size=(1.1,2.5),spread=40,over=1),'#e8fff8','#4f8a80'),None,'#e8b868',143,(19.5,23),ap=(0,3.5),pre=glow(128,140,52,44,'#ff5a3a',.42,9.4,10.2,10.6,13),post=stack(thud(634,11.4,122,196,SOIL,.50,12,22,(12,23),7,sx=22),thud(635,14.0,196,192,SOIL,.40,7,14,(9,16),5,sx=8))),
 silvernail2=table('silvernail2',(burst(144,9.2,16,sp=19,up=8,r=(13,25)),STONE,.62),(EM(145,9.6,20,vx=78,vy=(60,170),size=(1.0,2.0),spread=24),'#f4f8ff','#5a6a88'),(9.4,146,'#8a9ac8',64,7),'#c8d4f0',147,(19.5,23),ap=(0,3.5),post=stack(embers(636,11.3,18,'#ffffff','#5a6a88',x=120,y=134,vx=120,vy=(-10,130),g=190,size=(1.0,2.4),spread=8,over=1),embers(637,12.8,34,'#ffffff','#5a6a88',x=158,y=138,vx=130,vy=(0,170),g=190,size=(1.0,2.6),spread=16,over=1),thud(638,14.4,160,196,STONE,.52,14,24,(12,24),8,sx=24))),
 mimicblade2=table('mimicblade2',(burst(148,9.4,14,sp=20,up=7,r=(13,25)),DARKG,.58),(EM(149,9.6,18,vx=88,vy=(40,150),size=(1.0,2.0),spread=30),'#ffc8c4','#5a1420'),None,'#c0485a',150,(19,23),ap=(0,3.5),post=stack(swoosh({9:(128,165,54,106,-.64,.03,.70),10:(120,165,54,106,-.10,1.27,.90),11:(120,165,56,106,.45,1.27,.34),12:(148,162,54,106,1.55,-.11,.92),13:(164,166,54,106,.62,-1.37,.95),14:(166,166,56,106,-.35,-1.34,.36)}),embers(639,12.9,34,'#ffb0a4','#5a1020',x=112,y=160,vx=100,vy=(10,160),g=40,size=(1.0,2.4),spread=46,over=2),thud(640,12.8,100,197,DARKG,.52,14,28,(12,24),7,sx=34))),
 sedan2=table('sedan2',(burst(151,9.4,20,sp=27,up=8,r=(14,28),w=46),GREY,.66),(EM(152,9.8,40,x=108,y=176,vx=140,vy=(20,170),g=180,size=(1.1,2.6),spread=36,over=1.4),'#ffd0a0','#b0401c'),(9.4,153,'#a8562c',78,8),'#d88a5a',154,(19.5,23),ap=(0,3),post=stack(cloudlet(641,[(10.6,17.5,20,106,150,14,5,11,24,0,-14,2.2)],STEAM,.42),thud(642,13.2,160,190,GREY,.62,18,28,(14,27),9,sx=30),embers(643,13.2,18,'#ffd0a0','#b0401c',x=150,y=192,vx=110,vy=(20,120),size=(1.0,2.2),spread=30,over=1))),
 roomkey2=table('roomkey2',(burst(155,9.4,14,sp=19,up=6,r=(12,24)),SOIL,.52),(EM(156,9.6,20,vx=80,vy=(50,160),size=(1.0,2.1),spread=28),'#ffe4a8','#8a5a1c'),(9.4,157,'#b8343a',62,8),'#e0b060',158,(19.5,23),ap=(0,3.5),post=stack(embers(644,11.9,30,'#fff0c8','#a8641c',x=120,y=162,vx=120,vy=(0,160),g=190,size=(1.0,2.6),spread=8,over=1),thud(645,16.2,140,197,SOIL,.44,12,26,(11,21),6,sx=36))),
 linkring2=table('linkring2',(burst(164,9.6,8,sp=20,up=6,r=(12,22)),GREY,.36),(EM(165,11.7,52,y=132,vx=150,vy=(-40,170),g=150,size=(1.1,2.7),spread=56,over=1.2),'#d8f4ff','#1f5a80'),None,'#6ac8f0',166,(19,23),pre=glow(128,136,70,46,'#2f8ac0',.46,10.4,11.7,12.0,14.6),post=stack(bolts('#5fd0ff',{10:[(118,112,140,160,2.0,.7)],11:[(110,120,146,150,2.4,.9),(140,108,122,166,2.0,.8)],12:[(86,120,170,148,2.6,.9),(96,160,164,112,2.0,.7)],13:[(76,140,120,170,2.0,.6)]}),thud(646,15.0,128,197,GREY,.40,14,34,(12,22),5,sx=40))),
 chipaltar2=table('chipaltar2',(burst(167,9.4,12,sp=19,up=6,r=(12,23)),STONE,.50),(EM(168,9.6,18,vx=78,vy=(50,160),size=(1.0,2.0),spread=32),'#ffc0b0','#a81c1c'),(9.4,169,'#d12835',66,8),'#e0504a',170,(19.5,23),post=stack(thud(647,11.8,128,192,STONE,.70,24,34,(15,29),10,sx=36),embers(648,11.9,26,'#ffc0b0','#a81c1c',y=176,vx=120,vy=(30,180),size=(1.1,2.5),spread=36,over=1),glow(128,92,34,26,'#ff3a30',.66,12.4,13.8,14.2,16.4),embers(649,14.0,30,'#ffd8cc','#b81c1c',y=94,vx=150,vy=(-60,120),g=150,size=(1.0,2.5),spread=8,over=1))),
 trimask2=table('trimask2',None,(EM(174,12.6,54,y=118,vx=160,vy=(-50,170),g=150,size=(1.1,2.8),spread=20,over=1.2),'#fff0b0','#a8641a'),None,'#e0a040',175,(19.5,23),ap=(0,3.5),pre=both(aura(126,80,70,'#3a1230',.55,3,10,16),aura(116,58,48,'#c07a2a',.60,11.4,12.6,16)),post=stack(thud(650,15.6,150,196,GREY,.50,14,26,(12,24),7,sx=30))),
 icewreck2=table('icewreck2',(burst(176,9.4,18,sp=22,up=7,r=(14,27)),COLD,.56),(EM(177,9.6,24,vx=90,vy=(50,180),g=200,size=(1.1,2.4),spread=40),'#f0fcff','#4a90b8'),(9.4,178,'#7ac4e8',68,8),'#b0e4ff',179,(19.5,23),ap=(0,3),post=stack(thud(651,11.2,128,180,ICEY,.50,24,36,(15,29),13,sx=36),embers(652,11.2,40,'#ffffff','#4a90b8',y=168,vx=130,vy=(20,200),g=190,size=(1.1,2.8),spread=40,over=1),thud(653,14.3,164,195,ICEY,.46,14,26,(12,24),8,sx=30))),
 biotank2=table('biotank2',(burst(171,9.8,8,sp=17,up=5,r=(11,20)),TEAL,.45),(EM(172,9.8,34,y=150,vx=110,vy=(30,170),g=190,size=(1.2,2.5),spread=30,over=1),'#e6fff4','#2f7a62'),None,'#8ad8b8',173,(19.5,23),ap=(0,3),grade=dull(.36,(.98,.95,.93)),post=stack(thud(654,12.1,186,196,TEAL,.40,10,18,(11,20),8,sx=14),thud(655,14.0,70,196,TEAL,.40,10,18,(11,20),8,sx=14))),
 gavel2=table('gavel2',(burst(181,9.4,18,x=104,sp=24,up=7,r=(13,26),w=34),SOIL,.64),(EM(182,9.6,18,x=104,vx=86,vy=(40,150),size=(1.1,2.2),spread=30),'#ffe0b0','#8a4a24'),(9.4,183,'#c06a34',70,9),'#d09a60',184,(19.5,23),ap=(0,3),post=stack(thud(656,12.9,106,194,SOIL,.76,28,38,(16,32),11,sx=36),embers(657,13.0,44,'#ffe8c0','#b0401c',x=104,y=176,vx=160,vy=(20,220),size=(1.2,2.9),spread=20,over=1),glow(104,170,54,38,'#ff5a34',.55,12.6,13.0,13.3,15.2)),grade=soft(.46)),
 bell2=table('bell2',(burst(198,9.6,20,sp=25,up=7,r=(14,28),w=42),STONE,.68),(EM(199,9.8,20,vx=90,vy=(30,140),size=(1.1,2.2),spread=50),'#ffe6a8','#8a5a1c'),(9.4,200,'#d09a3a',74,9),'#e8c070',201,(19.5,23),ap=(0,3),pre=stack(glow(128,176,86,46,'#e0a040',.50,9.6,10.2,10.6,12.0),glow(128,176,96,52,'#e0a040',.42,11.0,11.5,11.9,13.4)),post=stack(thud(658,12.8,128,194,STONE,.62,22,36,(15,28),9,sx=40),embers(659,12.7,34,'#ffe6a8','#8a5a1c',y=160,vx=120,vy=(10,190),size=(1.1,2.6),spread=40,over=1))),
 secondhand2=table('secondhand2',(burst(202,9.6,10,sp=18,up=5,r=(11,21)),COLD,.46),(EM(203,9.6,18,vx=78,vy=(50,160),size=(1.0,2.0),spread=24),'#eafaff','#4a90b0'),(9.4,204,'#7ac0e0',60,7),'#a8dcf4',205,(19.5,23),ap=(0,3.5),post=stack(thud(660,12.8,128,190,ICEY,.50,20,34,(14,27),11,sx=30),embers(661,12.8,46,'#ffffff','#4a90b0',y=168,vx=140,vy=(10,210),g=190,size=(1.1,2.8),spread=36,over=1))),
 crackdial2=table('crackdial2',(burst(209,9.6,14,sp=22,up=7,r=(13,24),w=44),STONE,.48),(EM(210,9.8,24,vx=84,vy=(50,170),size=(1.1,2.2),spread=44),'#ffb8a0','#a8281c'),None,'#e07a5a',211,(19.5,23),grade=lift(1.16,(1.05,1.0,.92)),pre=aura(190,98,40,'#ff4a2a',.60,7,10,16),post=stack(thud(662,14.9,128,196,STONE,.62,24,40,(14,28),9,sx=50),embers(663,15.0,34,'#ffd8c0','#a8281c',y=188,vx=120,vy=(30,190),size=(1.1,2.5),spread=50,over=1))),
 redhour2=table('redhour2',(burst(215,9.4,16,x=156,sp=22,up=8,r=(13,26),w=28),STONE,.62),(EM(216,9.6,22,x=160,vx=84,vy=(50,170),size=(1.1,2.3),spread=24),'#ffb0a0','#9a1420'),(9.4,217,'#d12835',66,8),'#e0505a',218,(19.5,23),post=stack(thud(664,13.0,160,194,STONE,.72,26,36,(15,30),11,sx=34),embers(665,13.1,44,'#ffc4b4','#a81420',x=160,y=180,vx=150,vy=(20,210),size=(1.2,2.9),spread=26,over=1),glow(158,180,56,36,'#ff3a34',.55,12.8,13.1,13.4,15.4))),
 numerals2=table('numerals2',(burst(219,9.4,16,sp=22,up=7,r=(13,25),w=48),SOIL,.60),(EM(220,9.6,18,vx=84,vy=(50,160),size=(1.0,2.0),spread=50),'#d0f0ff','#2a6a8a'),(9.4,221,'#4aa0c8',66,8),'#8ad0f0',222,(19.5,23),post=stack(thud(666,12.9,120,195,SOIL,.70,18,34,(15,28),10,sx=40),thud(667,13.8,84,196,SOIL,.66,16,28,(14,27),10,sx=30),embers(668,13.0,36,'#d8f4ff','#2a6a8a',x=108,y=188,vx=130,vy=(20,190),size=(1.1,2.6),spread=46,over=1.6))),
 clocktower2=table('clocktower2',(burst(223,10,18,sp=24,up=8,r=(14,28),w=40,life=(9,14)),GREY,.62),(EM(224,11.3,30,y=136,vx=120,vy=(-10,160),size=(1.1,2.5),spread=18,over=1),'#ffe0a0','#a0601c'),None,'#e8b868',225,(20,23.3),post=stack(thud(669,11.3,128,150,GREY,.60,18,30,(14,27),8,sx=20),thud(670,13.1,128,192,GREY,.78,36,48,(17,34),13,sx=40),embers(671,13.2,22,'#ffe0a0','#a0601c',y=180,vx=130,vy=(20,190),size=(1.1,2.5),spread=36,over=1))),
 pendulum2=table('pendulum2',(burst(226,9.6,12,sp=24,up=5,r=(12,23),w=40),GREY,.46),(EM(227,9.6,26,y=196,vx=120,vy=(30,140),g=170,size=(1.1,2.3),spread=28),'#ffc0a8','#b0241c'),None,'#e0505a',228,(19.5,23),ap=(0,3),pre=pswoosh({9:(130,84,92,130,-1.05,-.66,.55),10:(130,84,90,130,-1.12,-.34,.95),11:(130,84,90,130,-.72,.20,.90),12:(130,84,92,130,-.20,.32,.40),13:(130,84,90,130,1.14,.34,1.0),14:(130,84,92,130,.86,.16,.60)}),post=stack(embers(672,12.8,34,'#ffc8b0','#b0241c',y=196,vx=150,vy=(30,170),g=170,size=(1.1,2.7),spread=22,over=1),thud(673,16.0,82,196,GREY,.52,14,24,(12,24),8,sx=22))),
 foghands2=table('foghands2',(burst(229,8.8,16,sp=19,up=8,r=(17,32),life=(9,15)),FOG,.44),(EM(230,9.8,16,y=130,vx=80,vy=(0,130),size=(1.0,2.0),spread=26),'#f0faff','#5a8a98'),None,'#c0dce4',231,(19.5,23),post=stack(embers(674,13.0,46,'#ffffff','#5a8a98',y=158,vx=150,vy=(-10,190),g=180,size=(1.1,2.8),spread=16,over=1),glow(128,160,52,40,'#a8d8e8',.50,12.6,13.0,13.3,15.2),cloudlet(675,[(13.2,18.5,20,128,186,44,8,18,32,0,-6,1.2)],FOG,.42))),
)
if __name__=='__main__': run(T)
