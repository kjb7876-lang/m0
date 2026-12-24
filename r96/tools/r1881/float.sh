#!/bin/bash
# float.sh <spec> [m0|k0] : 떠 있는 조각 검사(공격·시전·피격·사망·걷기 40자세를 초록 배경에 그려 덩어리를 센다). 덩어리가 있는 자세만 보여 준다
K='['; add(){ K="$K[\"$1\",$2,$3],"; }
for t in 0 1.7; do add idleS 0 $t; add idleF 0 $t; add idleB 180 $t; done
for t in 0.1 0.35 0.6 0.9; do add walkS 0 $t; add walkF 0 $t; add walkB 180 $t; done
for t in 0.3 0.6 0.86; do add atk1S 0 $t; add atk1F 0 $t; add atk1B 180 $t; done
for t in 0.55 0.98; do add castS 0 $t; add castF 0 $t; add castB 180 $t; done
for t in 0.08; do add hitS 0 $t; add hitF 0 $t; add hitB 180 $t; done
for t in 0.8 1.6 2.3; do add deathS 0 $t; done
K="${K%,}]"; python3 /tmp/w/float2d.py /$1/${2:-k0}.glb 640 3.8 "$K" 40 | grep -v "덩어리 0 "
