"""낫팔이 쓰러졌을 때 두 낫이 바닥에 납작하게 눕는 각을 푼다: python3 lay.py (작업칸 /tmp/m/sc 에 지어 둔 뒤)"""
import sys,os;sys.path[:0]=[os.path.dirname(x) for x in __import__('glob').glob('/tmp/m/wt/r96/tools/*/kit.py')][:1];sys.path.insert(0,'/tmp/m/sc/t');os.chdir('/tmp/m/sc/t')
import numpy as np;from scipy.optimize import minimize
import motion as m;from model import ARM,p
C=m.C;TIP={s:np.array(p(*ARM[s][4])) for s in 'RL'}
def ev(s,a):
    q=dict(m.D0);q.update(m.fold(1.));q.update({k+s:tuple(a[i*3:i*3+3]) for i,k in enumerate('abcd')})
    P,W=C.solve(m.C.add(m.keys([(0.,m.S0),(.5,q),(1.,q)],True)(1.),{}));J=[P[k+s] for k in 'bcd']+[P['d'+s]+W['d'+s]@(TIP[s]-C.J['d'+s])];return np.array(J),W['d'+s]@np.array([1.,0,0])
def cost(a,s,tx,tz):
    J,n=ev(s,a);h=J[:,1];return 30*sum((h-np.array([.20,.13,.10,.05]))**2)+3*(1-n[1]**2)+2.5*((J[3,0]-tx)**2+(J[3,2]-tz)**2)+.00004*sum(np.square(a))
for s,tx,tz in (('R',-1.25,.35),):
    b=None
    for sd in range(5):
        r=minimize(cost,np.random.default_rng(sd).normal(0,25,12)+np.array([0,-50,0]+[0]*9),(s,tx,tz),method='L-BFGS-B',bounds=[(-85,85)]*12,options=dict(maxiter=60));b=r if b is None or r.fun<b.fun else b
    J,n=ev(s,b.x);print(s,round(b.fun,3),[tuple(int(round(v)) for v in b.x[i:i+3]) for i in range(0,12,3)],J.round(2).tolist(),n.round(2))
