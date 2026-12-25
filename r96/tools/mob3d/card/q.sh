# 촬영 줄: bash q.sh <줄 이름> '<mode> <지역> <첫번호> <끝번호>' …  차례로 찍는다
cd /tmp/w; export NODE_PATH=$(npm root -g) SW_URL=http://127.0.0.1:4412/m0/; q=$1; shift
for j in "$@"; do set -- $j; a=(); for n in $(seq $3 $4); do a+=("시간수문장 $n\$|gate$n"); done; L=$(IFS=,; echo "${a[*]}"); for try in 1 2; do nice node film6.mjs $1 $2 "$L" > film/$q-$1-$2.log 2>&1; grep -q " done " film/$q-$1-$2.log && break; done; echo "$(date -u +%H:%M) $j $(tail -n1 film/$q-$1-$2.log | cut -c1-80)" >> film/$q.txt; done
