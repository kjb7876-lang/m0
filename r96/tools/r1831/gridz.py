"""gridz.py 원화 x0 y0 x1 y1 배율 [원화 …] out.jpg 여러 장을 눈금과 함께 옆으로 붙인다"""
from paths31 import OUT9,ART9,HERE9
import sys
from PIL import Image,ImageDraw
A=ART9+'/'
def g(n,box,z,step=50):
    im=Image.open(A+n+'.png').convert('RGBA').crop(box);bg=Image.new('RGBA',im.size,(96,98,104,255));bg.alpha_composite(im);bg=bg.convert('RGB').resize((int(im.width*z),int(im.height*z)),Image.LANCZOS);d=ImageDraw.Draw(bg)
    for x in range((box[0]+step-1)//step*step,box[2],step):d.line([((x-box[0])*z,0),((x-box[0])*z,bg.height)],fill=(130,130,70) if x%100 else (235,235,0),width=1);d.text(((x-box[0])*z+2,1),str(x),fill=(255,255,255))
    for y in range((box[1]+step-1)//step*step,box[3],step):d.line([(0,(y-box[1])*z),(bg.width,(y-box[1])*z)],fill=(130,130,70) if y%100 else (235,235,0),width=1);d.text((1,(y-box[1])*z+1),str(y),fill=(255,255,255))
    d.text((30,12),n,fill=(0,255,255));return bg
a=sys.argv[1:-1];L=[g(a[i],tuple(map(int,a[i+1:i+5])),float(a[i+5]),int(sys.argv[0]!='') and (25 if float(a[i+5])>2.2 else 50)) for i in range(0,len(a),6)];W=sum(i.width for i in L)+8*len(L);H=max(i.height for i in L);o=Image.new('RGB',(W,H));x=0
for i in L:o.paste(i,(x,0));x+=i.width+8
o.save(sys.argv[-1],quality=91);print(o.size)
