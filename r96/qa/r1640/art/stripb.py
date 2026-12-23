# 시트에서 고른 칸을 한 줄씩: stripb.py out S 칸들 이름…
import sys
from PIL import Image,ImageDraw
out,S,fr=sys.argv[1],int(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')];names=sys.argv[4:]
half=(len(names)+1)//2;W=len(fr)*S;im=Image.new('RGB',(W*2+8,half*S),(58,54,52));d=ImageDraw.Draw(im)
for i,n in enumerate(names):
    s=Image.open(f'/tmp/r1640/art/sheets/{n}.webp').convert('RGBA');C=s.width//6;ox=(i//half)*(W+8);y=(i%half)*S
    for k,f in enumerate(fr):
        c=s.crop((f%6*C,f//6*C,f%6*C+C,f//6*C+C)).resize((S,S),Image.LANCZOS);im.paste(c,(ox+k*S,y),c)
    d.text((ox+4,y+2),n,fill=(255,240,170))
im.save(out,quality=90)
