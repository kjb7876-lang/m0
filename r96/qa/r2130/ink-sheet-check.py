#!/usr/bin/env python3
"""R2130 먹 획 그림 검사(PIL 만): 흰 띠가 좁고, 바깥 가장자리가 매끈하고, 앞 끝이 뾰족하고, 칸 밖으로 잘리지 않는다."""
import math, re, sys
from pathlib import Path
from PIL import Image
D = Path(__file__).resolve().parents[2] / 'runtime-text/assets/r2130'; bad = 0; n = 0
def ok(name, c, d=''):
    global bad, n; n += 1; bad += not c; print('ok  ' if c else 'FAIL', name, d)
def cell(name, k, w, h, cols): return Image.open(D / (name + '.webp')).convert('RGBA').crop((k % cols * w, k // cols * h, k % cols * w + w, k // cols * h + h))
def lit(p): return p[3] > 90 and sum(p[:3]) > 450
def rough(v):  # 이웃 9칸 평균에서 벗어난 정도(px)
    r = [abs(v[i] - sum(v[i - 4:i + 5]) / 9) for i in range(4, len(v) - 4)]; return sum(r) / max(1, len(r))
JS = (Path(__file__).resolve().parents[2] / 'client-source/action-r2130.js').read_text(encoding='utf8')
USE = re.findall(r"path:'assets/r2130/([\w-]+)\.webp'", JS); SPAN = int(re.search(r'span:(\d+)', JS)[1]); LEN = int(re.search(r'len:(\d+)\}', JS)[1])
ok('게임이 쓰는 두 시트', USE == ['ink-crescent', 'ink-slash'], USE)
for name, w, h, cols in (('ink-crescent', 512, 512, 4), ('ink-slash', 768, 192, 2)):
    for k in (4, 6):
        c = cell(name, k, w, h, cols); px = c.load(); vis = white = 0
        for y in range(h):
            for x in range(w):
                p = px[x, y]
                if p[3] > 90: vis += 1; white += sum(p[:3]) > 450
        s = white / max(1, vis); ok(f'{name} {k}칸: 흰빛은 보이는 획의 8~26%', .08 <= s <= .26, round(s, 3)); ok(f'{name} {k}칸: 획이 비어 있지 않다', vis > w * h * .03, vis)
        ok(f'{name} {k}칸: 가장자리에서 잘리지 않는다', max(max(px[x, y][3] for x in range(w)) for y in (0, h - 1)) < 24 and max(max(px[x, y][3] for y in range(h)) for x in (0, w - 1)) < 24)
        if w == h:  # 바깥 테두리: 각도마다 가장 먼 은백 점(튄 먹방울은 날이 아니다)
            edge = []
            for a in range(-60, 61, 2):
                t = math.radians(a); r = next((r for r in range(250, 60, -1) if lit(px[int(256 + math.cos(t) * r), int(256 + math.sin(t) * r)])), None)
                if r: edge.append(r)
        else: edge = [e for e in (next((y for y in range(h) if lit(px[x, y])), None) for x in range(200, 600, 6)) if e is not None]
        if name in USE:  # 코드가 아는 크기와 그림의 크기가 같아야 획이 맞은 자리에 닿는다
            size = sum(edge) / max(1, len(edge)) if w == h else c.getchannel('A').point(lambda a: 255 * (a > 90)).getbbox()[2] - c.getchannel('A').point(lambda a: 255 * (a > 90)).getbbox()[0]
            ok(f'{name} {k}칸: 코드에 적힌 크기와 그림이 3% 안에서 맞다', abs(size / (SPAN if w == h else LEN) - 1) <= .03, round(size, 1))
        ok(f'{name} {k}칸: 바깥 가장자리가 매끈하다(흔들림 1.2px 안)', len(edge) > 40 and rough(edge) <= 1.2, [len(edge), round(rough(edge), 2)])
for name, cols, rows in (('ink-crescent', 4, 3), ('ink-slash', 2, 6)):  # 열두 칸이 모두 다르고, 가운데에서 가장 진했다가 줄어들며 사라진다
    im = Image.open(D / (name + '.webp')).convert('RGBA'); w, h = im.width // cols, im.height // rows; C = [cell(name, k, w, h, cols) for k in range(12)]
    m = [sum(v * i for i, v in enumerate(c.getchannel('A').histogram())) / 255 / w / h for c in C]; top = m.index(max(m))
    ok(f'{name}: 열두 칸이 모두 다르다', len({c.tobytes() for c in C}) == 12); ok(f'{name}: 커졌다가 끊김 없이 줄어든다', 3 <= top <= 6 and m[:top + 1] == sorted(m[:top + 1]) and m[top:] == sorted(m[top:], reverse=True) and m[11] < m[top] * .05, [round(v, 3) for v in m])
def rim(c, a, R):  # 날 한 자리(각도 a)의 바깥 가장자리 반지름과 그 안쪽 26px 의 밝은 정도
    px = c.load(); t = math.radians(a); at = lambda r: px[min(511, round(253 + math.cos(t) * r)), min(511, round(245.5 + math.sin(t) * r))]
    r0 = next((r / 2 for r in range(2 * R + 24, 2 * R - 60, -1) if at(r / 2)[3] > 120), None)
    return r0, sum(at(R + 4 - i)[3] / 255 * max(0, sum(at(R + 4 - i)[:3]) / 3 - 90) / 165 for i in range(34))
for k in range(2, 11):  # 심사 지적(12-30): 오른쪽 끝(각도 0 근처)에 흰 별이 박혀 테가 뾰족하게 꺾이고, 먹이 다 사라져도 별만 남았다
    c = cell('ink-crescent', k, 512, 512, 4); mid = [rim(c, a / 2, 186) for a in range(-8, 9)]; side = [rim(c, s * a, 186) for a in range(14, 25) for s in (-1, 1)]
    lm, ls = max(v[1] for v in mid), max(v[1] for v in side); ok(f'ink-crescent {k}칸: 가운데에 흰 별이 박혀 있지 않다', lm <= ls * 1.25 + .6, [round(lm, 2), round(ls, 2)])
    e = [v[0] for v in mid]; o = [v[0] for v in side if v[0]]
    if None not in e and len(o) > 12: ok(f'ink-crescent {k}칸: 바깥 테가 가운데에서 꺾이지 않는다', max(e) - sum(o) / len(o) <= 2.2, round(max(e) - sum(o) / len(o), 2))
print(f'{n - bad}/{n}'); sys.exit(bad > 0)
