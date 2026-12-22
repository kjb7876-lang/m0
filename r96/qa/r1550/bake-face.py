#!/usr/bin/env python3
"""R1550 환도 얼굴 그림 굽기. 눈·눈썹·앞머리는 이미 게임에 쓰는 칠한 컷인 원화(assets/r1244/eye-hwando.webp 네 칸: 고요·매서움·각성·반쯤 감음)를
얼굴 틀로 옮기고, 살빛 바탕·코 그늘·입만 붓결로 칠한다. 감은 눈은 '반쯤 감음' 칸의 윗눈꺼풀을 끌어내려 만든다.
출력 assets/r1550/hwando-face.webp (1024², 2×2칸 = 고요 | 매서움 / 반쯤 | 감음).  python3 r96/qa/r1550/bake-face.py"""
import os
import numpy as np  # 굽기 도구 전용(CI 검사에서는 쓰지 않음)
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'runtime-text', 'assets')
N = 512
X0, X1, Y0, Y1 = -.066, .066, .028, .212            # bake-hood.mjs 격자와 같은 머리 좌표(m)
EYE_Y, EYE_X = .1595, .0300                          # 3D 눈두덩 가운데
MOUTH_Y, NOSE_Y = .0815, .117
SRC = Image.open(os.path.join(R, 'r1244', 'eye-hwando.webp')).convert('L')
CW, CH = 1280, 320
IRIS = {0: ((407, 156), (892, 161)), 1: ((407, 163), (892, 166)), 3: ((418, 175), (888, 176))}
xs = X0 + (np.arange(N) + .5) / N * (X1 - X0); ys = Y1 - (np.arange(N) + .5) / N * (Y1 - Y0)
XX, YY = np.meshgrid(xs, ys)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
g = lambda cx, cy, sx, sy: np.exp(-((XX - cx) / sx) ** 2 - ((YY - cy) / sy) ** 2)
rng = np.random.default_rng(1550)

def ramp(l):  # 먹 → 그늘진 살 → 볕 든 살
    k = np.array([0, .16, .42, .70, 1.0]); c = np.array([[14, 10, 11], [48, 35, 33], [102, 84, 77], [160, 137, 125], [214, 196, 181]]) / 255
    return np.stack([np.interp(l, k, c[:, i]) for i in range(3)], -1)

def bilinear(a, x, y):
    h, w = a.shape; x = np.clip(x, 0, w - 1.001); y = np.clip(y, 0, h - 1.001); i = x.astype(int); j = y.astype(int); u = x - i; v = y - j
    return a[j, i] * (1 - u) * (1 - v) + a[j, i + 1] * u * (1 - v) + a[j + 1, i] * (1 - u) * v + a[j + 1, i + 1] * u * v

def base():
    l = np.full((N, N), .45)
    l += .15 * g(-.002, .135, .009, .03) + .10 * g(-.002, .122, .010, .008)                      # 콧대·코끝 볕
    l += .07 * g(-.034, .118, .018, .018) + .04 * g(.034, .118, .018, .018)                      # 광대
    l += .07 * g(0, .052, .018, .011)                                                          # 턱
    l -= .24 * ss(.140, .200, YY)                                                              # 두건 그늘
    l -= .20 * ss(.026, .060, np.abs(XX)) + .08 * ss(.0, .05, XX)                              # 옆얼굴(빛은 왼쪽 위)
    l -= .10 * g(.0125, .135, .007, .026) + .22 * g(0, .1095, .0135, .0042)                      # 코 옆·코밑
    l -= .30 * (g(-.0068, .1140, .0036, .0020) + g(.0062, .1140, .0036, .0020)) + .10 * (g(-.0150, .1185, .0022, .006) + g(.0145, .1185, .0022, .006))                 # 콧구멍
    l -= .09 * (g(-.026, .095, .007, .018) + g(.026, .095, .007, .018)) + .07 * (g(-.036, .085, .012, .02) + g(.036, .085, .012, .02))                         # 팔자·뺨 패임
    n = Image.fromarray((rng.random((N // 4, N // 10)) * 255).astype('uint8')).resize((N, N), Image.BICUBIC)
    return l + (np.asarray(n) / 255 - .5) * .035                                               # 붓결

def mouth(l, angry):
    k = 3; im = Image.new('L', (N * k, N * k), 0); d = ImageDraw.Draw(im); lo = Image.new('L', im.size, 0); e = ImageDraw.Draw(lo)
    w = .0215 if not angry else .0205; px = lambda x, y: ((x - X0) / (X1 - X0) * N * k, (Y1 - y) / (Y1 - Y0) * N * k)
    t = np.linspace(-1, 1, 61); dip = .0016 if not angry else .0034
    line = [(q * w, MOUTH_Y - dip * q * q + .0009 * np.exp(-(q / .16) ** 2) * -1 + .0007 * np.exp(-((abs(q) - .3) / .2) ** 2)) for q in t]
    for a, b, q in zip(line, line[1:], t): d.line([px(*a), px(*b)], fill=255, width=int((3.6 if angry else 3.0) * k * (1 - .6 * abs(q)) + k))
    up = line + [(q * w, MOUTH_Y + (.0052 if not angry else .0036) * (1 - q * q) ** .7 - dip * q * q - .0010 * np.exp(-(q / .13) ** 2)) for q in t[::-1]]
    dn = line + [(q * w * .84, MOUTH_Y - (.0072 if not angry else .0052) * (1 - q * q) ** .6 - dip * q * q) for q in t[::-1]]
    e.polygon([px(*p) for p in up], fill=255); hi = Image.new('L', im.size, 0); ImageDraw.Draw(hi).polygon([px(*p) for p in dn], fill=255)
    f = lambda i, r: np.asarray(i.filter(ImageFilter.GaussianBlur(r * k)).resize((N, N), Image.LANCZOS)) / 255.
    ln, upm, dnm = f(im, .7), f(lo, 1.6), f(hi, 2.2)
    l = l - .13 * upm - .03 * dnm + .06 * g(-.003, MOUTH_Y - .0045, .008, .002) - .10 * g(0, MOUTH_Y - .0125, .014, .003)
    if angry: l -= .06 * (g(-.0255, .081, .0055, .013) + g(.0255, .081, .0055, .013)) + .06 * g(0, .0925, .020, .0035)
    return l * (1 - ln * .86) + .05 * ln, np.clip(upm + dnm * .8, 0, 1)

def eyes(cell, closed=False):
    c = np.asarray(SRC.crop(((cell % 2) * CW, cell // 2 * CH, (cell % 2 + 1) * CW, (cell // 2 + 1) * CH)), float) / 255
    (lx, ly), (rx, ry) = IRIS[cell]; s = (rx - lx) / (2 * EYE_X)
    sx = lx + (XX + EYE_X) * s; sy = ly + (ry - ly) * (XX + EYE_X) / (2 * EYE_X) - (YY - EYE_Y) * s
    if closed:  # 윗눈꺼풀 선(동공 위)을 아래 속눈썹까지 끌어내림: 사이의 눈알은 접혀 사라진다
        for cx, cy in IRIS[cell]:
            w = np.exp(-((sx - cx) / 105) ** 4); top, bot = cy - 24, cy + 25
            y = sy; lid = np.interp(y, [top - 34, bot], [top - 34, top]); below = y
            sy = np.where((y > top - 34) & (y < bot), y + (lid - y) * w, below)
    a = bilinear(c, sx, sy)
    a = np.clip((a - .045) / .50, 0, 1) ** .74                                                 # 어두운 원화를 얼굴 밝기로
    hood = np.minimum(ss(0, 70, 930 + sy * 1.15 - sx), ss(0, 70, sx - (330 - sy * 2.3)))         # 원화의 두건 천은 뺀다
    return a, sy, hood

def frame(cell, closed=False, angry=False):
    l = base(); l, lip = mouth(l, angry)
    a, sy, hood = eyes(cell, closed)
    ax = np.abs(XX)
    # 원화의 큰 밝기 차이(콧등 빛·눈 밑)는 바탕에 맞추고 눈·눈썹·머리카락 결만 가져온다
    big = lambda q: np.asarray(Image.fromarray((np.clip(q, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(42)), float) / 255
    a = np.clip(a + .62 * (big(l) - big(a)), 0, 1)
    m = ss(.060, .046, ax) * ss(.1330, .1530, YY) * hood                                        # 눈 띠: 옆·아래는 살에 넓게 녹임, 위는 앞머리까지
    m = np.clip(m, 0, 1); over = sy < 0
    a = np.where(over, a * np.clip(1 + sy / 60, .35, 1), a)
    l = l * (1 - m) + a * m
    # 눈 또렷이: 흰자·동공 대비(작은 화면용)
    if not closed:
        for q in (-1, 1):
            w = g(q * EYE_X, EYE_Y, .0125, .0058); l = l + w * (l - .30) * .55
            l = l + g(q * EYE_X + (-.0022), EYE_Y + .0026, .0013, .0015) * .55                 # 눈빛 한 점
    rgb = ramp(np.clip(l, 0, 1)); rgb = rgb * (1 - lip[..., None] * np.array([.02, .13, .12]))
    al = ss(.0655, .054, ax + .010 * ss(.09, .04, YY)) * ss(.029, .044, YY) * .97
    return Image.fromarray((np.dstack([np.clip(rgb, 0, 1), al]) * 255 + .5).astype('uint8'), 'RGBA').filter(ImageFilter.UnsharpMask(1.2, 60, 0))

def main():
    out = Image.new('RGBA', (N * 2, N * 2))
    for i, f in enumerate([frame(0), frame(1, angry=True), frame(3), frame(3, closed=True)]): out.paste(f, (i % 2 * N, i // 2 * N))
    os.makedirs(os.path.join(R, 'r1550'), exist_ok=True); p = os.path.join(R, 'r1550', 'hwando-face.webp'); out.save(p, quality=88, method=6, exact=True); print(p, os.path.getsize(p))
main()
