"""R2281 두족류 생체기계 침공병 동작: 무거운 갑옷 걸음, 두 포를 끌어당겨 겨눴다가 쏘고 되튀는 반동. 촉수는 늘 뒤늦게 흔들린다."""
from mech import *
from model import R,LEG,FT
C=Walker(R,LEG,FT);IT,WT=3.0,1.04
def ten(p,A,off=0.,n0=1):
    o={}
    for s,k in (('R',-1),('L',1)):
        for i,n in enumerate('abcd'):
            f=.17*i+(.31 if s=='L' else 0);o[n+'0'+s]=(off+A*S_(n0*p,f),0,k*A*.7*S_(n0*p,f+.2));o[n+'1'+s]=(off*1.4+A*1.7*S_(n0*p,f+.18),0,k*A*S_(n0*p,f+.4))
    return o
def tk(a,b=None):b=a*1.5 if b is None else b;return {n+q+s:((a if q=='0' else b)*(1 if n!='c' else -.7),0,0) for n in 'abcd' for q in '01' for s in 'RL'}
def ft(r=0.,l=0.,yr=0.,yl=0.,ar=0.,al=0.,x=0.):return dict(kR=(0,ar,0,-x,yr,r),kL=(0,al,0,x,yl,l))
BASE=dict(hips=(0,0,0,0,-.045,0),**ft(-.17,.15,x=.03))
def rel(d):
    d={k:list(v)+[0]*(6-len(v)) for k,v in d.items()}
    for k,b in BASE.items():
        if k in d:d[k]=[x-y for x,y in zip(d[k],list(b)+[0]*(6-len(b)))]
    return d
def keys(K,hold=False):
    e=K[-1][0];f=C.keyed([(t,rel(d)) for t,d in K if t>0 and (hold or t<e)]+([] if hold else [(e,{})]),hold);return lambda t:C.add(f(t),BASE)
def gun(r,l,pr=0.,pl=0.,y=0.):return dict(aR=(r,0,0,0,0,0),aL=(l,0,0,0,0,0),gR=(pr,y,0,0,0,0),gL=(pl,-y,0,0,0,0))
def idle(t):
    p=t/IT;return C.add(dict(hips=(.8*S_(p,.1),0,1.*S_(p,.3),0,.010*S_(p),0),chest=(2.2*S_(p,.16),2.5*S_(p,.05),0),head=(2.*S_(p,.3),5*S_(p,.12),2*S_(p,.25)),**gun(3*S_(p,.25),3*S_(p,.4),8+3*S_(p,.35),-3+3*S_(p,.5))),ten(p,8),BASE)
def walk(t):
    p=t/WT;o=dict(hips=(5,6*S_(p,.0),3.5*S_(p,.18),.022*S_(p,.2),-.055+.026*S_(2*p,.18),0),chest=(4+2.5*S_(2*p,.22),-11*S_(p,.02),-2.5*S_(p,.2)),head=(-4-3*S_(2*p,.3),6*S_(p,.05),2*S_(p,.3)),**gun(12*S_(p,.02),12*S_(p,.52),10+6*S_(p,.1),-2+6*S_(p,.6)))
    for n,ph,x in (('kR',0.,-.02),('kL',.5,.02)):z,y,a=step(p+ph,.33,.13,.60);o[n]=(0,(-14*(z/.33-.55)/.45 if z/.33>.55 and y==0 else max(0.,-z/.33-.45)*30 if y==0 else a),0,x,y+(max(0.,-z/.33-.45)*.07 if y==0 else 0),z)
    return C.add(o,ten(p,13,4))
atk=keys([(.14,dict(hips=(2,0,0,0,-.07,-.03),chest=(3,4,0),head=(-2,-4,0),**gun(-6,-6,4,2),**tk(6))),
 (.32,dict(hips=(-5,8,0,0,-.10,-.10),chest=(-7,10,0),head=(4,-14,0),**gun(26,22,-24,-14),**tk(-16))),(.42,dict(hips=(-6,9,0,0,-.11,-.11),chest=(-8,12,0),head=(5,-16,0),**gun(29,25,-25,-15),**tk(-20))),
 (.465,dict(hips=(3,10,0,0,-.09,.02),chest=(2,8,0),head=(-3,-12,0),**gun(-20,-26,14,24),**tk(6))),
 (.50,dict(hips=(4,12,0,0,-.08,.06),chest=(2,8,0),head=(-6,-14,0),**gun(-34,-44,10,16),**tk(20))),
 (.56,dict(hips=(-6,2,0,0,-.08,-.05),chest=(-12,2,0),head=(-6,0,0),**gun(-6,-12,-14,-10),**tk(-24))),
 (.68,dict(hips=(1,0,0,0,-.07,0),chest=(1,0,0),head=(2,0,0),**gun(-10,-14,6,10),**tk(12))),(.84,dict(hips=(0,0,0,0,-.05,0),**gun(-2,-3,5,0),**tk(-4))),(1.,{})])
hit=keys([(.06,dict(hips=(-6,8,6,.02,-.05,-.08),chest=(-15,14,8),head=(-16,-10,10),**gun(-18,-20,-20,-24),**tk(-28),**ft(-.20,.10,0,.04,x=.03))),(.15,dict(hips=(4,-2,-3,.02,-.08,-.06),chest=(8,-5,-4),head=(12,4,-6),**gun(10,8,10,12),**tk(20),**ft(-.20,.10,x=.03))),(.28,dict(hips=(0,0,1,0,-.05,-.02),chest=(-2,0,0),head=(-3,0,0),**gun(-3,-3,0,0),**tk(-5))),(.44,{})])
# 뒤로 넘어가 등을 대고 눕는다
def up(a):return dict(kR=(0,-78*a,0,-.03-.05*a,.02*a,-.17+.62*a),kL=(0,-78*a,0,.03+.07*a,.05*a,.15+.34*a))
L1=dict(chest=(-4,0,3),head=(16,14,8),**gun(-4,-6,86,82))
die=keys([(.12,dict(hips=(-8,4,2,0,-.05,-.06),chest=(-14,6,3),head=(-16,0,4),**gun(-20,-24,-24,-28),**tk(-26))),(.34,dict(hips=(-26,3,3,0,-.19,-.10),chest=(-10,4,3),head=(12,4,4),**gun(-26,-32,-20,-20),**tk(-14),**up(.25))),
 (.58,dict(hips=(-76,2,3,0,-.47,-.12),**{**L1,'head':(22,8,6)},**tk(24),**up(.85))),(.72,dict(hips=(-88,2,3,0,-.515,-.12),**L1,**tk(-12),**up(1.))),(.84,dict(hips=(-82,2,3,0,-.495,-.12),**L1,**tk(10),**up(1.))),(1.0,dict(hips=(-88,2,3,0,-.515,-.12),**L1,**tk(14,34),**up(1.))),(1.5,dict(hips=(-88,2,3,0,-.515,-.12),**L1,**tk(14,34),**up(1.)))],True)
C.CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',die,1.5,False)];LOG,LIFT=C.LOG,C.LIFT
def author(R_,verbose=True):
    o=C.author(verbose)
    if verbose and C.over:print('다리 모자람',C.over)
    return o
