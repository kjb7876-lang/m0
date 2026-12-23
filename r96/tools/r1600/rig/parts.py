# plate segmentation by the minima rule: faces stay joined over flat and convex edges, split at concave creases
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
def adj(F,nv):
    m=len(F);E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);fi=np.tile(np.arange(m),3);es=np.sort(E,1);key=es[:,0].astype(np.int64)*nv+es[:,1];o=np.argsort(key,kind='stable');k=key[o];f=fi[o]
    u,st,ct=np.unique(k,return_index=True,return_counts=True);two=ct==2;return f[st[two]],f[st[two]+1],np.stack([u[two]//nv,u[two]%nv],1)
def segment(V,F,conc=28,conv=180,smooth=1):
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);A=np.linalg.norm(fn,axis=1);un=fn/(A[:,None]+1e-15);c=V[F].mean(1);a,b,e=adj(F,len(V))
    W=coo_matrix((np.ones(len(a)),(a,b)),(len(F),)*2).tocsr();W=W+W.T;N=fn.copy()
    for _ in range(smooth):N=fn+.6*(W@N)
    N/=np.linalg.norm(N,axis=1)[:,None]+1e-15
    ang=np.degrees(np.arccos(np.clip((N[a]*N[b]).sum(1),-1,1)));s=((c[b]-c[a])*N[a]).sum(1)-((c[b]-c[a])*N[b]).sum(1)   # >0 concave
    concave=s>0;ok=np.where(concave,ang<conc,ang<conv);k,l=cc(coo_matrix((np.ones(ok.sum()),(a[ok],b[ok])),(len(F),)*2),directed=False)
    ar=np.bincount(l,A/2);o=np.argsort(-ar);r=np.empty(k,int);r[o]=np.arange(k);return r[l],ar[o]
