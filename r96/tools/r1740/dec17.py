# 바닥 깔개 그림(RGBA webp): 햇살 자리·빛 문턱·깔개
import numpy as np,cv2,os,sys
from PIL import Image
OUT='/tmp/w/bl/decal';os.makedirs(OUT,exist_ok=True)
def save(name,rgb,a,q=88):
    im=np.dstack([np.clip(rgb,0,255),np.clip(a*255,0,255)]).astype(np.uint8);Image.fromarray(im).save(f'{OUT}/{name}.webp',quality=q,method=5);print(name,im.shape,os.path.getsize(f'{OUT}/{name}.webp')//1024,'KB')
def poly(h,w,P): m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.round(np.float32(P)*16).astype(np.int32)],255,cv2.LINE_AA,4);return m.astype(np.float32)/255
def sun(name,w=512,h=512,panes=3,slant=.34,col=(255,226,168),blur=5,a=.62):
    """창에서 떨어진 햇살: 살 사이 칸마다 나뉘고 멀수록 옅다. 위쪽 = 벽"""
    m=np.zeros((h,w),np.float32);x0,x1=w*.04,w*(.96-slant)
    for i in range(panes):
        l=x0+(x1-x0)*i/panes+4;r=x0+(x1-x0)*(i+1)/panes-6
        for j in range(2):
            t0,t1=(.03,.47) if j==0 else (.51,.96);m=np.maximum(m,poly(h,w,[(l+slant*w*t0,h*t0),(r+slant*w*t0,h*t0),(r+slant*w*t1,h*t1),(l+slant*w*t1,h*t1)]))
    m=cv2.GaussianBlur(m,(0,0),blur);f=np.linspace(1,.45,h)[:,None];save(name,np.ones((h,w,3))*np.array(col),m*f*a)
def glowpatch(name,w=512,h=512,col=(255,250,236),a=.8,ax=.5,pw=1.5):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);d=np.hypot((x/w-.5)*2,(y/h-.5)*2);m=np.clip(1-d,0,1)**pw;save(name,np.ones((h,w,3))*np.array(col),m*a)
def rug(name,w,h,base,edge,line,fringe=True,seed=3,pattern='plain'):
    """단정한 직물 깔개"""
    rs=np.random.RandomState(seed);c=np.ones((h,w,3),np.float32)*np.array(base,np.float32);n=cv2.resize(rs.rand(h//6,w//6).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);c*=(.92+.16*n)[...,None];b=int(min(w,h)*.07)
    cv2.rectangle(c,(0,0),(w-1,h-1),tuple(map(float,edge)),b);cv2.rectangle(c,(int(b*1.3),int(b*1.3)),(w-1-int(b*1.3),h-1-int(b*1.3)),tuple(map(float,line)),max(2,b//5))
    if pattern=='diamond':
        for i in range(5):
            cx=int(w*(i+.5)/5);r=int(h*.20);cv2.polylines(c,[np.array([[cx,h//2-r],[cx+r,h//2],[cx,h//2+r],[cx-r,h//2]],np.int32)],True,tuple(map(float,line)),max(2,b//5),cv2.LINE_AA)
    weave=(np.arange(h)%6<3).astype(np.float32)[:,None]*.05+.975;c*=weave[...,None];c=cv2.GaussianBlur(c,(0,0),.8);a=np.ones((h,w),np.float32);a[:2]=a[-2:]=0;a[:,:2]=a[:,-2:]=0;save(name,c,a)
if __name__=='__main__':
    sun('m4-sun');glowpatch('white-glow');rug('m4-rug',768,560,(126,142,138),(92,108,106),(176,182,168),pattern='plain')
