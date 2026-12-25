# pvm.sh 출력.jpg "모듈 이름" ... : 여러 모듈을 작게 그려 한 장으로 본다
cd /tmp/r1640/sig; o=$1; shift; L=""; N=""
for p in "$@"; do set -- $p; m=$1; shift; for n in "$@"; do rm -rf raw/$n; L="$L$m $n
"; N="$N $n"; done; done
printf "%s" "$L" | RES=${RES:-256} SM=${SM:-6} P=${P:-4} bash jobs.sh
for n in $N; do grep -A12 Traceback out/j-$n.log | tail -8; done
F=${F:-6,8,9,10,11,12,13,14,15,16,17,18,20} S=${S:-150} python3 rawc.py $o $N
