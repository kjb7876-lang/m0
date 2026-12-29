# see.sh <이름…> : 짓고 원화와 나란히 + 크게 네 방향 → /tmp/o.jpg
cd /tmp/h; [ -z "$NB" ] && bash ${B:-bbt.sh} $1 | tail -5 | cut -c1-400; bash vs.sh $1; export NODE_PATH=$(npm root -g); cd /tmp/w; node look.mjs /tmp/h/f/$1.glb /tmp/a.png "${S:-Idle,0,0,10,420,200;Idle,0,40,18,420,200;Idle,0,90,18,420,200;Idle,0,180,18,420,200}" 4 >/dev/null; python3 -c "
from PIL import Image
a=Image.open('/tmp/o.jpg');b=Image.open('/tmp/a.png').convert('RGB');W=Image.new('RGB',(1680,210+b.height));W.paste(a,(0,0));W.paste(b,(0,210));W.save('/tmp/o.jpg',quality=88)"
