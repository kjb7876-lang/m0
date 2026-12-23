# weld -> outer skin -> curved subdivision: python3 base.py seoha   (writes sub.npz: V,F,src,bar; src indexes weld.npz T/F)
import sys,time;sys.path[:0]=['/tmp/w/tex','/tmp/w/rig'];import os;os.chdir('/tmp/w/tex')
from clean import *
from mesh import subdivide
hero=sys.argv[1];D=f'/tmp/w/h/{hero}/';w=np.load(D+'weld.npz');V,T=w['V'],w['T'];t0=time.time()
n,A=fnormal(V,T);bvh(V[T])
def openness(rays=48):
    t=V[T];p=np.concatenate([t.mean(1)]+[t[:,k]*.8+t[:,(k+1)%3]*.1+t[:,(k+2)%3]*.1 for k in range(3)]);return sky(p,np.tile(n,(4,1)),rays).reshape(4,-1).max(0)
op=openness();np.save(D+'open.npy',op);print('open pass',round(time.time()-t0,1),'never',(op<=0).sum(),'<2%',(op<.02).sum(),len(T))
keep=op>.004
s=comps(T,len(V));keep&=s>=40
_,first=np.unique(np.sort(T,1),axis=0,return_index=True);dup=np.ones(len(T),bool);dup[first]=False;keep&=~dup
# drop crumbs that the removal leaves, bring back faces that close small gaps (two rounds of majority among edge neighbours)
from parts import adj
a,b,e=adj(T,len(V))
for _ in range(3):
    nb=np.bincount(a,keep[b],len(T))+np.bincount(b,keep[a],len(T));keep=np.where((nb>=2)&(op>-1)&~dup&(s>=40),True,keep)&~((nb<1)&keep)
idx=np.flatnonzero(keep);F=T[idx];k=comps(F,len(V))>=30;idx=idx[k];F=T[idx]
u,F=np.unique(F,return_inverse=True);F=F.reshape(-1,3);V2=V[u];print('outer',len(V2),len(F))
fn=np.cross(V2[F[:,1]]-V2[F[:,0]],V2[F[:,2]]-V2[F[:,0]]);N=np.zeros_like(V2)
for i in range(3):np.add.at(N,F[:,i],fn)
N/=np.linalg.norm(N,axis=1)[:,None]+1e-15
def lim(m):
    x,y,z=m.T;l=np.full(len(m),.030);l=np.where((y>1.42)&(np.abs(x)<.14)&(z>-.11),.024,l);l=np.where((np.abs(x)>.34)&(y>.78)&(y<1.1)&(z>-.02),.022,l);l=np.where((y>1.40)&(np.abs(x-.01)<.075)&(z>.02),.013,l);return l
bar=np.tile(np.eye(3)[None],(len(F),1,1));V3,N3,F3,src,bar=subdivide(V2,N,F,idx,bar,lim)
np.savez(D+'sub.npz',V=V3,F=F3,src=src,bar=bar);print('sub',len(V3),len(F3),round(time.time()-t0,1),'s')
