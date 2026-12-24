"""R1986 시간수문장 12 동작: 송곳창을 비스듬히 내리고 떠다니다가, 팔꿈치를 한껏 뒤로 당긴 다음 창을 곧게 앞으로 내찌른다."""
from gmo import *
import model as m
H,CLIP=gate(m,dict(aR=V(0,0,0,.2,.1),aL=V(0,0,0,.2,-.1),sp=V(0,0,0,.3,0)),wind=dict(aR=V(.04,.10,-.40,.6,.1),aL=V(-.06,.16,.18,.2),sp=V(-20,0,0,0,0)),hit=dict(aR=V(-.16,.38,.46,.3,.1),aL=V(.05,.04,-.14,.3),sp=V(-18,0,0,0,.0)),post=dict(aR=V(-.16,.32,.46,.3,.1),aL=V(.05,.03,-.16,.3),sp=V(-15,0,0,0,.0)),rest=dict(aR=V(-.05,.12,.18,.2),aL=V(.02,.02,-.05,.2),sp=V(-8,0,0,0,0)),T=(3.4,1.4),lean=(20,18),twist=(20,20),dive=.03,lunge=.34,cpw=18,cph=(62,34),wave=13.,idle=lambda p:dict(sp=V(3*S_(p,.2),0,0,0,0)),walk=lambda p:dict(sp=V(-6+4*S_(p,.3),0,0,0,0),aR=V(0,.012*S_(p,.4),.02*S_(p,.4))),die=dict(aR=V(.06,.06,.0),sp=V(-20,0,0,0,0)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
