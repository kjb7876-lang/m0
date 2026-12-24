#!/bin/bash
# shoot.sh <이름표> <지역> '<보스 이름>' <N> <포트> ['<추가 JSON>'] : 2D 와 새 3D 를 같은 크기 기준(N)으로 열어 film5 로 찍는다 → /tmp/w/fm_<이름표>_{2d,3d}. 다 찍으면 창을 닫는다
K=$1;P=$5;export SPOT="${7:-}";X=${6:-'{}'};cd /tmp/w;export ZN=$4 ZONE=$2 BOSS="$3" KID=$K SW_URL=http://127.0.0.1:4419/m0/
one(){ local p=$1 m=$2 d=$3;for k in 1 2;do bash dstart3.sh $p $m 1280 720 2;for i in $(seq 1 200);do grep -q "ready\|Error" s-$p.log && break;sleep 1.5;done;grep -q ready s-$p.log && break;echo "다시 $p $(head -c 200 s-$p.log)";bash kp3.sh $p;done
 rm -rf $d;bash film5.sh $p $d "$X" > f5-$p.log 2>&1;for i in $(seq 1 1600);do [ -f $d/err.txt ] && break;head -c 12 $d/log.json 2>/dev/null | grep -q '"done"' && break;sleep 1.5;done;head -c 120 s-$p.log;echo;bash kp3.sh $p; }
one $P 2d fm_${K}_2d & one $((P+1)) new3d fm_${K}_3d & wait
for m in 2d 3d;do echo "$K $m $(ls fm_${K}_$m | grep -c jpg) 장 $(cat fm_${K}_$m/err.txt 2>/dev/null | head -c 200)";done
