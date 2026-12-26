# bash put94.sh <이름…> : 짓고 줄여 R2795 자리에 넣기
cd /tmp/h; bash bbt.sh "$@" | grep -v 높이; bash pk.sh "$@" >/dev/null; for n in "$@"; do r=$(grep "/$n/" /tmp/w/wts/r96/qa/r2795/r2795-cpu-check.cjs | grep -o "r2795-[^']*glb"); echo $n $r; cp p/$n.glb /tmp/w/wts/r96/runtime-text/assets/mob3d/$r; done
