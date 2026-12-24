import numpy as np,sys
z=np.load(sys.argv[1],allow_pickle=True);V=z['V'];F=z['F'];q=np.round(V*16384.);u,i=np.unique(q,axis=0,return_inverse=True);u=u/16384.;i=i.ravel();G=i[F]
fl=(G[:,0]==G[:,1])|(G[:,1]==G[:,2])|(G[:,0]==G[:,2]);G=G[~fl];E=np.sort(np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]),1);e,c=np.unique(E,axis=0,return_counts=True);print('faces',len(F),'flat',fl.sum(),'open',(c==1).sum(),'multi',(c>2).sum())
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
n,l=cc(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(u),)*2),False);s=np.bincount(l[G[:,0]],minlength=n);print('pieces',sorted(s[s>0].tolist()))
o=u[e[c==1].ravel()];
if len(o):
  oe=e[c==1];m,k=cc(coo_matrix((np.ones(len(oe)),(oe[:,0],oe[:,1])),shape=(len(u),)*2),False)
  for j in np.unique(k[oe[:,0]]):
    p=u[np.unique(oe[k[oe[:,0]]==j])];print(len(p),p.mean(0).round(3),(p.max(0)-p.min(0)).round(3))
