cd /tmp/w/gt; mkdir -p mc; G=node_modules/.bin/gltf-transform; I=/tmp/w/mc/t/raw.glb
$G resample $I mc/a.glb >/dev/null && $G prune mc/a.glb mc/b.glb >/dev/null && $G webp mc/b.glb mc/c.glb --quality ${Q:-90} >/dev/null && $G meshopt mc/c.glb mc/out.glb --level medium >/dev/null; ls -la mc/out.glb
