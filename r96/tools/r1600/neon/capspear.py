# close every open rim of a weapon: rims thinner than 2 mm shrink to a point, the others get a flat lid.  python3 capspear.py neon-spear
import sys;sys.path[:0]=['/tmp/w/h']
import numpy as np,shutil,os
from holes import border,groups
f=f'/tmp/w/tex/{sys.argv[1]}.npz';o=f.replace('.npz','-open.npz')
if not os.path.exists(o):shutil.copy(f,o)
z=dict(np.load(o));V,F,CN,UV=z['V'].copy(),z['F'],z['CN'],z['UV'];w,E,src=border(V,F);gs,_=groups(E);nv=[];nf=[];nn=[];nu=[]
for g in gs:
    P=V[src[g,0]];c=P.mean(0)
    if np.ptp(P,0).max()<.002:
        for k in np.unique(w[src[g][:,:2].reshape(-1)]):V[w==k]=c
        continue
    m=len(V)+len(nv);nv.append(c);uc=np.mean([UV[src[j,2],src[j,3]] for j in g],0)
    for j in g:
        a,b=src[j,1],src[j,0];n=np.cross(V[b]-V[a],c-V[a]);n/=np.linalg.norm(n)+1e-15;nf.append([a,b,m]);nn.append([n]*3);nu.append([UV[src[j,2],src[j,4]],UV[src[j,2],src[j,3]],uc])
V=np.r_[V,np.array(nv)];F=np.r_[F,np.array(nf)];CN=np.r_[CN,np.array(nn)];UV=np.r_[UV,np.array(nu)];w,E,_=border(V,F);print('rims',len(gs),'lids',len(nv),'left open',len(E),'faces',len(F));np.savez(f,V=V,F=F,CN=CN,UV=UV)
