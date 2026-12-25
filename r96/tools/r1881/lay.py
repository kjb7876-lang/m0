"""python3 lay.py 번호 out.jpg "S=atk_side6:0 SP=atk_side6:1 …" [칸 크기] : 고른 원화들을 눈금과 함께 한 장으로(관절 자리 읽기용)"""
import sys;sys.path.insert(0,'/tmp/bk')
import prep,numpy as np
from PIL import Image,ImageDraw
n,out,q=sys.argv[1:4];W=int(sys.argv[4]) if len(sys.argv)>4 else 640;L=[]
for s in q.split():
    v,a=s.split('=');k,i=a.split(':');L.append((v,k,int(i)))
C=4 if len(L)>6 else 3;R=(len(L)+C-1)//C;o=Image.new('RGB',(W*C,W*R),(90,90,95));d=ImageDraw.Draw(o)
for i,(v,k,c) in enumerate(L):
    a=prep.cell(n,k,c);al=a[...,3:]/255.;b=Image.fromarray((a[...,:3]*al+np.array((104,112,120))*(1-al)).astype(np.uint8)).resize((W,W),Image.LANCZOS);x0,y0=i%C*W,i//C*W;o.paste(b,(x0,y0));z=W/1024
    for g in range(0,1024,50):
        c9=(200,200,60) if g%100==0 else (126,132,122);d.line([(x0+g*z,y0),(x0+g*z,y0+W)],fill=c9);d.line([(x0,y0+g*z),(x0+W,y0+g*z)],fill=c9)
        if g%100==0:d.text((x0+g*z+2,y0+1),str(g),fill=(255,255,0));d.text((x0+2,y0+g*z+1),str(g),fill=(0,255,255));d.text((x0+W/2+2,y0+g*z+1),str(g),fill=(0,255,255));d.text((x0+g*z+2,y0+W/2+1),str(g),fill=(255,255,0))
    d.text((x0+30,y0+14),f'{v} {k}[{c}]',fill=(255,130,130))
o.save(out,quality=90)
