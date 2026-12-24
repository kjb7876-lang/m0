"""R1986 시간수문장 07 동작: 망토 날개를 느리게 저으며 떠다니다가, 날개를 활짝 펴 뒤로 젖힌 다음 부리와 가슴 시계를 앞세워 온몸으로 내리꽂는다."""
from gmo import *
import model as m
fl=lambda k,p,q=0.:dict(aR=V(.02*k*S_(p,q),.05*k*S_(p,q),-.03*k*S_(p,q+.2)),aL=V(.02*k*S_(p,q),.05*k*S_(p,q),-.03*k*S_(p,q+.2)))
H,CLIP=gate(m,dict(hip=V(0,.045,0)),wind=dict(aR=V(.10,.30,-.20),aL=V(.10,.30,-.20)),hit=dict(aR=V(-.06,.05,-.34),aL=V(-.06,.05,-.34)),post=dict(aR=V(-.05,.07,-.36),aL=V(-.05,.07,-.36)),rest=dict(aR=V(.03,.10,-.12),aL=V(.03,.10,-.12)),T=(3.3,1.35),ov=(1.,.94,.97),lean=(40,6),twist=(8,6),dive=.10,lunge=.42,cpw=8,cph=(74,10),wave=14.,idle=lambda p:fl(1.,p),walk=lambda p:fl(1.5,p,.2),die=dict(aR=V(.06,.04,-.05),aL=V(.06,.04,-.05)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
