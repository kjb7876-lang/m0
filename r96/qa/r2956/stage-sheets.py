#!/usr/bin/env python3
"""R2956 2부 앞쪽 다섯 보스(검은 바다·나태의 집·금 간 안경·탐식의 주방·붉은 하이힐) 장면의 그림 시트. 짜임은 R2951·R2953 과 같다(띠 넷 + 256px 칸 열둘).
조형물은 그 방에 이미 선 것(assets/r1740/atlas)에서 떼고, 큰 손·웃는 가면·뱀 머리·칼·팬·접시만 높이 그림으로 빚는다(relief.py). 스크립트로 만든 임시 그림이다.
쓰는 법: python3 r96/qa/r2956/stage-sheets.py [지역…]  (numpy 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x', 'none']
_p = os.path.join(HERE, '..', 'r2953', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit('os.makedirs(OUT', 1)[0]
sys.path.insert(0, os.path.dirname(_p)); import relief as M
P = type(sys)('sheets2953'); P.__file__ = _p; exec(compile(_s, _p, 'exec'), P.__dict__); sys.argv = _argv; B = P.B
W, H, N, CELL, lerp, strip, done, wave, beam, wisp, fit, poly, crop, draw4, feather, shard, spark, whole, ash = (getattr(B, k) for k in 'W H N CELL lerp strip done wave beam wisp fit poly crop draw4 feather shard spark whole ash'.split())
OUT = os.path.join(B.A, 'r2956'); c, g, sm, X, Y, S, tube, Clay, noise, blur = M.c, M.g, M.sm, M.X, M.Y, M.S, M.tube, M.Clay, M.noise, M.blur


# ── 띠 ──
def bands(rows, ink, edge=1.):
    """가로로 흐르는 결이 있는 두꺼운 띠. rows = (세로 자리 -1..1, 굵기, 색, 물결 수, 물결 크기)"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; q = lambda y, k, a, p: [(x, mid + y * mid * .84 + wave(x, k, p) * a * mid) for x in range(0, W * 2 + 1, 12)]
    out = q(-edge, 5, .05, .4) + q(edge, 4, .05, 1.7)[::-1]; d.polygon(out, fill=ink + (255,))
    for i, (y, w, col, k, a) in enumerate(rows): d.line(q(y, k, a, i * 1.9), fill=col + (255,), width=w, joint='curve')
    return done(im)


def brine():
    """검은 바닷물 기둥: 먹빛 물결에 청록 빛이 스친다"""
    r = random.Random(2); L = [(y, 40, lerp((8, 36, 46), (24, 92, 104), r.random()), r.randint(2, 5), .07) for y in (-.72, -.42, -.12, .2, .5, .76)]
    L += [(r.uniform(-.8, .8), r.choice((6, 9, 13)), lerp((60, 168, 176), (196, 250, 246), r.random()), r.randint(2, 6), .08) for _ in range(13)]; return bands(L, (3, 18, 24))


def seal():
    """봉인의 금선: 두 줄 사이에 눈금과 작은 고리"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; ink, gold, hi = (30, 18, 6, 255), (206, 152, 62, 255), (255, 236, 176, 255)
    for y in (-86, 86): d.line((0, mid + y, W * 2, mid + y), fill=ink, width=44); d.line((0, mid + y, W * 2, mid + y), fill=gold, width=24); d.line((0, mid + y - 5, W * 2, mid + y - 5), fill=hi, width=7)
    for i in range(16):
        x = (i + .5) * W * 2 / 16
        if i % 4 == 0: d.ellipse((x - 46, mid - 46, x + 46, mid + 46), outline=ink, width=36); d.ellipse((x - 40, mid - 40, x + 40, mid + 40), outline=gold, width=20); d.ellipse((x - 9, mid - 9, x + 9, mid + 9), fill=hi)
        else: d.line((x, mid - 62, x, mid + 62), fill=ink, width=34); d.line((x, mid - 58, x, mid + 58), fill=gold, width=15)
    return done(im)


def vinyl():
    """창을 가렸던 검은 비닐: 길게 늘어진 주름마다 부드러운 빛, 가로로 잔 구김, 너덜한 양 끝"""
    im = Image.new('RGBA', (W, H)); px = im.load(); tau = math.tau; s = lambda x, k, p=0: math.sin(x / W * tau * k + p)
    for x in range(W):
        lo = 3 + 2.2 * s(x, 7) + 2 * s(x, 17, 1) + 1.3 * s(x, 41, 2); hi = H - 4 + 2.2 * s(x, 5, 2) + 2 * s(x, 19) + 1.3 * s(x, 37, 1); bend = .5 * s(x, 2) + .34 * s(x, 5, 1)
        for y in range(H):
            v = y / H; f = math.sin(v * tau * 3.1 + bend * 2.4) * .6 + math.sin(v * tau * 6.7 - bend * 3 + 1) * .4; c = math.sin(x / W * tau * 23 + math.sin(v * 9) * 2.6) * math.sin(x / W * tau * 11 + v * 7)
            k = max(0, f) ** 3 * .75 + max(0, c) ** 5 * .3 * (.4 + max(0, f)); g = max(0, f - .8) * 5 * (.5 + .5 * s(x, 13, v * 5)); e = min(1, max(0, min(y - lo, hi - y) / 1.5))
            px[x, y] = tuple(int(min(255, a + (b - a) * min(1, k) + 70 * g)) for a, b in ((15, 86), (15, 90), (20, 108))) + (int(255 * e),)
    return im


def scales():
    """레비아탄의 검은 뱀: 어긋나게 겹친 비늘, 위쪽에 젖은 빛, 배는 옅다"""
    im = strip(); d = ImageDraw.Draw(im); w2, h2 = W * 2, H * N; mid = h2 / 2; n = 44; st = w2 / n; R = 9; r = random.Random(4); T = [[r.random() for _ in range(n)] for _ in range(R)]
    d.rectangle((0, 8, w2, h2 - 8), fill=(3, 4, 8, 255))
    for j in range(R):
        y = 20 + (h2 - 40) * (j + .5) / R; v = (y - mid) / mid; lum = max(0, 1 - (v + .42) ** 2 * 1.7)
        for i in range(-1, n + 1):
            x = (i + (j % 2) * .5) * st; col = lerp((8, 11, 17), (58, 70, 92), lum * (.65 + .35 * T[j][i % n])) if v < .52 else lerp((40, 46, 56), (92, 100, 116), .3 + .5 * T[j][i % n]); d.polygon([(x, y), (x + st * .52, y - h2 / R * .56), (x + st * 1.04, y), (x + st * .52, y + h2 / R * .56)], fill=col + (255,))
            if lum > .7: d.line((x + st * .2, y - 5, x + st * .52, y - h2 / R * .36), fill=lerp(col, (206, 224, 250), .7) + (255,), width=6)
    return done(im)


def gut():
    """꿈틀거리는 창자: 마디마다 부풀고 젖은 빛이 맺힌다"""
    im = Image.new('RGBA', (W, H)); px = im.load(); n = 9
    for x in range(W):
        t = x / W * n + .62 * math.sin(x / W * math.tau * 4) + .3 * math.sin(x / W * math.tau * 9 + 1); f = t % 1; bulge = math.sin(math.pi * f) ** .8 * (.72 + .28 * math.sin(x / W * math.tau * 5 + 2)); R = (.58 + .2 * bulge + .17 * (.5 + .5 * math.sin(x / W * math.tau * 3 + .7)) + .05 * math.sin(x / W * math.tau * 7)) * H / 2; vein = .5 + .5 * math.sin(x / W * math.tau * 5)
        for y in range(H):
            v = (y + .5 - H / 2 + math.sin(x / W * math.tau * 3) * 1.6) / R
            if abs(v) >= 1: continue
            z = math.sqrt(1 - v * v); l = max(0, .25 + .75 * (z * .55 - v * .72)) * (.74 + .26 * bulge); k = lerp((52, 21, 20), (156, 92, 74), min(1, l * 1.15)); hl = max(0, 1 - math.hypot((f - .42) / .2, (v + .46) / .16)); k = lerp(k, (255, 226, 214), hl * .85); e = min(1, (1 - abs(v)) * 6); px[x, y] = lerp((20, 5, 8), k, e) + (int(255 * min(1, (1 - abs(v)) * 9)),)
    return im


def buried(im, k=.24):
    """막의 위쪽은 어둠에 묻힌다(걸린 봉 없이 떠 보이지 않게)"""
    a = np.asarray(im).astype(float); on = a[..., 3] > 20; xs = np.where(on.any(0))[0]; top = on.argmax(0); L = np.polyval(np.polyfit(xs, top[xs], 1), np.arange(a.shape[1])); t = np.clip((np.arange(a.shape[0])[:, None] - L[None] - 3) / (a.shape[0] * k), 0, 1); a[..., 3] *= t * t * (3 - 2 * t); return Image.fromarray(a.astype(np.uint8), 'RGBA')


def plug(m, most=160):
    """작은 구멍(술 장식의 그늘)만 메운다"""
    m = m.point(lambda v: 255 * (v > 127))
    while True:
        a = np.asarray(m); at = np.argwhere(a == 0)
        if not len(at): return m.point(lambda v: 0 if v == 90 else 255)
        ImageDraw.floodfill(m, (int(at[0][1]), int(at[0][0])), 130); m = m.point(lambda v, big=(np.asarray(m) == 130).sum() > most: (90 if big else 255) if v == 130 else v)


def cloth(im):
    """붉은 천과 금줄만 남긴다: 문틀·틈의 검은 자투리를 걷는다"""
    a = np.asarray(im).astype(float); r, G, b = a[..., 0], a[..., 1], a[..., 2]; ok = (r > G * 1.75) & (r > 34) | (r > 128) & (G > 96) & (r - b > 34); m = Image.fromarray((ok * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MedianFilter(5)); m = plug(m).filter(ImageFilter.GaussianBlur(.6)); a[..., 3] *= np.asarray(m) / 255; return whole(Image.fromarray(a.astype(np.uint8), 'RGBA'))


def thread(col, hi, ink):
    """팽팽한 실 한 가닥(두 올이 꼬인다)"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2
    for w, cc in ((96, ink), (62, col)): d.line((0, mid, W * 2, mid), fill=cc + (255,), width=w)
    for i in range(-1, 65): x = i * W * 2 / 64; d.line((x, mid + 26, x + 30, mid - 26), fill=lerp(col, ink, .55) + (255,), width=8); d.line((x + 12, mid + 18, x + 36, mid - 24), fill=hi + (255,), width=9)
    return done(im)


# ── 빚은 것 ──
def fist(o, spread=1.):
    """위에서 내려온 거대한 손: 실을 쥔 손가락, 흰 소매 끝, 검은 양복"""
    skin = c(224, 190, 168); n = noise(12, 5)[..., None]; suit, cuff = c(34, 36, 44), c(232, 230, 224)
    d, s = tube([(.05, -.98), (.03, -.72), (0, -.46)], .33, .26); o.add(.3 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), sm(1, .97, d), suit * (.75 + n * .5)); m = sm(.012, .0, np.abs(Y + .44 - .05 * np.cos(X * 5)) - .055) * sm(.285, .275, np.abs(X)); o.add(.34 * np.sqrt(np.clip(1 - (X / .3) ** 2, 0, 1)), m, cuff)
    pl = sm(1, .97, (np.abs(X / .3) ** 2.4 + np.abs((Y + .14) / .3) ** 2.4)); o.add(.2 * np.sqrt(np.clip(1 - (X / .33) ** 2 - ((Y + .14) / .4) ** 2, 0, 1)) + .06, pl, skin * (.86 + n * .22))
    for i, (x0, x1, x2, L) in enumerate(((-.24, -.42, -.36, .62), (-.1, -.19, -.15, .82), (.05, .06, .05, .88), (.19, .29, .24, .76))):
        d, s = tube([(x0, -.02), (x0 * 1.1, .2), (x1 * spread, .34), (x1 * spread, L * .72), (x2 * spread, L)], .085, .05); k = .3 + .02 * i; o.add(k * .45 + .085 * np.sqrt(np.clip(1 - d ** 2, 0, 1)) + g(x0 * 1.3, .22, .1, .07, .05), sm(1, .93, d), skin * (.9 + n * .18)); o.paint(g(x2 * spread, L - .03, .035, .05) * (d < 1), c(248, 224, 214), .9); o.paint(sm(.5, .2, np.abs(s - .5) * 14) * (d < .8), skin * .6, .4)
    d, s = tube([(.24, -.2), (.46, -.06), (.44, .16), (.3, .34)], .1, .055); o.add(.24 + .09 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), sm(1, .93, d), skin * (.9 + n * .18)); o.paint(g(0, -.3, .3, .1), skin * .62, .5)
    return o


def grin(k):
    """객석의 웃는 가면: 눈은 초승달, 입꼬리만 올라가 있다. k=1 은 눈물 한 줄"""
    o = Clay(); por = c(238, 228, 220) if k == 0 else c(222, 208, 206); h, m, r = M.head(.64, .86, .92); h = M.features(h, .1); ax = np.abs(X); n = noise(31 + k, 4)[..., None]; e = sm(.036, .014, np.abs(Y + .05 - 2.1 * (ax - .24) ** 2)) * sm(.16, .125, np.abs(ax - .24)); mo = sm(-.018, .0, Y - .44 + 1.02 * X ** 2) * sm(.0, -.018, Y - .62 + 1.72 * X ** 2) * sm(.37, .35, ax); h = h + g(-.36, .22, .11, .1, .1) + g(.36, .22, .11, .1, .1); hole = np.clip(e + mo, 0, 1); h = h - blur(hole, 2) * .25
    o.add(h, m, por * (1 + (n - .5) * .12)); o.paint(g(-.37, .24, .11, .09) + g(.37, .24, .11, .09), c(206, 84, 88), .55); o.paint(sm(.05, .02, np.abs(Y - .53 + 1.36 * X ** 2) - .115) * sm(.42, .36, ax) * (1 - mo), c(172, 24, 40), .85); o.paint(hole, c(10, 6, 9)); o.paint(sm(.02, .006, np.abs(Y + .26 - .5 * (ax - .24) ** 2 * -1)) * sm(.17, .12, np.abs(ax - .24)), c(52, 32, 34), .9)
    if k: d, u = tube([(-.24, .02), (-.28, .26), (-.27, .5), (-.24, .78)], .016, .028); o.paint(sm(1, .6, d), c(26, 14, 22), .9)
    return o.image(.5, fill=(.5, .3, .36))


def serpent():
    """뱀의 머리(옆모습 위에서): 벌린 턱, 송곳니, 초록 눈"""
    o = Clay(); sk = c(38, 46, 62); n = noise(17, 14, 3)[..., None]
    d, s = tube([(-1.05, .34), (-.7, .2), (-.42, .02)], .3, .3); o.add(.26 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), sm(1, .96, d), sk * (.6 + n * .8)); d, s = tube([(-.4, .18), (-.05, .42), (.3, .52), (.62, .46)], .17, .07); o.add(.08 + .14 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), sm(1, .94, d), c(84, 92, 106) * (.7 + n * .5))
    mm = sm(1, .95, np.hypot((X - .12) / .5, (Y - .2) / .22)); o.add(np.full((S, S), .05), mm, c(120, 30, 44)); d, s = tube([(-.5, -.02), (-.1, -.26), (.36, -.16), (.8, .1)], .31, .12); o.add(.12 + .27 * np.sqrt(np.clip(1 - d ** 2, 0, 1)) + g(.02, -.22, .14, .08, .07), sm(1, .96, d), sk * (.6 + n * .85))
    for x, y, L in ((.52, .12, .3), (.2, .14, .16)): d, s = tube([(x, y - .04), (x + .02, y + L * .6), (x - .06, y + L)], .045, .006); o.add(.42 + .03 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), sm(1, .9, d), c(240, 234, 210))
    e = np.hypot((X - .1) / .085, (Y + .17) / .07); o.h += .05 * (e < 1); o.paint(sm(1, .9, e), c(188, 236, 120)); o.light(sm(1.6, .4, e), c(60, 96, 24)); o.paint(sm(.022, .01, np.abs(X - .1)) * (e < .9), c(6, 12, 8)); o.paint(g(.7, .02, .025, .02), c(8, 16, 12)); return o.image(.7, fill=(.3, .4, .54))


def knife():
    o = Clay(); d = np.clip((Y + .0), -1, 1); bl = sm(.0, -.012, np.abs(Y + .02 + .0 * X) - .17 * sm(.92, .3, X)) * (X > -.2) * (X < .92); o.add(.05 + .06 * sm(.16, -.12, Y), bl, c(176, 186, 194)); o.paint(sm(.03, .0, np.abs(Y - .11 * sm(.92, .3, X))) * bl, c(236, 242, 246)); d, s = tube([(-.9, .03), (-.55, -.02), (-.2, -.02)], .11, .1); o.add(.1 * np.sqrt(np.clip(1 - d ** 2, 0, 1)) + .04, sm(1, .94, d), c(56, 38, 30))
    for x in (-.74, -.54, -.34): r = np.hypot(X - x, Y - .0) / .035; o.paint(sm(1, .7, r), c(190, 176, 150))
    return o.image(.9)


def pan():
    o = Clay(); r = np.hypot((X + .28) / .58, (Y - .04) / .5); o.add(.1 + .12 * sm(1.02, .84, r) * (r > .8) - .02 * (r <= .8), sm(1, .985, r), c(70, 72, 78)); o.paint(sm(.8, .78, r), c(28, 28, 31)); o.paint(sm(.55, .3, np.hypot((X + .3) / .5, (Y - .1) / .42)) * noise(5, 9), c(146, 74, 34), .8); d, s = tube([(.24, -.06), (.56, -.18), (.92, -.3)], .075, .085); o.add(.1 + .08 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), sm(1, .94, d), c(46, 42, 44)); return o.image(.8)


def plate(food=True):
    """버려진 음식이 담긴 접시. 최고급이 아닐 뿐이었다"""
    o = Clay(); r = np.hypot(X / .92, (Y - .1) / .56); o.add(.06 + .05 * sm(.62, .98, r), sm(1, .985, r), c(236, 232, 222)); o.paint(sm(.03, .0, np.abs(r - .66)), c(168, 160, 150), .7); o.paint(sm(.02, .0, np.abs(r - .92)), c(190, 150, 74), .9)
    if food:
        n = noise(9, 8)[..., None]
        for x, y, a, b, col in ((-.18, -.04, .3, .24, (150, 78, 44)), (.2, .04, .25, .2, (188, 112, 58)), (.02, .16, .24, .14, (120, 134, 62)), (.06, -.2, .16, .13, (214, 170, 92))): q = np.hypot((X - x) / a, (Y - y) / b); o.add(.1 + .26 * np.sqrt(np.clip(1 - q ** 2, 0, 1)), sm(1, .95, q), c(*col) * (.7 + n * .6))
    return o.image(.6)


def note(photo):
    """고백 쪽지 / 졸업 사진(얼굴은 뭉개져 있다)"""
    def f(d, im):
        d.polygon([(170, 250), (850, 180), (880, 780), (210, 860)], fill=(24, 18, 18, 255)); d.polygon([(200, 278), (824, 212), (850, 752), (238, 828)], fill=(228, 216, 192, 255) if not photo else (236, 232, 224, 255))
        if photo:
            d.polygon([(248, 330), (788, 272), (806, 650), (276, 708)], fill=(58, 66, 78, 255))
            for i, x in enumerate((350, 470, 590, 706)): y = 470 - i * 13; d.ellipse((x - 40, y - 74, x + 40, y + 14), fill=(206, 172, 150, 255)); d.pieslice((x - 74, y + 14, x + 74, y + 270), 180, 360, fill=((34, 32, 44, 255), (120, 40, 48, 255))[i == 2]); d.line((x - 30, y - 30, x + 30, y - 40), fill=(150, 112, 98, 255), width=30)
        else:
            for i in range(6): d.line((280, 360 + i * 70, 770 - (i % 3) * 110, 306 + i * 70), fill=(116, 84, 84, 255), width=16)
            d.line((330, 560, 730, 500), fill=(150, 30, 40, 255), width=22)
    return draw4(f)


def petal():
    def f(d, im): d.polygon([(300, 820), (190, 520), (330, 230), (600, 190), (820, 380), (760, 640), (520, 800)], fill=(40, 6, 12, 255)); d.polygon([(326, 780), (232, 520), (352, 268), (590, 230), (776, 396), (720, 616), (508, 762)], fill=(182, 30, 46, 255)); d.polygon([(340, 700), (290, 500), (390, 310), (560, 270), (600, 420), (470, 600)], fill=(232, 82, 84, 255))
    return draw4(f)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2956.js 의 C 와 같다"""
    q = lambda *a: crop(z, *a)
    if z == 'ep1b01':
        return [brine(), wisp((26, 40, 46), 7, (8, 12, 16)), beam((178, 226, 236)), seal()], [fit(q(174, 0, 140, 212), base=True), fit(q(318, 0, 138, 202), base=True), fit(q(174, 214, 110, 138), base=True), fit(q(318, 204, 128, 162), base=True), fit(q(0, 230, 160, 154), base=True), M.drop(), spark((150, 226, 232)), spark((255, 206, 110)), shard((14, 24, 30), (48, 78, 86), (170, 214, 216)), feather()]
    if z == 'ep1b02':
        pile = q(16, 388, 154, 176)
        return [vinyl(), wisp((92, 78, 58), 5, (34, 28, 22)), beam((255, 226, 176)), thread((132, 116, 92), (196, 180, 150), (30, 26, 22))], [fit(pile, base=True), fit(whole(poly(pile, [(64, 0), (110, 0), (112, 30), (98, 40), (78, 41), (64, 32)]))), fit(q(138, 0, 112, 200), base=True), fit(q(172, 388, 180, 158), base=True), fit(q(138, 204, 200, 180), base=True), fit(q(172, 550, 100, 148), base=True), fit(q(0, 0, 134, 226), base=True), note(False), M.vial(), shard((74, 58, 44), (138, 112, 86), (206, 186, 152)), spark((255, 214, 140)), ash((150, 136, 118))]
    if z == 'ep1b03':
        ph = whole(poly(q(0, 0, 128, 212), [(50, 0), (60, 0), (95, 14), (95, 82), (80, 84), (46, 66), (46, 4)]))
        return [scales(), P.rift((112, 176, 184), (236, 252, 252)), beam((214, 236, 240)), wisp((78, 158, 104), 12, (14, 40, 30))], [serpent(), fit(q(132, 0, 100, 206), base=True), fit(ph), fit(poly(q(384, 320, 58, 88), [(0, 0), (58, 0), (58, 30), (40, 36), (8, 34), (0, 24)])), fit(q(32, 378, 76, 72), base=True), shard((66, 98, 112), (150, 188, 200), (246, 254, 255)), spark((190, 236, 236)), ash((58, 74, 66)), note(False), knife(), feather()]
    if z == 'ep1b04':
        return [gut(), wisp((132, 122, 58), 8, (40, 34, 18)), beam((255, 226, 168)), P.tube()], [fit(q(262, 388, 162, 104), base=True), knife(), pan(), plate(), plate(False), fit(q(0, 382, 86, 108), base=True), note(False), note(True), fit(q(0, 254, 114, 124), base=True), shard((150, 144, 134), (226, 220, 208), (255, 254, 248)), spark((255, 196, 110)), ash((112, 104, 84))]
    if z == 'ep1b05':
        cu = q(0, 0, 172, 270); hd = Clay()
        return [thread((186, 26, 46), (255, 132, 136), (38, 4, 12)), P.cloth((168, 26, 42), (74, 8, 20), (224, 84, 84)), beam((255, 176, 184)), wisp((214, 60, 96), 15, (60, 10, 30))], [fist(hd).image(.3, fill=(.55, .24, .3)), grin(0), grin(1), buried(fit(cloth(poly(cu, [(10, 30), (84, 58), (88, 92), (60, 130), (62, 160), (82, 224), (40, 206), (10, 196)])), base=True)), buried(fit(cloth(poly(cu, [(84, 58), (146, 84), (150, 260), (86, 226), (110, 200), (116, 150), (90, 96)])), base=True)), fit(q(268, 242, 66, 148), base=True), fit(whole(poly(q(268, 392, 70, 140), [(0, 0), (70, 0), (70, 40), (64, 72), (6, 72), (0, 40)])), base=True), fit(q(0, 274, 170, 168), base=True), petal(), shard((120, 90, 92), (222, 206, 200), (255, 250, 246)), spark((255, 120, 130)), feather()]
    raise SystemExit('모르는 지역: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['ep1b01', 'ep1b02', 'ep1b03', 'ep1b04', 'ep1b05']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=88, method=6); print(z, len(cells), os.path.getsize(p))
