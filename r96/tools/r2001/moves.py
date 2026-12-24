"""R2001 — 동작 굽기. 몹마다 pose(clip, t) → {뼈: 값} 만 적는다. 값 = dict(t=옮김, e=(끄덕,돌기,기울기) 도, s=크기) 또는 (끄덕,돌기,기울기).
 선 자세의 뼈 회전은 모두 0 이고, 뼈 값은 부모 기준이다. 30fps 로 굽고, 고리 동작(대기·걷기)은 처음과 끝이 같다."""
import numpy as np,math
from mo import E,m2q,track,spring
from kit import smooth
TAU=2*math.pi
S=lambda p,k=0.:math.sin(TAU*(p-k));C=lambda p,k=0.:math.cos(TAU*(p-k))
V=lambda *a:np.array(a,float)
def keyed(K):
    """[(시각, {뼈: dict(t,e,s)})] → fn(t). 적지 않은 뼈·값은 앞뒤 열쇠를 부드럽게 잇는다"""
    ch={}
    for t,d in K:
        for b,v in d.items():
            v=v if isinstance(v,dict) else {'e':v}
            for k,x in v.items():ch.setdefault((b,k),[]).append((t,np.atleast_1d(np.array(x,float))))
    def f(t):
        o={}
        for (b,k),L in ch.items():o.setdefault(b,{})[k]=track(L,t)
        return o
    return f
def add(*ds):
    """자세 더하기(옮김·각은 더하고 크기는 곱한다)"""
    o={}
    for d in ds:
        for b,v in d.items():
            v=v if isinstance(v,dict) else {'e':v};q=o.setdefault(b,{})
            for k,x in v.items():
                x=np.array(x,float)
                if k=='s':q[k]=q[k]*x if k in q else (x*np.ones(3))
                else:q[k]=q[k]+x if k in q else x
    return o
def bake(rig,fn,dur,loop=False,fps=30,lag={}):
    """lag {뼈: (빠르기Hz, 감쇠)} 그 뼈의 각을 용수철로 늦게 따라가게"""
    N=int(round(dur*fps))+1;ov=4;M=(N-1)*ov+1;ts=np.linspace(0,dur,M);A=[fn(t) for t in ts];out={};P=[];
    for b in rig.order:
        e=np.array([np.asarray(a.get(b,{}).get('e',(0,0,0)) if isinstance(a.get(b,{}),dict) else a[b],float) for a in A]);tr=np.array([np.asarray(a.get(b,{}).get('t',(0,0,0)) if isinstance(a.get(b,{}),dict) else (0,0,0),float) for a in A]);sc=np.array([np.ones(3)*np.asarray(a.get(b,{}).get('s',1.) if isinstance(a.get(b,{}),dict) else 1.,float) for a in A])
        if b in lag:
            f,z=lag[b][:2]
            if loop:y=spring(e[:-1],dur/(M-1),f,z,0,True);e=np.vstack([y,y[:1]])
            else:
                y=spring(e,dur/(M-1),f,z)
                if len(lag[b])<3:k=smooth((ts-(dur-.16))/.16)[:,None];y=y*(1-k)+e*k
                e=y
        e,tr,sc=e[::ov],tr[::ov],sc[::ov];Q=np.array([m2q(E(*x)) for x in e])
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        if loop:Q[-1]=Q[0];tr[-1]=tr[0];sc[-1]=sc[0]
        off=rig.J[b]-(rig.J[rig.P[b]] if rig.P[b] else 0)
        # 모든 동작이 모든 뼈 값을 갖는다(동작이 바뀔 때 어긋나지 않게)
        out[b]=(tr+off,Q,sc if b in getattr(rig,'scaled',()) else None)
    return (np.linspace(0,dur,N),out)
def world(rig,clip,i):
    """i 째 칸의 뼈 행렬(4x4, 쉬는 자세 → 지금)"""
    from mo import q2m
    _,o=clip;W={}
    for b in rig.order:
        T,Q,Sc=o[b];m=np.eye(4);m[:3,:3]=q2m(Q[i])*(Sc[i] if Sc is not None else 1.);m[:3,3]=T[i];W[b]=W[rig.P[b]]@m if rig.P[b] else m
    R={}
    for b in rig.order:n=np.eye(4);n[:3,3]=-rig.J[b];R[b]=W[b]@n
    return R
def skin(rig,clip,i,P,Wm):
    R=world(rig,clip,i);H=np.c_[P,np.ones(len(P))];o=np.zeros((len(P),3))
    for j,b in enumerate(rig.order):
        w=Wm[:,j]
        if w.any():o+=w[:,None]*(H@R[b].T)[:,:3]
    return o
def wmat(rig,W):
    ix=rig.idx();m=np.zeros((len(W),len(ix)))
    for i,q in enumerate(W):
        for b,v in q.items():m[i,ix[b]]+=v
    return m/m.sum(1,keepdims=True)
def floor(rig,clip,P,Wm,root,lim=-.008,win=3):
    """쓰러질 때 바닥을 뚫는 만큼 root 뼈를 들어 준다(칸마다, 부드럽게)"""
    t,o=clip;lo=np.array([max(0,lim-skin(rig,clip,i,P,Wm)[:,1].min()) for i in range(len(t))]);lo=np.array([lo[max(0,i-win):i+win+1].max() for i in range(len(lo))]);k=np.hanning(2*win+1)[1:-1];lo=np.convolve(np.pad(lo,len(k)//2,'edge'),k/k.sum(),'valid');T=o[root][0].copy();T[:,1]+=lo;o[root]=(T,)+o[root][1:];return lo.max()
