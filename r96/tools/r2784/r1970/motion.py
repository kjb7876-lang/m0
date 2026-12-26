"""R1970 오만의 흰 가면 동작: 턱을 치켜들고 떠 있다가, 손을 가슴으로 거두었다 앞으로 뿌린다(멀리서 쏘기: 닿는 순간 = 쏘는 순간)."""
from flo import *
import model as m
H=Flo(m.R,base=dict(hip=V(0,.06,0),hipR=V(8,-8,0),spi=V(2,-2,0),che=V(2,-3,0),hed=V(-6,4,0),aL=V(0,0,0,.3,0),aR=V(0,0,0,.3,0)),spr={'ra':('head',.62,2.3,.40,64,1),'rb':('ra',.40,1.9,.36,45,1),'sl':('foreL',.80,2.8,.42,60)})
idle,IT=H.fidle(3.4,.040,1.,9.,head=.8);walk,WT=H.fwalk(1.4,.040,11.,14.,back=7.,add=lambda p:dict(hip=V(0,-.05,0)))
TO=lambda d,a,dr,tail:dict(d,**{'a'+a:H.toward(a,d,dr,tail=tail)})
A=H.keyed([(.14,dict(hip=V(0,.03,-.05),hipR=V(-6,4,0),che=V(-4,6,0),hed=V(-3,0,0),aL=V(-.10,.05,-.12,.5))),
 (.34,dict(hip=V(0,.05,-.13),hipR=V(-13,12,0),spi=V(-4,6,0),che=V(-8,12,0),hed=V(4,-20,0),cp=V(8,10,0),aL=V(-.20,.12,-.24,.6,-.5))),
 (.41,dict(hip=V(0,.052,-.14),hipR=V(-14,13,0),spi=V(-4,6,0),che=V(-9,13,0),hed=V(5,-22,0),cp=V(8,10,0),aL=V(-.21,.13,-.25,.6,-.5))),
 (.50,TO(dict(hip=V(0,.02,.17),hipR=V(36,-6,0),spi=V(4,-3,0),che=V(4,-5,0),hed=V(-48,6,0),cp=V(12,12,0)),'L',(-0.04, 0.12, 1),(.5,.2,))),
 (.62,TO(dict(hip=V(0,.015,.19),hipR=V(36,-7,0),spi=V(4,-3,0),che=V(4,-6,0),hed=V(-48,7,0),cp=V(16,16,0)),'L',(-0.04, 0.12, 1),(.5,.2,))),
 (.80,dict(hip=V(0,.02,.08),hipR=V(4,-5,0),che=V(1,-4,0),hed=V(-3,8,0),cp=V(6,8,0),aL=V(.0,.14,.06,.4))),(1.,{})])
hit,HT=H.hit(k=1.1);die,DT=H.fdie(1.5,.06,84,6,add={.62:dict(cp=V(-12,-8,0),aL=V(.02,.10,-.16,.4)),.74:dict(cp=V(-22,-5,0),aL=V(.03,.14,-.24,.4)),.96:dict(cp=V(-46,-2,0),aL=V(.03,.16,-.30,.4)),1.06:dict(cp=V(-44,-1,0),aL=V(.03,.16,-.29,.4)),1.2:dict(cp=V(-46,-2,0),aL=V(.03,.16,-.30,.4))})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
