"""R1964 격리실 감염 의료인 동작: 배를 움켜쥐고 구부정하게 끄는 걸음, 몸을 던지며 왼손을 뻗어 움켜쥐기."""
from hum import *
import model as m
H=Hum(m.R,base=dict(hip=V(0,-.040,.0),hipR=V(17,6,0),spi=V(14,2,0),che=V(15,3,2),hed=V(-34,-8,-2),aR=V(.02,.03,.03,.4,0),aL=V(-.03,.08,.07,.35,0,-14),lR=V(.03,0,.18,0,10,.3),lL=V(.02,0,-.21,14,8,.3)))
idle,IT=H.idle(2.9,1.5,1.2,1.4);walk,WT=H.walk(1.24,.200,.060,.63,.012,.020,4,8,3.6,.03,0,14,limp=.35)
TO=lambda d,a,dr,tail:dict(d,**{'a'+a:H.toward(a,d,dr,tail=tail)})
A=H.keyed([(.12,dict(hip=V(0,.0,-.04),hipR=V(-3,7,0),che=V(-2,5,0),hed=V(3,-10,0),aL=V(.02,.04,-.06))),
 (.33,dict(hip=V(0,-.03,-.13),hipR=V(-6,24,-2),spi=V(-4,8,0),che=V(-6,14,-2),hed=V(8,-38,2),aL=V(.04,.06,-.20,.3,-.3,-34),lL=V(.02,0,-.06,10,6))),
 (.40,dict(hip=V(0,-.035,-.14),hipR=V(-7,26,-2),spi=V(-4,8,0),che=V(-6,15,-2),hed=V(8,-40,2),aL=V(.04,.06,-.22,.3,-.3,-40),lR=V(0,.06,.05,-8,0),lL=V(.02,0,-.06,12,6))),
 (.50,TO(dict(hip=V(0,-.140,.10),hipR=V(-2,-22,2),spi=V(-4,-7,0),che=V(-6,-12,1),hed=V(4,30,0),lR=V(.01,0,.46,0,0),lL=V(.02,.035,-.46,32,6)),'L',(0.05, 0.08, 1),(.2,.1,-24,))),
 (.61,TO(dict(hip=V(0,-.140,.10),hipR=V(-1,-24,2),spi=V(-4,-7,0),che=V(-6,-13,1),hed=V(3,32,0),lR=V(.01,0,.46,0,0),lL=V(.02,.035,-.46,34,6)),'L',(0.05, 0.08, 1),(.2,.1,-12,))),
 (.78,dict(hip=V(0,-.045,.02),hipR=V(4,-10,0),spi=V(1,-2,0),che=V(1,-4,0),hed=V(-5,13,0),aL=V(-.03,.10,.08,.2),lR=V(.01,0,.22,0,0),lL=V(.02,0,-.17,22,4))),
 (.90,dict(lR=V(0,.045,.09,4,0),lL=V(0,.0,-.03,6))),(1.,{})])
hit,HT=H.hit(k=1.);die,DT=H.die_front(yaw=-5.)
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
