"""R1962 검은기둥 주문사 동작: 한 손을 내밀고 옷깃을 쥔 채 느리게 걷기, 손을 거두었다가 불씨를 내지르기."""
from hum import *
import model as m
H=Hum(m.R,base=dict(hip=V(0,-.030,0),hipR=V(5,-6,0),spi=V(5,-2,0),che=V(6,-3,0),hed=V(-8,9,0),aR=V(-.02,.10,.05,.3,0,-22),aL=V(0,0,0,.4,0),lR=V(.03,0,-.12,8,12,.3),lL=V(.02,0,.11,0,8,.3)))
idle,IT=H.idle(3.6,1.2,1.,1.);walk,WT=H.walk(1.20,.215,.075,.62,.008,.016,4,8,2.6,.03,0,14)
AT=lambda d,dr,tail:dict(d,aR=H.toward('R',d,dr,tail=tail))
A=H.keyed([(.12,dict(hip=V(0,.01,-.03),hipR=V(-3,-6,0),che=V(-2,-5,0),hed=V(2,9,0),aR=V(.0,.02,-.05))),
 (.33,dict(hip=V(0,-.03,-.12),hipR=V(-6,-24,2),spi=V(-3,-7,0),che=V(-5,-14,2),hed=V(6,38,0),aR=V(.06,.10,-.24,.6,.3,-40),lR=V(.02,0,-.06,10,6))),
 (.40,dict(hip=V(0,-.035,-.13),hipR=V(-7,-26,2),spi=V(-3,-7,0),che=V(-5,-15,2),hed=V(6,40,0),aR=V(.06,.11,-.26,.6,.3,-46),lL=V(0,.06,.05,-8,0),lR=V(.02,0,-.06,12,6))),
 (.50,AT(dict(hip=V(0,-0.115,.01),hipR=V(5,24,-2),spi=V(4,7,0),che=V(4,14,-1),hed=V(-14,-36,0),lL=V(.01,0,0.34,0,0),lR=V(.02,0,-0.32,38,6)),(-0.02, 0.05, 1),(.3,.1,-26,))),
 (.62,AT(dict(hip=V(0,-0.120,.025),hipR=V(6,26,-2),spi=V(4,7,0),che=V(4,15,-1),hed=V(-15,-38,0),lL=V(.01,0,0.34,0,0),lR=V(.02,0,-0.32,40,6)),(-0.02, 0.05, 1),(.3,.1,-28,))),
 (.78,dict(hip=V(0,-0.075,.02),hipR=V(3,10,0),spi=V(1,2,0),che=V(1,4,0),hed=V(-4,-13,0),aR=V(-.03,.12,.07,.2,0,-20),lL=V(.01,0,0.34,0,0),lR=V(.02,0,-0.256,28,4))),
 (.90,dict(lL=V(0,.045,.09,4,0),lR=V(0,.0,-.03,6))),(1.,{})])
hit,HT=H.hit(k=.8);die,DT=H.die_front(yaw=4.)
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
