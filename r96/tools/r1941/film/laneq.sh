#!/bin/bash
# laneq.sh 포트 : 앞서 도는 lane.sh 가 끝나면 /tmp/w/queue.txt 의 첫 줄부터 하나씩 꺼내 찍는다(줄이 비면 끝)
P=$1; while pgrep -f "lane.sh $P " >/dev/null; do sleep 5; done
while :; do J=$(flock /tmp/w/queue.lock bash -c 'J=$(head -1 /tmp/w/queue.txt); sed -i 1d /tmp/w/queue.txt; echo "$J"'); [ -z "$J" ] && { echo "queue empty $P"; break; }; bash /tmp/w/lane.sh $P "$J" ; done >> /tmp/w/lane-$P.log 2>&1
