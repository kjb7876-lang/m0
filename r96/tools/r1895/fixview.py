"""fixview.py <spec> 보기… : FIX 를 거친 원화를 초록 바탕에 나란히(손질 확인). 끝에 'x0,y0,x1,y1' 을 주면 그 네모만 크게"""
import sys;sys.path.insert(0,'/tmp/bk')
import bk,numpy as np,cv2
from PIL import Image
B=bk.Boss(sys.argv[1]);V=[];box=None
for q in sys.argv[2:]:
    if ',' in q:box=tuple(map(int,q.split(',')))
    else:V.append(q)
O=[]
for v in V or B.V:
    a=B.art(v);x0,y0,x1,y1=box or (120,200,960,930);q=a[y0:y1,x0:x1];z=(900 if box else 640)/(y1-y0);pm=np.dstack([q[...,:3]*q[...,3:]/255,q[...,3]]);u=cv2.resize(pm.astype(np.float32),None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC if z>1 else cv2.INTER_AREA);im=np.clip(u[...,:3]+np.array((60,140,70),np.float32)*(1-u[...,3:]/255),0,255).astype(np.uint8);im=im.copy();cv2.putText(im,v,(8,24),0,.8,(255,240,90),2,cv2.LINE_AA);O.append(im)
C=4 if not box else len(O);R=[O[i:i+C] for i in range(0,len(O),C)];w=max(i.shape[1] for i in O);h=O[0].shape[0];o=np.zeros((h*len(R),w*C,3),np.uint8)
for i,r in enumerate(R):
    for j,im in enumerate(r):o[i*h:i*h+h,j*w:j*w+im.shape[1]]=im
Image.fromarray(o).save(B.out+'/fix.jpg',quality=90);print(o.shape)
