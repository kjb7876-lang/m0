# 묶고 넣고 그 종만 검사: c07.sh <묶음 표> [이름…]
cd /tmp/h; T=$1; shift; N=${*:-$(cut -d' ' -f1 $T)}; bash pk.sh $N >/dev/null; R=$(basename $T .txt)
for n in $N; do set -- $(grep "^$n " $T); cp p/$1.glb /tmp/w/wts/r96/runtime-text/assets/mob3d/$3.glb; echo $2; done > /tmp/c07.k
xargs -P 4 -I{} sh -c "node /tmp/w/wts/r96/qa/$R/$R-cpu-check.cjs {} 2>&1 | grep -aE '^R28.*PASS|Assertion|ERR|Error' | head -\${LN:-1} | cut -c1-260" < /tmp/c07.k
