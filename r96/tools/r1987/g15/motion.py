"""R1987 시간수문장 15 동작: 뿔나팔을 세우고 잎 자락을 일렁이다가, 나팔을 뒤로 당겨 든 다음 앞으로 눕혀 길게 내지른다."""
from gmo import *
import model as m
H,CLIP=gate(m,{},wind=dict(aR=V(.10,.18,-.16),aL=V(.04,.10,-.04),sp=V(-22,0,-10,0,0)),hit=dict(aR=V(-.06,.34,.34),aL=V(.02,.06,-.14),sp=V(74,0,70,0,0)),post=dict(aR=V(-.05,.32,.32),aL=V(.02,.06,-.15),sp=V(82,0,74,0,0)),rest=dict(aR=V(-.02,.12,.12),aL=V(.02,.03,-.05),sp=V(26,0,24,0,0)),bob=.042,T=(3.5,1.45),ov=(1.,.97,1.),lean=(26,12),twist=(18,10),dive=.05,lunge=.34,cpw=10,cph=(64,10),wave=13.,idle=lambda p:dict(sp=V(3*S_(p,.2),2*S_(p,.4),0,0,0)),walk=lambda p:dict(sp=V(4*S_(p,.3),3*S_(p,.5),0,0,0)),die=dict(aR=V(.06,.06,.04),aL=V(.04,.05,.0),sp=V(70,0,20,0,0)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
