"""gz.py <묶음> <칸 이름:번호> x0 y0 x1 y1 <배율> <out> [초록|회색] : 원화 한 자리를 20 점 격자와 함께 크게"""
import sys;sys.path.insert(0,'/tmp/bk')
import prep,cv2,numpy as np
from PIL import Image
n,q,x0,y0,x1,y1,z,out=sys.argv[1:9];k,i=q.rsplit(':',1);x0,y0,x1,y1=map(int,(x0,y0,x1,y1));z=float(z)
if n[:4]=='gate':
    import bk;a=bk.Boss(n).art(k).astype(np.float32)
else:a=prep.cell(n,k,int(i)).astype(np.float32)
c=a[y0:y1,x0:x1];al=c[...,3:]/255.;im=(c[...,:3]*al+np.array((70,210,100))*(1-al)).astype(np.uint8);im=cv2.resize(im,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC)
for x in range((x0+19)//20*20,x1,20):
    X=int((x-x0)*z);cv2.line(im,(X,0),(X,im.shape[0]),(255,255,0) if x%100==0 else (255,255,255),1) if x%100==0 else im.__setitem__((slice(None),X),(im[:,X]*.7+76).astype(np.uint8))
    if x%40==0:cv2.putText(im,str(x),(X+2,12),0,.42,(255,0,0),1,cv2.LINE_AA)
for y in range((y0+19)//20*20,y1,20):
    Y=int((y-y0)*z);cv2.line(im,(0,Y),(im.shape[1],Y),(255,255,0),1) if y%100==0 else im.__setitem__(Y,(im[Y]*.7+76).astype(np.uint8))
    if y%40==0:cv2.putText(im,str(y),(2,Y-2),0,.42,(255,0,0),1,cv2.LINE_AA)
Image.fromarray(im).save(out,quality=90);print(im.shape)
