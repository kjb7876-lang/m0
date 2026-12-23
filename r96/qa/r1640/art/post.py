# 그린 뒤 손질: 붓결(구와하라) → 외곽 정리 → 명암·채도 정리 → 절반 크기. 테두리 색 번짐(흰 테)이 없도록 알파 바깥 색을 안쪽 색으로 채운다.
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import uniform_filter
def box(a,r):
    k=2*r+1; return uniform_filter(a.astype(np.float32),size=(k,k)+(1,)*(a.ndim-2),mode='nearest')
def bleed(rgb,al,it=6):
    w=(al>.02).astype(np.float32); c=rgb*w[...,None]
    for _ in range(it):
        b=box(c,2); bw=box(w,2); f=np.where(bw[...,None]>1e-4,b/np.maximum(bw[...,None],1e-4),0); m=(w>0)[...,None]; c=np.where(m,c,f); w=np.maximum(w,(bw>1e-3).astype(np.float32))
    return c
def kuwahara(rgb,al,r=3):
    h,w,_=rgb.shape; lum=rgb.mean(2); best=None; out=np.zeros_like(rgb); k=r+1
    a=np.maximum(al,.02)[...,None]; mA=box(rgb*a,r//2 or 1)/box(a,r//2 or 1); m2=box((lum**2)[...,None]*a,r//2 or 1)/box(a,r//2 or 1); m1=box(lum[...,None]*a,r//2 or 1)/box(a,r//2 or 1); var=(m2-m1**2)[...,0]
    q=max(1,r//2+0); cand=[(-q,-q),(-q,q),(q,-q),(q,q),(0,-q),(0,q),(q,0),(-q,0)]; bv=np.full((h,w),1e9,np.float32)
    for dy,dx in cand:
        v=np.roll(var,(dy,dx),(0,1)); c=np.roll(mA,(dy,dx),(0,1)); m=v<bv; bv=np.where(m,v,bv); out=np.where(m[...,None],c,out)
    return out
def finish(path,size=None,paint=3,ink=.55,contrast=1.12,sat=1.0,gamma=1.0,glow=None,keep=.45):
    im=Image.open(path).convert('RGBA'); a=np.asarray(im,np.float32)/255; rgb,al=a[...,:3],a[...,3]
    al=np.clip((al-.04)/.92,0,1); rgb=bleed(rgb,al)
    if paint: 
        k=kuwahara(rgb,al,paint); rgb=k*(1-keep)+rgb*keep
    lum=rgb@np.array([.3,.59,.11],np.float32); rgb=lum[...,None]+(rgb-lum[...,None])*sat; rgb=np.clip((np.clip(rgb,0,1)**gamma-.5)*contrast+.5,0,1)
    if ink:
        er=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.4)),np.float32)/255; e=np.clip(al-er,0,1); rgb=rgb*(1-ink*e[...,None])
    out=Image.fromarray((np.dstack([np.clip(rgb,0,1),al])*255+.5).astype('uint8'),'RGBA')
    if size: 
        pm=np.asarray(out,np.float32)/255; pm[...,:3]*=pm[...,3:]; pm=Image.fromarray((pm*255+.5).astype('uint8'),'RGBA').resize((size,size),Image.LANCZOS); q=np.asarray(pm,np.float32)/255; q[...,:3]=np.where(q[...,3:]>.003,q[...,:3]/np.maximum(q[...,3:],.003),0); out=Image.fromarray((np.clip(q,0,1)*255+.5).astype('uint8'),'RGBA')
    return out
if __name__=='__main__':
    import sys
    src=sys.argv[1:]; ims=[finish(p) for p in src]; W=sum(i.width for i in ims); H=max(i.height for i in ims)
    sheet=Image.new('RGB',(W,H*2),(46,50,54)); x=0
    from PIL import ImageDraw
    ImageDraw.Draw(sheet).rectangle((0,H,W,H*2),fill=(112,116,112))
    for i in ims: sheet.paste(i,(x,0),i); s=i.resize((i.width//3,i.height//3),Image.LANCZOS); sheet.paste(s,(x+20,H+20),s); sheet.paste(i.resize((i.width//2,)*2,Image.LANCZOS),(x+i.width//2-10,H+20),i.resize((i.width//2,)*2,Image.LANCZOS)); x+=i.width
    sheet.save('/tmp/r1640/art/out/view.jpg',quality=90)
