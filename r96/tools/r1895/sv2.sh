#!/bin/bash
# sv2.sh <spec> <out> <cell> <cols> "clip yaw span cy cx t" … : sv.sh 와 같되 장면마다 한 칸씩, 가로 cols 칸으로 모아 붙인다
s=$1;o=$2;c=$3;n=$4;shift 4;cd /tmp/gt;GLB=/$s/k0.glb node strips.mjs /tmp/bk/out/$s/$o.raw.jpg $c 1 "$@" && python3 - /tmp/bk/out/$s/$o.raw.jpg /tmp/bk/out/$s/$o.jpg $n $# <<'P'
import sys
from PIL import Image
a=Image.open(sys.argv[1]);n=int(sys.argv[3]);k=int(sys.argv[4]);h=a.height/k;w=a.width;r=(k+n-1)//n;o=Image.new('RGB',(w*n,int(h)*r))
for i in range(k):o.paste(a.crop((0,round(i*h),w,round(i*h)+int(h))),(i%n*w,i//n*int(h)))
o.save(sys.argv[2],quality=90);print(o.size)
P
