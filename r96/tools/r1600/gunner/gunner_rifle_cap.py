# close the rims that the hidden-face pass left open on the rifle, so every piece is a closed shell. python3 gunner_rifle_cap.py
# the caps lie where nobody looks (inside other plates); the script proves it by casting rays at them
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/rig','/tmp/w/tex'];import os
import numpy as np
from soft import *
D='/tmp/w/tex/gunner-rifle.npz';d=np.load(D);V,F,CN,UV,K=(d[k] for k in('V','F','CN','UV','K'))
u,w=np.unique(np.round(V*1e6).astype(int),axis=0,return_inverse=True);w=w.reshape(-1);G=w[F];P=np.zeros((len(u),3));P[w]=V
E={}
for i,g in enumerate(G):
    for a in range(3):E[(g[a],g[(a+1)%3])]=(i,a)
rim=[(b,a) for a,b in E if (b,a) not in E]          # the cap must run the other way round
nx={}
for a,b in rim:nx.setdefault(a,[]).append(b)
loops=[]
while nx:
    s=next(iter(nx));L=[s];
    while True:
        a=L[-1];b=nx[a].pop();
        if not nx[a]:del nx[a]
        if b in L:                                   # two rims that touch in one point: cut the small ring off
            k=L.index(b);loops.append(L[k:]);L=L[:k+1]
            if k==0 and b not in nx:break
            if b not in nx:break
        else:L.append(b)
        if L[-1] not in nx:break
print('open edges',len(rim),'loops',len(loops),sorted(len(l) for l in loops))
def ears(L):
    p=P[L];n=np.zeros(3)
    for i in range(len(L)):n+=np.cross(p[i]-p[0],p[(i+1)%len(L)]-p[0])
    l=np.linalg.norm(n);n=n/l if l>1e-14 else np.array([0,0,1.]);a=np.cross(n,[1,0,0] if abs(n[0])<.8 else [0,1,0]);a/=np.linalg.norm(a);q=np.c_[p@a,p@np.cross(n,a)];I=list(range(len(L)));out=[]
    cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    while len(I)>3:
        best=None
        for k in range(len(I)):
            i,j,m=I[k-1],I[k],I[(k+1)%len(I)];A,B,C=q[i],q[j],q[m];ar=cr(A,B,C)
            if ar<=1e-13:continue
            if any(cr(A,B,q[o])>-1e-12 and cr(B,C,q[o])>-1e-12 and cr(C,A,q[o])>-1e-12 for o in I if o not in(i,j,m)):continue
            e=[np.linalg.norm(x-y) for x,y in((A,B),(B,C),(C,A))];s=ar/max(e)**2
            if best is None or s>best[0]:best=(s,k)
        if best is None:                             # nothing convex is left: take the least bad corner
            best=(0,max(range(len(I)),key=lambda k:cr(q[I[k-1]],q[I[k]],q[I[(k+1)%len(I)]])))
        k=best[1];out.append([L[I[k-1]],L[I[k]],L[I[(k+1)%len(I)]]]);I.pop(k)
    out.append([L[i] for i in I]);return out
caps=np.array([t for L in loops for t in ears(L)]);first={}
for i,g in enumerate(G):
    for a in range(3):first.setdefault(g[a],(i,a))
fn=np.cross(P[caps[:,1]]-P[caps[:,0]],P[caps[:,2]]-P[caps[:,0]]);A=np.linalg.norm(fn,axis=1);print('caps',len(caps),'zero',int((A<1e-12).sum()));fn/=np.maximum(A,1e-12)[:,None]
rep=np.zeros(len(u),int);rep[w]=np.arange(len(V));ci=np.array([[first[v][0] for v in t] for t in caps]);ca=np.array([[first[v][1] for v in t] for t in caps])
F2=np.r_[F,rep[caps]];CN2=np.r_[CN,np.repeat(fn[:,None],3,1)];UV2=np.r_[UV,np.repeat(UV[ci[:,:1],ca[:,:1]],3,1)];K2=np.r_[K,K[ci[:,0]]]
# who sees the caps?
bvh(V[F2]);rng=np.random.default_rng(1);D_=rng.normal(size=(256,3));D_/=np.linalg.norm(D_,axis=1)[:,None];T=P[caps];seen=np.zeros(len(caps));BA=np.array([(1/3,1/3,1/3),(.8,.1,.1),(.1,.8,.1),(.1,.1,.8),(.46,.46,.08),(.08,.46,.46),(.46,.08,.46)]);SP=np.stack([(T*b[None,:,None]).sum(1)+fn*2e-4 for b in BA],1)
for x in D_:
    j=np.flatnonzero(fn@x>.03);o=SP[j].reshape(-1,3);t,_=cast(o,np.repeat(x[None],len(o),0));seen[j]+=(t.reshape(-1,len(BA))>9).mean(1)
seen/=128;a_=A/2;print('caps seen by anyone',int((seen>0).sum()),'most open',seen.max().round(3),'visible area cm2',round(float((a_*seen).sum()*1e4),3),'of',round(float(a_.sum()*1e4),1))
np.savez('/tmp/w/tex/gunner-rifle-closed.npz',V=V,F=F2,CN=CN2,UV=UV2,K=K2);print('rifle',len(F2),'faces')
