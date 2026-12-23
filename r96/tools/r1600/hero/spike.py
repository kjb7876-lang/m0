from paintlib import *
d=np.load('/tmp/w/rig/seoha-clean.npz');V,F,L=d['V'],d['F'],d['L'];c=V[F].mean(1);e=np.stack([np.linalg.norm(V[F[:,i]]-V[F[:,(i+1)%3]],axis=1) for i in range(3)],1);A=.5*np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);h=2*A/e.max(1)
sl=(e.max(1)>.02)&(h<.0016)
print('slivers',sl.sum(),np.bincount(L[sl],minlength=9));k=np.flatnonzero(sl&(L==1));print(np.c_[c[k],e[k].max(1),h[k]*1e3].round(3)[:40])
from see import clay
col=np.tile([.6,.6,.62],(len(F),1)).astype(np.float32);col[sl]=[1,0,0];m=(L==1)
clay(V,F[m],col[m],[(0,0,.35,(0,.92,0)),(40,20,.35,(0,.92,0)),(90,0,.35,(0,.92,0)),(180,0,.35,(0,.92,0))],'/tmp/w/s/a.jpg',W=560,H=500,cols=4)
