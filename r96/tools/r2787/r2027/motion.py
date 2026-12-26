"""R2027 걸어다니는 소형 로봇 동작: 등의 열쇠가 돌며 까딱까딱 걷다가, 몸을 뒤로 젖혀 용수철을 눌러 감은 뒤 껍데기를 앞으로 숙이며 용수철을 쏘아 찌르고 되감는다."""
from hum import *
import model as m
R=m.R;K=['k0','k1','k2','k3'];J=R.J;END=m.KP[-1]
def xf(s,c,P,W,fk,q):
    """x = (받침에서 떨어진 정도 0~1, 뻗은 길이 m, 숙인 각(도, 0=아래·90=앞), 열쇠 각, 흔들림, 0)"""
    x=c['x'];fk('key',E(0,0,x[3]));A=P['chest']+W['chest']@(J['k0']-J['chest']);B=P['hips']+W['hips']@(END-J['hips']);d0=B-A;L0=np.linalg.norm(d0);a=math.radians(x[2]);d1=V(math.sin(math.radians(x[4]))*.4,-math.cos(a),math.sin(a));u=float(np.clip(x[0],0,1));d=nz(nz(d0)*(1-u)+nz(d1)*u);L=L0*(1-u)+x[1]*u;r0=nz(END-J['k0']);LR=np.linalg.norm(END-J['k0'])
    v=np.cross(r0,d);c_=float(r0@d);K_=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);D=np.eye(3)+K_+K_@K_/(1+c_+1e-6)
    for i,n in enumerate(K):
        w=(J[n]-J['k0'])@r0;off=(J[n]-J['k0'])-r0*w;P[n]=A+d*(w/LR*L)+D@off;W[n]=D
H=Hum(R,base=dict(lR=(0,0,-.10,14),lL=(0,0,.08,0),hip=(0,-.018,0),che=(2,0,0)),reach=(0,0),xf=xf)
x=lambda u=0,L=.5,a=0,k=0,w=0:V(u,L,a,k,w,0)
def scale(f,k=.55):return f
idle=H.idle(2.8,br=.8,sway=1.3,add=lambda p:dict(x=x(k=360*p),che=(1.2*S_(2*p,.3),0,2.2*S_(p,.1)),hip=(0,.002*S_(2*p),0)))
walk=H.walk(.84,am=.105,lift=.060,duty=.58,drop=.012,bob=.013,lean=3,twist=7,roll=5,add=lambda p:dict(x=x(k=360*p),che=(2.2*S_(2*p,.35),0,-3.5*S_(p,.02))))
# 공격: 뒤로 젖혀 용수철을 누르고(.36) → 숙이며 쏘고(.50) → 떨다 되감음
at=H.keyed([(.16,dict(hip=(0,-.030,-.04),hipR=(-4,0,0),che=(-8,0,0),x=x(0,.5,40,-120))),
 (.36,dict(hip=(0,-.070,-.09),hipR=(-6,3,0),che=(-16,0,0),x=x(.0,.42,55,-260),lR=(0,0,-.02,6))),
 (.43,dict(hip=(0,-.050,.0),hipR=(10,0,0),che=(-4,0,0),x=x(.55,.46,66,-150),lL=(0,.05,.16,-6))),
 (.50,dict(hip=(0,-.075,.06),hipR=(30,0,0),che=(6,0,0),hed=(0,0,0),x=x(1,.74,78,180),lL=(0,0,.27,0),lR=(0,0,-.10,30))),
 (.56,dict(hip=(0,-.078,.07),hipR=(32,0,0),che=(7,0,0),x=x(1,.70,74,230,10),lL=(0,0,.27,0),lR=(0,0,-.10,30))),
 (.63,dict(hip=(0,-.070,.06),hipR=(28,0,0),che=(5,0,0),x=x(1,.64,68,290,-8),lL=(0,0,.27,0),lR=(0,0,-.10,28))),
 (.78,dict(hip=(0,-.040,.05),hipR=(10,0,0),che=(2,0,0),x=x(.35,.55,40,420),lL=(0,.0,.20,0),lR=(0,.035,.04,14))),
 (.90,dict(hip=(0,-.012,.02),hipR=(0,0,0),che=(-3,0,0),x=x(0,.5,10,520),lL=(0,.030,.06,0),lR=(0,0,0,0))),
 (1.0,dict(x=x(0,.5,0,540)))])
def atk(t):
    c=at(t);c['x'][3]=float(np.interp(t,[0,.16,.36,.50,1.],[0,-60,-180,60,360]));return c
hit=H.hit(.44,k=.55,add={.06:dict(x=x(0,.5,0,-50),lR=(0,0,-.01,4)),.15:dict(x=x(0,.5,0,-20)),.29:dict(x=x(0,.5,0,0))})
dd=lambda a,k:dict(x=x(a,.62,62,k))
die=H.die_front(1.5,yaw=10,add={.12:dict(x=x(0,.5,0,-60)),.36:dict(x=x(0,.5,0,40)),.58:dict(x=x(.1,.5,20,80)),.70:dict(x=x(.2,.5,40,90)),.90:dict(dd(.7,110),che=(0,22,0)),1.0:dict(dd(1,135),che=(-3,46,0)),1.10:dict(dd(1,120),che=(-3,40,0)),1.24:dict(dd(1,125),che=(-3,44,0))})
CLIP=[('Idle',*idle,True),('Walk',*walk,True),('Attack',atk,1.,False),('Hit',*hit,False),('Death',*die,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
