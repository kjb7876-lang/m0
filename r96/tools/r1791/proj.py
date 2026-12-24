"""원화 투영 물감 — 부위마다 원화의 앞·옆·뒤 그림에서 그 부위만 오려(가려진 자리는 가까운 결로 메움) 면 방향에 따라 이어 칠한다.
부위의 투영 상자를 오린 자리의 상자에 맞추므로 모양이 조금 어긋나도 그림이 밀리지 않는다."""
import numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt
from lib import Paint,nz
K=4
class View:
    """한 방향 원화. k,o = 크게 본 그림 좌표 → 원화 화소 (x/k+o)"""
    def __init__(s,art,k,o):s.art=art;s.k=k;s.o=np.array(o,float);s.L={}
    def px(s,q):return np.array(q,float)/s.k+s.o
    def mask(s,keep,cut=()):
        m=np.zeros(s.art.al.shape,np.uint8)
        for q in keep:cv2.fillPoly(m,[np.round(s.px(q)).astype(np.int32)],255)
        for q in cut:cv2.fillPoly(m,[np.round(s.px(q)).astype(np.int32)],0)
        m[s.art.al<205]=0;return m>0
    def lay(s,name,keep,cut=(),box=None):
        ok=s.mask(keep,cut);i=edt(~ok,return_distances=False,return_indices=True);d=edt(~ok);c=s.art.rgb.astype(np.float32)[i[0],i[1]];w=np.clip((d-3)/14,0,.8)[...,None];c=c*(1-w)+cv2.GaussianBlur(c,(0,0),3.)*w
        b=cv2.resize(c,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4);b=np.clip(b+(b-cv2.GaussianBlur(b,(0,0),2.4))*.45,0,255).astype(np.float32);y,x=np.where(ok);bb=box or (np.percentile(x,1),np.percentile(x,99),np.percentile(y,1),np.percentile(y,99));s.L[name]=(b,bb,ok);return s
def at(b,x,y):return cv2.remap(b,((np.asarray(x)+.5)*K-.5).astype(np.float32),((np.asarray(y)+.5)*K-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def texpos(P,H,W):
    nv,nu=P.shape[:2];yy=((np.arange(H)+.5)/H*(nv-1)).astype(np.float32);xx=((np.arange(W)+.5)/W*(nu-1)).astype(np.float32);return cv2.remap(P.astype(np.float32),np.tile(xx[None],(H,1)),np.tile(yy[:,None],(1,W)),cv2.INTER_LINEAR)
def flat(q,v,px):
    """세 방향 투영(원화 화소 단위, 원점은 아무 데나). 원화는 약 8도 내려다본 그림"""
    x,y,z=q[...,0],q[...,1],q[...,2]
    return (z/px,-y/px) if v=='S' else (x/px,-(y*.99-z*.14)/px) if v=='F' else (x/px,-(y*.99+z*.14)/px)
def fit(parts,views,name,px,only=None):
    """부위 묶음 → 방향마다 (배율 x, 옮김 x, 배율 y, 옮김 y)"""
    Q=np.vstack([p['P'].reshape(-1,3) for p in parts]);T={}
    for v,V in views.items():
        if name not in V.L:continue
        b=V.L[name][1];u,w=flat(Q,v,px);a=[]
        for c,(lo,hi) in ((u,b[:2]),(w,b[2:])):
            m,M=np.percentile(c,1),np.percentile(c,99);k=(hi-lo)/max(M-m,1e-3);a+=[k,lo-k*m]
        T[v]=a
    return T
def orth(p,views,name,T,px,g=1.,ao=.6,top=.35,pw=2.2,fn=None,bias=(1.,1.,1.),tint=(1,1,1)):
    P,N=p['P'],p['N']
    def f(o,H,W,hm,wm,r):
        q=texpos(P,H,W);n=nz(texpos(N,H,W));w={'S':np.abs(n[...,0])*bias[0]+.12*np.abs(n[...,1]),'F':np.maximum(n[...,2],0)*bias[1]+.03,'B':np.maximum(-n[...,2],0)*bias[2]+.03};s=0;c=0
        for v,(a,b,d,e) in T.items():
            x,y=flat(q,v,px);k=w[v][...,None]**pw+1e-4;c=c+k*at(views[v].L[name][0],x*a+b,y*d+e);s=s+k
        c=c/s*g*np.array(tint,np.float32);return np.clip(fn(c,q,n,H,W) if fn else c,0,255)
    return Paint('bk1',fn=f,grain=0,ao=ao,top=top)
def fringe(view,name_ok,path,lean,reach,n,thr=150,gap=5,minl=1.5):
    """윤곽을 따라 바깥으로(lean 도 기울여) 뻗은 가지 끝까지의 길이. path = 원화 화소 꺾은선. → (바탕점 n×2, 끝점 n×2)"""
    p=np.array(path,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.linspace(0,s[-1],n);C=np.stack([np.interp(t,s,p[:,i]) for i in (0,1)],1);T=nz(np.gradient(C,axis=0));Nn=np.stack([T[:,1],-T[:,0]],1);a=np.radians(np.interp(np.linspace(0,1,n),np.linspace(0,1,len(np.atleast_1d(lean))),np.atleast_1d(lean)));D=Nn*np.cos(a)[:,None]+T*np.sin(a)[:,None];E=C.copy()
    for i in range(n):
        l=0;miss=0
        for k in np.arange(0,reach,.5):
            q=C[i]+D[i]*k;x,y=int(round(q[0])),int(round(q[1]))
            if name_ok[y,x]:l=k;miss=0
            else:
                miss+=.5
                if miss>gap:break
        E[i]=C[i]+D[i]*max(minl,l)
    return C,E
