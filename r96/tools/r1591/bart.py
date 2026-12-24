"""발록 그림 조각: 사용자 원화(앞 F, 뒤 B, 비스듬히 S, 공격 앞 AF)에서 부위별 띠를 곧게 펴고, 앞뒤를 이어 한 바퀴 두르는 그림을 만든다."""
import os;from paths import ART,OUT,HERE
import numpy as np, cv2, math
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
D=os.path.join(ART,'cut','')
_c={}
def cell(n):
    if n not in _c:
        a=np.asarray(Image.open(D+n+'.png').convert('RGBA')).astype(np.float32)
        # 초록 배경 물이 든 가장자리를 걷어 낸다
        g=np.maximum(a[...,0],a[...,2]);a[...,1]=np.minimum(a[...,1],g*1.0+2);r_,b_=a[...,0],a[...,2];ol=np.clip((.62*r_-b_)/20,0,1);a[...,1]=a[...,1]*(1-ol)+np.minimum(a[...,1],r_*np.interp(r_,[150,200,240],[.46,.60,.95]))*ol;dk=np.clip((120-g)/50,0,1);a[...,1]=a[...,1]*(1-dk)+np.minimum(a[...,1],a[...,0]*.5+a[...,2]*.5)*dk;_c[n]=a   # 어두운 곳의 올리브빛도 뺀다
    return _c[n]
def samp(im,x,y):
    x=np.asarray(x,float);y=np.asarray(y,float);k=im.shape[2] if im.ndim==3 else 1
    if k==1:return map_coordinates(im,[y,x],order=1,mode='nearest')
    return np.stack([map_coordinates(im[...,i],[y,x],order=1,mode='nearest') for i in range(k)],-1)
def poly(P,n):
    """꺾은선을 길이대로 n 점으로(부드럽게)"""
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,d[-1],n)
    from scipy.interpolate import PchipInterpolator as I
    return np.stack([I(d,P[:,0])(t),I(d,P[:,1])(t)],1)
def strip(n,L,R,h,w=None,inset=5.,ext=0.):
    """두 가장자리 사이를 곧게 편다 → [h,w,4], 줄마다 (가운데, 반폭)"""
    im=cell(n);L=poly(L,h);R=poly(R,h);W=np.linalg.norm(R-L,axis=1);w=w or int(round(W.max()));u=np.linspace(0,1,w);d=(R-L)/W[:,None];A=L+d*(inset-ext);B=R-d*(inset-ext)
    X=A[:,None,0]+(B-A)[:,None,0]*u;Y=A[:,None,1]+(B-A)[:,None,1]*u
    return samp(im,X,Y),(L+R)/2,W/2
def two(n,L1,R1,L2,R2,h1,h2,**k):
    """위 마디와 아래 마디를 따로 펴서 이어 붙인다(팔꿈치·무릎 자리가 앞뒤 그림에서 같은 줄에 온다)"""
    a,ca,wa=strip(n,L1,R1,h1,**k);b,cb,wb=strip(n,L2,R2,h2,w=a.shape[1],**{q:v for q,v in k.items() if q!='w'});return np.vstack([a,b]),np.vstack([ca,cb]),np.r_[wa,wb]
def resize(a,w,h):return cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA if a.shape[0]*a.shape[1]>w*h else cv2.INTER_CUBIC)
def lava(a):
    """용암빛 정도 0~1"""
    return np.clip((a[...,0]-a[...,2]-70)/90,0,1)*np.clip((a[...,0]-120)/70,0,1)
def fill_alpha(a,thr=200):
    """비치는 곳을 가까운 색으로 메운다"""
    from scipy.ndimage import distance_transform_edt as edt
    m=a[...,3]<thr
    if m.any() and not m.all():i=edt(m,return_distances=False,return_indices=True);a=a.copy();a[...,:3]=a[i[0],i[1],:3];a[...,3]=255
    return a
def wrap(front,back,W,h=None,soft=13):
    """앞 띠와 뒤 띠를 한 바퀴 그림으로. u=(th+pi)/2pi, th 0 = 앞. 앞 그림의 오른쪽 = +X(보스 왼쪽), 뒤 그림의 오른쪽 = -X"""
    h=h or front.shape[0];front=fill_alpha(front);back=fill_alpha(back);th=(np.arange(W)+.5)/W*2*np.pi-np.pi
    f=lambda t:.5+.5*(.30*np.sin(t)+.70*t/(np.pi/2))
    def pick(im,u):
        x=np.clip(u,0,1)*(im.shape[1]-1);y=np.linspace(0,im.shape[0]-1,h);X,Y=np.meshgrid(x,y);return samp(im,X,Y)
    tf=np.clip(th,-np.pi/2,np.pi/2);A=pick(front,f(tf));tb=np.where(th>=0,np.pi-th,-np.pi-th);tb=np.clip(tb,-np.pi/2,np.pi/2);B=pick(back,1-f(tb))
    s=math.radians(soft);k=np.clip((np.abs(th)-(np.pi/2-s))/(2*s),0,1);k=(k*k*(3-2*k))[None,:,None];o=A*(1-k)+B*k
    # 옆선에서 앞뒤 밝기가 다르면 넓게 맞춘다
    return o
def wrap3(front,back,side,W,h=None,q=-1,c=78,t0=-20,t1=82,t2=-128,soft=(9,8,8)):
    """앞·뒤에 더해 바깥 옆면 그림(side)까지 셋을 이어 두른다. q -1: 바깥이 -X(보스 오른쪽), +1: 거울. c 는 옆면 그림 가운데가 놓일 각"""
    h=h or front.shape[0];F,B,S_=fill_alpha(front),fill_alpha(back),fill_alpha(side);th=(np.arange(W)+.5)/W*360-180;t=th if q<0 else -th   # 바깥을 늘 음수 쪽으로 놓고 푼다
    if q>0:F,B,S_=F[:,::-1],B[:,::-1],(S_ if True else S_)
    f=lambda a:.5+.5*(.30*np.sin(np.radians(a))+.70*a/90)
    def pick(im,u):
        x=np.clip(u,0,1)*(im.shape[1]-1);y=np.linspace(0,im.shape[0]-1,h);X,Y=np.meshgrid(x,y);return samp(im,X,Y)
    A=pick(F,f(np.clip(t,-90,90)));tb=np.where(t>=0,180-t,-180-t);Bk=pick(B,1-f(np.clip(tb,-90,90)));Sd=pick(S_,f(np.clip(t+c,-90,90)))
    sm=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1));wA=sm(t0-soft[0],t0+soft[0],t)*(1-sm(t1-soft[1],t1+soft[1],t));wS=sm(t2-soft[2],t2+soft[2],t)*(1-sm(t0-soft[0],t0+soft[0],t));wA,wS=wA[None,:,None],wS[None,:,None];return A*wA+Sd*wS+Bk*(1-wA-wS)
def match(a,ref,k=.7):
    """a 의 넓은 밝기를 ref 에 맞춘다(그림마다 다른 붓 밝기)"""
    la=np.median(a[...,:3].mean(-1));lr=np.median(ref[...,:3].mean(-1));a=a.copy();a[...,:3]*=1+(lr/max(la,1)-1)*k;return a
def inpaint(a,m,r=9):
    b=np.clip(a[...,:3],0,255).astype(np.uint8);o=a.copy();o[...,:3]=cv2.inpaint(b,(m>0).astype(np.uint8)*255,r,cv2.INPAINT_TELEA).astype(np.float32);return o
def unmix(im,bg=(14,243,5)):
    """초록 배경 위 불꽃: 빨강 몫으로 비침을 재고 제 색을 되찾는다"""
    im=im.astype(np.float32);a=np.clip((im[...,0]-16)/190,0,1);bg=np.array(bg,np.float32);c=(im-(1-a[...,None])*bg)/np.maximum(a[...,None],.08);c=np.clip(c,0,255);c[...,1]=np.minimum(c[...,1],c[...,0]*.93);c[...,2]=np.minimum(c[...,2],c[...,1]);return c,a
def show(L,out,bg=(150,148,156),w=1900,z=1.):
    x=y=sh=0;P=[]
    for n,a in L:
        a=np.clip(a,0,255).astype(np.uint8);im=Image.fromarray(a if a.shape[2]==4 else np.dstack([a,np.full(a.shape[:2],255,np.uint8)]));im=im.resize((max(1,int(im.width*z)),max(1,int(im.height*z))))
        if x+im.width>w:x=0;y+=sh+8;sh=0
        P.append((im,x,y));x+=im.width+8;sh=max(sh,im.height)
    o=Image.new('RGB',(w,y+sh),bg)
    for im,x,y in P:o.paste(im,(x,y),im)
    o.save(out,quality=90);print(o.size)
