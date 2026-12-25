"""pv.py <spec> out.jpg "K FA BA …" [칸 크기] : 손질(FIX)까지 끝난 그림을 눈금과 관절과 함께 본다"""
import sys;sys.path.insert(0,'/tmp/bk')
import bk,numpy as np
from PIL import Image,ImageDraw
sp,out,vs=sys.argv[1:4];W=int(sys.argv[4]) if len(sys.argv)>4 else 660;B=bk.Boss(sp);L=vs.split();C=min(3,len(L));o=Image.new('RGB',(W*C,W*((len(L)+C-1)//C)));d=ImageDraw.Draw(o);z=W/1024
for i,v in enumerate(L):
    a=B.art(v).astype(np.float32);al=a[...,3:]/255;b=Image.fromarray((a[...,:3]*al+np.array((104,112,120))*(1-al)).clip(0,255).astype(np.uint8)).resize((W,W),Image.LANCZOS);x0,y0=i%C*W,i//C*W;o.paste(b,(x0,y0))
    for g in range(0,1024,50):
        c=(200,200,60) if g%100==0 else (126,132,122);d.line([(x0+g*z,y0),(x0+g*z,y0+W)],fill=c);d.line([(x0,y0+g*z),(x0+W,y0+g*z)],fill=c)
        if g%100==0:d.text((x0+g*z+2,y0+1),str(g),fill=(255,255,0));d.text((x0+2,y0+g*z+1),str(g),fill=(0,255,255));d.text((x0+W/2+2,y0+g*z+1),str(g),fill=(0,255,255))
    m=a[...,3]>40;ys,xs=np.where(m);d.text((x0+30,y0+14),f'{v} x {xs.min()}~{xs.max()} y {ys.min()}~{ys.max()}',fill=(255,130,130))
o.save(out,quality=88);print(o.size)
