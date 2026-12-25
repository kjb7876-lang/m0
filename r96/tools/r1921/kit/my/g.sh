#!/bin/bash
# g.sh NN 보기 [x0 y0 x1 y1 [배율 [눈금]]] : 격자를 얹은 원화 → /tmp/bNN/g_보기.jpg (노란 줄 100칸, 하늘 줄 20칸). 네모를 안 주면 그림이 있는 데만 잘라 준다
N=$1;V=$2;shift 2;D=/tmp/b$N
if [ $# -lt 4 ];then B=$(python3 -I -c "
from PIL import Image
b=Image.open('$D/art/$V.png').getbbox();print(max(b[0]-10,0),max(b[1]-10,0),min(b[2]+10,1280),min(b[3]+10,1280))");else B="$1 $2 $3 $4";fi
Z=${5:-$(python3 -I -c "
b=[int(x) for x in '$B'.split()];print(round(min(1500/(b[2]-b[0]),1500/(b[3]-b[1])),2))")}
python3 /tmp/b/gr.py $D/art/$V.png $B $Z $D/g_$V.jpg ${6:-20};echo $D/g_$V.jpg "[$B]"
