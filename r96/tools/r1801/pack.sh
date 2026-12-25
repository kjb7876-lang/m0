cd /tmp/w/gt; mkdir -p sg; G=node_modules/.bin/gltf-transform; I=/tmp/w/sg/t/raw.glb
$G resample $I sg/a.glb >/dev/null && $G prune sg/a.glb sg/b.glb >/dev/null && $G webp sg/b.glb sg/c.glb --quality ${Q:-90} >/dev/null && $G meshopt sg/c.glb sg/out.glb --level medium >/dev/null; ls -la sg/out.glb
