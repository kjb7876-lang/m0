#!/bin/bash
# 원화가 돌아오는 순간의 사슬 각도를 재고 다시 짓기를 되풀이: seat.sh 횟수 '동작,각도,시각' …
k=$1;shift;cd /tmp/b2/24
for i in $(seq 1 $k);do cp seat.json /tmp/b2/24/t/seat.old;for r in 1 2 3;do (cd /tmp/gt && timeout -k 5 100 node /tmp/b2/24/t/dev.mjs /tmp/b2/24/t/seat.new.json "$@" > /tmp/b2/24/t/dev.log 2>&1) && break;done; grep ">[SFB] " /tmp/b2/24/t/dev.log | cut -c1-190; python3 - <<'P'
import json;a=json.load(open('/tmp/b2/24/seat.json'));a.update(json.load(open('/tmp/b2/24/t/seat.new.json')));json.dump(a,open('/tmp/b2/24/seat.json','w'))
P
timeout 590 python3 /tmp/b2/lib/build.py 24 2>&1 | grep "Error\|^동작";done
