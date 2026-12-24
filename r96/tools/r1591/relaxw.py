import numpy as np
def relax(P,F,W,tags,how):
    """큰 천과 깃면의 뼈 무게를 이웃끼리 고르게 퍼뜨린다: 뼈 경계 한 칸에 몰리던 늘어남이 여러 칸으로 나뉜다. 겹친 이음 꼭짓점은 같은 값"""
    for t,a,b in tags:
        n=how.get(t,0)
        if not n:continue
        f=F[(F[:,0]>=a)&(F[:,0]<b)]-a
        if not len(f):continue
        bn=sorted({k for w in W[a:b] for k in w})
        if len(bn)<2:continue
        ix={k:i for i,k in enumerate(bn)};A=np.zeros((b-a,len(bn)))
        for i,w in enumerate(W[a:b]):
            q=sum(w.values())
            for k,v in w.items():A[i,ix[k]]=v/q
        key=np.unique(np.round(P[a:b]/2e-4).astype(np.int64),axis=0,return_inverse=True)[1].ravel();m=key.max()+1
        e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);e=key[np.vstack([e,e[:,::-1]])];e=np.unique(e[e[:,0]!=e[:,1]],axis=0)
        B=np.zeros((m,len(bn)));c=np.zeros(m);np.add.at(B,key,A);np.add.at(c,key,1);B/=c[:,None];d=np.zeros(m);np.add.at(d,e[:,0],1);d=np.maximum(d,1)
        for _ in range(n):
            S=np.zeros_like(B);np.add.at(S,e[:,0],B[e[:,1]]);B=.45*B+.55*S/d[:,None]
        A=B[key]
        if A.shape[1]>4:
            lim=np.sort(A,1)[:,-4][:,None];A=np.where(A>=lim,A,0)
        A/=A.sum(1,keepdims=True)
        for i in range(b-a):W[a+i]={bn[j]:float(A[i,j]) for j in np.nonzero(A[i]>1e-3)[0]}
