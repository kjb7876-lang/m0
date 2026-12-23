# step 1: welded outer skin, trimmed, adaptively subdivided. Keeps for every new face its old face and barycentric corners (for re-baking).
import numpy as np,sys
from geo import *
def subdivide(V,N,F,src,bar,lim,crease=.55,maxit=4):
    """split edges longer than lim(midpoint) ; curved (PN) midpoints from smooth normals; src=old face id, bar=(nf,3,3) corner barycentrics in the old face"""
    for it in range(maxit):
        E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);es=np.sort(E,1);u,inv=np.unique(es,axis=0,return_inverse=True);inv=inv.ravel().reshape(3,-1).T
        a,b=V[u[:,0]],V[u[:,1]];L=np.linalg.norm(a-b,axis=1);m=(a+b)/2;sp=L>lim(m)
        if not sp.any():break
        na,nb=N[u[:,0]],N[u[:,1]];d=b-a;ca=(na*nb).sum(1)
        # cubic PN edge midpoint = avg + (na*(d.na) - nb*(d.nb))/8 with sign so that it bulges along normals
        off=((-(d*na).sum(1))[:,None]*na+((d*nb).sum(1))[:,None]*nb)/8*-1
        off=-off;k=np.clip((ca-crease)/(1-crease),0,1)[:,None];off*=k;ol=np.linalg.norm(off,axis=1);off*=np.minimum(1,.12*L/(ol+1e-9))[:,None]
        nm=na+nb;nm/=np.linalg.norm(nm,axis=1)[:,None]+1e-12
        idx=np.full(len(u),-1);idx[sp]=len(V)+np.arange(sp.sum());V=np.r_[V,(m+off)[sp]];N=np.r_[N,nm[sp]]
        M=idx[inv]  # per face: mid of edge01,12,20
        nF=[];nS=[];nB=[];cnt=(M>=0).sum(1)
        def add(f,s,b):nF.append(f);nS.append(s);nB.append(b)
        k0=cnt==0;add(F[k0],src[k0],bar[k0])
        B=bar;mid=lambda i,j:(B[:,i]+B[:,j])/2;mb=np.stack([mid(0,1),mid(1,2),mid(2,0)],1)
        for e in range(3):   # one split edge
            k=(cnt==1)&(M[:,e]>=0);i,j,o=e,(e+1)%3,(e+2)%3
            add(np.stack([F[k,i],M[k,e],F[k,o]],1),src[k],np.stack([B[k,i],mb[k,e],B[k,o]],1));add(np.stack([M[k,e],F[k,j],F[k,o]],1),src[k],np.stack([mb[k,e],B[k,j],B[k,o]],1))
        for e in range(3):   # two split edges, e = the unsplit one (i-j), other corner o
            k=(cnt==2)&(M[:,e]<0);i,j,o=e,(e+1)%3,(e+2)%3;e1,e2=(e+1)%3,(e+2)%3  # e1=j-o, e2=o-i
            add(np.stack([M[k,e2],M[k,e1],F[k,o]],1),src[k],np.stack([mb[k,e2],mb[k,e1],B[k,o]],1))
            d1=np.linalg.norm(V[F[k,i]]-V[M[k,e1]],axis=1);d2=np.linalg.norm(V[F[k,j]]-V[M[k,e2]],axis=1);w=d1<=d2;kk=np.where(k)[0]
            q=kk[w];add(np.stack([F[q,i],F[q,j],M[q,e1]],1),src[q],np.stack([B[q,i],B[q,j],mb[q,e1]],1));add(np.stack([F[q,i],M[q,e1],M[q,e2]],1),src[q],np.stack([B[q,i],mb[q,e1],mb[q,e2]],1))
            q=kk[~w];add(np.stack([F[q,i],F[q,j],M[q,e2]],1),src[q],np.stack([B[q,i],B[q,j],mb[q,e2]],1));add(np.stack([F[q,j],M[q,e1],M[q,e2]],1),src[q],np.stack([B[q,j],mb[q,e1],mb[q,e2]],1))
        k=cnt==3;add(np.stack([F[k,0],M[k,0],M[k,2]],1),src[k],np.stack([B[k,0],mb[k,0],mb[k,2]],1));add(np.stack([M[k,0],F[k,1],M[k,1]],1),src[k],np.stack([mb[k,0],B[k,1],mb[k,1]],1));add(np.stack([M[k,2],M[k,1],F[k,2]],1),src[k],np.stack([mb[k,2],mb[k,1],B[k,2]],1));add(np.stack([M[k,0],M[k,1],M[k,2]],1),src[k],np.stack([mb[k,0],mb[k,1],mb[k,2]],1))
        F=np.concatenate(nF);src=np.concatenate(nS);bar=np.concatenate(nB);print(' subdiv',it,len(V),len(F))
    return V,N,F,src,bar
def corner_normals(V,F,ang=48,iters=0):
    """auto-smooth: every corner averages the faces around its vertex that turn less than ang from its own face"""
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);ar=np.linalg.norm(fn,axis=1);un=fn/(ar[:,None]+1e-15)
    e=[V[F[:,(i+1)%3]]-V[F[:,i]] for i in range(3)];w=np.empty((len(F),3))
    for i in range(3):
        a=e[i];b=-e[(i+2)%3];w[:,i]=np.arccos(np.clip((a*b).sum(1)/(np.linalg.norm(a,axis=1)*np.linalg.norm(b,axis=1)+1e-15),-1,1))
    vi=F.ravel();fi=np.repeat(np.arange(len(F)),3);wi=w.ravel();o=np.argsort(vi,kind='stable');vs=vi[o];st=np.searchsorted(vs,np.arange(len(V)+1));val=np.diff(st);cn=np.zeros((len(F)*3,3));c=np.cos(np.radians(ang))
    for k in np.unique(val):
        if k==0:continue
        q=np.where(val==k)[0];ix=o[st[q][:,None]+np.arange(k)]      # corners around each vertex
        n=un[fi[ix]];ww=wi[ix]*1.;d=np.einsum('qik,qjk->qij',n,n)>c;m=np.einsum('qij,qj,qjk->qik',d.astype(float),ww,n);cn[ix.reshape(-1)]=m.reshape(-1,3)
    cn/=np.linalg.norm(cn,axis=1)[:,None]+1e-15;return cn.reshape(len(F),3,3)
