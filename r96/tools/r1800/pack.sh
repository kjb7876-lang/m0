cd /tmp/w/gt; mkdir -p an; G=node_modules/.bin/gltf-transform; I=/tmp/w/an/t/raw.glb
$G resample $I an/a.glb >/dev/null && $G prune an/a.glb an/b.glb >/dev/null && $G webp an/b.glb an/c.glb --quality ${Q:-90} >/dev/null && $G meshopt an/c.glb an/out.glb --level medium >/dev/null; ls -la an/out.glb
