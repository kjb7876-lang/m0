"""the sword on the file's own grid: no zero-width rings, no open rims"""
import sys;sys.path.insert(0,'/tmp/w/rig')
import numpy as np
from closefan import rims,lid,count
S=16384.
s=np.load('/tmp/w/tex/sword-mesh.npz');V,F,CN,UV=s['V'],s['F'],s['CN'],s['UV'];k=np.round(V*S).astype(int);u,ix=np.unique(k,axis=0,return_inverse=True);G=ix.reshape(-1)[F];W=u/S;ok=(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,2]!=G[:,0]);G,CN,UV=G[ok],CN[ok],UV[ok]
def area(P):return np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)/2
print('faces',len(F),'->',len(G),'open/multi',count(G),'needles',(area(W[G])<1e-9).sum())
for it in range(4):
    L,nf=rims(W,G);L=[l for l in L if len(l)>2]
    if not L:break
    f=[];c=[];t=[]
    for l in L:
        v=[int(G[q//3,q%3]) for q in l];P=W[v];print('rim',len(l),'perimeter %.4f'%np.linalg.norm(P-np.roll(P,-1,0),axis=1).sum(),P.mean(0).round(3),'span',(P.max(0)-P.min(0)).round(4))
        for i,j,m in lid(P):
            if len({v[i],v[j],v[m]})<3:continue
            q=(v[m],v[j],v[i]);n=np.cross(W[q[1]]-W[q[0]],W[q[2]]-W[q[0]]);n/=np.linalg.norm(n)+1e-15;f.append(q);c.append([n]*3);uv=UV.reshape(-1,2)[l[0]];t.append([uv]*3)
    if not f:break
    G=np.r_[G,np.array(f)];CN=np.r_[CN,np.array(c)];UV=np.r_[UV,np.array(t)]
print('end faces',len(G),'open/multi',count(G));np.savez('/tmp/w/tex/sword-closed.npz',V=W,F=G,CN=CN,UV=UV)
