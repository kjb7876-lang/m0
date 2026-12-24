# GLB 줄이기: bash pack.sh <작업칸> → gt/<작업칸>/out.glb
cd /tmp/w/gt; x=$1; mkdir -p $x; G=node_modules/.bin/gltf-transform; I=/tmp/w/$x/t/raw.glb
$G resample $I $x/a.glb >/dev/null && $G prune $x/a.glb $x/b.glb >/dev/null && $G webp $x/b.glb $x/c.glb --quality ${Q:-90} >/dev/null && $G meshopt $x/c.glb $x/out.glb --level medium >/dev/null; ls -la $x/out.glb
