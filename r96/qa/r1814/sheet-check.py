#!/usr/bin/env python3
"""R1814 시트 검사(PIL 만 씀): Dots 가 그린 피의 검기가 게임이 믿는 모양 그대로인가(W 검기와 R 의 끊어진 고리가 같은 두 벌을 쓴다).
  python3 r96/qa/r1814/sheet-check.py
"""
import re, sys
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[2]
JS = (R / 'client-source/slayer-waves-r1812.js').read_text(encoding='utf8')
TW = (R / 'client-source/tower-slayer-r1813.js').read_text(encoding='utf8')
bad = n = 0
def ok(name, cond, detail=''):
    global bad, n
    n += 1; bad += not cond
    print('PASS' if cond else 'FAIL', name, detail)

ROW = re.compile(r"\b(a|b|c):sheetOf\((DIR\+)?'([^']+)',(\d+),(\d+),(\d+),(\d+),([.\d]+),([.\d]+)(?:,\{([^}]*)\})?\)")
rows = {m[1]: m for m in ROW.finditer(JS)}
ok('표: 검기 시트(a·b…)가 모두 assets/r1814 의 Dots 시트를 가리킨다', len(rows) >= 2 and all(not m[2] and m[3].startswith('assets/r1814/') for m in rows.values()), {k: (m[2] or '') + m[3] for k, m in rows.items()})
lens = {}
for k, m in sorted(rows.items()):
    cw, ch, cols, frames, px = int(m[4]), int(m[5]), int(m[6]), int(m[7]), float(m[8])
    o = dict((a, float(b)) for a, b in re.findall(r'(\w+):([.\d]+)', m[10] or ''))
    p = R / 'runtime-text' / ('assets/r1812/' + m[3] if m[2] else m[3])
    if not p.exists(): ok(f'{k}: 파일이 있다', False, p.name); continue
    im = Image.open(p).convert('RGBA'); al = im.getchannel('A')
    ok(f'{k}: 시트 크기가 칸 {cw}×{ch} × {frames} 와 맞는다', im.size == (cw * cols, ch * -(-frames // cols)), im.size)
    cell = [al.crop((i % cols * cw, i // cols * ch, i % cols * cw + cw, i // cols * ch + ch)) for i in range(frames)]
    edge = max(max(c.crop(b).getextrema()[1] for b in ((0, 0, cw, 2), (0, ch - 2, cw, ch), (0, 0, 2, ch), (cw - 2, 0, cw, ch))) for c in cell)
    ok(f'{k}: 어느 칸도 가장자리에서 잘리지 않는다', edge <= 3, edge)
    # 앞날: 줄마다 가장 앞선 자리(알파 90 넘는 마지막 칸), 가득 펼친 6~15칸의 가운데값
    front = []
    for c in cell[5:15]:
        d = c.load(); front.append([max((x for x in range(cw - 1, -1, -1) if d[x, y] > 90), default=-1) for y in range(ch)])
    mid = lambda y: sorted(f[y] for f in front)[5]
    c0 = ch // 2; top = sum(mid(y) for y in range(c0 - 3, c0 + 4)) / 7
    ok(f'{k}: 앞날이 가장 앞선 자리가 칸의 {px:.0%} 이다', abs(top / cw - px) < .025, round(top / cw, 3))
    s = lambda y0, y1: (mid(y1) - mid(y0)) / (y1 - y0)
    kink = s(c0 - 26, c0 - 4) - s(c0 + 4, c0 + 26)
    ok(f'{k}: 앞날 한가운데가 화살촉처럼 꺾이지 않는다(위아래 기울기 차 .36 아래)', kink < .36, round(kink, 3))
    # 앞날 한가운데에 가시가 없다(심사 권고): 알파 .5 자리를 화소보다 잘게 재어 위아래 8줄의 가운데보다 얼마나 튀는지, 바로 뒤 5칸의 빛이 4줄 사이에 얼마나 뛰는지(모두 칸 높이 288 기준)
    q = ch / 288; tips, jumps = [], []
    for i in range(5, 15):
        d = im.crop((i % cols * cw, i // cols * ch, i % cols * cw + cw, i // cols * ch + ch)).load(); E, L = {}, {}
        for y in range(c0 - round(40 * q), c0 + round(40 * q) + 1):
            x = max((x for x in range(cw - 1) if d[x, y][3] > 127), default=None)
            if x is None: continue
            E[y] = x + (d[x, y][3] - 127.5) / max(1, d[x, y][3] - d[x + 1, y][3]); w = round(5 * q)
            L[y] = sum(sum(d[u, y][:3]) / 3 * d[u, y][3] / 255 for u in range(x - w, x)) / w
        k8, k4, near = round(8 * q), round(4 * q), lambda y: abs(y - c0) <= round(28 * q)
        tips.append(max(E[y] - (E[y - k8] + E[y + k8]) / 2 for y in E if near(y) and y - k8 in E and y + k8 in E) / q)
        jumps.append(max(abs(L[y + k4] - L[y]) for y in L if near(y) and y + k4 in L))
    ok(f'{k}: 앞날 한가운데가 한 점에서 뾰족하게 튀지 않는다(열 칸의 가운데값 .8 아래)', sorted(tips)[5] < .8, [round(v, 2) for v in tips])
    ok(f'{k}: 앞날의 흰 빛이 한 점에 몰리지 않고 날을 따라 고르게 번진다(4줄 사이 밝기 차 50 아래)', max(jumps) < 50, [round(v) for v in jumps])
    t = o.get('tip', 0); h = round(ch * (t - .02)); drop = lambda y: sum(mid(v) for v in range(y - 3, y + 4)) / 7
    bow = (top - (drop(c0 - h) + drop(c0 + h)) / 2) / cw if t else 9
    ok(f'{k}: 표에 적은 활 깊이(bow)와 날 끝 자리(tip)가 그림과 맞는다', t > .3 and abs(bow - o.get('bow', 9)) < .05, dict(bow=round(bow, 3), 표=o))
    box = [b for b in (c.point(lambda v: 255 if v > 12 else 0).getbbox() for c in cell) if b]; need = 2 * max(max(.5 - b[1] / ch, b[3] / ch - .5) for b in box)
    cut = re.search(rf"\b{k}:sheet\('{re.escape(m[3])}'[^)]*cut:([.\d]+)", TW)
    ok(f'{k}: 무한의 탑이 잘라 쓰는 가운데 몫(cut) 안에 피 가닥까지 다 들어온다', bool(cut) and float(cut[1]) >= need, dict(cut=cut and float(cut[1]), need=round(need, 3)))
    have = [y for y in range(ch) if sum(f[y] >= 0 for f in front) >= 8]; lens[k] = (have[-1] - have[0]) / ch
    diff = []
    for a, b in zip(cell[5:14], cell[6:15]):
        x, y = (c.crop((0, 0, round(cw * .55), ch)).tobytes() for c in (a, b)); diff.append(sum(abs(i - j) for i, j in zip(x[::3], y[::3])) / max(1, (sum(x[::3]) + sum(y[::3])) / 2))
    ok(f'{k}: 날아가는 동안 칸마다 꼬리(앞날 뒤쪽)만 견주어도 모양이 다르다(옆 칸과 .2 넘게)', min(diff) > .2, round(min(diff), 2))

# W 를 켤 때 몸을 감는 앞뒤 두 장: 발 자리(칸의 50%, 82%)에서 시작하고, 앞장은 얼굴과 가슴을 비워 둔다
IG = re.compile(r"\b(ib|if):sheetOf\('(assets/r1814/[^']+)',(\d+),(\d+),(\d+),(\d+),([.\d]+),([.\d]+)")
ig = {m[1]: m for m in IG.finditer(JS)}
ok('표: W 시전 앞뒤(ib·if)가 assets/r1814 의 Dots 시트를 가리킨다', len(ig) == 2, {k: m[2] for k, m in ig.items()})
for k, m in sorted(ig.items()):
    cw, ch, cols, frames, px, py = int(m[3]), int(m[4]), int(m[5]), int(m[6]), float(m[7]), float(m[8])
    p = R / 'runtime-text' / m[2]
    if not p.exists(): ok(f'{k}: 파일이 있다', False, p.name); continue
    al = Image.open(p).convert('RGBA').getchannel('A')
    ok(f'{k}: 시트 크기가 칸 {cw}×{ch} × {frames} 와 맞는다', al.size == (cw * cols, ch * -(-frames // cols)), al.size)
    cell = [al.crop((i % cols * cw, i // cols * ch, i % cols * cw + cw, i // cols * ch + ch)) for i in range(frames)]
    edge = max(max(c.crop(b).getextrema()[1] for b in ((0, 0, cw, 2), (0, ch - 2, cw, ch), (0, 0, 2, ch), (cw - 2, 0, cw, ch))) for c in cell)
    ok(f'{k}: 어느 칸도 가장자리에서 잘리지 않는다', edge <= 3, edge)
    foot = [c.point(lambda v: 255 if v > 60 else 0).getbbox() for c in cell[2:18]]
    ok(f'{k}: 피가 발 자리에서 솟는다(가장 낮은 줄이 칸의 {py:.0%} 둘레)', all(b and abs(b[3] / ch - py) < .03 for b in foot), [round(b[3] / ch, 3) for b in foot][:4])
    if k == 'if':
        body = max(sum(c.crop((round(cw * .36), round(ch * .2), round(cw * .64), round(ch * .6))).tobytes()) / (cw * .28 * ch * .4) for c in cell)
        ok('if: 앞장은 얼굴과 가슴 자리를 비워 둔다(평균 알파 6 아래)', body < 6, round(body, 1))

# R 의 굵은 회오리(Q 회오리의 띠를 두껍게 하고 뒤·앞과 속살을 한 장에 담은 시트): 가는 S 자 줄이 아니라 몸통이 찬 소용돌이다
WH = re.compile(r"\bwh:sheetOf\('(assets/r1814/[^']+)',(\d+),(\d+),(\d+),(\d+),([.\d]+),([.\d]+),\{([^}]*)\}").search(JS)
def bands(al, cw, ch, cols, foot):
    """발치 위에서 진하게(알파 190 넘게) 찬 띠의 세로 굵기(칸 너비 기준)의 가운데값과, 칸마다 칠해진 상자의 높이/너비."""
    run, box = [], []
    for i in range(20):
        c = al.crop((i % cols * cw, i // cols * ch, i % cols * cw + cw, i // cols * ch + ch)); d = c.load()
        for x in range(round(cw * .2), round(cw * .8), 2):
            r = 0
            for y in range(round(foot * ch) + 1):
                if y < round(foot * ch) and d[x, y] > 190: r += 1
                elif r: run.append(r / cw) if r > 1 else None; r = 0
        b = c.point(lambda v: 255 if v > 60 else 0).getbbox(); box.append((b[3] - b[1]) / (b[2] - b[0]))
    return sorted(run)[len(run) // 2], box
ok('표: R 의 회오리(wh)가 assets/r1814 의 시트 한 장을 가리킨다', bool(WH), WH and WH[1])
ok('표: 무한의 탑도 회오리에 본편과 같은 시트와 칸 나눔을 쓴다', bool(WH) and re.sub(r'\s', '', ','.join(f"'{WH[1]}'" if i == 1 else WH[i] for i in range(1, 8))) in re.sub(r'\s', '', TW))
if WH:
    cw, ch, cols, frames, px, py = int(WH[2]), int(WH[3]), int(WH[4]), int(WH[5]), float(WH[6]), float(WH[7]); wide = float(re.search(r'wide:([.\d]+)', WH[8])[1])
    al = Image.open(R / 'runtime-text' / WH[1]).convert('RGBA').getchannel('A')
    ok(f'wh: 시트 크기가 칸 {cw}×{ch} × {frames} 와 맞는다', al.size == (cw * cols, ch * -(-frames // cols)), al.size)
    cell = [al.crop((i % cols * cw, i // cols * ch, i % cols * cw + cw, i // cols * ch + ch)) for i in range(frames)]
    edge = max(max(c.crop(b).getextrema()[1] for b in ((0, 0, cw, 2), (0, ch - 2, cw, ch), (0, 0, 2, ch), (cw - 2, 0, cw, ch))) for c in cell)
    ok('wh: 어느 칸도 가장자리에서 잘리지 않는다', edge <= 3, edge)
    q = Image.new('RGBA', (1152, 768))
    for k in ('back', 'front'): q.alpha_composite(Image.open(R / f'runtime-text/assets/r585/slayer-q-tornado-{k}.webp').convert('RGBA'))
    (now, box), (was, _) = bands(al, cw, ch, cols, py - .08), bands(q.getchannel('A'), 192, 192, 6, .8)
    ok('wh: 가는 줄이 아니라 굵은 띠다(진하게 찬 띠의 굵기가 칸 너비의 .1 넘고, 원래 Q 그림의 두 배가 넘는다)', now > .1 and now > 2 * was, dict(now=round(now, 3), was=round(was, 3)))
    ok('wh: 낮고 굵다(칠해진 상자의 높이/너비 .95 아래)', max(box) < .95, [round(min(box), 2), round(max(box), 2)])
    span = sorted((b[2] - b[0]) / cw for b in (c.point(lambda v: 255 if v > 90 else 0).getbbox() for c in cell))[frames // 2]
    ok('wh: 표에 적은 그림 너비(wide)가 그림과 맞는다', abs(span - wide) < .04, [round(span, 3), wide])
    foot = [c.point(lambda v: 255 if v > 90 else 0).getbbox()[3] / ch for c in cell]
    ok('wh: 피웅덩이가 발 자리에 닿는다', all(-.02 < f - py < .05 for f in foot), [round(min(foot), 3), round(max(foot), 3), py])
    step = [sum(abs(i - j) for i, j in zip(cell[k].tobytes()[::5], cell[(k + 1) % frames].tobytes()[::5])) for k in range(frames)]
    ok('wh: 마지막 칸에서 첫 칸으로 튀지 않고(다른 칸 사이의 1.3배 안), 칸마다 돈다', step[-1] <= 1.3 * sorted(step)[frames // 2] and min(step) > .1 * sum(cell[0].tobytes()[::5]), round(step[-1] / sorted(step)[frames // 2], 2))

# 7초 동안 발밑에 이는 고리: 바닥에 누운 원(화면에서 가로세로 2:1 둘레)이고, 한가운데는 비었고, 끊김 없이 되풀이된다
PL = re.compile(r"\bpool:sheetOf\((DIR\+)?'([^']+)',(\d+),(\d+),(\d+),(\d+),([.\d]+),([.\d]+)").search(JS)
TAB = lambda js: {m[1]: re.sub(r'\s', '', m[2]) for m in re.finditer(r"\b(ib|if|pool):sheet(?:Of)?\(([^{)]+)", js)}
ok('표: 무한의 탑도 W 시전 앞뒤·발밑 고리에 본편과 같은 시트와 칸 나눔을 쓴다', len(TAB(TW)) == 3 and TAB(TW) == TAB(JS), {k: v.split("'")[1] for k, v in TAB(TW).items() if "'" in v})
ok('표: 발밑 고리(pool)가 assets/r1814 의 Dots 시트를 가리킨다', bool(PL) and not PL[1] and PL[2].startswith('assets/r1814/'), PL and (PL[1] or '') + PL[2])
cw, ch, cols, frames = (int(PL[i]) for i in (3, 4, 5, 6))
al = Image.open(R / 'runtime-text' / ('assets/r1812/' + PL[2] if PL[1] else PL[2])).convert('RGBA').getchannel('A')
ok(f'pool: 시트 크기가 칸 {cw}×{ch} × {frames} 와 맞는다', al.size == (cw * cols, ch * -(-frames // cols)), al.size)
cell = [al.crop((i % cols * cw, i // cols * ch, i % cols * cw + cw, i // cols * ch + ch)) for i in range(frames)]
edge = max(max(c.crop(b).getextrema()[1] for b in ((0, 0, cw, 2), (0, ch - 2, cw, ch), (0, 0, 2, ch), (cw - 2, 0, cw, ch))) for c in cell)
ok('pool: 어느 칸도 가장자리에서 잘리지 않는다', edge <= 3, edge)
box = [c.point(lambda v: 255 if v > 40 else 0).getbbox() for c in cell]
flat = [(b[3] - b[1]) / (b[2] - b[0]) for b in box]
ok('pool: 바닥에 누운 원으로 읽힌다(높이/너비 .44~.6)', all(.44 <= f <= .6 for f in flat), [round(min(flat), 2), round(max(flat), 2)])
ok('pool: 고리 한가운데가 발 자리다(칸 한가운데에서 .03 안)', all(abs((b[0] + b[2]) / 2 / cw - .5) < .03 and abs((b[1] + b[3]) / 2 / ch - .5) < .04 for b in box), [round((box[0][1] + box[0][3]) / 2 / ch, 3)])
hole = max(sum(c.crop((round(cw * .34), round(ch * .36), round(cw * .66), round(ch * .64))).tobytes()) / (round(cw * .66) - round(cw * .34)) / (round(ch * .64) - round(ch * .36)) for c in cell)
ok('pool: 고리 안은 비어 있어 발을 덮지 않는다(평균 알파 4 아래)', hole < 4, round(hole, 1))
step = [sum(abs(i - j) for i, j in zip(cell[k].tobytes()[::5], cell[(k + 1) % frames].tobytes()[::5])) for k in range(frames)]
ok('pool: 마지막 칸에서 첫 칸으로 튀지 않는다(다른 칸 사이보다 크지 않다)', step[-1] <= 1.15 * sorted(step)[frames // 2], round(step[-1] / sorted(step)[frames // 2], 2))
ok('두 벌의 날 길이가 비슷하다(칸 높이의 .1 안)', len(lens) > 1 and max(lens.values()) - min(lens.values()) < .1, {k: round(v, 2) for k, v in lens.items()})
print(f'R1814 시트 {"실패 %d/" % bad if bad else "통과 "}{n}'); sys.exit(1 if bad else 0)
