#!/usr/bin/env python3
"""R1645 기믹 물건 시트 검사(PIL 만 쓴다). 심사 8.49 권고를 숫자로 옮긴 것.
 ① 서서·밟아서 푸는 물건은 바닥선에 곧게 잘리며 가라앉지 않는다: 부서지는 칸에 남은 그림이 제자리 그림과 같은 높이에서 가장 잘 맞아야 한다.
 ② 풀 수 있는 물건은 어두운 바닥에 묻히지 않는다: 몸의 평균 밝기 하한. 대면 구역에 서는 물건은 옆폭도 본다(판처럼 얇아 보이지 않게).
 ④ 베어서 푸는 물건은 베인 자국대로 갈라져 조각이 제자리 그림 밖으로 움직이고, 서서·밟아서 푸는 물건은 갈라지지 않는다. 심사 8.51 권고 2.
 ③ 표의 크기·중심과 실제 그림이 맞는다: 물건 키(top)가 가만히 있는 칸의 실제 키와 같고, 가장자리에 닿아 잘리지 않는다.
쓰는 법: python3 r96/qa/r1640/object-check.py [이름…]   (다른 폴더의 그림을 재려면 R1640_ART=폴더)"""
import math
import os
import re
import sys
from PIL import Image, ImageChops, ImageFilter, ImageStat

R96 = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SRC = open(os.path.join(R96, 'client-source', 'boss-gimmick-data-r1640.js'), encoding='utf-8').read()
DIR = os.environ.get('R1640_ART') or os.path.join(R96, 'runtime-text', 'assets', 'r1640')
CELL, SMALL = 288, 72
ART = {n: tuple(map(float, v)) for n, _, *v in re.findall(r"(\w+):A\('(\w+)',([\d.]+),([\d.]+),([\d.]+),([\d.]+)", SRC)}
VERB = {}
for verb, art in re.findall(r"dream\('(cut|step|stand)','[^']*','#[0-9A-Fa-f]{6}','(\w+)'", SRC) + re.findall(r"row\((?:'[^']*'|\[[^\]]*\]),'(cut|step|stand)',.*?\bart:'(\w+)'", SRC):
    VERB.setdefault(art, set()).add(verb)
SHARDS = {'ampoule', 'flute'}  # 유리·뼈피리는 조각이 튀어 바닥으로 떨어지는 것이 맞다
FLAME = {'brazier': .2}  # 표의 키는 화로 몸까지, 불꽃은 그 위로 솟는다
DREAM = set(re.findall(r"dream\('stand','[^']*','#[0-9A-Fa-f]{6}','(\w+)',STEPS", SRC))


def cell(im, k):
    r, q = divmod(k, 6)
    return im.crop((q * CELL, r * CELL, (q + 1) * CELL, (r + 1) * CELL))


def solid(a, v=150):
    return a.point(lambda x: 255 if x > v else 0)


def grain(c):
    """몸의 결(밝기에서 번진 밝기를 뺀 값)과 또렷한 자리"""
    a = c.getchannel('A').resize((SMALL, SMALL), Image.BOX)
    L = c.convert('RGB').convert('L').resize((SMALL, SMALL), Image.BOX)
    b = L.filter(ImageFilter.GaussianBlur(3))
    return [x - y for x, y in zip(L.tobytes(), b.tobytes())], [x > 150 for x in a.tobytes()]


def sunk(im):
    """부서지는 칸이 제자리에서 몇 점 내려앉았나(288칸 기준). 남은 것이 적은 칸은 재지 않는다"""
    g0, m0 = grain(cell(im, 14))
    whole, out = sum(m0), []
    for k in (17, 18, 19):
        g, m = grain(cell(im, k))
        if sum(m) < whole * .22:
            continue
        best = (-9, 0)
        for dy in range(0, 31):
            sxy = sxx = syy = n = 0
            for i in range(dy * SMALL, SMALL * SMALL):
                j = i - dy * SMALL
                if m[i] and m0[j]:
                    x, y = g[i], g0[j]
                    sxy += x * y
                    sxx += x * x
                    syy += y * y
                    n += 1
            if n >= max(60, sum(m) * .5) and sxx and syy:
                best = max(best, (sxy / math.sqrt(sxx * syy), dy))
        out.append(best[1] * CELL // SMALL)
    return max(out or [0])


def body(im, k):
    return solid(cell(im, k).getchannel('A'))


def split(im):
    """부서지는 칸의 조각이 제자리 그림 밖으로 얼마나 나갔나(물건 넓이에 대한 비)"""
    base = body(im, 14)
    room, whole = base.filter(ImageFilter.MaxFilter(9)), base.histogram()[255]
    return max(ImageChops.subtract(body(im, k), room).histogram()[255] for k in (16, 17, 18)) / whole


def check(name):
    scale, px, py, top = ART[name]
    im = Image.open(os.path.join(DIR, name + '.webp')).convert('RGBA')
    bad = []
    if im.size != (CELL * 6, CELL * 4):
        return ['시트 크기 %dx%d' % im.size], {}
    c = cell(im, 10)
    a = c.getchannel('A')
    m = solid(a)
    box = m.getbbox()
    light = ImageStat.Stat(c.convert('RGB').convert('L'), m).mean[0]
    wide = (box[2] - box[0]) / CELL * scale
    high = (py * .75 - box[1]) / CELL * scale
    down = sunk(im) if VERB.get(name, set()) & {'stand', 'step'} and name not in SHARDS else 0
    if down > 8:
        bad.append('바닥선에 잘리며 %d점 가라앉음' % down)
    verbs, gone = VERB.get(name, set()), split(im)
    if len(verbs) > 1:
        bad.append('베는 일과 서는 일이 같은 시트를 씀')
    if 'cut' in verbs and gone < .04:
        bad.append('베었는데 갈라지지 않음 %.3f' % gone)
    if verbs and 'cut' not in verbs and name not in SHARDS and gone > .02:
        bad.append('베지 않았는데 조각이 움직임 %.3f' % gone)
    if light < 55:
        bad.append('몸이 어두움 %d' % light)
    if name == 'cable' and light < 110:
        bad.append('검은 케이블이 바닥에 묻힘 %d' % light)
    if name in DREAM and wide < 1.1:
        bad.append('옆폭이 좁아 판처럼 보임 %.2f칸' % wide)
    if not -.12 <= high - top <= .12 + FLAME.get(name, 0):
        bad.append('표의 키 %.2f, 실제 %.2f' % (top, high))
    if min(box[0], box[1], CELL - box[2], CELL - box[3]) < 3:
        bad.append('칸 가장자리에 닿음')
    return bad, dict(sunk=down, split=round(gone, 3), light=round(light), wide=round(wide, 2), high=round(high, 2))


def main():
    names = sys.argv[1:] or sorted(ART)
    used = {a for a in VERB if a in ART}
    n = 0
    if len(ART) < 60 or len(used) < 60 or not DREAM:
        print('FAIL 표를 못 읽음', len(ART), len(used), len(DREAM))
        sys.exit(1)
    for name in names:
        bad, m = check(name)
        n += bool(bad)
        print('FAIL' if bad else 'PASS', name, m, '; '.join(bad))
    print('%d / %d 통과' % (len(names) - n, len(names)))
    sys.exit(1 if n else 0)


main()
