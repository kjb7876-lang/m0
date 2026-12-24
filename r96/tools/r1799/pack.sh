cd /tmp/w/gt; mkdir -p vc; G=node_modules/.bin/gltf-transform; I=/tmp/w/vc/t/raw.glb
$G resample $I vc/a.glb >/dev/null && $G prune vc/a.glb vc/b.glb >/dev/null && $G webp vc/b.glb vc/c.glb --quality ${Q:-90} >/dev/null && $G meshopt vc/c.glb vc/out.glb --level medium >/dev/null; ls -la vc/out.glb
