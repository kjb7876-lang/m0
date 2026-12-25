#!/bin/bash
# put.sh <spec> <zone-boss-name> : 묶은 모델을 게임 자산 자리에 놓고 검사 표의 지문을 맞춘다
set -e
S=$1;N=$2;cd /home/user/m0;cp /tmp/bk/out/$S/k2.glb r96/runtime-text/assets/r1590/$N.glb
H=$(sha256sum r96/runtime-text/assets/r1590/$N.glb | cut -c1-64);python3 - "$N" "$H" <<'P'
import sys,re
n,h=sys.argv[1:];import glob;p=[q for q in glob.glob('r96/qa/r1591/kinds/?.cjs') if f"assets/r1590/{n}.glb'" in open(q).read()];assert p,'검사 표에 줄이 없음';p=p[0];s=open(p).read();s2=re.sub(r"(glb:'assets/r1590/"+re.escape(n)+r"\.glb',sha:')[^']*'",lambda m:m.group(1)+h+"'",s);assert s2.count(h)==1,'검사 표에 줄이 없음';open(p,'w').write(s2)
P
echo $N $H
