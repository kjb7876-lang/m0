# grid2.py <폴더> <시트:칸[:f]>… → /tmp/o.jpg (50화소 눈금, 512 좌표, 확대 구역 y0=ENV)
import sys,os
from PIL import Image,ImageDraw
A='/tmp/w/wts/r96/runtime-text/assets/'+sys.argv[1]+'/';L=sys.argv[2:];x0,y0,x1,y1=map(int,os.environ.get('BOX','100,100,420,500').split(','));Z=float(os.environ.get('Z','1.5'))
W=Image.new('RGB',(int((x1-x0)*Z)*len(L),int((y1-y0)*Z)),(90,90,94));d=ImageDraw.Draw(W)
for j,t in enumerate(L):
    q,i,*f=t.split(':');i=int(i);a=Image.open(A+q+'.webp').convert('RGBA');h=a.height;a=a.crop((i*h,0,i*h+h,h)).resize((512,512));a=a.transpose(0) if f else a;a=a.crop((x0,y0,x1,y1)).resize((int((x1-x0)*Z),int((y1-y0)*Z)),1);o=j*a.width;W.paste(a,(o,0),a)
    for k in range(0,512,20):
        c=(250,230,90) if k%100==0 else (140,140,170)
        if x0<=k<x1:d.line((o+(k-x0)*Z,0,o+(k-x0)*Z,5 if k%100 else W.height),fill=c)
        if x0<=k<x1:d.text((o+(k-x0)*Z,6),str(k),fill=c)
        if y0<=k<y1:d.line((o,(k-y0)*Z,o+(5 if k%100 else a.width),(k-y0)*Z),fill=c);d.text((o+6,(k-y0)*Z-5),str(k),fill=c)
W.save('/tmp/o.jpg',quality=90)
