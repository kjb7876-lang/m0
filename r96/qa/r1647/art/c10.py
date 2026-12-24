# R1650 맘몬 지역 셋(b10)의 먼지·불티·눈가루
from c9 import *
from c11 import rimlit
def tallen(k): # 바닥 줄(200) 위쪽만 k 배로 세운다: 게임 크기에서 옆으로 퍼진 가지보다 곧게 선 얼음이 먼저 읽힌다
    def go(a):
        s=N/256; y=np.arange(N,dtype=F); g=200*s; q=np.where(y<g,g-(g-y)/k,y); i=np.clip(np.floor(q).astype(int),0,N-2); t=np.clip(q-i,0,1)[:,None,None]; p=a.copy(); p[...,:3]*=p[...,3:]; o=p[i]*(1-t)+p[i+1]*t; o[...,:3]=np.where(o[...,3:]>.003,o[...,:3]/np.maximum(o[...,3:],.003),0); return o.astype(F)
    return go
def tint(col,k): # 어두운 쪽부터 정해진 색으로 물들인다
    C=hexc(col)
    def go(a): b=a.copy(); c=b[...,:3]; L=(c*np.array([.3,.59,.11],F)).sum(-1,keepdims=True); w=k*(1-np.clip(L/.75,0,1)); b[...,:3]=np.clip(c*(1-w)+C*(L*1.6)*w,0,1); return b
    return go
GOLDD=('#1c140a','#5a4628','#b49a68'); SNOW=('#2c3a46','#8296a4','#dfe9ef')
T=dict(
 vault2=table('vault2',(burst(701,9.6,14,sp=26,up=6,r=(13,25),w=44),GREY,.50),(EM(702,9.8,22,y=170,vx=100,vy=(30,150),g=190,size=(1.1,2.3),spread=40,over=1.2),'#ffd890','#8a4a14'),(9.5,703,'#a86a24',70,8),'#d89a4a',704,(19,23),ap=(0,2.6),pre=glow(128,130,60,54,'#c07a20',.42,5.6,7.6,9.0,10.4),post=late(thud(705,13.6,104,196,GREY,.56,18,30,(14,27),9,sx=30),thud(706,15.2,158,196,GREY,.48,14,28,(13,25),8,sx=30),embers(707,11.4,22,'#ffd890','#8a4a14',x=128,y=150,vx=110,vy=(50,190),g=210,size=(1.1,2.4),spread=30)),grade=dull(.15)),
 grasp2=table('grasp2',(burst(711,9.6,10,sp=24,up=5,r=(12,23),w=46),GOLDD,.44),(EM(712,9.7,30,y=140,vx=110,vy=(20,170),g=180,size=(1.1,2.5),spread=40,over=1.4),'#ffe6a0','#a8641c'),None,'#ffc860',714,(19.4,23),ap=(0,2.6),pre=glow(128,150,64,46,'#c0641c',.40,7.0,9.6,11.6,14.5),post=late(thud(715,13.0,86,196,GOLDD,.42,14,26,(12,23),7,sx=26),thud(716,13.2,172,196,GOLDD,.42,14,26,(12,23),7,sx=26),embers(717,11.6,24,'#ffe6a0','#a8641c',x=128,y=160,vx=120,vy=(40,170),g=220,size=(1.1,2.3),spread=44)),grade=chain_(dull(.12),con(1.08,.40))),
 frost2=table('frost2',(burst(721,.2,10,sp=16,up=6,r=(11,21),w=34),SNOW,.50),(EM(722,9.5,34,y=140,vx=100,vy=(20,170),g=150,size=(1.1,2.5),spread=46,over=1.6),'#f4fbff','#5a7f98'),None,'#cfe6f4',724,(19,23),ap=(0,2.2),pre=glow(128,140,72,56,'#5c8cae',.34,8.8,10.0,11.4,14.0),post=late(cloudlet(725,[(9.6,11.2,20,128,190,44,6,13,25,0,-9,1.6)],SNOW,.56),thud(726,13.2,70,194,SNOW,.70,24,36,(14,29),11,sx=30),thud(727,13.6,188,194,SNOW,.70,24,36,(14,29),11,sx=30),embers(728,13.2,30,'#f4fbff','#5a7f98',x=128,y=184,vx=150,vy=(40,180),g=210,size=(1.2,2.6),spread=70)),grade=chain_(tallen(1.34),tint('#1f5f96',.75),con(1.42,.50),rimlit('#f2fbff',.80,3.0,inner=.30))),
)
if __name__=='__main__': run(T)
