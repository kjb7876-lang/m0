#!/usr/bin/env python3
"""R1684 맞은 자리에 남는 조각 시트 검사 (PIL 만 씀): 칸·여백, 또렷한 조각인지, 흰 테가 없는지, 서로 다른 모양인지(색만 바꾼 것이 아닌지), 몸을 비켜 빠져나가는지."""
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parents[3]
DIR = ROOT / 'r96/runtime-text/assets/r1684'
W, H, PX, PY, N = 256, 224, 100, 96, 12
NAMES = 'metal plate glass cloth gauze thread slime jelly water paper feather fur ember bark stone bone wire'.split()
passed, failed = 0, []


def ok(name, cond, note=''):
    global passed
    if cond:
        passed += 1
    else:
        failed.append(name)
        print('FAIL', name, note)


def cells(im):
    return [im.crop(((i % 6) * W, (i // 6) * H, (i % 6) * W + W, (i // 6) * H + H)) for i in range(N)]


def solid(c, v=128):
    return c.getchannel('A').point(lambda a: 255 if a > v else 0)


def area(m):
    return m.histogram()[255]


def pieces(m):
    """붙어 있지 않은 조각 수(6px 넘는 것)"""
    px, seen, n = m.load(), set(), 0
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            if px[x, y] and (x, y) not in seen:
                q, k = [(x, y)], 0
                seen.add((x, y))
                while q:
                    a, b = q.pop()
                    k += 1
                    for u, v in ((a + 2, b), (a - 2, b), (a, b + 2), (a, b - 2)):
                        if 0 <= u < W and 0 <= v < H and (u, v) not in seen and px[u, v]:
                            seen.add((u, v))
                            q.append((u, v))
                n += k > 1
    return n


sheets = {}
for n in NAMES:
    f = DIR / f'left-{n}.webp'
    ok(f'{n}: 그림이 있다', f.exists())
    if not f.exists():
        continue
    im = Image.open(f).convert('RGBA')
    ok(f'{n}: 여섯 칸씩 두 줄', im.size == (W * 6, H * 2), im.size)
    ok(f'{n}: 60KB 를 넘지 않는다', f.stat().st_size <= 60_000, f.stat().st_size)
    c = sheets[n] = cells(im)
    m = [solid(x) for x in c]
    a = [area(x) for x in m]
    ok(f'{n}: 맞는 순간 첫 칸부터 보인다', a[0] >= 250, a[0])
    ok(f'{n}: 마지막 칸에서는 거의 사라진다', a[11] <= max(a) * .25, a)
    ok(f'{n}: 갑자기 끊기지 않는다(이웃 칸 넓이가 절반 넘게 뛰지 않음)', all(abs(p - q) <= max(a) * .55 for p, q in zip(a, a[1:])), a)
    ok(f'{n}: 과하지 않다(칸의 1/7 안)', max(a) <= W * H / 7, max(a))
    edge = [x.getchannel('A') for x in c]
    rim = max(max(e.crop(b).getextrema()[1] for b in ((0, 0, W, 2), (0, H - 2, W, H), (0, 0, 2, H), (W - 2, 0, W, H))) for e in edge)
    ok(f'{n}: 칸 끝에서 잘리지 않는다', rim <= 24, rim)
    # 흐린 막이 아니라 또렷한 조각: 보이는 점 가운데 짙은 점이 절반을 넘는다
    seen = area(solid(c[3], 20))
    ok(f'{n}: 조각이 또렷하다', a[3] >= seen * .5, (a[3], seen))
    ok(f'{n}: 여러 조각으로 흩어진다', pieces(m[4]) >= (3 if n in ('gauze', 'wire', 'cloth') else 5), pieces(m[4]))
    # 때린 반대쪽(오른쪽)으로 빠져나간다: 영웅 몸(가슴 자리 좌우 16px)보다 오른쪽에 있는 넓이
    right, left_ = area(m[4].crop((PX + 16, 0, W, H))), area(m[4].crop((0, 0, PX - 16, H)))
    ok(f'{n}: 때린 반대쪽으로 빠져나간다', right >= max(1, left_) * 2.5 and right >= a[4] * .55, (right, left_, a[4]))
    # 흰 테: 가장자리의 흐린 점이 바로 안쪽의 점보다 밝으면 배경을 잘못 떼어 낸 것
    al = c[3].getchannel('A')
    inner = al.point(lambda v: 255 if v > 200 else 0)
    outer = ImageChops.subtract(al.point(lambda v: 255 if 40 < v < 120 else 0), Image.new('L', al.size))
    g = c[3].convert('RGB').convert('L')

    def mean(mask):
        h = g.histogram(mask)
        t = sum(h)
        return sum(i * v for i, v in enumerate(h)) / t if t else 0

    ok(f'{n}: 흰 테가 없다', mean(outer) <= mean(inner) + 26, (round(mean(outer)), round(mean(inner))))

# 색을 빼고 보아도 서로 다른 그림이다: 두 칸에서 겹치는 넓이 비율
names = list(sheets)
worst = (0, '')
for i, p in enumerate(names):
    for q in names[i + 1:]:
        r = []
        for f in (2, 5):
            a, b = solid(sheets[p][f], 90), solid(sheets[q][f], 90)
            r.append(area(ImageChops.darker(a, b)) / max(1, area(ImageChops.lighter(a, b))))
        worst = max(worst, (sum(r) / 2, f'{p}/{q}'))
ok('열일곱 장이 서로 다른 모양이다(겹침 0.42 아래)', worst[0] < .42, worst)
# 날아가는 결도 다르다: 쇠·돌은 떨어지고, 불티는 오르고, 종이·깃털은 떠 있다


def mid(n, f):
    px = solid(sheets[n][f], 90).load()
    h = [sum(1 for x in range(W) if px[x, y]) for y in range(H)]
    return sum(y * v for y, v in enumerate(h)) / max(1, sum(h))


if len(sheets) == len(NAMES):
    drop = {n: round(mid(n, 7) - mid(n, 0)) for n in NAMES}
    heavy, light = min(drop[n] for n in ('metal', 'plate', 'stone')), max(drop[n] for n in ('paper', 'feather', 'fur'))
    ok('무거운 것은 떨어지고 가벼운 것은 떠돈다', heavy >= 30 and light <= heavy - 6, drop)
    top = lambda n, f: solid(sheets[n][f], 60).getbbox()[1]
    ok('불티는 위로 오른다', top('ember', 5) <= top('ember', 0) - 25, (top('ember', 0), top('ember', 5)))
ink = ROOT / 'r96/runtime-text/assets/r1213/ink-dispersal12.webp'
ok('혼령의 먹안개는 있던 시트(256 열두 칸)', ink.exists() and Image.open(ink).size == (3072, 256))
print(f'R1684 art {passed}/{passed + len(failed)} 통과')
raise SystemExit(1 if failed else 0)
