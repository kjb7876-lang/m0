#!/usr/bin/env python3
"""[옛 임시 그림] R2130 쓸어버림 먹 초승달(ink-crescent, 12칸 4×3, 한 칸 512)과 되받아 베기 한 획(ink-slash, 12칸 2×6, 한 칸 768×192). 붓털 결·마른 붓·먹 튐을 셈으로 칠해 굽는다.
바깥 절반은 칼날 은백, 안쪽 절반은 먹(어두운 바닥에서도 밝은 바닥에서도 읽히게).
색: 먹 + 한지 흰 테 + 환도 은빛(#D6DEEA). 다시 굽기: python3 scripts/r2130-ink-art.py  (--sheet 파일 = 확인용 그림)"""
import sys, numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
ROOT = Path(__file__).resolve().parents[1]; OUT = ROOT / 'work/r2130-temp-art'  # 게임의 그림은 2026-12-30 부터 손으로 그린 시트(SW-2D-R2130)다. 이 스크립트가 그것을 덮어쓰지 않게 다른 곳에 굽는다
S, N = 2, 12          # 두 배로 칠해 줄인다
rng = np.random.default_rng(2130)

def noise1(n, m, freq_v, freq_s):
    """v(붓 너비)로는 촘촘하고 s(붓이 간 길)로는 길게 늘어진 결"""
    g = rng.random((freq_v + 2, freq_s + 2)); v = np.linspace(0, freq_v, n); s = np.linspace(0, freq_s, m)
    vi, si = v.astype(int), s.astype(int); fv, fs = v - vi, s - si; fv = fv * fv * (3 - 2 * fv); fs = fs * fs * (3 - 2 * fs)
    a = g[np.ix_(vi, si)] * (1 - fs) + g[np.ix_(vi, si + 1)] * fs; b = g[np.ix_(vi + 1, si)] * (1 - fs) + g[np.ix_(vi + 1, si + 1)] * fs
    return a * (1 - fv)[:, None] + b * fv[:, None]

ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
NV, NS = 512, 1024
grain = .5 * noise1(NV, NS, 34, 7) + .3 * noise1(NV, NS, 90, 16) + .2 * noise1(NV, NS, 12, 30)
grain = (grain - grain.min()) / (grain.max() - grain.min())
wob = noise1(2, NS, 1, 9)[0] - .5
HEAD = [.32, .64, .95, 1.3] + [1.4] * 8; TAIL = [-.6, -.6, -.5, -.42, -.32, -.2, -.08, .05, .18, .32, .48, .66]; DRY = [.0, .0, .02, .05, .1, .15, .21, .27, .33, .4, .47, .56]
SPAN = 104

def bake(name, CW, CH, cols, arc, count):
    W, H = CW * S, CH * S; yy, xx = np.mgrid[0:H, 0:W]; px, py = (xx - W / 2) / S, (yy - H / 2) / S; L = CW * .92
    if arc: r, s = np.hypot(px, py), (np.degrees(np.arctan2(py, px)) + SPAN) / (2 * SPAN)
    else: s = (px + L / 2) / L
    inside = (s >= 0) & (s <= 1); si = np.clip((s * (NS - 1)).astype(int), 0, NS - 1); sc = np.clip(s, 0, 1)
    if arc: half = 40 * np.power(np.sin(np.pi * np.power(sc, 1.25)), 1.25) + .8; v = (r - (200 - 16 * sc ** 2 - half * .55 + 1.2 * wob[si])) / half
    else: half = 25 * np.power(np.sin(np.pi * np.power(sc, 1.15)), 1.2) + .8; v = -(py - 14 * (sc - .5) ** 2 * 4 + 4 - 1 * wob[si]) / half
    G = grain[np.clip(((v + 1.15) / 2.3 * (NV - 1)).astype(int), 0, NV - 1), si]
    flecks = [(rng.uniform(.18, 1), rng.uniform(-1, 1), rng.uniform(1, 3.4), rng.uniform(.4, 1.6)) for _ in range(count)]; sheet = Image.new('RGBA', (CW * cols, CH * (N // cols)))
    for k in range(N):
        head = ss(0, .018, HEAD[k] - s - .24 * np.abs(v) ** 1.4 - .02 * G); tail = ss(TAIL[k] - .35, TAIL[k] + .25, s)
        dry = DRY[k] + .55 * (1 - tail) + .42 * (1 - ss(.04, .46, sc)) + .3 * ss(-.35, -1, v)          # 꼬리와 안쪽만 마른 붓, 칼끝과 바깥 날은 매끈하게
        ink = inside * head * (1 - ss(.9, 1.0, np.abs(v) + .16 * (G - .5) * ss(.1, -.6, v))) * ss(dry - .1, dry + .06, G)
        blade = ss(.44, .72, v + .5 * (G - .5)) * ss(.08, .4, sc)                                  # 붓털 결을 따라 은백과 먹이 갈린다
        fl = np.zeros((H, W)); t = max(0, k - 2) / (N - 3)
        for fs, side, size, sp in flecks:                                                            # 바깥으로 튀는 먹방울
            if fs > HEAD[k] or t <= 0: continue
            z = size * (1 - .7 * t) * (.5 if size < 3 else 1)
            if arc: a = np.radians(fs * 2 * SPAN - SPAN + 10 * t * sp); rr = 196 - 20 * fs ** 2 + 34 * side + (14 + 20 * sp) * t; x, y = rr * np.cos(a), rr * np.sin(a)
            else: z *= .55; a = np.sign(side) * -.3; x, y = (fs - .5) * L + 46 * sp * t, 22 * side + np.sign(side) * 30 * sp * t
            if z < .4: continue
            x0, y0 = int((x + CW / 2) * S), int((y + CH / 2) * S); m = int(z * S * 3) + 2; ya, yb, xa, xb = max(0, y0 - m), min(H, y0 + m), max(0, x0 - m), min(W, x0 + m)
            if ya >= yb or xa >= xb: continue
            gx, gy = px[ya:yb, xa:xb] - x, py[ya:yb, xa:xb] - y; u, w = gx * np.cos(a) + gy * np.sin(a), -gx * np.sin(a) + gy * np.cos(a)
            fl[ya:yb, xa:xb] = np.maximum(fl[ya:yb, xa:xb], 1 - ss(.75, 1.1, np.hypot(u / (z * (1.5 + 2.2 * sp * (1 - t))), w / z)))
        a_ink = np.maximum(ink, fl); wide = np.asarray(Image.fromarray((a_ink * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.6 * S)), float) / 255
        rim = np.clip(wide * 2.1, 0, 1) * (.8 if k < 6 else .8 - .11 * (k - 5)); al = np.clip(np.maximum(a_ink, rim * .28), 0, 1)
        inkc, rimc, sil = np.array([11, 12, 15.]), np.array([232, 227, 214.]), np.array([226, 233, 243.])
        col = rimc + (inkc - rimc) * np.clip(a_ink * 1.25, 0, 1)[..., None]; col = col + (sil * (.86 + .14 * G[..., None]) - col) * np.clip(blade * ink, 0, 1)[..., None]
        sm = Image.merge('RGBA', [Image.fromarray((c).astype('uint8')).resize((CW, CH), Image.LANCZOS) for c in (*(col * al[..., None]).transpose(2, 0, 1), al * 255)])
        o = np.asarray(sm, float).copy(); o[..., :3] = np.clip(o[..., :3] * 255 / np.maximum(o[..., 3:], 1), 0, 255); sheet.paste(Image.fromarray(o.astype('uint8'), 'RGBA'), (k % cols * CW, k // cols * CH))
    OUT.mkdir(parents=True, exist_ok=True); p = OUT / (name + '.webp'); sheet.save(p, quality=84, method=6); print(p, p.stat().st_size, sheet.size)
    if len(sys.argv) > 2 and sys.argv[1] == '--sheet':
        bg = Image.new('RGBA', sheet.size, (44, 42, 44, 255)); bg.alpha_composite(sheet); bg.convert('RGB').resize((1024, 1024 * sheet.height // sheet.width)).save(sys.argv[2] + '-' + name + '.jpg', quality=90)

bake('ink-crescent', 512, 512, 4, True, 24)
bake('ink-slash', 768, 192, 2, False, 14)
