"""밧줄 구멍에 남은 흰 바탕 티끌을 둘레의 어두운 결로 메운다(art.py 다음에 한 번). 원본은 art/raw 에 남긴다."""
import os,shutil,numpy as np,cv2
from PIL import Image
A='/tmp/b72/art/';os.makedirs(A+'raw',exist_ok=True)
SP=dict(S=[(573,368,10),(778,389,9),(730,349,7),(735,360,8),(740,372,9),(505,445,7),(464,468,12),(470,484,12),(478,470,9)],SP=[(707,483,12),(588,548,8),(865,626,9),(728,1074,8),(708,1100,10),(851,520,11)],SA=[(668,465,9),(553,513,8),(868,480,9),(857,502,6),(861,509,7),(865,516,6)],F=[(612,437,8),(622,438,9),(632,434,7)],FP=[(630,434,8)])
for v,L in SP.items():
    r=A+'raw/'+v+'.png'
    if not os.path.exists(r):shutil.copy(A+v+'.png',r)
    a=np.asarray(Image.open(r).convert('RGBA')).copy();c=a[...,:3].astype(int);mn=c.min(-1);M=np.zeros(mn.shape,np.uint8);yy,xx=np.mgrid[:mn.shape[0],:mn.shape[1]]
    for x,y,q in L:M|=((mn>118)&((xx-x)**2+(yy-y)**2<q*q)).astype(np.uint8)
    M=cv2.dilate(M,np.ones((7,7),np.uint8));b=cv2.inpaint(a[...,:3].copy(),M,5,cv2.INPAINT_TELEA).astype(np.float32);b=np.minimum(b,38);k=cv2.GaussianBlur(M.astype(np.float32),(0,0),1.)[...,None];a[...,:3]=np.clip(a[...,:3]*(1-k)+b*k,0,255);a[...,3]=np.where((M>0)&(a[...,3]>120),255,a[...,3]);Image.fromarray(a).save(A+v+'.png');print(v,int(M.sum()))
