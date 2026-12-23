import numpy as np
from scipy.sparse import coo_matrix,diags
from scipy.spatial import cKDTree
from skel import unit,v
from parts import adj
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def spread(L,V,F,keep):
    """small patches take the label of the kept neighbour they share the longest border with; islands take the nearest kept vertex"""
    L=np.where(np.isin(L,keep),L,-1);a,b,e=adj(F,len(V));el=np.linalg.norm(V[e[:,0]]-V[e[:,1]],axis=1)
    for _ in range(60):
        un=L<0
        if not un.any():break
        A=np.r_[a,b];B=np.r_[b,a];w=np.r_[el,el];k=un[A]&(L[B]>=0)
        if not k.any():break
        M=coo_matrix((w[k],(A[k],L[B[k]])),(len(F),max(keep)+1)).tocsr();r=np.unique(A[k]);L[r]=np.asarray(M[r].todense()).argmax(1)
    un=np.where(L<0)[0]
    if len(un):c=V[F].mean(1);t=cKDTree(c[L>=0]);L[un]=L[L>=0][t.query(c[un])[1]]
    return L
class Bind:
    def __init__(s,V,F,B,ix):
        s.V,s.F,s.B,s.ix=V,F,B,ix;s.n=len(V);s.W=np.zeros((s.n,len(B)))
        E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);s.E=E
    def pos(s,n):return s.B[s.ix[n]]['pos']
    def dir(s,n):b=s.B[s.ix[n]];return unit(b['tail']-b['pos'])
    def joint(s,p,a,b,w,off=0.):
        """0 on the a side, 1 on the b side of the bisector plane at the joint a->b"""
        J=s.pos(b);n=unit(s.dir(a)+s.dir(b));q=(p-J)@n-off;return ss(-w,w,q)
    def chain(s,sel,names,widths,helpers=None,offs=None):
        """weights along a chain of bones; helpers[i] takes the middle of joint i (between names[i] and names[i+1])"""
        p=s.V[sel];W=np.zeros((len(sel),len(s.B)));rest=np.ones(len(sel))
        for i,n in enumerate(names):
            if i==len(names)-1:W[:,s.ix[n]]+=rest;break
            t=s.joint(p,n,names[i+1],widths[i],offs[i] if offs else 0.)
            h=helpers[i] if helpers else None
            if h: a=np.clip(1-2*t,0,1);b=np.clip(2*t-1,0,1);W[:,s.ix[n]]+=rest*a;W[:,s.ix[h]]+=rest*(1-a-b);rest=rest*b
            else: W[:,s.ix[n]]+=rest*(1-t);rest=rest*t
        return W
    def smooth(s,mask,it,k=.5,pin=None):
        E=s.E[mask[s.E].all(1)];n=s.n;M=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();d=np.asarray(M.sum(1)).ravel();D=diags(1/np.maximum(d,1))@M;q=mask&(d>0)
        if pin is not None:q&=~pin
        W=s.W
        for _ in range(it):N=D@W;W=np.where(q[:,None],(1-k)*W+k*N,W)
        s.W=W
    def top4(s):
        W=s.W.copy();W[W<.004]=0;o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1)[:,None]+1e-12;return o,w
def lbs(V,o,w,M):
    """M: per bone 4x4 skin matrices"""
    P=np.c_[V,np.ones(len(V))];return np.einsum('nk,nkij,nj->ni',w,M[o][:,:,:3],P)
