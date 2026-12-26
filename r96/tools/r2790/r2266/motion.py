"""R2266 꿰맨 아기 인형 동작: 큰 머리를 갸웃거리며 뒤뚱뒤뚱 걷고, 뒤로 발라당 젖혔다가 두 팔을 앞으로 뻗으며 온몸으로 덮친다."""
from hum import *
import model as m
H=Hum(m.R,base=dict(hip=V(0,-.004,0),hipR=V(0,-14,0),che=V(2,-4,0),hed=V(-9,-8,-9),aR=V(.0,.0,.03,.2),aL=V(.0,.0,.03,.2),lR=V(.01,0,-.03,0,6,.2),lL=V(.01,0,.04,0,6,.2)),reach=(.0,.0))
idle,IT=H.idle(2.8,.8,1.2,3.0,add=lambda p:dict(hipR=V(0,0,2.*S_(p,.0)),hed=V(0,0,5*S_(p,.25))));walk,WT=H.walk(.86,.220,.055,.58,.010,.012,4,8,8.,.045,0,8)
ST=H.stance;TO=lambda d,dr:dict(dict(d,aR=H.toward('R',d,dr)),aL=H.toward('L',d,dr))
A=H.keyed([(.12,dict(hipR=V(4,0,0),che=V(4,0,0),hed=V(6,0,4))),
 (.31,ST('L',.235,-.05,.07,-.06,-20,-8,0,0,0,spi=V(-6,0,0),che=V(-10,0,0),hed=V(-6,6,8),aR=V(.10,.26,-.10,.6),aL=V(.10,.26,-.10,.6))),
 (.41,ST('L',.232,-.06,.08,-.06,-24,-9,0,-8,0,spi=V(-7,0,0),che=V(-12,0,0),hed=V(-8,8,10),aR=V(.12,.32,-.14,.6),aL=V(.12,.32,-.14,.6))),
 (.50,TO(ST('L',.232,.11,.19,-.11,20,0,0,0,24,spi=V(8,0,0),che=V(10,0,0),hed=V(-22,0,0)),(.05,.06,1))),
 (.60,TO(ST('L',.228,.12,.19,-.11,23,0,0,0,24,spi=V(9,0,0),che=V(11,0,0),hed=V(-24,0,0)),(.05,.0,1))),
 (.78,ST('L',.246,.03,.10,-.06,6,-2,0,0,8,hed=V(-6,0,-4),aR=V(.02,.06,.08),aL=V(.02,.06,.08))),(1.,{})])
hit,HT=H.hit();die,DT=H.die_front(yaw=3.)
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
