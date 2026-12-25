"""R2197 본능 추출 결정 동작: 숙인 채 떠서 관이 꿈틀거리다가, 뒤로 젖혀 바늘을 세우고 부리와 바늘 다섯을 한꺼번에 앞으로 찔러 넣는다."""
from flo import *
import model as m
def xf(s,c,P,W,fk,q):
    x=c['x'];w=c['w'];fk('h1',E(x[0],0,x[1]));fk('bk',E(x[2],0,0))
    for k,(a,b) in enumerate((('paR','naR'),('paL','naL'),('pbR','nbR'),('pbL','nbL'),('pc','nc'))):
        u=x[3]+x[4]*math.sin(k*2.1+x[5]);v=(-1 if a[-1]=='R' else 1)*w[1];fk(a,E(u,v,0));fk(b,E(w[0]+x[4]*.8*math.cos(k*1.7+x[5]),v*.4,0))
H=Flo(m.R,tail=('k0','k1'),tk=((.55,2.2,.36,30),(.35,1.8,.32,30)),base=dict(hip=V(0,.02,0),hipR=V(-4,0,0)),xf=xf)
def sq(p,k=1.):return dict(x=V(1.2*k*S_(p,.2),1.*k*S_(p,.45),1.4*k*S_(p,.6),2.5*k*S_(p,.1),4.5*k,2*pi*p),w=V(3*k*S_(p,.3),0,0))
pi=math.pi
idle,IT=H.fidle(3.0,.042,1.,7.,add=lambda p:sq(p));walk,WT=H.fwalk(1.30,.048,9.,12.,add=lambda p:sq(p,1.5))
A=H.keyed([(.12,dict(hip=V(0,.02,-.05),hipR=V(-6,-3,0),x=V(-3,0,2,-6,0,0),w=V(-6,0,0))),
 (.33,dict(hip=V(0,.10,-.22),hipR=V(-26,-8,3),x=V(-8,0,6,-26,2,0),w=V(-34,6,0),cp=V(8,6,0))),
 (.40,dict(hip=V(0,.11,-.24),hipR=V(-29,-9,3),x=V(-9,0,7,-30,3,1),w=V(-40,7,0),cp=V(10,8,0))),
 (.50,dict(hip=V(0,.06,.34),hipR=V(-9,-5,-2),x=V(8,0,-5,4,0,0),w=V(-30,-4,0),cp=V(24,16,0))),
 (.60,dict(hip=V(0,.05,.36),hipR=V(-7,-4,-2),x=V(10,0,-6,8,0,0),w=V(-26,-4,0),cp=V(28,20,0))),
 (.78,dict(hip=V(0,.05,.18),hipR=V(-6,0,0),x=V(2,0,1,3,2,2),w=V(4,0,0),cp=V(8,8,0))),(1.,{})])
hit,HT=H.hit(add={.06:dict(x=V(-8,4,5,-16,4,1),w=V(-16,6,0)),.15:dict(x=V(6,-3,-4,10,2,2),w=V(10,0,0)),.29:dict(x=V(-2,1,1,-3,0,0))})
h=m.R.J['hips'][1]+.02
die=H.keyed([(.10,dict(hip=V(.01,.05,-.08),hipR=V(-16,4,6),x=V(-8,5,5,-18,4,1),w=V(-18,5,0))),
 (.30,dict(hip=V(.02,.00,-.04),hipR=V(8,2,-8),x=V(5,0,0,6,3,2),w=V(4,0,0))),
 (.56,dict(hip=V(.05,-(h-.62),.02),hipR=V(8,6,-30),x=V(3,-3,-3,12,3,3),w=V(12,0,0))),
 (.80,dict(hip=V(.09,-(h-.47),.05),hipR=V(-6,10,-70),x=V(-4,4,4,-8,2,3),w=V(-6,0,0))),
 (.90,dict(hip=V(.10,-(h-.49),.05),hipR=V(-4,10,-65),x=V(3,-2,-3,5,2,3),w=V(6,0,0))),
 (1.04,dict(hip=V(.11,-(h-.42),.05),hipR=V(6,11,-88),x=V(-1,1,1,18,1,3),w=V(14,-14,0))),
 (1.14,dict(hip=V(.11,-(h-.43),.05),hipR=V(6,11,-86),x=V(1,0,0,20,1,3),w=V(16,-14,0))),(1.5,dict(hip=V(.11,-(h-.42),.05),hipR=V(6,11,-88),x=V(0,0,0,19,1,3),w=V(15,-14,0)))],True);DT=1.5
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
