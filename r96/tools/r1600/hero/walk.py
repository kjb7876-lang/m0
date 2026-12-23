# part labels from seeds: a random walk over the faces that stops at creases and colour borders, then stray islands take the label around them
from see import *
from parts import adj
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import cg
from scipy.sparse.csgraph import connected_components as cc_
def walk(V,F,col,seed,n,dcol=.12):
    c=V[F].mean(1);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);un=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-15)
    a,b,e=adj(F,len(V));El=np.linalg.norm(V[e[:,0]]-V[e[:,1]],axis=1);ang=np.degrees(np.arccos(np.clip((un[a]*un[b]).sum(1),-1,1)));con=((c[b]-c[a])*un[a]).sum(1)-((c[b]-c[a])*un[b]).sum(1)>0
    W=El/.02*np.exp(-np.where(con,ang/12,ang/60))*np.exp(-np.abs(col[a]-col[b]).sum(1)/dcol)+1e-4
    M=coo_matrix((W,(a,b)),(len(F),)*2).tocsr();M=M+M.T;Lp=diags(np.asarray(M.sum(1)).ravel()+1e-9)-M;k=seed>=0;u=np.flatnonzero(~k);print('seeded %.2f'%k.mean(),np.bincount(seed[k],minlength=n))
    Q=np.zeros((len(u),n));Luu=Lp[u][:,u];P=diags(1/Luu.diagonal());R=Lp[u][:,np.flatnonzero(k)]
    for q in range(n):Q[:,q],_=cg(Luu,-(R@(seed[k]==q).astype(float)),M=P,rtol=1e-5,maxiter=3000)
    L=seed.copy();L[u]=Q.argmax(1);return L,(a,b,El)
def tidy(F,L,g_,n,least=90,rounds=5):
    a,b,El=g_
    for _ in range(rounds):
        same=L[a]==L[b];k,l=cc_(coo_matrix((np.ones(same.sum()),(a[same],b[same])),(len(F),)*2),directed=False);ct=np.bincount(l);small=ct[l]<least;q=np.flatnonzero(~same)
        J=np.r_[a[q],b[q]];K=np.r_[b[q],a[q]];w=np.r_[El[q],El[q]];g=small[J]&(~small[K]|(ct[l[K]]>ct[l[J]]));vt=np.zeros((k,n));np.add.at(vt,(l[J[g]],L[K[g]]),w[g]);mv=(vt.sum(1)>0)&(ct<least);L=np.where(mv[l],vt.argmax(1)[l],L)
    return L
