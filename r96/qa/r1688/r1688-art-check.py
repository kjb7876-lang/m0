#!/usr/bin/env python3
"""R1688 버려진 보관소(RD-5) 사물함이 바닥과 같은 각으로 비스듬히 서 있는지 본다(그림 파일만 읽는다)."""
import re
import sys
from pathlib import Path

from PIL import Image

R = Path(__file__).resolve().parents[2]
src = (R / 'client-source/dream-score-r1677-data.js').read_text(encoding='utf8')
before, after = re.search(r"'RD-5':N\('([^']+)','([^']+)'", src).groups()
done = []


def ok(name, good, note=''):
    done.append(bool(good))
    print(('PASS ' if good else 'FAIL ') + name, '' if good else note)


def low(im, a, b):
    """가로 a~b(0~1) 띠에서 가장 아래 그림 점(0~1)."""
    m = im.getchannel('A').point(lambda v: 255 if v > 60 else 0)
    x0, _, x1, _ = m.getbbox()
    w = x1 - x0
    return m.crop((int(x0 + a * w), 0, max(int(x0 + b * w), int(x0 + a * w) + 1), im.height)).getbbox()[3] / im.height


def show(p):
    f = R / 'runtime-text/assets' / (p + '.webp')
    return Image.open(f).convert('RGBA') if f.exists() else None


A, B = show(before), show('r1677/' + after)
ok('두 그림이 모두 있다', A and B, (before, after))
gap = low(A, .15, .4) - low(A, 0, .08)
ok('사물함 밑변이 마름모꼴이다(앞 모서리가 옆 모서리보다 5% 넘게 아래)', gap > .05, round(gap, 3))
gap = low(B, .12, .3) - low(B, 0, .05)
ok('두드린 뒤 그림도 같은 각이다', gap > .05, round(gap, 3))
ok('앞뒤 그림의 도화지 높이가 같다(크기가 튀지 않게)', A.height == B.height, (A.size, B.size))
ok('도화지 밖으로 잘린 곳이 없다', B.getchannel('A').crop((0, 0, 1, B.height)).getextrema()[1] == 0 and B.getchannel('A').crop((B.width - 1, 0, B.width, B.height)).getextrema()[1] == 0)
hole = B.getchannel('A').point(lambda v: 255 if v > 200 else 0).crop((250, 90, 300, 420)).getextrema()[0]
ok('열린 안쪽이 비쳐 보이지 않는다', hole == 255 or B.width < 300, hole)
print(f'R1688 {sum(done)}/{len(done)}')
sys.exit(0 if all(done) else 1)
