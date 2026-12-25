"""sheet.py 폴더 out.jpg 가로칸수 칸폭 x0,y0,x1,y1(비율) 번호… : 촬영 장면 모아 보기"""
import sys,os
from PIL import Image,ImageDraw
d,out,nc,cw=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);bx=[float(v) for v in sys.argv[5].split(',')];T=[int(v) for v in sys.argv[6:]]
F=sorted(int(f[:-4]) for f in os.listdir(d) if f.endswith('.jpg'));I=[]
for t in T:
    j=min(F,key=lambda x:abs(x-t));im=Image.open(f'{d}/{j:05d}.jpg').convert('RGB');w,h=im.size;im=im.crop((int(w*bx[0]),int(h*bx[1]),int(w*bx[2]),int(h*bx[3])));im=im.resize((cw,int(im.size[1]*cw/im.size[0])),Image.LANCZOS);ImageDraw.Draw(im).text((4,4),str(j),fill=(255,255,0));I.append(im)
ch=I[0].size[1];o=Image.new('RGB',(nc*cw,-(-len(I)//nc)*ch))
for k,im in enumerate(I):o.paste(im,(k%nc*cw,k//nc*ch))
o.save(out,quality=88);print(o.size,len(F),F[-1])
