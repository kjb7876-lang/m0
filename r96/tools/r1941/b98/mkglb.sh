#!/bin/bash
# 핏빛 수호로 추격자 모델 압축: 그림 webp, 형상 meshopt → 게임 자산과 촬영 서버
set -e
mkdir -p /tmp/s98/ov; cd /tmp/gt; npx gltf-transform webp /tmp/gt/s98/root.glb /tmp/s98/ov/k1.glb --quality ${Q:-92} >/dev/null; npx gltf-transform meshopt /tmp/s98/ov/k1.glb /tmp/s98/ov/k2.glb >/dev/null
stat -c %s /tmp/s98/ov/k2.glb; sha256sum /tmp/s98/ov/k2.glb | cut -c1-64
