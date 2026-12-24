"""R2001 이름 없던 공포 동작: 천 자락이 앞에서 뒤로 물결치고, 칠 때는 입을 다물고 움츠렸다가 활짝 벌리며 갈고리 혀를 내지른다."""
import math,moves
from free import *
import model as m
FD=m.FD;F=Free(m.R,"body")
S,C=moves.S,moves.C;add=moves.add;FK=list(FD)
# 물결: 앞에서 뒤로 흘러가는 해진 자락
def flut(p,a,lean=0.):
    o={}
    for i,(k,d) in enumerate(FD.items()):
        ph=.35*(1-d[2])+.13*i;w=a*S(p,ph);o[k]=dict(e=(w*(1 if d[1]>=0 else -1)*(.4+abs(d[1]))+lean*(-1 if d[1]>0 else 1)*abs(d[1]),-w*.8*np.sign(d[0])*abs(d[0])+lean*np.sign(d[0])*abs(d[0]),w*.3))
    return o
HID=dict(tg=dict(s=(.3,.3,.06)),tg3=dict(e=(0,0,0)))
def idle(t):
    p=t/2.4;return add(HID,flut(p,7),dict(body=dict(t=(.012*S(p,.2),.035*S(p),0),e=(2.5*S(p,.25),2*S(p,.5),1.5*S(p,.1)),s=(1+.012*S(p,.1),1-.012*S(p,.1),1)),jawU=(-3+3*S(p,.15),0,0),jawL=(3-3*S(p,.15),0,0)))
def walk(t):
    p=t/.9;return add(HID,flut(p,12,14),dict(body=dict(t=(.02*S(p,.1),.05*S(p),.03*S(2*p,.2)),e=(9+4*S(p,.3),3*S(p,.1),4*S(p,.15)),s=(1-.02*S(p),1+.02*S(p),1.03+.02*S(p,.2))),jawU=(-6+7*S(p,.1),0,0),jawL=(5-6*S(p,.1),0,0)))
K=[(0,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=dict(e=(-3,0,0)),jawL=dict(e=(3,0,0)),tg=dict(s=(.3,.3,.06),e=(0,0,0)),tg2=(0,0,0),tg3=(0,0,0))),
   (.16,dict(body=dict(t=(0,.02,-.10),e=(-6,0,0),s=(1.02,.97,1.0)),jawU=(11,0,0),jawL=(-11,0,0))),
   (.36,dict(body=dict(t=(0,.10,-.34),e=(-16,0,0),s=(1.06,1.0,.80)),jawU=(21,0,0),jawL=(-21,0,0),tg=dict(s=(.3,.3,.06),e=(-6,0,0)))),
   (.41,dict(body=dict(t=(0,.11,-.36),e=(-18,0,0),s=(1.08,1.01,.77)),tg=dict(s=(.4,.4,.10)))),
   (.50,dict(body=dict(t=(0,.03,.12),e=(10,0,0),s=(1.12,1.04,1.10)),jawU=(-32,0,0),jawL=(29,0,0),tg=dict(s=(1.25,1.25,1.0),e=(4,0,0)),tg2=(-3,0,0),tg3=(-14,0,0))),
   (.60,dict(body=dict(t=(0,.02,.15),e=(12,0,0),s=(1.14,1.04,1.12)),jawU=(-33,0,0),jawL=(30,0,0),tg=dict(s=(1.25,1.25,.95),e=(8,0,0)),tg2=(10,0,0),tg3=(30,0,0))),
   (.72,dict(tg=dict(s=(.9,.9,.6),e=(4,0,0)),jawU=(-22,0,0),jawL=(20,0,0))),
   (.82,dict(body=dict(t=(0,.02,.06),e=(0,0,0),s=(1.02,.98,1.0)),jawU=(-4,0,0),jawL=(4,0,0),tg=dict(s=(.3,.3,.06),e=(0,0,0)),tg2=(0,0,0),tg3=(0,0,0))),
   (1.,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=(-3,0,0),jawL=(3,0,0)))]
fa=moves.keyed(K);ln=moves.keyed([(0,dict(q=(0,0,0))),(.38,dict(q=(-16,0,0))),(.5,dict(q=(34,0,0))),(.64,dict(q=(30,0,0))),(.85,dict(q=(-10,0,0))),(1,dict(q=(0,0,0)))])
def atk(t):l=float(ln(t)['q']['e'][0]);e=math.sin(math.pi*min(1,t/1.));return add(fa(t),flut(t/.5,6*e,l))
H=moves.keyed([(0,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=(-3,0,0),jawL=(3,0,0),q=(0,0,0))),(.07,dict(body=dict(t=(.02,.03,-.17),e=(-17,6,6),s=(1.08,.92,.9)),jawU=(-22,0,0),jawL=(16,0,0),q=(38,0,0))),(.18,dict(body=dict(t=(.01,-.04,-.13),e=(-6,3,4),s=(.95,1.06,1.03)),jawU=(4,0,0),jawL=(-4,0,0),q=(-18,0,0))),(.30,dict(body=dict(t=(0,.01,-.03),e=(3,0,-1)),q=(8,0,0))),(.42,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=(-3,0,0),jawL=(3,0,0),q=(0,0,0)))])
def hit(t):h=H(t);l=float(h.pop('q')['e'][0]);return add(HID,h,flut(t/.42,0,l))
DD=moves.keyed([(0,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=(-3,0,0),jawL=(3,0,0),q=(0,0,0),r=(0,0,0))),(.12,dict(body=dict(t=(0,.12,-.14),e=(-20,4,5),s=(1.1,1.05,.9)),jawU=(-24,0,0),jawL=(18,0,0),q=(26,0,0))),(.34,dict(body=dict(t=(.02,.10,-.12),e=(-12,-3,-6),s=(.9,1.05,.95)),jawU=(-16,0,0),jawL=(14,0,0),q=(-10,0,0))),
   (.62,dict(body=dict(t=(.02,-.46,-.02),e=(6,-3,5),s=(1.08,.80,1.08)),jawU=(-14,0,0),jawL=(6,0,0),q=(30,0,0),r=(0,0,0))),(.74,dict(body=dict(t=(.02,-.58,0),e=(5,-3,7),s=(1.2,.46,1.2)),jawU=(-8,0,0),jawL=(3,0,0),q=(20,0,0),r=(10,0,0))),(.90,dict(body=dict(t=(.02,-.56,0),e=(4,-3,6),s=(1.17,.52,1.17)),q=(10,0,0),r=(16,0,0))),(1.2,dict(body=dict(t=(.02,-.60,0),e=(3,-3,6),s=(1.22,.44,1.22)),jawU=(4,0,0),jawL=(0,0,0),q=(4,0,0),r=(26,0,0))),(1.5,dict(body=dict(t=(.02,-.62,0),e=(3,-3,6),s=(1.24,.41,1.24)),jawU=(5,0,0),q=(2,0,0),r=(28,0,0)))])
def death(t):h=DD(t);l=float(h.pop('q')['e'][0]);r=float(h.pop('r')['e'][0]);f=flut(t/.6,8*max(0,1-t/.9),l);return add(HID,h,f)

CLIP=[('Idle',idle,2.4,True),('Walk',walk,.9,True),('Attack',atk,1.,False),('Hit',hit,.42,False),('Death',death,1.5,False)];LOG,LIFT=F.LOG,F.LIFT
def author(R,v=True):return F.author(CLIP,v)
