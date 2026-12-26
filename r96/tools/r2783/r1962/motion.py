"""R1962 검은기둥 주문사 동작: 한 손을 내밀고 옷깃을 쥔 채 느리게 걷기, 손을 거두었다가 불씨를 내지르기."""
from hum import *
import model as m
H=Hum(m.R,base=dict(hip=V(0,-.030,0),hipR=V(5,-6,0),spi=V(5,-2,0),che=V(6,-3,0),hed=V(-8,9,0),aR=V(-.02,.10,.05,.3,0,-22),aL=V(0,0,0,.4,0),lR=V(.03,0,-.12,8,12,.3),lL=V(.02,0,.11,0,8,.3)))
idle,IT=H.idle(3.6,1.2,1.,1.);walk,WT=H.walk(1.20,.215,.075,.62,.008,.016,4,8,2.6,.03,0,14)
AT=lambda d,dr,tail:dict(d,aR=H.toward('R',d,dr,tail=tail))
ST=H.stance
A=H.keyed([(.12,dict(hip=V(0,.01,-.03),hipR=V(-4,-6,0),che=V(-3,-5,0),hed=V(4,9,0),aR=V(.0,.08,-.02))),
 (.31,ST('L',.79,-.12,.24,-.24,-7,-14,2,0,8,spi=V(-5,-4,0),che=V(-8,-8,2),hed=V(12,24,0),aR=V(.02,.24,.02,.3,.0,-50),aL=V(.03,.10,.06,.4))),
 (.41,ST('L',.78,-.15,.28,-.26,-10,-16,2,-12,10,spi=V(-5,-4,0),che=V(-9,-9,2),hed=V(14,27,0),aR=V(.02,.28,-.02,.3,.0,-56),aL=V(.03,.12,.05,.4))),
 (.50,AT(ST('L',.76,.09,.46,None,14,9,-1,0,20,spi=V(2,4,0),che=V(2,8,-1),hed=V(-14,-22,0),cp=V(10,12,0)),(-.12,.06,1),(.3,.1,-34,))),
 (.62,AT(ST('L',.75,.11,.46,None,16,10,-1,0,22,spi=V(2,4,0),che=V(2,8,-1),hed=V(-15,-23,0),cp=V(14,16,0)),(-.12,.06,1),(.3,.1,-38,))),
 (.80,ST('L',.80,.02,.36,-.22,8,-2,0,0,8,hed=V(-4,-2,0),aR=V(-.03,.12,.07,.2,0,-20))),
 (.91,dict(lL=V(0,.045,.09,4,0),lR=V(0,.0,-.03,6))),(1.,{})])
hit,HT=H.hit(k=.8);die,DT=H.die_front(yaw=4.)
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
