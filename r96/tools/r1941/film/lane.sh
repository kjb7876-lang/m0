#!/bin/bash
# lane.sh 포트 작업… : 작업 = 번호:이름:mode:설정:끝  (한 편에 새 화면 하나씩, 끝나면 닫고 다음 편)
P=$1; shift; export SW_URL=http://127.0.0.1:4419/m0/ NOATL=1
env84(){ export ZONE=sz115-P-2 DONOR=dist00,dist00-boss BOSS='코어 아래의 검은 뿌리' KID=coreroot SPOT='[24,28]'; }
env85(){ export ZONE=sz115-S01-1 DONOR=ep1a11,mb-ep1a11 BOSS='봉합부인' KID=hostess SPOT='[15,37]'; }
env86(){ export ZONE=sz115-S02-1 DONOR=ep1a08,mb-ep1a08 BOSS='순찰자' KID=patroller SPOT='[25.5,19.5]'; }
env87(){ export ZONE=sz115-S03-7 DONOR=cult06,c106-mid BOSS='검은 고리' KID=blackloop SPOT='[15,17]'; }
env98(){ export ZONE=sz115-M-1 DONOR=kair02,kair-great-03 BOSS='미카엘라' KID=michaela SPOT='[17.5,17.5]'; }
env91(){ export ZONE=sz115-S07-3 DONOR=hando03,h103-boss BOSS='페르소나' KID=persona SPOT='[21,24.5]'; }
for J in "$@"; do IFS=: read -r N O M C E <<<"$J"; env$N; echo "$(date -u +%T) start $J"; bash /tmp/w/kp.sh $P; sleep 1; rm -f /tmp/w/s-$P.log; bash /tmp/w/dstart_sm.sh $P $M 1280 720 2; bash /tmp/w/autofilm.sh $P /tmp/w/f$N/$O $E /tmp/w/$C.json
 for i in $(seq 1 900); do sleep 4; [ -f /tmp/w/f$N/$O/err.txt ] && { echo "err $J"; break; }; grep -q '"done":1' /tmp/w/f$N/$O/log.json 2>/dev/null && break; done; echo "$(date -u +%T) end $J $(ls /tmp/w/f$N/$O | grep -c jpg)"; done; bash /tmp/w/kp.sh $P; echo "lane done"
