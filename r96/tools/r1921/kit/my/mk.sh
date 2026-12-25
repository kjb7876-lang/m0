#!/bin/bash
# mk.sh 폴더 : 모델 압축(그림 webp, 형상 meshopt) → ov/k2.glb
set -e; N=$1; mkdir -p /tmp/$N/ov; cd /tmp/gt; npx gltf-transform webp /tmp/$N/out/root.glb /tmp/$N/ov/k1.glb --quality ${Q:-88} >/dev/null; npx gltf-transform meshopt /tmp/$N/ov/k1.glb /tmp/$N/ov/k2.glb >/dev/null; stat -c %s /tmp/$N/ov/k2.glb; sha256sum /tmp/$N/ov/k2.glb | cut -c1-16
