# 본체에서 떨어져 떠 보이는 부스러기를 지운다(검사 r1620-art-check 의 crumbs 와 같은 기준): python3 dropbits.py 이름…
import sys,numpy as np,cv2
from PIL import Image
for n in sys.argv[1:]:
    f=f'/tmp/w/bl/fin/{n}.png';a=np.asarray(Image.open(f).convert('RGBA')).copy();c,L,S,_=cv2.connectedComponentsWithStats((a[...,3]>=60).astype(np.uint8),connectivity=8);m=1+int(np.argmax(S[1:,4]));x0,y0,w,h=S[m,:4];k=[]
    for i in range(1,c):
        if i==m: continue
        x,y,v,t,s=S[i];g=max(x-(x0+w),x0-(x+v),y-(y0+h),y0-(y+t),0)
        if s<12 or g>=2: a[(cv2.dilate((L==i).astype(np.uint8),np.ones((5,5),np.uint8))>0)&(cv2.dilate((L==m).astype(np.uint8),np.ones((3,3),np.uint8))==0)]=0;k.append((int(s),int(g)))
    Image.fromarray(a).save(f);print(n,'지움',k)
