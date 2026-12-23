# clips for heroes who cast with bare hands. a hero module gives the poses; this file holds what they share.
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/rig','/tmp/w/tex']
from prevh import *
from motion import *
from scipy.interpolate import CubicSpline
V=6.74
class RunLeg:
    """ball of the foot travels exactly with the ground while planted; swing is one smooth curve joined with the same speed"""
    def __init__(s,ctrl,side,T,v,ph,duty=.20,z0=.38,x=.075,yaw=4,swing=None,pit=None,k=1.):
        s.c,s.k,s.T,s.v,s.ph,s.d=ctrl,side,T,v,ph,duty;s.sg=1 if side=='L' else -1;s.x=x*s.sg;s.yaw=yaw*s.sg;s.z0=z0
        b=ctrl.tail('Foot_'+side);a=ctrl.p('Foot_'+side);s.ank=a;s.ball=np.array([b[0],0,b[2]])
        s.pit=CubicSpline([0,.05,.10,.15,duty,.33,.45,.55,.65,.76,.87,.95,1.],pit or [-4,0,2,22,56,78,62,38,18,2,-13,-9,-4],bc_type='periodic')
        A0=s.stance(0);A1=s.stance(duty);dp=1e-3;D0=(s.stance(dp)-A0)/dp;D1=(A1-s.stance(duty-dp))/dp
        sw=swing or [(.33,.0,.40*k,-.66*k),(.45,.0,.55*k,-.44*k),(.55,.0,.555*k,-.12*k),(.65,.0,.50*k,.18*k),(.76,.0,.42*k,.44*k),(.87,.0,.27*k,.52*k)]
        t=[duty]+[q[0] for q in sw]+[1.];P=[A1]+[np.array([s.x+q[1]*s.sg,q[2],q[3]]) for q in sw]+[A0];s.sw=CubicSpline(t,np.array(P),bc_type=((1,D1),(1,D0)))
    def stance(s,u):
        p=np.array([s.x,0,s.z0-s.v*s.T*u]);F=rot((0,1,0),s.yaw)@rot((1,0,0),float(s.pit(u)));return p+F@(s.ank-s.ball)
    def __call__(s,t):
        u=((t/s.T)+s.ph)%1.;st=u<s.d;a=s.stance(u) if st else s.sw(u);return a,float(s.pit(u)),(1. if st else max(0.,1-(u-s.d)/.06)),u
def legs_of(R,L):
    def legs(t,q):
        for k,l in(('L',L),('R',R)):
            a,p,ct,u=l(t);q['a'+k]=a;q['h'+k+'l']=p;q['f'+k]=(0,0,l.yaw);q['t'+k]=-max(0,p)*ct*.9
    return legs
LEAD=dict(pel=.020,pr=.024,sp=.012,g=0.,hd=-.010)
def new(c,T,cyc=False):
    m=Motion(c,T,cyc=cyc,lead={} if cyc else LEAD);m.freehand=dict(L=1,R=1);m.smooth=cyc;return m
def pose(m,t,P,**over):
    """write one whole pose (a dict of channel values) at time t"""
    d={k:np.array(v,float) for k,v in P.items()};d.update({k:np.array(v,float) for k,v in over.items()});m.key(t,**d)
def fin(m,fps=30):
    m.build();m.swivel(fps=fps,pass_=1);return m
def check(m,n=40):
    """numbers that expose bad poses: reach, wrist, twist, legs"""
    w=dict(miss=0,twist=0,dev=0,leg=0,ext=0)
    for t in np.linspace(0,m.T,n,endpoint=not m.cyc):
        i=m.solve(t)[2]
        for k in'LR':w['miss']=max(w['miss'],i['miss'+k]);w['twist']=max(w['twist'],abs(i['twist'+k]));w['dev']=max(w['dev'],i['dev'+k]);w['leg']=max(w['leg'],i['legmiss'+k]);w['ext']=max(w['ext'],i['ext'+k])
    return ' '.join(f'{k} {v:.3f}' if v<2 else f'{k} {v:.0f}' for k,v in w.items())
def strip(hero,m,ts,views,out,**kw):
    hero.sheet([(m.sample(t%m.T if m.cyc else t),y,e) for y,e in views for t in ts],out,cols=len(ts),**kw)
