"""R1971 유리 망령 동작: 유리 조각이 달그락거리며 떠 있다가, 칼날 팔을 뒤로 뺐다 앞으로 찌른다(멀리서 쏘기: 닿는 순간 = 쏘는 순간)."""
from flo import *
import model as m
H=Flo(m.R,base=dict(hip=V(0,.05,0),hipR=V(5,0,0),che=V(2,0,0),hed=V(0,0,0),aL=V(0,0,0,.2,0),aR=V(0,0,0,.2,0)),spr={'wa':('chest',.16,5.0,.22,10),'wc':('chest',.16,4.4,.22,10)})
idle,IT=H.fidle(3.0,.035,1.,7.,head=.2,add=lambda p:dict(aR=V(.01*S_(p,.3),.012*S_(p,.4),.03*S_(p,.2)),aL=V(0,.012*S_(2*p,.1),.02*S_(p,.6))));walk,WT=H.fwalk(1.3,.045,14.,12.,back=14.)
TO=lambda d,a,dr,tail:dict(d,**{'a'+a:H.toward(a,d,dr,tail=tail)})
A=H.keyed([(.14,dict(hip=V(0,.02,-.05),hipR=V(-6,-6,0),che=V(-3,-8,0),aR=V(-.04,.12,-.18,.3))),
 (.34,dict(hip=V(0,.03,-.13),hipR=V(-10,-12,0),spi=V(-3,-4,0),che=V(-6,-9,0),cp=V(6,8,0),aR=V(-.08,.42,-.42,.5),aL=V(.08,.16,-.14,.3))),
 (.41,dict(hip=V(0,.03,-.14),hipR=V(-11,-13,0),spi=V(-3,-4,0),che=V(-7,-10,0),cp=V(6,8,0),aR=V(-.08,.43,-.44,.5),aL=V(.08,.17,-.15,.3))),
 (.50,TO(dict(hip=V(0,.05,.30),hipR=V(20,-8,0),spi=V(2,-3,0),che=V(2,-4,0),hed=V(-16,12,0),cp=V(-6,10,0),aL=V(.02,.10,-.10,.3)),'R',(-.05,.02,1),(.2,-.2))),
 (.62,TO(dict(hip=V(0,.045,.32),hipR=V(21,-7,0),spi=V(2,-3,0),che=V(2,-4,0),hed=V(-17,11,0),cp=V(-7,11,0),aL=V(.02,.08,-.12,.3)),'R',(-.05,.02,1),(.2,-.2))),
 (.80,dict(hip=V(0,.01,.08),hipR=V(4,6,0),che=V(1,4,0),cp=V(6,8,0),aR=V(-.10,.36,.30,.3),aL=V(-.01,.10,.16,.3))),(1.,{})])
hit,HT=H.hit(k=1.1);die,DT=H.fdie(1.5,.15,84,6,add={t:dict(cp=V(-10,-8,0)) for t in (.62,.74,.96,1.06,1.2)})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
