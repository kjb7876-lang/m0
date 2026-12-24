"""원화를 고쳐 새 자세 그림을 만들 때 쓰는 도구. 그림은 모두 1024×1024×4 (0~255, float32), 각도는 화면에서 시계 방향이 +"""
import math,numpy as np,cv2,prep
def cell(N,k,i):return np.asarray(prep.cell(N,k,i)).astype(np.float32)
def aff(im,M):
    al=im[...,3:]/255;pm=np.dstack([im[...,:3]*al,im[...,3:]]);u=cv2.warpAffine(pm,np.float32(M),(1024,1024),flags=cv2.INTER_CUBIC);k=np.maximum(u[...,3:]/255,1e-3);return np.dstack([np.clip(u[...,:3]/k,0,255),np.clip(u[...,3:],0,255)]).astype(np.float32)
def rot(th,src,dst,sx=1.,sy=1.,flip=False):
    """src 점을 dst 로 옮기며 th 만큼 돌리고 줄인다(flip 이면 먼저 좌우를 뒤집는다)"""
    c,s=math.cos(math.radians(th)),math.sin(math.radians(th));R=np.array([[sx,0],[0,sy]])@np.array([[c,-s],[s,c]])
    if flip:R=R@np.array([[-1.,0],[0,1.]])
    return np.c_[R,np.array(dst,float)-R@np.array(src,float)]
def over(a,b):
    """a 를 b 위에 얹는다"""
    ta=a[...,3:]/255;tb=b[...,3:]/255;o=ta+tb*(1-ta);return np.dstack([(a[...,:3]*ta+b[...,:3]*tb*(1-ta))/np.maximum(o,1e-3),o*255]).astype(np.float32)
def keep(im,polys,soft=1.2):
    m=np.zeros((1024,1024),np.uint8)
    for p in polys:cv2.fillPoly(m,[np.int32(np.round(p))],255)
    m=cv2.GaussianBlur(m.astype(np.float32),(0,0),soft) if soft else m.astype(np.float32);o=im.copy();o[...,3]=im[...,3]*m/255;return o
def wipe(im,polys,soft=1.2):
    m=np.zeros((1024,1024),np.uint8)
    for p in polys:cv2.fillPoly(m,[np.int32(np.round(p))],255)
    m=cv2.GaussianBlur(m.astype(np.float32),(0,0),soft) if soft else m.astype(np.float32);o=im.copy();o[...,3]=im[...,3]*(1-m/255);return o
def light(im,k):o=im.copy();o[...,:3]=np.clip(o[...,:3]*k,0,255);return o
def pt(M,q):return [tuple(float(x) for x in np.asarray(M)@np.array([a,b,1.])) for a,b in q]

from scipy.interpolate import PchipInterpolator,LinearNDInterpolator
class Warp:
    """몸의 세로축을 따라 휘기: 높이마다 (y, 기울기, 가로 배율, 세로 배율). 기울기 + = 내려갈수록 오른쪽. x0,yh 는 제자리에 두는 골반. x0 이 [(y, x)…] 이면 원화의 몸 가운데 줄이 곧지 않은 것이다(그 줄을 곧게 편 뒤 휜다)"""
    def __init__(s,x0,yh,K,at=None,hw=260):
        s.hw=hw
        K=np.array(K,float);y=np.arange(1025.);f=lambda j:PchipInterpolator(K[:,0],K[:,j])(np.clip(y,K[0,0],K[-1,0]));P9=None if np.ndim(x0)==0 else np.array(x0,float);s.ax=np.full(1025,float(x0)) if P9 is None else PchipInterpolator(P9[:,0],P9[:,1])(np.clip(y,P9[0,0],P9[-1,0]));x0=s.ax[yh];s.x0=int(x0);a=np.radians(f(1));s.w=f(2);l=f(3);s.a=a
        cx=np.concatenate([[0],np.cumsum((np.sin(a)*l)[:-1])]);cy=np.concatenate([[0],np.cumsum((np.cos(a)*l)[:-1])]);X,Y=at or (x0,yh);s.cx=cx-cx[yh]+X;s.cy=cy-cy[yh]+Y
    def f(s,p):
        x,y=np.asarray(p[0],float),np.asarray(p[1],float);g=lambda q:np.interp(y,np.arange(1025.),q);d=(x-g(s.ax))*g(s.w);a=g(s.a);return g(s.cx)+d*np.cos(a),g(s.cy)-d*np.sin(a)
    def im(s,b):
        gy,gx=np.mgrid[40:1000:16,max(0,s.x0-s.hw):min(1024,s.x0+s.hw+1):16];X,Y=s.f((gx,gy));L=LinearNDInterpolator(np.c_[X.ravel(),Y.ravel()],np.c_[gx.ravel(),gy.ravel()],fill_value=-9);y,x=np.mgrid[0:1024:4,0:1024:4];q=L(np.c_[x.ravel(),y.ravel()]).reshape(256,256,2).astype(np.float32)
        u=np.float32([[4,0,0],[0,4,0]]);ok=cv2.warpAffine((q[...,0]>=0).astype(np.float32),u,(1024,1024),flags=cv2.INTER_LINEAR)>.999;q=cv2.warpAffine(q,u,(1024,1024),flags=cv2.INTER_LINEAR,borderValue=(-9,-9));q[~ok]=-9;pm=np.dstack([b[...,:3]*(b[...,3:]/255),b[...,3:]]).astype(np.float32);o=cv2.remap(pm,q[...,0],q[...,1],cv2.INTER_CUBIC,borderValue=0);al=np.clip(o[...,3:],0,255);return np.dstack([np.clip(o[...,:3]/np.maximum(al/255,1e-3),0,255),np.where(al>6,al,0)]).astype(np.float32)
def xf(j,w):
    """휜 그림(Warp)이나 옮긴 그림(2×3 행렬)에 맞춰 관절 표도 같은 셈으로 옮긴다"""
    f=(lambda p:tuple(float(x) for x in w.f(p))) if hasattr(w,'f') else (lambda p:tuple(float(x) for x in np.asarray(w)@np.array([p[0],p[1],1.])))
    def g(v):return None if v is None else f(v) if isinstance(v[0],(int,float)) else [g(x) for x in v]
    return {k:(g(v) if k in('hip','waist','chest','neck','top','R','L','W','Wb','hem','cp') else {n:tuple(g(q)) for n,q in v.items()} if k=='xb' else v) for k,v in j.items()}


from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
def along(path,step=1.):
    """꺾은선 → 매끄러운 줄 위의 고른 간격 점과 방향"""
    P=np.array(path,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];cs=CubicSpline(s,P) if len(P)>2 else (lambda u,k=0:P[0]+(P[1]-P[0])*np.asarray(u)[:,None]/s[-1] if k==0 else np.repeat((P[1]-P[0])[None]/s[-1],len(u),0));u=np.arange(0,s[-1]+.25,.5);q=cs(u);L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.interp(np.arange(0,L[-1],step),L,u);d=cs(t,1);return cs(t),d/np.maximum(np.linalg.norm(d,axis=1),1e-6)[:,None]
def unroll(a,path,hw=30):
    """원화 속 휜 줄(사슬, 끈)을 곧게 편 띠"""
    q,d=along(path);v=np.arange(-hw,hw+1)[:,None];X=q[None,:,0]-v*d[None,:,1];Y=q[None,:,1]+v*d[None,:,0];pm=np.dstack([a[...,:3]*(a[...,3:]/255),a[...,3:]]).astype(np.float32);o=cv2.remap(pm,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC);k=np.maximum(o[...,3:]/255,1e-3);return np.dstack([np.clip(o[...,:3]/k,0,255),np.clip(o[...,3:],0,255)])
def rope(strip,path,tile,end,s=1.):
    """곧게 편 띠를 줄 path 를 따라 이어 그린다. tile=(시작, 끝) 되풀이할 한 마디, end=(시작, 끝) 끝 고리. 길이에 맞춰 마디 수를 정하므로 늘어나지 않는다. s 굵기 배율"""
    q,d=along(path);n=len(q);hw=(strip.shape[0]-1)/2;le=(end[1]-end[0])*s;lt=(tile[1]-tile[0])*s;m=max(1,round((n-le)/lt));k=(n-le)/(m*lt);x0,y0=np.floor(q.min(0)-hw*s-2).astype(int);x1,y1=np.ceil(q.max(0)+hw*s+2).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,1023),min(y1,1023);yy,xx=np.mgrid[y0:y1+1,x0:x1+1].astype(np.float32);D,i=cKDTree(q).query(np.c_[xx.ravel(),yy.ravel()],distance_upper_bound=hw*s+1);ok=i<n;i=np.where(ok,i,0);r=np.c_[xx.ravel(),yy.ravel()]-q[i];al=(r*d[i]).sum(1);of=-r[:,0]*d[i,1]+r[:,1]*d[i,0];u=i+al;ok&=np.abs(al)<2.5
    U=np.where(u<n-le,tile[0]+np.mod(np.maximum(u,0)/k,lt)/s,end[0]+(u-(n-le))/s);V=of/s+hw;pm=np.dstack([strip[...,:3]*(strip[...,3:]/255),strip[...,3:]]).astype(np.float32);g=xx.shape;c=cv2.remap(pm,U.reshape(g).astype(np.float32),V.reshape(g).astype(np.float32),cv2.INTER_CUBIC);c[~ok.reshape(g)]=0;kk=np.maximum(c[...,3:]/255,1e-3);o=np.zeros((1024,1024,4),np.float32);o[y0:y1+1,x0:x1+1]=np.dstack([np.clip(c[...,:3]/kk,0,255),np.clip(c[...,3:],0,255)]);return o
