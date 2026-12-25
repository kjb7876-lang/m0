"""뒷모습(B)·앞모습(F)·내려앉은 옷(K) 그림 짜기: 원화 네 장의 천 조각만으로 겹쳐 만든다. 층마다 따로 저장(art/B_body.png …)"""
from paths27 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
import numpy as np,cv2
from PIL import Image
from gcut import *
from piece import poly,dense,quilt
A=ART9+'/';_a={}
def art(v):
    if v not in _a:_a[v]=np.array(Image.open(A+v+'.png').convert('RGBA')).astype(np.float32)
    return _a[v]
class Lay:
    """빈 판. im: 색(곱하지 않은 값), al: 0~1"""
    def __init__(s,W=760,H=900):s.W,s.H=W,H;s.c=np.zeros((H,W,3),np.float32);s.a=np.zeros((H,W),np.float32)
    def over(s,c,a,shadow=0.,sd=(0,9),sr=7.):
        """위에 얹기. shadow: 밑에 깔린 천에 지는 그늘"""
        if shadow:
            M=np.float32([[1,0,sd[0]],[0,1,sd[1]]]);sh=cv2.GaussianBlur(cv2.warpAffine(a,M,(s.W,s.H)),(0,0),sr);s.c*=(1-shadow*np.clip(sh*1.15,0,1))[...,None]
        o=a+s.a*(1-a);s.c=(c*a[...,None]+s.c*(s.a*(1-a))[...,None])/np.maximum(o,1e-4)[...,None];s.a=o
    def save(s,n):Image.fromarray(np.dstack([np.clip(s.c,0,255),np.clip(s.a,0,1)*255]).round().astype(np.uint8),'RGBA').save(A+n+'.png')
    def bg(s,b=(96,112,140)):return s.c*s.a[...,None]+np.array(b,np.float32)*(1-s.a[...,None])
def jag(P,sh,n=9,dep=26,seed=0,ax=(0,1)):
    """아래 가장자리를 찢긴 천처럼: 결 방향(ax)으로 깊이가 들쭉날쭉한 쐐기를 파낸다"""
    m=poly(dense(P),sh);rs=np.random.RandomState(seed);ys,xs=np.where(m>.5);d=np.array(ax,float);d/=np.linalg.norm(d);e=np.array([-d[1],d[0]]);u=xs*e[0]+ys*e[1];t=xs*d[0]+ys*d[1];u0,u1=u.min(),u.max();k=np.linspace(u0,u1,int((u1-u0))+2);bot=np.full(len(k),-1e9);i=np.clip(np.searchsorted(k,u),0,len(k)-1);np.maximum.at(bot,i,t);bot=np.where(bot<-1e8,np.interp(k,k[bot>-1e8],bot[bot>-1e8]),bot);bot=cv2.GaussianBlur(bot[None].astype(np.float32),(0,0),3.)[0]
    c=np.sort(rs.uniform(u0,u1,n));h=np.zeros(len(k))
    c=np.r_[u0,c,u1]
    for a,b in zip(c[:-1],c[1:]):   # 두 골 사이가 한 가닥: 끝이 뾰족하고 길이가 저마다 다르다
        q=(k>=a)&(k<=b);x=(k[q]-a)/max(b-a,1e-3);pk=rs.uniform(.3,.7);w=np.where(x<pk,x/pk,(1-x)/(1-pk));h[q]=dep*(rs.uniform(.25,1.)*np.clip(w,0,1)**.75-1.)
    h+=cv2.GaussianBlur(rs.randn(1,len(k)).astype(np.float32),(0,0),1.2)[0]*dep*.12
    Y,X=np.mgrid[0:sh[0],0:sh[1]];U=X*e[0]+Y*e[1];T=X*d[0]+Y*d[1];lim=np.interp(U.ravel(),k,bot+h).reshape(sh);return m*np.clip(lim-T+.5,0,1)
def cut(v,P,fade=(0,0),jg=None,ax=(0,1),er=0,round_=True):
    """원화 v 에서 다각형 P 를 떼어 낸다. fade=(위쪽 풀림 칸, 방향)"""
    a=art(v);sh=a.shape[:2];m=(jag(P,sh,ax=ax,**jg) if jg else poly(dense(P) if round_ else P,sh))*np.clip(a[...,3]/255*1.15-.08,0,1)
    if fade[0]:
        d=np.array(ax,float);d/=np.linalg.norm(d);Y,X=np.mgrid[0:sh[0],0:sh[1]];T=X*d[0]+Y*d[1];p=np.array(P,float)@d;m=m*np.clip((T-p.min()-fade[1])/fade[0],0,1)
    return a[...,:3].copy(),m
def warp(c,m,L,src,dst,s=1.,rot=0.,flip=False,sy=None):
    """src 점이 dst 로 가게(칸), 크기 s, 돌림 rot(도, 시계 반대), flip 좌우 뒤집기"""
    sy=s if sy is None else sy;t=np.radians(-rot);R=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]])@np.diag([-s if flip else s,sy]);o=np.array(dst,float)-R@np.array(src,float);M=np.float32(np.c_[R,o]);k=dict(flags=cv2.INTER_AREA if s<.7 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
    p=cv2.warpAffine(c*m[...,None],M,(L.W,L.H),**k);a=np.clip(cv2.warpAffine(m,M,(L.W,L.H),**k),0,1);return np.clip(p/np.maximum(a,1e-3)[...,None],0,255),a
def edge(c,a,w=2.2,k=.55):
    """얹는 조각 둘레를 먹빛으로 살짝 누른다"""
    d=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5);return c*(1-k*np.clip(1-d/w,0,1))[...,None]
def gold(c,lo=1.25,hi=105.):
    """금빛·흰 뼈 빛을 천 빛으로 가라앉힌다"""
    L=c.mean(-1,keepdims=True);r=c[...,0:1]/np.maximum(c[...,2:3],1);w=np.clip((r-lo)/.35,0,1)*np.clip((L-24)/25,0,1);c=c*(1-w)+np.minimum(L*.62,52)*np.array([1.0,1.02,.98],np.float32)*w
    L=c.mean(-1,keepdims=True);q=np.where(L>hi,hi+(L-hi)*.18,L);return c*q/np.maximum(L,1)
def tone(c,g=1.,t=(1,1,1)):return np.clip(c*g*np.array(t,np.float32),0,255)
