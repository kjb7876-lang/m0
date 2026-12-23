# the lower ponytail lock is a separate shell whose blunt top showed when the S curve straightened: draw its start in to a point inside the upper lock
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
SRC='/tmp/w/rig/seoha-clean.npz'
d=dict(np.load(SRC,allow_pickle=True));assert 'tucked' not in d,'already tucked: run post_seoha.py first'
V,F,o,w=d['V'],d['F'],d['o'],d['w'];nm=[str(x) for x in d['names']];Q=np.load('/tmp/w/h/seoha/tailQ.npy')
ti=np.full(len(nm),-1)
for i in range(10):ti[nm.index('Tail_%d'%i)]=i
hv=(np.where(ti[o]>=0,w,0)).sum(1)>.5;f=F[hv[F].all(1)];key=np.unique(np.round(V,6),axis=0,return_inverse=True)[1].ravel();g=key[f];nk=key.max()+1
e=np.concatenate([g[:,[0,1]],g[:,[1,2]]]);_,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(nk,nk)),directed=False)
lb=l[g[:,0]];u,c=np.unique(lb,return_counts=True);low=u[np.argsort(-c)[1]];v=np.unique(f[lb==low]);p=V[v]
s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];t=np.linspace(0,s[-1],401);C=np.stack([np.interp(t,s,Q[:,k]) for k in range(3)],1)
# distance along the lock itself: measured from its own blunt end, along the centre line
D=np.linalg.norm(p[:,None]-C[None],axis=2);j=D.argmin(1);a=t[j]/s[-1]*10
a0=np.percentile(a,1);ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));k=.10+.90*ss((a-a0)/1.7)
print('lower lock',len(v),'verts, starts at',a0.round(2),'r at start',D.min(1)[a<a0+.4].max().round(3),'moved',(k<.98).sum())
V=V.copy();V[v]=C[j]+(p-C[j])*k[:,None];d['V']=V;d['tucked']=np.array(1);np.savez(SRC,**d)
