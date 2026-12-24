"""R1986 시간수문장 10 동작: 종을 늘어뜨리고 묵직하게 흔들리며 떠다니다가, 비늘을 부풀리며 뒤로 젖힌 다음 등불 가슴으로 온몸을 내리받는다."""
from gmo import *
import model as m
fl=lambda k,p,q=0.:dict(aR=V(.01*k*S_(p,q),.025*k*S_(p,q),0),aL=V(.01*k*S_(p,q),.025*k*S_(p,q),0))
H,CLIP=gate(m,{},wind=dict(aR=V(.07,.17,-.05),aL=V(.07,.17,-.05)),hit=dict(aR=V(-.03,.03,-.12),aL=V(-.03,.03,-.12)),post=dict(aR=V(-.02,.04,-.13),aL=V(-.02,.04,-.13)),rest=dict(aR=V(.02,.06,-.05),aL=V(.02,.06,-.05)),T=(3.6,1.5),ov=(1.,.94,.97),lean=(24,4),twist=(8,6),dive=.06,lunge=.50,cpw=6,cph=(62,8),wave=10.,idle=lambda p:fl(1.,p),walk=lambda p:fl(1.4,p,.2),die=dict(aR=V(.04,.03,-.03),aL=V(.04,.03,-.03)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
