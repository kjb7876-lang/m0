"""bz.py out "v x0 y0 x1 y1 배율 [b|o|l]" … : 가림을 걷은 그림(b)·원화(o)에 번호 경계(l)를 얹어 크게"""
from paths30 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import pcs as P,numpy as np,cv2
from PIL import Image,ImageDraw
T=[]
for s in sys.argv[2:]:
    q=s.split();v=q[0];b=[int(t) for t in q[1:5]];z=float(q[5]);m=q[6] if len(q)>6 else 'b'
    if 'b' in m:a,l=P.bare(v)
    else:a=P.pic(v);l=P.labs(v)[1]
    n=P.labs(v)[0];g=np.array([96,112,140.]);al=a[...,3:]/255;im=(a[...,:3]*al+g*(1-al))[b[1]:b[3],b[0]:b[2]];L=l[b[1]:b[3],b[0]:b[2]];im=cv2.resize(im.astype(np.float32),None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);Lz=cv2.resize(L.astype(np.float32),(im.shape[1],im.shape[0]),interpolation=cv2.INTER_NEAREST)
    if 'l' in m:e=np.zeros(Lz.shape,bool);e[1:]|=Lz[1:]!=Lz[:-1];e[:,1:]|=Lz[:,1:]!=Lz[:,:-1];im[e]=(0,255,255)
    I=Image.fromarray(np.clip(im,0,255).astype(np.uint8));d=ImageDraw.Draw(I)
    for x in range((b[0]+19)//20*20,b[2],20):d.line([((x-b[0])*z,0),((x-b[0])*z,5 if x%100 else 12)],fill='yellow');(x%40==0) and d.text(((x-b[0])*z+2,2),str(x),fill='yellow')
    for y in range((b[1]+19)//20*20,b[3],20):d.line([(0,(y-b[1])*z),(5,(y-b[1])*z)],fill='yellow');(y%40==0) and d.text((7,(y-b[1])*z-5),str(y),fill='yellow')
    if 'l' in m:
        for i in np.unique(L[L>=0]):
            ys,xs=np.where(L==i)
            if len(ys)>150:j=len(ys)//2;d.text((xs[j]*z,ys[j]*z),n[i],fill='lime')
    T.append(I)
W=0;H=max(t.height for t in T);o=Image.new('RGB',(sum(t.width+6 for t in T),H));x=0
for t in T:o.paste(t,(x,0));x+=t.width+6
o.save(sys.argv[1],quality=90);print(o.size)
