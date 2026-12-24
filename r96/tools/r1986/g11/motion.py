"""R1986 시간수문장 11 동작: 소리굽쇠를 늘어뜨리고 떠다니다가, 왼팔의 구슬 방패를 뒤로 감아 모은 다음 초승달 날을 앞세워 길게 밀어 친다."""
from gmo import *
import model as m
H,CLIP=gate(m,dict(hip=V(0,.055,0),aR=V(0,0,0,.2,.1),aL=V(0,0,0,.2,-.1),sp=V(0,0,0,.3,0)),wind=dict(aL=V(.10,.18,-.36,.6,-.1),aR=V(-.02,.08,.10,.2),sp=V(-14,0,30,0,0)),hit=dict(aL=V(-.16,.66,.44,.3,-.1),aR=V(.04,.08,-.20,.4),sp=V(14,0,-62,0,0)),post=dict(aL=V(-.17,.60,.44,.3,-.1),aR=V(.04,.06,-.22,.4),sp=V(20,0,-62,0,0)),rest=dict(aL=V(-.06,.12,.18,.2),aR=V(.02,.05,-.08,.2),sp=V(6,0,-20,0,0)),T=(3.4,1.4),ov=(1.,.95,.98),lean=(24,-16),twist=(-12,-14),dive=.03,lunge=.32,cpw=-14,cph=(60,-28),wave=13.,idle=lambda p:dict(sp=V(3*S_(p,.2),0,2*S_(p,.1),0,0),aR=V(0,.012*S_(p,.3),0)),walk=lambda p:dict(sp=V(4*S_(p,.3),0,0,0,0),aR=V(0,.012*S_(p,.4),.02*S_(p,.4))),die=dict(aL=V(.06,-.06,-.05),sp=V(60,-20,0,0,0)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
