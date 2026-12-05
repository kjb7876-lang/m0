import sys,glob,os
from PIL import Image
import numpy as np  # local tool only (not CI)
# R1392j 교단25 교만의 사이보그 교주(GPT 조립 r3) 색 손질(QA 12-05 조명색채 8.1): 게임 수묵 필터(saturate .5)를 지나도
#  붉은 안감·등 척추 푸른 빛이 남게 미리 올린다. 붉은 안감 채도 x1.7, 푸른 빛 채도 x1.5·밝기 x1.1. 나머지(은발·검은 법복·금속)는 그대로 → r4.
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
for f in sorted(glob.glob(os.path.join(SRC,'SW-2D-R1392_25_*_r3.png'))):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    h,s,v=rgb2hsv(r,g,b); H=h*360; vis=al>.05
    red=vis&((H<12)|(H>332))&(s>.24)&(v>.10)  # 머리칼·살갗(낮은 채도·주황 쪽)은 빼고 안감만
    blue=vis&(H>185)&(H<255)&(s>.10)
    ns=np.where(red,np.clip(s*1.7,0,.85),s); nv=np.where(red,np.clip(v*1.08,0,1),v)
    ns=np.where(blue,np.clip(s*1.5,0,.9),ns); nv=np.where(blue,np.clip(v*1.1,0,1),nv)
    R,G,B=hsv2rgb(h,ns,nv)
    Image.fromarray((np.clip(np.dstack([R,G,B,al]),0,1)*255+.5).astype(np.uint8),'RGBA').save(os.path.join(OUT,os.path.basename(f).replace('_r3.png','_r4.png')))
    print(os.path.basename(f),'red%.3f blue%.3f'%(red.sum()/max(1,vis.sum()),blue.sum()/max(1,vis.sum())))
