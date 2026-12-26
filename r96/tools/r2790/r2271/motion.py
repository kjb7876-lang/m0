"""R2271 검은 고리의 대련생 동작: 두 주먹을 가슴 앞에 모으고 묵직하게 걷다가, 몸을 비틀어 감은 뒤 앞발을 구르며 왼주먹을 곧게 내지른다."""
from hum import *
import model as m
H=Hum(m.R,base=dict(hip=V(0,-.085,-.02),hipR=V(7,-12,0),spi=V(3,2,0),che=V(1,4,0),hed=V(-2,6,0),aR=V(.0,.03,.03,.4),aL=V(.0,.02,.03,.4),lR=V(.05,0,-.25,16,12,.35),lL=V(.05,0,.25,0,8,.35)),reach=(.1,.1),spr={'t0':('head',.9,2.4,.40,95,1)})
idle,IT=H.idle(2.8,1.1,1.0,.5,add=lambda p:dict(aR=V(0,.014*S_(p,.1),0),aL=V(0,.014*S_(p,.3),0)));walk,WT=H.walk(1.16,.225,.075,.60,.028,.028,5,9,4.6,.030,0,12)
ST=H.stance;TO=lambda d,a,dr,tail:dict(d,**{'a'+a:H.toward(a,d,dr,tail=tail)})
A=H.keyed([(.12,dict(hip=V(0,-.02,-.03),hipR=V(2,10,0),che=V(2,8,0),hed=V(-2,-12,0),aL=V(.03,.0,-.10))),
 (.31,ST('L',.70,-.10,.24,-.24,4,26,0,0,12,spi=V(4,6,0),che=V(6,12,0),hed=V(-6,-36,-6),aL=V(.10,.04,-.34,.6),aR=V(.0,.05,.04))),
 (.41,ST('L',.685,-.13,.32,-.25,2,30,0,-12,14,spi=V(4,7,0),che=V(6,14,0),hed=V(-6,-42,-8),aL=V(.12,.05,-.40,.7),aR=V(.0,.06,.05))),
 (.50,TO(ST('L',.665,-.02,.42,None,12,-20,0,0,22,spi=V(2,-6,0),che=V(2,-10,0),hed=V(-8,28,4),aR=V(-.02,.04,-.02)),'L',(-.10,.06,1),(.2,.1))),
 (.60,TO(ST('L',.655,-.01,.42,None,13,-21,0,0,23,spi=V(2,-6,0),che=V(3,-10,0),hed=V(-9,29,4),aR=V(-.02,.04,-.02)),'L',(-.10,.04,1),(.2,.1))),
 (.77,ST('L',.73,-.01,.26,-.22,10,-4,0,0,12,hed=V(-3,2,0),aL=V(.0,.02,.10),aR=V(0,.02,0))),(.90,dict(lL=V(0,.04,.05,4),lR=V(0,0,-.03,6))),(1.,{})])
hit,HT=H.hit(k=.8);die,DT=H.die_front(yaw=3.)
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
