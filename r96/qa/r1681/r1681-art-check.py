#!/usr/bin/env python3
"""R1681 장치 조각 그림 검사(PIL 만). 화면 검증은 아니다.
줄 = device-way-r1681.js 표의 차례, 칸 = 여덟 조각. 조각이 비거나, 칸 끝에서 잘리거나, 둘로 나뉘거나, 흰 테가 있거나, 그 장치와 다른 색이면 실패한다."""
import re, sys
from pathlib import Path
from PIL import Image, ImageStat

ROOT = Path(__file__).resolve().parents[2]
SITE = [ROOT / 'runtime-text', ROOT / 'hospital-three-pc/site']
CELL, COLS = 48, 8
bad, n = 0, 0


def ok(name, passed, detail=''):
    global bad, n
    n += 1
    bad += not passed
    print(('PASS ' if passed else 'FAIL ') + name + ('' if passed else ' ' + str(detail)[:600]))


js = (ROOT / 'client-source/device-way-r1681.js').read_text(encoding='utf8')
body = js[js.index('const rows=Object.freeze({'):js.index('const SAY=')]
rows = [a or b for a, b in re.findall(r"(?:'([A-Z0-9-]+)'|\b([a-z0-9]+)):R\('\w+','\w+'(?:,1)?\)", body)]
im = Image.open(SITE[0] / 'assets/r1681/device-shards.webp').convert('RGBA')
ok('줄이 표와 맞는다', len(rows) == 66 and im.size == (CELL * COLS, CELL * len(rows)), (im.size, len(rows)))
size = [float(v) for v in re.search(r'BIG=Object\.freeze\(\[([\d., ]+)\]\)', js).group(1).split(',')]
made = [float(v) for v in re.search(r'SIZE = \[([\d., ]+)\]', (ROOT.parent / 'scripts/r1681-device-shards.py').read_text(encoding='utf8')).group(1).split(',')]
ok('화면에서 그리는 크기가 떼어 낸 크기와 같다(결의 굵기가 장치와 맞는다)', size == made, (size, made))


def parts(cell):
    """이어진 덩어리의 크기들(알파 96 넘는 점)"""
    a = cell.getchannel('A').load()
    left = {(x, y) for y in range(CELL) for x in range(CELL) if a[x, y] > 96}
    out = []
    while left:
        stack = [left.pop()]
        k = 1
        while stack:
            x, y = stack.pop()
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1), (x + 1, y + 1), (x - 1, y - 1), (x + 1, y - 1), (x - 1, y + 1)):
                if q in left:
                    left.remove(q)
                    stack.append(q)
                    k += 1
        out.append(k)
    return sorted(out, reverse=True)


thin, cutoff, split, halo, dark, seen = [], [], [], [], [], {}
for r, key in enumerate(rows):
    means = []
    for c in range(COLS):
        cell = im.crop((c * CELL, r * CELL, (c + 1) * CELL, (r + 1) * CELL))
        p = parts(cell)
        if not p or sum(p) < 150:
            thin.append((key, c, p[:3]))
            continue
        if len(p) > 1 and sum(p[1:]) > p[0] * .06:
            split.append((key, c, p[:3]))
        a = cell.getchannel('A')
        rim = [a.getpixel(q) for i in range(CELL) for q in ((i, 0), (i, CELL - 1), (0, i), (CELL - 1, i))]
        if max(rim) > 40:
            cutoff.append((key, c, max(rim)))
        px = [cell.getpixel((x, y)) for y in range(CELL) for x in range(CELL)]
        edge = [sum(v[:3]) / 3 for v in px if 20 < v[3] < 170]
        core = [sum(v[:3]) / 3 for v in px if v[3] >= 240]
        if edge and core and sum(edge) / len(edge) > sum(core) / len(core) + 12:
            halo.append((key, c, round(sum(edge) / len(edge)), round(sum(core) / len(core))))
        means.append(sum(core) / max(1, len(core)))
        h = cell.tobytes()
        if h in seen:
            split.append((key, c, '같은 조각', seen[h]))
        seen[h] = (key, c)
    if means and sum(means) / len(means) < 42:
        dark.append((key, round(sum(means) / len(means))))
ok('조각 528개가 모두 있고 너무 작지 않다', not thin, thin)
ok('조각 하나는 한 덩어리다(떨어진 부스러기·같은 조각 없음)', not split, split)
ok('칸 끝에서 잘린 조각이 없다', not cutoff, cutoff)
ok('가장자리에 밝은 테가 없다', not halo, halo)
ok('어두운 바닥에 묻히지 않는다(줄마다 평균 밝기 42 넘게)', not dark, dark)
print(f'R1681 art {n - bad}/{n} 통과')
sys.exit(bool(bad))
