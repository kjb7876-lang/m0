# 한 번에 보기: bash v.sh <칸> "<위 줄 보기>" [원화 배율 기준 밝기 몫]
cd /tmp/w; D=$1; bash b.sh $D --anim 9; (bash kit/gs.sh $D ${3:-65} 12 >/dev/null 2>&1)& (NODE_PATH=$(npm root -g) bash kit/q.sh $D "${2:-Idle,0,65,12,480,230;Idle,0,0,12,480,230;Idle,0,180,12,480,230;Attack,.40,65,12,480,230;Attack,.5,65,12,480,200;Attack,.5,0,12,480,230}" q 3 >/dev/null)& wait
[ -f $D/t/raw.glb ] || { echo 짓기_실패; exit 1; }; python3 -I tone.py $D/gs.png .5 | tail -1; python3 -I - $D <<'P'
import sys
from PIL import Image
D='/tmp/w/'+sys.argv[1]+'/';a=Image.open(D+'q.png').convert('RGB');b=Image.open(D+'gs.png').convert('RGB');W=Image.new('RGB',(a.width,a.height+b.height*a.width//b.width));W.paste(a,(0,0));W.paste(b.resize((a.width,b.height*a.width//b.width),Image.LANCZOS),(0,a.height));W.save(D+'v.png')
P
