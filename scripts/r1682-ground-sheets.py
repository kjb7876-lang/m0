#!/usr/bin/env python3
"""R1682 '바닥이 답한다' — 땅을 치는 적이 그 지역의 진짜 바닥을 튀긴다. 바닥 재질마다 열두 칸 시트 한 장 + 발걸음 여섯 칸.

사용자 2026-12-23 "어느 지역을 가도 똑같은 … 연출이 반복되지 않도록", 자산 규칙 "각 객체는 깔끔해야함 품질높고 군더더기없고".
  · 들리는 바닥 조각과 튀는 파편은 게임 바닥 그림(assets/r118/tiles)에서 그대로 떼어 낸 두께 있는 조각이다. 등각 화면(2:1)에서 실제로 돌려 놓고 빛을 준다.
  · 가루·눈·재·모래는 뭉게구름 높이판을 만들어 왼쪽 위 빛으로 명암을 주고, 끝으로 갈수록 결을 따라 삭아 흩어지게 한다(흐린 원을 겹치지 않는다).
  · 진흙은 매끈한 덩어리(높이판)로 왕관처럼 솟았다가 방울로 떨어진다.
  · 물·쇳불꽃은 이미 있는 Dots 시트를 쓴다(여기서 만들지 않는다).
쓰는 법: python3 scripts/r1682-ground-sheets.py [재질…] [--sheet 보기.png]   (로컬 전용: numpy)"""
import argparse, hashlib, json, math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
TILES = ROOT / 'r96/runtime-text/assets/r118/tiles'
OUT = ROOT / 'r96/runtime-text/assets/r1682'
W, H = 384, 320            # 한 칸
PX, PY = 192, 200          # 땅에 닿는 자리
COLS, FR, STEP = 6, 12, 6  # 여섯 칸씩 두 줄(내려치기) + 한 줄(발걸음, 무른 바닥만)
SS = 3
LIGHT = np.array([-.52, -.30, .80]); LIGHT = LIGHT / np.linalg.norm(LIGHT)   # 화면 기준 왼쪽 위
S2 = math.sqrt(.5)
ZM = 1.28                  # 바닥 좌표 1 = 화면 몇 px
UP = RISE = 1.             # 내려치기는 적의 몸 위로도 보이게 높이 솟는다(build 가 켠다). 발걸음은 1
TOP = 128                  # 칸 위로 잘리지 않는 높이


def proj(p):
    """바닥 좌표(x, y, 높이 z) → 화면(px). 게임과 같은 2:1 등각"""
    x, y, z = p
    return ((x - y) * S2 * ZM, ((x + y) * S2 * .5 - z * .866) * ZM)


VIEW = np.array([S2 * .866, S2 * .866, .5])          # 바닥 좌표에서 눈 쪽
LW = np.array([-.62, .10, .78]); LW = LW / np.linalg.norm(LW)  # 바닥 좌표에서 빛 쪽(화면 왼쪽 위)


def gaussian_filter(a, sigma):
    r = max(1, int(sigma * 3 + .5)); k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * sigma * sigma)); k = (k / k.sum()).astype(np.float32)
    for ax in (0, 1):
        p = np.pad(a, [(r, r) if i == ax else (0, 0) for i in (0, 1)], mode='edge'); o = np.zeros_like(a)
        for i, w in enumerate(k): o += w * (p[i:i + a.shape[0], :] if ax == 0 else p[:, i:i + a.shape[1]])
        a = o
    return a


def noise_tex(seed, n=512, octs=6, base=64., billow=False):
    """감기는 등방 잡음: 흰 잡음을 여러 굵기로 뭉갠다(값 잡음은 가로세로 줄이 보인다)"""
    rng = np.random.default_rng(seed); fy = np.fft.fftfreq(n)[:, None]; fx = np.fft.rfftfreq(n)[None]; q = fx * fx + fy * fy
    out = np.zeros((n, n), np.float32); amp = 1.
    for o in range(octs):
        sg = base / 2 ** o * .36
        v = np.fft.irfft2(np.fft.rfft2(rng.standard_normal((n, n))) * np.exp(-2 * math.pi ** 2 * sg * sg * q) * (1 - np.exp(-2 * math.pi ** 2 * sg * sg * 9 * q)), (n, n)).astype(np.float32)
        v /= v.std() * 2.2
        if billow: v = 1 - 2 * np.minimum(1, np.abs(v) * 1.35)
        out += v * amp; amp *= .5
    lo, hi = np.percentile(out, 1), np.percentile(out, 99)
    return np.clip((out - lo) / (hi - lo), 0, 1).astype(np.float32)


def samp(tex, x, y):
    n = tex.shape[0]
    x, y = np.mod(x, n), np.mod(y, n); i, j = x.astype(int) % n, y.astype(int) % n; f, g = (x - np.floor(x)), (y - np.floor(y)); k, l = (i + 1) % n, (j + 1) % n
    return (tex[j, i] * (1 - f) + tex[j, k] * f) * (1 - g) + (tex[l, i] * (1 - f) + tex[l, k] * f) * g


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def rot(ax, ay, az):
    cx, sx, cy, sy, cz, sz = math.cos(ax), math.sin(ax), math.cos(ay), math.sin(ay), math.cos(az), math.sin(az)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Z @ Y @ X


def about(axis, a):
    """axis(단위 벡터) 둘레로 a 만큼"""
    x, y, z = axis; c, s = math.cos(a), math.sin(a); C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])


class Tex:
    def __init__(self, name, half=0, gain=1., scale=3.4, sat=1.):
        im = Image.open((TILES / f'{name}.webp') if '/' not in name else ROOT / f'r96/runtime-text/assets/{name}.webp').convert('RGB').crop((half * 1024, 0, half * 1024 + 1024, 1024))
        a = np.asarray(im, np.float32)
        g = a.mean(2, keepdims=True)
        a = np.clip((g + (a - g) * sat) * gain, 0, 255)
        self.im = Image.fromarray(np.tile(a.astype(np.uint8), (2, 2, 1))); self.scale = scale     # 조각이 그림 밖을 읽지 않게 이어 붙인다
        self.mean = a.reshape(-1, 3).mean(0)


def slab(canvas, tex, poly, u0, th, P, R, side, under, fade=1., ink=.42, gain=1.):
    """두께 있는 조각 하나. poly = 조각 평면의 모서리(반시계), P = 가운데(바닥 좌표), R = 돌림"""
    top = [np.array(P) + R @ np.array([u, v, 0]) for u, v in poly]
    bot = [np.array(P) + R @ np.array([u, v, -th]) for u, v in poly]
    if P[2] >= 0:                                       # 땅 밑으로 들어간 두께는 보이지 않는다
        for q in top + bot: q[2] = max(0., q[2])
    n = R @ np.array([0, 0, 1.]); d = ImageDraw.Draw(canvas)
    s = lambda p: ((proj(p)[0] + PX) * SS, (proj(p)[1] + PY) * SS)
    al = int(255 * fade)
    lum = lambda nn: .46 + .72 * max(0., float(nn @ LW))
    m = len(poly)
    for i in range(m):
        j = (i + 1) % m
        e = np.cross(top[j] - top[i], bot[i] - top[i]); L = np.linalg.norm(e)
        if L < 1e-6: continue
        e = e / L
        mid = (top[i] + top[j]) / 2 - np.array(P)
        if e @ mid < 0: e = -e
        if e @ VIEW <= 0: continue
        c = np.clip(np.array(side) * lum(e) * gain, 0, 255)
        d.polygon([s(top[i]), s(top[j]), s(bot[j]), s(bot[i])], fill=(*[int(v) for v in c], al))
    face, back = (top, False) if n @ VIEW > 0 else (bot, True)
    pts = [s(p) for p in face]
    x0, y0 = int(min(p[0] for p in pts)) - 2, int(min(p[1] for p in pts)) - 2
    x1, y1 = int(max(p[0] for p in pts)) + 3, int(max(p[1] for p in pts)) + 3
    if x1 - x0 < 2 or y1 - y0 < 2: return
    l = lum(n if not back else -n) * gain
    msk = Image.new('L', (x1 - x0, y1 - y0), 0); ImageDraw.Draw(msk).polygon([(a - x0, b - y0) for a, b in pts], fill=al)
    # 화면 → 조각 평면 → 바닥 그림(정사영이라 아핀 변환이 정확하다)
    U = R @ np.array([1., 0, 0]); V = R @ np.array([0, 1., 0]); O = np.array(P) + (R @ np.array([0, 0, -th]) if back else 0)
    pu, pv, po = proj(U), proj(V), proj(O)
    A = np.array([[pu[0], pv[0]], [pu[1], pv[1]]]) * SS
    if abs(np.linalg.det(A)) < 1e-3: return
    I = np.linalg.inv(A); o = np.array([(po[0] + PX) * SS - x0, (po[1] + PY) * SS - y0]); k = tex.scale
    c = I * k; t = np.array(u0) - c @ o
    if back:
        col = np.clip(np.array(under) * l, 0, 255); im = Image.new('RGB', msk.size, tuple(int(v) for v in col))
        tx = tex.im.transform(msk.size, Image.AFFINE, (c[0, 0], c[0, 1], t[0], c[1, 0], c[1, 1], t[1]), Image.BILINEAR)
        im = Image.blend(im, Image.fromarray(np.clip(np.asarray(tx, np.float32) * .5 * l, 0, 255).astype(np.uint8)), .35)
    else:
        tx = tex.im.transform(msk.size, Image.AFFINE, (c[0, 0], c[0, 1], t[0], c[1, 0], c[1, 1], t[1]), Image.BILINEAR)
        im = Image.fromarray(np.clip(np.asarray(tx, np.float32) * l, 0, 255).astype(np.uint8))
    # 가장자리를 먹으로 눌러 종이처럼 보이지 않게
    ed = Image.new('L', msk.size, 0); ImageDraw.Draw(ed).line([(a - x0, b - y0) for a, b in pts + pts[:1]], fill=int(255 * ink), width=SS)
    im = Image.composite(Image.new('RGB', im.size, (16, 12, 14)), im, ed)
    canvas.paste(im, (x0, y0), msk)


def over(dst, rgb, a):
    """dst(미리 곱한 실수 RGBA) 위에 얹기"""
    a = a[..., None]
    dst[..., :3] = rgb / 255. * a + dst[..., :3] * (1 - a)
    dst[..., 3:] = a + dst[..., 3:] * (1 - a)


def flat(canvas):
    im = canvas.convert('RGBa').resize((W, H), Image.BOX)
    a = np.asarray(im, np.float32) / 255.
    return a


def put(dst, pre):
    a = pre[..., 3:]
    dst[...] = pre + dst * (1 - a)


YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def powder(dst, blobs, tones, seed, t, N, erode, amax, bump=1.0, grain=0., ink=.22, warp=22., front=None, hard=.42, rough=1.0, gloss=0.):
    """뭉게구름. blobs = [(화면 x, 화면 y, 반지름, 무게)], tones = [그늘, 가운데, 밝은 곳]"""
    if not blobs or amax <= 0: return
    erode += max(0, t - .44) * 1.5                       # 끝은 빨리 삭아 칸이 끊기며 사라지지 않게
    fb, bl = N
    ox, oy = seed * 37.7, seed * 91.3
    wx = (samp(fb, XX * 1.1 + ox, YY * 1.1 + oy - t * 26) - .5) * warp * 2
    wy = (samp(fb, XX * 1.1 + oy, YY * 1.1 + ox - t * 26) - .5) * warp * 2
    F = np.full((H, W), -1., np.float32); Hh = np.zeros((H, W), np.float32)
    for bx, by, r, w in blobs:
        dx, dy = (XX + wx - bx), (YY + wy - by) * 1.12
        q = 1 - (dx * dx + dy * dy) / (r * r)
        f = q * w
        up = f > F
        F = np.where(up, f, F)
        hgt = np.sqrt(np.clip(q, 0, 1)) * r
        Hh = np.maximum(Hh, hgt)
    b1 = samp(bl, XX * 1.7 + ox, YY * 1.7 + oy - t * 40); b2 = samp(bl, XX * 4.1 + oy, YY * 4.1 + ox - t * 60)
    F = F + (b1 - .5) * rough + (b2 - .5) * rough * .45 - erode
    D = smooth(0, hard, F)
    hh = gaussian_filter(Hh * .42 + (b1 * 13 + b2 * 3.2) * bump, 1.5)
    gy, gx = np.gradient(hh)
    nz = 1 / np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx * nz, -gy * nz
    l = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2], 0, 1)
    l = np.clip((l - .25) / .72, 0, 1)
    l = .62 * l + .38 * (smooth(.18, .34, l) * .38 + smooth(.52, .66, l) * .34 + smooth(.82, .93, l) * .28)   # 붓으로 칠한 듯한 층
    lo, mi, hi = [np.array(c, np.float32) for c in tones]
    c = np.where(l[..., None] < .5, lo + (mi - lo) * (l[..., None] * 2), mi + (hi - mi) * (l[..., None] * 2 - 1))
    rim = smooth(0, .55, D) * (1 - smooth(.10, .34, F))
    c = c * (1 - ink * rim[..., None])
    if gloss:                                            # 젖은 것: 번들거리는 점
        hv = LIGHT + np.array([0, 0, 1.]); hv = hv / np.linalg.norm(hv); sp = np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1) ** 38 * smooth(.12, .4, F)
        c = c + np.array([206, 198, 176], np.float32) * (sp * gloss)[..., None]
    if grain:
        g = samp(fb, XX * 23.1 + ox, YY * 23.7 + oy) ; c = c * (1 + (g[..., None] - .5) * grain)
    a = D * amax * (.50 + .50 * smooth(.1, .8, F))
    if front is not None: a = a * front
    over(dst, np.clip(c, 0, 255), a)


def goo(dst, balls, tex, tone, seed, N, alpha=1., gloss=.9, lump=2.2, k=5.):
    """매끈한 덩어리(진흙). balls = [(x, y, r)] 화면 좌표"""
    if not balls: return
    fb, bl = N
    e = np.zeros((H, W), np.float32)
    for bx, by, r in balls:
        d2 = ((XX - bx) ** 2 + (YY - by) ** 2) / (r * r)
        e += np.where(d2 < 2.6, np.exp(-d2 * 1.9) * 1., 0)
    e += (samp(bl, XX * 2.3 + seed * 13, YY * 2.3 + seed * 7) - .5) * .16 * (e > .05)
    D = smooth(.20, .27, e)
    hgt = np.clip(e, 0, 1.6) ** .55 * 13 + samp(bl, XX * 2.6 + seed * 31, YY * 2.6) * lump
    hgt = gaussian_filter(hgt, .7)
    gy, gx = np.gradient(hgt); nz = 1 / np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx * nz, -gy * nz
    l = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2], 0, 1)
    half = LIGHT + np.array([0, 0, 1.]); half = half / np.linalg.norm(half)
    sp = np.clip(nx * half[0] + ny * half[1] + nz * half[2], 0, 1) ** 42 * gloss
    t = np.asarray(tex.im, np.float32)
    ty, tx = (YY * 2.4 + seed * 53).astype(int) % 1024, (XX * 2.4 + seed * 17).astype(int) % 1024
    base = t[ty, tx] * .55 + np.array(tone, np.float32) * .45
    c = base * (.34 + 1.05 * smooth(.2, 1, l))[..., None] + np.array([206, 196, 170], np.float32) * (sp * .62)[..., None]
    c = c * (1 - .55 * (1 - smooth(.27, .44, e)))[..., None]
    over(dst, np.clip(c, 0, 255), D * alpha)


def specks(dst, pts, seed):
    """알갱이. pts = [(x, y, r, 색, 알파)]"""
    if not pts: return
    im = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for x, y, r, c, a in pts:
        if a <= 0: continue
        d.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS], fill=(*[int(min(255, max(0, v))) for v in c], int(255 * a)))
    put(dst, flat(im))


def poly_rand(rng, r, n=6, thin=1., jag=.36):
    a0 = rng.random() * math.tau; p = []
    for i in range(n):
        a = a0 + math.tau * (i + (rng.random() - .5) * .55) / n; q = r * (1 - jag * rng.random())
        p.append((math.cos(a) * q, math.sin(a) * q * thin))
    return p


def rect(w, h, rng=None, j=0.):
    q = lambda: (rng.random() - .5) * j if rng else 0
    return [(-w / 2 + q(), -h / 2 + q()), (w / 2 + q(), -h / 2 + q()), (w / 2 + q(), h / 2 + q()), (-w / 2 + q(), h / 2 + q())]


# ---- 재질 ------------------------------------------------------------------------------------------
def lift_curve(t, t0, up, hold, down):
    """0 → 1 → 0. 튀어 오르고, 잠깐 머물고, 내려앉는다"""
    u = t - t0
    if u <= 0: return 0.
    if u < up: x = u / up; return 1 - (1 - x) ** 3
    if u < up + hold: return 1.
    x = (u - up - hold) / down
    return max(0., 1 - x * x)


class Floor:
    """들리는 바닥 조각들. 가운데서 가까운 것부터 바깥 모서리를 축으로 벌떡 일어난다"""
    def __init__(self, rng, polys, tex, side, under, th, tilt=(.5, 1.0), hop=(4, 12), ink=.42, keep=1.):
        self.q = []
        self.tex, self.side, self.under, self.th, self.ink = tex, side, under, th, ink
        polys = [q for q in polys if rng.random() < keep]
        for c, p in polys:
            r = math.hypot(*c); a = math.atan2(c[1], c[0]) if r > 1 else rng.random() * math.tau
            self.q.append(dict(c=c, p=p, r=r, a=a, t0=.02 + r / 900 + rng.random() * .02, tilt=(tilt[0] + (tilt[1] - tilt[0]) * rng.random() ** 1.3) * max(.3, 1 - r / 170), hop=(hop[0] + (hop[1] - hop[0]) * rng.random()) * max(.3, 1 - r / 150), tw=(rng.random() - .5) * .5, u0=(rng.random() * 600 + 200, rng.random() * 600 + 200)))
    def draw(self, cv, t, fade, u0=None):
        for s in sorted(self.q, key=lambda s: s['c'][0] + s['c'][1]):
            k = lift_curve(t, s['t0'], .10, .06, .24)
            if t < s['t0']: continue
            f = 1. if k > .30 else .55 if k > .14 else 0.       # 도로 누우면 바닥에 묻힌다(비치는 유령 조각을 남기지 않는다)
            if not f: continue
            ax = (-math.sin(s['a']), math.cos(s['a']), 0)      # 바깥쪽이 축, 안쪽이 들린다
            th = s['tilt'] * k; R = about(ax, -th) @ rot(0, 0, s['tw'] * k)
            half = max(abs(u * math.cos(s['a']) + v * math.sin(s['a'])) for u, v in s['p'])
            z = math.sin(th) * half + s['hop'] * k * k * (1 - s['r'] / 140) + .4
            slab(cv, self.tex, s['p'], (s['c'][0] * self.tex.scale + 1024, s['c'][1] * self.tex.scale + 1024) if u0 is None else s['u0'], self.th, (s['c'][0] * (1 + .10 * k), s['c'][1] * (1 + .10 * k), z), R, self.side, self.under, f, self.ink)


class Chips:
    """날아오르는 파편"""
    def __init__(self, rng, n, tex, side, under, size, th, thin=1., nn=5, speed=(60, 170), up=(150, 330), g=900, spin=9, jag=.36, t0=.02, bounce=.25, ink=.42):
        self.g, self.tex, self.side, self.under, self.bounce, self.ink = g, tex, side, under, bounce, ink
        self.q = []
        for i in range(n):
            a = math.tau * (i + rng.random() * .8) / n; s = speed[0] + (speed[1] - speed[0]) * rng.random(); r = size[0] + (size[1] - size[0]) * rng.random() ** 1.6
            self.q.append(dict(p=poly_rand(rng, r, nn, thin, jag), th=th * r / size[1], v=(math.cos(a) * s, math.sin(a) * s, min((up[0] + (up[1] - up[0]) * rng.random()) * UP, math.sqrt(2 * g * TOP))), o=(math.cos(a) * 8, math.sin(a) * 8), r0=(rng.random() * 6, rng.random() * 6, rng.random() * 6), w=[(rng.random() - .5) * 2 * spin for _ in range(3)], u0=(rng.random() * 600 + 200, rng.random() * 600 + 200), t0=t0 + rng.random() * .03, end=.62 + rng.random() * .24))
    def at(self, s, t):
        u = t - s['t0']; vx, vy, vz = s['v']; z = vz * u - self.g / 2 * u * u; land = 2 * vz / self.g; f = 1.
        if u > land:
            v2 = vz * self.bounce; w = u - land; z = max(0, v2 * w - self.g / 2 * w * w); u2 = land + w * .25; still = min(w, .2); rt = land + still * .3
        else: u2 = u; rt = u
        return (s['o'][0] + vx * u2 * .8, s['o'][1] + vy * u2 * .8, z + 1.5), rt, u
    def draw(self, cv, t, fade=1.):
        L = []
        for s in self.q:
            if t <= s['t0']: continue
            P, rt, u = self.at(s, t); L.append((P[0] + P[1], s, P, rt))
        for _, s, P, rt in sorted(L, key=lambda q: q[0]):
            f = fade * (1 - max(0, min(1, (t - s['end']) / .16)))
            if f <= .02: continue
            slab(cv, self.tex, s['p'], s['u0'], s['th'], P, rot(*[a + w * rt for a, w in zip(s['r0'], s['w'])]), self.side, self.under, f, self.ink)


class Puff:
    """가루 뭉치들. 바닥을 타고 바깥으로 구르다 조금 떠오른다"""
    def __init__(self, rng, n, spread, rise, r0, r1, k=6., core=.4):
        self.k = k
        self.q = [dict(a=math.tau * (i + rng.random() * .7) / n, s=spread * (core + (1 - core) * rng.random()), z=min(rise * RISE, 118) * (.25 + .75 * rng.random()), r0=r0 * (.7 + .5 * rng.random()), r1=r1 * (.65 + .6 * rng.random()), w=.8 + .3 * rng.random(), t0=rng.random() * .04) for i in range(n)]
    def at(self, t):
        o = []
        for s in self.q:
            u = t - s['t0']
            if u <= 0: continue
            e = 1 - math.exp(-self.k * u); x, y = math.cos(s['a']) * s['s'] * e, math.sin(s['a']) * s['s'] * e
            sx, sy = proj((x, y, s['z'] * (1 - math.exp(-self.k * .55 * u))))
            o.append((sx + PX, sy + PY - s['r0'] * .35, (s['r0'] + (s['r1'] - s['r0']) * (1 - math.exp(-self.k * .8 * u))) * ZM, s['w']))
        return o


class Grains:
    def __init__(self, rng, n, cols, r=(.7, 1.7), speed=(50, 210), up=(120, 380), g=900, drag=0., life=(.35, .8)):
        self.g, self.drag = g, drag
        self.q = [dict(a=rng.random() * math.tau, s=speed[0] + (speed[1] - speed[0]) * rng.random(), v=min((up[0] + (up[1] - up[0]) * rng.random()) * UP, math.sqrt(2 * g * TOP) * (1 + .5 * bool(drag))), r=r[0] + (r[1] - r[0]) * rng.random() ** 2, c=cols[rng.randrange(len(cols))], t0=rng.random() * .05, l=life[0] + (life[1] - life[0]) * rng.random(), sw=rng.random() * 6) for _ in range(n)]
    def at(self, t):
        o = []
        for s in self.q:
            u = t - s['t0']
            if u <= 0 or u > s['l']: continue
            d = (1 - math.exp(-self.drag * u)) / self.drag if self.drag else u
            z = max(0, s['v'] * d - self.g / 2 * u * u)
            x, y = math.cos(s['a']) * s['s'] * d, math.sin(s['a']) * s['s'] * d
            if self.drag: x += math.sin(s['sw'] + u * 7) * 3
            sx, sy = proj((x, y, z)); o.append((sx + PX, sy + PY, s['r'], s['c'], min(1, (s['l'] - u) / .12)))
        return o


def voronoi_ring(rng, n, R):
    """가운데가 맞은 바닥이 갈라진 모양: 가운데 하나, 안쪽 고리, 바깥 고리"""
    out = []
    def cell(a0, a1, r0, r1):
        m = 3; j = lambda: 1 + (rng.random() - .5) * .16
        P = [(math.cos(a0 + (a1 - a0) * i / m) * r1 * j(), math.sin(a0 + (a1 - a0) * i / m) * r1 * j()) for i in range(m + 1)]
        Q = [(math.cos(a1 + (a0 - a1) * i / 1) * r0 * j(), math.sin(a1 + (a0 - a1) * i / 1) * r0 * j()) for i in range(2)]
        p = P + Q; cx = sum(q[0] for q in p) / len(p); cy = sum(q[1] for q in p) / len(p)
        out.append(((cx, cy), [((x - cx) * .95, (y - cy) * .95) for x, y in p]))
    a = rng.random() * 6
    A = [a + math.tau * (i + (rng.random() - .5) * .4) / n for i in range(n)] ; A.append(A[0] + math.tau)
    for i in range(n): cell(A[i], A[i + 1], R * .10, R * (.44 + .12 * rng.random()))
    m = n + 2; B = [a + .3 + math.tau * (i + (rng.random() - .5) * .5) / m for i in range(m)]; B.append(B[0] + math.tau)
    for i in range(m):
        if rng.random() < .5: cell(B[i], B[i + 1], R * .6, R * (.84 + .2 * rng.random()))
    return out


def tiles_grid(rng, s, R, gap=1.2, brick=False, hexa=False):
    out = []
    n = int(R / s) + 2
    for i in range(-n, n + 1):
        for j in range(-n, n + 1):
            if hexa: x, y = s * (i + (j % 2) * .5), s * .866 * j; p = [(math.cos(math.pi / 6 + k * math.pi / 3) * (s / 1.732 - gap * .6), math.sin(math.pi / 6 + k * math.pi / 3) * (s / 1.732 - gap * .6)) for k in range(6)]
            else: x, y = s * i + (s / 2 if brick and j % 2 else 0), s * j; p = rect(s - gap, s - gap)
            if math.hypot(x, y) < R * (.86 + .3 * rng.random()): out.append(((x, y), p))
    return out


def planks(rng, w, L, R):
    out = []
    n = int(R / w) + 1
    for i in range(-n, n + 1):
        y = w * i; x = -R * 1.2 + rng.random() * L * .5
        while x < R * 1.1:
            l = L * (.5 + .7 * rng.random()); c = (x + l / 2, y)
            if math.hypot(c[0], c[1]) < R: out.append((c, rect(l - 1.4, w - 1.2, rng, 1.6)))
            x += l
    return out


# 가루 색은 [그늘, 가운데, 밝은 곳]
class Soil:
    """흙: 마른 흙덩이가 갈라져 들리고, 갈색 흙가루가 낮게 깔린다"""
    tex = ('gravepath', 0, 1.75, 3.2, 1.05); tones = [(46, 33, 25), (112, 86, 64), (176, 146, 112)]
    def __init__(s, rng):
        T = s.T = Tex(*s.tex); side, under = (74, 54, 40), (62, 44, 32)
        s.f = Floor(rng, voronoi_ring(rng, 5, 88), T, side, under, 15, (.45, .95), (3, 11))
        s.c = Chips(rng, 17, T, side, under, (4, 11), 9, .85, 6, (55, 165), (150, 360), jag=.42)
        s.p = Puff(rng, 15, 118, 24, 13, 33); s.b = Puff(rng, 6, 46, 62, 12, 29, 5)
        s.g = Grains(rng, 58, [(88, 64, 46), (132, 104, 76), (58, 42, 32)], (.8, 2.1))
    def draw(s, d, t, N):
        powder(d, s.b.at(t), s.tones, 3, t, N, .06 + max(0, t - .16) * 1.55, .86, grain=.25)
        cv = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); s.f.draw(cv, t, 1 - smooth(.56, .78, t)); s.c.draw(cv, t); put(d, flat(cv))
        powder(d, [q for q in s.p.at(t) if q[1] > PY - 14], s.tones, 5, t, N, .10 + max(0, t - .12) * 1.45, .80, grain=.25)
        specks(d, s.g.at(t), 1)
    def step(s, d, t, N):
        p = Puff(random.Random(71), 7, 40, 13, 6, 15, 9); powder(d, p.at(t), s.tones, 8, t, N, .06 + t * 1.9, .85, warp=9, grain=.2)
        specks(d, Grains(random.Random(5), 12, [(96, 70, 50), (60, 44, 34)], (.8, 1.6), (20, 70), (60, 150)).at(t), 1)


class Ash(Soil):
    """재: 굳은 겉껍질이 얇게 깨지고, 잿가루가 높이 떠오르며 꺼져 가는 불티가 섞인다"""
    tex = ('castle', 0, 1.0, 3.0, .7); tones = [(28, 25, 27), (86, 80, 80), (158, 150, 146)]
    def __init__(s, rng):
        T = s.T = Tex(*s.tex); side, under = (46, 40, 40), (34, 28, 28)
        s.f = Floor(rng, voronoi_ring(rng, 8, 84), T, side, under, 4, (.45, 1.4), (3, 18), keep=.7)
        s.c = Chips(rng, 15, T, side, under, (4, 10), 3, .7, 5, (50, 130), (150, 330), 620, 7, .42)
        s.p = Puff(rng, 14, 116, 40, 12, 32); s.b = Puff(rng, 11, 60, 128, 10, 31, 4.2)
        s.g = Grains(rng, 40, [(120, 112, 110), (70, 64, 64), (170, 160, 154)], (.8, 1.9), (40, 150), (140, 330), 150, 3.2, (.5, .92))
        s.e = Grains(rng, 22, [(255, 148, 52), (255, 96, 30), (255, 196, 104)], (.8, 1.7), (40, 140), (190, 420), 170, 3.0, (.35, .85))
    def draw(s, d, t, N):
        powder(d, s.b.at(t), s.tones, 13, t, N, .08 + max(0, t - .22) * 1.3, .72, .7, .2, .2, 30)
        cv = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); s.f.draw(cv, t, 1 - smooth(.5, .72, t)); s.c.draw(cv, t); put(d, flat(cv))
        powder(d, [q for q in s.p.at(t) if q[1] > PY - 14], s.tones, 15, t, N, .10 + max(0, t - .16) * 1.35, .70, .7, .2, .2, 28)
        specks(d, s.g.at(t), 1); specks(d, s.e.at(t), 1)
    def step(s, d, t, N):
        powder(d, Puff(random.Random(72), 7, 36, 24, 6, 16, 8).at(t), s.tones, 18, t, N, .05 + t * 1.8, .85, warp=10)


class Snow(Soil):
    """눈: 다져진 눈판이 뭉텅 들리고 부드러운 눈가루가 넓게 퍼진다"""
    tex = ('snow', 0, .96, 2.6, .9); tones = [(108, 128, 166), (196, 210, 232), (250, 252, 255)]
    def __init__(s, rng):
        T = s.T = Tex(*s.tex); side, under = (168, 186, 216), (150, 170, 204)
        s.f = Floor(rng, [q for q in voronoi_ring(rng, 5, 74) if math.hypot(*q[0]) < 40], T, side, under, 15, (.35, .8), (3, 9), .10)
        s.c = Chips(rng, 20, T, side, under, (3, 8), 9, .95, 9, (45, 135), (140, 320), 760, 5, .16, bounce=0, ink=.08)
        s.p = Puff(rng, 17, 134, 24, 15, 36); s.b = Puff(rng, 9, 56, 96, 13, 34, 4.8)
        s.g = Grains(rng, 74, [(255, 255, 255), (224, 234, 250), (190, 206, 234)], (.8, 2.2), (50, 190), (130, 380), 420, 1.5, (.4, .9))
    def draw(s, d, t, N):
        powder(d, s.b.at(t), s.tones, 23, t, N, .02 + max(0, t - .2) * 1.4, .92, .85, 0, .22)
        cv = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); s.f.draw(cv, t, 1 - smooth(.52, .76, t)); s.c.draw(cv, t); put(d, flat(cv))
        powder(d, [q for q in s.p.at(t) if q[1] > PY - 14], s.tones, 25, t, N, .05 + max(0, t - .14) * 1.38, .88, .85, 0, .22)
        specks(d, s.g.at(t), 1)
    def step(s, d, t, N):
        powder(d, Puff(random.Random(73), 8, 42, 16, 7, 17, 9).at(t), s.tones, 28, t, N, .02 + t * 1.8, .9, .8, 0, .2, 9)
        specks(d, Grains(random.Random(6), 14, [(255, 255, 255), (210, 224, 246)], (.8, 1.7), (20, 70), (70, 170), 500).at(t), 1)


class Sand(Soil):
    """모래: 석판이 들썩이고 그 틈에서 금빛 모래가 부채꼴로 솟아 쏟아진다"""
    tex = ('sandgold', 0, .80, 3.0, .74); tones = [(104, 66, 26), (190, 142, 70), (242, 208, 138)]
    def __init__(s, rng):
        T = s.T = Tex('r1740/tiles/p5a', 0, 1.12, 3.0); side, under = (140, 118, 84), (106, 86, 58)
        s.f = Floor(rng, tiles_grid(rng, 39, 90), T, side, under, 8, (.18, 1.15), (1, 16), keep=.66)
        s.c = Chips(rng, 9, T, side, under, (4, 9), 6, .9, 5, (55, 140), (140, 300))
        s.p = Puff(rng, 13, 122, 16, 11, 27); s.b = Puff(rng, 6, 36, 74, 10, 24, 5.4)
        s.g = Grains(rng, 420, [(236, 196, 116), (206, 158, 82), (252, 226, 162), (160, 112, 52)], (.7, 1.5), (26, 170), (190, 520), 1080, 0, (.4, .95))
    def draw(s, d, t, N):
        powder(d, s.b.at(t), s.tones, 33, t, N, .10 + max(0, t - .12) * 1.75, .84, .9, .5)
        cv = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); s.f.draw(cv, t, 1 - smooth(.56, .78, t)); s.c.draw(cv, t); put(d, flat(cv))
        specks(d, s.g.at(t), 1)
        powder(d, [q for q in s.p.at(t) if q[1] > PY - 12], s.tones, 35, t, N, .14 + max(0, t - .12) * 1.5, .78, .9, .5)
    def step(s, d, t, N):
        powder(d, Puff(random.Random(74), 7, 40, 9, 6, 13, 9).at(t), s.tones, 38, t, N, .08 + t * 1.9, .85, .9, .5, .3, 8)
        specks(d, Grains(random.Random(7), 44, [(236, 196, 116), (252, 226, 162), (160, 112, 52)], (.7, 1.3), (16, 80), (60, 190)).at(t), 1)


class Wood:
    """마루: 널이 벌떡 일어났다 내려앉고, 결을 따라 갈라진 긴 나뭇조각이 튄다"""
    def __init__(s, rng):
        T = s.T = Tex('school', 0, 1.25, 4.2); side, under = (126, 82, 48), (92, 60, 38)
        R = Tex('school', 0, 1.25, 4.2); R.im = R.im.rotate(90); s.R = R      # 널 결은 긴 쪽으로
        s.f = Floor(rng, planks(rng, 19, 84, 90), R, side, under, 6, (.30, 1.25), (2, 15), keep=.74)
        s.c = Chips(rng, 20, R, side, (196, 150, 98), (7, 19), 4, .22, 6, (60, 170), (170, 390), spin=11, jag=.5)
        s.p = Puff(rng, 9, 92, 18, 8, 21); s.g = Grains(rng, 40, [(206, 162, 110), (150, 104, 64), (232, 200, 150)], (.8, 1.8))
        s.tones = [(64, 46, 34), (140, 112, 84), (200, 176, 142)]
    def draw(s, d, t, N):
        cv = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); s.f.draw(cv, t, 1 - smooth(.58, .8, t)); s.c.draw(cv, t); put(d, flat(cv))
        powder(d, [q for q in s.p.at(t) if q[1] > PY - 14], s.tones, 45, t, N, .18 + max(0, t - .1) * 1.7, .62, .9, .2)
        specks(d, s.g.at(t), 1)
    step = None


class Clay:
    """주방 타일: 붉은 여섯모 타일이 듬성듬성 뜯겨 튀고 줄눈 가루가 인다"""
    def __init__(s, rng):
        T = s.T = Tex('kitchen', 0, .92, 4.0, 1.06); side, under = (150, 86, 50), (178, 150, 122)
        s.f = Floor(rng, tiles_grid(rng, 30, 88, hexa=True), T, side, under, 6, (.25, 1.45), (2, 24), keep=.52)
        s.c = Chips(rng, 26, T, side, under, (4, 12), 5, .9, 4, (60, 180), (160, 390), spin=12, jag=.5)
        s.p = Puff(rng, 13, 108, 26, 11, 29); s.g = Grains(rng, 50, [(226, 214, 198), (176, 110, 72), (150, 140, 126)], (.8, 1.8))
        s.tones = [(98, 80, 70), (184, 166, 148), (236, 226, 210)]
    def draw(s, d, t, N):
        cv = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); s.f.draw(cv, t, 1); s.c.draw(cv, t); put(d, flat(cv))
        powder(d, [q for q in s.p.at(t) if q[1] > PY - 14], s.tones, 55, t, N, .10 + max(0, t - .1) * 1.6, .66, .9, .15)
        specks(d, s.g.at(t), 1)
    step = None


class Tile(Clay):
    """흰 타일: 병동·복도의 네모 타일이 깨져 튀고 흰 가루가 인다"""
    def __init__(s, rng):
        T = s.T = Tex('arbelia', 0, .98, 3.0, .6); side, under = (150, 154, 156), (128, 122, 114)
        s.f = Floor(rng, tiles_grid(rng, 33, 88), T, side, under, 5, (.25, 1.35), (2, 20), keep=.5)
        s.c = Chips(rng, 28, T, side, under, (4, 13), 4, .9, 4, (60, 180), (160, 390), spin=12, jag=.55)
        s.p = Puff(rng, 14, 112, 30, 12, 31); s.g = Grains(rng, 50, [(232, 234, 234), (170, 172, 172), (120, 120, 120)], (.8, 1.8))
        s.tones = [(92, 96, 100), (172, 176, 178), (234, 236, 236)]


class Metal:
    """쇠바닥: 철판이 볼트째 들썩이고 불꽃이 바닥을 긁으며 튄다(불꽃은 Dots 시트)"""
    def __init__(s, rng):
        T = s.T = Tex('corevault', 0, 1.15, 5.2, .8); side, under = (92, 104, 120), (58, 64, 74)
        s.f = Floor(rng, tiles_grid(rng, 46, 96, 1.6), T, side, under, 5, (.12, .85), (1, 14), keep=.62)
        s.c = Chips(rng, 9, T, side, under, (4, 9), 3, .6, 4, (70, 170), (150, 330), spin=12, jag=.4)
        s.s = Image.open(ROOT / 'r96/runtime-text/assets/r1177/mob-forge-dots-12.webp').convert('RGBA')
        s.p = Puff(rng, 7, 84, 22, 8, 21); s.tones = [(40, 42, 50), (104, 108, 120), (168, 172, 184)]
    def draw(s, d, t, N):
        cv = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); s.f.draw(cv, t, 1 - smooth(.56, .78, t)); s.c.draw(cv, t); put(d, flat(cv))
        powder(d, [q for q in s.p.at(t) if q[1] > PY - 14], s.tones, 65, t, N, .22 + max(0, t - .1) * 1.6, .5, .9, 0)
        i = int(t * 15)
        if i < 12:
            f = s.s.crop(((i % 4) * 242, (i // 4) * 131, (i % 4) * 242 + 242, (i // 4) * 131 + 131)); w = 350; f = f.resize((w, int(131 * w / 242)), Image.LANCZOS)
            L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); L.paste(f, (PX - w // 2, PY - int(f.height * .74))); put(d, np.asarray(L.convert('RGBa'), np.float32) / 255)
    step = None


class Mud:
    """진창: 질척한 진흙이 왕관처럼 솟아 찢어지며 방울로 떨어진다. 마른 가루는 없다"""
    tones = [(24, 20, 17), (58, 48, 38), (104, 91, 74)]
    def __init__(s, rng):
        n = 12
        s.st = [dict(a=math.tau * (i + (rng.random() - .5) * .7) / n, v=min(520, (215 + 150 * rng.random()) * UP), s=54 + 52 * rng.random(), r=9 + 6 * rng.random(), t0=rng.random() * .04) for i in range(n)]
        s.dr = [dict(a=rng.random() * math.tau, v=min(530, (210 + 170 * rng.random()) * UP), s=50 + 92 * rng.random(), r=1.6 + 3.0 * rng.random() ** 2, t0=.02 + rng.random() * .08) for _ in range(46)]
        s.T = Tex('swampmud', 0, 1.2, 1.); s.tone = (62, 52, 41)
    def strands(s, t, st, k=1.):
        o = []
        for q in st:
            u = t - q['t0']
            for j in range(8):                                       # 뿌리에서 끝까지 이어진 줄기
                w = u - j * .016
                if w <= 0: continue
                z = max(0, q['v'] * w - 450 * w * w); f = q['s'] * (1 - math.exp(-5 * w)) * 1.15; x, y = math.cos(q['a']) * (8 + f), math.sin(q['a']) * (8 + f)
                sx, sy = proj((x * k, y * k, z * k)); o.append((sx + PX, sy + PY, q['r'] * (1.25 - j * .03) * k * ZM, 1.))
        return o
    def drops(s, t, dr, k=1.):
        o = []
        for q in dr:
            u = t - q['t0']; z = q['v'] * u - 450 * u * u
            if u <= 0 or z < 0: continue
            f = q['s'] * u * 1.5; sx, sy = proj((math.cos(q['a']) * f * k, math.sin(q['a']) * f * k, z * k)); o.append((sx + PX, sy + PY, q['r'] * k * ZM))
        return o
    def pool(s, t, R, r, n=16):
        e = 1 - math.exp(-7 * t); o = []
        for i in range(n):
            an = math.tau * i / n; q = R * e * (.45 + .55 * ((i * 7) % n) / n); x, y = proj((math.cos(an) * q, math.sin(an) * q, 0)); o.append((x + PX, y + PY, r * (.6 + .4 * ((i * 5) % n) / n) * ZM, .9))
        return o
    def draw(s, d, t, N):
        powder(d, s.pool(t, 86, 21), s.tones, 71, t * .3, N, .22 + max(0, t - .24) * 1.5, .92, .8, .1, .5, 15, None, .12, .95, .22)
        powder(d, s.strands(t, s.st), s.tones, 73, t, N, .04 + max(0, t - .18) * 1.55, 1., .85, .1, .5, 13, None, .12, .85, .34)
        goo(d, s.drops(t, s.dr), s.T, s.tone, 3, N, 1 - smooth(.62, .8, t), .7, 1.2)
    def step(s, d, t, N):
        rng = random.Random(9); st = [dict(a=math.tau * i / 6 + rng.random() * .4, v=96 + 60 * rng.random(), s=20 + 16 * rng.random(), r=4.4 + 2 * rng.random(), t0=0) for i in range(6)]
        dr = [dict(a=rng.random() * 6.3, v=100 + 90 * rng.random(), s=30 + 40 * rng.random(), r=1.2 + 1.2 * rng.random(), t0=.01) for _ in range(12)]
        powder(d, s.pool(t * 1.4, 32, 8, 10) + s.strands(t, st), s.tones, 75, t, N, .06 + t * 1.7, 1., .7, .1, .5, 7, None, .14, .8, .3)
        goo(d, s.drops(t, dr), s.T, s.tone, 5, N, 1 - smooth(.3, .42, t), .7, 1.)


MATS = {'soil': (Soil, 11), 'ash': (Ash, 12), 'snow': (Snow, 13), 'sand': (Sand, 14), 'wood': (Wood, 15), 'clay': (Clay, 16), 'tile': (Tile, 19), 'metal': (Metal, 24), 'mud': (Mud, 18)}


GAIN = {'soil': 1.32, 'ash': 1.4, 'snow': 1.06, 'sand': 1.14, 'wood': 1.26, 'clay': 1.22, 'tile': 1.12, 'metal': 1.34, 'mud': 1.12}   # 어두운 방에서도 바닥보다 한 단 밝게


def lift(d, g):
    """밝은 쪽은 눌러 가며 밝힌다(하얗게 타지 않게)"""
    a = d[..., 3:]; c = np.where(a > 1e-4, d[..., :3] / np.maximum(a, 1e-4), 0); c = c * g
    d[..., :3] = np.where(c > .72, .72 + .28 * (1 - np.exp(-(c - .72) / .28)), c) * a


def build(name, N, only=None):
    global UP, RISE
    cls, seed = MATS[name]; UP, RISE = 1.32, 1.7; m = cls(random.Random(seed)); UP = RISE = 1.; rows = 2 + (1 if m.step else 0)
    sheet = Image.new('RGBA', (W * COLS, H * rows), (0, 0, 0, 0))
    def cell(i, d):
        a = d[..., 3:]; rgb = np.where(a > 1e-4, d[..., :3] / np.maximum(a, 1e-4), 0)
        im = Image.fromarray((np.clip(np.concatenate([rgb, np.where(a < .012, 0, a)], 2), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
        sheet.paste(im, ((i % COLS) * W, (i // COLS) * H))
    for i in (only or range(FR)):
        d = np.zeros((H, W, 4), np.float32); t = .028 + i * .066; m.draw(d, t, N); lift(d, GAIN[name]); cell(i, d)
    if m.step:
        for i in range(STEP):
            d = np.zeros((H, W, 4), np.float32); m.step(d, .03 + i * .066, N); lift(d, GAIN[name] * 1.12); cell(FR + i, d)
    return sheet


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('names', nargs='*'); ap.add_argument('--sheet'); ap.add_argument('--dry', action='store_true'); a = ap.parse_args()
    N = (noise_tex(1), noise_tex(2, billow=True)); names = a.names or list(MATS); view = []
    for n in names:
        s = build(n, N); view.append(s)
        if not a.dry:
            OUT.mkdir(parents=True, exist_ok=True); s.save(OUT / f'ground-{n}.webp', quality=88, method=6, alpha_quality=92); print(n, s.size, (OUT / f'ground-{n}.webp').stat().st_size)
    if a.sheet:
        S = Image.new('RGB', (W * COLS, sum(v.height for v in view)), (70, 66, 70)); y = 0
        for v in view: S.paste(v, (0, y), v); y += v.height
        S.save(a.sheet, quality=88)


if __name__ == '__main__':
    main()
