#!/usr/bin/env python3
"""R2957 2부 뒤쪽 다섯 보스(맘몬의 금고·눈보라 속의 소년·불을 지른 남자·하늘에 서려는 자·생체 부트로더) 장면의 그림 시트. 짜임은 R2951·R2953·R2956 과 같다(띠 넷 + 256px 칸 열둘).
조형물은 그 방에 이미 선 것(assets/r1740/atlas)에서 떼고, 여우 얼굴·동전·불의 짐승·검은 태양·동료의 환영만 새로 빚는다. 스크립트로 만든 임시 그림이다.
쓰는 법: python3 r96/qa/r2957/stage-sheets.py [지역…]  (numpy 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2956', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2956'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, N, CELL, lerp, strip, done, wave, beam, wisp, fit, poly, crop, draw4, feather, shard, spark, whole, ash = (getattr(R.B, k) for k in 'W H N CELL lerp strip done wave beam wisp fit poly crop draw4 feather shard spark whole ash'.split())
M, P, OUT = R.M, R.P, os.path.join(R.B.A, 'r2957'); c, g, sm, X, Y, S, tube, Clay, noise, blur, bands, seal, thread = R.c, R.g, R.sm, R.X, R.Y, R.S, R.tube, R.Clay, R.noise, R.blur, R.bands, R.seal, R.thread
dome = lambda d: np.sqrt(np.clip(1 - d ** 2, 0, 1))


# ── 띠 ──
def bills():
    """칼날처럼 날을 세운 지폐가 잇달아 겹친 띠"""
    im = strip(); r = random.Random(3); n = 15; w, h = 300, 176
    for i in range(-1, n + 1):
        t = Image.new('RGBA', (w + 60, h + 60)); d = ImageDraw.Draw(t); b = lerp((150, 166, 138), (222, 228, 204), r.random())
        d.rectangle((22, 22, w + 38, h + 38), fill=(14, 20, 16, 255)); d.rectangle((32, 32, w + 28, h + 28), fill=b + (255,)); d.rectangle((50, 50, w + 10, h + 10), outline=(70, 96, 72, 255), width=9); d.ellipse((w / 2 - 22, 58, w / 2 + 82, h + 2), fill=lerp(b, (70, 96, 72), .45) + (255,)); d.polygon([(w / 2 + 4, 84), (w / 2 + 30, 128), (w / 2 + 56, 84), (w / 2 + 44, 158), (w / 2 + 16, 158)], fill=(44, 62, 48, 255)); d.line((32, 34, w + 28, 34), fill=(252, 255, 240, 255), width=9)
        t = t.rotate(r.uniform(-13, 13) + (9 if i % 2 else -9), Image.BICUBIC, expand=True); im.alpha_composite(t, (max(0, int((i + .5) * W * 2 / n - t.width / 2)), max(0, int(H * N / 2 - t.height / 2 + r.uniform(-12, 12))))) if (i + .5) * W * 2 / n - t.width / 2 > 0 else None
    return done(im)


def gale():
    """눈보라 한 줄기: 여러 겹의 흰 바람과 눈송이"""
    r = random.Random(12); im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2
    for i in range(12): k, p, a, t = r.randint(1, 4), r.random() * 6.3, r.uniform(.1, .85), i / 11; pts = [(x, mid + wave(x, k, p) * a * H * N * .34) for x in range(0, W * 2 + 1, 16)]; d.line(pts, fill=lerp((124, 146, 176), (244, 250, 255), t) + (int(60 + 130 * t),), width=int(46 - 38 * t), joint='curve')
    im = im.filter(ImageFilter.GaussianBlur(5)); d = ImageDraw.Draw(im)
    for _ in range(130): x, y, q = r.randrange(W * 2), mid + r.gauss(0, H * N * .2), r.uniform(4, 11); d.ellipse((x - q * 1.7, y - q, x + q * 1.7, y + q), fill=(250, 253, 255, 235))
    return done(im)


def hide():
    """불의 용의 몸: 어긋나게 겹친 숯빛 비늘, 등에는 불꽃 가시, 배는 달아오른 마디"""
    im = strip(); d = ImageDraw.Draw(im); w2, h2 = W * 2, H * N; r = random.Random(9); top, bot = h2 * .27, h2 * .97; n = 26; st = w2 / n; L = 5
    for i in range(26):
        x, h = (i + .5) * w2 / 26, h2 * (.25 if i % 2 else .17); [d.polygon([(x - 34 * k, top + 26), (x + 30 + 8 * k, top + 8 - h * k), (x + 40 * k, top + 26)], fill=cc + (255,)) for k, cc in ((1, (196, 52, 10)), (.72, (255, 138, 34)), (.4, (255, 226, 132)))]
    d.rectangle((0, top, w2, bot), fill=(214, 70, 14, 255))
    for i in range(52): x = i * w2 / 52; d.rounded_rectangle((x + 3, h2 * .8, x + w2 / 52 - 3, bot), 12, fill=lerp((255, 150, 48), (255, 214, 120), r.random()) + (255,)); d.line((x + 6, bot - 5, x + w2 / 52 - 6, bot - 5), fill=(170, 48, 10, 255), width=10)
    for j in reversed(range(L)):
        y = top + 4 + (h2 * .83 - top) * (j + .5) / L; q = (h2 * .83 - top) / L
        for i in range(-1, n + 1):
            x = (i + (j % 2) * .5) * st; t = r.random(); col = lerp((26, 16, 16), (96, 58, 46), (1 - j / L) * (.45 + .55 * t)); P = [(x + 3, y), (x + st * .3, y - q * .62), (x + st * .72, y - q * .62), (x + st * 1.05, y), (x + st * .6, y + q * .66), (x + st * .34, y + q * .6)]
            d.polygon(P, fill=col + (255,)); d.line(P[:4], fill=lerp(col, (236, 156, 104), .55 * (1 - j / L) + .1) + (255,), width=8, joint='curve'); d.line(P[3:] + P[:1], fill=(238, 98, 22, 255) if t > .42 else (120, 34, 12, 255), width=5)
    return done(im)


def signal():
    """검은 신호선: 윤이 나는 굵은 선에 붉은 맥이 띄엄띄엄 흐른다"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; p = lambda a: [(x, mid + wave(x, 3, .4) * 16 + a) for x in range(0, W * 2 + 1, 12)]
    for a, w, col in ((0, 150, (6, 5, 8)), (0, 122, (30, 28, 36)), (-24, 30, (92, 90, 106)), (-32, 9, (206, 208, 224)), (34, 16, (62, 18, 24))): d.line(p(a), fill=col + (255,), width=w, joint='curve')
    for x in range(0, W * 2, 128): d.line((x, mid - 62, x + 16, mid + 62), fill=(8, 7, 10, 255), width=13)
    for x0 in (180, 860, 1420):
        for w, col in ((92, (150, 14, 30)), (56, (255, 56, 60)), (24, (255, 214, 196))): d.line([q for q in p(6) if x0 + w * .4 < q[0] < x0 + 250 - w * .4], fill=col + (255,), width=w, joint='curve')
    return done(im)


def limb():
    """거미 같은 기계 다리: 마디마다 관절, 얼어붙은 쇠빛"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; n = 6
    for i in range(n):
        x0, x1 = i * W * 2 / n, (i + 1) * W * 2 / n; d.polygon([(x0 - 8, mid - 60), (x1 - 40, mid - 92), (x1 - 40, mid + 92), (x0 - 8, mid + 60)], fill=(8, 11, 16, 255)); d.polygon([(x0, mid - 44), (x1 - 52, mid - 74), (x1 - 52, mid + 74), (x0, mid + 44)], fill=(62, 74, 88, 255)); d.polygon([(x0, mid - 44), (x1 - 52, mid - 74), (x1 - 52, mid - 30), (x0, mid - 14)], fill=(138, 156, 174, 255)); d.line((x0 + 6, mid - 38, x1 - 58, mid - 66), fill=(236, 246, 252, 255), width=10); d.line((x0 + 40, mid + 26, x1 - 90, mid + 34), fill=(16, 20, 28, 255), width=20)
        d.ellipse((x1 - 92, mid - 112, x1 + 34, mid + 112), fill=(8, 11, 16, 255)); d.ellipse((x1 - 76, mid - 94, x1 + 18, mid + 94), fill=(88, 100, 116, 255)); d.ellipse((x1 - 56, mid - 54, x1 - 2, mid + 54), fill=(120, 236, 236, 255)); d.ellipse((x1 - 44, mid - 34, x1 - 14, mid + 20), fill=(238, 255, 255, 255))
    return done(im)


def memory():
    """되돌려 보내는 기억: 가는 신경 위로 여섯 빛이 차례로 흐른다(무기력·질투·집착·공허·굶주림·분노)"""
    im = strip(); mid = H * N / 2; d = ImageDraw.Draw(im); d.line((0, mid, W * 2, mid), fill=(34, 40, 52, 255), width=44); d.line((0, mid - 6, W * 2, mid - 6), fill=(150, 170, 190, 255), width=14); gl = Image.new('RGBA', im.size)
    for i, col in enumerate(((186, 150, 92), (84, 196, 136), (226, 74, 122), (150, 122, 226), (214, 196, 74), (246, 92, 42))): x = (i + .5) * W * 2 / 6; e = ImageDraw.Draw(gl); e.ellipse((x - 128, mid - 92, x + 128, mid + 92), fill=col + (235,))
    im = Image.alpha_composite(im, gl.filter(ImageFilter.GaussianBlur(16))); d = ImageDraw.Draw(im)
    for i in range(6): x = (i + .5) * W * 2 / 6; d.ellipse((x - 56, mid - 32, x + 56, mid + 32), fill=(255, 252, 240, 255))
    return done(im)


# ── 빚은 것 ──
def fox():
    """여우의 눈을 단 탐욕의 귀: 동전빛 여우 얼굴"""
    o = Clay(); n = noise(7, 9)[..., None]; gold, dk = c(196, 138, 58), c(74, 42, 22)
    for s in (-1, 1):
        e = np.maximum(np.abs(X - s * (.56 + (-.3 - Y) * .16)) / np.clip(.3 * (Y + .98) / .7, .001, .3), 0); m = sm(1, .95, e) * (Y > -.98) * (Y < -.2); o.add(.12 + .14 * dome(e), m, gold * (.7 + n * .4)); q = np.abs(X - s * (.56 + (-.3 - Y) * .16)) / np.clip(.17 * (Y + .82) / .6, .001, .17); o.add(np.where(m > .5, o.h + .002, 0), sm(1, .9, q) * (Y > -.8) * (Y < -.24), dk)
    w = np.where(Y < -.12, .8 * np.sqrt(np.clip(1 - ((Y + .12) / .36) ** 2, 0, 1)), .8 * np.clip(1 - (Y + .12) / 1.06, 0, 1) ** .78 + .05); r = np.abs(X) / np.maximum(w, .001); m = sm(1, .97, r) * (Y > -.47) * (Y < .95); h = .3 + .3 * dome(r * .98) + g(0, .45, .16, .34, .16); o.add(h, m, gold * (.72 + n * .5)); o.paint(sm(.0, .12, np.abs(X) - .2 - .3 * sm(.6, -.1, Y)) * sm(-.1, .25, Y) * m, c(236, 214, 164), .85); o.paint(g(0, .86, .09, .06), c(16, 10, 10))
    for s in (-1, 1): x, y = X - s * .33, Y - .02; yy = y + s * x * .42; e = np.hypot(x / .25, yy / (.105 * np.clip(1 - (x / .27) ** 2, .02, 1) ** .5)); o.paint(sm(1.5, 1., e), c(20, 10, 8)); o.paint(sm(1, .9, e), c(255, 206, 84)); o.light(sm(1.1, .3, e), c(190, 110, 24)); o.paint(sm(.03, .012, np.abs(x)) * (e < .92), c(14, 6, 4))
    o.paint(sm(.018, .004, np.abs(Y - .8 + .55 * X ** 2)) * sm(.26, .2, np.abs(X)), dk, .9); return o.image(.9, key=(1., .92, .74), fill=(.4, .26, .3))


def coin(face):
    """동전. 덮인 앞면은 여우 얼굴, 드러난 뒷면은 모두 같다(여우 눈 하나)"""
    o = Clay(); r = np.hypot(X, Y) / .92; n = noise(4 + face, 7)[..., None]; o.add(.1 + .07 * sm(.8, .9, r), sm(1, .985, r), c(204, 152, 64) * (.75 + n * .5)); o.paint(sm(.02, .006, np.abs(r - .8)), c(96, 60, 24)); a = np.arctan2(Y, X); o.paint(sm(.4, .6, np.abs((a / np.pi * 20) % 1 - .5) * 2) * sm(.05, .03, np.abs(r - .88)), c(110, 70, 28), .6)
    if face:
        e = np.hypot(X / .6, Y / (.3 * np.clip(1 - (X / .64) ** 2, .02, 1) ** .5)); o.h += .07 * sm(1.15, .9, e); o.paint(sm(1.06, 1., e) * sm(.84, .9, e), c(74, 42, 18)); o.paint(sm(.88, .8, e), c(250, 214, 116)); o.paint(sm(.07, .05, np.abs(X)) * (e < .84), c(24, 12, 8))
    else:
        P = [(-.5, -.5), (-.2, -.2), (.2, -.2), (.5, -.5), (.4, .12), (0, .56), (-.4, .12), (-.5, -.5)]
        for u, v, w in [(u, v, .06) for u, v in zip(P, P[1:])] + [((-.27, .0), (-.1, .1), .045), ((.27, .0), (.1, .1), .045)]: d, _ = tube([u, v], w, w); o.h = np.maximum(o.h, .17 + .06 * dome(d)) * (d < 1) + o.h * (d >= 1); o.paint(sm(1, .8, d), c(238, 196, 104))
    return o.image(1.1, key=(1., .94, .78), fill=(.4, .28, .2))


def tag():
    """사람마다 붙은 가격표"""
    def f(d, im):
        d.polygon([(300, 220), (420, 90), (600, 90), (720, 220), (720, 930), (300, 930)], fill=(26, 18, 14, 255)); d.polygon([(330, 234), (434, 124), (586, 124), (690, 234), (690, 898), (330, 898)], fill=(222, 204, 160, 255)); d.polygon([(330, 780), (690, 700), (690, 898), (330, 898)], fill=(192, 168, 122, 255)); d.ellipse((462, 168, 558, 264), fill=(60, 40, 26, 255)); d.ellipse((482, 188, 538, 244), fill=(12, 8, 8, 255))
        for i, w in enumerate((250, 190, 230)): d.line((390, 380 + i * 80, 390 + w, 380 + i * 80), fill=(110, 82, 58, 255), width=24)
        d.line((380, 680, 640, 640), fill=(158, 32, 34, 255), width=34); d.line((380, 750, 600, 716), fill=(158, 32, 34, 255), width=20)
    return draw4(f)


def fox_maw():
    """물어뜯기 직전의 여우: 코끝이 들리고 아래턱이 벌어져 목구멍과 이빨이 드러난다"""
    o = Clay(); n = noise(7, 9)[..., None]; gold, dk = c(196, 138, 58), c(74, 42, 22); Z = np.where(Y < -.12, Y, -.12 + (Y + .12) * 1.78)
    for s in (-1, 1):
        e = np.maximum(np.abs(X - s * (.56 + (-.3 - Y) * .16)) / np.clip(.3 * (Y + .98) / .7, .001, .3), 0); m = sm(1, .95, e) * (Y > -.98) * (Y < -.2); o.add(.12 + .14 * dome(e), m, gold * (.7 + n * .4)); q = np.abs(X - s * (.56 + (-.3 - Y) * .16)) / np.clip(.17 * (Y + .82) / .6, .001, .17); o.add(np.where(m > .5, o.h + .002, 0), sm(1, .9, q) * (Y > -.8) * (Y < -.24), dk)
    wj = .56 * np.clip(1 - (Y - .05) / .92, 0, 1) ** .62; r = np.abs(X) / np.maximum(wj, .001); jaw = sm(1, .96, r) * (Y > .02) * (Y < .96); o.add(.14 + .16 * dome(r * .96), jaw, gold * (.6 + n * .45)); q = np.hypot(X / .36, (Y - .36) / .42); hole = sm(1, .95, q) * (jaw > .3); o.add(np.where(hole > .5, .31, 0), hole, c(74, 12, 12)); o.light(sm(.9, .0, np.hypot(X / .3, (Y - .34) / .32)) * hole, c(150, 40, 10)); teeth(o, [(sx * x, y, sx * x * .96, y - h, w) for sx in (-1, 1) for x, y, h, w in ((.27, .6, .19, .045), (.17, .73, .14, .036), (.06, .78, .1, .028))], .34)
    w = np.where(Z < -.12, .8 * np.sqrt(np.clip(1 - ((Z + .12) / .36) ** 2, 0, 1)), .8 * np.clip(1 - (Z + .12) / 1.06, 0, 1) ** .78 + .05); r = np.abs(X) / np.maximum(w, .001); m = sm(1, .97, r) * (Y > -.47) * (Z < .95); h = .44 + .3 * dome(r * .98) + g(0, .24, .16, .24, .14); o.add(h, m, gold * (.72 + n * .5)); o.paint(sm(.0, .12, np.abs(X) - .2 - .3 * sm(.6, -.1, Z)) * sm(-.1, .25, Z) * m, c(236, 214, 164), .85); o.paint(g(0, .42, .09, .05), c(16, 10, 10))
    for s in (-1, 1): x, y = X - s * .33, Y - .0; yy = y + s * x * .56; e = np.hypot(x / .25, yy / (.085 * np.clip(1 - (x / .27) ** 2, .02, 1) ** .5)); o.paint(sm(1.5, 1., e), c(20, 10, 8)); o.paint(sm(1, .9, e), c(255, 206, 84)); o.light(sm(1.1, .3, e), c(255, 130, 24)); o.paint(sm(.03, .012, np.abs(x)) * (e < .92), c(14, 6, 4))
    teeth(o, [(s * x, y, s * x * .92, y + h, w) for s in (-1, 1) for x, y, h, w in ((.4, .3, .22, .05), (.26, .4, .17, .04), (.12, .46, .13, .032))], .6); return o.image(.9, key=(1., .92, .74), fill=(.4, .26, .3))


def mane(im, seed=13, at=34, tall=46):
    """잘린 목을 감추는 불갈기: 목덜미를 들쭉날쭉하게 헐고 그 자리에서 뒤로 불꽃이 일게 한다"""
    k = .86; w = int(256 * k); b = Image.new('RGBA', (256, 256)); b.alpha_composite(im.resize((w, w), Image.LANCZOS), (256 - w, (256 - w) // 2)); a = np.asarray(b).astype(float) / 255; A = a[..., 3].copy(); y, x = np.mgrid[0:256, 0:256]
    line = lambda sd, kk: (np.asarray(Image.fromarray((noise(sd, kk, 3) * 255).astype(np.uint8)).resize((256, 256)))[:, 9] / 255.)
    n, m = line(seed, 22), line(seed + 1, 48); edge = 256 - w + at * (.35 + 1.1 * n); neck = (A[:, 256 - w + 3] > .4) | (A[:, 256 - w + 12] > .4); neck = blur(np.repeat(neck[:, None].astype(float), 256, 1), 5)[:, 9]; A *= np.where(neck[:, None] > .25, np.clip((x - edge[:, None]) / 5, 0, 1), 1)
    h = tall * np.clip((n * .5 + m * .6 - .26) * 1.9, .15, 1.2) * np.clip(neck * 1.3, 0, 1); u = (edge[:, None] + 16 - x) / np.maximum(h[:, None], .01); f = np.where((u > -.35) & (neck[:, None] > .15), np.clip(np.where(u < 0, 1 + u * 2.6, 1 - u), 0, 1), 0); f = blur(f, 1.2); fc = np.dstack([np.clip(.8 + f, 0, 1), np.clip(f * 1.1 - .05, 0, 1), np.clip(f * 1.3 - .75, 0, 1)]); fa = np.clip(f * 2.4, 0, 1)
    out = fa + A * (1 - fa); col = (fc * fa[..., None] + a[..., :3] * (A * (1 - fa))[..., None]) / np.maximum(out, 1e-4)[..., None]; return Image.fromarray((np.dstack([np.clip(col, 0, 1), out]) * 255 + .5).astype(np.uint8), 'RGBA')


def ember(o, seed, k=1.):
    """탄 몸의 갈라진 틈으로 비치는 속불"""
    n = noise(seed, 9, 3); q = sm(.03, .006, np.abs(n - .5)) * sm(.35, .6, noise(seed + 9, 4)); o.paint(q, c(255, 150, 50)); o.light(q, c(255 * k, 96 * k, 16)); o.light(sm(.09, .0, np.abs(n - .5)) * .5, c(120 * k, 26 * k, 4)); return o


def limbs(o, L, col, base=.1):
    for P0, w0, w1, z in L: d, s = tube(P0, w0, w1); o.add(base + z + w0 * dome(d), sm(1, .94, d), col)


def eye(o, x, y, r=.05): e = np.hypot(X - x, Y - y) / r; o.paint(sm(1.5, 1, e), c(20, 4, 2)); o.paint(sm(1, .7, e), c(255, 236, 150)); o.light(sm(2.6, .2, e), c(255, 150, 40))


def teeth(o, L, z=.5):
    for x0, y0, x1, y1, w in L: d, s = tube([(x0, y0), (x1, y1)], w, .006); o.add(z + w * dome(d), sm(1, .9, d), c(246, 232, 196))


def ablaze(im, tall=26, seed=5, rim=1.):
    """불의 짐승이 불바다에 묻히지 않게: 등줄기를 따라 불꽃 갈기가 일고 위쪽 테두리가 달아오른다. 불꽃 자리는 칸 안에서 몸을 조금 줄여 만든다"""
    k = (256 - tall * 1.15) / 256; w = int(256 * k); b = Image.new('RGBA', (256, 256)); b.alpha_composite(im.resize((w, w), Image.LANCZOS), ((256 - w) // 2, 256 - w)); a = np.asarray(b).astype(float) / 255; A = a[..., 3]; y, x = np.mgrid[0:256, 0:256]
    on = A > .5; top = np.where(on.any(0), on.argmax(0), 999); n = np.asarray(Image.fromarray((noise(seed, 26, 3) * 255).astype(np.uint8)).resize((256, 256)))[7] / 255.; m = np.asarray(Image.fromarray((noise(seed + 1, 60, 2) * 255).astype(np.uint8)).resize((256, 256)))[9] / 255.
    h = tall * np.clip((n * .65 + m * .35 - .3) * 2.1, .1, 1.15); u = (top[None] + 5 - y) / h[None]; f = np.where((u > 0) & (top[None] < 900), np.clip(1 - u, 0, 1), 0); f = blur(f, 1.1); fc = np.dstack([np.clip(.75 + f, 0, 1), np.clip(f * 1.15 - .06, 0, 1) ** 1.1, np.clip(f * 1.4 - .75, 0, 1)]); fa = np.clip(f * 2.6, 0, 1)
    sh = np.zeros_like(A); sh[6:, 2:] = A[:-6, :-2]; edge = np.clip(A - sh, 0, 1) * rim; edge = blur(edge, .9)[..., None]; col = a[..., :3] * (1 - edge * .85) + np.array((1., .66, .26)) * edge
    out = A + fa * (1 - A); col = (col * A[..., None] + fc * (fa * (1 - A))[..., None]) / np.maximum(out, 1e-4)[..., None]; return Image.fromarray((np.dstack([np.clip(col, 0, 1), out]) * 255 + .5).astype(np.uint8), 'RGBA')


def bear():
    """분노의 귀 첫 모습: 앞발을 치켜든 거대한 곰"""
    o = Clay(); n = noise(3, 16, 3)[..., None]; fur = c(74, 38, 28) * (.45 + n * 1.2)
    limbs(o, [([(-.42, .5), (-.36, .96)], .26, .2, 0), ([(.42, .5), (.36, .96)], .26, .2, 0), ([(0, -.1), (0, .62)], .5, .56, .1), ([(-.4, -.06), (-.86, -.1), (-.84, -.62)], .22, .17, .16), ([(.4, -.06), (.86, -.1), (.84, -.62)], .22, .17, .16)], fur)
    for s in (-1, 1): e = np.hypot((X - s * .3) / .13, (Y + .78) / .13); o.add(.3 + .1 * dome(e), sm(1, .9, e), fur * 1.1); teeth(o, [(s * (.84 + k * .09), -.72, s * (.85 + k * .13), -.98, .035) for k in (-1, 0, 1)], .4)
    e = np.hypot(X / .4, (Y + .46) / .37); o.add(.34 + .36 * dome(e), sm(1, .95, e), fur * 1.12); e = np.hypot(X / .22, (Y + .3) / .2); o.add(.62 + .2 * dome(e), sm(1, .93, e), fur * 1.3); e = np.hypot(X / .17, (Y + .17) / .13); o.add(np.full((S, S), .84), sm(1, .9, e), c(70, 10, 8)); o.light(sm(.9, .1, e), c(200, 60, 10)); e = np.hypot(X / .08, (Y + .42) / .05); o.add(.86 + .04 * dome(e), sm(1, .9, e), c(18, 10, 10)); teeth(o, [(-.1, -.28, -.09, -.17, .028), (.1, -.28, .09, -.17, .028), (-.07, -.05, -.07, -.13, .022), (.07, -.05, .07, -.13, .022)], .86); ember(o, 21); eye(o, -.17, -.55); eye(o, .17, -.55); return o.image(.3, key=(1., .8, .6), fill=(.62, .22, .1), base=True)


def wolf():
    """달려드는 늑대: 낮게 달려드는 옆모습(오른쪽을 본다)"""
    o = Clay(); n = noise(8, 20, 3)[..., None]; fur = c(82, 44, 34) * (.45 + n * 1.2); r = random.Random(4)
    limbs(o, [([(-.4, .1), (-.72, .26), (-.62, .5), (-.9, .62)], .12, .04, 0), ([(.24, .14), (.56, .3), (.74, .32), (.94, .5)], .11, .04, 0)], fur * .6)
    limbs(o, [([(-1.0, .02), (-.84, -.22), (-.52, -.06)], .06, .16, .04), ([(-.98, .06), (-.8, -.02), (-.56, .0)], .02, .14, .06), ([(-.52, .02), (-.12, -.12), (.28, .0)], .2, .3, .1), ([(.2, -.06), (.42, -.18), (.58, -.2)], .3, .19, .16), ([(-.44, .1), (-.6, .34), (-.36, .5), (-.56, .74)], .17, .045, .16), ([(.28, .14), (.36, .44), (.56, .52), (.66, .74)], .14, .045, .18)], fur)
    e = np.hypot((X - .6) / .19, (Y + .24) / .165); o.add(.36 + .15 * dome(e), sm(1, .93, e), fur * 1.1); limbs(o, [([(.66, -.24), (.8, -.2), (.98, -.14)], .115, .055, .34)], fur * 1.15); limbs(o, [([(.62, -.1), (.76, -.02), (.9, .04)], .065, .03, .3)], fur * .8)
    d, s = tube([(.72, -.1), (.92, -.04)], .05, .03); o.add(np.full((S, S), .33), sm(1, .9, d), c(120, 20, 8)); o.light(sm(1, .2, d), c(220, 70, 10)); e = np.hypot((X - .97) / .035, (Y + .17) / .03); o.add(np.full((S, S), .5), sm(1, .9, e), c(16, 8, 8))
    for x, w in ((.47, .075), (.6, .08)): e = np.abs(X - x + (Y + .4) * .35) / w / np.clip((Y + .66) / .28, .02, 1); o.add(np.full((S, S), .46 + (x - .47)), sm(1, .9, e) * (Y > -.66) * (Y < -.34), fur * (1 + (x - .47)))
    teeth(o, [(.9, -.12, .91, -.02, .02), (.8, -.13, .8, -.05, .018), (.86, .02, .87, -.06, .016)], .5)
    for i in range(26): x = r.uniform(-.5, .5); y = -.24 + .1 * abs(x + .1) + r.uniform(-.02, .1); d, s = tube([(x, y), (x - .09, y - r.uniform(.05, .13))], .045, .006); o.add(.3 + .04 * dome(d), sm(1, .85, d), fur * r.uniform(.8, 1.3))
    ember(o, 33, .9); eye(o, .68, -.28, .032); return o.image(.3, key=(1., .8, .6), fill=(.62, .22, .1), base=True)


def dragon():
    """다시 엉겨 붙은 용의 머리(오른쪽을 본다)"""
    o = Clay(); n = noise(17, 16, 3)[..., None]; sk = c(78, 36, 28) * (.45 + n * 1.2)
    limbs(o, [([(-1.05, .5), (-.7, .3), (-.34, .04)], .28, .28, .0)], sk); limbs(o, [([(-.3, .2), (.1, .44), (.46, .5), (.76, .42)], .15, .06, .06)], sk * .9)
    e = np.hypot((X - .2) / .5, (Y - .2) / .2); o.add(np.full((S, S), .12), sm(1, .95, e), c(110, 16, 8)); o.light(sm(1, .1, e), c(230, 90, 14))
    limbs(o, [([(-.36, -.02), (.1, -.28), (.5, -.1), (.92, .08)], .27, .11, .2)], sk * 1.1)
    for a, b, w in (((-.24, -.2), (-.98, -.86), .1), ((-.02, -.26), (-.5, -.96), .085), ((-.34, .16), (-.86, .02), .06)): d, s = tube([a, ((a[0] + b[0]) / 2 + .02, (a[1] + b[1]) / 2 - .12), b], w, .008); o.add(.26 + w * dome(d), sm(1, .92, d), c(196, 160, 120) * (.55 + .5 * (1 - s))[..., None])
    teeth(o, [(.84, .12, .84, .34, .04), (.62, .1, .62, .27, .034), (.42, .08, .41, .24, .03), (.24, .06, .23, .2, .026), (.72, .4, .72, .24, .032), (.5, .46, .5, .32, .026)], .5); o.paint(g(.82, -.0, .03, .02), c(14, 6, 6)); ember(o, 41); eye(o, .16, -.14, .06); return o.image(.45, key=(1., .8, .6), fill=(.66, .24, .1))


def kids(k):
    """불빛을 등진 세 아이의 그림자. 뭉친 먹처럼 이어지고 가장자리에만 따뜻한 빛"""
    m = Image.new('L', (1024, 1024), 0); d = ImageDraw.Draw(m); L = (((250, 590, 1), (505, 760, 0), (755, 500, 1)), ((255, 510, 0), (490, 640, 1), (755, 730, 0)))[k]
    for i, (x, h, sk) in enumerate(L):
        t = 990 - h; u = h / 100; e = lambda a, b, w, v: d.ellipse((x + a * u - w * u, t + b * u - v * u, x + a * u + w * u, t + b * u + v * u), fill=255)
        e(0, 11, 9.5, 11); e(0, 8, 11.5, 8.5) if not sk else (e(0, 11, 12.5, 11.5), e(0, 20, 11, 6)); d.rectangle((x - 3.4 * u, t + 18 * u, x + 3.4 * u, t + 30 * u), fill=255)
        d.polygon([(x - 8 * u, t + 26 * u), (x + 8 * u, t + 26 * u), (x + 12 * u, t + 34 * u), (x + (18 if sk else 11.5) * u, t + (72 if sk else 64) * u), (x - (18 if sk else 11.5) * u, t + (72 if sk else 64) * u), (x - 12 * u, t + 34 * u)], fill=255)
        for q in (-1, 1): d.line((x + q * 5 * u, t + 62 * u, x + q * 5.4 * u, t + 97 * u), fill=255, width=int(7 * u)); d.ellipse((x + q * 6.4 * u - 5.4 * u, t + 93 * u, x + q * 6.4 * u + 5.4 * u, t + 100 * u), fill=255); d.line((x + q * 10.5 * u, t + 32 * u, x + q * 16 * u, t + 48 * u, x + q * 20 * u, t + 60 * u), fill=255, width=int(5.6 * u), joint='curve')
        if i: a = L[i - 1]; d.line((a[0] + a[1] * .2, 990 - a[1] * .4, x - u * 20, t + 60 * u), fill=255, width=26)
    sn = lambda im, r, lo: im.filter(ImageFilter.GaussianBlur(r)).point(lambda v: max(0, min(255, (v - lo) * 5)))
    a = sn(m, 9, 104); o = Image.new('RGBA', a.size); gl = a.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .6)); o.paste(Image.new('RGBA', a.size, (255, 148, 62, 255)), (0, 0), gl); o.paste(Image.new('RGBA', a.size, (255, 208, 132, 255)), (0, 0), a); o.paste(Image.new('RGBA', a.size, (28, 20, 24, 255)), (5, 6), sn(m, 9, 132)); return o.resize((CELL, CELL), Image.LANCZOS)


def sun():
    """검은 태양: 먹빛 원과 가느다란 흰 테, 바깥으로 뻗는 갈래"""
    im = Image.new('RGBA', (1024, 1024)); d = ImageDraw.Draw(im); r = random.Random(5)
    for i in range(46): a = i / 46 * math.tau + r.uniform(-.05, .05); L = r.uniform(360, 500 if i % 3 == 0 else 420); q = [(512 + math.cos(a + s) * 300, 512 + math.sin(a + s) * 300) for s in (-.05, .05)] + [(512 + math.cos(a + r.uniform(-.06, .06)) * L, 512 + math.sin(a) * L)]; d.polygon(q, fill=(10, 12, 20, 255))
    gl = Image.new('RGBA', im.size); ImageDraw.Draw(gl).ellipse((186, 186, 838, 838), outline=(206, 232, 246, 255), width=42); im = Image.alpha_composite(im, gl.filter(ImageFilter.GaussianBlur(20))); d = ImageDraw.Draw(im); d.ellipse((204, 204, 820, 820), fill=(236, 246, 252, 255)); d.ellipse((222, 218, 812, 812), fill=(5, 6, 11, 255)); d.arc((300, 300, 730, 730), 150, 262, fill=(30, 36, 52, 255), width=20); return im.resize((CELL, CELL), Image.LANCZOS)


def comrade(k):
    """기억을 본뜬 동료의 환영: 외투를 걸친 검객의 그림자. 가장자리는 얼음빛, 아래로 갈수록 눈보라에 풀린다"""
    m = Image.new('L', (1024, 1024), 0); d = ImageDraw.Draw(m); P = lambda *a: d.polygon(a, fill=255); T = lambda w, *a: (d.line(a, fill=255, width=w, joint='curve'), [d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=255) for x, y in a])
    if k == 0:
        d.ellipse((440, 210, 552, 346), fill=255); P((428, 250), (470, 188), (548, 200), (566, 270), (520, 240)); P((420, 370), (584, 366), (596, 560), (690, 800), (600, 760), (560, 812), (470, 770), (390, 830), (300, 790), (408, 560)); T(62, (450, 740), (410, 860), (396, 985)); T(62, (560, 740), (610, 860), (618, 985)); T(56, (430, 392), (350, 300), (420, 196)); T(56, (574, 392), (630, 286), (470, 180)); P((372, 220), (392, 176), (960, 60), (968, 74))
    else:
        d.ellipse((392, 236, 506, 372), fill=255); P((376, 290), (420, 216), (500, 228), (512, 300), (470, 268)); P((340, 400), (506, 384), (560, 590), (600, 800), (500, 760), (430, 830), (330, 770), (180, 836), (90, 800), (300, 590)); T(62, (400, 720), (300, 850), (190, 985)); T(62, (500, 720), (610, 830), (650, 985)); T(56, (360, 420), (480, 500), (640, 540)); T(56, (490, 410), (590, 460), (650, 530)); P((610, 500), (640, 474), (1000, 760), (992, 772))
    sn = lambda im, r, lo: im.filter(ImageFilter.GaussianBlur(r)).point(lambda v: max(0, min(255, (v - lo) * 5))); a, b = sn(m, 7, 100), sn(m, 7, 134); r = random.Random(4 + k); fade = Image.new('L', m.size, 0); f = ImageDraw.Draw(fade)
    for x in range(0, 1024, 16): f.rectangle((x, 0, x + 16, 1024), fill=0); [f.line((x, y, x + 16, y), fill=int(235 * max(0, min(1, (1000 + 60 * math.sin(x * .021 + k) - y) / 330)))) for y in range(1024)]
    body = Image.new('RGBA', m.size, (30, 52, 78, 255)); q = ImageDraw.Draw(body); [q.line((x, y, x + r.randint(-40, 40), y + r.randint(80, 260)), fill=(64, 104, 138, 255), width=r.randint(6, 16)) for x, y in ((r.randrange(1024), r.randrange(300, 800)) for _ in range(60))]; body = body.filter(ImageFilter.GaussianBlur(7))
    o = Image.new('RGBA', m.size); o.paste(Image.new('RGBA', m.size, (120, 206, 236, 255)), (0, 0), a.filter(ImageFilter.GaussianBlur(24)).point(lambda v: int(v * .5))); o.paste(Image.new('RGBA', m.size, (206, 242, 252, 255)), (0, 0), a); o.paste(body, (5, 6), b); o.putalpha(ImageChops.multiply(o.getchannel('A'), fade)); return o.resize((CELL, CELL), Image.LANCZOS)


def sword():
    """내려놓은 검: 살짝 굽은 외날 칼이 눈에 꽂혀 있다"""
    o = Clay(); cx = .1 * ((Y + .4) / 1.36) ** 2 - .02; x = X - cx; m = sm(.0, -.012, np.abs(x) - .066) * (Y > -.42) * (Y < .97); o.add(.06 + .05 * sm(.07, -.06, x), m, c(168, 186, 202)); o.paint(sm(-.022, -.03, x) * m, c(238, 248, 255)); o.paint(sm(.01, .0, np.abs(x + .022)) * m, c(96, 112, 132), .7)
    e = np.hypot(X / .2, (Y + .43) / .05); o.add(.16 + .05 * dome(e), sm(1, .9, e), c(168, 126, 62)); limbs(o, [([(-.02, -.46), (-.03, -.7), (0, -.93)], .056, .05, .12)], c(40, 28, 34))
    for i in range(5): y = -.54 - i * .078; o.paint(sm(.014, .004, np.abs(Y - y - .3 * np.abs(X + .02))) * (np.abs(X + .02) < .055), c(150, 122, 82))
    e = np.hypot((X - .0) / .062, (Y + .94) / .045); o.add(.2 + .05 * dome(e), sm(1, .9, e), c(168, 126, 62)); return o.image(1., base=True)


def flake():
    def f(d, im): [d.polygon([(512, 512), (512 + math.cos(a - .2) * 250, 512 + math.sin(a - .2) * 250), (512 + math.cos(a) * 440, 512 + math.sin(a) * 440), (512 + math.cos(a + .2) * 250, 512 + math.sin(a + .2) * 250)], fill=(246, 251, 255, 255)) for a in (i * math.tau / 6 for i in range(6))]
    return draw4(f)


def screen(k):
    """회장의 얼굴이 뜬 화면. k=1 은 웃는 얼굴"""
    def f(d, im):
        d.polygon([(120, 150), (880, 250), (900, 850), (130, 890)], fill=(10, 11, 14, 255)); d.polygon([(140, 172), (858, 268), (876, 830), (150, 866)], fill=(92, 98, 108, 255)); d.polygon([(140, 172), (858, 268), (862, 300), (142, 212)], fill=(168, 176, 188, 255)); d.polygon([(196, 246), (806, 320), (822, 776), (204, 806)], fill=(5, 22, 28, 255)); m = Image.new('RGBA', im.size); e = ImageDraw.Draw(m); a, b = (86, 214, 214, 255), (190, 252, 246, 255)
        e.polygon([(300, 796), (400, 690), (620, 686), (738, 780)], fill=a); e.polygon([(470, 706), (512, 760), (556, 702)], fill=(8, 40, 48, 255)); e.ellipse((388, 372, 640, 704), fill=b); e.pieslice((372, 338, 656, 600), 176, 366, fill=(24, 104, 112, 255)); e.ellipse((392, 432, 640, 700), fill=b)
        for x in (456, 572): e.line((x - 34, 512 + (6 if k else 0), x + 34, 512 - (8 if k else 0)), fill=(6, 34, 40, 255), width=22 if k else 14); e.line((x - 40, 476, x + 38, 468), fill=(20, 84, 92, 255), width=12)
        if k: e.chord((436, 540, 602, 676), 8, 172, fill=(6, 30, 38, 255)); [e.line((452 + i * 23, 616, 452 + i * 23, 660), fill=(190, 252, 246, 255), width=5) for i in range(1, 6)]
        else: e.line((470, 628, 566, 622), fill=(6, 34, 40, 255), width=14)
        im.alpha_composite(m.filter(ImageFilter.GaussianBlur(18))); im.alpha_composite(m); [ImageDraw.Draw(im).line((200, y, 818, y + 30), fill=(4, 18, 24, 255), width=5) for y in range(300, 780, 34)]
    return draw4(f)


def brain():
    """뇌를 닮은 연산핵: 두 반구의 굽이진 주름 사이로 신호가 비치고, 밑동은 굵은 전선이 받친다"""
    o = Clay(); metal = c(58, 62, 74)
    e = np.hypot(X / .44, (Y - .86) / .13); o.add(.02 + .05 * dome(e), sm(1, .94, e), metal * .8); limbs(o, [([(0, .3), (0, .84)], .26, .34, 0)], metal)
    limbs(o, [([(s * a, .2), (s * (a + .16), .52), (s * (a * .7), .7), (s * (a + .2), .92)], .05, .035, .22) for s in (-1, 1) for a in (.1, .3, .46)], c(34, 28, 38))
    for s in (-1, 1):
        x, y = X - s * .3, Y + .26; a = np.arctan2(y, x * s); e = np.maximum(np.hypot(X / .8, y / (.58 + .035 * np.cos((np.abs(X) - .3) * 6))) * (1 + .012 * np.sin(a * 6 + s)), 1 - np.clip(X * s / .05, 0, 1) * .4); d = dome(np.hypot(x / .6, y / .68)) * (.45 + .55 * sm(0, .1, X * s)) + .1 * dome(np.clip(e, 0, 1))
        u, v = noise(31 + s, 4) - .5, noise(41 + s, 5) - .5; f = np.sin(np.hypot(x * 1.1 + u * .8 - s * .5, y * 1.05 + v * .8 + .3) * 25 + v * 13)
        fold = np.sqrt(np.clip(np.abs(f), 0, 1))
        m = sm(1, .97, e); o.add(.2 + .44 * d + .075 * fold * np.clip(d * 1.6, 0, 1), m, c(150, 132, 156)); o.paint(sm(.5, .12, fold) * m, c(64, 34, 62)); o.paint(sm(.8, 1, fold) * m * .5, c(206, 192, 206)); o.light(sm(.3, .04, fold) * m * sm(.45, .66, noise(61 + s, 5)), c(60, 220, 220))
    e = np.hypot(X / .3, (Y - .34) / .16); o.add(.3 + .2 * dome(e), sm(1, .94, e), c(120, 104, 128)); o.paint(sm(1, .9, e) * sm(.3, .8, np.sin(Y * 90)) * .7, c(58, 36, 60)); return o.image(.3, key=(1., .97, .95), fill=(.26, .4, .46), base=True)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2957.js 의 C 와 같다"""
    q = lambda *a: crop(z, *a); pick = lambda *a: fit(whole(q(*a)), base=True)
    if z == 'ep1b06':
        return [bills(), thread((150, 118, 70), (232, 204, 146), (34, 24, 14)), beam((255, 214, 128)), wisp((236, 184, 86), 8, (52, 30, 10))], [fox(), coin(0), coin(1), tag(), pick(214, 411, 188, 205), pick(381, 786, 149, 134), pick(20, 921, 109, 73), fit(whole(q(178, 789, 103, 129))), pick(110, 411, 101, 209), shard((58, 62, 72), (126, 134, 148), (226, 234, 244)), spark((255, 206, 96)), flake()]
    if z == 'ep1b06b':
        return [gale(), wisp((52, 40, 38), 9, (7, 6, 12)), beam((255, 196, 120)), seal()], [pick(559, 215, 127, 193), pick(214, 408, 104, 176), pick(412, 0, 144, 229), fox_maw(), pick(412, 232, 76, 181), pick(154, 592, 161, 107), pick(143, 408, 68, 181), fox(), flake(), fit(whole(crop('ep1b06', 178, 789, 103, 129))), spark((255, 186, 96)), shard((92, 110, 140), (186, 204, 226), (252, 254, 255))]
    if z == 'ep1b07':
        return [R.B.flame(((168, 26, 8), (244, 104, 20), (255, 218, 118)), 5), hide(), beam((255, 178, 104)), wisp((92, 72, 68), 4, (18, 12, 14))], [ablaze(bear(), 22, 5, .8), ablaze(wolf(), 40, 8, 1.), ablaze(mane(dragon()), 26, 11, .9), kids(0), kids(1), pick(172, 318, 108, 85), pick(0, 318, 169, 134), pick(122, 174, 178, 141), shard((30, 20, 18), (84, 54, 42), (232, 132, 62)), spark((255, 156, 60)), ash((74, 66, 64)), pick(306, 166, 43, 156)]
    if z == 'ep1b08':
        return [signal(), wisp((196, 26, 40), 11, (44, 4, 10)), beam((150, 236, 240)), seal()], [brain(), screen(0), screen(1), pick(369, 0, 155, 231), pick(369, 234, 162, 213), pick(194, 423, 73, 155), pick(0, 423, 62, 166), shard((40, 60, 66), (120, 176, 182), (232, 255, 255)), spark((255, 70, 72)), spark((140, 240, 240)), ash((60, 40, 46)), feather()]
    if z == 'ep1b09':
        return [limb(), P.cable(), beam((224, 238, 250)), memory()], [sun(), pick(393, 245, 152, 235), pick(0, 467, 206, 215), pick(408, 483, 155, 181), comrade(0), comrade(1), sword(), flake(), shard((74, 96, 122), (170, 196, 220), (250, 254, 255)), spark((150, 236, 240)), shard((18, 22, 30), (70, 82, 98), (186, 204, 222)), ash((150, 160, 172))]
    raise SystemExit('모르는 지역: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['ep1b06', 'ep1b06b', 'ep1b07', 'ep1b08', 'ep1b09']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=88, method=6); print(z, len(cells), os.path.getsize(p))
