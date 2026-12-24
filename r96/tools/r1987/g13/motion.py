"""R1987 시간수문장 13 동작: 빈 망토가 숨 쉬듯 부풀며 떠다니다가, 어깨 천을 활짝 펴고 솟은 다음 부리를 앞세워 납작하게 덮쳐든다."""
from gmo import *
import model as m
fl=lambda k,p,q=0.:dict(aR=V(.015*k*S_(p,q),.035*k*S_(p,q),0),aL=V(.015*k*S_(p,q),.035*k*S_(p,q),0))
H,CLIP=gate(m,{},wind=dict(aR=V(.06,.22,-.04),aL=V(.06,.22,-.04)),hit=dict(aR=V(-.03,.05,-.16),aL=V(-.03,.05,-.16)),post=dict(aR=V(-.02,.08,-.18),aL=V(-.02,.08,-.18)),rest=dict(aR=V(.03,.08,-.07),aL=V(.03,.08,-.07)),low=.175,T=(3.4,1.4),ov=(1.,.94,.97),lean=(20,4),twist=(8,6),dive=.05,lunge=.48,cpw=6,cph=(78,8),wave=13.,idle=lambda p:fl(1.,p),walk=lambda p:fl(1.5,p,.2),die=dict(aR=V(.05,.05,-.05),aL=V(.05,.05,-.05),cp=V(0,24,0),x=V(1,0,0)))
def xf(s,c,P,W,fk,q):
    v=q.get('t1',(0,0));u=q.get('t2',(0,0));fk('tb',E(v[0]+u[0]*.4,0,v[1]));P['tb']=P['tb']+W['t0']@V(0,.03,.27)*c['x'][0]
H.xf=xf
LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
