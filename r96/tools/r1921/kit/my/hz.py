"""hz.py 촬영폴더 출력.jpg x0,y0,x1,y1 시각… : 게임 장면의 한 자리를 시각마다 크게 떠서 한 줄로"""
import os,sys
from PIL import Image,ImageDraw
d,o,b=sys.argv[1:4];b=tuple(map(int,b.split(',')));T=list(map(float,sys.argv[4:]));a=[int(f[:5]) for f in os.listdir(d) if f.endswith('.jpg')];w=400;h=round(w*(b[3]-b[1])/(b[2]-b[0]));n=5
W=Image.new('RGB',(n*w,-(-len(T)//n)*h))
for i,t in enumerate(T):
    k=min(a,key=lambda x:abs(x-t*120));im=Image.open(f'{d}/{k:05d}.jpg');W.paste(im.crop(b).resize((w,h),Image.LANCZOS),(i%n*w,i//n*h));ImageDraw.Draw(W).text((i%n*w+5,i//n*h+5),f'{k/120:.2f}',fill='yellow')
W.save(o,quality=88)
