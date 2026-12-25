#!/bin/bash
# hz.sh 번호 배율 out.jpg "clip 돌림각 시각들" … : 옆 미리보기에 영웅 자리(상자)를 겹친다
n=$1;m=$2;o=$3;shift 3;A=();for q in "$@";do read -r c a t <<<"$q";A+=("$c $a 3.4 1.0 0.3 340 $t 6");done
bash /tmp/b2/lib/pv.sh $n /tmp/b2/look/_hz$n.png.jpg 1 "${A[@]}" >/dev/null
python3 - $m $o /tmp/b2/look/_hz$n.png.jpg <<'P'
import sys
from PIL import Image,ImageDraw
m=float(sys.argv[1]);I=Image.open(sys.argv[3]).convert('RGB');g=ImageDraw.Draw(I);C=340;k=C/3.4;x=1.32/m;h=1.68/m;f=-.30/m
for r in range(I.height//C):
    for c in range(I.width//C):
        X=c*C+C/2+(x-.3)*k;Y=lambda y:r*C+C/2-(y-1.0)*k*.95
        g.rectangle((X-.13*k,Y(f+h),X+.13*k,Y(f)),outline=(255,255,120),width=2)
I.save(sys.argv[2],quality=88);print(I.size)
P
