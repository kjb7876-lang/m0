# 새 3D 촬영을 뒤에서: bash fnew.sh <칸>
cd /tmp/w; export NODE_PATH=$(npm root -g) SW_URL=http://127.0.0.1:4411/m0/; read p z n < <(grep "^$1 " jobs.txt); read zz OX OY < <(grep "^$z " zones.txt); export OX OY; rm -f film/$p-new.done; [ -f $p/env ] && . $p/env; export F
timeout 1500 node film.mjs new $z "$n" $p-new > film/$p-new.log 2>&1 && touch film/$p-new.done
