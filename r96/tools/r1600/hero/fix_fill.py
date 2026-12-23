import numpy as np
def loops(e):
    nx={}
    for a,b in e:nx.setdefault(a,[]).append(b)
    out=[]
    while nx:
        s=next(iter(nx));l=[s];c_=s
        while True:
            if c_ not in nx:break
            n=nx[c_].pop()
            if not nx[c_]:del nx[c_]
            if n==s:break
            l.append(n);c_=n
        out.append(l)
    res=[]
    for l in out:
        st=[]
        for v_ in l:
            if v_ in st:i_=st.index(v_);res.append(st[i_:]);st=st[:i_+1]
            else:st.append(v_)
        res.append(st)
    return res
def fill(V,F,L,src,bar,only,lab,maxn=60):
    """closes the open loops of one label that satisfy only(points)"""
    k=np.flatnonzero(L==lab);F1=F[k];e=np.concatenate([F1[:,[0,1]],F1[:,[1,2]],F1[:,[2,0]]]);fid=np.tile(k,3);key={(a,b):f for (a,b),f in zip(map(tuple,e),fid)};be=[(a,b) for (a,b) in key if (b,a) not in key];nf=[];ns=[];st=[]
    for l in loops(be):
        l=l[::-1]
        if not 3<=len(l)<=maxn or not only(V[l]):continue
        st.append((len(l),V[l].mean(0)));P=list(l)
        while len(P)>3:
            n=len(P);q=V[P];pv=q[np.arange(n)-1];nx=q[(np.arange(n)+1)%n];d_=np.linalg.norm(nx-pv,axis=1);N=np.cross(q-q.mean(0),nx-q.mean(0)).sum(0);N/=np.linalg.norm(N)+1e-15;cr=np.cross(q-pv,nx-q)@N;d_=np.where(cr<=0,d_+1,d_);i=int(d_.argmin());nf.append((P[i-1],P[i],P[(i+1)%n]));ns.append(key.get((P[i],P[i-1]),key.get((P[(i+1)%n],P[i]),k[0])));P.pop(i)
        nf.append(tuple(P));ns.append(key.get((P[1],P[0]),k[0]))
    if not nf:return F,L,src,bar,st
    ns=np.array(ns);return np.r_[F,np.array(nf)],np.r_[L,np.full(len(nf),lab)],np.r_[src,src[ns]],np.r_[bar,np.full((len(nf),3,3),1/3)],st
