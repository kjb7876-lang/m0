# bash ship.sh <묶음 파일> <종류…> : 다시 짓고 묶어 게임 폴더에 넣고 그 종만 검사
cd /tmp/h; B=$1; shift; R=$(echo $B | grep -o '[0-9]*'); N=
for k in "$@"; do for x in $(cat $B); do y=${x#*=}; [ ${y%%:*} = $k ] && N="$N ${x%%=*}"; done; done
bash ${BUILD:-bat.sh} $N 2>&1 | grep -v 높이; bash pk.sh $N > /dev/null
for k in "$@"; do for x in $(cat $B); do y=${x#*=}; [ ${y%%:*} = $k ] && { g=$(grep -o "^ $k:{glb:'[^']*'" /tmp/w/wts/r96/client-source/mob-3d-hf-r1410.js | sed "s/.*glb:'//;s/'//"); cp p/${x%%=*}.glb /tmp/w/wts/r96/runtime-text/$g; }; done; node /tmp/w/wts/r96/qa/r$R/r$R-cpu-check.cjs $k 2>&1 | grep -E "FAIL|PASS|Error"| cut -c1-200; done
