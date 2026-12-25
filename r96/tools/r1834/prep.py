"""원화 다듬기(망각 묘지기): 512 칸 시트를 두 배로 키우며 번진 붓질의 가장자리를 다시 모아 또렷하게 한다. 새 무늬를 만들지 않고 있는 색만 옮긴다. c0 은 1024 원화 그대로."""
from paths34 import OUT9,ART9,HERE9
import sys,os;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from gcut import *
D='/mnt/project-files/dots-results/SW-2D-R1395/SW-2D-R1395_036_'
T=dict(ws='walk_side6',wd='walk_down4',wu='walk_up4');T['as']='atk_side6';T['ad']='atk_down6';T['au']='atk_up6'
def edge(a,lo=60,hi=130):
    c=a[...,:3].copy();ok=a[...,3]>hi;i=edt(~ok,return_distances=False,return_indices=True);k=np.clip((hi-a[...,3:4])/(hi-lo),0,1);return c*(1-k)+cv2.GaussianBlur(c[i[0],i[1]],(0,0),.8)*k
def up2(im):
    a=np.asarray(im.convert('RGBA')).astype(np.float32);al=a[...,3:]/255;c=edge(a);H,W=al.shape[:2];big=lambda x:cv2.resize(x,(W*2,H*2),interpolation=cv2.INTER_CUBIC);C=big(c);A=big(al[...,0])
    for _ in range(3):
        d=c-cv2.resize(C,(W,H),interpolation=cv2.INTER_AREA);C=C+big(d)*.9;d=al[...,0]-cv2.resize(A,(W,H),interpolation=cv2.INTER_AREA);A=A+big(d)*.9
    return np.clip(C,0,255),np.clip(A,0,1)
def warp(C,k=.06,s=1.,m=.5):
    L=C@np.array([.3,.59,.11],np.float32);gx=cv2.Sobel(L,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(L,cv2.CV_32F,0,1,ksize=3)/8;e=np.minimum(np.hypot(gx,gy),30);e=cv2.GaussianBlur(e,(0,0),s);dx=cv2.Sobel(e,cv2.CV_32F,1,0,ksize=3)/8;dy=cv2.Sobel(e,cv2.CV_32F,0,1,ksize=3)/8
    q=np.hypot(dx,dy)+1e-6;f=np.minimum(q*k,m)/q;yy,xx=np.mgrid[0:L.shape[0],0:L.shape[1]].astype(np.float32);return cv2.remap(C,xx-dx*f,yy-dy*f,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def sharp(C,s=1.15,k=.35,lim=26):d=C-cv2.GaussianBlur(C,(0,0),s);return np.clip(C+np.clip(d*k,-lim,lim),0,255)
def make(t,i,flip=False,kw=.06,mw=.5,ks=.55):
    im=Image.open(f'{D}{T[t]}_r1.png').convert('RGBA').crop((i*512,0,i*512+512,512));C,A=up2(im);C=sharp(warp(warp(C,kw,1.,mw),kw,1.,mw),1.15,ks);A=np.clip((A-.16)/.62,0,1);o=np.dstack([C,A*255])
    if flip:o=o[:,::-1]
    return np.clip(o+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    for v,(t,i) in dict(S=('as',0),SR=('as',1),SA=('as',3),SG=('as',5),F=('ad',0),FR=('ad',1),FA=('ad',3),W=('wd',0),B=('wu',1),BR=('au',1),BA=('au',3),W2=('ws',2),W0=('ws',0)).items():Image.fromarray(make(t,i)).save(f'art/{v}.png',compress_level=1)
    Image.open('art/c0.png').convert('RGBA').save('art/C.png',compress_level=1)
