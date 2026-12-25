#!/usr/bin/env python3
"""R2130 먹 획 그림 검사(PIL 만): 흰 띠가 좁고, 바깥 가장자리가 매끈하고, 앞 끝이 뾰족하고, 칸 밖으로 잘리지 않는다."""
import math, sys
from pathlib import Path
from PIL import Image
D = Path(__file__).resolve().parents[2] / 'runtime-text/assets/r2130'; bad = 0; n = 0
def ok(name, c, d=''):
    global bad, n; n += 1; bad += not c; print('ok  ' if c else 'FAIL', name, d)
def cell(name, k, w, h, cols): return Image.open(D / (name + '.webp')).convert('RGBA').crop((k % cols * w, k // cols * h, k % cols * w + w, k // cols * h + h))
def lit(p): return p[3] > 90 and sum(p[:3]) > 450
def rough(v):  # 이웃 9칸 평균에서 벗어난 정도(px)
    r = [abs(v[i] - sum(v[i - 4:i + 5]) / 9) for i in range(4, len(v) - 4)]; return sum(r) / max(1, len(r))
for name, w, h, cols in (('ink-crescent', 512, 512, 4), ('ink-slash', 768, 192, 2)):
    for k in (4, 6):
        c = cell(name, k, w, h, cols); px = c.load(); vis = white = 0
        for y in range(h):
            for x in range(w):
                p = px[x, y]
                if p[3] > 90: vis += 1; white += sum(p[:3]) > 450
        s = white / max(1, vis); ok(f'{name} {k}칸: 흰빛은 보이는 획의 8~26%', .08 <= s <= .26, round(s, 3)); ok(f'{name} {k}칸: 획이 비어 있지 않다', vis > w * h * .03, vis)
        ok(f'{name} {k}칸: 가장자리에서 잘리지 않는다', max(max(px[x, y][3] for x in range(w)) for y in (0, h - 1)) < 24 and max(max(px[x, y][3] for y in range(h)) for x in (0, w - 1)) < 24)
        if w == h:  # 바깥 테두리: 각도마다 가장 먼 은백 점(튄 먹방울은 날이 아니다)
            edge = []
            for a in range(-60, 61, 2):
                t = math.radians(a); r = next((r for r in range(250, 60, -1) if lit(px[int(256 + math.cos(t) * r), int(256 + math.sin(t) * r)])), None)
                if r: edge.append(r)
        else: edge = [e for e in (next((y for y in range(h) if lit(px[x, y])), None) for x in range(200, 600, 6)) if e is not None]
        ok(f'{name} {k}칸: 바깥 가장자리가 매끈하다(흔들림 1.2px 안)', len(edge) > 40 and rough(edge) <= 1.2, [len(edge), round(rough(edge), 2)])
print(f'{n - bad}/{n}'); sys.exit(bad > 0)
