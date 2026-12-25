#!/usr/bin/env python3
"""R1682 바닥 재질 시트 검사 (PIL 만 씀): 칸·여백·바닥 자리, 재질끼리 모양이 다른지(색만 바꾼 것이 아닌지), 그 바닥 그림의 색인지."""
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageStat

ROOT = Path(__file__).resolve().parents[3]
TEXT = ROOT / 'r96/runtime-text/assets'
W, H, PX, PY = 384, 320, 192, 200
STEPS = {'soil', 'ash', 'snow', 'sand', 'mud'}
HARD = {'clay', 'tile', 'wood', 'metal'}
# 재질 → 그 색을 견줄 게임 바닥 그림(왼쪽 1024칸)
FLOOR = {'soil': 'r118/tiles/gravepath', 'ash': 'r118/tiles/castle', 'snow': 'r118/tiles/snow', 'sand': 'r1740/tiles/p5a', 'mud': 'r118/tiles/swampmud', 'clay': 'r118/tiles/kitchen', 'tile': 'r118/tiles/arbelia', 'wood': 'r118/tiles/school', 'metal': 'r118/tiles/corevault'}
passed, failed = 0, []


def ok(name, cond, note=''):
    global passed
    if cond:
        passed += 1
    else:
        failed.append(name)
        print('FAIL', name, note)


def cells(im):
    return [im.crop(((i % 6) * W, (i // 6) * H, (i % 6) * W + W, (i // 6) * H + H)) for i in range((im.height // H) * 6)]


def mass(c):
    return sum(c.getchannel('A').histogram()[40:])


def hue(im, box=None):
    a = im.getchannel('A').point(lambda v: 255 if v > 120 else 0) if im.mode == 'RGBA' else None
    r, g, b = ImageStat.Stat(im.convert('RGB'), a).mean
    s = max(1, r + g + b)
    return r / s, g / s, b / s


js = "const w={};globalThis.window=w;globalThis.localStorage={getItem(){return null}};require('vm').runInThisContext(require('fs').readFileSync('r96/client-source/ground-answer-r1682.js','utf8'));const A=w.__STORYWORLD_GROUND_ANSWER_R1682__;console.log(JSON.stringify(Object.fromEntries(Object.keys(A.MATS).map(k=>[k,[A.sheet(k),A.MATS[k]]]))))"
rows = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))
ok('코드가 부르는 재질 = 그려 둔 재질', set(rows) == STEPS | HARD, rows)
ok('발걸음이 있는 재질이 코드와 같다', {k for k, v in rows.items() if v[1]} == STEPS)
peak = {}
for m, (p, step) in rows.items():
    f = TEXT / p.removeprefix('assets/')
    if not f.is_file():
        ok(f'{m}: 시트가 있다', False, str(f))
        continue
    im = Image.open(f).convert('RGBA')
    ok(f'{m}: 여섯 칸 × {3 if step else 2}줄', im.size == (W * 6, H * (3 if step else 2)), im.size)
    ok(f'{m}: 320KB 를 넘지 않는다', f.stat().st_size <= 320_000, f.stat().st_size)
    c = cells(im)
    edge = [i for i, q in enumerate(c) if any(max(q.getchannel('A').crop(b).getextrema()) > 60 for b in ((0, 0, W, 1), (0, H - 1, W, H), (0, 0, 1, H), (W - 1, 0, W, H)))]
    ok(f'{m}: 칸 가장자리에서 잘린 그림이 없다', not edge, edge)
    n = [mass(q) for q in c[:12]]
    top = max(range(12), key=lambda i: n[i])
    ok(f'{m}: 작게 시작해 2~7번째 칸에서 가장 크고 거의 사라지며 끝난다', n[0] < n[top] * .3 and 1 <= top <= 7 and n[11] < n[top] * .3, n)
    ok(f'{m}: 빈 칸이 없고 이웃한 칸이 서로 다르다', all(v > 60 for v in n) and all(ImageStat.Stat(ImageChops.difference(c[i].convert('RGBa'), c[i + 1].convert('RGBa'))).sum[3] > 2000 for i in range(11)), n)
    u = Image.new('L', (W, H))
    for q in c[:12]:
        u = ImageChops.lighter(u, q.getchannel('A').point(lambda v: 255 if v > 60 else 0))
    b = u.getbbox()
    ok(f'{m}: 땅 닿는 자리(가운데)를 둘러싸고 솟는다', abs((b[0] + b[2]) / 2 - PX) < 40 and b[1] < PY - 110 and b[3] > PY + 20 and b[2] - b[0] > 200, b)
    if step:
        s = [mass(q) for q in c[12:18]]
        box = [q.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox() for q in c[12:18]]
        ok(f'{m}: 발걸음은 여섯 칸 모두 작다(내려치기의 1/3 아래)', all(0 < v < n[top] * .34 for v in s) and all(x[2] - x[0] < 170 and x[3] - x[1] < 130 for x in box if x), [s, box])
    peak[m] = c[3]
    src = Image.open(TEXT / (FLOOR[m] + '.webp')).convert('RGB').crop((0, 0, 1024, 1024)).resize((64, 64))
    a, d = hue(c[3]), hue(src)
    lim = .11 if m in ('metal', 'sand') else .075   # 쇠는 불꽃, 모래는 금빛 모래가 섞인다
    ok(f'{m}: 그 바닥 그림과 같은 색 갈래', max(abs(x - y) for x, y in zip(a, d)) < lim, [round(max(abs(x - y) for x, y in zip(a, d)), 3), a, d])
names = list(peak)
for i, a in enumerate(names):
    for b in names[i + 1:]:
        x, y = (peak[k].getchannel('A').point(lambda v: 255 if v > 100 else 0) for k in (a, b))
        inter, union = sum(ImageChops.darker(x, y).histogram()[128:]), sum(ImageChops.lighter(x, y).histogram()[128:])
        gx, gy = peak[a].convert('L'), peak[b].convert('L')
        both = ImageChops.darker(x, y)
        diff = ImageStat.Stat(ImageChops.difference(gx, gy), both).mean[0] if inter else 99
        ok(f'{a}·{b}: 색만 바꾼 그림이 아니다', inter / max(1, union) < .82 and (inter / max(1, union) < .7 or diff > 14), [round(inter / max(1, union), 2), round(diff, 1)])
print(f'R1682 art {passed}/{passed + len(failed)} 통과')
raise SystemExit(1 if failed else 0)
