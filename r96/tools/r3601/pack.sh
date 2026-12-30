# pack.sh 이름 : k0 을 줄여 k2 로
export PATH=/tmp/n24/node_modules/node/bin:$PATH; unset NODE_OPTIONS; g=/tmp/gt/node_modules/.bin/gltf-transform; d=/tmp/bkA/out/ts_$1
$g webp $d/k0.glb $d/k1.glb --quality ${Q:-90} >/dev/null 2>&1 && $g meshopt $d/k1.glb $d/k2.glb >/dev/null 2>&1; rm -f $d/k1.glb; echo $1 $(stat -c %s $d/k2.glb)
