# R3790 같은 순간 전후 그림: python3 sheet.py <끈 폴더> <켠 폴더> <나올 jpg> <장 번호,...>  (윗줄 전, 아랫줄 후. 싸움 자리만 잘라 크게)
import sys
from PIL import Image,ImageDraw,ImageFont
import subprocess
A,B,O,L=sys.argv[1:5];L=[int(v) for v in L.split(',')];BOX=[int(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else (310,0,710,300)
F=ImageFont.truetype(next(f for f in subprocess.run(['fc-list',':lang=ko','file'],capture_output=True,text=True).stdout.replace(':','').split() if f.endswith(('ttf','ttc','otf'))),28)
w,h=BOX[2]-BOX[0],BOX[3]-BOX[1];k=1.4;w2,h2=int(w*k),int(h*k);S=Image.new('RGB',(w2*len(L)+6*(len(L)-1),h2*2+6),'white')
for r,d in enumerate((A,B)):
    for i,f in enumerate(L):
        g=Image.open(f'{d}/m-{f:03d}.jpg').convert('RGB').crop(BOX).resize((w2,h2),Image.LANCZOS)
        if i==0:ImageDraw.Draw(g).text((12,8),('전','후')[r],font=F,fill='white',stroke_width=3,stroke_fill='black')
        S.paste(g,(i*(w2+6),r*(h2+6)))
S.save(O,quality=88)
