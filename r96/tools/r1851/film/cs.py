"""cs.py 폴더 out.jpg 줄당칸 칸크기 [x0,y0,x1,y1] [번호,…] : 찍은 장면을 한 장에 모은다(번호 = 1/120초). 자르기 상자는 원래 화면 점"""
import sys,os,json
from PIL import Image,ImageDraw,ImageFont
d,out,n,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);b=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 and sys.argv[5]!='-' else None
F=sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
if len(sys.argv)>6:q={int(x) for x in sys.argv[6].split(',')};F=[f for f in F if int(f[:-4]) in q]
L=[]
for f in F:
    im=Image.open(f'{d}/{f}').convert('RGB')
    if b:im=im.crop(b)
    h=round(im.height*w/im.width);im=im.resize((w,h),Image.LANCZOS);g=ImageDraw.Draw(im);g.text((5,4),f'{int(f[:-4])/120:.2f}',fill=(255,240,120),stroke_width=2,stroke_fill=(0,0,0));L.append(im)
R=-(-len(L)//n);o=Image.new('RGB',(n*(w+3),R*(L[0].height+3)))
for i,im in enumerate(L):o.paste(im,(i%n*(w+3),i//n*(L[0].height+3)))
o.save(out,quality=86);print(o.size,len(L),Image.open(f'{d}/{F[0]}').size)
