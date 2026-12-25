# R2180 고리 그림 검사(PIL 만): 테두리가 매끈한지 픽셀로 잰다. 같은 잣대로 옛 그림(r1153 deploy-ring)은 떨어진다(잣대가 흠을 잡는다는 증거).
import math, os, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'runtime-text', 'assets')
bad = 0


def ok(name, cond, info=''):
    global bad
    print('PASS' if cond else 'FAIL', name, '' if cond else info)
    bad += not cond


def rough(im, x0, cw, ch, cx, cy, rx, ry):
    """둘레를 따라 고리 가운데가 이웃 각도의 평균에서 얼마나 튀는가(고리 반지름의 %)."""
    px = im.load()
    mid = []
    for k in range(180):
        a = k * math.pi / 90
        s = w = 0.0
        for j in range(-28, 29):
            f = 1 + j / 100
            x, y = cx + rx * f * math.cos(a), cy + ry * f * math.sin(a)
            i0, j0 = int(x), int(y)
            v = 0.0
            for dx in (0, 1):
                for dy in (0, 1):
                    q = px[x0 + min(cw - 1, max(0, i0 + dx)), min(ch - 1, max(0, j0 + dy))]
                    v += (1 - abs(x - i0 - dx)) * (1 - abs(y - j0 - dy)) * q[3] * max(q[:3]) / 255
            if v > 40:
                s += v * f
                w += v
        mid.append(s / w if w else None)
    if None in mid:
        return 99.0
    return max(abs(mid[k] - sum(mid[(k + d) % 180] for d in range(-6, 7)) / 13) for k in range(180)) * 100


old = Image.open(os.path.join(R, 'r1153', 'deploy-ring.webp')).convert('RGBA')
r_old = rough(old, 0, 256, 256, 127.5, 169.5, 95, 35)
ok('잣대 확인: 옛 고리는 거칠다', r_old > 1.5, r_old)
p = os.path.join(R, 'r2180', 'foot-ring.webp')
if not os.path.exists(p):
    ok('새 고리 그림이 있다', False, p)
    sys.exit(1)
im = Image.open(p).convert('RGBA')
ok('크기 1280x64(128x64 칸 열 개)', im.size == (1280, 64), im.size)
r_new = rough(im, 128, 128, 64, 63.5, 31.5, 35.8, 17.9)
ok('새 고리 선이 매끈하다(옛 것의 1/3 아래)', r_new < r_old / 3, (r_new, r_old))
px = im.load()
A = lambda c, x, y: px[c * 128 + x, y][3]
step = max(abs(A(0, x, y) - A(0, x - 1, y)) for x in range(1, 128) for y in range(64))
ok('빛 웅덩이 가장자리가 툭 끊기지 않는다(이웃 픽셀 차 45 아래)', step < 45, step)
line = max(abs(A(1, x, y) - A(1, x, y - 1)) for x in range(128) for y in range(1, 64))
ok('고리 선 가장자리도 번져 풀린다(이웃 픽셀 차 110 아래)', line < 110, line)
edge = max(max(A(c, x, y) for x in range(128) for y in (0, 63)) for c in range(10)), max(max(A(c, x, y) for y in range(64) for x in (0, 127)) for c in range(10))
ok('칸 가장자리는 비어 있다(옆 칸이 새지 않음)', max(edge) <= 4, edge)
peak = []
for c in range(2, 10):
    peak.append(max((A(c, x, y), x, y) for x in range(128) for y in range(64)))
ok('도는 빛 여덟 칸이 다 보인다', all(v[0] > 150 for v in peak), peak)
ok('도는 빛의 밝은 자리가 옮겨 다닌다', len({(v[1] // 16, v[2] // 16) for v in peak}) >= 5, peak)
print('실패', bad)
sys.exit(1 if bad else 0)
