"""R1986 시간수문장 08 동작: 두 팔을 자락 속에 감추고 떠다니다가, 몸을 뒤로 접은 다음 자락을 헤치고 뼈 손을 길게 내질러 할퀸다."""
from gmo import *
import model as m
fl=lambda k,p,q=0.:dict(aR=V(.01*k*S_(p,q),.02*k*S_(p,q),-.01*k*S_(p,q+.2)),aL=V(.01*k*S_(p,q),.02*k*S_(p,q),-.01*k*S_(p,q+.2)))
H,CLIP=gate(m,dict(hip=V(0,.055,0)),wind=dict(aR=V(.06,.30,-.12,.8,.1),aL=V(.05,.16,-.06,.5)),hit=dict(aR=V(-.12,1.15,.30,.4,.1),aL=V(.08,.06,-.26,.4)),post=dict(aR=V(-.13,1.10,.26,.4,.1),aL=V(.08,.05,-.28,.4)),rest=dict(aR=V(-.03,.10,.20,.3),aL=V(.03,.02,-.10,.2)),T=(3.4,1.4),ov=(1.,.95,.98),lean=(36,18),twist=(20,18),dive=.08,lunge=.34,cpw=16,cph=(74,24),wave=14.,idle=lambda p:fl(1.,p),walk=lambda p:fl(1.5,p,.2),die=dict(aR=V(.04,.02,.10),aL=V(.04,.02,.0)))
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
