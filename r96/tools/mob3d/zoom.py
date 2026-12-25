"""원화 확대(격자 20px): python3 -I zoom.py <out.png> <원화 폴더> "sheet:i:x0,y0,x1,y1" …"""
import sys
from PIL import Image,ImageDraw
o,D=sys.argv[1:3];B='/home/user/m0/r96/runtime-text/assets/'+D+'/';I=[]
for s in sys.argv[3:]:
    f,i,b=s.split(':');b=list(map(int,b.split(',')));a=Image.open(B+f+'.webp').convert('RGBA');c=a.height;m=c/512;i=int(i);q=a.crop((int(i*c+b[0]*m),int(b[1]*m),int(i*c+b[2]*m),int(b[3]*m)));k=900/(b[3]-b[1]);w=int((b[2]-b[0])*k);q=q.resize((w,900),3);W=Image.new('RGB',(w+8,900),(77,75,80));W.paste(q,(0,0),q);d=ImageDraw.Draw(W);st=20 if k<9 else 10
    for v in range(-(-b[0]//st)*st,b[2],st):d.line([((v-b[0])*k,0),((v-b[0])*k,900)],fill=(120,110,40));d.text(((v-b[0])*k+1,0),str(v),fill=(255,230,0))
    for v in range(-(-b[1]//st)*st,b[3],st):d.line([(0,(v-b[1])*k),(w,(v-b[1])*k)],fill=(120,110,40));d.text((0,(v-b[1])*k),str(v),fill=(255,230,0))
    I.append(W)
W=Image.new('RGB',(sum(i.width for i in I),900));x=0
for i in I:W.paste(i,(x,0));x+=i.width
W.save(o);print(W.size)
