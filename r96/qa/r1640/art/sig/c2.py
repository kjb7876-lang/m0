# 1~2부 나머지 18종 겹치기
from comp import *; import c1
from c1 import table,layers,streak,after,EM,SOIL,GREY
def bolt(seed,x0,y0,x1,y1,w,col,core='#ffffff',jag=.22,a=1.0): # 꺾이는 번개 한 줄기
    r=np.random.default_rng(seed); P=[(x0,y0),(x1,y1)]; L=math.hypot(x1-x0,y1-y0); k=jag*L
    for _ in range(5):
        Q=[P[0]]
        for (a0,b0),(a1,b1) in zip(P[:-1],P[1:]): d=r.uniform(-1,1)*k*.5; l=math.hypot(a1-a0,b1-b0) or 1; Q+=[((a0+a1)/2-(b1-b0)/l*d,(b0+b1)/2+(a1-a0)/l*d),(a1,b1)]
        P=Q; k*=.55
    D=np.full((N,N),99.,F)
    for (a0,b0),(a1,b1) in zip(P[:-1],P[1:]):
        dx,dy=a1-a0,b1-b0; l2=dx*dx+dy*dy+1e-6; t=np.clip(((Xg-a0)*dx+(Yg-b0)*dy)/l2,0,1); D=np.minimum(D,np.hypot(Xg-a0-t*dx,Yg-b0-t*dy))
    c=np.clip(1.2-D/(w*.5),0,1); g=np.clip(1-D/(w*2.6),0,1)**1.8; al=np.clip(c+g*.55,0,1)*a; rgb=hexc(col)+(hexc(core)-hexc(col))*c[...,None]; return np.dstack([rgb,al]).astype(F)
FR=[(.04,'#1d0808'),(.14,'#5c1210'),(.32,'#b8321c'),(.55,'#ee7a30'),(.78,'#ffc673'),(.93,'#fff0c8')]
def fissure():
    A=Fire(1,7.2,15,n=46,sp=78,h=118,w=17,life=(5,9)); B=Fire(2,8.2,15.5,n=30,sp=70,h=74,w=14,life=(4,8)); S=burst(5,10,10,sp=15,up=15,r=(15,28),w=46,rise=2.2,life=(9,14)); E_=EM(3,8.5,34,vx=46,vy=(110,230),g=70,size=(1.2,2.5),spread=62,over=6); Q=updown(rank(21),.3); fr=[]
    def sl(P,k): return [dict(p,y=p['y']-(p['x']-128)*.15+k) for p in P]
    for f in range(24):
        s=burn(solid('fissure',f),rp(f,17.5,23)*1.04,Q,'#c04a20',w=.05); b,fn=split(S.at(f)); fr.append(layers(f,[puffs(b,'#120c0c','#2e2422','#6e5a50',soft=.5,amax=.55),licks(sl(A.at(f),-6),FR,amax=.94),s,licks(sl(B.at(f),8),FR,amax=.86),sparks(E_.at(f),'#ffd9a0','#c83a18')]))
    return fr
def fluor():
    base=table('fluor',(burst(8,10,8,sp=18,up=5,r=(11,20)),('#161c1c','#465250','#a9bab4'),.45),(EM(9,9.8,30,vx=90,vy=(30,140),size=(1.0,2.1),spread=60),'#eafff8','#4fb09a'),None,'#bff8ea',7,(17.5,23),ap=(0,3.5))(); fr=[]
    for f,a in enumerate(base):
        if f in (8,9,10,11,12,13,15): 
            y0=(118,150,184,184,184,186,186)[(8,9,10,11,12,13,15).index(f)]; k=(.6,.8,1,1,.9,.75,.5)[(8,9,10,11,12,13,15).index(f)]; a=over(a,bolt(f*7+1,62,y0-6,194,y0+4,3.0,'#7fe8d2',jag=.26,a=k)); a=over(a,bolt(f*7+2,74,y0,150+f*3,204,2.4,'#7fe8d2',jag=.34,a=k*.9)); a=over(a,bolt(f*7+3,178,y0,100-f*2,206,2.2,'#7fe8d2',jag=.34,a=k*.8)) if f>=10 else a
        elif f in (3,5): a=over(a,bolt(f*5,66,74,120,88,1.8,'#7fe8d2',jag=.3,a=.6))
        fr.append(a)
    return fr
def scalpel():
    base=table('scalpel',None,(EM(9,8.6,18,x=128,y=196,vx=60,vy=(30,110),g=200,size=(1.0,2.0),spread=70,over=3),'#ff7a6a','#6a0c14'),None,'#b8323a',7,(18,23),ap=(0,3))(); fr=[]
    for f,a in enumerate(base):
        if f in (9,10,11): k=(.75,1,.45)[f-9]; x1=(140,204,206)[f-9]; x0=(48,44,120)[f-9]; t=np.clip((Xg-x0)/(x1-x0),0,1); w=1.0+7.0*np.sin(np.pi*t)**.8*t; y0=196-10*np.sin(np.pi*t); q=np.clip(1.15-np.abs(Yg-y0)/w,0,1)*(t>0)*(t<1)*k; a=over(a,np.dstack([np.broadcast_to(hexc('#e8fbff'),(N,N,3)),q*.85]).astype(F))
        fr.append(a)
    return fr
def pod():
    base=table('pod',(burst(8,9.6,10,sp=17,up=6,r=(12,22)),('#0c1514','#2c4642','#7fae9f'),.45),(EM(9,9.4,26,vx=85,vy=(50,170),size=(1.0,2.1),spread=30),'#d6fff0','#1f8a68'),None,'#5affc8',7,(17.5,23))(); fr=[]
    for f,a in enumerate(base):
        if 9<=f<=15: # 복제: 옆으로 갈라져 나가는 몸
            d=int(46*ease((f-8.5)/5)); k=.62*(1-rp(f,11,16)); s=solid('pod',f); o=empty()
            for sg in (-1,1): g=np.roll(s,sg*d,1).copy(); lum=g[...,:3].mean(2,keepdims=True); g[...,:3]=np.clip(hexc('#0c3a34')+(hexc('#8affdc')-hexc('#0c3a34'))*lum*1.5,0,1); g[...,3]*=k; o=over(o,g)
            a=over(o,a)
        if f in (10,11,12,13,15): k={10:1,11:1,12:.85,13:.7,15:.45}[f]; a=over(a,bolt(f*3+1,128,60,36+f*2,198,2.8,'#4fe8b8',jag=.24,a=k)); a=over(a,bolt(f*3+2,128,72,222-f,200,2.8,'#4fe8b8',jag=.24,a=k)); a=over(a,bolt(f*3+9,120,120,70,204,2.0,'#4fe8b8',jag=.3,a=k*.8))
        fr.append(a)
    return fr
def beast():
    A=Fire(11,4,15,n=58,sp=56,h=120,w=18,life=(5,9)); B=Fire(12,8,16,n=26,x=128,sp=60,h=58,w=13,life=(4,8)); E_=EM(13,8.4,34,x=140,y=160,vx=70,vy=(70,200),g=90,size=(1.2,2.6),spread=50,over=5); Q=updown(rank(23),.35); S=burst(15,9,10,sp=16,up=16,r=(15,27),w=40,rise=2.0,life=(9,14)); fr=[]
    for f in range(24): b,fn=split(S.at(f)); fr.append(layers(f,[puffs(b,'#120c0c','#2e2422','#6e5a50',soft=.5,amax=.5),licks([dict(p,x=p['x']-14) for p in A.at(f)],FR,amax=.92),burn(solid('beast',f),rp(f,17,23)*1.04,Q,'#ff8a3a',w=.06),licks(B.at(f),FR,amax=.82),sparks(E_.at(f),'#ffd9a0','#c83a18')]))
    return fr
def aura(y,rx,ry,col,a,t0,t1,t2): return lambda f:glowdisc(128,y,rx,ry,col,a*rp(f,t0,t1)*(1-rp(f,t1+2,t2)))
def potshade(f): # 떠 있는 솥이 바닥 어디에 떨어질지 알려 주는 접지 그림자: 내려올수록 좁고 짙다
    d=rp(f,7.2,10)**2; a=rp(f,0,3.5)*(1-rp(f,18,22)); t=rp(f,9.8,13); return glowdisc(128+24*t,201,62-14*d,20-4*d,'#060604',a*(.62+.24*d)) if a>0 else empty()
T=dict(fissure=fissure,fluor=fluor,scalpel=scalpel,pod=pod,beast=beast,
 pillar=table('pillar',(burst(18,8.8,18,sp=20,up=9,r=(16,30)),('#121016','#36303e','#8a8096'),.72),(EM(19,9.4,26,vx=80,vy=(60,190),size=(1.2,2.4)),'#e8c0ff','#5a2a90'),(3,51,'#9a4ae8',82,9),'#a860f0',9,(18.5,23)),
 syringe=table('syringe',None,(EM(20,10,14,vx=95,vy=(60,170),g=280,size=(1.4,2.6),spread=18),'#b8e86a','#33601c'),None,'#8fc84a',11,(18,23),ap=(0,3.5),pre=after(128,120,9,'#a8d8c0',8,.5)),
 crownfall=table('crownfall',(burst(22,9.4,16,sp=21,up=8,r=(15,28)),GREY,.62),(EM(23,9.8,30,vx=95,vy=(60,190),size=(1.2,2.5),spread=40),'#ffe6a0','#8a4a14'),(9.4,61,'#c03a24',80,9),'#e8b04a',13,(18,23),ap=(0,4)),
 halo=table('halo',None,(EM(24,15.8,34,y=104,vx=95,vy=(-40,120),g=120,size=(1.2,2.5),spread=60,life=(4,8)),'#fff0c0','#b07a24'),None,'#ffd98a',15,(18,22.8),ap=(0,3),pre=aura(104,86,82,'#e8b45a',.34,7,10,19),k=.1),
 snail=table('snail',(burst(26,10,10,sp=19,up=6,r=(14,26)),('#15121a','#3c3648','#948ca8'),.42),None,None,'#a79fc8',17,(18.5,23)),
 mirror=table('mirror',None,(EM(28,9.6,16,y=150,vx=70,vy=(20,120),size=(1.1,2.2),spread=60),'#eafff6','#3f9a86'),None,'#a8ffe4',19,(19,23)),
 pot=table('pot',(burst(30,10.4,12,x=96,sp=14,up=15,r=(14,26),rise=1.6),('#1c2008','#5c6a1e','#c2d060'),.42),None,None,'#c8e05a',21,(18.5,23),ap=(0,3.5),pre=potshade),
 heel=table('heel',(burst(32,9.6,12,x=100,sp=17,up=6,r=(12,22)),('#160c0e','#40282c','#94686c'),.5),(EM(33,9.6,24,x=90,vx=80,vy=(50,160),size=(1.2,2.3),spread=16),'#ffb0b0','#8a0f1c'),None,'#ff5a68',23,(18,23),ap=(0,3.5),pre=after(98,130,8,'#d12835',6,.55)),
 ledger=table('ledger',(burst(34,9.6,16,sp=24,up=5,r=(14,25),w=50),('#1a1410','#50443a','#a8967e'),.6),(EM(35,9.6,22,y=110,vx=90,vy=(30,150),size=(1.1,2.2),spread=60),'#ffe6a0','#8a5a14'),None,'#e8b04a',25,(18,23),ap=(0,3.5)),
 spears=table('spears',(burst(36,8.8,18,sp=24,up=8,r=(15,28),w=40),('#141212','#3e3934','#948a7e'),.68),(EM(37,9.4,22,vx=70,vy=(80,200),size=(1.1,2.3),spread=56),'#ffe2a0','#8a5a20'),None,'#e8b45a',27,(17.5,23)),
 wax=table('wax',(burst(38,9.6,10,sp=22,up=4,r=(11,20),w=36),('#1a0c0c','#4a2a28','#a07a70'),.5),(EM(39,9.8,14,vx=95,vy=(40,120),g=260,size=(1.4,2.6),spread=40),'#e85a5a','#6a0e14'),None,'#e8545a',29,(20,23.4),ap=(0,3.5)),
 coins=table('coins',None,(EM(40,8,34,y=130,vx=80,vy=(-20,150),size=(1.0,2.1),spread=56,over=6),'#fff0b0','#a8701c'),None,'#ffd060',31,(22,24)),
 thorns=table('thorns',(burst(42,9,18,sp=21,up=9,r=(17,32),life=(11,20)),('#1a222c','#4c6274','#c0d6e6'),.50),(EM(43,9.4,28,vx=75,vy=(50,170),size=(1.0,2.1),spread=40),'#f0faff','#4a86b8'),None,'#a8dcff',33,(18,23)),
)
if __name__=='__main__': run(T)
