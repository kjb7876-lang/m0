# sh.sh 모델 나갈.png 열수 동작:때 ...
unset NODE_OPTIONS; m=$1;o=$2;n=$3;shift 3; COLS=$n timeout 100 /tmp/n24/node_modules/node/bin/node /tmp/w/vw/view2.mjs $m $o "$@" || exit 1; python3 - $o <<'P'
import sys;from PIL import Image
a=Image.open(sys.argv[1]).convert('RGB');w=2000
if a.size[0]>w:a=a.resize((w,int(a.size[1]*w/a.size[0])),1)
a.save(sys.argv[1])
P
