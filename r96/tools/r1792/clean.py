"""떠 있는 조각·겹쳐 깜빡이는 면 검사 (쉬는 자세)"""
import collections,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from scipy.spatial import cKDTree;from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
import moth as r
P,N,F=r.mesh();A=P[F];n=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]);ar=np.linalg.norm(n,axis=1)/2;n=n/(2*ar[:,None]+1e-15);print('면적0',int((ar<1e-9).sum()),'법선 어긋남',int(((n*N[F].mean(1)).sum(1)<-.2).sum()))
rs=np.random.RandomState(0);k=np.clip((ar/3e-5).astype(int),1,40);fi=np.repeat(np.arange(len(F)),k);a=np.sqrt(rs.rand(len(fi)));b=rs.rand(len(fi));S=A[fi,0]*(1-a)[:,None]+A[fi,1]*(a*(1-b))[:,None]+A[fi,2]*(a*b)[:,None]
part=np.zeros(len(P),int)
for i,p in enumerate(r.M.L):part[p['o']:p['o']+len(p['P'])]=i
sp=part[F[fi,0]];pr=cKDTree(S).query_pairs(.012,output_type='ndarray');m=sp[pr[:,0]]!=sp[pr[:,1]];q=pr[m];C=len(r.M.L);nc,lab=connected_components(coo_matrix((np.ones(len(q)),(sp[q[:,0]],sp[q[:,1]])),shape=(C,C)),directed=False)
big=np.bincount(lab).argmax();print('떠 있는 조각',[r.M.L[i]['tag'] for i in range(C) if lab[i]!=big])
d=((S[q[:,0]]-S[q[:,1]])*n[fi[q[:,0]]]).sum(1);z=(np.abs(d)<.0006)&(np.abs((n[fi[q[:,0]]]*n[fi[q[:,1]]]).sum(1))>.985);u=np.unique(np.r_[q[z,0],q[z,1]]);print('겹친 면 점(%)',round(100*len(u)/len(S),2),collections.Counter(tuple(sorted((r.M.L[sp[a]]['tag'],r.M.L[sp[b]]['tag']))) for a,b in q[z]).most_common(6))
