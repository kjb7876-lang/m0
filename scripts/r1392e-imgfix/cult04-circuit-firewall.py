import sys,os,random
from PIL import Image, ImageFilter, ImageChops, ImageOps
import numpy as np  # local tool only (not CI)
SRC,OUT=sys.argv[1],sys.argv[2]
def proc(cell, atk_open, seed=7):
    a=np.asarray(cell).astype(np.float32); r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    body=al>40
    # 회로선: 붉은 주황 선(바위 결보다 R 이 G·B 보다 확실히 큼)
    hv=np.asarray(cell.convert('RGB').convert('HSV')).astype(np.float32); H,Sa,V=hv[...,0]/255*360,hv[...,1]/255,hv[...,2]/255
    m=body&(Sa>.62)&((H<24)|(H>345))&(V>.28)&(V<.85)
    M0=Image.fromarray((m*255).astype(np.uint8))
    thick=M0.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(21))  # 굵은 덩어리(원판 눈) 제외
    m=m&(np.asarray(thick)==0)
    M=Image.fromarray((m*255).astype(np.uint8))  # r4b: 덧굵게 빼서 약 75% 굵기(QA: 반점처럼 읽힘)
    mm=np.asarray(M).astype(np.float32)/255*body
    glow=np.asarray(M.filter(ImageFilter.GaussianBlur(2.5))).astype(np.float32)/255*body
    out=a.copy()
    # 바위는 살짝 어둡게(선이 떠오르게), 선은 밝은 구리, 둘레 은은한 빛
    dark=1-.10*(1-glow)
    for i in range(3): out[...,i]*=dark
    cu=np.array([255,118,34],np.float32)  # r4b: 붉은 구리(#c0642a 쪽)·채도 높여 수묵 필터(saturate .5) 뒤에도 구리로
    for i in range(3):
        out[...,i]=out[...,i]*(1-mm*.95)+cu[i]*mm*.95
        out[...,i]=np.minimum(255,out[...,i]+glow*np.array([170,50,0])[i]*.85)
    res=Image.fromarray(out.clip(0,255).astype(np.uint8),'RGBA')
    if atk_open:
        A=Image.fromarray((body*255).astype(np.uint8))
        ys=np.where(body.any(1))[0]; bot=ys.max()
        big=A.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(5))
        inner=A.filter(ImageFilter.MaxFilter(5))
        band=np.clip(np.asarray(big).astype(np.float32)-np.asarray(inner).astype(np.float32),0,255)/255
        # 불꽃 혀: 세로로 늘인 잡음으로 위로 솟는 불의 막
        rng=np.random.default_rng(seed); h,w=band.shape
        n=rng.random((max(2,h//48),w//5)).astype(np.float32)
        N=np.asarray(Image.fromarray((n*255).astype(np.uint8)).resize((w,h),Image.BICUBIC)).astype(np.float32)/255
        big2=np.asarray(A.filter(ImageFilter.MaxFilter(41)).filter(ImageFilter.GaussianBlur(9))).astype(np.float32)/255
        reach=np.clip(big2-np.asarray(inner).astype(np.float32)/255,0,1)
        f=reach*np.clip(N*1.6-.35,0,1)+band*.35
        yy=np.arange(h)[:,None]; f*=np.clip((bot-30-yy)/40,0,1)  # 아래쪽(부유 높이)은 서서히 사라짐
        f=np.clip(f,0,1)
        fl=np.zeros((h,w,4),np.float32)
        t=np.clip(band*1.3,0,1)  # 몸 가까이 밝은 노랑, 바깥 붉은
        fl[...,0]=235+20*t; fl[...,1]=70+130*t; fl[...,2]=20+40*t; fl[...,3]=np.clip(f*.95,0,.8)*255
        F=Image.fromarray(fl.astype(np.uint8),'RGBA')
        base=Image.new('RGBA',cell.size,(0,0,0,0)); base.alpha_composite(F); base.alpha_composite(res); res=base
    return res
for fn in sorted(os.listdir(SRC)):
    if not (fn.startswith('SW-2D-R1392_04_') and fn.endswith('_float_r3.png')): continue
    im=Image.open(os.path.join(SRC,fn)).convert('RGBA'); n=im.size[0]//512; o=Image.new('RGBA',im.size,(0,0,0,0))
    for i in range(n):
        c=im.crop((i*512,0,i*512+512,512)); o.paste(proc(c, fn.split('_')[2]=='atk' and i in (2,3,4), 7+i),(i*512,0))
    o.save(os.path.join(OUT,fn.replace('_r3.png','_r4.png'))); print(fn)
