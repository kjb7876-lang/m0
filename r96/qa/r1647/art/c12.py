# R1654 중간보스 둘(b12)의 먼지·안개·모래 알갱이
from c10 import *
from c11 import moat
FOG=('#1c222b','#6f7a86','#c3ccd4'); BS=('#050507','#16161c','#4a4c5a')
def dusk(k=.74,cold=.62): # 흰옷 입은 영웅과 헷갈리지 않게 몸은 어둡고 푸르스름하게, 붉은 실과 눈은 그대로 둔다
    def go(a): b=a.copy(); c=b[...,:3]; red=np.clip((c[...,0]-np.maximum(c[...,1],c[...,2]))/(c[...,0]+.05)*3.2-.45,0,1)[...,None]; L=(c*np.array([.3,.59,.11],F)).sum(-1,keepdims=True); q=(c*(1-cold)+L*np.array([.87,.96,1.10],F)*cold)*k; b[...,:3]=np.clip(q*(1-red)+c*red,0,1); return b
    return go
T=dict(
 puppet=table('puppet',(burst(811,9.7,14,sp=30,up=5,r=(11,21),w=46),('#15181e','#4a515a','#98a1aa'),.50),(EM(812,9.8,26,y=188,vx=120,vy=(40,170),g=230,size=(1.0,2.1),spread=58,over=1.0),'#e6ddc8','#5d5548'),None,'#b8b0a0',814,(18.2,22.8),
  post=late(cloudlet(815,[(.0,12.5,34,128,26,44,7,8,17,0,2,1.0),(12.5,15,7,128,34,34,8,8,16,0,4,1.4)],FOG,.34)),grade=dusk()),
 cores=table('cores',(burst(821,9.4,22,sp=28,up=8,r=(13,26),w=52),BS,.62),(EM(822,9.5,60,y=120,vx=150,vy=(10,220),g=250,size=(1.0,2.3),spread=26,over=1.2),'#8b8ea4','#0a0a0e'),(9.4,823,'#c22a20',86,10),'#6a2a24',824,(19,23),ap=(0,2.4),
  pre=glow(128,112,74,60,'#b01a14',.62,7.0,9.6,12.4,16.0),post=late(embers(825,12.4,44,'#767a90','#0a0a0e',y=130,vx=60,vy=(-30,60),g=260,size=(1.0,2.2),spread=52),thud(826,12.8,128,196,BS,.46,26,26,(11,22),10,sx=38))),
)
if __name__=='__main__': run(T)
