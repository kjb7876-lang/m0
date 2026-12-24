"""원화 다듬기: 게임 그림(칸 388·384)을 두 배로 키우며 번진 붓질의 가장자리를 다시 모아(기울기 쪽으로 당기기) 또렷하게 한다. 새 무늬를 만들지 않고 있는 색만 옮긴다.
S·SR·SA = p4·p1·p2 를 좌우로 뒤집은 것(오른쪽을 봄), P = p3 그대로, B = mvup0 의 밝기·빛깔을 p4 에 맞춘 것"""
from paths26 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from gcut import *
R='/home/user/m0/r96/runtime-text/assets/'
def edge(a,lo=60,hi=130):
    """거의 비치는 점의 튄 색만 가까운 속 색으로 바꾼다(반쯤 비치는 머리카락은 제 색 그대로)"""
    c=a[...,:3].copy();ok=a[...,3]>hi;i=edt(~ok,return_distances=False,return_indices=True);k=np.clip((hi-a[...,3:4])/(hi-lo),0,1);return c*(1-k)+cv2.GaussianBlur(c[i[0],i[1]],(0,0),.8)*k
def up2(im):
    a=np.asarray(im.convert('RGBA')).astype(np.float32);al=a[...,3:]/255;c=edge(a);H,W=al.shape[:2]
    big=lambda x:cv2.resize(x,(W*2,H*2),interpolation=cv2.INTER_CUBIC)
    C=big(c);A=big(al[...,0])
    # 되비춤: 줄이면 원화와 똑같아지게 두 번 되돌린다(번짐이 준다)
    for _ in range(3):
        d=c-cv2.resize(C,(W,H),interpolation=cv2.INTER_AREA);C=C+big(d)*.9;d=al[...,0]-cv2.resize(A,(W,H),interpolation=cv2.INTER_AREA);A=A+big(d)*.9
    return np.clip(C,0,255),np.clip(A,0,1)
def warp(C,k=.06,s=1.,m=.5):
    """가장자리 모으기: 밝기 기울기의 봉우리 쪽으로 색을 조금 당긴다"""
    L=C@np.array([.3,.59,.11],np.float32);gx=cv2.Sobel(L,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(L,cv2.CV_32F,0,1,ksize=3)/8;e=np.minimum(np.hypot(gx,gy),30);e=cv2.GaussianBlur(e,(0,0),s);dx=cv2.Sobel(e,cv2.CV_32F,1,0,ksize=3)/8;dy=cv2.Sobel(e,cv2.CV_32F,0,1,ksize=3)/8
    q=np.hypot(dx,dy)+1e-6;f=np.minimum(q*k,m)/q;yy,xx=np.mgrid[0:L.shape[0],0:L.shape[1]].astype(np.float32);return cv2.remap(C,xx-dx*f,yy-dy*f,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def sharp(C,s=1.15,k=.35,lim=26):
    d=C-cv2.GaussianBlur(C,(0,0),s);return np.clip(C+np.clip(d*k,-lim,lim),0,255)
def lab(c):return cv2.cvtColor(np.clip(c,0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32)
def rgb(l):return cv2.cvtColor(np.clip(l,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB).astype(np.float32)
def done(C,A):
    A=np.clip((A-.16)/.62,0,1);return np.dstack([C,A*255])
def make(f,box=None,kw=.05,mw=.42,ks=.35,flip=False,like=None):
    im=Image.open(f).convert('RGBA')
    if box:im=im.crop(box)
    C,A=up2(im);C=sharp(warp(warp(C,kw,1.,mw),kw,1.,mw),k=ks)
    if like is not None:   # 다른 장의 빛깔에 맞춘다: 밝기 분위수를 옮기고 색은 평균과 폭만
        c1,a1=like;q=lab(C);p=lab(c1);m=A>.9;n=a1>.9;u=np.linspace(0,100,41);l0=np.percentile(q[...,0][m],u);l1=np.percentile(p[...,0][n],u);L=np.interp(q[...,0],l0,l1);q[...,0]=q[...,0]*.12+L*.88
        for i in(1,2):q[...,i]=(q[...,i]-q[...,i][m].mean())*np.clip(p[...,i][n].std()/q[...,i][m].std(),.8,1.25)+p[...,i][n].mean()
        C=rgb(q)
    o=done(C,A);return o[:,::-1].copy() if flip else o
if __name__=='__main__':
    T=ART9+'/';O=lambda n,a:(Image.fromarray(np.clip(a+.5,0,255).astype(np.uint8)).save(T+n+'.png',compress_level=1),print(n,a.shape))
    s=make(R+'r104/bosses/mb-dist04-p4.webp');O('S',s[:,::-1]);O('SR',make(R+'r104/bosses/mb-dist04-p1.webp',flip=True));O('SA',make(R+'r104/bosses/mb-dist04-p2.webp',flip=True));O('P',make(R+'r104/bosses/mb-dist04-p3.webp'))
    O('B',make(R+'r974/move/mb-dist04-up.webp',(0,0,384,384),kw=.08,mw=.55,ks=.6,like=(s[...,:3],s[...,3]/255)))
