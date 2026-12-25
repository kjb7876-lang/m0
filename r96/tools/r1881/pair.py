"""pair.py 그림이름 [가운데 x y 폭 높이] : 2D·3D 크기 장을 나란히(보스 둘레만)"""
import sys
from PIL import Image,ImageDraw
n=sys.argv[1];a=Image.open(f'/tmp/w/{n}_2d.png').convert('RGB');b=Image.open(f'/tmp/w/{n}_3d.png').convert('RGB');x,y,w,h=[int(v) for v in (sys.argv[2:6] or (820,640,760,620))]
c=(x-w//2,y-h//2,x+w//2,y+h//2);A=a.crop(c);B=b.crop(c);o=Image.new('RGB',(w*2+8,h));o.paste(A,(0,0));o.paste(B,(w+8,0));d=ImageDraw.Draw(o)
for q in range(0,h,20):
    for x0 in (0,w+8):d.line([(x0,q),(x0+(20 if q%100==0 else 8),q)],fill=(255,255,0))
o.save(f'/tmp/bk/ck/{n}.jpg',quality=90);print(o.size)
