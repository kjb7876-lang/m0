cd /tmp/w/gt; mkdir -p st; G=node_modules/.bin/gltf-transform; I=/tmp/w/st/t/raw.glb
$G resample $I st/a.glb >/dev/null && $G prune st/a.glb st/b.glb >/dev/null && $G webp st/b.glb st/c.glb --quality ${Q:-90} >/dev/null && $G meshopt st/c.glb st/out.glb --level medium >/dev/null; ls -la st/out.glb
