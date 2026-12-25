"""python3 zoom.py 이름 out.jpg "S 350 600 900 1000" … : 원화의 네모를 크게, 50칸 눈금과 함께"""
import sys;sys.path.insert(0,'/tmp/bk')
import bk,numpy as np,cv2
from PIL import Image
n,out,*Q=sys.argv[1:];B=bk.Boss(n);I=[]
for q in Q:
    v,x0,y0,x1,y1=q.split()[:5];x0,y0,x1,y1=map(int,(x0,y0,x1,y1));z=900/max(x1-x0,y1-y0);a=B.art(v).astype(np.uint8)[y0:y1,x0:x1];h,w=int((y1-y0)*z),int((x1-x0)*z);im=np.full((h,w,3),96,np.float32);A=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32);al=A[...,3:]/255;im=np.clip(im*(1-al)+A[...,:3]*al,0,255).astype(np.uint8)
    g=50 if x1-x0>260 else 25
    for x in range((x0//g+1)*g,x1,g):cv2.line(im,(int((x-x0)*z),0),(int((x-x0)*z),h),(150,150,60),1);cv2.putText(im,str(x),(int((x-x0)*z)+2,12),0,.42,(255,240,90),1,cv2.LINE_AA)
    for y in range((y0//g+1)*g,y1,g):cv2.line(im,(0,int((y-y0)*z)),(w,int((y-y0)*z)),(60,150,150),1);cv2.putText(im,str(y),(2,int((y-y0)*z)-3),0,.42,(110,240,255),1,cv2.LINE_AA)
    cv2.putText(im,v,(w-60,30),0,.9,(255,120,120),2,cv2.LINE_AA);I.append(im)
c=2;W=max(i.shape[1] for i in I);H=[max(i.shape[0] for i in I[k:k+c]) for k in range(0,len(I),c)];o=np.zeros((sum(H),W*min(c,len(I)),3),np.uint8);y=0
for k in range(0,len(I),c):
    for j,i in enumerate(I[k:k+c]):o[y:y+i.shape[0],j*W:j*W+i.shape[1]]=i
    y+=H[k//c]
Image.fromarray(o).save(out,quality=88)
