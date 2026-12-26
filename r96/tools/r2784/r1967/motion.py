"""R1967 소환진 순례악마 동작: 초승달을 진 채 깊이 굽은 걸음, 몸을 낮췄다 튀어 나가며 왼손 갈퀴로 할퀴기."""
from hum import *
import model as m
H=Hum(m.R,base=m.BASE,spr={'t1':('chest',.8,2.8,.34,60,1),'t2':('hips',.8,2.5,.34,60,1),'t3':('hips',.8,2.6,.34,60,1)})
idle,IT=H.idle(2.6,1.4,1.2,1.3);walk,WT=H.walk(1.02,.235,.085,.60,-.02,.022,4,10,3.4,.05,0,14)
AT=lambda d,dr,tail:dict(d,aL=H.toward('L',d,dr,tail=tail))
ST=H.stance
A=H.keyed([(.12,dict(hip=V(0,.01,-.04),hipR=V(-2,6,0),che=V(0,6,0),hed=V(2,-12,0),aL=V(.03,.03,-.06))),
 (.31,ST('R',.78,-.15,.26,-.34,24,16,-2,0,14,spi=V(-3,5,0),che=V(-4,8,-2),hed=V(6,-24,0),aL=V(.14,.62,.02,.6,.4,-30),aR=V(.06,.06,-.06))),
 (.41,ST('R',.74,-.20,.34,-.36,20,20,-2,-12,16,spi=V(-3,6,0),che=V(-4,10,-2),hed=V(8,-30,0),aL=V(.16,.76,-.06,.6,.4,-34),aR=V(.06,.06,-.08))),
 (.50,AT(ST('R',.68,.14,.52,None,56,-14,2,0,22,spi=V(-3,-3,0),che=V(-4,-7,1),hed=V(-18,20,0),cp=V(20,14,0),aR=V(.16,-.10,-.42,.3)),(.02,.16,1),(.4,.1,-10,))),
 (.61,AT(ST('R',.67,.16,.54,None,58,-16,2,0,24,spi=V(-3,-3,0),che=V(-4,-8,1),hed=V(-19,22,0),cp=V(26,16,0),aR=V(.16,-.09,-.44,.3)),(.02,.16,1),(.4,.1,14,))),
 (.79,ST('R',.79,.02,.42,-.34,30,-8,0,0,18,hed=V(0,8,0),aL=V(.03,.18,.08,.2))),
 (.91,dict(lR=V(0,.05,.13,4,0),lL=V(0,.0,-.05,6))),(1.,{})])
hit,HT=H.hit();die,DT=H.die_front(yaw=4.)
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
