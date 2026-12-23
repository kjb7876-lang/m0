import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/rig']
import numpy as np
from holes import close
d=dict(np.load('/tmp/w/rig/neon-rig2.npz'));d,UV=close(d,np.load('/tmp/w/tex/neon-uv.npy'));
# scraps of a few dozen faces that sat inside the neck and the fist
from holes import weld
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
F=d['F'];G=weld(d['V'])[F];n=G.max()+1;l=cc(coo_matrix((np.ones(len(G)*2),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),shape=(n,n)),False)[1][G[:,0]];s=np.bincount(l);q=s[l]>=110;print('scraps',sorted(s[(s>0)&(s<110)].tolist()))
for k in('F','L','src','bar'):d[k]=d[k][q]
UV=UV[q]
from lid import dark,lids
uvd,v=dark('neon',UV,d['L'],(0,1));print('dark spot',uvd.round(4),v);d,UV=lids(d,UV,uvd);d,UV=close(d,UV)
np.savez('/tmp/w/rig/neon-clean.npz',**d);np.save('/tmp/w/tex/neon-uv-final.npy',UV);print('faces',len(d['F']),len(UV))
