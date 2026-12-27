# 다시 짓고 넣고 그 종만 검사: c05.sh <이름…>
cd /tmp/h; F=; B=; for n in "$@"; do case $n in 104-*|105-*|15-red*) F="$F $n";; *) B="$B $n";; esac; done
([ -n "$F" ] && bash bat.sh $F | cut -c1-90) & [ -n "$B" ] && bash bbt.sh $B | cut -c1-90; wait; bash pk.sh "$@" >/dev/null
for n in "$@"; do k=$(tr ' ' '\n' < r2805.sh | grep "^$n=" | sed 's/.*[a-z0-9]=//;s/^[^=]*=//;s/:.*//' | head -1); k=$(tr ' ' '\n' < r2805.sh | grep "^$n=" | cut -d= -f2 | cut -d: -f1); g=$(grep -o "^ $k:{glb:'[^']*'" /tmp/w/wts/r96/client-source/mob-3d-hf-r1410.js | sed "s/.*glb:'//;s/'//"); cp p/$n.glb /tmp/w/wts/r96/runtime-text/$g; echo $k $g; done > /tmp/c05.txt
cut -d' ' -f1 /tmp/c05.txt | xargs -P 4 -I{} sh -c 'node /tmp/w/wts/r96/qa/r2805/r2805-cpu-check.cjs {} 2>&1 | grep -aE "^R2805.*PASS|Assertion|ERR" | head -1 | cut -c1-170'
cd /tmp/w/wts; node r96/qa/r2805/reach.cjs $(cut -d' ' -f2 /tmp/c05.txt) | grep "FAIL\|PASS"; node r96/qa/r2801/fold.cjs $(cut -d' ' -f2 /tmp/c05.txt)
