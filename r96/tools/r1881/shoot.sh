#!/bin/bash
# shoot.sh <이름표> <지역> '<보스 이름>' <N> <포트> ['<추가 JSON>'] ['<자리>' 또는 3d] [뒷말] [3d] : 2D 와 새 3D 를 같은 크기 기준(N)으로 열어 film5 로 찍는다 → /tmp/w/fm_<이름표>_{2d,3d}. 다 찍으면 창을 닫는다
# 일곱째 값이 3d 면 새 3D 만 다시 찍고(2D 는 앞서 찍은 것을 쓴다), '[x,y]' 면 그 자리에서 찍는다(자리도 정하고 3D 만 찍으려면 아홉째에 3d). 여덟째 값은 폴더 이름 뒤에 붙는 말(모자란 구간만 따로 찍어 merge_x.py 로 끼울 때)
K=$1;P=$5;SUF=$8;O=;[ "$7" = 3d -o "$9" = 3d ] && O=1;[ "$7" = 3d ] || export SPOT="${7:-}";X=${6:-'{}'};cd /tmp/w;export ZN=$4 ZONE=$2 BOSS="$3" KID=$K SW_URL=http://127.0.0.1:4419/m0/
one(){ local p=$1 m=$2 d=$3;for k in 1 2;do bash dstart3.sh $p $m 1280 720 2;for i in $(seq 1 200);do grep -q "ready\|Error" s-$p.log && break;sleep 1.5;done;grep -q ready s-$p.log && break;echo "다시 $p $(head -c 200 s-$p.log)";bash kp3.sh $p;done
 rm -rf $d;bash film5.sh $p $d "$X" > f5-$p.log 2>&1;for i in $(seq 1 1600);do [ -f $d/err.txt ] && break;head -c 12 $d/log.json 2>/dev/null | grep -q '"done"' && break;sleep 1.5;done;head -c 120 s-$p.log;echo;bash kp3.sh $p; }
[ -n "$O" ] || one $P 2d fm_${K}${SUF}_2d & one $((P+1)) new3d fm_${K}${SUF}_3d & wait
for m in 2d 3d;do echo "$K $m $(ls fm_${K}${SUF}_$m | grep -c jpg) 장 $(cat fm_${K}${SUF}_$m/err.txt 2>/dev/null | head -c 200)";done
