# GLB 줄이기: bash pack.sh <몹> <나갈 파일>. gltf-transform(npm i @gltf-transform/cli)이 있는 폴더를 GT 로
GT=${GT:-/tmp/w/gt}; O=${OUT:-/tmp/w/o}/$1; G=$GT/node_modules/.bin/gltf-transform; mkdir -p "$(dirname "$2")"
$G resample $O/raw.glb $O/a.glb >/dev/null && $G prune $O/a.glb $O/b.glb >/dev/null && $G webp $O/b.glb $O/c.glb --quality ${Q:-90} >/dev/null && $G meshopt $O/c.glb $O/out.glb --level medium >/dev/null && cp $O/out.glb "$2"; ls -la "$2"
