#!/bin/bash
# kp.sh 포트… : 내가 띄운 시험 페이지만 닫는다
for P in "$@"; do for r in $(pgrep -f "dserve[23].mjs $P " | head -1); do ks=$(pgrep -P $r); gk=""; for k in $ks; do for g in $(pgrep -P $k); do gk="$gk $g $(pgrep -P $g)"; done; done; kill -KILL $gk $ks $r 2>/dev/null; echo "closed $P"; done; done
