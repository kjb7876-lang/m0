# raw.glb -> 게임용
cd /tmp/w/gt; G=node_modules/.bin/gltf-transform; I=/tmp/w/rt/t/raw.glb
$G resample $I a.glb >/dev/null && $G prune a.glb b.glb >/dev/null && $G webp b.glb c.glb --quality ${Q:-88} >/dev/null && $G meshopt c.glb out.glb --level medium >/dev/null; ls -la raw.glb a.glb c.glb out.glb 2>/dev/null
