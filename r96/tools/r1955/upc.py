"""원화를 또렷하게 키운다: 큰 그림은 두 배(2048), 512 칸은 몸 둘레만 세 배(1536). upc.py [이름…]"""
import sys,os
from paths955 import OUT,ART
sys.path[:0]=[os.environ['R1955_UP']]      # up.py 가 있는 폴더(README)
import numpy as np,up,time
from PIL import Image
for n in sys.argv[1:] or ('S','SA','SC','SH','F','FA','B','BA'):
    t=time.time();a=np.array(Image.open(f'{OUT}/raw/{n}.png').convert('RGBA'));k=2 if n=='S' else 3;N=a.shape[0];ys,xs=np.where(a[...,3]>8);x0,y0,x1,y1=(0,0,N,N) if n=='S' else (max(xs.min()-8,0),max(ys.min()-8,0),min(xs.max()+9,N),min(ys.max()+9,N))
    o=up.up(a[y0:y1,x0:x1],k,'anime',mix=.22);c=np.zeros((N*k,N*k,4),np.uint8);c[y0*k:y0*k+o.shape[0],x0*k:x0*k+o.shape[1]]=o;Image.fromarray(c).save(f'{ART}/{n}.png',compress_level=1);print(n,c.shape,round(time.time()-t,1),'초',flush=True)
