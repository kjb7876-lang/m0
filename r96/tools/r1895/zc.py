"""zc.py 번호 out.jpg "walk_side6:0 540 600 880 1000" … : 시트 칸의 네모를 크게(눈금 포함). 뼈대 표를 쓰기 전에 고를 때 쓴다"""
import sys;sys.path.insert(0,'/tmp/bk')
import prep,numpy as np,cv2
from PIL import Image
n,out,*Q=sys.argv[1:];I=[]
for q in Q:
    c,x0,y0,x1,y1=q.split()[:5];k,i=c.split(':');x0,y0,x1,y1=map(int,(x0,y0,x1,y1));S=int(__import__("os").environ.get("ZS","760"));z=S/max(x1-x0,y1-y0);a=np.asarray(prep.cell(n,k,int(i))).astype(np.uint8);H,W=a.shape[:2];a=a[max(y0,0):y1,max(x0,0):x1];h,w=int(a.shape[0]*z),int(a.shape[1]*z);im=np.full((h,w,3),100,np.float32);A=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32);al=A[...,3:]/255;im=np.clip(im*(1-al)+A[...,:3]*al,0,255).astype(np.uint8)
    g=100 if x1-x0>600 else 50 if x1-x0>260 else 25
    for x in range((x0//g+1)*g,x1,g):cv2.line(im,(int((x-x0)*z),0),(int((x-x0)*z),h),(150,150,60),1);cv2.putText(im,str(x),(int((x-x0)*z)+2,12),0,.42,(255,240,90),1,cv2.LINE_AA)
    for y in range((y0//g+1)*g,y1,g):cv2.line(im,(0,int((y-y0)*z)),(w,int((y-y0)*z)),(60,150,150),1);cv2.putText(im,str(y),(2,int((y-y0)*z)-3),0,.42,(110,240,255),1,cv2.LINE_AA)
    cv2.putText(im,c,(w-190,30),0,.6,(255,120,120),2,cv2.LINE_AA);I.append(im)
c=min(3,len(I));W=max(i.shape[1] for i in I);R=[I[k:k+c] for k in range(0,len(I),c)];H=[max(i.shape[0] for i in r) for r in R];o=np.zeros((sum(H),W*c,3),np.uint8);y=0
for r,h in zip(R,H):
    for j,i in enumerate(r):o[y:y+i.shape[0],j*W:j*W+i.shape[1]]=i
    y+=h
Image.fromarray(o).save(out,quality=88);print(o.shape)
