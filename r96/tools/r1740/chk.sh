# 지역·볼거리·문 검사를 나란히 돌리고 실패만 보여 준다
cd /home/user/m0/r96; for f in ${@:-regions sights doors}; do timeout 280 node qa/r1740/r1740-$f-cpu-check.cjs > /tmp/w/c-$f.txt 2>&1 & done; wait; for f in ${@:-regions sights doors}; do echo "== $f"; grep -E "FAIL" /tmp/w/c-$f.txt | cut -c1-500 | head -12; tail -1 /tmp/w/c-$f.txt | cut -c1-300; done
