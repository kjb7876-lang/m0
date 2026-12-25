#!/usr/bin/env python3
"""R1647 보스 고유 스킬 시트 검사 2(PIL 만 사용). 먼저 r1640/sheet-check.py 의 규칙을 그대로 보고, 거기서 놓친 셋을 더 본다.

 - 닿은 뒤(10~16칸)에도 움직이는가: 게임에서는 닿는 칸 10 부터 12칸 뒤 걷힐 때까지가 가장 잘 보인다. 부딪힌 뒤 그림이 굳어 있으면 한 장짜리처럼 보인다.
 - 칸 끝에서 잘리지 않는가: 예전 검사는 맨 끝 두 줄만 봐서, 끝 여섯 줄을 흐리게 지운 잘린 그림이 그대로 지나갔다. 일곱 번째 줄을 본다.
 - 터지는 순간 크기: 한 칸에 비해 너무 작은 그림(거의 안 보임)이 아닌가, 판정 원(지름 1.9칸)과 맞는가.
 - 15세 눈높이(R1648): 벤 자리·피·몸을 다루는 세 장(메스·피 발자국·생체조)에 선명한 빨강이 남아 있지 않은가. 피는 먹에 가까운 검붉은 색, 몸은 핏기 없는 색이어야 한다.

쓰기: python3 r96/qa/r1647/sheet-motion-check.py                표(boss-signature-r1647.js)의 시트 전부
      python3 r96/qa/r1647/sheet-motion-check.py 파일.webp…     고른 시트만
"""
import os, re, sys, types
from PIL import Image, ImageChops, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
R96 = os.path.normpath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(R96, 'client-source', 'boss-signature-r1647.js')
base = types.ModuleType('sheet_check')  # 예전 검사는 불러오기만 해도 돌아서, 마지막 실행 줄만 빼고 읽는다(규칙은 그대로)
base.__file__ = os.path.join(HERE, '..', 'r1640', 'sheet-check.py')
exec(compile(re.sub(r'\nmain\(\)\s*$', '\n', open(base.__file__, encoding='utf-8').read()), base.__file__, 'exec'), base.__dict__)

CELL = 256
MOVE, MOVE_MIN = .20, .08   # 이웃한 두 칸 사이에 바뀐 넓이 ÷ 그림 넓이: 10~16칸 평균, 가장 적은 칸
CUT = 10                    # 끝에서 일곱 번째 줄에 또렷한 점이 이만큼 이어지면 잘린 것(불티·연기 끝은 봐준다)
CALM = ('surgeon-scalpel', 'blood-footprint', 'bio-tank')  # 선명한 빨강을 쓰지 않는 시트
RED = .01                   # 그림에서 선명한 빨강이 차지해도 되는 넓이
WIDE = (1.55, 2.6)          # 닿은 뒤 그림 폭(화면 한 칸 단위). 판정 원 지름 1.9


def count(a, t):  # 문턱보다 밝은 점의 수
    return sum(a.histogram()[t + 1:])


def motion(cells):
    small = [c.resize((64, 64), Image.BOX) for c in cells]
    flat = []
    for c in small:
        o = Image.new('RGB', c.size, (56, 56, 56))
        o.paste(c, (0, 0), c)
        flat.append(o)
    out = []
    for i in range(10, 16):
        r, g, b = ImageChops.difference(flat[i], flat[i + 1]).split()
        body = count(ImageChops.lighter(small[i].getchannel('A'), small[i + 1].getchannel('A')), 76)
        out.append(count(ImageChops.lighter(ImageChops.lighter(r, g), b), 25) / max(1, body))
    return out


def cuts(cells):
    out = []
    for i in range(3, 19):
        a = cells[i].getchannel('A')
        for side, box in (('위', (0, 7, CELL, 8)), ('아래', (0, CELL - 8, CELL, CELL - 7)), ('왼쪽', (7, 0, 8, CELL)), ('오른쪽', (CELL - 8, 0, CELL - 7, CELL))):
            n = count(a.crop(box), 140)
            if n > CUT:
                out.append('%d칸 %s %d점' % (i, side, n))
    return out


def width(cells):  # 닿은 뒤 네 칸 가운데 가장 넓은 폭(칸의 몇 배)
    w = 0
    for i in range(10, 14):
        m = cells[i].getchannel('A').point(lambda v: 255 if v > 110 else 0)
        cols = [x for x in range(CELL) if count(m.crop((x, 0, x + 1, CELL)), 127) > 5]
        if cols:
            w = max(w, (cols[-1] - cols[0] + 1) / CELL)
    return w


def height(cells):  # 닿는 순간(8~12칸) 바닥 위로 솟은 키(점)
    top = 200
    for c in cells[8:13]:
        b = base.solid(c.getchannel('A')).crop((0, 0, CELL, 200)).filter(ImageFilter.MinFilter(3)).getbbox()
        if b:
            top = min(top, b[1])
    return 200 - top


def red(cells):  # 가장 붉은 칸에서 선명한 빨강(밝고, 초록·파랑의 두 배가 넘는 빨강)이 그림에서 차지하는 넓이
    out = 0
    for c in cells[3:19]:
        r, g, b, a = c.split()
        body = a.point(lambda v: 255 if v > 110 else 0)
        loud = ImageChops.multiply(r.point(lambda v: 255 if v > 125 else 0), ImageChops.subtract(r, ImageChops.lighter(g, b), 1, 0).point(lambda v: 255 if v > 70 else 0))
        out = max(out, count(ImageChops.multiply(loud, body), 127) / max(1, count(body, 127)))
    return out


def check(path, scale=None, tall=None):
    bad, m = base.check(path)
    if not m:
        return bad, m
    _, fr = base.cells(path)
    mv = motion(fr)
    m['after'] = round(sum(mv) / len(mv), 2)
    m['least'] = round(min(mv), 2)
    if m['after'] < MOVE:
        bad.append('닿은 뒤 거의 굳어 있음(평균 %.2f < %.2f)' % (m['after'], MOVE))
    if m['least'] < MOVE_MIN:
        bad.append('닿은 뒤 멈춘 칸이 있음(가장 적은 칸 %.2f < %.2f)' % (m['least'], MOVE_MIN))
    c = cuts(fr)
    if c:
        bad.append('칸 끝에서 잘림: ' + ', '.join(c[:4]))
    if os.path.basename(path)[:-5] in CALM:
        m['red'] = round(red(fr), 3)
        if m['red'] > RED:
            bad.append('선명한 빨강이 넓음(%.1f%% > %.0f%%)' % (m['red'] * 100, RED * 100))
    if scale:
        m['wide'] = round(width(fr) * 1.9 * scale, 2)
        if not WIDE[0] <= m['wide'] <= WIDE[1]:
            bad.append('닿은 뒤 그림 폭 %.2f칸이 판정 원(1.9칸)과 맞지 않음' % m['wide'])
        real = height(fr) / CELL * 1.9 * scale
        if tall is None or abs(real - tall) > .25:
            bad.append('표의 키 %s 와 그림의 키 %.1f 가 다름' % (tall, real))
    return bad, m


def table():
    s = open(SRC, encoding='utf-8').read()
    s = s[s.index('const ART='):s.index('let drawn')]
    return [(a, float(sc), float(t)) for a, sc, t in re.findall(r"art:'([a-z0-9-]+)',scale:([\d.]+),tall:([\d.]+)", s)]


def main():
    if len(sys.argv) > 1:
        rows = [(p, None, None) for p in sys.argv[1:]]
    else:
        if not os.path.exists(SRC):
            print('FAIL 표가 없음: ' + os.path.relpath(SRC, R96))
            return 1
        rows = [(os.path.join(R96, 'runtime-text', 'assets', 'r1647', a + '.webp'), sc, t) for a, sc, t in table()]
        if len(rows) < 67:
            print('FAIL 표에 시트가 %d장뿐(67장 이상이어야 함)' % len(rows))
            return 1
    fail = 0
    for p, sc, t in rows:
        if not os.path.exists(p):
            fail += 1
            print('FAIL %s 파일이 없음' % os.path.basename(p))
            continue
        bad, m = check(p, sc, t)
        fail += bool(bad)
        print('%s %s %s %s' % ('FAIL' if bad else 'PASS', os.path.basename(p), m, '; '.join(bad)))
    print('%d / %d 통과' % (len(rows) - fail, len(rows)))
    return 1 if fail else 0


if __name__ == '__main__':
    sys.exit(main())
