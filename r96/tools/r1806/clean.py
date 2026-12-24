"""뜬 조각·뒤집힌 면·겹쳐 깜빡임 검사 (쉬는 자세)"""
import numpy as np;from scipy.spatial import cKDTree;from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
import retainer as r
P,N,F=r.M.mesh();A=P[F];n=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]);ar=np.linalg.norm(n,axis=1)/2;n=n/(2*ar[:,None]+1e-15);print('면적0',int((ar<1e-9).sum()),'법선 어긋남',int(((n*N[F].mean(1)).sum(1)<-.2).sum()))
rs=np.random.RandomState(0);k=np.clip((ar/3e-5).astype(int),1,30);fi=np.repeat(np.arange(len(F)),k);a=np.sqrt(rs.rand(len(fi)));b=rs.rand(len(fi));S=A[fi,0]*(1-a)[:,None]+A[fi,1]*(a*(1-b))[:,None]+A[fi,2]*(a*b)[:,None]
part=np.zeros(len(P),int)
for i,p in enumerate(r.M.parts):part[p['o']:p['o']+p['P'].shape[0]*p['P'].shape[1]]=i
sp=part[F[fi,0]];pr=cKDTree(S).query_pairs(.012,output_type='ndarray');m=sp[pr[:,0]]!=sp[pr[:,1]];q=pr[m];C=len(r.M.parts);nc,lab=connected_components(coo_matrix((np.ones(len(q)),(sp[q[:,0]],sp[q[:,1]])),shape=(C,C)),directed=False)
big=np.bincount(lab).argmax();fl=[(r.M.parts[i]['tag'],P[part==i].mean(0).round(2).tolist()) for i in range(C) if lab[i]!=big];print('떠 있는 조각',len(fl),fl[:20])
q=pr[m];d=((S[q[:,0]]-S[q[:,1]])*n[fi[q[:,0]]]).sum(1);z=(np.abs(d)<.0006)&(np.abs((n[fi[q[:,0]]]*n[fi[q[:,1]]]).sum(1))>.985);u=np.unique(np.r_[q[z,0],q[z,1]]);print('겹친 면 점(%)',round(100*len(u)/len(S),2))
import collections;print(collections.Counter(tuple(sorted((r.M.parts[sp[a]]['tag'],r.M.parts[sp[b]]['tag']))) for a,b in q[z]).most_common(8))
