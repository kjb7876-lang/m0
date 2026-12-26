#!/usr/bin/env python3
"""R2530 자아 회복도 화면의 먹빛 머리카락 — 아직 돌아오지 않은 자리에 드리우는 가는 붓선.
이 스크립트가 숫자로 그린다(외부 그림 없음).  python3 scripts/build-self-growth-r2530.py
"""
import hashlib, json, math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[1] / 'r96/runtime-text/assets/r2530'; OUT.mkdir(parents=True, exist_ok=True)
W, H, K = 900, 1032, 2                              # 초상 자리(가로 1 : 세로 1.147)와 같은 비율, 두 배로 그려 줄인다
R = random.Random(2530)

def strand(u, sway, phase, y0, reach):
    """정수리에서 갈라져 어깨 아래로 흘러내리는 한 올: u = 가르마에서 옆으로 벌어진 정도(-1~1)"""
    p = []
    for i in range(61):
        t = i / 60; open_ = .02 + .30 * (1 - math.exp(-5.2 * t)) + .17 * t
        x = .5 + u * open_ + sway * math.sin(phase + t * 6.2) * t ** 1.3 + .012 * math.sin(phase * 3 + t * 19) * t
        p.append((x * W * K, (y0 + t * reach) * H * K))
    return p

def hair():
    im = Image.new('L', (W * K, H * K)); d = ImageDraw.Draw(im)
    for _ in range(104):                            # 한 타래에 여러 올 — 고르게 퍼진 줄무늬가 아니라 뭉치고 비는 머리카락
        u = R.uniform(-1, 1); sway = R.gauss(0, .035); ph = R.uniform(0, 6.28); lit = R.uniform(.25, 1); reach = R.uniform(.62, 1.08)
        for _ in range(R.randint(5, 13)):
            p = strand(u + R.gauss(0, .022), sway + R.gauss(0, .006), ph + R.gauss(0, .12), R.uniform(-.02, .05), reach + R.uniform(-.1, .05)); v = lit * R.uniform(.35, 1)
            for a in range(0, 60, 3):               # 올마다 굵기·진하기가 붓처럼 변한다
                t = a / 60; s = math.sin(math.pi * min(1, t * 1.02 + .04)) ** .6; d.line(p[a:a + 4], fill=int(235 * v * s), width=2 if s * v < .55 else 3)
    im = im.resize((W, H), Image.LANCZOS); soft = im.filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * .35)); a = Image.composite(im, soft, im.point(lambda v: 255 if v > 30 else v * 8))
    Image.merge('RGBA', (Image.new('L', (W, H), 196), Image.new('L', (W, H), 188), Image.new('L', (W, H), 176), a)).save(OUT / 'hair.webp', quality=60, method=6, alpha_quality=45)

hair()
F = {'hair.webp': '아직 돌아오지 않은 자리에 드리우는 먹빛 머리카락'}
(OUT / 'index.json').write_text(json.dumps({'round': 'R2530', 'note': '코드로 그린 그림. 외부 그림 없음. 초상은 assets/r1770, 조각 그림은 assets/r2100, 붓글씨·붓 자국·낙관은 assets/r2293 을 그대로 쓴다.',
    'files': [{'file': k, 'use': u, 'source': '이 저장소의 scripts/build-self-growth-r2530.py', 'bytes': (OUT / k).stat().st_size, 'sha256': hashlib.sha256((OUT / k).read_bytes()).hexdigest()} for k, u in F.items()]}, ensure_ascii=False, indent=1) + '\n')
print((OUT / 'hair.webp').stat().st_size)
