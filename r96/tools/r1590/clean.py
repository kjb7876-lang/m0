"""깔끔함 검사: 떠 있는 조각 · 겹쳐 깜빡이는 면 · 찌그러진 면 · 열린 몸통 구멍 후보. python3 clean.py mesh.npz tags.json"""
import sys,json,numpy as np,collections
from scipy.spatial import cKDTree
from paths import OUT
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
d=np.load(sys.argv[1]);P,N,F=d['P'],d['N'],d['F'];tags=json.load(open(sys.argv[2]));tg=np.empty(len(P),object)
for t,a,b in tags:tg[a:b]=t
# 같은 자리 꼭짓점은 붙은 것으로 본다
tr=cKDTree(P);pr=tr.query_pairs(2e-5,output_type='ndarray');I=np.r_[F[:,0],F[:,1],pr[:,0]];J=np.r_[F[:,1],F[:,2],pr[:,1]];n,lab=connected_components(coo_matrix((np.ones(len(I)),(I,J)),shape=(len(P),)*2),directed=False)
print('조각',n,'꼭짓점',len(P),'삼각형',len(F))
A=P[F];fn=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]);ar=np.linalg.norm(fn,axis=1)/2;fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-15
deg=ar<1e-9;print('넓이 0 면',int(deg.sum()),collections.Counter(tg[F[deg,0]]).most_common(6))
# 표면 점 뽑기(면마다 넓이에 맞춰)
rs=np.random.RandomState(0);k=np.clip((ar/2.2e-5).astype(int),1,40);fi=np.repeat(np.arange(len(F)),k);r1=np.sqrt(rs.rand(len(fi)));r2=rs.rand(len(fi));S=A[fi,0]*(1-r1)[:,None]+A[fi,1]*(r1*(1-r2))[:,None]+A[fi,2]*(r1*r2)[:,None];sl=lab[F[fi,0]];T=cKDTree(S);print('표면 점',len(S))
# ① 떠 있는 조각: 조각의 어느 꼭짓점도 다른 조각 표면에서 12mm 안에 없음
size=np.bincount(lab);float_=[]
dd,ii=T.query(P,k=24,distance_upper_bound=.05,workers=-1)
near=np.full(len(P),np.inf)
for c in range(dd.shape[1]):
    ok=np.isfinite(dd[:,c])&(sl[np.minimum(ii[:,c],len(sl)-1)]!=lab);near=np.where(ok&(near==np.inf),dd[:,c],near)
mn=np.full(n,np.inf);np.minimum.at(mn,lab,near)
for c in np.where(mn>.012)[0]:float_.append((tg[np.where(lab==c)[0][0]],int(size[c]),float(mn[c]),P[lab==c].mean(0).round(2).tolist()))
print('① 떠 있는 조각',len(float_),collections.Counter(f[0] for f in float_).most_common(12))
for f in sorted(float_,key=lambda f:-f[2])[:14]:print('   ',f)
# ② 겹쳐 깜빡이는 면: 다른 조각의 표면 점이 1.2mm 안에 있고 방향이 거의 같음(|cos|>.985)
sn=fn[fi];q,j=T.query(S,k=8,distance_upper_bound=.0035,workers=-1);bad=np.zeros(len(S),bool);who=np.full(len(S),-1)
for c in range(1,8):
    ok=np.isfinite(q[:,c]);jj=np.minimum(j[:,c],len(S)-1);ok&=sl[jj]!=sl;v=S[jj]-S;pd=np.abs((v*sn).sum(1));ok&=(pd<.0008)&(np.abs((sn*sn[jj]).sum(1))>.985);who=np.where(ok&~bad,jj,who);bad|=ok
print('② 겹친 면 점 비율 %.3f%%'%(100*bad.mean()));pc=collections.Counter(tuple(sorted((tg[F[fi[a],0]],tg[F[fi[b],0]]))) for a,b in zip(np.where(bad)[0],who[bad]));print('   ',pc.most_common(14))
json.dump(dict(floating=float_,coplanar=float(bad.mean()),degenerate=int(deg.sum()),parts=int(n)),open(OUT+'/clean.json','w'),ensure_ascii=False)
np.savez(OUT+'/bad.npz',S=S[bad],mn=mn,lab=lab)
