"""R1985 시간수문장 01 동작: 왼손을 앞으로 뻗은 채 떠다니다가, 낫을 어깨 위로 크게 돌려 온몸을 던지며 내려 긋는다."""
from flo import *
import model as m
B=dict(hip=V(0,.02,0),hipR=V(6,-6,0),spi=V(2,-2,0),che=V(3,-3,0),hed=V(-7,9,0),aR=V(0,0,0,.2,0),aL=V(0,.03,.07,.2,-.2),sp=V(8,0,0,.5,0))
H=Flo(m.R,base=B,reach=(.05,.0))
idle,IT=H.fidle(3.2,.034,1.,8.,1.,1.2,add=lambda p:dict(sp=V(5*S_(p,.2),0,0)))
walk,WT=H.fwalk(1.35,.042,11.,13.,1.,.02,back=14.,add=lambda p:dict(sp=V(12+5*S_(p,.3),0,0),aL=V(0,.02*S_(p,.4),.03*S_(p,.4))))
A=H.keyed([(.14,dict(hip=V(0,.02,-.05),hipR=V(-6,-10,0),spi=V(-3,-5,0),che=V(-5,-7,0),hed=V(4,14,0),aR=V(.05,.20,-.16,.6,.1),aL=V(-.02,.05,.06),sp=V(50,0,0,0,0),cp=V(-6,-10,0))),
 (.33,dict(hip=V(-.01,.08,-.13),hipR=V(-14,-24,2),spi=V(-7,-9,2),che=V(-10,-12,2),hed=V(16,38,0),aR=V(.02,.74,-.10,.8,.1),aL=V(.0,.12,.10,.2),sp=V(150,0,0,0,0),cp=V(-10,-20,0))),
 (.40,dict(hip=V(-.01,.09,-.14),hipR=V(-15,-26,2),spi=V(-8,-10,2),che=V(-11,-13,2),hed=V(18,42,0),aR=V(.0,.77,-.12,.8,.1),aL=V(.0,.13,.10,.2),sp=V(164,0,0,0,0),cp=V(-4,-8,0))),
 (.50,dict(hip=V(.01,-.05,.20),hipR=V(22,14,-2),spi=V(7,5,0),che=V(9,7,0),hed=V(-24,-22,0),aR=V(-.10,.98,.46,.3,.2),aL=V(.05,.10,-.10,.4),sp=V(236,0,0,-.2,0),cp=V(64,40,0))),
 (.60,dict(hip=V(.01,-.09,.28),hipR=V(24,18,-2),spi=V(8,6,0),che=V(10,8,0),hed=V(-26,-26,0),aR=V(-.12,.66,.62,.3,.1),aL=V(.05,.08,-.12,.4),sp=V(270,0,0,-.3,0),cp=V(60,40,0))),
 (.78,dict(hip=V(0,-.03,.10),hipR=V(12,8,0),spi=V(3,3,0),che=V(4,3,0),hed=V(-10,-10,0),aR=V(-.03,.05,.18,.2),aL=V(.03,.02,-.10,.2),sp=V(352,0,0,0,0),cp=V(8,4,0))),(1.,dict(sp=V(360,0,0,0,0)))])
hit,HT=H.hit(k=1.05,add={.06:dict(cp=V(26,30,8)),.15:dict(cp=V(-10,-14,-6))})
die,DT=H.fdie(1.6,low=.215,pitch=82.,yaw=5.,fwd=.16,add={.96:dict(sp=V(70,0,60)),1.06:dict(sp=V(70,0,62)),1.20:dict(sp=V(70,0,62))})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
