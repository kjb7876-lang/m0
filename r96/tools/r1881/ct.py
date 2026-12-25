"""ct.py 폴더 out.jpg [칸너비] [열] [번호…] : 찍은 장들을 한 장에 모아 본다"""
import sys,glob,os
from PIL import Image,ImageDraw
d,o=sys.argv[1:3];W=int(sys.argv[3]) if len(sys.argv)>3 else 320;C=int(sys.argv[4]) if len(sys.argv)>4 else 6;S=sys.argv[5:];F=sorted(glob.glob(d+'/*.jpg'));F=[f for f in F if not S or os.path.basename(f)[:5].lstrip('0') in S or os.path.basename(f)[:5] in S];a=Image.open(F[0]);H=int(W*a.height/a.width);R=(len(F)+C-1)//C;im=Image.new('RGB',(W*C,H*R));q=ImageDraw.Draw(im)
for i,f in enumerate(F):x,y=i%C*W,i//C*H;im.paste(Image.open(f).convert('RGB').resize((W,H),Image.BILINEAR),(x,y));q.text((x+4,y+3),f'{int(os.path.basename(f)[:5])/120:.2f}',fill=(255,255,120))
im.save(o,quality=86);print(im.size,len(F))
