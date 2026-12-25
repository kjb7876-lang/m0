# 사몽 방·이야기 방 섞어 찍기: bash qs.sh <줄> '<mode> <지역> <첫 이름>' … (몹 목록은 lists/<지역>-<첫>.txt 한 줄에 '이름|out[|기증지역;기증id]')
cd /tmp/w; export NODE_PATH=$(npm root -g) SW_URL=http://127.0.0.1:4412/m0/; q=$1; shift
for j in "$@"; do set -- $j; L=$(paste -sd, lists/$2-$3.txt); for try in 1 2; do nice node film6b.mjs $1 $2 "$L" > film/$q-$1-$2-$3.log 2>&1; grep -q " done " film/$q-$1-$2-$3.log && break; done; echo "$(date -u +%H:%M) $j $(tail -n1 film/$q-$1-$2-$3.log | cut -c1-80)" >> film/$q.txt; done
