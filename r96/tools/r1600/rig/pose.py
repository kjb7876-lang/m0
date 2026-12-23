import numpy as np
from bind import lbs
def rot(ax,deg):
    a=np.radians(deg);ax=np.array(ax,float);ax/=np.linalg.norm(ax);x,y,z=ax;c,s=np.cos(a),np.sin(a);C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def half(R):
    """half of a rotation"""
    c=np.clip((np.trace(R)-1)/2,-1,1);a=np.arccos(c)
    if a<1e-6:return np.eye(3)
    ax=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]]);n=np.linalg.norm(ax)
    if n<1e-9:return np.eye(3)
    return rot(ax/n,np.degrees(a)*.5)
class Rig:
    def __init__(s,path):
        d=np.load(path);s.d=d;s.V,s.F,s.o,s.w=d['V'],d['F'],d['o'],d['w'];s.names=[str(n) for n in d['names']];s.par=d['par'];s.pos=d['pos'];s.R=d['R'];s.ix={n:i for i,n in enumerate(s.names)}
        s.order=np.argsort([s.depth(i) for i in range(len(s.par))],kind='stable')
    def depth(s,i):
        k=0
        while s.par[i]>=0:i=s.par[i];k+=1
        return k
    def fk(s,Q,rootpos=(0,0,0),pelvis=(0,0,0)):
        """Q: name -> local rotation (3x3) applied after the rest rotation. helpers are derived."""
        n=len(s.names);R=np.zeros((n,3,3));P=np.zeros((n,3));Q=dict(Q)
        for k in'LR':
            if 'Forearm_'+k in Q:Q['Elbow_'+k]=half(Q['Forearm_'+k])
            if 'Shin_'+k in Q:Q['Knee_'+k]=half(Q['Shin_'+k])
        for i in s.order:
            p=s.par[i];q=Q.get(s.names[i],np.eye(3))
            if p<0:R[i]=s.R[i]@q;P[i]=np.array(rootpos,float)
            else:
                R[i]=R[p]@s.R[p].T@s.R[i]@q;P[i]=P[p]+R[p]@s.R[p].T@(s.pos[i]-s.pos[p])
                if s.names[i]=='Pelvis':P[i]=P[i]+np.array(pelvis)
        return R,P
    def skin(s,R,P):
        n=len(R);M=np.tile(np.eye(4),(n,1,1));A=R@s.R.transpose(0,2,1);M[:,:3,:3]=A;M[:,:3,3]=P-np.einsum('nij,nj->ni',A,s.pos);return lbs(s.V,s.o,s.w,M)
