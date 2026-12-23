"""R1590 원화 조각 뜨기: 원화 위에 가운데 줄과 폭을 그으면 그 띠를 곧게 펴서(붓질 그대로) 깃털·비늘·천 조각 그림으로 만든다."""
import numpy as np, cv2
from PIL import Image
def spline(P,n):
    P=np.asarray(P,float);m=len(P);t=np.linspace(0,m-1,max(n,2)*4);i=np.clip(np.floor(t).astype(int),0,m-2);f=(t-i)[:,None]
    g=lambda j:P[np.clip(j,0,m-1)];a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    a=np.where((i==0)[:,None],2*b-c,a);d=np.where((i==m-2)[:,None],2*c-b,d)
    Q=.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-3*c+d-a)*f**3)
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q[:,:2],axis=0),axis=1))];u=np.linspace(0,s[-1],n)
    return np.stack([np.interp(u,s,Q[:,k]) for k in range(Q.shape[1])],1),s[-1]
class Art:
    def __init__(s,path,cs=None,k=0):
        a=Image.open(path).convert('RGBA');
        if cs:a=a.crop((k*cs,0,k*cs+cs,cs))
        a=np.asarray(a).astype(np.float32);s.rgb=a[...,:3];s.al=a[...,3]
        # 투명한 바깥으로 가장자리 색을 번지게(회색 테 방지)
        from scipy.ndimage import distance_transform_edt as edt
        i=edt(s.al<200,return_distances=False,return_indices=True);s.fill=s.rgb[i[0],i[1]]
    def strip(s,pts,size,pad=0.):
        """pts: [(x,y,왼폭,오른폭)..]. 왼쪽 = 진행 방향의 왼손 쪽. → (H,W,3) 색, (H,W) 알파"""
        W,H=size;Q,L=spline(pts,H);C=Q[:,:2];T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9
        N=np.stack([-T[:,1],T[:,0]],1)  # 화면 좌표(y 아래)에서 진행 방향 오른쪽... (0,1) 진행이면 N=(-1,0)=왼쪽
        u=(np.arange(W)+.5)/W;wl=Q[:,2:3];wr=Q[:,3:4];o=wl*(1-u)-wr*u   # +N 방향 = 화면 왼쪽(아래로 갈 때)
        x=C[:,0:1]+N[:,0:1]*o;y=C[:,1:2]+N[:,1:2]*o
        sc=max(1.,L/H*.9)
        src=s.fill if sc<1.3 else cv2.GaussianBlur(s.fill,(0,0),sc*.45)
        c=cv2.remap(src,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
        a=cv2.remap(s.al,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
        return np.clip(c,0,255),a,L
def lum(c):return c@np.array([.299,.587,.114],np.float32)
def even(c,m,target=100.,k=.6,sig=.35,sat=1.,con=1.):
    """큰 밝기 기울기를 덜고 평균 밝기를 맞춘다(붓질 결은 그대로). m 0..1"""
    L=lum(c);H,W=L.shape;sg=max(2.,sig*W);w=cv2.GaussianBlur(m.astype(np.float32),(0,0),sg)+1e-3;low=cv2.GaussianBlur((L*m).astype(np.float32),(0,0),sg)/w
    mean=(L*m).sum()/(m.sum()+1e-3);g=(np.maximum(mean,6)/np.maximum(low,6))**k*(target/max(mean,6))
    o=c*np.clip(g,.3,6.)[...,None];l2=lum(o)[...,None];o=l2+(o-l2)*sat
    if con!=1:o=target+(o-target)*con
    return np.clip(o,0,255)
def sharpen(c,a=.5,s=1.):return np.clip(c+(c-cv2.GaussianBlur(c,(0,0),s))*a,0,255)
