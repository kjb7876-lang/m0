# 몹마다 밝은 5% 가 끔·켬에서 얼마나 남는지 화면 점으로 잰다. 쓰기: python3 mob-read.py 폴더 (N-off.png, N-on.png, N-k.png = 그 몹을 감춘 그림)
import sys,glob,os,re
import numpy as np
from PIL import Image
L=lambda p:np.asarray(Image.open(p).convert('RGB'),float)@[.2126,.7152,.0722]
def dil(m,n):
  for _ in range(n):
    q=m.copy();q[1:]|=m[:-1];q[:-1]|=m[1:];q[:,1:]|=m[:,:-1];q[:,:-1]|=m[:,1:];m=q
  return m
bad=0;tot=0
for f in sorted(glob.glob(sys.argv[1]+'/*-off.png')):
  b=f[:-8];off,on=L(b+'-off.png'),L(b+'-on.png')
  for h in sorted(glob.glob(b+'-hide*.png')):
    hid=L(h);m=abs(hid-on)>7
    if m.sum()<250:continue
    ring=dil(m,8)&~dil(m,2);t=lambda a:np.sort(a[m])[-max(1,int(m.sum()*.05)):].mean();a,c=t(off),t(on);g=np.median(on[ring]);r=c/a;tot+=1;bad+=r<.9
    print(os.path.basename(h)[:-4],'점',int(m.sum()),'밝은5%% %.0f → %.0f (%.2f)'%(a,c,r),'가운데 %.0f → %.0f'%(np.median(off[m]),np.median(on[m])),'둘레 바닥 %.0f'%g,'미달' if r<.9 else '')
print('몹',tot,'미달',bad)
