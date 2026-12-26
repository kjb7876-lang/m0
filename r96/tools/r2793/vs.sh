# 여러 몹 한 장: vs.sh <이름…> → /tmp/o.jpg (2D 서기·닿음, 새 서기·걷기·당김·닿음(비스듬), 닿음 옆)
export NODE_PATH=$(npm root -g); cd /tmp/w; for k in "$@"; do node look.mjs /tmp/h/f/$k.glb /tmp/h/f/$k.v.png "Idle,0,40,18,300,130;Walk,.3,60,18,300,130;Attack,.42,60,18,300,130;Attack,.52,60,18,300,130;Attack,.52,90,18,300,130;Death,1.5,40,18,300,130" 6 2>&1 | grep '^E'; done
python3 - "$@" <<'P'
import sys
from PIL import Image
N=sys.argv[1:];T=dict(l.split()[:2] for l in open('/tmp/h/all62.txt') if len(l.split())>1);W=Image.new('RGB',(8*210,210*len(N)),(76,76,80))
for r,n in enumerate(N):
    for j,(q,i) in enumerate((('walk_side6',1),('atk_side6',3))):
        a=Image.open('/tmp/w/wts/r96/runtime-text/assets/'+T[n]+'/'+q+'.webp').convert('RGBA');h=a.height;a=a.crop((i*h,0,i*h+h,h)).resize((210,210),3);W.paste(a,(j*210,r*210),a)
    v=Image.open(f'/tmp/h/f/{n}.v.png').convert('RGB').resize((1260,210),3);W.paste(v,(420,r*210))
W.save('/tmp/o.jpg',quality=90)
P
