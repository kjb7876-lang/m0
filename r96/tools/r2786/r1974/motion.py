"""R1974 검은기둥 가고일 수호자 동작: 돌기둥 무게로 육중하게 걷고, 웅크렸다가 두 갈고리를 앞으로 내지른다."""
from hum import *
import model as m
H=Hum(m.R,base=dict(hip=V(0,-.065,0),hipR=V(4,-8,0),spi=V(2,-2,0),che=V(3,-3,0),hed=V(-9,11,0),lL=V(.06,0,.24),lR=V(.05,0,-.24)),spr={'pr':('chest',.10,5.,.30,8),'pl':('chest',.10,4.6,.30,8)})
idle,IT=H.idle(3.2,br=1.3,sway=1.2,head=.8,add=lambda p:dict(aL=V(.012*S_(p,.2),.014*S_(2*p,.3),0),aR=V(.010*S_(p,.4),.014*S_(2*p,.35),.012*S_(p,.1))))
walk,WT=H.walk(1.16,am=.20,lift=.105,duty=.62,drop=.020,bob=.026,lean=6,twist=9,roll=4.2,arm=.085,toe=24)
A=H.keyed([(.14,dict(hip=V(0,-.04,-.05),hipR=V(-3,6,0),che=V(-3,5,0),hed=V(4,-6,0),aR=V(.03,.05,-.14,.3),aL=V(.03,.10,-.10,.3))),
 (.34,dict(hip=V(0,-.085,-.12),hipR=V(-9,12,2),spi=V(-4,4,0),che=V(-9,9,2),hed=V(12,-14,0),aR=V(.06,.26,-.22,.6),aL=V(.05,.40,-.04,.6))),
 (.41,dict(hip=V(0,-.090,-.13),hipR=V(-10,13,2),spi=V(-4,4,0),che=V(-10,10,2),hed=V(13,-15,0),aR=V(.06,.28,-.24,.6),aL=V(.05,.42,-.06,.6))),
 (.50,dict(hip=V(0,-.090,.22),hipR=V(20,-6,-2),spi=V(5,-3,0),che=V(7,-6,0),hed=V(-12,8,0),aR=V(-.10,.60,.30,.2,.1),aL=V(-.28,.94,.62,.2,.1),lL=V(0,0,.26),lR=V(0,.02,-.26,24))),
 (.62,dict(hip=V(0,-.095,.24),hipR=V(21,-7,-2),spi=V(5,-3,0),che=V(8,-7,0),hed=V(-13,9,0),aR=V(-.10,.59,.30,.2,.1),aL=V(-.28,.93,.62,.2,.1),lL=V(0,0,.26),lR=V(0,.02,-.26,26))),
 (.82,dict(hip=V(0,-.035,.08),hipR=V(4,-2,0),che=V(2,-2,0),hed=V(-4,3,0),aR=V(-.05,.14,.06,.3),aL=V(-.10,.24,.20,.3),lL=V(0,.05,.05,12))),(1.,{})])
hit,HT=H.hit(k=.8);LG=lambda y,z,f:dict(lR=V(.01,y,.24+z,f,2,.2),lL=V(.01,y,-.19+z,f-6,2,.2))
die,DT=H.die_front(1.6,add={.58:LG(.02,-.45,95),.70:LG(.03,-.55,100),.90:LG(.07,-.68,122),1.00:dict(LG(.08,-.72,126),aR=V(.16,.30,-.20,.5),aL=V(.14,.40,-.06,.5)),1.24:dict(LG(.08,-.72,126),aR=V(.16,.30,-.20,.5),aL=V(.14,.40,-.06,.5))})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
