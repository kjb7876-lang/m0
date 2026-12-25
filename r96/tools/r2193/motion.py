"""R2193 합일 주파수 결정 동작: 추를 밑에 두고 떠서 주파수처럼 떨다가, 뒤로 젖혀 힘을 모으고 부리를 앞으로 눕혀 꿰뚫는다."""
from flo import *
import model as m
def xf(s,c,P,W,fk,q):
    x=c['x'];o=max(0,x[0]-30)   # 30 도를 넘게 숙이면 뿔 끝은 말리지 않고 앞으로 펴진다(2D 의 납작한 찌르기)
    fk('h1',E(x[0]*.5+o*.75,0,x[2]*.5));fk('h2',E(x[0]-o*2.7,0,x[2]));fk('bk',E(x[1],0,x[3]))
H=Flo(m.R,tail=('k0','k1'),tk=((.55,2.4,.36,40),(.35,1.9,.32,40)),base=dict(hip=V(0,.03,0),hipR=V(0,12,0)),xf=xf)
hum=lambda p,k=1.:dict(x=V(2.2*k*S_(p,.2)+.7*k*S_(9*p),-1.6*k*S_(p,.4)+.6*k*S_(9*p,.3),1.5*k*S_(p,.3),1.*k*S_(p,.1)))
idle,IT=H.fidle(3.0,.040,1.,8.,add=lambda p:hum(p));walk,WT=H.fwalk(1.25,.045,9.,14.,add=lambda p:hum(p,1.4))
A=H.keyed([(.12,dict(hip=V(0,.03,-.05),hipR=V(-8,-4,0),x=V(-6,3,0))),
 (.33,dict(hip=V(0,.10,-.20),hipR=V(-27,-10,4),x=V(-14,9,0),cp=V(10,8,0))),
 (.40,dict(hip=V(0,.11,-.22),hipR=V(-30,-11,4),x=V(-16,10,0),cp=V(12,10,0))),
 (.50,dict(hip=V(0,.0,.38),hipR=V(1,-10,-2),x=V(60,-4,0),cp=V(26,20,0))),
 (.60,dict(hip=V(0,-.01,.40),hipR=V(3,-10,-2),x=V(62,-5,0),cp=V(32,26,0))),
 (.78,dict(hip=V(0,.02,.16),hipR=V(8,2,0),x=V(2,-2,0),cp=V(8,8,0))),(1.,{})])
hit,HT=H.hit(add={.06:dict(x=V(-10,7,6,4)),.15:dict(x=V(7,-5,-4,-3)),.29:dict(x=V(-2,1,1,0))})
h=m.R.J['hips'][1]+.03
die=H.keyed([(.10,dict(hip=V(.01,.05,-.08),hipR=V(-16,4,6),x=V(-10,8,5,4))),
 (.30,dict(hip=V(.02,.00,-.05),hipR=V(6,2,-10),x=V(6,-4,0,0))),
 (.56,dict(hip=V(.06,-(h-.60),.0),hipR=V(12,8,-34),x=V(4,-3,-4,-3))),
 (.80,dict(hip=V(.10,-(h-.38),.03),hipR=V(8,12,-78),x=V(-4,4,6,5))),
 (.90,dict(hip=V(.11,-(h-.40),.03),hipR=V(8,12,-72),x=V(3,-2,-4,-3))),
 (1.04,dict(hip=V(.12,-(h-.34),.03),hipR=V(7,13,-86),x=V(-1,1,2,1))),
 (1.14,dict(hip=V(.12,-(h-.35),.03),hipR=V(7,13,-83),x=V(1,0,-1,0))),(1.5,dict(hip=V(.12,-(h-.34),.03),hipR=V(7,13,-86),x=V(0,0,0,0)))],True);DT=1.5
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
