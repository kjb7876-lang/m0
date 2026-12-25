#!/bin/bash
# lane.sh <이름> : 지어 둔 게임(site)을 통째로 다시 만들지 않고, 바뀐 표·덧씌우기·모델만 갈아 끼운 시험 자리 /tmp/srv_<이름>/m0 을 만든다(하드 링크라 원래 site 는 그대로)
#  쓰임: lane.sh a 4431  → http://127.0.0.1:4431/m0/   (서버가 없으면 켠다)
#  환경변수 REPO(기본 /home/user/m0), GLBS="ep1b02-boss-x.glb=/tmp/b2/17/out/k2.glb …", KINDSB=표 파일
n=$1;port=$2;D=/tmp/srv_$n;R=${REPO:-/home/user/m0};S=${SITE:-$R/r96/hospital-three-pc/site}
[ -d $D/m0 ] || { mkdir -p $D; cp -al $S $D/m0; }
put(){ mkdir -p "$(dirname "$2")"; rm -f "$2"; cp "$1" "$2"; }
for f in boss3d-atelier-r1590.js boss3d-kinds-a.js boss3d-kinds-b.js;do put $R/r96/client-source/$f $D/m0/$f;done
[ -n "$KINDSB" ] && put $KINDSB $D/m0/boss3d-kinds-b.js
for g in $GLBS;do put ${g#*=} $D/m0/assets/r1590/${g%%=*};done
curl -s -o /dev/null --max-time 3 http://127.0.0.1:$port/m0/index.html || { cd $D; (setsid nohup python3 -m http.server $port >/dev/null 2>&1 &); sleep .7; }
curl -s -o /dev/null -w '%{http_code}\n' --max-time 5 http://127.0.0.1:$port/m0/boss3d-kinds-b.js
