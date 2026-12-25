"""꼭짓점마다 하늘이 얼마나 트였나: 몸을 작은 네모칸으로 채우고 빛줄기를 걸어 본다(블렌더 없이)"""
import numpy as np
def nz(v):return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def vox_ao(P,N,F,h=.015,rays=44,far=.36,seed=3,up=(-.25,.9,.35),start=2.0):
    P=np.asarray(P,float);lo=P.min(0)-.05;dim=np.ceil((P.max(0)+.05-lo)/h).astype(int)+1;V=np.zeros(dim,bool);A=P[F];ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1)/2;k=np.clip(np.ceil(ar/(h*h*.18)).astype(int),3,4000);fi=np.repeat(np.arange(len(F)),k);rs=np.random.RandomState(seed);r1=np.sqrt(rs.rand(len(fi)));r2=rs.rand(len(fi));S=A[fi,0]*(1-r1)[:,None]+A[fi,1]*(r1*(1-r2))[:,None]+A[fi,2]*(r1*r2)[:,None];V[tuple(((S-lo)/h).astype(int).T)]=1
    D=nz(rs.normal(size=(rays,3)));D=np.vstack([D,-D]);up=nz(np.array(up,float));w=np.clip(D@up,-.2,1)*.6+.5;a=np.zeros(len(P));b=np.zeros(len(P));n=int((far-start*h)/h)+1;st=start*h+np.arange(n)*h
    for d,ww in zip(D,w):
        g=N@d;on=np.where(g>.10)[0];p0=P[on]+N[on]*h*1.3;hit=np.full(len(on),np.inf);al=np.ones(len(on),bool)
        for s in st:
            i=np.where(al)[0]
            if not len(i):break
            q=((p0[i]+d*s-lo)/h).astype(int);ok=((q>=0)&(q<dim)).all(1);x=np.zeros(len(i),bool);x[ok]=V[tuple(q[ok].T)];hit[i[x]]=s;al[i[x]]=False;al[i[~ok]]=False
        v=ww*g[on];b[on]+=v;a[on]+=v*np.where(np.isfinite(hit),np.minimum(1,hit/far)**.8*.85,1.)
    return a/(b+1e-9)
