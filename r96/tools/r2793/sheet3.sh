# sheet3.sh <이름…>: 지금 게임에 있는 GLB 여럿을 원화(걷기·공격)와 나란히: NAMES 는 모델 파일명=원화폴더
export NODE_PATH=$(npm root -g); cd /tmp/w; i=0; for k in "$@"; do g=${k%%=*}; node look.mjs /tmp/w/wts/r96/runtime-text/assets/mob3d/$g.glb /tmp/h/tmp/s$i.png "Idle,0,40,18,300,130;Attack,.52,60,18,300,130" 2 2>&1 | grep '^E'; i=$((i+1)); done
python3 - "$@" <<'P'
import sys,os
from PIL import Image,ImageDraw
N=sys.argv[1:];C=2;q=200;W=Image.new('RGB',(C*4*q,q*((len(N)+C-1)//C)),(76,76,80));d=ImageDraw.Draw(W)
for r,n in enumerate(N):
    g,f=n.split('=');X,Y=(r%C)*4*q,r//C*q
    for j,(s,i) in enumerate((('walk_side6',1),('atk_side6',3))):
        p='/tmp/w/wts/r96/runtime-text/assets/'+f+'/'+s+'.webp'
        if not os.path.exists(p):continue
        a=Image.open(p).convert('RGBA');h=a.height;a=a.crop((i*h,0,i*h+h,h)).resize((q,q),3);W.paste(a,(X+j*q,Y),a)
    W.paste(Image.open(f'/tmp/h/tmp/s{r}.png').convert('RGB').resize((2*q,q),3),(X+2*q,Y));d.text((X+4,Y+4),g[:44],fill=(255,240,120))
W.save('/tmp/o.jpg',quality=88)
P
