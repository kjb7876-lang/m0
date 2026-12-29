# 단색 바탕 지우기(색 차이로 투명도까지) + 별표 지우기 + 칸 나누기
import numpy as np, cv2, sys, json
from pathlib import Path
SRC=Path('./gm');OUT=Path('./cut');OUT.mkdir(exist_ok=True)
BG=dict(zip(['01','02','03','04','05','06','07','08','09','10'],'GGMMBGBMGG'))
def key(im,k):
    f=im.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2]
    sp={'G':g-np.maximum(r,b),'M':np.minimum(r,b)-g,'B':b-np.maximum(r,g)}[k]
    # 바탕색은 자리마다 조금씩 다르다: 넓은 가운데값으로 잰다
    small=cv2.resize(sp,None,fx=1/16,fy=1/16,interpolation=cv2.INTER_AREA);ref=cv2.resize(cv2.dilate(cv2.medianBlur(small,5),np.ones((9,9))),(sp.shape[1],sp.shape[0]))
    bgc=np.array([np.median(f[:20,:,c]) for c in range(3)],np.float32)
    a=1-np.clip(sp/np.maximum(ref*.985,1),0,1);a=np.clip((a-.035)/.93,0,1)
    F=(f-(1-a[...,None])*bgc)/np.maximum(a[...,None],.02);F=np.clip(F,0,255)
    # 남은 바탕빛 빼기
    b2,g2,r2=F[...,0],F[...,1],F[...,2]
    if k=='G':F[...,1]=np.minimum(g2,np.maximum(r2,b2))
    elif k=='M':m=np.minimum(r2,b2)-np.maximum(g2,0);m=np.clip(m,0,255);F[...,2]=r2-m;F[...,0]=b2-m*.6
    else:F[...,0]=np.minimum(b2,np.maximum(r2,g2)*1.02)
    return np.dstack([F,a*255]).astype(np.uint8)
if __name__=='__main__':
    for p in sorted(SRC.glob('*.png')):
        n=p.name[:2];im=cv2.imread(str(p));o=key(im,BG[n]);cv2.imwrite(str(OUT/p.name),o)
        a=o[...,3]/255.;y0=np.median(im[:20],axis=(0,1));print(p.name,im.shape,'bg',y0[::-1],'a>.9 %.3f  0<a<.2 %.3f'%((a>.9).mean(),((a>0)&(a<.2)).mean()))
        bg=np.array([58,64,56],np.float32);v=(o[...,:3]*a[...,None]+bg*(1-a[...,None])).astype(np.uint8);cv2.imwrite(f'./cut/v_{n}.jpg',cv2.resize(v,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA))
