# 원화 두세 칸을 눈금과 함께 크게: python3 kit/zoom.py <원화 폴더> <출력> "시트,칸,x0,y0,x1,y1;…"
import sys
from PIL import Image,ImageDraw
A='/home/user/m0/r96/runtime-text/assets/'+sys.argv[1]+'/';V=[v.split(',') for v in sys.argv[3].split(';')];n=len(V);w=min(1000,2000//n);W=Image.new('RGB',(w*n,1000),(90,90,96))
for i,(s,k,*b) in enumerate(V):
    b=[int(q) for q in b];k=int(k);im=Image.open(A+s+'.webp').convert('RGBA');h=im.height;im=im.crop((h*k,0,h*k+h,h)).crop(b);z=min(w/(b[2]-b[0]),1000/(b[3]-b[1]));im=im.resize((int(im.width*z),int(im.height*z)),3);W.paste(im,(i*w,0),im);d=ImageDraw.Draw(W);st=20 if b[2]-b[0]<260 else 25
    for q in range(b[0]//st*st+st,b[2],st):x=(q-b[0])*z+i*w;d.line((x,0,x,1000),fill=(130,130,60));d.text((x+2,2),str(q),fill=(255,255,255))
    for q in range(b[1]//st*st+st,b[3],st):y=(q-b[1])*z;d.line((i*w,y,i*w+w,y),fill=(130,130,60));d.text((i*w+2,y+1),str(q),fill=(255,255,255))
W.save(sys.argv[2])
