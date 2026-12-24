"""R1969 부정의 잔영 동작: 얼굴을 가린 채 둥실 떠다니다가, 두 손을 떼어 앞으로 밀어낸다(멀리서 쏘기: 닿는 순간 = 쏘는 순간)."""
from flo import *
import model as m
H=Flo(m.R,base=dict(hip=V(0,.04,.04),hipR=V(15,-10,0),spi=V(4,-3,0),che=V(5,-4,0),hed=V(-15,15,0),aR=V(0,0,0,.3,0),aL=V(0,0,0,.3,0)),spr={'ra':('chest',.75,2.3,.40,60),'rb':('ra',.40,1.9,.36,45),'hs':('head',.30,2.8,.42,40)})
idle,IT=H.fidle(3.2,.035,1.,7.);walk,WT=H.fwalk(1.32,.040,12.,13.)
A=H.keyed([(.14,dict(hip=V(0,.03,-.05),hipR=V(-8,0,0),che=V(-4,0,0),hed=V(6,0,0))),
 (.34,dict(hip=V(0,.05,-.13),hipR=V(-16,0,0),spi=V(-4,0,0),che=V(-8,0,0),hed=V(20,0,0),cp=V(8,10,0),aR=V(.03,-.06,-.06,.6),aL=V(.03,-.02,-.06,.6))),
 (.41,dict(hip=V(0,.052,-.14),hipR=V(-17,0,0),spi=V(-4,0,0),che=V(-9,0,0),hed=V(22,0,0),cp=V(8,10,0),aR=V(.03,-.07,-.07,.6),aL=V(.03,-.03,-.07,.6))),
 (.50,dict(hip=V(0,.0,.18),hipR=V(6,4,0),spi=V(2,0,0),che=V(1,0,0),hed=V(-9,-4,0),cp=V(18,24,0),aR=V(-.03,.16,.29,.5,-.3),aL=V(.03,.14,.30,.5,-.3))),
 (.62,dict(hip=V(0,-.005,.20),hipR=V(7,4,0),spi=V(2,0,0),che=V(1,0,0),hed=V(-10,-4,0),cp=V(24,30,0),aR=V(-.03,.17,.30,.5,-.3),aL=V(.03,.15,.31,.5,-.3))),
 (.80,dict(hip=V(0,.01,.08),hipR=V(3,0,0),hed=V(-4,0,0),cp=V(6,8,0),aR=V(.06,-.02,.10,.4),aL=V(.05,-.01,.10,.4))),(1.,{})])
hit,HT=H.hit(k=1.1);die,DT=H.fdie(1.5,.17,84,6,add={.62:dict(cp=V(-12,-14,0)),.74:dict(cp=V(-22,-22,0)),.96:dict(cp=V(-46,-27,0)),1.06:dict(cp=V(-44,-25,0)),1.2:dict(cp=V(-46,-27,0))})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
