# 한 몹 크게 보기: one.sh <이름> → /tmp/o.jpg
cd /tmp/h; [ -z "$NB" ] && bash ${B:-bbt.sh} $1 | cut -c1-200; cd /tmp/w; export NODE_PATH=$(npm root -g); node look.mjs /tmp/h/f/$1.glb /tmp/a.png "Idle,0,0,10,420,220;Idle,0,40,18,420,220;Idle,0,90,18,420,220;Attack,.42,40,18,420,220;Attack,.52,40,18,420,220" 5 >/dev/null 2>&1;python3 -c "
from PIL import Image
a=Image.open('/tmp/a.png').convert('RGB');a.thumbnail((1500,800));a.save('/tmp/o.jpg')"
