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

def seg2(a,b,c,d):
    """a→b 토막을 c→d 자리로 옮기는 닮은꼴 변환(크기와 각도를 함께 맞춘다)"""
    a,b,c,d=[np.array(x,float) for x in(a,b,c,d)];u=complex(*(b-a));w=complex(*(d-c));z=w/u;R=np.array([[z.real,-z.imag],[z.imag,z.real]]);return np.c_[R,c-R@a]
def limb(src,poly,a,b,c,d,up=None,w=26):
    """PIECE 값으로 쓴다: 옷자락에 가려져 발목 아래만 보이는 다리에, 다른 원화 src 의 온전한 다리(다각형 poly, 무릎 a, 발목 b)를 무릎 c, 발목 d 자리에 맞춰 이어 붙인다. up: 허벅지 위쪽 끝(옷 속에서 비지 않게 그 자리까지 같은 결로 잇는다)"""
    import bk
    def f(B,v,p,own9,o):
        A=B.art(v).astype(np.float32);t=aff(keep(B.art(src).astype(np.float32),[poly],.8),seg2(a,b,c,d));q=A.copy();q[...,3]*=own9;im=over(q,t);return dict(art=im,own=im[...,3]>90,hole=None,under=() if up is None else [bk.quad(up,c,w*B.J[v]['PX']/400,w*B.J[v]['PX']/400)],dark=.8,fade=60.)
    return f

def reach(src,a0,a1,p0,p1,s0,s1,wd=1.,soft=0.):
    """원화 src(팔만 남긴 그림)의 축 a0→a1 을 p0→p1 로 뻗는다. 손으로 갈수록 s0 : s1 의 비로 커져, 보는 쪽으로 다가오는 팔이 된다. soft>0 이면 뿌리 쪽을 부드럽게 흐려 옷에 묻는다"""
    h,w=src.shape[:2];a=np.float32(a0);e=np.float32(a1)-a;U=float(np.hypot(*e));e/=U;b=np.float32(p0);d=np.float32(p1)-b;D=float(np.hypot(*d));d/=D
    r=D/(U*(s0+s1)/2);s0,s1=s0*r,s1*r;k=(s1-s0)/U or 1e-6;Y,X=np.mgrid[0:h,0:w].astype(np.float32);l=(X-b[0])*d[0]+(Y-b[1])*d[1];c=-(X-b[0])*d[1]+(Y-b[1])*d[0]
    q=np.maximum(s0*s0+2*k*l,1e-3);u=(np.sqrt(q)-s0)/k;s=np.maximum(s0+k*u,.2);c=c/(s*wd);al=src[...,3:]/255.;pm=np.dstack([src[...,:3]*al,src[...,3:]]).astype(np.float32)
    o=cv2.remap(pm,(a[0]+u*e[0]-c*e[1]).astype(np.float32),(a[1]+u*e[1]+c*e[0]).astype(np.float32),cv2.INTER_LINEAR,borderValue=0);o[...,:3]=o[...,:3]/np.maximum(o[...,3:]/255.,1e-3)
    o[l<-20*s0]=0
    if soft:o[...,3]*=np.clip((l+soft)/(2*soft),0,1)
    return np.clip(o,0,255)
