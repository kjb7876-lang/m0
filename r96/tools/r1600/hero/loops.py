import numpy as np,sys
from collections import defaultdict
d=np.load('/tmp/w/rig/seoha-clean.npz');V,F,lab=d['V'],d['F'],d['lab'];names=[str(x) for x in d['L']] if d['L'].dtype.kind in'US' else d['L']
S=16384.;q=np.round(V*S).astype(int);_,w=np.unique(q,axis=0,return_inverse=True);w=w.reshape(-1);G=w[F];ok=(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,2]!=G[:,0]);G=G[ok]
e=np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]);k=np.sort(e,1);u,ix,c=np.unique(k,axis=0,return_index=True,return_counts=True);B=e[ix[c==1]]
P=np.zeros((w.max()+1,3));P[w]=V;nx=defaultdict(list)
for a,b in B:nx[a].append(b)
adj=defaultdict(set)
for a,b in B:adj[a].add(b);adj[b].add(a)
seen=set()
print('open',len(B),'>2',int((c>2).sum()),lab.shape,V.shape,names[:30] if len(names)<60 else '')
for s in list(adj):
    if s in seen:continue
    st=[s];comp=[]
    while st:
        x=st.pop()
        if x in seen:continue
        seen.add(x);comp.append(x);st+=list(adj[x])
    p=P[comp];L=sum(np.linalg.norm(P[a]-P[b]) for a,b in B if a in set(comp))
    ll=np.unique(lab[np.isin(w,comp)],return_counts=True);print(len(comp),'len %.3f'%L,'c',np.round(p.mean(0),3),'lo',np.round(p.min(0),3),'hi',np.round(p.max(0),3),dict(zip(ll[0].tolist(),ll[1].tolist())))
