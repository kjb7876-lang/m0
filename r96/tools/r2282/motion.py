"""R2282 막익 급습체 동작: 네 날개를 가위처럼 여닫으며 떠 있고, 뒤로 물러나 날개를 치켜들었다가 접으며 내리꽂아 부리와 촉수로 찌른다."""
from mech import *
from model import R
C=Beast(R,{},{},{});IT,WT=3.2,.72*2;up=lambda s,k,a,b,c,y=0.,x=0.:{'u0'+s:(x,y*k,-k*a),'u1'+s:(0,0,-k*b),'u2'+s:(0,0,-k*c)};dn=lambda s,k,a,b,c,y=0.,x=0.:{'d0'+s:(x,y*k,k*a),'d1'+s:(0,0,k*b),'d2'+s:(0,0,k*c)}
def wings(a,b,c,d=None,e=None,f=None,y=0.,x=0.):
    """a·b·c = 위 날개 마디가 바깥으로 눕는 각, d·e·f = 아래 날개가 올라오는 각. 앞에서도 막이 보이게 뒤 가장자리를 바깥으로 18도 벌려 둔다"""
    y=y-18.;d,e,f=(a if d is None else d),(b if e is None else e),(c if f is None else f);o={}
    for s,k in (('R',-1),('L',1)):o.update(up(s,k,a,b,c,y,x));o.update(dn(s,k,d,e,f,y,-x))
    return o
def ten(a,b,z=0.):return {q+'%d'%n+s:((a if q=='a' else b)*(1+.12*n),0,k*z) for s,k in (('R',-1),('L',1)) for n in range(3) for q in 'ab'}
def tsw(p,A):return {q+'%d'%n+s:(A*(1. if q=='a' else 1.5)*S_(p,.12*n+(.2 if q=='b' else 0)+(.07 if s=='L' else 0)),0,0) for s in 'RL' for n in range(3) for q in 'ab'}
def beat(p,A,m):return wings(m+A*S_(p),A*.55*S_(p,.14),A*.6*S_(p,.26),m*.7+A*.7*S_(p,.05),A*.4*S_(p,.19),A*.45*S_(p,.31))
def idle(t):
    p=2*t/IT;return C.add(dict(hips=(1.5*S_(p,.2),0,1.6*S_(p*1,.4),0,.035*S_(p,.62),0),head=(2.5*S_(p,.35),4*S_(p,.1),0),tail=(4*S_(p,.45),0,0)),beat(p,13,12),tsw(p,7))
def walk(t):
    p=2*t/WT;return C.add(dict(hips=(8+3*S_(p,.2),0,3*S_(p,.1),0,.02+.055*S_(p,.60),0),head=(-5+3*S_(p,.4),0,0),tail=(-6+6*S_(p,.5),0,0)),beat(p,26,24),tsw(p,10),ten(16,10))
atk=C.keyed([(.16,dict(hips=(-8,0,0,0,.06,-.14),head=(6,0,0),tail=(8,0,0),**wings(8,4,4,10,4,4),**ten(6,6))),
 (.33,dict(hips=(-20,0,0,0,.16,-.34),head=(16,0,0),tail=(16,0,0),**wings(-14,-10,-8,14,6,4),**ten(30,24))),(.40,dict(hips=(-23,0,0,0,.18,-.40),head=(19,0,0),tail=(20,0,0),**wings(-20,-14,-12,18,8,6),**ten(36,30))),
 (.455,dict(hips=(12,0,0,0,.06,-.04),head=(-4,0,0),tail=(-10,0,0),**wings(34,20,14,26,10,8,24),**ten(-18,-20))),
 (.50,dict(hips=(20,0,0,0,-.03,.28),head=(-10,0,0),tail=(-16,0,0),**wings(56,26,20,40,14,10,34),**ten(-44,-34,6))),
 (.57,dict(hips=(18,0,0,0,-.05,.32),head=(-6,0,0),tail=(-8,0,0),**wings(50,10,-4,36,4,-4,28),**ten(-30,6,-4))),
 (.72,dict(hips=(2,0,0,0,.02,.12),head=(2,0,0),tail=(6,0,0),**wings(6,-6,-10,8,-4,-6,6),**ten(-6,8))),(.87,dict(hips=(-3,0,0,0,.02,.02),**wings(16,8,8,10,5,5),**ten(3,2))),(1.,{})])
hit=C.keyed([(.06,dict(hips=(-22,10,14,.03,.05,-.16),head=(-20,-12,8),tail=(20,0,0),**wings(-22,-18,-16,24,12,8),**ten(-26,-30))),(.15,dict(hips=(10,-4,-8,.02,-.07,-.10),head=(12,4,-4),tail=(-12,0,0),**wings(30,18,14,20,10,8),**ten(18,20))),(.29,dict(hips=(-2,0,2,0,.02,-.03),**wings(2,-4,-6,2,-2,-3),**ten(-4,-4))),(.44,{})])
D1=wings(46,14,12,-6,0,0,4)
die=C.keyed([(.12,dict(hips=(-24,6,10,.02,.08,-.10),head=(-20,0,6),tail=(22,0,0),**wings(-26,-18,-16,24,10,8),**ten(-30,-30))),(.32,dict(hips=(16,4,18,0,-.10,-.02),head=(10,0,-6),tail=(-10,0,0),**wings(10,-10,-16,30,14,10),**ten(20,26))),
 (.56,dict(hips=(20,6,20,-.02,-.70,.06),head=(-6,0,-6),tail=(-6,0,0),**wings(34,-6,-14,60,8,2,20),**ten(44,40))),(.70,dict(hips=(3,7,10,-.03,-.86,.08),head=(6,0,-8),tail=(3,0,0),**wings(72,22,12,66,2,-4,34),**ten(62,50))),
 (.84,dict(hips=(6,7,12,-.03,-.82,.08),head=(-2,0,-8),tail=(0,0,0),**wings(64,14,4,64,0,-6,34),**ten(58,46))),(1.0,dict(hips=(3,7,10,-.03,-.865,.08),head=(5,0,-8),tail=(3,0,0),**wings(74,24,14,66,2,-4,34),**ten(62,50))),(1.5,dict(hips=(3,7,10,-.03,-.865,.08),head=(5,0,-8),tail=(3,0,0),**wings(74,24,14,66,2,-4,34),**ten(62,50)))],True)
C.CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',die,1.5,False)];LOG,LIFT=C.LOG,C.LIFT
def author(R_,verbose=True):return C.author(verbose)
