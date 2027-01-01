#!/usr/bin/env python3
"""R4528 보라검 천사의 검 한 자루. 무대 시트 dist01 의 '검' 칸은 다섯 자루가 한 무더기라, 날아다니면 덤불처럼 엉켜 보였다.
같은 무대에 꽂힌 검(보랏빛 날, 가시처럼 휜 검은 막이, 흰 구슬)을 본떠 한 자루만 새로 그려 빈 7번 칸에 넣는다. 원본 시트는 그대로 둔다.
쓰는 법: python3 r96/tools/r4528/angel-sword.py"""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, '..', '..', 'runtime-text', 'assets')
sys.path.insert(0, os.path.join(HERE, '..', '..', 'qa', 'r2953')); from relief import *  # noqa


dome = lambda d: np.sqrt(np.clip(1 - d ** 2, 0, 1))


def limbs(o, L, col, base=.1):
    for P0, w0, w1, z in L: d, _ = tube(P0, w0, w1); o.add(base + z + w0 * dome(d), sm(1, .94, d), col)


def sword():
    o = Clay(); t = np.clip((Y + .36) / 1.32, 0, 1); w = .098 - .030 * t - .068 * sm(.86, 1., t)
    m = sm(.0, -.012, np.abs(X) - w) * (Y > -.40) * (Y < .965)
    o.add(.07 + .07 * (1 - np.abs(X) / np.maximum(w, .01)), m, c(150, 104, 214))
    o.paint(sm(.004, -.006, X) * m, c(196, 158, 246)); o.paint(sm(.012, .003, np.abs(X)) * m * (Y < .78), c(250, 240, 255))  # 볕 드는 쪽 면과 가운데 빛나는 금
    dark = c(46, 36, 54)
    for s in (-1, 1):  # 가시처럼 위로 휜 막이
        limbs(o, [([(0, -.40), (.15 * s, -.40), (.27 * s, -.47), (.33 * s, -.60)], .050, .012, .13)], dark); limbs(o, [([(.10 * s, -.40), (.17 * s, -.33), (.20 * s, -.24)], .030, .007, .11)], dark)
    limbs(o, [([(0, -.38), (0, -.62), (0, -.84)], .044, .036, .13)], c(64, 46, 70))
    for i in range(5): y = -.50 - i * .07; o.paint(sm(.013, .004, np.abs(Y - y - .3 * X)) * (np.abs(X) < .05), c(150, 118, 176))
    e = np.hypot(X / .075, (Y + .89) / .075); o.add(.18 + .07 * dome(e), sm(1, .88, e), c(244, 240, 252)); return o.image(1., base=True)


if __name__ == '__main__':
    im = Image.open(os.path.join(A, 'r2951', 'dist01.webp')).convert('RGBA'); s = sword().convert('RGBA').resize((244, 244), Image.LANCZOS)
    assert im.crop((768, 512, 1024, 768)).getbbox() is None, '7번 칸이 비어 있지 않다'
    im.paste(s, (768 + 6, 512 + 6)); im.save(os.path.join(A, 'r4528', 'dist01.webp'), quality=92, method=6, alpha_quality=100)
    b = Image.new('RGBA', (976, 976), (70, 60, 84, 255)); b.alpha_composite(s.resize((976, 976), Image.BICUBIC)); b.convert('RGB').save('/tmp/sword.jpg')
