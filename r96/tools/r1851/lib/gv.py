"""gv.py 번호 out.jpg H 눈금 '원화:x0,y0,x1,y1' … : 격자와 함께 크게 보기(좌표는 1024 원화 칸). 상자를 비우면 몸 전체"""
import sys;sys.path[:0]=['/tmp/b2/lib']
from PIL import Image,ImageDraw
import numpy as np
n,out,H,st=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);T=[]
for q in sys.argv[5:]:
    f,_,b=q.partition(':');im=Image.open(f'/tmp/b2/{n}/art/{f}.png').convert('RGBA')
    if b:x0,y0,x1,y1=map(int,b.split(','))
    else:a=np.asarray(im)[...,3]>40;ys,xs=np.where(a);x0,y0,x1,y1=max(0,xs.min()-14),max(0,ys.min()-14),min(1024,xs.max()+15),min(1024,ys.max()+15)
    z=H/(y1-y0);t=im.crop((x0,y0,x1,y1)).resize((int((x1-x0)*z),H),Image.LANCZOS);o=Image.new('RGB',t.size,(118,122,130));o.paste(t,(0,0),t);d=ImageDraw.Draw(o,'RGBA')
    for x in range((x0//st+1)*st,x1,st):m=x%(st*2)==0;d.line([((x-x0)*z,0),((x-x0)*z,H)],fill=(90,255,140,120 if m else 60));(d.text(((x-x0)*z+2,1),str(x),fill=(255,255,0)) if m else None)
    for y in range((y0//st+1)*st,y1,st):m=y%(st*2)==0;d.line([(0,(y-y0)*z),(o.width,(y-y0)*z)],fill=(90,255,140,120 if m else 60));(d.text((2,(y-y0)*z+1),str(y),fill=(255,255,0)) if m else None)
    d.text((o.width//2,H-14),f,fill=(255,80,80));T.append(o)
w=sum(t.width+4 for t in T);O=Image.new('RGB',(w,H));x=0
for t in T:O.paste(t,(x,0));x+=t.width+4
O.save(out,quality=88);print(O.size)
