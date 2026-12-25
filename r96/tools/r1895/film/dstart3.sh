#!/bin/bash
# dstart2.sh 포트 mode w h dpr  (환경: ZONE BOSS KID SPOT)
cd /tmp/w; (setsid nohup node dserve3.mjs "$@" > s-$1.log 2>&1 & echo $! > s-$1.pid)
