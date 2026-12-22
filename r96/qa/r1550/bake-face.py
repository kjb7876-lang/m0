#!/usr/bin/env python3
"""R1550 환도 얼굴 그림 굽기. 눈·눈썹·앞머리는 이미 게임에 쓰는 칠한 컷인 원화(assets/r1244/eye-hwando.webp 네 칸: 고요·매서움·각성·반쯤 감음)를
얼굴 틀로 옮기고, 살빛 바탕은 붓결로 칠한다. 코·입·턱은 lower-face-src.webp(첫 판 얼굴 그림의 눈 아래만 DreamShaper 8 inpainting,
CreativeML OpenRAIL-M, 컨테이너에서 직접 돌려 다시 그림: seed 7, strength .8, 22단계)를 3D 코·입 굴곡 자리에 맞춰 입힌다. 감은 눈은 '반쯤 감음' 칸의 윗눈꺼풀을 끌어내려 만든다.
출력 assets/r1550/hwando-face.webp (1024², 2×2칸 = 고요 | 매서움 / 반쯤 | 감음).  python3 r96/qa/r1550/bake-face.py"""
import os
import numpy as np  # 굽기 도구 전용(CI 검사에서는 쓰지 않음)
from PIL import Image, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'runtime-text', 'assets')
N = 512
X0, X1, Y0, Y1 = -.066, .066, .028, .212            # bake-hood.mjs 격자와 같은 머리 좌표(m)
EYE_Y, EYE_X = .1595, .0300                          # 3D 눈두덩 가운데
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
    l -= .09 * (g(-.026, .095, .007, .018) + g(.026, .095, .007, .018)) + .07 * (g(-.036, .085, .012, .02) + g(.036, .085, .012, .02))                         # 팔자·뺨 패임
    n = Image.fromarray((rng.random((N // 4, N // 10)) * 255).astype('uint8')).resize((N, N), Image.BICUBIC)
    return l + (np.asarray(n) / 255 - .5) * .035                                               # 붓결

LOW = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lower-face-src.webp')).convert('L'), float) / 255
def lower(l, angry):
    """코·입·턱: 새 그림(LOW)을 3D 자리로 옮겨 입힌다. angry 면 입꼬리를 내리고 입술을 다문다."""
    H, W = LOW.shape; x, y = XX, YY; ax = np.abs(x)
    if angry:
        near = g(0, .083, .040, .016); y = y + near * (.0046 * np.clip(ax / .021, 0, 1.25) ** 2 - .0012)        # 입꼬리 아래로
        c = y - .0835; y = .0835 + c * (1 + .38 * g(0, .0835, .034, .011))                                    # 입술을 눌러 얇게
    #        턱밑   아랫입술 밑  입선   윗입술 위  콧구멍  콧대 위
    src = np.interp(y, [.028, .0705, .0830, .0920, .1115, .1420, .212], [.028, .0692, .0832, .0942, .1068, .1400, .212])
    k = 1 + .17 * ss(.098, .106, y) * ss(.150, .125, y)                                                         # 콧방울 폭을 3D 코에 맞춤
    a = bilinear(LOW, (x * k - X0) / (X1 - X0) * W - .5, (Y1 - src) / (Y1 - Y0) * H - .5)
    a = np.clip((a - .10) / .62, 0, 1); a = np.where(a > .60, .60 + (a - .60) * .45, a)                         # 번들거림 누름
    big = lambda q: np.asarray(Image.fromarray((np.clip(q, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(46)), float) / 255
    a = a + .75 * (big(l) - big(a)); m = ss(.052, .036, ax) * ss(.1480, .1330, YY) * ss(.036, .052, YY)
    l = l * (1 - m) + a * m
    l = l + .13 * g(0, .1005, .0085, .0060) * (l < .5)                                                         # 인중 그늘이 수염처럼 보이지 않게
    if angry: l = l - .07 * (g(-.0265, .092, .0045, .015) + g(.0265, .092, .0045, .015)) - .05 * g(0, .0715, .013, .003)  # 팔자·입 밑 힘
    lip = ss(.0225, .0165, ax) * ss(.0720, .0765, y) * ss(.0930, .0895, y)
    return l, np.clip(lip * .8, 0, 1)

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
    l = base(); l, lip = lower(l, angry)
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
