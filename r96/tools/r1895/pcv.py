"""pcv.py <spec> 조각이름 x0 y0 x1 y1 [배율] … : 지은 조각(메운 뒤)을 원화 눈금과 함께 확대해 본다 → out/<spec>/pcv_<이름>.jpg"""
import sys;sys.path.insert(0,'/tmp/bk')
import bk,numpy as np
from PIL import Image,ImageDraw
sp=sys.argv[1];B=bk.Boss(sp);D=bk.all_pieces(B);a=sys.argv[2:]
while a:
    n,x0,y0,x1,y1,k=a[0],*map(int,a[1:5]),float(a[5]);a=a[6:];q=D[n];im=q['im'];h,w=im.shape[:2];c=np.zeros((1100,1100,4),np.float32);Y,X=q['y0'],q['x0'];yy=max(0,-Y);xx=max(0,-X);c[Y+yy:Y+h,X+xx:X+w]=im[yy:,xx:][:1100-Y,:1100-X] if im.max()>1.5 else im[yy:,xx:]*255
    c=c[y0:y1,x0:x1];g=np.full(c.shape[:2]+(3,),110.,np.float32);A=c[...,3:]/255.;o=(c[...,:3]*A+g*(1-A)).clip(0,255).astype(np.uint8);o=Image.fromarray(o).resize((int((x1-x0)*k),int((y1-y0)*k)),Image.LANCZOS);d=ImageDraw.Draw(o)
    for x in range(-(-x0//25)*25,x1,25):d.line([((x-x0)*k,0),((x-x0)*k,o.height)],fill=(150,140,60),width=1);d.text(((x-x0)*k+2,1),str(x),fill=(255,240,90))
    for y in range(-(-y0//25)*25,y1,25):d.line([(0,(y-y0)*k),(o.width,(y-y0)*k)],fill=(60,140,140),width=1);d.text((1,(y-y0)*k+1),str(y),fill=(110,255,255))
    o.save(f'/tmp/bk/out/{sp}/pcv_{n}.jpg',quality=88);print(n,o.size,(X,Y,w,h))
