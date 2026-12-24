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
