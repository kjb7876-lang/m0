"""R1987 시간수문장 16 동작: 턱을 달싹이며 떠 있다가, 몸을 젖혀 턱을 다문 다음 온몸으로 덤비며 네 턱을 한껏 벌려 문다."""
from gmo import *
import model as m
H,CLIP=gate(m,dict(x=V(16,-9,2),cp=V(16,16,0)),wind=dict(x=V(10,-14,0)),hit=dict(x=V(58,6,34)),post=dict(x=V(48,4,28)),rest=dict(x=V(20,-6,6)),T=(3.2,1.35),ov=(1.,.99,1.),lean=(5,2),twist=(12,2),dive=.02,lunge=.46,cpw=8,cph=(20,6),wave=12.,
 idle=lambda p:dict(x=V(3+3*S_(2*p,.1),3+4*S_(2*p,.1),4+4*S_(3*p,.4))),walk=lambda p:dict(x=V(4+4*S_(2*p),5+5*S_(2*p),5*S_(2*p,.5))),die=dict(x=V(10,16,14)))
def xf(s,c,P,W,fk,q):
    u,l,r=c['x'][:3];fk('ju',Rx(-u));fk('jl',Rx(l));fk('bu',Rx(-r));fk('bl',Rx(r))
H.xf=xf
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
