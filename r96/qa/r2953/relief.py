#!/usr/bin/env python3
"""R2953 얼굴·가면·자물쇠·머리뼈: 높이 그림을 만들어 빛을 비춘다. 맵 조형물(R1740)처럼 테두리 없이 덩어리와 그늘로 읽히게.
스크립트로 만든 임시 그림이다(프레임 그림이 오면 바꾼다). numpy 가 있는 곳에서만 돌리고 CI 에서는 돌리지 않는다."""
import numpy as np
from PIL import Image
S = 640
Y, X = np.mgrid[0:S, 0:S] / (S / 2) - 1.0
c = lambda *v: np.array(v, float) / 255
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
g = lambda cx, cy, sx, sy, k=1., r=0.: k * np.exp(-(((X - cx) * np.cos(r) + (Y - cy) * np.sin(r)) / sx) ** 2 - ((-(X - cx) * np.sin(r) + (Y - cy) * np.cos(r)) / sy) ** 2)


def blur(a, s):
    r = int(s * 3 + 1); k = np.exp(-(np.arange(-r, r + 1) / s) ** 2 / 2); k /= k.sum()
    for ax in (0, 1): p = np.pad(np.moveaxis(a.astype(float), ax, 0), ((r, r), (0, 0)), 'edge'); q = sum(v * p[i:i + a.shape[ax]] for i, v in enumerate(k)); a = np.moveaxis(q, 0, ax)
    return a


def noise(seed, f, oct=4):
    r = np.random.default_rng(seed); o = np.zeros((S, S)); a = 1.; t = 0
    for i in range(oct):
        n = int(f * 2 ** i) + 3; q = np.asarray(Image.fromarray(r.random((n, n)).astype(np.float32), 'F').resize((S, S), Image.BICUBIC)); o += q * a; t += a; a *= .5
    return o / t


def bez(P, n=60):
    t = np.linspace(0, 1, n)[:, None]; P = [np.array(p, float) for p in P]
    while len(P) > 1: P = [a + (b - a) * t for a, b in zip(P, P[1:])]
    return P[0]


def tube(P, w0, w1):
    """굽은 가닥: (가운데까지의 거리 0..1, 길이 0..1)"""
    q = bez(P); d = np.full((S, S), 9.); s = np.zeros((S, S)); n = len(q) - 1
    lo, hi = q.min(0) - max(w0, w1) - .03, q.max(0) + max(w0, w1) + .03; box = np.s_[max(0, int((lo[1] + 1) * S / 2)):max(0, int((hi[1] + 1) * S / 2) + 1), max(0, int((lo[0] + 1) * S / 2)):max(0, int((hi[0] + 1) * S / 2) + 1)]; x, y = X[box], Y[box]; D, T = d[box], s[box]
    for i in range(n):
        a, b = q[i], q[i + 1]; v = b - a; k = np.clip(((x - a[0]) * v[0] + (y - a[1]) * v[1]) / (v @ v + 1e-9), 0, 1); u = (i + k) / n; e = np.hypot(x - a[0] - v[0] * k, y - a[1] - v[1] * k) / (w0 + (w1 - w0) * u); m = e < D; D[m] = e[m]; T[m] = u[m]
    return d, s


class Clay:
    def __init__(s): s.h = np.full((S, S), -1.); s.col = np.zeros((S, S, 3)); s.glow = np.zeros((S, S, 3)); s.a = np.zeros((S, S))
    def add(s, h, m, col):
        """m = 0..1 가림. 높은 쪽이 앞"""
        f = np.clip(m, 0, 1) * (h >= s.h); s.h = np.where(f > .5, h, s.h); s.col = s.col * (1 - f[..., None]) + col * f[..., None]; s.a = np.maximum(s.a, np.clip(m, 0, 1))
    def paint(s, m, col, k=1.): m = np.clip(m * k, 0, 1)[..., None]; s.col = s.col * (1 - m) + np.asarray(col) * m
    def light(s, m, col): s.glow += np.clip(m, 0, 1)[..., None] * np.asarray(col)
    def image(s, gloss=.25, key=(1., .97, .9), fill=(.34, .38, .5), size=256, pad=8, base=False):
        h = np.where(s.a > .5, s.h, np.nan); f = np.where(np.isnan(h), 0, h); w = (~np.isnan(h)).astype(float); f = np.where(w > 0, f, blur(f, 4) / np.maximum(blur(w, 4), 1e-3)); f = blur(f, 1.)
        gy, gx = np.gradient(f * S / 2); n = np.dstack([-gx, -gy, np.ones_like(gx) * .9]); n /= np.linalg.norm(n, axis=2, keepdims=True)
        L = np.array([-.52, -.62, .59]); R = np.array([.75, .1, .35]); R /= np.linalg.norm(R); hv = L + (0, 0, 1); hv = hv / np.linalg.norm(hv)
        d = np.clip(n @ L, 0, 1); r = np.clip(n @ R, 0, 1); ao = np.clip(1 + (f - blur(f, 14)) * 3.2, .35, 1.12) * np.clip(1 + (f - blur(f, 5)) * 5, .5, 1.1); spec = np.clip(n @ hv, 0, 1) ** 26 * gloss
        lit = d[..., None] * np.array(key) * .92 + r[..., None] * np.array(fill) * .5 + np.array(fill) * .42; out = s.col * lit * ao[..., None] + spec[..., None] * np.array(key) + s.glow
        rim = np.clip(blur(s.a, 4) * 2 - 1, 0, 1); out *= (.42 + .58 * rim)[..., None]
        im = np.dstack([np.clip(out, 0, 1) ** .82, np.clip(blur(s.a, .7), 0, 1)]); im = Image.fromarray((im * 255 + .5).astype(np.uint8), 'RGBA'); b = im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox(); im = im.crop(b); k = (size - pad * 2) / max(im.size); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        o = Image.new('RGBA', (size, size)); o.paste(im, ((size - im.width) // 2, size - pad - im.height if base else (size - im.height) // 2)); return o


def head(w=.62, top=.86, chin=.9, cy=0.):
    """얼굴 덩어리: 이마는 둥글고 턱은 좁다"""
    y = Y - cy; k = np.where(y < 0, y / top, y / chin); W = w * (1 - .3 * np.clip(y / chin, 0, 1) ** 1.8 - .05 * sm(.35, .75, y)); r = np.sqrt((np.abs(X) / W) ** 2.15 + np.abs(k) ** 2.3); return .62 * np.sqrt(np.clip(1 - r ** 2, 0, 1)), sm(1.004, .99, r), r


def features(h, brow=0., eye=.0, up=0.):
    h = h + g(0, .1, .06, .24, .15) + g(0, .25, .085, .07, .1) + g(-.075, .28, .045, .045, .05) + g(.075, .28, .045, .045, .05) - g(0, .35, .1, .03, .05)      # 콧대·코끝·콧방울
    for s in (-1, 1): h = h - g(s * .235, -.02, .15, .1, .17) + g(s * .25, -.17 - brow * .02, .19, .045, .07, s * brow) + g(s * .34, .2, .15, .13, .06) - g(s * .3, .46, .12, .16, .05)
    return h


def drowned(warm=False):
    """물밑에서 떠오르는 얼굴: 감은 눈, 물에 풀린 머리카락. warm = 잠깐 돌아온 사람"""
    o = Clay(); skin, hair, lip = (c(236, 190, 156), c(66, 44, 34), c(196, 112, 98)) if warm else (c(158, 190, 180), c(34, 50, 44), c(104, 132, 134)); R = np.random.default_rng(7)
    def lock(P, w, z, k): d, s = tube(P, w, w * .25); o.add(z + .06 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), sm(1., .8, d), hair * k)
    for i in range(30): t = i / 29 * 2 - 1; lock([(t * .5, -.62), (t * .8, -.2), (t * .78 + R.normal(0, .08), .4), (t * .9 + R.normal(0, .14), .72 + R.uniform(0, .26))], R.uniform(.04, .075), -.5 + R.uniform(0, .1), R.uniform(.7, 1.25))
    for i in range(20): s = -1 if i % 2 else 1; t = i // 2 / 9; lock([(s * (.3 + .2 * t), -.6), (s * (.5 + .1 * t), -.2), (s * (.46 + .16 * t), .4), (s * (.5 + .16 * t + R.normal(0, .04)), .62 + .3 * R.random())], .06, -.3 + .04 * t, R.uniform(.6, 1.05))
    h, m, r = head(.56, .74, .74, -.04); h = features(h) + g(-.235, .0, .1, .055, .085) + g(.235, .0, .1, .055, .085) + g(0, .455, .13, .03, .045) + g(0, .53, .1, .035, .06) + g(0, .7, .14, .08, .04)
    o.add(h, m, skin * (1 + (noise(3, 5)[..., None] - .5) * .22)); mouth = np.abs(Y - .49 - .012 * np.cos(X * 26)); o.paint(sm(.022, .004, mouth) * sm(.17, .12, np.abs(X)), lip * .35); o.paint(g(0, .5, .13, .055), lip, .8); o.paint(g(-.3, .24, .14, .1) + g(.3, .24, .14, .1), lip, .32 if warm else .12)
    for s in (-1, 1):
        e = Y - .035 + .28 * (X - s * .235) ** 2 * 3 - .0; o.paint(sm(.022, .006, np.abs(e - .0)) * sm(.125, .1, np.abs(X - s * .235)), hair * .4); o.paint(sm(.03, .008, np.abs(Y + .165 + .5 * (np.abs(X) - .24) ** 2)) * sm(.15, .1, np.abs(np.abs(X) - .24)), hair * .8, .8)
    for i in range(26):
        s = -1 if i % 2 else 1; t = i // 2 / 12; lock([(s * .02, -.74), (s * (.26 + .14 * t), -.8 + t * .1), (s * (.42 + .2 * t), -.5), (s * (.5 + .08 * t + R.normal(0, .03)), -.1), (s * (.52 + .2 * t), .3 + .5 * R.random())], R.uniform(.045, .07), .42 - .34 * t, R.uniform(.75, 1.35))
    return o.image(.18 if warm else .5, fill=(.36, .3, .34) if warm else (.3, .44, .46))


def visage(k):
    """갈라진 가면의 얼굴들: 0 오만 · 1 두려움 · 2 울음 · 3 비웃음. 도자기 같은 흰 가면, 뚫린 눈"""
    o = Clay(); por = c(226, 220, 216); black = c(9, 7, 11); h, m, r = head(.66, .88, .96); h = features(h, [-.3, .42, .5, -.15][k]); ax, s = np.abs(X), np.sign(X); hole = np.zeros((S, S)); n = noise(20 + k, 4)
    if k == 0: e = sm(1, .86, np.hypot((ax - .245) / .15, (Y + .0) / .075)) * sm(-.045, -.02, Y - .06 * (ax - .24)); mo = sm(.02, .008, np.abs(Y - .52 + .1 * X - .3 * X ** 2)) * sm(.2, .16, ax); h = h + g(0, .47, .15, .035, .04) + g(0, .57, .12, .04, .06)
    if k == 1: e = sm(1, .9, np.hypot((ax - .24) / .135, (Y + .01) / .155)); mo = sm(1, .9, np.hypot(X / .135, (Y - .58) / .2)); h = h + .06 * sm(.05, .0, np.abs(np.hypot(X / .17, (Y - .58) / .24) - 1) * .2)
    if k == 2: e = sm(.034, .014, np.abs(Y - .03 - .9 * (ax - .24) ** 2 * -1 - .02)) * sm(.15, .11, np.abs(ax - .24)); mo = sm(.055, .02, np.abs(Y - .55 - 2.2 * X ** 2)) * sm(.2, .15, ax); h = h + g(-.24, -.01, .11, .06, .07) + g(.24, -.01, .11, .06, .07) + g(0, .68, .1, .04, .05)
    if k == 3: e = sm(.05, .02, np.abs(Y + .0 - 2.6 * (ax - .24) ** 2)) * sm(.15, .12, np.abs(ax - .24)); y0 = Y - .42 + 1.25 * -X ** 2 * -1 * -1; mo = sm(-.02, .0, Y - .44 + .55 * X ** 2 * 1.6) * sm(.0, -.02, Y - .7 + 2.1 * X ** 2) * sm(.36, .34, ax); h = h + g(-.33, .3, .1, .1, .09) + g(.33, .3, .1, .1, .09)
    hole = np.clip(e + mo, 0, 1); h = h - blur(hole, 2) * .28; o.add(h, m, por * (1 + (n[..., None] - .5) * .16)); o.paint(blur(hole, 9), c(150, 120, 126), .55); o.paint(hole, black)
    if k == 3:   # 이빨
        tx = np.abs((X * 11.5) % 1 - .5); t = mo * sm(.46, .4, tx) * (np.abs(Y - .555 + .5 * X ** 2) > .012) * sm(.0, .03, Y - .455 + .88 * X ** 2) * sm(.0, -.03, Y - .69 + 2.1 * X ** 2); o.paint(t, c(212, 200, 176))
    if k == 2:   # 검은 눈물
        for q in (-1, 1): d, u = tube([(q * .24, .06), (q * .27, .3), (q * .25, .6), (q * .22, .82)], .022, .034); o.paint(sm(1, .6, d), black, .9)
    if k == 1:   # 놀란 눈 속의 작은 빛
        for q in (-1, 1): o.light(g(q * .24, .0, .028, .028), c(255, 120, 80))
    for P, w in (([(.12, -.95), (.2, -.62), (.06, -.44), (.17, -.2)], .017), ([(.16, -.6), (.34, -.5), (.44, -.3)], .011), ([(.5, .1), (.34, .22), (.4, .36)], .01)): d, u = tube([(x * (1 if k % 2 else -1), y) for x, y in P], w, .002); o.paint(sm(1, .55, d), black); o.paint(sm(2.4, 1, d) * (d > 1), c(120, 104, 108), .5)
    return o.image(.42)


def lock():
    """소환진 한가운데의 자물쇠: 녹슨 무쇠, 열쇠 구멍에서 불빛이 샌다"""
    o = Clay(); iron = c(104, 100, 106); rust = c(122, 66, 38); n = noise(5, 7, 5)[..., None]
    ang = np.hypot(X, np.minimum(Y + .32, 0)); d = np.abs(ang - .4) / .115; m = (Y < .1) & (d < 1); o.add(-.18 + .12 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), m * 1., iron * (.75 + n * .5))
    qx, qy = np.abs(X) - .5, np.abs(Y - .42) - .36; sd = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - .12; o.add(.12 + .16 * np.sqrt(np.clip(1 - np.clip(1 + sd / .16, 0, 1) ** 2, 0, 1)) + (n[..., 0] - .5) * .02, sm(.004, -.004, sd), iron * (.8 + n * .45))
    band = sm(.02, .0, np.abs(np.abs(Y - .42) - .33) - .06) * (sd < -.004); o.h += band * .035; o.paint(band, iron * 1.18, .6)
    for x in (-.45, .45):
        for y in (.09, .75): r = np.hypot(X - x, Y - y) / .055; o.h += np.where(r < 1, .06 * np.sqrt(np.clip(1 - r ** 2, 0, 1)), 0)
    o.paint(sm(.52, .68, noise(9, 6, 5)) * (o.a > .5), rust, .75); key = np.maximum(sm(1, .9, np.hypot(X, Y - .34) / .115), sm(.0, -.015, np.abs(X) - .05 - (Y - .4) * .13) * sm(.38, .4, Y) * sm(.66, .64, Y)); pl = np.hypot(X / .23, (Y - .44) / .32); o.h += .03 * (pl < 1); o.paint(sm(1, .96, pl), iron * .7, .8)
    o.paint(key, c(10, 6, 6)); o.light(blur(key, 1.5), c(255, 168, 84)); o.light(blur(key, 16) * 1.5, c(190, 62, 18)); return o.image(.35)


def skull():
    """종처럼 매달린 머리뼈"""
    o = Clay(); bone = c(206, 194, 170); h, m, r = head(.66, .72, .5, -.2); o.add(h + g(-.45, .05, .14, .1, .1) + g(.45, .05, .14, .1, .1), m, bone); jaw = sm(1, .97, (np.abs(X / .36) ** 3 + np.abs((Y - .5) / .34) ** 3) ** (1 / 3)); o.add(.36 * np.sqrt(np.clip(1 - (X / .4) ** 2 - ((Y - .5) / .6) ** 2, 0, 1)), jaw, bone * .95)
    ax = np.abs(X); e = sm(1, .88, np.hypot((ax - .28) / .185, (Y + .06 - .15 * (ax - .28)) / .165)); nose = sm(1, .85, np.hypot(X / (.04 + .32 * np.clip(Y - .1, 0, .3)), (Y - .22) / .11)); o.h -= blur(e + nose, 5) * .26 + g(-.5, .3, .1, .16, .1) + g(.5, .3, .1, .16, .1); o.paint(np.clip(e + nose, 0, 1), c(16, 11, 14)); t = sm(.5, .42, np.abs((X * 8) % 1 - .5)) * 0 + sm(.42, .5, np.abs((X * 8) % 1 - .5)); o.paint(t * (np.abs(Y - .56) < .15) * (ax < .3), c(60, 44, 40)); o.paint(sm(.018, .006, np.abs(Y - .57 - .1 * X ** 2)) * (ax < .31), c(24, 16, 18))
    o.col *= (.78 + noise(8, 6, 5)[..., None] * .42); d, u = tube([(.2, -.9), (.1, -.6), (.24, -.45), (.12, -.25)], .014, .003); o.paint(sm(1, .5, d), c(50, 36, 36)); return o.image(.16)


def vial():
    """손바닥보다 작은 약병. 성수라고 믿은 금빛이 담겨 있다(글씨 없음)"""
    o = Clay(); box = lambda x0, y0, y1, r: (lambda qx, qy: np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r)(np.abs(X) - x0 + r, np.abs(Y - (y0 + y1) / 2) - (y1 - y0) / 2 + r); cyl = lambda w: w * np.sqrt(np.clip(1 - (X / w) ** 2, 0, 1))
    b = box(.42, -.32, .92, .16); nk = box(.2, -.62, -.2, .04); cap = box(.27, -.94, -.58, .05); glass = c(176, 200, 200); o.add(cyl(.42) * .6, sm(.004, -.004, b), glass); o.add(cyl(.2) * .6, sm(.004, -.004, nk), glass); o.add(cyl(.27) * .7, sm(.004, -.004, cap), c(150, 154, 162)); o.paint(sm(.4, .5, np.abs((np.arcsin(np.clip(X / .28, -1, 1)) * 5) % 1 - .5)) * (cap < 0) * (Y < -.68), c(84, 88, 98), .7)
    inn = sm(.0, -.012, b + .05); lq = inn * sm(.0, .012, Y - .06 - .02 * np.cos(X * 7)); o.paint(inn, c(60, 72, 74), .55); o.paint(lq, c(226, 150, 40)); o.light(blur(lq, 10) * lq * np.clip(1.1 - np.hypot(X, Y - .5) * 1.1, 0, 1), c(255, 176, 66)); o.light(sm(.02, .0, np.abs(Y - .065 - .02 * np.cos(X * 7))) * inn, c(130, 100, 40)); o.light(sm(.022, .008, np.abs(X + .27)) * sm(.5, .4, np.abs(Y - .32)), c(150, 160, 160)); return o.image(.8)


def bone():
    o = Clay(); col = c(206, 194, 170) * (.8 + noise(4, 6)[..., None] * .4); d, s = tube([(-.6, .28), (-.2, .12), (.2, -.12), (.6, -.28)], .15, .15); d = d / (.72 + .42 * np.abs(s - .5) * 2); o.add(.15 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), sm(1, .94, d), col)
    for x, y in ((-.68, .16), (-.6, .42), (.6, -.42), (.68, -.16)): r = np.hypot(X - x, Y - y) / .2; o.add(.2 * np.sqrt(np.clip(1 - r ** 2, 0, 1)), sm(1, .94, r), col)
    return o.image(.14)


def drop():
    """튀어 오른 물방울: 앞이 둥글고 꼬리가 가늘다"""
    o = Clay(); t = np.clip((X + .85) / 1.7, 0, 1); w = .34 * np.sqrt(np.clip(t * (2 - t), 0, 1)) * np.sqrt(np.clip(1 - np.clip((X - .4) / .42, 0, 1) ** 2, 0, 1)); d = np.abs(Y) / np.maximum(w, 1e-3); o.add(w * np.sqrt(np.clip(1 - d ** 2, 0, 1)), sm(1, .9, d) * (np.abs(X) < .82), c(58, 118, 108)); o.light(g(.3, .12, .2, .07, .5), c(150, 220, 200)); return o.image(1.1)


if __name__ == '__main__':
    import sys
    L = [drowned(), drowned(True), *[visage(k) for k in range(4)], lock(), skull(), bone(), drop(), vial()]; W = Image.new('RGB', (256 * 6, 512), (90, 74, 96)); [W.paste(im, (i % 6 * 256, i // 6 * 256), im) for i, im in enumerate(L)]; W.save(sys.argv[1], quality=90)
