"""원화 위에 조각 경계를 그려 본다: lview.py 원화 x0 y0 x1 y1 배율 out"""
from paths25 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import pcs as P,numpy as np,cv2
v=sys.argv[1];x0,y0,x1,y1,k=map(int,sys.argv[2:7]);out=sys.argv[7]
a=P.pic(v).astype(np.float32);A=a[...,3:]/255;im=(a[...,:3]*A+np.array([75,72,78])*(1-A))[y0:y1,x0:x1]
z9=np.load(OUT9+f'/{v}_lab.npz');names=[str(x) for x in z9['n']];P.lab(v,names[0]);names,l=P.LAB[v];q=l[y0:y1,x0:x1]
im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)[...,::-1].clip(0,255).astype(np.uint8).copy();L=cv2.resize(q.astype(np.int16),None,fx=k,fy=k,interpolation=cv2.INTER_NEAREST)
for i in np.unique(q):
    i=int(i);m=(L==i).astype(np.uint8);c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(im,c,-1,(int((i*67)%200+55),int((i*131)%200+55),int((i*29)%200+55)),1)
    ys,xs=np.where(m>0)
    if i>=0 and len(ys)>300:cv2.putText(im,names[i] if i<len(names) else '?',(int(np.median(xs))-20,int(np.median(ys))),0,.5,(0,255,255),1)
for x in range((x0+19)//20*20,x1,20):cv2.line(im,((x-x0)*k,0),((x-x0)*k,6),(0,255,0),1);cv2.putText(im,str(x),((x-x0)*k+1,16),0,.36,(0,255,0),1)
for y in range((y0+19)//20*20,y1,20):cv2.line(im,(0,(y-y0)*k),(6,(y-y0)*k),(0,255,0),1);cv2.putText(im,str(y),(8,(y-y0)*k+4),0,.36,(0,255,0),1)
cv2.imwrite(out,im,[1,90]);print(v,im.shape)
