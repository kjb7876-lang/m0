#!/bin/bash
# fin.sh <spec…> : 모델을 묶고(pack) 떠 있는 조각·휘는 무기를 재고 게임 자산 자리와 표에 넣는다(셋씩 나란히). 끝나면 new.sh 로 게임을 다시 짓고 검사한다
cd /tmp/bk;one(){ local s=$1 n k;n=$(python3 -c "import sys;sys.path.insert(0,'/tmp/bk');import importlib;print(importlib.import_module('spec.$s').GAMEROW['file'])");python3 build.py $s pack > ck/b_$s.log 2>&1;tail -n 1 ck/b_$s.log;bash float.sh $s > ck/f_$s.log 2>&1;tail -n 1 ck/f_$s.log;bash put.sh $s $n;(flock 9;python3 row.py $s) 9>/tmp/bk/.row; }
export -f one;printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'
K=$(python3 -c "import sys;sys.path.insert(0,'/tmp/bk');import importlib;print(*[importlib.import_module('spec.'+s).GAMEROW['kid'] for s in sys.argv[1:]])" "$@");bash new.sh $K;cat ck/new.txt
