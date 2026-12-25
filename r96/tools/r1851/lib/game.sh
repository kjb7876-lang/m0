#!/bin/bash
# game.sh 번호 : 지은 모델(out/root.glb)을 묶고, 이 보스만의 시험 게임 자리(http://127.0.0.1:<4500+번호>/m0/)에 넣는다. 표 줄은 /tmp/b2/<번호>/row.js(없으면 견본으로 만들어 준다)
#  다른 보스·다른 갈래의 파일은 건드리지 않는다. 모델이나 row.js 를 바꿀 때마다 다시 돌린다(약 6초).
set -e; n=$1; W=/tmp/b2/$n; o=$W/out; eval "$(python3 /tmp/b2/lib/bosses.py $n sh)"; [ -e $W/row.js ] || python3 /tmp/b2/lib/bosses.py $n row > $W/row.js
if [ -z "$NOPACK" ];then cd /tmp/gt; npx gltf-transform dedup $o/root.glb $o/k0.glb >/dev/null; npx gltf-transform webp $o/k0.glb $o/k1.glb --quality ${Q:-88} >/dev/null; npx gltf-transform meshopt $o/k1.glb $o/k2.glb >/dev/null; fi
{ echo "(window.__STORYWORLD_BOSS3D_KINDS__=window.__STORYWORLD_BOSS3D_KINDS__||[]).push({"; cat $W/row.js; echo "});"; } > $W/kinds-b.js; node --check $W/kinds-b.js
KINDSB=$W/kinds-b.js GLBS="$GLBN=$o/k2.glb" bash /tmp/b2/lib/lane.sh $n $((4500+n)); sha256sum $o/k2.glb | cut -c1-64; stat -c '%s 바이트' $o/k2.glb
