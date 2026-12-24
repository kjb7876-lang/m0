# 붙이기 전 실패 확인 → 게임 표에 붙이기 → 짓기·줄이기·검사: bash ship.sh <칸> <r####> <종류> <파일> '<이름>' '<원화 폴더 이름>' <지역> [옛 표…]
cd /home/user/m0; K=$1;r=$2;k=$3;f=$4;n=$5;a=$6;z=$7;shift 7; echo "--- 붙이기 전"; grep -q "^ $k:{glb" r96/client-source/mob-3d-hf-r1410.js && echo 이미_붙음 || node r96/qa/$r/$r-cpu-check.cjs 2>&1 | grep -v "^$" | head -2
grep -q "^ $k:{glb" r96/client-source/mob-3d-hf-r1410.js || PX=${PX:-200} python3 r96/tools/mob3d/wire.py . ${r^^} $k assets/$r/$f.glb "$n" "$a" 12 ${TURN:-25} $z "$@"; bash /tmp/w/pk.sh $K assets/$r/$f.glb $r | tail -9
