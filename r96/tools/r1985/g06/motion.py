"""R1985 시간수문장 06 동작: 왼손의 삼지창을 비스듬히 들고 떠다니다가, 뒤로 당겨 겨눈 뒤 창을 앞으로 길게 찌른다. 오른손 손톱은 뒤로 벌린다."""
from gmo import *
import model as m
b=V(34,-30,0,.3,0);q=lambda *v:V(*v)-b*V(1,1,1,0,0)
H,CLIP=gate(m,dict(aL=V(0,0,0,.2,0),aR=V(0,0,0,.2,-.2),sp=b),wind=dict(aL=V(.04,.12,-.34,.6,.1),aR=V(-.04,.12,.26,.2),sp=q(76,0,0,0,-.05)),hit=dict(aL=V(-.14,.46,.48,.3,.1),aR=V(.04,.08,-.10,.4),sp=q(88,0,-10,0,.12)),post=dict(aL=V(-.15,.42,.52,.3,.1),aR=V(.04,.06,-.12,.4),sp=q(91,0,-10,0,.14)),rest=dict(aL=V(-.04,.14,.18,.2),aR=V(.02,.03,-.04,.2),sp=q(62,-16,0,0,.05)),
 idle=lambda p:dict(sp=V(3*S_(p,.2),2*S_(p,.1),0,0,0)),walk=lambda p:dict(sp=V(10+3*S_(p,.3),6,0,0,0),aR=V(0,.01*S_(p,.5),.03*S_(p,.4))),T=(3.3,1.4),lean=(26,-14),twist=(-24,-16),die=dict(sp=V(50,20,-20,0,0)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
