#!/usr/bin/env python3
"""R1650 배경에 묻히던 고유 스킬 그림 여섯 장 검사(PIL 만). 심사 권고(2026-12-24): 장화·모래낫은 어두운 바닥에, 쇠숫자는 같은 밝기 바닥에, 시계·뼈 갈비는 같은 색 바닥에 묻히고, 얼음 난파는 닿기 전 떠 보였다.

 - edge: 빛이 드는 왼쪽 위 가장자리(먹선 안쪽 띠)의 밝기. 어두운 바닥(약 .21) 위에서 모양이 읽히려면 이만큼 밝아야 한다.
 - deep: 가장자리 띠 밝기 ÷ 속 밝기. 속이 어두워야 같은 색 바닥 위에서 조각의 테두리가 읽힌다.
 - under: 닿기 전(6~9칸) 떠 있는 몸 바로 아래 바닥 줄에 자리 표시가 있는가.
쓰기: python3 r96/qa/r1650/read-check.py [그림 폴더]
"""
import os, sys
from PIL import Image, ImageChops, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(HERE, '..', '..', 'runtime-text', 'assets', 'r1647'))
WANT = {  # 이름: (edge 최소, deep 최소)
    'blood-footprint': (.38, None), 'sand-scythe': (.42, None), 'iron-numerals': (.46, None),
    'clock-shatter': (.38, 1.20), 'bone-ribs': (.52, 1.30)}


def cells(name):
    im = Image.open(os.path.join(DIR, name + '.webp')).convert('RGBA')
    return [im.crop((i % 6 * 256, i // 6 * 256, i % 6 * 256 + 256, i // 6 * 256 + 256)) for i in range(24)]


def mean(lum, mask):
    h = lum.histogram(mask)
    n = sum(h)
    return sum(i * v for i, v in enumerate(h)) / n / 255 if n else 0


def bands(c):  # 몸에서 먹선(약 4점)을 벗긴 뒤, 왼쪽 위로 난 가장자리 띠와 그 속
    a = c.getchannel('A').point(lambda v: 255 if v > 150 else 0)
    body = a.filter(ImageFilter.MinFilter(7))
    deep = body.filter(ImageFilter.MinFilter(7))
    lit = ImageChops.subtract(body, ImageChops.offset(body, 3, 4))
    return lit, deep


def main():
    bad = 0
    for n, (e0, d0) in WANT.items():
        e = d = k = 0
        for c in cells(n)[9:14]:
            lit, deep = bands(c)
            lum = c.convert('L')
            x, y = mean(lum, lit), mean(lum, deep)
            e += x
            d += x / max(.01, y)
            k += 1
        e, d = e / k, d / k
        ok = e >= e0 and (d0 is None or d >= d0)
        bad += not ok
        print('%s %-16s 가장자리 %.2f (%.2f 이상) 가장자리÷속 %.2f%s' % ('PASS' if ok else 'FAIL', n, e, e0, d, '' if d0 is None else ' (%.2f 이상)' % d0))
    for n in ('polar-wreck',):
        got = []
        for c in cells(n)[6:9]:
            got.append(sum(c.getchannel('A').crop((88, 194, 168, 206)).histogram()[90:]) / (80 * 12))
        ok = min(got) >= .5
        bad += not ok
        print('%s %-16s 닿기 전 바닥 자리 %.2f (.50 이상)' % ('PASS' if ok else 'FAIL', n, min(got)))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
