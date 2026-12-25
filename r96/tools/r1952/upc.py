"""칸을 몸 둘레만 잘라 세 배로 또렷하게 키운 뒤 두 배 칸(1024)으로 맞춘다: upc.py 이름…"""
import sys,os
from paths952 import OUT,ART
sys.path[:0]=[os.environ['R1952_UP']]      # up.py 가 있는 폴더(README)
import numpy as np,cv2,up
from PIL import Image
for n in sys.argv[1:]:
    a=np.array(Image.open(OUT+f'/raw/{n}.png').convert('RGBA'));ys,xs=np.where(a[...,3]>8);x0,y0,x1,y1=max(xs.min()-8,0),max(ys.min()-8,0),min(xs.max()+9,512),min(ys.max()+9,512)
    o=up.up(a[y0:y1,x0:x1],3,'anime',mix=.22).astype(np.float32);o[...,:3]*=o[...,3:]/255;h,w=o.shape[:2];q=cv2.resize(o,(w*2//3,h*2//3),interpolation=cv2.INTER_AREA);q[...,:3]/=np.maximum(q[...,3:]/255,1e-3)
    c=np.zeros((1024,1024,4),np.uint8);c[y0*2:y0*2+q.shape[0],x0*2:x0*2+q.shape[1]]=np.clip(q+.5,0,255);Image.fromarray(c).save(ART+f'/{n}.png',compress_level=1);print(n,c.shape,(x0,y0,x1,y1),flush=True)
