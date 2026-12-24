"""R1975 지옥문 파수악마 동작: 쇳덩이 무게로 쿵쿵 걷고, 두 통 주먹을 뒤로 젖혔다가 한꺼번에 앞으로 찍는다."""
from hum import *
import model as m
H=Hum(m.R,base=dict(hip=V(0,-.030,0),hipR=V(3,0,0),che=V(3,0,0),hed=V(-3,0,0),aR=V(.0,.0,.05),aL=V(.0,.0,.05),lL=V(-.02,0,.07),lR=V(-.02,0,-.07)))
idle,IT=H.idle(3.4,br=1.0,sway=1.1,head=.7,add=lambda p:dict(aL=V(.006*S_(p,.2),.012*S_(2*p,.3),.010*S_(p,.1)),aR=V(.006*S_(p,.4),.012*S_(2*p,.35),-.010*S_(p,.1))))
walk,WT=H.walk(1.36,am=.180,lift=.085,duty=.62,drop=.026,bob=.024,lean=5,twist=9,roll=5.5,arm=.13,toe=20)
A=H.keyed([(.14,dict(hip=V(0,-.03,-.04),hipR=V(-3,3,0),che=V(-4,3,0),hed=V(4,-3,0),aR=V(.03,.05,-.14,.3),aL=V(.03,.05,-.12,.3))),
 (.34,dict(hip=V(0,-.055,-.10),hipR=V(-9,5,1),spi=V(-4,2,0),che=V(-9,5,1),hed=V(12,-6,0),aR=V(.06,.22,-.34,.5),aL=V(.06,.22,-.32,.5))),
 (.41,dict(hip=V(0,-.060,-.11),hipR=V(-10,5,1),spi=V(-4,2,0),che=V(-10,5,1),hed=V(13,-6,0),aR=V(.06,.24,-.36,.5),aL=V(.06,.24,-.34,.5))),
 (.50,dict(hip=V(0,-.045,.20),hipR=V(11,-2,0),spi=V(5,0,0),che=V(8,-2,0),hed=V(-12,3,0),aR=V(-.38,.68,.50,.2,-.8),aL=V(-.38,.68,.50,.2,-.8),lL=V(0,0,.18),lR=V(0,0,-.05,10))),
 (.62,dict(hip=V(0,-.050,.215),hipR=V(12,-2,0),spi=V(5,0,0),che=V(9,-2,0),hed=V(-13,3,0),aR=V(-.38,.67,.50,.2,-.8),aL=V(-.38,.67,.50,.2,-.8),lL=V(0,0,.18),lR=V(0,0,-.05,10))),
 (.82,dict(hip=V(0,-.030,.06),hipR=V(4,0,0),che=V(2,0,0),hed=V(-4,0,0),aR=V(-.10,.16,.18,.3),aL=V(-.10,.16,.18,.3),lL=V(0,.05,.05,10))),(1.,{})])
hit,HT=H.hit(k=.65)
LG=lambda y,z,f:dict(lR=V(.01,y,.07+z,f,2,.2),lL=V(.01,y,-.02+z,f-6,2,.2))
die,DT=H.die_front(1.6,add={.90:LG(.08,-.50,84),1.00:LG(.10,-.54,86),1.24:LG(.10,-.54,86)})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
