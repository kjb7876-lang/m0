# flatten the broken shards on the right shoulder blade and fair the coat back a little
import numpy as np
from clean import *
d=dict(np.load('/tmp/w/rig/slayer-clean.npz'));V,F=d['V'].copy(),d['F'];nv=len(V)
E,_=edges(F);A=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(nv,nv)).tocsr();A.data[:]=1;deg=np.asarray(A.sum(1)).ravel()
def lap(V,w,n,l=.5):
    V=V.copy()
    for _ in range(n):V+=w[:,None]*l*(A@V/deg[:,None]-V)
    return V
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
x,y,z=V.T;w=ss(.198,.172,np.abs(x))*ss(1.225,1.255,y)*ss(1.412,1.385,y)*ss(-.055,-.075,z)*(d['lab']==0);print('back verts',(w>0).sum())
V=lap(V,w,60);x,y,z=V.T;w=ss(.075,.045,np.abs(x))*ss(1.02,1.05,y)*ss(1.135,1.105,y)*ss(-.06,-.08,z)*(d['lab']==0);print('belt verts',(w>0).sum());V=lap(V,w,25);d['V']=V;np.savez('/tmp/w/rig/slayer-clean.npz',**d)
