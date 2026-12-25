# 칸 네 개를 눈금과 함께 크게: zz.py <폴더> <나올 그림> 시트:칸:x0:y0:x1:y1 …
import sys
from PIL import Image,ImageDraw
D,o,*L=sys.argv[1:];k=3;I=[]
for q in L:
    f,c,x0,y0,x1,y1=q.split(':');c,x0,y0,x1,y1=map(int,(c,x0,y0,x1,y1));a=Image.open(f'{D}/{f}.webp').convert('RGBA');a=a.crop((c*512+x0,y0,c*512+x1,y1)).resize(((x1-x0)*k,(y1-y0)*k),3);b=Image.new('RGBA',a.size,(90,90,96,255));b.alpha_composite(a);g=ImageDraw.Draw(b)
    for x in range((x0+19)//20*20,x1,20):g.line([((x-x0)*k,0),((x-x0)*k,b.height)],fill=(200,200,40,255) if x%100==0 else (120,120,40,255));g.text(((x-x0)*k+2,1),str(x),fill=(255,255,90))
    for y in range((y0+19)//20*20,y1,20):g.line([(0,(y-y0)*k),(b.width,(y-y0)*k)],fill=(200,200,40,255) if y%100==0 else (120,120,40,255));g.text((1,(y-y0)*k+1),str(y),fill=(255,255,90))
    I.append(b)
W=Image.new('RGB',(sum(i.width for i in I)+6*len(I),max(i.height for i in I)));x=0
for i in I:W.paste(i.convert('RGB'),(x,0));x+=i.width+6
W.save(o);print(W.size)
