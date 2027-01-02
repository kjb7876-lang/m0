# ex.sh glb png cols clip:t,t,... : 쉼표로 적은 때를 낱낱이 펼쳐 sh.sh 로
m=$1;o=$2;n=$3;shift 3;A=();for a in "$@";do c=${a%%:*};for t in $(echo ${a#*:}|tr , ' ');do A+=("$c:$t");done;done;bash /tmp/w/va/sh.sh $m $o $n "${A[@]}"
