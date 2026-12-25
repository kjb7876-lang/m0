#!/bin/bash
# wtc.sh <작업 폴더> "<sync 에 넘길 이름…>" <이름표…> : 목록 맞추기 → 게임 짓기 → 보스마다 r1591, 함께 r1590·r1821·r1780·r1781·r1396
W=$1;A=$2;shift 2;cd $W;python3 scripts/sync-r99.py $A | tail -1
[ -d r96/hospital-three-pc/site ] && mv r96/hospital-three-pc/site /tmp/wtsite-old;python3 scripts/build-r96.py | tail -1 | cut -c1-120;git checkout HEAD -- r96/build-result.json;rm -rf /tmp/wtsite-old
one(){ (${3:+env ONLY=$3} node $2 > /tmp/bk/ck/wt_$1.log 2>&1;echo "$1 $(tail -n 1 /tmp/bk/ck/wt_$1.log|cut -c1-160)"); }
for k in "$@";do one $k r96/qa/r1591/r1591-cpu-check.cjs $k & done;wait
one r1590 r96/qa/r1590/r1590-cpu-check.cjs & one r1821 r96/qa/r1821/r1821-cpu-check.cjs &
for r in r1780 r1781 r1396;do f=$(ls r96/qa/$r/*check.cjs 2>/dev/null | head -1);[ -n "$f" ] && one $r $f & done;wait
