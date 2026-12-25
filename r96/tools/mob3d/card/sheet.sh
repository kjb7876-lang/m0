# 새 카드 몹 한눈에: bash sheetc.sh 번호… → cds.png (서기, 걷기 둘, 겨눔, 닿음, 되돌림, 앞 닿음, 뒤 닿음, 피격, 쓰러짐 셋(옆), 앞 뒤 누움)
cd /tmp/w; SP="Idle,S,0;Walk,S,.25;Walk,S,.5;Attack,S,.34;Attack,S,.445;Attack,S,.5;Attack,S,.8;Attack,F,.34;Attack,F,.5;Attack,B,.5;Hit,S,.2;Death,S,.35;Death,S,.55;Death,S,1;Death,F,1;Death,B,1"
for n in "$@"; do nice node card.mjs g3/gate$n.glb cc-$n.png "$SP" 16 122 48 > cc-$n.log 2>&1 & while (( $(jobs -r | wc -l) >= 2 )); do wait -n; done; done; wait
venv/bin/python - "$@" <<'P'
import sys
from PIL import Image,ImageDraw
L=sys.argv[1:];W=Image.new('RGB',(1952,122*len(L)))
g=ImageDraw.Draw(W)
for i,n in enumerate(L):W.paste(Image.open(f'/tmp/w/cc-{n}.png').convert('RGB'),(0,122*i));g.text((4,122*i+4),n,fill=(255,255,0))
W.save('/tmp/w/cds.png')
P
