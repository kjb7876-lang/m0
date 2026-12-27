# see2.sh <이름…> : 짓지 않고 원화·동작 줄 + 큰 네 방향
bash /tmp/h/vs.sh "$@"; cp /tmp/o.jpg /tmp/v.jpg; export NODE_PATH=$(npm root -g); cd /tmp/w; for k in "$@"; do node look.mjs /tmp/h/f/$k.glb /tmp/h/tmp/b_$k.png "${S:-Idle,0,0,10,420,190;Idle,0,40,18,420,190;Idle,0,110,18,420,190;Attack,.52,50,18,420,170}" 4 >/dev/null; done
python3 - "$@" <<'P'
import sys
from PIL import Image
I=[Image.open('/tmp/v.jpg')]+[Image.open(f'/tmp/h/tmp/b_{k}.png').convert('RGB') for k in sys.argv[1:]];W=Image.new('RGB',(1680,sum(i.height for i in I)));y=0
for i in I:W.paste(i,(0,y));y+=i.height
W.save('/tmp/o.jpg',quality=88)
P
