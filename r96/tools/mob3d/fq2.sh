# 촬영 줄: 한 줄에 "F|모드|지역|이름(정규식)|나올 이름[|바꿀 이름|바꿀 id]" — 뒤 둘은 증원으로만 나오는 중간보스를 찍을 때
export NODE_PATH=$(npm root -g) SW_URL=http://127.0.0.1:4411/m0/
cat "$1" | xargs -P ${P:-2} -d '\n' -I{} bash -c 'IFS="|" read -r F m z n o as id <<< "{}"; AS="$as" ASID="$id" F=$F node film.mjs $m $z "$n" $o > film/$o.log 2>&1; echo "$(date -u +%H:%M) $? $o" >> film/queue.log'
