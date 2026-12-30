# bv.sh 이름 : 짓고 미리보기, 덩치 큰 저장분은 지운다
k=$1; cd /tmp/bkA; python3 -W ignore build.py ts_$k > /tmp/sp31/b_$k.log 2>&1 || { echo FAIL $k; tail -3 /tmp/sp31/b_$k.log; }; rm -rf out/ts_$k/cache; bash /tmp/sp31/pv.sh $k 170 >/dev/null 2>&1
