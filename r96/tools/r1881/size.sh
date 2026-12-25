#!/bin/bash
# size.sh <지역> <보스 이름> <이름표> <그림이름> [포트] : 2D 와 새 3D 를 같은 자리에서 한 장씩 → /tmp/w/<그림이름>_2d.png, _3d.png
P=${5:-4790}; (MODE=2d bash /tmp/w/hero1.sh $P $1 "$2" $3 2.3 4419 $4_2d > /tmp/bk/ck/$4_2d.log 2>&1) & (bash /tmp/w/hero1.sh $((P+1)) $1 "$2" $3 2.3 4419 $4_3d > /tmp/bk/ck/$4_3d.log 2>&1) & wait
cat /tmp/bk/ck/$4_2d.log /tmp/bk/ck/$4_3d.log | tr '\n' ' '
