cd /tmp/w/gt; mkdir -p gd; G=node_modules/.bin/gltf-transform; I=/tmp/w/gd/t/raw.glb
$G resample $I gd/a.glb >/dev/null && $G prune gd/a.glb gd/b.glb >/dev/null && $G webp gd/b.glb gd/c.glb --quality ${Q:-90} >/dev/null && $G meshopt gd/c.glb gd/out.glb --level medium >/dev/null; ls -la gd/out.glb
