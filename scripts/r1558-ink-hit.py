#!/usr/bin/env python3
"""R1558: 밝은 터짐 시트(r100/sig-hit-pale)의 바깥 꽃잎을 먹색으로 바랜 새 시트를 만든다(원본은 그대로).

칸마다 꽃 가운데에서 가장 먼 꽃잎 끝까지를 1 로 두고, 안쪽 .45 까지는 원래 밝은 빛을 남기고
바깥으로 갈수록 먹색(원래 명암의 결은 남김)으로 옮긴다. 알파와 칸 자리는 원본과 같다.
로컬에서만 쓴다(numpy). CI 검사는 결과 그림만 PIL 로 본다.
"""
from pathlib import Path
import numpy as np
from PIL import Image

A = Path(__file__).resolve().parent.parent / 'r96/runtime-text/assets'
C, N, INK = 160, 12, np.array([74, 72, 82], float)

src = np.asarray(Image.open(A / 'r100/sig-hit-pale.webp').convert('RGBA')).astype(float)
out = src.copy()
yy, xx = np.mgrid[0:C, 0:C]
for i in range(N):
    cell = out[:, i * C:(i + 1) * C]
    m = cell[..., 3] > 20
    if not m.any():
        continue
    d = np.hypot(xx - 81, yy - 87)
    k = np.clip((d / np.percentile(d[m], 97) - .45) / .45, 0, 1)
    k = (k * k * (3 - 2 * k) * .88)[..., None]
    lum = cell[..., :3].mean(-1, keepdims=True) / 200
    cell[..., :3] = cell[..., :3] * (1 - k) + INK * np.clip(lum, .3, 1.2) * k
Image.fromarray(np.clip(out + .5, 0, 255).astype('uint8'), 'RGBA').save(
    A / 'r1556/sig-hit-pale-ink.webp', lossless=True, quality=80, method=6)
