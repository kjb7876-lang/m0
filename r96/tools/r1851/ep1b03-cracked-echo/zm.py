"""촬영본을 크게 잘라 모아 보기: zm.py 폴더 out.jpg x0,y0,x1,y1 칸px 줄당칸 번호…"""
import sys
from PIL import Image,ImageDraw
d,out,b,p,n=sys.argv[1:6];b=tuple(map(int,b.split(',')));p=int(p);n=int(n);L=sys.argv[6:];h=round(p*(b[3]-b[1])/(b[2]-b[0]))
S=Image.new('RGB',(p*n,h*-(-len(L)//n)))
for i,k in enumerate(L):
    w=Image.open(f'{d}/{int(k):05d}.jpg').convert('RGB').crop(b).resize((p,h),Image.LANCZOS);ImageDraw.Draw(w).text((6,4),f'{int(k)/120:.2f}',fill=(255,255,0));S.paste(w,(i%n*p,i//n*h))
S.save(out,quality=90);print(S.size)
