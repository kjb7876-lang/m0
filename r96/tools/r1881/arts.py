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
