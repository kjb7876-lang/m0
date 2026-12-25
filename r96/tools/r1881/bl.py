"""bl.py <spec> <out.jpg> "S body 550 550 850 850" … : 나눈 조각 하나만 남겨 크게 본다(찌꺼기 찾기)"""
import sys;sys.path.insert(0,'/tmp/bk')
import bk,numpy as np,cv2
from PIL import Image
B=bk.Boss(sys.argv[1]);I=[]
for q in sys.argv[3:]:
    v,p,x0,y0,x1,y1=q.split();x0,y0,x1,y1=map(int,(x0,y0,x1,y1));n,l=B.split(v);a=B.art(v).copy();a[...,3]*=(l==n.index(p));z=700/max(x1-x0,y1-y0);A=cv2.resize(a[y0:y1,x0:x1],None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);al=np.clip(A[...,3:]/255,0,1);im=np.clip(A[...,:3]*al+np.array((90,200,110))*(1-al),0,255).astype(np.uint8).copy();g=50 if x1-x0>260 else 20
    for x in range((x0//g+1)*g,x1,g):cv2.line(im,(int((x-x0)*z),0),(int((x-x0)*z),im.shape[0]),(60,120,60),1);cv2.putText(im,str(x),(int((x-x0)*z)+2,12),0,.42,(0,0,0),1,cv2.LINE_AA)
    for y in range((y0//g+1)*g,y1,g):cv2.line(im,(0,int((y-y0)*z)),(im.shape[1],int((y-y0)*z)),(60,120,60),1);cv2.putText(im,str(y),(2,int((y-y0)*z)-3),0,.42,(0,0,0),1,cv2.LINE_AA)
    cv2.putText(im,f'{v} {p}',(8,34),0,.7,(200,0,0),2,cv2.LINE_AA);I.append(im)
W=sum(i.shape[1] for i in I);o=np.zeros((max(i.shape[0] for i in I),W,3),np.uint8);x=0
for i in I:o[:i.shape[0],x:x+i.shape[1]]=i;x+=i.shape[1]
Image.fromarray(o).save(sys.argv[2],quality=88);print(o.shape)
