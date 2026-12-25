#!/bin/bash
# chk.sh <이름표…> : 보스마다 r1591, 함께 r1590·r1821 을 나란히 돌리고 요약만
cd /home/user/m0; mkdir -p /tmp/bk/ck; for k in "$@"; do (ONLY=$k node r96/qa/r1591/r1591-cpu-check.cjs > /tmp/bk/ck/$k.log 2>&1; echo "$k $(grep -c '^FAIL\|"ok":false\|✗' /tmp/bk/ck/$k.log) $(tail -1 /tmp/bk/ck/$k.log | cut -c1-200)") & done
(node r96/qa/r1590/r1590-cpu-check.cjs > /tmp/bk/ck/r1590.log 2>&1; echo "r1590 $(tail -1 /tmp/bk/ck/r1590.log | cut -c1-200)") & wait
(node r96/qa/r1821/r1821-cpu-check.cjs > /tmp/bk/ck/r1821.log 2>&1; echo "r1821 $(tail -1 /tmp/bk/ck/r1821.log | cut -c1-200)")
