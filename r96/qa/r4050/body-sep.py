# 영웅·몹의 빛깔이 둘레 바닥과 얼마나 다른지(Lab 의 a·b 거리, 밝기 뺌). 쓰기: python3 body-sep.py 폴더 (N-off/on/nohero/nomob.png)
import sys,glob
import numpy as np
from PIL import Image
def lab(p):
  c=np.asarray(Image.open(p).convert('RGB'),float)/255;c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92);x=c@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/[.9505,1,1.089]
  f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116);return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def dil(m,n):
  for _ in range(n):
    q=m.copy();q[1:]|=m[:-1];q[:-1]|=m[1:];q[:,1:]|=m[:,:-1];q[:,:-1]|=m[:,1:];m=q
  return m
box=(slice(90,560),slice(180,1100))
for f in sorted(glob.glob(sys.argv[1]+'/*-off.png')):
  b=f[:-8];off,on=lab(b+'-off.png')[box],lab(b+'-on.png')[box]
  for w in('hero','mob'):
    n=lab(b+'-no'+w+'.png')[box];m=np.abs(n-on).sum(-1)>9;m&=on[...,0]>12
    if m.sum()<200:continue
    r=dil(m,14)&~dil(m,3);g=lambda a,k:a[k].mean(0);A,B,R=g(off,m),g(on,m),g(on,r);d=lambda p:np.hypot(*(p-R)[1:])
    print(b.split('/')[-1],{'hero':'영웅','mob':'몹'}[w],'점',int(m.sum()),'바닥과 빛깔 차 %.1f → %.1f'%(d(A),d(B)),'색 진하기(채도/밝기) %.2f → %.2f, 바닥 %.2f'%(np.hypot(*A[1:])/A[0],np.hypot(*B[1:])/B[0],np.hypot(*R[1:])/R[0]),'밝기 %.0f → %.0f (바닥 %.0f)'%(A[0],B[0],R[0]),'색 a,b (%.0f,%.0f) → (%.0f,%.0f) 바닥 (%.0f,%.0f)'%(*A[1:],*B[1:],*R[1:]))
