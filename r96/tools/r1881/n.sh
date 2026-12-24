#!/bin/bash
# n.sh <지역> '<보스 이름>' <이름표> <포트> : 그 지역 일반 몹의 기준 키(N, r1435 zoneN)를 잰다(새 3D 화면에서만 잡힘). 크기 비교와 촬영에서 두 화면이 같은 N 을 쓰게 하려고
bash /tmp/w/hero1.sh $4 $1 "$2" $3 2.3 4419 n_$3 > /tmp/bk/ck/n_$3.log 2>&1; echo "$3 $1 $(grep -o '\\"z[^}]*}' /tmp/bk/ck/n_$3.log | head -1) $(grep -o 'oksize.*' /tmp/bk/ck/n_$3.log | cut -c1-120)"
