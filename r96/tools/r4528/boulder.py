#!/usr/bin/env python3
"""R4528 발록의 둥지 천장에서 떨어진 바위. 무대 시트 dist06 의 '돌' 칸은 작은 파편이라, 크게 쓰면 떠 있는 판때기처럼 보였다.
모난 큰 바위 하나와 깨진 조각 둘, 밑동에 불길이 스민 금을 빚어 빈 9번 칸에 넣는다. 원본 시트는 그대로 둔다.
쓰는 법: python3 r96/tools/r4528/boulder.py"""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, '..', '..', 'runtime-text', 'assets')
sys.path.insert(0, os.path.join(HERE, '..', '..', 'qa', 'r2953')); from relief import *  # noqa


def rock(seed, cx, cy, w, h, n=34, foot=.0):
    """면으로 깎은 돌덩이: 반쪽 공에 닿는 평면들 가운데 가장 낮은 것"""
    r = np.random.default_rng(seed); x, y = (X - cx) / w, (Y - cy) / h; out = np.full((S, S), 9.); side = np.zeros((S, S))
    for i in range(n):
        a = i * 2.399 + r.uniform(-.25, .25); z = r.uniform(.05, .97); q = np.sqrt(1 - z * z); p = (r.uniform(.84, 1.02) - x * np.cos(a) * q - y * np.sin(a) * q) / max(z, .12); m = p < out; out = np.where(m, p, out); side = np.where(m, i, side)
    return out, side


def boulder():
    o = Clay(); grain = noise(5, 9, 5); big = noise(8, 3, 3)
    def put(seed, cx, cy, w, h, z, col, n):
        H, side = rock(seed, cx, cy, w, h, n); k = np.random.default_rng(seed + 1).uniform(.82, 1.14, n)[side.astype(int)]
        m = sm(.0, .03, H) * (Y < .86 + .035 * (big - .5)); o.add(z + H * min(w, h) * .8 + (grain - .5) * .05, m, col * (k * (.86 + .3 * grain))[..., None])
        return H, side, m
    H, side, m = put(41, -.02, .12, .80, .84, 0, c(112, 96, 92), 30)
    edge = np.zeros((S, S)); [np.maximum(edge, np.abs(np.roll(side, d, ax) - side) > 0, out=edge) for ax in (0, 1) for d in (-2, 2)]; o.paint(blur(edge, 1.1) * m, c(168, 146, 134), .55)  # 모서리에 드는 빛
    crack = np.abs(noise(13, 3.2, 3) - .5 + (noise(21, 15, 2) - .5) * .13); low = sm(-.05, .8, Y); line = sm(.018, .004, crack) * m
    o.paint(line, c(26, 16, 18), .9); o.light(sm(.011, .0, crack) * m * low, c(255, 96, 26)); o.light(sm(.07, .0, crack) * m * low, c(70, 16, 2))  # 밑동으로 갈수록 불이 비치는 금
    soot = sm(.55, .9, Y) * m; o.paint(soot, c(38, 28, 30), .55)
    for a in ((52, -.66, .70, .24, .21, .25), (57, .68, .74, .20, .17, .27), (63, .30, .82, .13, .10, .34)): put(*a, c(104, 88, 86), 16)
    return o.image(.12, key=(1., .92, .84), fill=(.46, .34, .42), base=True)


if __name__ == '__main__':
    im = Image.open(os.path.join(A, 'r2951', 'dist06.webp')).convert('RGBA'); s = boulder()
    x, y = 256 * (9 % 4), 256 + 256 * (9 // 4); assert im.crop((x, y, x + 256, y + 256)).getbbox() is None, '9번 칸이 비어 있지 않다'
    im.paste(s, (x, y)); im.save(os.path.join(A, 'r4528', 'dist06.webp'), quality=92, method=6, alpha_quality=100)
    b = Image.new('RGBA', (768, 768), (120, 84, 120, 255)); b.alpha_composite(s.resize((768, 768), Image.BICUBIC)); b.convert('RGB').save('/tmp/boulder.jpg')
