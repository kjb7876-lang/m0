import sys,glob,os
from PIL import Image, ImageFilter
import numpy as np  # local tool only (not CI)
# R1392g 교단08 네트워크 합창체 이미지 손질(QA 12-01 8.90):
#  ① 공격 3·4칸만 로브(무채색)가 ~45% 밝아 번쩍이던 것 → 다른 칸 평균 밝기(+5%)로 맞춤
#  ② 파이프 입구 청록 테두리: 굵기 2배(1px 팽창, 몸 안쪽만), 채도 1.7배
SRC,OUT=sys.argv[1],sys.argv[2]
def sat(rgb):
    mx=rgb.max(-1); mn=rgb.min(-1); return np.where(mx>1e-6,(mx-mn)/np.maximum(mx,1e-6),0),mx
def teal(rgb,a):
    s,_=sat(rgb); return (a>.5)&(s>.2)&(rgb[...,1]>rgb[...,0]+.05)&(rgb[...,2]>rgb[...,0])
os.makedirs(OUT,exist_ok=True)
for f in sorted(glob.glob(os.path.join(SRC,'SW-2D-R1392_08_atk_*_r3.png'))):
    im=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; n=im.shape[1]//512
    cells=[im[:,i*512:(i+1)*512].copy() for i in range(n)]
    def gmean(c):
        s,mx=sat(c[...,:3]); g=(c[...,3]>.8)&(s<.15); return float(mx[g].mean())
    tc=[int(teal(c[...,:3],c[...,3]).sum()) for c in cells]
    base=np.mean([gmean(c) for c,t in zip(cells,tc) if t<400])*1.05
    for i,c in enumerate(cells):
        if tc[i]<400: continue
        rgb=c[...,:3]; a=c[...,3]; s,mx=sat(rgb)
        k=base/gmean(c); w=np.clip(1-(s-.10)/.15,0,1)  # 무채색일수록 온전히, 채색(청록·흑묵)은 그대로
        rgb=rgb*(1+(k-1)*w)[...,None]
        tm=teal(rgb,a); ring=(np.asarray(Image.fromarray((tm*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))>0)&(a>.6)&~tm
        if tm.any():
            col=rgb[tm].mean(0); ys,xs=np.nonzero(tm)
            rgb[ring]=rgb[ring]*.35+col*.65
        tm2=tm|ring; l=rgb.mean(-1,keepdims=True)
        rgb=np.where(tm2[...,None],np.clip(l+(rgb-l)*1.7,0,1),rgb)
        c[...,:3]=rgb; cells[i]=c
    o=np.concatenate(cells,1); name=os.path.basename(f)
    Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8),'RGBA').save(os.path.join(OUT,name)); print(name,tc,round(base,3))
