#!/bin/bash
# pv.sh 번호 out.jpg 옆칸수 "clip 돌림각 폭 cy cx 칸 시각들 줄당칸" … : 동작 미리보기를 한 장으로
n=$1;export GLB=/b$n/root.glb; o=$2; c=$3; shift 3; T=$(mktemp -d /tmp/b2/look/pvXXXX); k=0; A=(); F=(); for a in "$@"; do k=$((k+1)); A+=("$T/$k.jpg $a"); F+=("$T/$k.jpg"); done
[ -e /tmp/gt/b$n ] || ln -sfn /tmp/b2/$n/out /tmp/gt/b$n
bash /tmp/b2/lib/par.sh "${A[@]}" 2>&1 | grep -i error; python3 -I -c "
import sys
from PIL import Image
c=int(sys.argv[2]);I=[Image.open(f) for f in sys.argv[3:]];w=max(i.width for i in I);h=max(i.height for i in I);W=Image.new('RGB',(w*min(c,len(I)),h*-(-len(I)//c)))
for k,i in enumerate(I):W.paste(i,(k%c*w,k//c*h))
W.save(sys.argv[1],quality=88);print(W.size)" $o $c "${F[@]}"; rm -rf $T
