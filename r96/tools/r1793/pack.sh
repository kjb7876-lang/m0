cd /tmp/w/gt; mkdir -p ek; G=node_modules/.bin/gltf-transform; I=/tmp/w/ek/t/raw.glb
$G resample $I ek/a.glb >/dev/null && $G prune ek/a.glb ek/b.glb >/dev/null && $G webp ek/b.glb ek/c.glb --quality ${Q:-90} >/dev/null && $G meshopt ek/c.glb ek/out.glb --level medium >/dev/null; ls -la ek/out.glb
