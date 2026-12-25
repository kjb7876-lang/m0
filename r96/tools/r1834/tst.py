from paths34 import OUT9,ART9,HERE9
import sys,time;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import numpy as np,root,boss_mo as MO
C,VW=root.rigging(None);t=time.time()
K=MO.KinO(C);H=MO.Hum(K,MO.SAG)
def tip(v,c):
    _,_,W,P=K.solve(v,c);_,Q=K.plate(v,W,P);r=W['wpn']@(K.R.T['wpn']-K.R.J['wpn']);r=r/np.linalg.norm(r);return Q['wpn']+r*MO.LW,Q['wpn']-r*MO.GB,Q
for v in 'SFB':
    for n in('idle','walk'):
        f=(MO.idle if n=='idle' else MO.walk9)(H,v);c=f(.3,0);t1,b1,Q=tip(v,c);print(n+v,'tip',t1.round(2),'butt',b1.round(2),'W4',np.round(c['W4'],2))
    for n,g in MO.GEN.items():
        d,s,fn,m=g(H,v);o=[]
        for t0 in(.0,.15,.3,.6,.74,.80,.825,.86,.93,1.1,1.4,1.7):
            i=max(k for k,x in enumerate(s) if t0>=x[0]-1e-6);c=fn(t0,i);a,b,Q=tip(s[i][1],c);o.append((t0,s[i][1],a.round(2).tolist(),b.round(2).tolist()))
        print(n+v,d);[print('   ',*q) for q in o]
print(time.time()-t)
