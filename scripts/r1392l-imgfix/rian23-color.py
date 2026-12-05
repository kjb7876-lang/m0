import sys,glob,os
from PIL import Image
import numpy as np  # local tool only (not CI)
# R1392l 교단23 이단의목사 한리안(GPT 조립) 색 손질(QA 12-05 조명색채 8.1): 수묵 필터(saturate .5) 뒤에도 남게 미리 올린다.
#  붉은 안감(<12°|>332°, 채도 .2 넘는 것) 채도 x1.7·밝기 x1.08(교주25 r4 범위). 책장(25~50°, 밝기 .55 넘는 것) 밝기 x1.15·채도 x1.3 —
#  얼굴·검은 머리는 빼려고 칸마다 몸 위쪽 18% 는 건드리지 않는다. 시트마다 가장 높은 판(_rN)을 읽어 _r7 로 쓴다.
SRC,OUT=sys.argv[1],sys.argv[2]
def rgb2hsv(r,g,b):
    mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b); d=mx-mn; m=d>1e-6; dd=np.where(m,d,1)
    rc=(mx-r)/dd; gc=(mx-g)/dd; bc=(mx-b)/dd
    h=np.where(r==mx,bc-gc,np.where(g==mx,2+rc-bc,4+gc-rc)); h=np.where(m,(h/6)%1,0)
    s=np.where(mx>1e-6,d/np.where(mx>1e-6,mx,1),0); return h,s,mx
def hsv2rgb(h,s,v):
    i=np.floor(h*6).astype(int)%6; f=h*6-np.floor(h*6); p=v*(1-s); q=v*(1-s*f); t=v*(1-s*(1-f))
    return np.choose(i,[v,q,p,p,t,v]),np.choose(i,[t,v,v,q,p,p]),np.choose(i,[p,p,t,v,v,q])
os.makedirs(OUT,exist_ok=True)
def below(al,frac):  # 칸(512)마다 몸 위쪽 frac 아래만(얼굴·머리 빼기)
    t=np.zeros(al.shape,bool)
    for x0 in range(0,al.shape[1],512):
        ys=np.where((al[:,x0:x0+512]>.05).any(1))[0]
        if len(ys): t[ys[0]+int((ys[-1]-ys[0])*frac):,x0:x0+512]=True
    return t
best={}
for f in glob.glob(os.path.join(SRC,'SW-2D-R1392_23_*_r*.png')):
    b=os.path.basename(f); k,r=b.rsplit('_r',1); r=int(r[:-4])
    if r<7 and r>best.get(k,(0,''))[0]: best[k]=(r,f)
for k,(r,f) in sorted(best.items()):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; r_,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    h,s,v=rgb2hsv(r_,g,b); H=h*360; vis=al>.05; low=below(al,.18)
    red=vis&((H<12)|(H>332))&(s>.2)
    book=vis&low&(H>=25)&(H<=50)&(v>.55)
    ns=np.where(red,np.clip(s*1.7,0,.85),s); nv=np.where(red,np.clip(v*1.08,0,1),v)
    ns=np.where(book,np.clip(ns*1.3,0,.9),ns); nv=np.where(book,np.clip(nv*1.15,0,1),nv)
    R,G,B=hsv2rgb(h,ns,nv)
    Image.fromarray((np.clip(np.dstack([R,G,B,al]),0,1)*255+.5).astype(np.uint8),'RGBA').save(os.path.join(OUT,k+'_r7.png'))
    print(os.path.basename(f),'red%.3f book%.3f'%(red.sum()/max(1,vis.sum()),book.sum()/max(1,vis.sum())))
