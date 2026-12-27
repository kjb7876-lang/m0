#!/bin/bash
# 짓고, 게임에 넣고, 검사 둘을 함께 돌린다
cd /tmp/h; bash ma.sh "$@"; bash c07.sh ${LST:-r2821.txt} >/dev/null; cd /tmp/w/wts; node r96/qa/${R:-r2821}/${R:-r2821}-cpu-check.cjs 2>&1 | grep -aE "PASS|FAIL" | cut -c1-200
