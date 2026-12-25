"""여러 자리를 격자와 함께 크게: zoom.py out.jpg 'v:x0,y0,x1,y1' … (lu 의 labels 가 있으면 조각 경계도)"""
import sys;sys.path[:0]=['/tmp/pup',sys.argv[1]]
from parts import *
from PIL import ImageDraw
out=sys.argv[2];H=int(sys.argv[3]);T=[]
for q in sys.argv[4:]:
    v,b=q.split(':');x0,y0,x1,y1=map(int,b.split(','));a=art(v);n,l=labels(v);l=(np.load(f'{sys.argv[1]}/{v}_lab2.npz')['l'] if __import__('os').path.exists(f'{sys.argv[1]}/{v}_lab2.npz') else l);z=H/(y1-y0);k=a[y0:y1,x0:x1];im=k[...,:3]*(k[...,3:]/255)+120*(1-k[...,3:]/255);im=Image.fromarray(np.clip(im,0,255).astype(np.uint8)).resize((int((x1-x0)*z),H),Image.LANCZOS);L=cv2.resize(l[y0:y1,x0:x1].astype(np.float32),im.size,interpolation=cv2.INTER_NEAREST).astype(int);e=np.zeros(L.shape,bool);e[:-1]|=L[:-1]!=L[1:];e[:,:-1]|=L[:,:-1]!=L[:,1:];p=np.asarray(im).copy();p[e]=(60,255,120);im=Image.fromarray(p);d=ImageDraw.Draw(im);st=10 if x1-x0<200 else 20
    for x in range((x0//st+1)*st,x1,st):
        d.line([((x-x0)*z,0),((x-x0)*z,5)],fill=(255,255,0))
        if x%(st*2)==0:d.text(((x-x0)*z+2,3),str(x),fill=(255,255,0))
    for y in range((y0//st+1)*st,y1,st):
        d.line([(0,(y-y0)*z),(5,(y-y0)*z)],fill=(255,255,0))
        if y%(st*2)==0:d.text((7,(y-y0)*z-5),str(y),fill=(255,255,0))
    T.append(im)
W=sum(t.width+4 for t in T);o=Image.new('RGB',(W,H));x=0
for t in T:o.paste(t,(x,0));x+=t.width+4
o.save(out,quality=90);print(o.size)
