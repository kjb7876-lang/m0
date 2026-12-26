"""R2029 태엽 수집자 동작: 열쇠 다발을 안고 뒤뚱뒤뚱 걷고, 집게 팔을 뒤로 당겼다가 깊이 내디디며 벌린 집게를 가슴 높이로 곧게 내지른다."""
from hum import *
import model as m
R=m.R;J=R.J;AX=m.PAX
def rot(ax,a):x,y,z=ax;K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);a=math.radians(a);return I3+math.sin(a)*K+(1-math.cos(a))*K@K
def xf(s,c,P,W,fk,q):o=c['x'][0];fk('pa',rot(AX,o));fk('pb',rot(AX,-o))
H=Hum(R,base=dict(hip=V(0,-.018,0),hipR=V(3,0,0),che=V(3,0,0),hed=V(-3,0,0),lR=V(.0,0,-.09,8,4),lL=V(.0,0,.08,0,4)),xf=xf,reach=(0,0))
x=lambda a:V(a,0,0,0,0,0)
idle,IT=H.idle(3.2,.9,.9,1.3,add=lambda p:dict(x=x(5*max(0,S_(3*p,.1))),aR=V(0,.006*S_(2*p),.012*S_(p,.2),0,0,3*S_(p,.1))))
walk,WT=H.walk(1.15,.15,.075,.62,.026,.024,6,8,5.5,.055,0,7,add=lambda p:dict(x=x(4*max(0,S_(2*p,.1))),aR=V(0,0,0,0,0,7*S_(p,.1))))
A=H.keyed([(0,{}),
 (.20,dict(hip=V(0,-.03,-.06),hipR=V(-2,-14,0),spi=V(0,-8,0),che=V(-2,-10,0),hed=V(0,22,0),aR=V(.04,.10,-.20,.2,0,-22),x=x(4))),
 (.38,dict(hip=V(0,-.075,-.12),hipR=V(-5,-30,0),spi=V(-2,-15,0),che=V(-5,-20,0),hed=V(-2,50,0),aR=V(.12,.34,-.46,.2,0,-50),x=x(20),lL=V(0,.05,.02,-6))),
 (.43,dict(hip=V(0,-.080,-.11),hipR=V(-5,-31,0),spi=V(-2,-15,0),che=V(-5,-20,0),hed=V(-2,51,0),aR=V(.12,.36,-.48,.2,0,-52),x=x(24),lL=V(0,.08,.12,-8))),
 (.50,dict(hip=V(0,-.128,.20),hipR=V(0,11,0),spi=V(-1,7,0),che=V(-2,8,0),hed=V(-6,-20,0),aR=V(-.10,.53,.62,.3,0,-8),x=x(17),lL=V(0,0,.34,0),lR=V(0,.014,-.14,30))),
 (.57,dict(hip=V(0,-.132,.215),hipR=V(1,12,0),spi=V(-1,8,0),che=V(-2,8,0),hed=V(-6,-21,0),aR=V(-.10,.53,.64,.3,0,-8),x=x(-6),lL=V(0,0,.34,0),lR=V(0,.014,-.14,31))),
 (.70,dict(hip=V(0,-.10,.11),hipR=V(6,14,0),spi=V(2,6,0),che=V(1,7,0),hed=V(-6,-21,0),aR=V(-.08,.26,.28,.2,0,-6),x=x(-6),lL=V(0,0,.34,0),lR=V(0,0,-.05,24))),
 (.86,dict(hip=V(0,-.03,.05),hipR=V(1,3,0),hed=V(-1,-4,0),aR=V(0,.06,.04,0,0,-3),x=x(0),lL=V(0,.05,.20,4),lR=V(0,0,-.02,8))),(1.,{})])
hit,HT=H.hit(k=.9,add={.06:dict(x=x(16)),.15:dict(x=x(4))})
die,DT=H.die_front(T=1.66,yaw=5.,add={.90:dict(aR=V(.10,.10,.10,.4,0,-60),x=x(8)),1.00:dict(aR=V(.16,.14,.10,.4,0,-80),x=x(14)),1.24:dict(aR=V(.16,.14,.10,.4,0,-80),x=x(10))})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
