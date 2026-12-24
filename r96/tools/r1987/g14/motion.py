"""R1987 시간수문장 14 동작: 뿌리 팔을 늘어뜨리고 느릿하게 떠다니다가, 두 팔을 벌려 뒤로 젖힌 다음 왼손 발톱을 앞으로 길게 뻗어 할퀸다."""
from gmo import *
import model as m
sw=lambda k,p,q=0.:dict(aR=V(.02*k*S_(p,q),.02*k*S_(p,q+.2),.03*k*S_(p,q)),aL=V(.02*k*S_(p,q+.5),.02*k*S_(p,q+.6),-.03*k*S_(p,q)))
H,CLIP=gate(m,dict(hip=V(0,.052,0)),wind=dict(aR=V(.06,.16,.10),aL=V(.16,.34,-.30)),hit=dict(aR=V(.04,.14,-.30),aL=V(-.16,.42,.28)),post=dict(aR=V(.03,.12,-.32),aL=V(-.30,.26,.24)),rest=dict(aR=V(.03,.06,-.12),aL=V(-.12,.12,.12)),T=(3.6,1.5),ov=(1.,.98,1.),lean=(22,18),twist=(20,14),dive=.05,lunge=.34,cpw=10,cph=(62,10),wave=12.,idle=lambda p:sw(1.,p),walk=lambda p:sw(1.4,p,.2),die=dict(aR=V(.12,.12,-.26),aL=V(.12,.12,-.26)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
