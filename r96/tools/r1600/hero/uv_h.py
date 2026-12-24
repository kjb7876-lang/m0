# new atlas: one chart set per part group, texel density by importance
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/tex','/tmp/w/rig'];import os;os.chdir('/tmp/w/tex')
import numpy as np,xatlas,time,importlib
hero=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 2048
d=np.load(f'/tmp/w/rig/{hero}-clean.npz');V,F,L,lab=d['V'],d['F'],d['L'],d['lab']
import sys as _s;_s.path.insert(0,'/tmp/w/rig')
from mesh import corner_normals
CN=corner_normals(V,F)
import json,os
C=importlib.import_module(hero+'_cfg');DENS={str(k):v for k,v in C.DENS.items()}
t=time.time();n=len(F);part=L.copy()
c=V[F].mean(1)
face=(part==2)&(c>np.array(C.FACE[0])).all(1)&(c<np.array(C.FACE[1])).all(1)
grp=np.zeros(n,int);dens=np.ones(n)
for p in np.unique(part):dens[part==p]=float(DENS.get(str(p),1.))
dens[face]*=1.8
atlas=xatlas.Atlas();maps=[]
co=xatlas.ChartOptions();a=[float(x) for x in (sys.argv[3].split(',') if len(sys.argv)>3 else '6,1,.02,2,0'.split(','))];co.max_cost=a[0];co.normal_deviation_weight=a[1];co.roundness_weight=a[2];co.straightness_weight=a[3];co.normal_seam_weight=a[4];co.max_iterations=3
po=xatlas.PackOptions();po.padding=3;po.resolution=S;po.bilinear=True;po.blockAlign=False;po.bruteForce=False
keys=np.round(dens*100).astype(int)*100+part
for k in np.unique(keys):
    f=np.where(keys==k)[0];s=dens[f[0]]
    # split vertices where the shading normal splits, so seams follow hard edges
    P=V[F[f]].reshape(-1,3);N=CN[f].reshape(-1,3);q=np.round(P*1e6);u,inv=np.unique(q,axis=0,return_inverse=True);first=np.zeros(len(u),int);first[inv]=np.arange(len(inv));inv=inv.reshape(-1)
    atlas.add_mesh((P[first]*s).astype(np.float32),inv.reshape(-1,3).astype(np.uint32));maps.append((f,inv))
atlas.generate(co,po);print('charts',atlas.chart_count,'size',atlas.width,atlas.height,'util',round(atlas.utilization,3),'s',round(time.time()-t,1))
UV=np.zeros((n,3,2),np.float32)
for i,(f,inv) in enumerate(maps):
    vm,idx,uv=atlas[i];UV[f]=uv[idx]
if UV.max()>1.5:UV/=np.array([atlas.width,atlas.height])
np.save(f'{hero}-uv.npy',UV);print(UV.min(),UV.max(),'texels per metre',np.sqrt((np.abs((UV[:,1,0]-UV[:,0,0])*(UV[:,2,1]-UV[:,0,1])-(UV[:,1,1]-UV[:,0,1])*(UV[:,2,0]-UV[:,0,0])).sum()*S*S)/np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum()))

# stretch: singular values of the uv map per face (1 = same as average)
E1,E2=V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]];ex=E1/np.maximum(np.linalg.norm(E1,axis=1,keepdims=True),1e-12);nn=np.cross(E1,E2);A=np.linalg.norm(nn,axis=1);nn/=np.maximum(A[:,None],1e-15);ey=np.cross(nn,ex)
M=np.zeros((n,2,2));M[:,0,0]=(E1*ex).sum(1);M[:,0,1]=(E2*ex).sum(1);M[:,1,1]=(E2*ey).sum(1);T=np.stack([UV[:,1]-UV[:,0],UV[:,2]-UV[:,0]],2)*S;ok=A>1e-10
J=np.zeros((n,2,2));J[ok]=T[ok]@np.linalg.inv(M[ok]);sv=np.linalg.svd(J[ok],compute_uv=False);w=A[ok];o=np.argsort(sv[:,0]/np.maximum(sv[:,1],1e-9));q=(sv[:,0]/np.maximum(sv[:,1],1e-9))[o];cw=np.cumsum(w[o])/w.sum();print('anisotropy p50/p95/p99',*(round(float(q[np.searchsorted(cw,x)]),2) for x in(.5,.95,.99)))
