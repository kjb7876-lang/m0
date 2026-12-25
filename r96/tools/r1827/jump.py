"""그림 바뀌는 자리의 앞뒤에서 두건·손·두루마리·엉덩이 자리가 얼마나 튀는지. jump.py [동작 …]"""
from paths27 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
import fin,boss_mo as MO,numpy as np
C,K=fin.load_();R=C.R
def pts(v,c):
    Lq,Lp,W,P=K.solve(v,{k:np.atleast_1d(np.asarray(x,float)) for k,x in c.items()});e=lambda n,q=1.:(P[n]+W[n]@((R.T[n]-R.J[n])*q))[:2]
    return dict(top=e('head'),neck=P['head'][:2],hip=P['hips'][:2],cuff=P['foreN'][:2],hand=P['handN'][:2],tip=e('f3b'),elbF=P['foreF'][:2],hF=P['wpn'][:2],wtip=e('wpn'),pp=e('pp5'))
MO.KREF[0]=K if "raw" not in sys.argv else None
def main():
    for q in [x for x in sys.argv[1:] if x!="raw"]:
        n,v=q[:-1],q[-1];dur,segs,fn,m=getattr(MO,n)(v)
        for i in range(1,len(segs)):
            t=segs[i][0];a=pts(segs[i-1][1],MO.rig(fn(t-1e-4,i-1),segs[i-1][1]));b=pts(segs[i][1],MO.rig(fn(t+1e-4,i),segs[i][1]));print(q,t,segs[i-1][1],'→',segs[i][1],' '.join(f'{k}:{a[k][0]:.2f},{a[k][1]:.2f}→{b[k][0]:.2f},{b[k][1]:.2f}({np.hypot(*(a[k]-b[k])):.2f})' for k in('top','neck','hip','hand','hF','wtip')))
if __name__=='__main__':main()
