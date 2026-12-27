#!/usr/bin/env python3
"""R2961 5부 뒤 네 보스(망각 묘지기·대수문장 06·아르벨리아·세이렌) 장면의 그림 시트. 짜임은 R2960 과 같다(띠 넷 + 256px 칸 열둘).
영묘·비석·모래 기둥·서고·코어는 그 방에 이미 선 것(assets/r1740/atlas)이고, 명령선·쇠사슬·글줄·케이블·시곗바늘과 시계 파편·명령 고리·관문·멈춘 그림자·기록만 새로 빚는다. 스크립트로 만든 임시 그림이다.
쓰는 법: python3 r96/qa/r2961/stage-sheets.py [지역…]  (numpy 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2960', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2960'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, N, CELL, lerp, strip, done, wave, beam, wisp, fit, crop, draw4, shard, spark, whole, ash, thread, sand, slant = (getattr(R, k) for k in 'W H N CELL lerp strip done wave beam wisp fit crop draw4 shard spark whole ash thread sand slant'.split())
c, sm, X, Y, tube, Clay, noise, dome, BRASS, STONE, mid = (getattr(R, k) for k in 'c sm X Y tube Clay noise dome BRASS STONE mid'.split()); OUT = os.path.join(os.path.dirname(R.OUT), 'r2961'); IRON = c(84, 90, 108)


# ── 띠 ──
def order(core, glow, dark):
    """지우라는 명령의 줄: 팽팽한 가는 빛줄 하나에 작은 매듭이 일정하게 물려 있다"""
    im = strip(); d = ImageDraw.Draw(im)
    for w, col in ((92, dark), (58, glow), (26, lerp(glow, core, .7)), (10, core)): d.line((0, mid, W * 2, mid), fill=col + (255,), width=w)
    for i in range(12):
        x = i * W * 2 / 12 + 40; d.polygon([(x - 40, mid), (x, mid - 74), (x + 40, mid), (x, mid + 74)], fill=dark + (255,)); d.polygon([(x - 26, mid), (x, mid - 52), (x + 26, mid), (x, mid + 52)], fill=glow + (255,)); d.polygon([(x - 10, mid), (x, mid - 24), (x + 10, mid), (x, mid + 24)], fill=core + (255,))
    return done(im)


def chain():
    """쇠사슬: 굵은 쇠고리가 앞뒤로 번갈아 물린다"""
    im = strip(); d = ImageDraw.Draw(im); n = 12; L = W * 2 / n
    for i in range(n):
        x = i * L
        if i % 2: d.rounded_rectangle((x - 34, mid - 24, x + L + 34, mid + 24), 22, fill=(10, 10, 14, 255)); d.rounded_rectangle((x - 26, mid - 15, x + L + 26, mid + 15), 15, fill=(112, 116, 134, 255)); d.line((x - 10, mid - 8, x + L + 10, mid - 8), fill=(206, 210, 226, 255), width=7)
    for i in range(0, n, 2):
        x = i * L; d.rounded_rectangle((x - 22, mid - 70, x + L + 22, mid + 70), 62, outline=(10, 10, 14, 255), width=42); d.rounded_rectangle((x - 14, mid - 62, x + L + 14, mid + 62), 56, outline=(96, 100, 118, 255), width=26); d.arc((x - 10, mid - 58, x + L + 10, mid + 50), 190, 350, fill=(222, 226, 240, 255), width=9)
    return done(im)


def glyph():
    """명령문이 새겨진 놋쇠 띠: 검은 바탕에 끊긴 글줄이 호박빛으로 탄다"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(14); d.rectangle((0, mid - 84, W * 2, mid + 84), fill=(12, 9, 8, 255)); d.rectangle((0, mid - 54, W * 2, mid + 54), fill=(44, 30, 20, 255))
    for s in (-1, 1): d.line((0, mid + s * 66, W * 2, mid + s * 66), fill=(182, 138, 70, 255), width=22); d.line((0, mid + s * 66 - 5, W * 2, mid + s * 66 - 5), fill=(246, 214, 142, 255), width=6)
    x = 14
    while x < W * 2 - 70:
        u = r.choice((26, 44, 62)); d.rounded_rectangle((x, mid - 32, x + u, mid - 8), 6, fill=(255, 176, 74, 255)); d.rounded_rectangle((x, mid + 8, x + u * r.choice((.5, 1)), mid + 30), 6, fill=(255, 226, 160, 255)); x += u + 24
    return done(im)


def script_():
    """다시 적어 내려가는 최초명령: 사람 손으로 쓴 금빛 글줄"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(31); x, P = 0., []
    while x < W * 2 - 120:
        for _ in range(r.randint(2, 5)): a = r.uniform(26, 62); P.append([(x + t * 5.2, mid + math.sin(t * .9 + r.random()) * a * (1 if t % 5 else 1.35)) for t in range(12)]); x += 58
        x += 54
    for w, col in ((40, (60, 34, 12)), (24, (255, 190, 92)), (10, (255, 248, 222))):
        for q in P: d.line(q, fill=col + (255,), width=w, joint='curve')
    return done(im)


def cable():
    """노이론 케이블: 굵은 검은 관 세 가닥이 묶여 있고 그 사이로 청록 신호가 샌다"""
    im = strip(); d = ImageDraw.Draw(im); d.line((0, mid, W * 2, mid), fill=(8, 10, 14, 255), width=168)
    for y, w in ((-46, 54), (44, 54), (0, 62)): d.line((0, mid + y, W * 2, mid + y), fill=(12, 14, 20, 255), width=w + 16); d.line((0, mid + y, W * 2, mid + y), fill=(66, 72, 90, 255), width=w); d.line((0, mid + y - 14, W * 2, mid + y - 14), fill=(138, 146, 170, 255), width=10)
    for y in (-22, 24): d.line((0, mid + y, W * 2, mid + y), fill=(20, 92, 104, 255), width=15); d.line((0, mid + y, W * 2, mid + y), fill=(120, 244, 246, 255), width=7)
    for i in range(6): x = i * W * 2 / 6 + 60; d.rounded_rectangle((x, mid - 92, x + 66, mid + 92), 12, fill=(12, 10, 10, 255)); d.rounded_rectangle((x + 9, mid - 80, x + 57, mid + 80), 9, fill=(176, 138, 72, 255)); d.rectangle((x + 9, mid - 60, x + 57, mid - 34), fill=(246, 216, 146, 255))
    return done(im)


def needle():
    """거대한 시곗바늘의 몸: 가운데 골이 선 놋쇠 날. 자루에서 끝으로 가늘어지는 것은 띠의 폭이 맡는다"""
    im = strip(); d = ImageDraw.Draw(im)
    for a, w, col in ((0, 176, (12, 9, 8)), (-36, 72, (224, 184, 104)), (36, 72, (122, 86, 42)), (0, 12, (255, 244, 208)), (-68, 9, (255, 236, 182))): d.line((0, mid + a, W * 2, mid + a), fill=col + (255,), width=w)
    return done(im)


# ── 빚은 것 ──
def dial(k):
    """기억의 파편 셋. 0 = 금 간 거울 조각(흰 글자판의 눈금이 비친다), 1 = 찢긴 사진(창가의 두 사람), 2 = 길쭉한 유리 가시. 테두리 장식 없이 깨지고 찢긴 결만 있다"""
    INK = (18, 14, 30, 255)
    if k == 1:
        def f(d, im):
            r = random.Random(41); edge = lambda a, b, n, z: [(a[0] + (b[0] - a[0]) * t / n + r.uniform(-z, z), a[1] + (b[1] - a[1]) * t / n + r.uniform(-z, z)) for t in range(n)]
            q = edge((250, 214), (742, 150), 3, 4) + edge((742, 150), (852, 520), 9, 26) + edge((852, 520), (640, 866), 10, 30) + edge((640, 866), (214, 770), 4, 6) + edge((214, 770), (250, 214), 3, 4); g = [((x - 530) * .86 + 530, (y - 500) * .86 + 500) for x, y in q]
            d.polygon(q, fill=(236, 232, 240, 255)); d.line(q + q[:2], fill=INK, width=26, joint='curve'); m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(g, fill=255); ph = Image.new('RGBA', im.size, (74, 76, 104, 255)); e = ImageDraw.Draw(ph)
            e.polygon([(300, 260), (700, 214), (712, 560), (306, 588)], fill=(196, 202, 226, 255)); [e.line(L, fill=(58, 58, 84, 255), width=20) for L in ([(502, 230), (508, 580)], [(300, 420), (708, 392)])]
            for x, y, z in ((430, 420, 1.), (590, 500, .74)): e.ellipse((x - 58 * z, y - 74 * z, x + 58 * z, y + 62 * z), fill=(34, 32, 52, 255)); e.polygon([(x - 120 * z, 900), (x - 96 * z, y + 120 * z), (x - 30 * z, y + 62 * z), (x + 30 * z, y + 62 * z), (x + 96 * z, y + 120 * z), (x + 120 * z, 900)], fill=(34, 32, 52, 255))
            im.paste(ph, (0, 0), m); d.line([(300, 640), (470, 560), (600, 610), (820, 480)], fill=(238, 234, 242, 255), width=11)
        return draw4(f)
    Q = ([(196, 300), (470, 128), (610, 196), (842, 168), (806, 420), (872, 566), (690, 742), (540, 716), (424, 884), (300, 700), (244, 520)], None, [(352, 860), (316, 610), (388, 470), (352, 300), (560, 92), (612, 380), (686, 520), (598, 660), (560, 930)])[k]; o = ((590, 380), None, (500, 540))[k]

    def f(d, im):
        r = random.Random(7 + k); n = len(Q)
        for i in range(n): d.polygon([Q[i], Q[(i + 1) % n], o], fill=lerp((72, 84, 138), (206, 218, 246), (.14, .72, .4, .95, .3, .62, .1, .84, .24, .5, .7)[i]) + (255,))
        if k == 0:  # 유리에 비친 멈춘 시각: 눈금 몇과 바늘 둘
            for a in range(8): t = -2.7 + a * .42; d.line([(520 + math.cos(t) * u, 470 + math.sin(t) * u) for u in (196, 240)], fill=(30, 28, 56, 255), width=20)
            d.line([(520, 470), (600, 300)], fill=(30, 28, 56, 255), width=22); d.line([(520, 470), (400, 520)], fill=(30, 28, 56, 255), width=26)
        for i in range(n):
            if r.random() < .8: u = r.uniform(.3, .6); h = ((o[0] * (1 - u) + Q[i][0] * u) + r.uniform(-34, 34), (o[1] * (1 - u) + Q[i][1] * u) + r.uniform(-34, 34)); d.line([o, h, Q[i]], fill=(244, 248, 255, 255), width=9, joint='curve')
        d.line(Q + Q[:2], fill=INK, width=30, joint='curve'); [d.line([Q[i], Q[i + 1]], fill=(250, 252, 255, 255), width=12) for i in range(0, n - 1, 2)]
    return draw4(f)


def ring():
    """명령 고리: 어른 몸통만 한 쇠고리에 놋쇠 못이 박히고 안쪽으로 가시가 돋았다. 아래에 맞물린 자물통"""
    o = Clay(); r = np.hypot(X, Y + .06); a = np.arctan2(Y + .06, X); d = np.abs(r - .68) / .17; o.add(.3 + .2 * dome(d), sm(1, .93, d), IRON * (.8 + .5 * noise(4, 6)[..., None])); o.paint(sm(.34, .2, d), c(38, 28, 24)); k = np.abs(((a / math.tau * 18) % 1) - .5); o.light(sm(.3, .22, k) * sm(.3, .14, d), c(255, 150, 50)); o.paint(sm(.3, .22, k) * sm(.3, .14, d), c(255, 206, 122))
    for i in range(6): b = i * math.tau / 6 + .26; e = np.hypot(X - math.cos(b) * .84, Y + .06 - math.sin(b) * .84) / .1; o.add(.42 + .1 * dome(e), sm(1, .9, e), BRASS)
    q = np.maximum(np.abs(X) / .25, np.abs(Y - .72) / .21); o.add(.56 + .1 * dome(q), sm(1, .95, q), BRASS * .95); h = np.maximum(np.hypot(X, Y - .69) / .07, 0); o.paint(np.maximum(sm(1, .8, h), sm(.03, .02, np.abs(X)) * sm(.68, .7, Y) * sm(.84, .82, Y)), c(20, 14, 12)); return o.image(.7)


def frame():
    """붕괴 의식장의 문틀: 무거운 돌기둥 둘과 상인방. 상인방에 명령문이 새겨지고 안은 캄캄하다"""
    o = Clay(); n = noise(9, 7, 3)[..., None]; hole = sm(.5, .47, np.abs(X)) * sm(-.56, -.53, Y); m = sm(.92, .9, np.abs(X)) * sm(-.94, -.92, Y); o.add(.2, m, c(7, 7, 11)); side = m * (1 - hole); e = np.maximum(np.abs(np.abs(X) - .7) / .24, 0); o.add(.32 + .1 * dome(e), side, STONE * (.55 + n * .75)); q = np.maximum(np.abs(X) / .95, np.abs(Y + .76) / .2); o.add(.44 + .06 * dome(q), sm(1, .97, q), STONE * (.62 + n * .7)); o.paint(sm(1, .95, np.maximum(np.abs(X) / .74, np.abs(Y + .76) / .1)), c(26, 22, 26)); r = random.Random(8); x = -.68
    while x < .6: u = r.uniform(.05, .13); z = np.maximum(np.abs(X - x - u / 2) / (u / 2), np.abs(Y + .76) / .045); o.paint(sm(1, .8, z), c(255, 206, 122)); o.light(sm(1, .7, z) * .8, c(220, 120, 30)); x += u + .05
    for s in (-1, 1):
        for y in (-.3, .1, .5): z = np.maximum(np.abs(X - s * .71) / .24, np.abs(Y - y) / .03); o.paint(sm(1, .8, z), c(40, 40, 50))
    o.paint(sm(.02, .005, np.abs(noise(21, 5, 2) - .5)) * side, c(28, 28, 36), .8); return o.image(.3, base=True)


def door():
    """문짝 하나: 검은 쇠판에 놋쇠 띠 셋, 맞물리는 쪽(오른쪽)에 손잡이"""
    o = Clay(); q = np.maximum(np.abs(X) / .31, np.abs(Y) / .97); m = sm(1, .98, q); o.add(.2 + .05 * dome(q), m, IRON * (.5 + .7 * noise(17, 6)[..., None])); o.paint(sm(.88, .92, q) * m, c(42, 44, 56))
    for y in (-.62, 0, .62): e = np.abs(Y - y) / .085; o.add(.3 + .05 * dome(e), sm(1, .9, e) * sm(.295, .28, np.abs(X)), BRASS * .9); [o.add(.4, sm(1, .8, np.hypot(X - x, Y - y) / .035), c(236, 212, 158)) for x in (-.22, -.06, .1)]
    r = np.abs(np.hypot(X - .17, Y - .24) - .08) / .035; o.add(.46 + .06 * dome(r), sm(1, .85, r), c(214, 178, 104)); return o.image(.4, base=True)


def shade(k):
    """움직이다 멈춘 그림자: 긴 옷자락의 사람. 0 = 한 발을 내딛던 채, 1 = 팔을 뻗으며 몸을 날리는 채. 가장자리만 식은 장밋빛"""
    def limb(d, P, w0, w1):
        for i in range(61):
            t = i / 60; u = t * (len(P) - 1); j = min(int(u), len(P) - 2); f = u - j; x, y = (P[j][q] + (P[j + 1][q] - P[j][q]) * f for q in (0, 1)); w = (w0 + (w1 - w0) * t) / 2; d.ellipse((x - w, y - w, x + w, y + w), fill=255)
    m = Image.new('L', (1024, 1024)); d = ImageDraw.Draw(m)
    if k == 0:
        d.ellipse((462, 74, 566, 206), fill=255); limb(d, [(500, 96), (440, 170), (424, 300), (372, 400)], 92, 14); limb(d, [(512, 190), (508, 262)], 44, 60)
        d.polygon([(448, 250), (574, 250), (598, 330), (560, 440), (600, 600), (700, 800), (640, 850), (560, 800), (480, 880), (380, 830), (268, 900), (344, 700), (440, 470), (430, 330)], fill=255)
        limb(d, [(580, 300), (668, 420), (752, 470)], 48, 26); limb(d, [(446, 300), (380, 440), (396, 560)], 46, 24); limb(d, [(752, 470), (800, 456)], 24, 8); limb(d, [(752, 472), (796, 490)], 18, 7); limb(d, [(620, 780), (690, 900), (752, 922)], 54, 26); limb(d, [(360, 820), (300, 920), (344, 946)], 48, 24)
        folds = [[(520, 330), (510, 560), (470, 840)], [(548, 430), (590, 640), (610, 800)], [(470, 470), (410, 680), (330, 850)]]; eye = ((500, 140), (540, 142))
    else:
        d.ellipse((676, 170, 784, 292), fill=255); limb(d, [(700, 186), (600, 178), (480, 210), (372, 180)], 96, 12); limb(d, [(706, 270), (664, 322)], 46, 64)
        d.polygon([(640, 280), (730, 360), (690, 460), (560, 540), (470, 640), (300, 720), (250, 660), (130, 690), (190, 590), (90, 540), (260, 470), (420, 400), (540, 310)], fill=255)
        limb(d, [(700, 340), (820, 350), (930, 300)], 50, 26); limb(d, [(930, 300), (982, 268)], 22, 8); limb(d, [(930, 304), (984, 306)], 18, 7); limb(d, [(930, 308), (972, 340)], 16, 6); limb(d, [(680, 430), (780, 500), (870, 486)], 46, 24); limb(d, [(560, 560), (600, 720), (520, 850)], 56, 24); limb(d, [(260, 640), (150, 760), (70, 780)], 48, 20)
        folds = [[(650, 380), (480, 500), (290, 600)], [(600, 340), (420, 450), (200, 540)], [(620, 480), (500, 600), (360, 680)]]; eye = ((736, 226), (770, 224))
    m = m.filter(ImageFilter.GaussianBlur(11)).point(lambda v: 255 if v > 118 else 0); im = Image.new('RGBA', m.size); G = lambda w: m.filter(ImageFilter.GaussianBlur(w)).point(lambda v: min(255, int(v * 7)))
    for w, col in ((15, (20, 10, 18)), (7, (206, 122, 154))): im.paste(col + (255,), (0, 0), G(w))
    im.paste((17, 11, 20, 255), (0, 0), m); L = Image.new('RGBA', m.size); e = ImageDraw.Draw(L)
    for F in folds: e.line([tuple((1 - t) ** 2 * F[0][q] + 2 * t * (1 - t) * F[1][q] + t * t * F[2][q] for q in (0, 1)) for t in [i / 24 for i in range(25)]], fill=(92, 52, 78, 255), width=15, joint='curve')
    im = Image.alpha_composite(im, L.filter(ImageFilter.GaussianBlur(5))); e = ImageDraw.Draw(im)
    for x, y in eye: e.ellipse((x - 11, y - 6, x + 11, y + 6), fill=(255, 210, 224, 255))
    return fit(im)


def record(k):
    """기록 한 장. 0 = 아직 남은 기록(창밖을 보던 오후와 글줄), 1 = 지워져 가는 기록"""
    def f(d, im):
        q = [(206, 190), (800, 150), (846, 822), (238, 872)]; d.polygon([(x + (-18 if x < 500 else 18), y + (-18 if y < 500 else 18)) for x, y in q], fill=(24, 16, 20, 255)); d.polygon(q, fill=((248, 238, 214), (206, 200, 206))[k] + (255,)); L = lambda u, v: (q[0][0] + (q[1][0] - q[0][0]) * u + (q[3][0] - q[0][0]) * v, q[0][1] + (q[1][1] - q[0][1]) * u + (q[3][1] - q[0][1]) * v)
        d.polygon([L(.1, .07), L(.9, .07), L(.9, .42), L(.1, .42)], fill=((236, 186, 116), (176, 170, 180))[k] + (255,)); d.polygon([L(.1, .3), L(.4, .22), L(.9, .34), L(.9, .42), L(.1, .42)], fill=((132, 146, 96), (152, 146, 158))[k] + (255,)); [d.line((L(u, .07), L(u, .42)), fill=(96, 62, 44, 255) if k == 0 else (134, 126, 138, 255), width=15) for u in (.1, .5, .9)]; d.line((L(.1, .07), L(.9, .07), L(.9, .42), L(.1, .42), L(.1, .07)), fill=(96, 62, 44, 255) if k == 0 else (134, 126, 138, 255), width=17)
        for i in range(6): d.line([L(.1 + j * .1, .52 + i * .074 + .008 * math.sin(j * 2 + i)) for j in range((9, 8, 9, 7, 9, 5)[i])], fill=(82, 62, 70, 255) if k == 0 else (172, 162, 172, 255), width=16, joint='curve')
        if k: d.line([L(.02, .2), L(.36, .5), L(.98, .82)], fill=(216, 74, 110, 255), width=26)
    return draw4(f)


def spade():
    """시곗바늘 끝의 마름모 날"""
    o = Clay(); e = np.abs(X) / .5 + np.abs(Y) / .94; h = np.abs(X) / .24 + np.abs(Y) / .5; m = sm(1, .97, e) * sm(.92, .96, h); o.add(.3 + .14 * dome(e), m, BRASS * (.86 + .3 * noise(5, 6)[..., None])); o.paint(sm(.9, .98, e) * m, c(255, 246, 214)); o.paint(sm(.05, .02, np.abs(h - 1.02)) * m, c(70, 46, 22)); o.paint(sm(0, .03, X) * m, c(120, 84, 42), .45); return o.image(.7, key=(1., .95, .84))


def clock():
    """멈춘 시계: 놋쇠 테에 흰 글자판, 바늘 둘"""
    o = Clay(); e = np.hypot(X, Y) / .8; a = np.arctan2(Y, X); o.add(.2 + .16 * dome(e), sm(1, .98, e), BRASS); o.add(.6, sm(.84, .82, e), c(238, 232, 214)); o.paint(sm(.07, .03, np.abs(((a / math.tau * 12) % 1) - .5)) * sm(.6, .63, e) * sm(.79, .76, e), c(34, 28, 32)); [o.paint(sm(1, .7, tube([(0, 0), P], .05, .02)[0]), c(26, 20, 24)) for P in ((.02, -.5), (.3, .16))]; o.add(.7, sm(1, .8, np.hypot(X, Y) / .07), BRASS); return o.image(.7)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2961.js 의 C 와 같다"""
    q = lambda *a: fit(whole(crop(z, *a)), base=True); grain, gold = shard((10, 9, 14), (46, 42, 56), (128, 120, 144)), spark((255, 206, 120)); slab = shard((26, 28, 36), (96, 100, 116), (176, 180, 196))
    if z == 'kair09': return [order((248, 240, 255), (156, 118, 206), (28, 16, 44)), wisp((112, 116, 140), 7, (20, 22, 32)), beam((214, 204, 255)), thread((214, 160, 74), (255, 246, 214), (60, 38, 14))], [q(0, 0, 265, 316), q(265, 8, 102, 268), q(366, 8, 148, 226), q(0, 318, 122, 140), q(116, 318, 116, 140), q(0, 456, 116, 122), q(268, 278, 58, 142), dial(0), dial(1), spark((196, 170, 255)), dial(2), ash((104, 104, 122))]
    if z == 'kair10': return [sand(12), chain(), beam((255, 204, 122)), glyph()], [slant(frame()), slant(door()), ring(), q(0, 0, 192, 346), q(192, 0, 124, 252), q(396, 0, 116, 184), q(192, 254, 202, 232), q(394, 192, 46, 152), grain, gold, ash((96, 88, 92)), slant(door().transpose(Image.FLIP_LEFT_RIGHT))]
    if z == 'kair02': return [order((255, 240, 246), (214, 96, 136), (54, 14, 30)), thread((214, 160, 74), (255, 246, 214), (60, 38, 14)), beam((255, 222, 166)), script_()], [q(0, 0, 178, 296), q(400, 8, 134, 208), q(400, 216, 72, 216), q(0, 294, 134, 158), shade(0), shade(1), record(0), record(1), q(180, 0, 220, 234), spark((255, 196, 214)), shard((40, 26, 32), (206, 190, 176), (252, 244, 226)), q(472, 214, 102, 192)]
    if z == 'kair03': return [sand(17), cable(), beam((138, 236, 240)), needle()], [q(0, 0, 266, 318), q(264, 0, 216, 280), q(488, 0, 46, 152), q(0, 318, 206, 168), spade(), q(0, 488, 94, 134), clock(), q(98, 528, 196, 122), grain, spark((150, 240, 244)), ash((96, 96, 108)), gold]
    raise SystemExit('모르는 지역: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['kair09', 'kair10', 'kair02', 'kair03']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
