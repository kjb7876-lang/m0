# 촬영 줄: 한 줄에 "F 모드 지역 이름|나올 이름"
export NODE_PATH=$(npm root -g) SW_URL=http://127.0.0.1:4411/m0/
cat "$1" | xargs -P 2 -d '\n' -I{} bash -c 'IFS="|" read -r F m z n o <<< "{}"; F=$F node film.mjs $m $z "$n" $o > film/$o.log 2>&1; echo "$(date -u +%H:%M) $? $o" >> film/queue.log'
