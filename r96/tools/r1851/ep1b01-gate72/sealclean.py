"""sealclean.py : 인장 두 장의 가장자리에 붙은 흰 점을 지우고 렌즈 꼴 윤곽을 매끈하게(원본은 t/pre2/art)"""
import numpy as np,cv2
from PIL import Image
I=Image.open('/tmp/b2/16/t/pre2/art/C2.png').convert('RGBA');a=np.asarray(I).copy()
for x0,y0,x1,y1 in((200,396,274,526),(744,396,820,526)):
    c=a[y0:y1,x0:x1];m=(c[...,3]>110).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    n,l,s,_=cv2.connectedComponentsWithStats(m);k=1+int(np.argmax(s[1:,4]));h=cv2.convexHull(np.argwhere(l==k)[:,::-1].astype(np.int32));f=np.zeros(m.shape,np.uint8);cv2.fillPoly(f,[h],1)
    f=cv2.GaussianBlur(cv2.erode(f,np.ones((3,3)))*255,(0,0),1.1);L=c[...,:3].max(-1);e=cv2.erode((f>127).astype(np.uint8),np.ones((7,7)))==0      # 테두리에서만 튀는 흰 점을 누른다
    q=np.where(e&(L>150),150/np.maximum(L,1),1.)[...,None];c[...,:3]=(c[...,:3]*q).astype(np.uint8);c[...,3]=np.minimum(c[...,3],f);print(x0,int((m>0).sum()),int((f>127).sum()))
Image.fromarray(a).save('/tmp/b2/16/art/C2.png')
