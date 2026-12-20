#!/bin/bash
# R1504: 무한생존 전 단계 첫 프레임·죽음 옛 그림 전수. 사용: run-all.sh <시작> <끝> <로그>
for ((i=$1;i<$2;i++)); do echo "== $i" >> $3; IDX=$i ROUNDS=2 WARM=3 timeout 400 node first-frames.mjs 2>&1 | grep -E "^(OLD|PASS|FAIL)|Error" | cut -c1-400 >> $3; done
