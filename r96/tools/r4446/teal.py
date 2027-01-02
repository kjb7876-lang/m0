# R4446: assets/r2956/ep1b03.webp 의 뱀 띠(맨 윗줄)와 뱀 머리 칸만 레비아탄 어깨의 청록 뱀(#2221)에 맞춘다. 눈·입·이빨과 다른 칸은 그대로. 옛 시트는 지우지 않는다.
# 쓰는 법: python3 r96/tools/r4446/teal.py (저장소 맨 위에서)
from PIL import Image
import numpy as np
o=np.array(Image.open('r96/runtime-text/assets/r2956/ep1b03.webp').convert('RGBA')).astype(float);a=o.copy()
def teal(rgb):
    L=np.clip((rgb@np.array([.3,.55,.15]))/255*1.35,0,1);xs=[0,.12,.38,.75,1];c=np.array([[5,14,18],[14,52,54],[38,126,118],[128,212,196],[225,250,240]],float)
    return np.stack([np.interp(L,xs,c[:,k]) for k in range(3)],-1)
a[:64,:,:3]=teal(a[:64,:,:3]);c=a[256:512,:256];mx=c[...,:3].max(-1);mn=c[...,:3].min(-1);y,x=np.mgrid[256:512,:256]
skin=(c[...,2]>=c[...,0]-2)&(c[...,2]>=c[...,1]-4)&(mx-mn<70)&~((x>140)&(x<212)&(y>366)&(mx>120)&((y<410)|((x>187)&(x<202)&(y<423))))  # 이빨은 그대로
c[...,:3]=np.where(skin[...,None],teal(c[...,:3]),c[...,:3]);a[256:512,:256]=c
d=np.abs(a-o).sum(-1);d[:64]=0;d[256:512,:256]=0;assert d.sum()==0
Image.fromarray(a.round().astype('uint8')).save('r96/runtime-text/assets/r4446/ep1b03.webp',quality=92,method=6,alpha_quality=100)
