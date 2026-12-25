# 4~8부 본보스 11 · 6~8부 중간보스 12 · 4부 정예 수문장 12 겹치기
from comp import *; import c1
from c1 import table,layers,streak,after,EM,SOIL,GREY
from c2 import bolt,FR,aura
SAND=('#17131c','#4c4258','#a397b0'); COLD=('#10161a','#36484f','#93adb4'); STONE=('#121216','#3c3b42','#8f8c96'); DARKG=('#0a0a0e','#26252e','#5c5868')
def over_bolts(base,col,jobs): # jobs: {칸:[(x0,y0,x1,y1,굵기,세기)...]}
    fr=[]
    for f,a in enumerate(base):
        for i,(x0,y0,x1,y1,w,k) in enumerate(jobs.get(f,())): a=over(a,bolt(f*11+i,x0,y0,x1,y1,w,col,jag=.24,a=k))
        fr.append(a)
    return fr
def furnace(): # 붕괴시간로: 화로 둘레 바닥이 터지며 불길이 화로를 집어삼킨다
    A=Fire(101,7.4,15.5,n=62,sp=70,h=150,w=21,life=(5,10)); B=Fire(102,8.6,15.5,n=36,sp=66,h=62,w=14,life=(4,8)); E_=EM(103,8.8,36,vx=62,vy=(110,240),g=70,size=(1.2,2.5),spread=60,over=6); Q=updown(rank(104),.3); S=burst(105,9.6,12,sp=22,up=11,r=(15,28),w=44,rise=1.8); fr=[]
    for f in range(24):
        s=burn(solid('furnace',f),rp(f,17.5,23)*1.04,Q,'#e0702a',w=.05); b,fn=split(S.at(f)); fr.append(layers(f,[cracks(f,9.0,111,'#e0561c',88,9),puffs(b,'#120c0c','#2e2422','#6e5a50',soft=.5,amax=.55),licks(A.at(f),FR,amax=.94),s,licks([dict(p,y=p['y']+6) for p in B.at(f)],FR,amax=.86),sparks(E_.at(f),'#ffd9a0','#c83a18')]))
    return fr
def blacksun():
    base=table('blacksun',None,(EM(121,9.6,30,y=118,vx=110,vy=(-40,130),g=40,size=(1.1,2.4),spread=50),'#ff8a7a','#5a0a14'),None,'#d12835',122,(18,23),ap=(0,3.5),pre=aura(118,96,92,'#6a0f1c',.50,5,10,18))(); return base
def biotank():
    base=table('biotank',(burst(171,9.8,8,sp=18,up=5,r=(11,20)),('#0c1512','#2c463a','#84b098'),.45),(EM(172,9.6,26,y=150,vx=95,vy=(30,170),g=190,size=(1.2,2.5),spread=40),'#d6ffc8','#3c8a3a'),None,'#8aff9a',173,(18,23),ap=(0,3))(); return base
def lift(g,t): # 어두운 바닥에서 읽히게 중간 밝기만 올린다(밝은 곳은 그대로)
    def go(a): b=a.copy(); c=b[...,:3]; b[...,:3]=np.clip((1-(1-np.clip(c,0,1))**g)*np.array(t,F),0,1); return b
    return go
def rimlit(name,col,a,w=4.5): # 어두운 바닥과 색이 비슷한 물건: 윤곽을 따라 붉은 빛을 두른다(물건 뒤에 깔린다)
    from scipy.ndimage import gaussian_filter as gf
    c=np.array([int(col[i:i+2],16)/255 for i in (1,3,5)],F)
    def go(f):
        k=a*rp(f,2,5)*(1-rp(f,16,20)); m=solid(name,f)[...,3]
        if k<=0: return empty()
        g=np.clip(gf(m,w)*2.1,0,1)*k; o=empty(); o[...,:3]=c; o[...,3]=g; return o
    return go
def rimtime(name,col,K,w=3.0): # 몇 칸만 윤곽을 밝힌다: K={칸:세기}
    from scipy.ndimage import gaussian_filter as gf
    c=np.array([int(col[i:i+2],16)/255 for i in (1,3,5)],F)
    def go(f):
        k=K.get(f,0); 
        if k<=0: return empty()
        g=np.clip(gf(solid(name,f)[...,3],w)*2.3,0,1)*k; o=empty(); o[...,:3]=c; o[...,3]=g; return o
    return go
def both(*q): return lambda f:__import__('functools').reduce(over,[p(f) for p in q])
T=dict(
 ribs=table('ribs',(burst(91,9.2,16,sp=21,up=9,r=(15,29)),SOIL,.66),(EM(92,9.8,26,vx=90,vy=(60,190),g=210,size=(1.3,2.7),spread=36),'#efe0c4','#6a5238'),(3,95,'#a8382c',78,8),'#c8a884',93,(18,23)),
 splitwall=table('splitwall',(burst(96,9.4,18,sp=25,up=7,r=(15,29),w=52),GREY,.62),(EM(97,9.8,26,y=140,vx=90,vy=(20,160),size=(1.2,2.4),spread=50),'#ff9a80','#7a1418'),(9.4,98,'#d12835',80,9),'#d0584a',99,(18.5,23)),
 timering=table('timering',(burst(106,10,12,sp=22,up=7,r=(13,24)),SAND,.5),(EM(107,9.8,28,y=120,vx=95,vy=(-10,150),g=50,size=(1.0,2.1),spread=60),'#dfe4ff','#4a4a96'),None,'#a8a8f0',108,(18,23),ap=(0,3.5),pre=aura(116,84,80,'#30306e',.45,4,10,18)),
 furnace=furnace,
 palm=table('palm',(burst(111,9.4,20,sp=25,up=7,r=(15,30),w=36),STONE,.70),(EM(112,9.8,22,vx=100,vy=(30,150),size=(1.1,2.3),spread=46),'#ffeec0','#8a6a2a'),(9.4,113,'#c8a040',86,8),'#e8d090',114,(18,23),ap=(0,4),pre=after(128,150,34,'#d8c890',0,.30)),
 levstone=table('levstone',(burst(116,9.2,20,sp=26,up=9,r=(15,30),w=40),GREY,.70),(EM(117,9.6,24,vx=95,vy=(60,190),size=(1.1,2.4),spread=40),'#e0ccff','#4a2a86'),(9.4,118,'#8a5ae0',84,8),'#9a70f0',119,(18,23),pre=aura(196,78,20,'#6a3ac0',.55,1,8,12)),
 wavefan=table('wavefan',(burst(123,9.6,10,sp=22,up=5,r=(12,22)),COLD,.42),(EM(124,9.6,28,y=130,vx=110,vy=(-20,130),g=30,size=(1.0,2.1),spread=50),'#d8f4ff','#2a6a8a'),None,'#8fdcf4',125,(18,23)),
 claw=table('claw',(burst(126,9.4,16,sp=22,up=8,r=(14,27)),DARKG,.66),(EM(127,9.6,28,vx=90,vy=(60,190),size=(1.1,2.5),spread=36),'#ffb4a8','#6a0f1a'),(9.4,128,'#b8283a',80,8),'#c8404e',129,(18,23),ap=(0,3.5),grade=lift(1.55,(1.04,1.0,.94)),pre=both(aura(198,104,38,'#d8304a',.62,1,8,18),rimlit('claw','#ff4052',.85))),
 cmdstake=table('cmdstake',(burst(131,9.2,16,sp=20,up=8,r=(14,27)),STONE,.64),(EM(132,9.6,30,vx=88,vy=(60,190),size=(1.1,2.4),spread=30),'#ffd0b0','#a03018'),(9.4,133,'#e0502c',82,8),'#f08a4a',134,(18,23),ap=(0,3.5)),
 goldport=table('goldport',(burst(136,9.4,16,sp=25,up=6,r=(14,27),w=50),GREY,.60),(EM(137,9.6,28,y=150,vx=90,vy=(20,170),size=(1.1,2.4),spread=50),'#fff0b8','#96702a'),None,'#ffd070',138,(18.5,23)),
 blacksun=blacksun,
 compass=table('compass',(burst(141,9.4,12,sp=22,up=6,r=(13,24)),SOIL,.50),(EM(142,9.8,26,vx=90,vy=(40,160),size=(1.1,2.3),spread=40),'#ffe0a8','#8a4a1c'),None,'#e8b868',143,(18,23),ap=(0,3.5)),
 silvernail=table('silvernail',(burst(144,9.2,16,sp=20,up=8,r=(14,27)),STONE,.62),(EM(145,9.6,26,vx=85,vy=(60,180),size=(1.0,2.2),spread=26),'#f4f8ff','#5a6a88'),(9.4,146,'#8a9ac8',76,7),'#c8d4f0',147,(18,23),ap=(0,3.5),pre=after(128,120,10,'#c0ccec',0,.45)),
 mimicblade=table('mimicblade',(burst(148,9.4,14,sp=21,up=7,r=(14,26)),DARKG,.58),(EM(149,9.6,26,vx=95,vy=(40,160),size=(1.0,2.2),spread=34),'#e4e0ff','#4a3a8a'),None,'#8f7ae0',150,(18,23),ap=(0,3.5)),
 sedan=table('sedan',(burst(151,9.4,22,sp=30,up=8,r=(16,31),w=52),GREY,.70),(EM(152,9.6,34,y=170,vx=130,vy=(20,170),g=180,size=(1.1,2.5),spread=60),'#ffd0a0','#b0401c'),(9.4,153,'#a8562c',92,8),'#d88a5a',154,(18.5,23),ap=(0,3)),
 roomkey=table('roomkey',(burst(155,9.4,14,sp=20,up=6,r=(13,25)),SOIL,.52),(EM(156,9.6,26,vx=88,vy=(50,170),size=(1.0,2.3),spread=30),'#ffe4a8','#8a5a1c'),(9.4,157,'#b8863a',74,8),'#e0b060',158,(18,23),ap=(0,3.5)),
 fallwindow=table('fallwindow',(burst(161,9.6,10,sp=22,up=5,r=(12,22)),COLD,.42),(EM(162,9.6,32,y=170,vx=115,vy=(20,180),g=230,size=(1.1,2.5),spread=54),'#eafaff','#4a8aa0'),None,'#b8e4f0',163,(18,23),ap=(0,3)),
 linkring=table('linkring',(burst(164,9.6,12,sp=22,up=6,r=(13,24)),GREY,.50),(EM(165,9.6,30,y=150,vx=100,vy=(10,170),g=170,size=(1.1,2.4),spread=50),'#ffcca8','#b0301c'),None,'#f07a4a',166,(18,23)),
 chipaltar=table('chipaltar',(burst(167,9.4,12,sp=20,up=6,r=(13,24)),STONE,.50),(EM(168,9.6,28,vx=85,vy=(50,180),size=(1.0,2.2),spread=34),'#d0fff4','#1f8a7a'),(9.4,169,'#3ac8b0',76,8),'#6af0d8',170,(18.5,23)),
 trimask=table('trimask',None,(EM(174,9.8,28,y=120,vx=100,vy=(-30,140),g=40,size=(1.0,2.3),spread=56),'#ffb8b0','#6a1020'),None,'#c84050',175,(18,23),ap=(0,3.5),pre=aura(120,92,84,'#3a1230',.55,3,10,18)),
 icewreck=table('icewreck',(burst(176,9.4,18,sp=24,up=7,r=(15,29)),COLD,.56),(EM(177,9.6,32,vx=100,vy=(50,190),g=200,size=(1.1,2.6),spread=44),'#f0fcff','#4a90b8'),(9.4,178,'#7ac4e8',82,8),'#b0e4ff',179,(18,23),ap=(0,3)),
 biotank=biotank,
 gavel=table('gavel',(burst(181,9.4,22,x=138,sp=28,up=8,r=(15,30),w=40),SOIL,.70),(EM(182,9.6,24,x=138,vx=100,vy=(40,170),size=(1.1,2.4),spread=36),'#ffe0b0','#8a4a24'),(9.4,183,'#c06a34',90,9),'#d09a60',184,(18.5,23),ap=(0,3)),
 gear=table('gear',(burst(191,3,22,sp=22,up=9,r=(14,28),w=44),SOIL,.64),(EM(192,8.6,36,y=188,vx=120,vy=(40,190),g=170,size=(1.1,2.5),spread=30,over=6),'#ffd8a0','#c0501c'),(9.4,193,'#e07a34',84,8),'#e8a860',194,(18.5,23)),
 hourglass=table('hourglass',(burst(195,10,12,sp=20,up=11,r=(13,26)),SAND,.54),(EM(196,9.8,40,y=170,vx=70,vy=(90,240),g=60,size=(1.0,2.2),spread=20,over=5),'#dcdcff','#4a4a96'),None,'#a8a8f0',197,(18.5,23)),
 bell=table('bell',(burst(198,9.6,20,sp=27,up=7,r=(15,30),w=46),STONE,.68),(EM(199,9.8,24,vx=100,vy=(30,150),size=(1.1,2.3),spread=56),'#ffe6a8','#8a5a1c'),(9.4,200,'#d09a3a',88,9),'#e8c070',201,(18.5,23),ap=(0,3)),
 secondhand=table('secondhand',(burst(202,9.6,10,sp=20,up=5,r=(12,22)),COLD,.46),(EM(203,9.6,26,vx=85,vy=(50,170),size=(1.0,2.1),spread=26),'#eafaff','#4a90b0'),(9.4,204,'#7ac0e0',74,7),'#a8dcf4',205,(18.5,23),ap=(0,3.5)),
 spring=table('spring',(burst(206,9.8,10,sp=22,up=6,r=(12,23)),GREY,.46),(EM(207,9.4,34,y=170,vx=110,vy=(60,230),g=180,size=(1.0,2.3),spread=40),'#ffe0b0','#b0561c'),None,'#e8a860',208,(18,23)),
 crackdial=table('crackdial',(burst(209,9.6,14,sp=24,up=7,r=(13,26),w=50),STONE,.52),(EM(210,9.6,30,vx=95,vy=(50,190),size=(1.1,2.4),spread=50),'#ffb8a0','#a8281c'),None,'#e07a5a',211,(18,23),grade=lift(1.16,(1.05,1.0,.92)),pre=aura(190,116,46,'#ff4a2a',.66,7,10,19)),
 sundial=table('sundial',(burst(212,9.6,12,sp=22,up=6,r=(13,24)),DARKG,.54),(EM(213,9.6,26,vx=88,vy=(50,170),size=(1.0,2.2),spread=50),'#e0c8ff','#4a1f86'),None,'#9a6ae8',214,(18,23)),
 redhour=table('redhour',(burst(215,9.4,18,x=160,sp=24,up=8,r=(14,28),w=30),STONE,.64),(EM(216,9.6,28,x=164,vx=95,vy=(50,190),size=(1.1,2.5),spread=26),'#ffb0a0','#9a1420'),(9.4,217,'#d12835',84,8),'#e0505a',218,(18,23)),
 numerals=table('numerals',(burst(219,9.4,18,sp=25,up=8,r=(14,28),w=56),SOIL,.62),(EM(220,9.6,26,vx=95,vy=(50,180),size=(1.0,2.2),spread=60),'#d0f0ff','#2a6a8a'),(9.4,221,'#4aa0c8',84,8),'#8ad0f0',222,(18.5,23)),
 clocktower=table('clocktower',(burst(223,10,26,sp=27,up=8,r=(16,32),w=46,life=(9,15)),GREY,.70),(EM(224,9.8,26,y=120,vx=90,vy=(20,150),size=(1.1,2.4),spread=30),'#ffe0a0','#a0601c'),None,'#e8b868',225,(19,23.3)),
 pendulum=table('pendulum',(burst(226,9.6,12,sp=26,up=5,r=(13,24),w=44),GREY,.48),(EM(227,9.6,30,y=196,vx=130,vy=(30,150),g=170,size=(1.1,2.4),spread=30),'#ffc0a8','#b0241c'),None,'#e0505a',228,(18,23),ap=(0,3)),
 foghands=table('foghands',(burst(229,8.8,16,sp=20,up=8,r=(18,34),life=(9,15)),('#1a2226','#54686e','#b8cace'),.46),(EM(230,9.8,26,y=120,vx=95,vy=(0,150),size=(1.0,2.2),spread=30),'#f0faff','#5a8a98'),None,'#c0dce4',231,(17.5,23)),
)
if __name__=='__main__': run(T)
