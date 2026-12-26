# bash pk2.sh <raw.glb> <출력.glb> : 옷 입은 사람(R2799) 줄이기
cd /tmp/w/gt; G=node_modules/.bin/gltf-transform; T=/tmp/h/tmp/$(basename $2 .glb); $G resample $1 $T.a.glb >/dev/null && $G prune $T.a.glb $T.b.glb >/dev/null && $G webp $T.b.glb $T.c.glb --quality 90 >/dev/null && $G meshopt $T.c.glb $2 --level medium >/dev/null; ls -la $2 | awk '{print $5}'
