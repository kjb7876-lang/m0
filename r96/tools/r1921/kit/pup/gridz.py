"""gridz.py out.jpg H step 'file:cell:x0,y0,x1,y1' … : 원화 칸을 두 배로 키운 좌표의 격자와 함께"""
import sys;sys.path[:0]=['/tmp/pup']
from gcut import *
from PIL import ImageDraw
out,H,st=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);T=[]
for q in sys.argv[4:]:
    f,c,b=q.split(':');x0,y0,x1,y1=map(int,b.split(','));a=load(f,int(c),512,2) if c!='-' else load(f);z=H/(y1-y0);k=a[y0:y1,x0:x1];im=k[...,:3]*(k[...,3:]/255)+120*(1-k[...,3:]/255);im=Image.fromarray(np.clip(im,0,255).astype(np.uint8)).resize((int((x1-x0)*z),H),Image.LANCZOS);d=ImageDraw.Draw(im)
    for x in range((x0//st+1)*st,x1,st):d.line([((x-x0)*z,0),((x-x0)*z,H)],fill=(110,180,110) if x%(st*5) else (255,255,0));d.text(((x-x0)*z+2,2),str(x),fill=(255,255,0))
    for y in range((y0//st+1)*st,y1,st):d.line([(0,(y-y0)*z),(im.width,(y-y0)*z)],fill=(110,180,110) if y%(st*5) else (255,255,0));d.text((2,(y-y0)*z+1),str(y),fill=(255,255,0))
    T.append(im)
w=sum(t.width+4 for t in T);O=Image.new('RGB',(w,H));x=0
for t in T:O.paste(t,(x,0));x+=t.width+4
O.save(out,quality=88);print(O.size)
