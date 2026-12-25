"""원화 투영 물감 — 보는 방향(돌기, 눈높이)마다 원화에서 부위를 오려(가려진 자리는 가까운 결로 메움) 면 방향에 따라 이어 칠한다.
옆 원화는 머리가 우리 쪽으로 30도 돌아선 그림이라 카메라도 그만큼 돌려 놓는다. 왼쪽(+X) 면은 거울로 비춰 칠한다."""
import math,numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt
from lib import Paint,nz
from swt import mp
K=4
class View:
    def __init__(s,art,yaw,pitch,mirror=False):
        s.art=art;s.L={};s.mirror=mirror;a,b=math.radians(yaw),math.radians(pitch);h=np.array([math.sin(a),0,math.cos(a)]);s.r=np.array([math.cos(a),0,-math.sin(a)]);s.u=np.array([0,math.cos(b),0])-h*math.sin(b);s.w=h*math.cos(b)+np.array([0,math.sin(b),0])
    def lay(s,name,keep,cut=(),box=None,soft=14,patch=None):
        m=np.zeros(s.art.al.shape,np.uint8);f=lambda q,v:cv2.fillPoly(m,[np.round(np.array([mp(*a) for a in q],float)).astype(np.int32)],v)
        for q in keep:f(q,255)
        for q in cut:f(q,0)
        m[s.art.al<205]=0;m=cv2.erode(m,np.ones((3,3),np.uint8));ok=m>0;i=edt(~ok,return_distances=False,return_indices=True);d=edt(~ok);c=s.art.rgb[i[0],i[1]];w=np.clip((d-3)/soft,0,.8)[...,None];c=c*(1-w)+cv2.GaussianBlur(c,(0,0),3.)*w
        if patch:   # 가려진 넓은 자리는 번진 색 대신 옆의 진짜 천 무늬를 옮겨 메운다
            yy,xx=np.indices(ok.shape);y1=np.clip(yy+patch[1],0,ok.shape[0]-1);x1=np.clip(xx+patch[0],0,ok.shape[1]-1);k=cv2.GaussianBlur((ok[y1,x1]&(d>2)).astype(np.float32),(0,0),2.)[...,None]*np.clip((d-1)/6,0,1)[...,None];c=c*(1-k)+c[y1,x1]*k
        b=cv2.resize(c,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4);b=np.clip(b+(b-cv2.GaussianBlur(b,(0,0),2.4))*.45,0,255).astype(np.float32);y,x=np.where(ok);s.L[name]=(b,(mp(box[0],0)[0],mp(box[1],0)[0],mp(0,box[2])[1],mp(0,box[3])[1]) if box else (np.percentile(x,1),np.percentile(x,99),np.percentile(y,1),np.percentile(y,99)),ok)
    def flat(s,q,n=None):
        """자리(와 법선) → 그림 가로·세로(m), 마주 보는 정도"""
        if s.mirror:   # 1 = 왼쪽(+X)을 비춤, 2 = 오른쪽(-X)을 비춤
            k=np.where(q[...,0]>0,-1.,1.)*(1 if s.mirror==1 else -1);q=q*np.stack([k,np.ones_like(k),np.ones_like(k)],-1)
            if n is not None:n=n*np.stack([k,np.ones_like(k),np.ones_like(k)],-1)
        return q@s.r,-(q@s.u),(None if n is None else n@s.w)
def at(b,x,y):return cv2.remap(b,((np.asarray(x)+.5)*K-.5).astype(np.float32),((np.asarray(y)+.5)*K-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def texpos(P,H,W):
    nv,nu=P.shape[:2];yy=((np.arange(H)+.5)/H*(nv-1)).astype(np.float32);xx=((np.arange(W)+.5)/W*(nu-1)).astype(np.float32);return cv2.remap(P.astype(np.float32),np.tile(xx[None],(H,1)),np.tile(yy[:,None],(1,W)),cv2.INTER_LINEAR)
def fit(parts,views,name,q=1):
    """부위 묶음의 투영 상자를 오린 자리의 상자에 맞춘다 → 방향마다 (배율 x, 옮김 x, 배율 y, 옮김 y)"""
    Q=np.vstack([p['P'].reshape(-1,3) for p in parts]);T={}
    for v,V in views.items():
        if name not in V.L:continue
        b=V.L[name][1];x,y,_=V.flat(Q);a=[]
        for c,(lo,hi) in ((x,b[:2]),(y,b[2:])):m,M=np.percentile(c,q),np.percentile(c,100-q);k=(hi-lo)/max(M-m,1e-4);a+=[k,lo-k*m]
        T[v]=a
    return T
def orth(p,views,name,T,g=1.,ao=.6,top=.35,pw=3.,fn=None,bias={},tint=(1,1,1)):
    P,N=p['P'],p['N']
    def f(o,H,W,hm,wm,r):
        q=texpos(P,H,W);n=nz(texpos(N,H,W));s=c=0
        for v,(a,b,d,e) in T.items():
            x,y,w=views[v].flat(q,n);k=(np.clip(w,0,1)[...,None]**pw+2e-3)*bias.get(v,1.);c=c+k*at(views[v].L[name][0],x*a+b,y*d+e);s=s+k
        c=c/s*g*np.array(tint,np.float32);return np.clip(fn(c,q,n,H,W) if fn else c,0,255)
    return Paint('leg1',fn=f,grain=0,ao=ao,top=top)
