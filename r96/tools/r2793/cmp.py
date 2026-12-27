"""옛 모델과 새 모델 비교표: cmp.py <이름 줄 파일> <출력.jpg>. 한 줄에 두 종, 왼쪽 옛 넷 | 새 넷"""
from PIL import Image,ImageDraw,ImageFont
import sys
N=[l.split() for l in open(sys.argv[1])];im=[(n,Image.open(f'/tmp/r2815/s/{n}.o.png').convert('RGB'),Image.open(f'/tmp/r2815/s/{n}.n.png').convert('RGB')) for n,_ in N];w,h=im[0][1].size;s=.62;W,H=int(w*s),int(h*s)
S=Image.new('RGB',(W*2+20,(H+24)*len(im)),(28,28,30));d=ImageDraw.Draw(S)
for i,(n,a,b) in enumerate(im):y=i*(H+24);S.paste(a.resize((W,H),3),(0,y+24));S.paste(b.resize((W,H),3),(W+20,y+24));d.text((6,y+5),f'{n}  OLD',fill=(230,)*3);d.text((W+26,y+5),f'{n}  NEW',fill=(230,)*3)
S.save(sys.argv[2],quality=90);print(S.size)
