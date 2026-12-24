"""R1987 시간수문장 17 동작: 가지 손을 늘어뜨리고 떠 있다가, 두 팔을 뒤로 젖혀 든 다음 온몸을 앞으로 눕혀 날며 가시 손톱을 내뻗어 할퀸다."""
from gmo import *
import model as m
def mk(hit):return gate(m,dict(cp=V(8,8,0)),wind=dict(aR=V(.10,.30,-.22,.3,.2),aL=V(.10,.30,-.22,.3,.2)),hit=hit,T=(3.4,1.45),ov=(1.,.98,1.),lean=(34,4),twist=(6,4),dive=.02,lunge=.40,cpw=12,cph=(66,14),wave=16.,idle=lambda p:dict(aR=V(.012*S_(p,.1),.014*S_(p),.0),aL=V(.012*S_(p,.35),.014*S_(p,.25),.0)),walk=lambda p:dict(aR=V(.01,.02*S_(p,.1),.03*S_(p)),aL=V(.01,.02*S_(p,.6),.03*S_(p,.5))),die=dict(aR=V(.06,.16,.06),aL=V(.06,.14,.02)))
H,CLIP=mk({});d=dict(hipR=V(34,4,-2),spi=V(10.2,1.4,0),che=V(11.9,1.8,0));H,CLIP=mk({'a'+k:H.toward(k,d,(-.05,.16 if k=='R' else .02,1),.96,(.3,.2)) for k in 'RL'})
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
