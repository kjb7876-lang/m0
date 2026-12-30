# acts.sh 이름… : 큰 동작 다시 짓고(미리보기 없이) 게임 자리·검사 표까지
cd /tmp/sp31; for k in "$@"; do echo $k; done | xargs -P 4 -I{} bash -c 'NOPV=${NOPV-1} SRC=/tmp/bkA/out/ts_{}/k2.glb NOEX= bash act.sh {}' | /bin/grep 실패; bash put.sh; python3 tests.py
