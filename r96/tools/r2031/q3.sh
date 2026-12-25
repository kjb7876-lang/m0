# 촬영 줄: bash q3.sh <목록 파일> — 한 줄에 '<2d|new> <칸>'. 위에서부터 꺼내 찍는다(파일을 고치면 바로 반영). 실패하면 한 번 더.
cd /tmp/w; export NODE_PATH=$(npm root -g) SW_URL=http://127.0.0.1:4411/m0/; Q=$1
while [ ! -f stopq3 ]; do j=$(flock $Q.lock bash -c "head -1 $Q; sed -i 1d $Q"); [ -z "$j" ] && { sleep 5; continue; }; set -- $j; m=$1; read p z n < <(grep "^$2 " jobs.txt); read zz OX OY < <(grep "^$z " zones.txt); export OX OY; unset F; [ -f $p/env ] && . $p/env; export F; rm -f film/$p-$m.done
for t in 1 2; do timeout 1500 node film.mjs $m $z "$n" $p-$m > film/$p-$m.log 2>&1 && touch film/$p-$m.done && break; done; done
