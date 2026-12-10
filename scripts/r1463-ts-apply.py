#!/usr/bin/env python3
"""R1463 감정의 탑 인물 악성 사념체(TS) — 사용자가 Gemini 로 만든 단색 배경(초록 #00FF00·마젠타 #FF00FF) 시트를 R1462 사념체 규격
(칸 512·발 줄 488·가운데 256, idle_side4…skill_cast_side8 + skill_fx8 + body.webp)으로 맞춘다. 이미지 처리만(PIL+numpy, CI 검사 아님).
사용: python3 scripts/r1463-ts-apply.py <원본 폴더> <출력 폴더> <green|magenta> [--apply r96/runtime-text/assets/r1463/ts01]
손질: ① 배경색 빼기(넘침 = 초록 g-max(r,b) / 마젠타 min(r,b)-g, 반투명 안개는 바탕색 덜어 본디 색) ② 오른쪽 아래 반짝이 별 지움
 ③ 칸 사이 세로 테두리 줄 지움 ④ 칸 끝에 닿은 이웃 칸 조각·작은 티 지움 ⑤ 시트마다 평소 자세 몸 키를 한 값 T 로, 발 줄 488, 발 가운데 256
 ⑥ skill_fx8 은 이펙트만이라 칸을 그대로 512 로 줄임(자리 유지)."""
import math, os, sys, json, statistics
import numpy as np
from PIL import Image, ImageFilter
CELL, FOOT, CX, PAD = 512, 488, 256, 6
SHEETS = {'idle_side': 4, 'walk_side': 6, 'walk_up': 4, 'walk_down': 4, 'atk_side': 6, 'atk_up': 6, 'atk_down': 6, 'hit_side': 3, 'death_side': 6, 'skill_cast_side': 8}

def key(im, bg):
    a = np.asarray(im.convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if bg == 'green': BG = np.array([0., 255., 0.]); ex = np.clip(g - np.maximum(r, b), 0, 255)
    else: BG = np.array([255., 0., 255.]); ex = np.clip(np.minimum(r, b) - g, 0, 255)
    k = np.clip((240 - ex) / 240, 0, 1); k = np.where(k < .1, 0, np.clip((k - .1) / .9, 0, 1)); al = k * 255; kk = np.maximum(k, 1e-3); ib = 1 - kk
    C = [np.clip((a[..., i] - ib * BG[i]) / kk, 0, 255) for i in range(3)]; R, G, B = C
    if bg == 'green': G = np.minimum(G, np.maximum(R, B))
    else:  # 마젠타 번짐: r·b 가 g 보다 많이 높으면 둘을 평균 쪽으로 누름(흰 안개가 분홍으로 남지 않게)
        hi = np.minimum(R, B); over = np.clip(hi - G - 18, 0, 255); R = R - over * .85; B = B - over * .85
    L = .3 * R + .59 * G + .11 * B; sat = np.maximum(np.maximum(R, G), B) - np.minimum(np.minimum(R, G), B)
    al = np.where((k < .35) & (sat > 90), 0, al)  # 남은 바탕색 티
    return np.dstack([R, G, B, al]).clip(0, 255).astype(np.uint8)

def unmark(o):
    h, w = o.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; n = 0
    for cy, cx, rr in ((h - 70, w - 70, 60), (h - 120, w - 120, 40)):
        disk = (yy - cy) ** 2 + (xx - cx) ** 2 <= rr ** 2; f = o.astype(np.float32); L = .3 * f[..., 0] + .59 * f[..., 1] + .11 * f[..., 2]
        m = disk & (L > 120); o[..., 3][m] = 0; n += int(m.sum())
    return n

def comps(mask):
    from collections import deque
    H, W = mask.shape; lab = np.zeros((H, W), np.int32); sizes = [0]; boxes = [None]; n = 0
    for y, x in zip(*np.nonzero(mask)):
        if lab[y, x]: continue
        n += 1; q = deque([(y, x)]); lab[y, x] = n; cnt = 0; bx = [x, y, x, y]
        while q:
            cy, cx = q.popleft(); cnt += 1; bx = [min(bx[0], cx), min(bx[1], cy), max(bx[2], cx), max(bx[3], cy)]
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; q.append((ny, nx))
        sizes.append(cnt); boxes.append(bx)
    return lab, sizes, boxes

def clean(c, frac):
    a = c[..., 3]; H4, W4 = a.shape[0] // 4, a.shape[1] // 4; sm = a[:H4 * 4, :W4 * 4].reshape(H4, 4, W4, 4).max((1, 3)) > 30
    lab, sizes, boxes = comps(sm)
    if len(sizes) <= 2: return c
    big = int(np.argmax(sizes)); tot = sum(sizes); drop = np.zeros(len(sizes), bool)
    for i in range(1, len(sizes)):
        if i != big and (boxes[i][0] <= 1 or boxes[i][2] >= W4 - 2 or sizes[i] < tot * frac): drop[i] = True
    m = np.zeros(a.shape, bool); m[:H4 * 4, :W4 * 4] = np.repeat(np.repeat(drop[lab], 4, 0), 4, 1); c = c.copy(); c[..., 3][m] = 0; return c

def measure(c):
    a = c[..., 3]; rows = (a > 40).sum(1); mx = rows.max()
    ys = np.nonzero(rows >= max(1, mx * .08))[0]; top, foot = int(ys[0]), int(ys[-1]) + 1
    band = a[max(top, foot - max(4, (foot - top) // 8)):foot] > 40; xs = np.nonzero(band.any(0))[0]
    allx = np.nonzero((a > 40).any(0))[0]
    return {'top': top, 'foot': foot, 'h': foot - top, 'fx': float((xs[0] + xs[-1]) / 2) if len(xs) else a.shape[1] / 2, 'mid': float((allx[0] + allx[-1]) / 2)}

def load(path, n, bg):
    o = key(Image.open(path), bg); wm = unmark(o); w = o.shape[1] // n
    o[:, :4, 3] = 0; o[:, -4:, 3] = 0
    cuts = gapcuts(o, n)
    if cuts is None:  # 고른 칸
        for i in range(1, n): o[:, max(0, i * w - 6):i * w + 6, 3] = 0  # 칸 사이 줄
        cuts = [(i * w, (i + 1) * w) for i in range(n)]
    W = o.shape[1]; o2 = np.zeros((o.shape[0], W + 2 * w, 4), o.dtype); o2[:, w:w + W] = o  # 가장자리 넘침 대비
    return [o2[:, a + w:b + w].copy() for a, b in cuts], wm

def gapcuts(o, n):
    # 그림이 고른 칸에 안 놓인 시트: 빈 세로줄로 n 덩어리가 갈리면 그 경계를 쓴다
    col = (o[..., 3] > 40).sum(0) > 2; runs = []; i = 0; W = len(col)
    while i < W:
        if col[i]:
            j = i
            while j < W and col[j]: j += 1
            runs.append([i, j]); i = j
        else: i += 1
    runs = [r for r in runs if r[1] - r[0] > W // (n * 8)]
    while len(runs) > n:  # 가장 좁은 틈부터 합침
        k = min(range(len(runs) - 1), key=lambda k: runs[k + 1][0] - runs[k][1]); runs[k][1] = runs[k + 1][1]; del runs[k + 1]
    if len(runs) != n: return None
    mids = [0] + [(runs[k][1] + runs[k + 1][0]) // 2 for k in range(n - 1)] + [W]
    if all(abs((mids[k + 1] - mids[k]) - W / n) < W / n * .12 for k in range(n)): return None  # 고른 칸이면 기존 방식
    return [((r[0] + r[1]) // 2 - W // n // 2, (r[0] + r[1]) // 2 - W // n // 2 + W // n) for r in runs]  # 그림 가운데로 한 칸 너비

def pad(c, w):
    if c.shape[1] >= w: return c
    out = np.zeros((c.shape[0], w, 4), c.dtype); x = (w - c.shape[1]) // 2; out[:, x:x + c.shape[1]] = c; return out

def neutral(sk, M):
    if sk.startswith(('atk', 'skill')): return statistics.median([M[0]['h'], M[-1]['h']])
    if sk.startswith('death'): return M[0]['h']
    return statistics.median([m['h'] for m in M])

def place(c, m, s, ax):
    im = Image.fromarray(c, 'RGBA'); W, H = im.size; im = im.resize((max(1, round(W * s)), max(1, round(H * s))), Image.LANCZOS)
    out = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0)); out.alpha_composite(im, (round(CX - ax * s), round(FOOT - m['foot'] * s))) if False else out.paste(im, (round(CX - ax * s), round(FOOT - m['foot'] * s))); return out

def main():
    src, outdir, bg = sys.argv[1], sys.argv[2], sys.argv[3]; ap = sys.argv[sys.argv.index('--apply') + 1] if '--apply' in sys.argv else None
    os.makedirs(outdir, exist_ok=True); data, rep = {}, {'sheets': {}}
    for sk, n in SHEETS.items():
        cells, wm = load(os.path.join(src, f'{sk}{n}.png'), n, bg); cells = [clean(c, .002 if sk == 'death_side' else .006) for c in cells]
        M = [measure(c) for c in cells]; mf = statistics.median([m['foot'] for m in M])
        for m in M:
            if sk != 'death_side' and abs(m['foot'] - mf) > 14 * cells[0].shape[0] / CELL: m['foot_raw'] = m['foot']; m['foot'] = mf
        data[sk] = (cells, M); rep['sheets'][sk] = {'watermark_px': wm}
    def fits(T):
        for sk, (cells, M) in data.items():
            s = T / neutral(sk, M); ax = statistics.median([m['fx'] for m in M])
            for c, m in zip(cells, M):
                a = c[..., 3] > 40; ys = np.nonzero(a.any(1))[0]; xs = np.nonzero(a.any(0))[0]
                if CX + (xs[0] - ax) * s < PAD or CX + (xs[-1] - ax) * s > CELL - PAD or FOOT + (ys[0] - m['foot']) * s < PAD: return sk
        return None
    ADJ = {}  # --adj sheet:scale:dx  한 시트만 조금 줄이고 옮기기(QA 12-10: 몸 키우면 카드 던지기 칸 밖)
    for k, v in enumerate(sys.argv):
        if v == '--adj': a, b, c = sys.argv[k + 1].split(':'); ADJ[a] = (float(b), int(c))
    if '--T' in sys.argv: T = int(sys.argv[sys.argv.index('--T') + 1])
    else:
        T = 404
        while T > 250 and fits(T): T -= 2
    rep['T'] = T; rep['limit'] = fits(T + 2); sheets = {}
    for sk, (cells, M) in data.items():
        s = T / neutral(sk, M); ax = statistics.median([m['fx'] for m in M]); f, dx = ADJ.get(sk, (1, 0)); s *= f; ax -= dx / s
        sheets[sk] = [place(c, m, s, ax) for c, m in zip(cells, M)]; rep['sheets'][sk].update(scale=round(s, 4), feet_src=[m['foot'] for m in M])
    fx, wm = load(os.path.join(src, 'skill_fx8.png'), 8, bg); fx = [clean(c, .0005) for c in fx]
    sheets['skill_fx'] = [Image.fromarray(c, 'RGBA').resize((CELL, CELL), Image.LANCZOS) for c in fx]; rep['sheets']['skill_fx'] = {'watermark_px': wm}
    # --blur sheet:i,j,..:x0,y0,x1,y1  읽히는 글자(메뉴판 등) 흐리기 — 종이색 칸 안 잉크만 번지게
    for k, v in enumerate(sys.argv):
        if v != '--blur': continue
        sk, fr, box = sys.argv[k + 1].split(':'); x0, y0, x1, y1 = map(int, box.split(','))
        for i in map(int, fr.split(',')):
            im = sheets[sk][i]; reg = im.crop((x0, y0, x1, y1)); bl = reg.filter(ImageFilter.GaussianBlur(3.2))
            ra, ba = np.array(reg).astype(int), np.array(bl)
            near = (ba[..., 0] > 150) & (ba[..., 1] > 135) & (ba[..., 3] > 200)  # 흐린 뒤 종이색 = 종이 위 글자
            ra[near] = ba[near]; im.paste(Image.fromarray(ra.astype(np.uint8), 'RGBA'), (x0, y0))
        rep.setdefault('blur', []).append(sys.argv[k + 1])
    # QA 12-10: 걷기 떠다님(R1462 walkbob 같은 식 — 칸마다 떠오름 + 아랫자락 흔들림) · 아주 옅은 알파(≤8) 지우기(clean8)
    if '--bob' in sys.argv:
        A = float(sys.argv[sys.argv.index('--bob') + 1])
        for sk in ('walk_side', 'walk_up', 'walk_down'):
            n = len(sheets[sk]); DY = [0, -4, -7, -8, -6, -3] if n == 6 else [int(round(-4 + 4 * math.cos(2 * math.pi * k / n))) for k in range(n)]; out = []
            for i, c in enumerate(sheets[sk]):
                bb = c.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox(); ys = bb[1] + int((bb[3] - bb[1]) * .55); yb = bb[3]; ph = math.sin(2 * math.pi * i / n)
                cell = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
                for y in range(CELL):
                    t = 0 if y < ys else (y - ys) / max(1, yb - ys); dx = int(round(A * ph * t * t)); yy = y + DY[i % len(DY)]
                    if 0 <= yy < CELL: cell.paste(c.crop((0, y, CELL, y + 1)), (dx, yy))
                out.append(cell)
            sheets[sk] = out
        rep['bob'] = A
    if '--fxfade' in sys.argv:  # 이펙트가 칸 위 끝에 닿아 잘린 선이 보이면 위 몇 줄을 옅게
        F = int(sys.argv[sys.argv.index('--fxfade') + 1]); g = np.clip(np.arange(CELL) / F, 0, 1)[:, None]
        for i, c in enumerate(sheets['skill_fx']):
            a = np.array(c); a[..., 3] = (a[..., 3] * g).astype(np.uint8); sheets['skill_fx'][i] = Image.fromarray(a, 'RGBA')
        rep['fxfade'] = F
    if '--clean8' in sys.argv:
        for sk in sheets: sheets[sk] = [(lambda im: (im.putalpha(im.getchannel('A').point(lambda v: 0 if v <= 8 else v)), im)[1])(c.copy()) for c in sheets[sk]]
        rep['clean8'] = True
    names = {}
    for sk, imgs in sheets.items():
        n = len(imgs); sh = Image.new('RGBA', (CELL * n, CELL), (0, 0, 0, 0))
        for i, im in enumerate(imgs): sh.paste(im, (i * CELL, 0))
        nm = f'{sk}{n}'; names[sk] = nm; sh.save(os.path.join(outdir, nm + '.png'))
        if ap: os.makedirs(ap, exist_ok=True); sh.save(os.path.join(ap, nm + '.webp'), 'WEBP', quality=88, method=6)
    body = sheets['idle_side'][0]; body.save(os.path.join(outdir, 'body.png'))
    if ap: body.save(os.path.join(ap, 'body.webp'), 'WEBP', quality=88, method=6)
    json.dump(rep, open(os.path.join(outdir, 'report.json'), 'w'), ensure_ascii=False, indent=1); print(json.dumps({'T': T, 'limit': rep['limit']}))
if __name__ == '__main__': main()
