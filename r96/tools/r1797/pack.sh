cd /tmp/w/gt; mkdir -p iw; G=node_modules/.bin/gltf-transform; I=/tmp/w/iw/t/raw.glb
$G resample $I iw/a.glb >/dev/null && $G prune iw/a.glb iw/b.glb >/dev/null && $G webp iw/b.glb iw/c.glb --quality ${Q:-90} >/dev/null && $G meshopt iw/c.glb iw/out.glb --level medium >/dev/null; ls -la iw/out.glb
