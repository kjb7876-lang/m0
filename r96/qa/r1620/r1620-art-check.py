#!/usr/bin/env python3
"""R1620 조형물 그림 검사(PIL 만 씀): 사용자 2026-12-23 "자산들마다 각 객체는 깔끔해야함 품질높고 군더더기없고".

한 점마다 ① 칸 테두리에서 잘리지 않음 ② 떠 있는 조각·찌꺼기 없음 ③ 흰 테 없음 ④ 뭉개진 반투명 덩어리 없음,
놓인 자리마다 ⑤ 뒷벽 속에 묻히지 않음 ⑥ 앞벽에 3분의 1 넘게 가리지 않음, 바닥·벽 그림은 ⑦ 이음매가 튀지 않음.
"""
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
RT = HERE.parents[1] / 'runtime-text'
Z = 41.64          # 높이 한 칸의 화면 px (zoom 1)
bad, n = [], 0


def ok(name, cond, detail=''):
    global n
    n += 1
    if not cond:
        bad.append(name)
        print('FAIL', name, '::', str(detail)[:500])


run = subprocess.run(['node', str(HERE / 'r1620-cpu-check.cjs'), '--dump'], capture_output=True, text=True)
try:
    D = json.loads(run.stdout)
except ValueError:
    print('FAIL 꾸밈 자료를 읽을 수 없다 ::', (run.stdout or run.stderr)[:300])
    print('R1620 그림 0/1 통과')
    sys.exit(1)

SHEET = {k: Image.open(RT / a[0]).convert('RGBA') for k, a in D['atlas'].items()}
SLICE = ('_table_', 'rg_log_', 're_car0_', 're_car1_', 're_car2_', 're_car3_', 're_guncar_', 's5_tram_', 's5_burntram_')   # 긴 식탁·쓰러진 나무처럼 세로로 썰어 이어 붙이는 그림(깊이 정렬용) — 옆면이 맞닿는 것이 맞다. 이어 붙인 전체는 아래에서 따로 본다


def runs(row, t):
    out, x, w = [], 0, len(row)
    while x < w:
        if row[x] > t:
            s = x
            while x < w and row[x] > t:
                x += 1
            out.append((s, x))
        else:
            x += 1
    return out


def parts(alpha, w, h, t=60):
    """이어진 덩어리들의 (넓이, 상자). 줄 단위로 묶는다(numpy 없이 빠르게)."""
    par, area, box, prev = [], [], [], []

    def root(i):
        while par[i] != i:
            par[i] = par[par[i]]
            i = par[i]
        return i
    for y in range(h):
        cur = []
        for a, b in runs(alpha[y * w:(y + 1) * w], t):
            hit = [root(i) for i, c, d in prev if c <= b and d >= a]
            if hit:
                r = min(hit)
                for q in hit:
                    if q != r:
                        par[q] = r
                        area[r] += area[q]
                        p, s = box[r], box[q]
                        box[r] = [min(p[0], s[0]), min(p[1], s[1]), max(p[2], s[2]), max(p[3], s[3])]
                        area[q] = 0
            else:
                r = len(par)
                par.append(r)
                area.append(0)
                box.append([a, y, b, y + 1])
            area[r] += b - a
            p = box[r]
            box[r] = [min(p[0], a), min(p[1], y), max(p[2], b), y + 1]
            cur.append((r, a, b))
        prev = cur
    return sorted(((area[i], box[i]) for i in range(len(par)) if par[i] == i and area[i]), reverse=True)


def cut_sides(al, w, h, sliced=False):
    """테두리에 완전히 불투명한 점이 길게 이어지면 잘린 그림이다. 온전한 외곽은 옅은 경계점을 지나 끝난다."""
    out = []
    for side, line in (('왼쪽', al[0::w]), ('오른쪽', al[w - 1::w]), ('위', al[:w]), ('아래', al[-w:])):
        if sliced and side != '아래':
            continue
        m = max((sum(v >= 250 for v in line[c:d]) for c, d in runs(line, 150)), default=0)
        if m > 6:
            out.append((side, m))
    return out


def crumbs(al, w, h):
    """본체에서 떨어진 조각과 먼지."""
    ps = parts(al, w, h)
    m = ps[0][1]
    far, dust = [], []
    for s, b in ps[1:]:
        gap = max(b[0] - m[2], m[0] - b[2], b[1] - m[3], m[1] - b[3], 0)
        if s < 5 or gap > 3:
            far.append((s, b, gap))
        elif s < 12:
            dust.append((s, b))
    return far or (dust if len(dust) > 1 else [])


def fringe(al, lu, w, h):
    """(흰 테 점, 가장자리 점, 뭉개진 점): 가장자리 옅은 점이 바로 안쪽보다 훨씬 밝으면 배경 찌꺼기, 옅은 점이 두텁게 모이면 뭉개짐."""
    halo = rim = haze = 0
    for y in range(2, h - 2):
        o = y * w
        if sum(d - c for c, d in runs(al[o:o + w], 20)) <= 5:   # 천장에서 내려온 가는 줄은 어둠 속으로 옅어지는 것이 맞다
            continue
        for x in range(2, w - 2):
            v = al[o + x]
            if 40 < v < 215:
                near = [o + x + dx + dy * w for dx, dy in ((2, 0), (-2, 0), (0, 2), (0, -2), (1, 1), (-1, -1), (1, -1), (-1, 1))]
                inner = [lu[q] for q in near if al[q] > 240]
                if min(al[q] for q in near) < 24 and inner:
                    rim += 1
                    halo += lu[o + x] > max(inner) + 46
                haze += max(al[q] for q in near) < 215
    return halo, rim, haze


def clean(im, sliced=False):
    w, h = im.size
    al = im.getchannel('A').tobytes()
    lu = im.convert('RGB').convert('L').tobytes()
    halo, rim, haze = fringe(al, lu, w, h)
    out = {}
    if cut_sides(al, w, h, sliced):
        out['잘림'] = cut_sides(al, w, h, sliced)
    if not sliced and crumbs(al, w, h):
        out['떠 있는 조각'] = crumbs(al, w, h)
    if halo > max(3, .03 * rim):
        out['흰 테'] = f'{halo}/{rim}'
    if haze > max(20, .05 * sum(v > 60 for v in al)):
        out['뭉개짐'] = haze
    return out


info = {}
probe = None
for key, a in D['art'].items():
    sx, sy, w, h = a[1:5]
    im = SHEET[a[0]].crop((sx, sy, sx + w, sy + h))
    info[key] = (w, h, im.getchannel('A').tobytes())
    r = clean(im, any(q in key for q in SLICE))
    ok(f'{key}: 외곽이 깨끗하다(잘림·떠 있는 조각·흰 테·뭉개짐 없음)', not r, r)
    if probe is None and w > 60 and h > 60 and not r:
        probe = im
# 썰어 놓은 그림은 놓인 자리대로 이어 붙인 전체가 온전해야 한다(잘림·떠 있는 조각·틈)
for name, zid in ((n_, z_) for n_ in SLICE for z_ in D['zone']):
    row = [p for p in D['zone'][zid]['rows'] if name in p['k']]
    if not row:
        continue
    at = []
    for p in row:
        a = D['art'][p['k']]
        k = D['atlas'][a[0]][3]
        w, h, _ = info[p['k']]
        at.append((p['k'], round((p['bx'] - p['by']) * 34 * k - a[5]), round((p['bx'] + p['by']) * 17 * k - h - p['up'] * k), w, h))
    x0, y0 = min(q[1] for q in at), min(q[2] for q in at)
    whole = Image.new('RGBA', (max(q[1] + q[3] for q in at) - x0, max(q[2] + q[4] for q in at) - y0), (0, 0, 0, 0))
    for key, x, y, w, h in at:
        a = D['art'][key]
        whole.alpha_composite(SHEET[a[0]].crop((a[1], a[2], a[1] + w, a[2] + h)), (x - x0, y - y0))
    r = clean(whole)
    ok(f'{name} {zid} {len(at)}조각: 이어 붙인 전체가 온전하다', len(at) >= 5 and not r, r)
# 이 검사가 실제로 잡아내는지: 온전한 그림을 일부러 망가뜨리면 걸려야 한다
if probe:
    w, h = probe.size
    ok('자가 점검: 옆이 잘린 그림을 잡는다', '잘림' in clean(probe.crop((0, 0, int(w * .7), h))))
    q = Image.new('RGBA', (w + 30, h), (0, 0, 0, 0))
    q.paste(probe, (0, 0))
    q.paste((90, 80, 70, 255), (w + 14, 20, w + 22, 28))
    ok('자가 점검: 떠 있는 조각을 잡는다', '떠 있는 조각' in clean(q))
    q = Image.new('RGBA', (w + 8, h + 8), (0, 0, 0, 0))
    ring = Image.new('RGBA', (w, h), (255, 255, 255, 130))
    mask = probe.getchannel('A').point(lambda v: 255 if v > 60 else 0)
    for dx, dy in ((2, 4), (6, 4), (4, 2), (4, 6)):
        q.paste(ring, (dx, dy), mask)
    q.alpha_composite(probe, (4, 4))
    ok('자가 점검: 흰 테를 잡는다', '흰 테' in clean(q))

# ---- 놓인 자리 ------------------------------------------------------------------------------------
C = 34 * 1.41421356


def walls(q):
    x, y, w, d, h = q
    return (x - w / 2, y - d / 2, x + w / 2, y + d / 2, h)


for zid, z in D['zone'].items():
    W = [walls(q) for q in z['walls']]
    buried, front = [], []
    cells = {tuple(c) for c in z['cells']}
    for p in z['rows']:
        if p['wall']:
            continue
        a = D['art'][p['k']]
        k = D['atlas'][a[0]][3]
        w, h, al = info[p['k']]
        ox = a[5]
        total = hid = cov = 0
        step = max(1, int(k * 2))
        back = [q for q in W if (q[3] <= p['by'] + .02 and p['by'] - q[3] < 2.2) or (q[2] <= p['bx'] + .02 and p['bx'] - q[2] < 2.2)]
        near = [q for q in W if (q[1] >= p['by'] - .02 and q[1] - p['by'] < 4) or (q[0] >= p['bx'] - .02 and q[0] - p['bx'] < 4)]
        for y in range(0, h, step):
            for x in range(0, w, step):
                if al[y * w + (w - 1 - x if p['flip'] else x)] < 128:
                    continue
                total += 1
                u = (x - (w - ox if p['flip'] else ox)) / k
                v = (h - y) / k + p['up']
                da = (p['bx'] + p['by']) * .61237
                for q in back:
                    # 북쪽 벽 앞면 y=f / 서쪽 벽 앞면 x=f 에서 같은 화면 점의 깊이와 견준다
                    if q[3] <= p['by'] + .02:
                        f = q[3]
                        X = f + p['bx'] - p['by'] + u / 34
                        zz = (2 * (f - p['by']) + u / 34) * 17 / Z + v / Z
                        if q[0] <= X <= q[2] and 0 <= zz <= q[4] and (X + f) * .61237 + zz * .5 > da + .03:
                            hid += 1
                            break
                    if q[2] <= p['bx'] + .02:
                        f = q[2]
                        Y = f - p['bx'] + p['by'] - u / 34
                        zz = (2 * (f - p['bx']) - u / 34) * 17 / Z + v / Z
                        if q[1] <= Y <= q[3] and 0 <= zz <= q[4] and (Y + f) * .61237 + zz * .5 > da + .03:
                            hid += 1
                            break
                for q in near:
                    if q[1] >= p['by'] - .02:
                        f = q[1]
                        X = f + p['bx'] - p['by'] + u / 34
                        zz = (2 * (f - p['by']) + u / 34) * 17 / Z + v / Z
                        if q[0] <= X <= q[2] and 0 <= zz <= q[4]:
                            cov += 1
                            break
                    if q[0] >= p['bx'] - .02:
                        f = q[0]
                        Y = f - p['bx'] + p['by'] - u / 34
                        zz = (2 * (f - p['bx']) - u / 34) * 17 / Z + v / Z
                        if q[1] <= Y <= q[3] and 0 <= zz <= q[4]:
                            cov += 1
                            break
        if total and hid / total > .03:
            buried.append((p['k'], p['x'], p['y'], round(hid / total, 2)))
        if total and cov / total > .35:
            front.append((p['k'], p['x'], p['y'], round(cov / total, 2)))
    ok(f'{zid} {z["title"]}: 뒷벽 속에 묻힌 조형물 없음', not buried, buried)
    ok(f'{zid} {z["title"]}: 앞벽에 3분의 1 넘게 가린 조형물 없음', not front, front)

# ---- 바닥·벽 그림 ----------------------------------------------------------------------------------
for f in sorted({(q['dir'], q['file']) for q in D['look'].values()}):
    im = Image.open(RT / (f[0] + f[1] + '.webp')).convert('L')
    for name, x0 in (('바닥', 0), ('벽', 1024)):
        t = im.crop((x0, 0, x0 + 1024, 1024))
        mean = sum(i * c for i, c in enumerate(t.histogram())) / 1024 ** 2
        ok(f'{f[1]} {name}: 게임 빛에서 알맞은 밝기', (80 <= mean <= 215), round(mean))
        lum = [sum(i * c for i, c in enumerate(t.crop((a, b, a + 512, b + 512)).histogram())) / 512 ** 2 for a in (0, 512) for b in (0, 512)]
        if name == '바닥':
            ok(f'{f[1]} {name}: 되풀이가 드러나는 얼룩 없음(네 조각 밝기 차 22 이하)', max(lum) - min(lum) <= 22, [round(v) for v in lum])

# ---- 7분야 심사 1차(평균 8.24)에서 지적된 그림 ----------------------------------------------------------


def lean(key):
    """좌우 외곽선이 세로에서 얼마나 기울었나(dx/dy). 벽에 선 문은 화면에서 옆선이 곧아야 한다."""
    w, h, al = info[key]
    out = []
    for side in (0, -1):
        pts = []
        for y in range(int(h * .38), int(h * .66)):
            r = runs(al[y * w:(y + 1) * w], 150)
            if r:
                pts.append((y, r[side][0 if side == 0 else 1]))
        m = len(pts)
        my, mx = sum(p[0] for p in pts) / m, sum(p[1] for p in pts) / m
        out.append(sum((p[0] - my) * (p[1] - mx) for p in pts) / sum((p[0] - my) ** 2 for p in pts))
    return out


doors = [k for k in info if k.startswith('g_door_')]
for k in doors:
    ok(f'{k}: 문이 벽과 나란히 바로 서 있다(옆선 기울기 .045 이하)', max(map(abs, lean(k))) <= .045, [round(v, 3) for v in lean(k)])
ok('문 그림이 10가지 이상', len(doors) >= 10, doors)


def spread(im, n):
    p = im.resize((n, n), Image.BOX).tobytes()
    m = sum(p) / len(p)
    return (sum((v - m) ** 2 for v in p) / len(p)) ** .5 / m


for zid, q in D['look'].items():
    if q.get('bright'):      # 눈밭·야외처럼 밝아야 하는 곳은 자료에 까닭과 함께 적는다
        continue
    im = Image.open(RT / (q['dir'] + q['file'] + '.webp')).convert('L').crop((0, 0, 1024, 1024))
    tint = sum(((q['floor'] >> s) & 255) * k for s, k in ((16, .3), (8, .59), (0, .11))) / 255
    mean = sum(im.resize((64, 64), Image.BOX).tobytes()) / 4096 * tint
    ok(f'{zid}: 바닥 바탕이 어둡다(물들임까지 40~84, 1차 심사 때 111·120 에서 25% 넘게 낮춤)', 40 <= mean <= 84, round(mean, 1))
    if q.get('check'):       # 두 색 체스판 대리석: 무늬 자체가 밝고 어두우니 같은 색 칸끼리 견준다. 칸 수가 짝수여야 이어 붙인 자리에서 무늬가 안 끊긴다
        c = q['check']
        v = [im.crop((i * 1024 // c + 24, j * 1024 // c + 24, (i + 1) * 1024 // c - 24, (j + 1) * 1024 // c - 24)).resize((2, 2), Image.BOX).tobytes() for j in range(c) for i in range(c)]
        part = [[t for n_, u in enumerate(v) if (n_ % c + n_ // c) % 2 == o for t in u] for o in (0, 1)]
        m = [sum(u) / len(u) for u in part]
        dev = [(sum((t - e) ** 2 for t in u) / len(u)) ** .5 / e for u, e in zip(part, m)]
        ok(f'{zid}: 체스판 바닥은 짝수 칸이고, 같은 색 칸끼리 얼룩이 없다(6% 이하)', c % 2 == 0 and max(dev) <= .06 and max(m) > 1.2 * min(m), [round(t, 3) for t in dev + m])
        continue
    ok(f'{zid}: 바닥에 구름 같은 큰 얼룩이 없다(8칸 나눔 밝기 차 6% 이하)', spread(im, 8) <= .06, round(spread(im, 8), 3))

for k, c in (D.get('chest') or {}).items():
    im = Image.open(RT / c[0]).convert('RGBA')
    r = clean(im)
    ok(f'보물상자 {k}: 외곽이 깨끗하다', not r, r)
    lu = im.convert('RGB').convert('L').tobytes()
    al = im.getchannel('A').tobytes()
    burnt = sum(1 for a, v in zip(al, lu) if a > 200 and v > 238)
    ok(f'보물상자 {k}: 하얗게 탄 덩어리가 없다', burnt <= .004 * sum(a > 200 for a in al), burnt)
ok('보물상자 두 장(닫힘·열림)이 있다', set(D.get('chest') or {}) == {'closed', 'open'}, D.get('chest'))
if D.get('chest'):
    W2 = []
    for k in ('closed', 'open'):
        im = Image.open(RT / D['chest'][k][0]).convert('RGBA')
        al, w, h = im.getchannel('A').tobytes(), *im.size
        r = runs(al[int(h * .90) * w:(int(h * .90) + 1) * w], 150)
        px = h / D['chest'][k][1]   # 화면 1px = 그림 몇 줄. 두 장 모두 바닥에서 화면 24px 안(몸통)만 잰다 — 그 위는 열린 뚜껑이 뒤로 넘어와 몸통이 아니다
        low = [runs(al[y * w:(y + 1) * w], 150) for y in range(int(h - 24 * px), h)]
        W2.append(max(q[-1][1] - q[0][0] for q in low if q) * D['chest'][k][1] / h)
    ok('열어도 몸통 크기가 그대로다(화면 폭 차 6% 이하)', abs(W2[0] / W2[1] - 1) <= .06, [round(v, 1) for v in W2])

# 오솔길: 문지방 앞에서 출발해 길(알파 90 이상)만 밟고 가운데 밑동에 닿아야 한다
GZ = D['raw'].get('sz115-RG-10') or {}
way = next((d for d in GZ.get('decal', []) if 'gardenpaths' in d[0]), None)
if GZ:
    ok('처음의 정원: 오솔길 그림이 있다', way is not None, way)
if way:
    im = Image.open(RT / way[0]).convert('RGBA').getchannel('A')
    im = im.resize((im.width // 6, im.height // 6), Image.BOX)
    (w, h), al = im.size, im.tobytes()
    kx, ky = w / (way[3] - way[1]), h / (way[4] - way[2])
    st = next(p for p in GZ['props'] if p[0] == 'rg_stump')
    sx, sy = (st[1] - way[1]) * kx, (st[2] - way[2]) * ky
    for g in (p for p in GZ['props'] if p[0].startswith('rg_gate_')):
        gx, gy = (g[1] - way[1]) * kx, (g[2] - way[2]) * ky
        seen = {(x, y) for y in range(h) for x in range(w) if al[y * w + x] >= 90 and ((x - gx) / kx) ** 2 + ((y - gy) / ky) ** 2 < 2.2 ** 2}
        todo, best = list(seen), 99.
        while todo:
            x, y = todo.pop()
            best = min(best, (((x - sx) / kx) ** 2 + ((y - sy) / ky) ** 2) ** .5)
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= q[0] < w and 0 <= q[1] < h and q not in seen and al[q[1] * w + q[0]] >= 90:
                    seen.add(q)
                    todo.append(q)
        ok(f'처음의 정원: {g[0]} 앞에서 밑동까지 길이 끊기지 않는다', best < 5.5, round(best, 1))

print(f'R1620 그림 {n - len(bad)}/{n} 통과')
sys.exit(1 if bad else 0)
