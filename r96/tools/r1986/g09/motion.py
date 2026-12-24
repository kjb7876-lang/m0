"""R1986 시간수문장 09 동작: 커다란 시계 고리를 어깨 뒤에 메고 떠다니다가, 몸을 뒤로 젖혀 고리를 머리 위로 들어 올린 다음 앞으로 크게 돌려 찍는다."""
from gmo import *
import model as m
H,CLIP=gate(m,dict(hip=V(0,.055,0),aL=V(0,0,0,.2,-.1),sp=V(0,0,0,.3,0)),wind=dict(aR=V(.02,.10,-.10,.4,.1),aL=V(-.04,.20,.20,.2),sp=V(-24,0,0,0,0)),hit=dict(aR=V(-.10,.36,.56,.3,.1),aL=V(.05,.06,-.14,.4),sp=V(172,0,50,0,0)),post=dict(aR=V(-.10,.26,.56,.3,.1),aL=V(.05,.05,-.16,.4),sp=V(188,0,50,0,0)),rest=dict(aR=V(-.04,.08,.26,.2),aL=V(.02,.02,-.06,.2),sp=V(84,0,0,0,0)),T=(3.5,1.45),lean=(24,14),twist=(20,16),dive=.05,lunge=.26,cpw=16,cph=(60,30),wave=12.,idle=lambda p:dict(sp=V(3*S_(p,.2),0,2*S_(p,.1),0,0)),walk=lambda p:dict(sp=V(5*S_(p,.3),0,0,0,0),aR=V(0,.012*S_(p,.4),.012*S_(p,.4))),die=dict(aR=V(.02,-.10,.10),sp=V(70,30,0,0,0)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
