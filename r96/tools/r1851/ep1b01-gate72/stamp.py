# 인장 고리는 모든 칸에서 같은 그림이 옆으로 몇 점 밀려 있을 뿐이다 → 맞대어 고리만 뽑고, 칸마다 정확히 가릴 자리를 낸다
import sys;sys.path[:0]=['/tmp/b2/lib']
import glob,json,numpy as np,cv2
from PIL import Image
L=[];K=[]
for s,n in (('walk_side6',6),('walk_down4',4),('walk_up4',4),('atk_side6',6),('atk_down6',6),('atk_up6',6)):
    f=sorted(glob.glob(f'/tmp/a2/SW-2D-R1395_004_{s}*.png'))[-1];a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32);C=a.shape[1]//512
    for i in range(n):c=a[(i//C)*512:(i//C)*512+512,(i%C)*512:(i%C)*512+512];L.append(np.dstack([c[...,:3]*c[...,3:]/255,c[...,3]]));K.append(f'{s}:{i}')
A=np.stack(L).astype(np.float32);R=(14,0);T=A[0][60:480,40:470];T0=T.copy()
# 고리 자리만 무게를 준 맞대기: 첫 칸에서 본 고리 둘레 띠
yy,xx=np.mgrid[60:480,40:470];e=((xx-256)/145.)**2+((yy-262)/215.)**2;M=(np.abs(e-1)<.30).astype(np.float32)
S=[]
for i,a in enumerate(A):
    best=None
    for dy in range(-6,7):
        for dx in range(-22,23):
            q=np.roll(a,(dy,dx),(0,1))[60:480,40:470,:3];d=np.minimum(np.abs(q-T0[...,:3]).mean(-1),60);s=(d*M).sum()/M.sum()
            if best is None or s<best[0]:best=(s,dx,dy)
    S.append(best);print(K[i],best)
B=np.stack([np.roll(a,(s[2],s[1]),(0,1)) for a,s in zip(A,S)]);m=np.median(B,0);d=np.abs(B-m).max(-1);k=((d<22).mean(0)>.6)&(m[...,3]>30);print(k.sum())
np.savez('/tmp/b2/16/stamp.npz',k=k,m=m,names=np.array(K),shift=np.array([(s[1],s[2]) for s in S]))
Image.fromarray(np.dstack([(k[...,None]*m[...,:3]),k*m[...,3]]).astype(np.uint8),'RGBA').resize((1024,1024),Image.LANCZOS).save('/tmp/b2/look/stamp.png')
o=Image.new('RGB',(1024,1024),(110,115,125));t=Image.open('/tmp/b2/look/stamp.png');o.paste(t,(0,0),t);o.save('/tmp/b2/look/stamp.jpg',quality=90)
