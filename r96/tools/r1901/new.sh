#!/bin/bash
# new.sh <이름표…> : 지금까지 만든 모든 자산으로 게임을 다시 짓고(site.sh) 이름표들의 검사를 돌린다. 결과 ck/new.txt
cd /home/user/m0; A=$(git status --short r96/runtime-text/assets/r1590 | awk '{print $2}' | xargs -n1 basename); cd /tmp/bk; bash site.sh $A boss3d-kinds-c.js boss3d-kinds-d.js boss3d-atelier-r1590.js; { tail -2 site.log; bash chk.sh "$@"; date -u; } > ck/new.txt 2>&1
