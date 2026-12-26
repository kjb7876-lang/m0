#!/usr/bin/env python3
"""R2960 5부 앞 다섯 보스(과로의 수문장·대수문장 01·02·04·05) 장면의 그림 시트. 짜임은 R2959 와 같다(띠 넷 + 256px 칸 열둘).
관문·수문장 석상·나무·용광로·신경 다발은 그 방에 이미 선 것(assets/r1740/atlas)이고, 모래·동력 줄·규칙의 띠·배관·신경과 진자·편지·신경 끝만 새로 빚는다. 스크립트로 만든 임시 그림이다.
쓰는 법: python3 r96/qa/r2960/stage-sheets.py [지역…]  (numpy 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2958', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2958'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, N, CELL, lerp, strip, done, wave, beam, wisp, fit, crop, draw4, shard, spark, whole, ash, thread = (getattr(R, k) for k in 'W H N CELL lerp strip done wave beam wisp fit crop draw4 shard spark whole ash thread'.split())
c, g, sm, X, Y, S, tube, Clay, noise, blur, dome, limbs = (getattr(R, k) for k in 'c g sm X Y S tube Clay noise blur dome limbs'.split()); BLUR = ImageFilter.GaussianBlur; OUT = os.path.join(os.path.dirname(R.OUT), 'r2960'); BRASS = c(190, 152, 82); STONE = c(118, 120, 134)
mid = H * N / 2


# ── 띠 ──
def sand(seed=3):
    """흘러가는 검은 모래: 먹빛 결이 여러 갈래로 쓸리고, 그 속에 빼앗긴 시간이 금빛 낟알로 남아 있다"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(seed); T = lambda x, s: mid + s * (62 + wave(x, 4, .6) * 14 + wave(x, 9, 1.4) * 8)
    d.polygon([(x, T(x, -1)) for x in range(0, W * 2 + 1, 10)] + [(x, T(x, 1)) for x in range(W * 2, -1, -10)], fill=(9, 8, 12, 245))
    for i in range(13): y = (i - 6) * 9.6; k, p = r.randint(2, 5), r.random() * 6.3; d.line([(x, mid + y + wave(x, k, p) * 13) for x in range(0, W * 2 + 1, 12)], fill=lerp((22, 20, 28), (98, 92, 106), r.random() ** 1.6) + (255,), width=r.choice((5, 7, 10)), joint='curve')
    for _ in range(620):  # 가장자리에서 흩어지는 낟알
        x = r.randrange(W * 2); s = r.choice((-1, 1)); y = mid + s * abs(r.gauss(48, 26)); q = r.uniform(2.4, 6); d.ellipse((x - q, y - q, x + q, y + q), fill=r.choice(((12, 11, 15), (30, 27, 36), (84, 78, 92))) + (255,))
    for _ in range(74): x = r.randrange(W * 2); y = mid + r.gauss(0, 34); q = r.uniform(3.4, 7); d.ellipse((x - q * 1.7, y - q, x + q * 1.7, y + q), fill=r.choice(((255, 214, 128), (255, 240, 196), (232, 168, 78))) + (255,))
    return done(im)


def link():
    """수문장 사이의 동력 연결: 놋쇠 마디가 물린 굵은 관, 그 안으로 호박빛이 끊기지 않고 흐른다"""
    im = strip(); d = ImageDraw.Draw(im)
    for a, w, col in ((0, 132, (14, 10, 8)), (0, 108, (74, 54, 34)), (-30, 26, (176, 138, 82)), (0, 58, (30, 14, 6)), (0, 42, (255, 140, 40)), (0, 18, (255, 236, 176))): d.line((0, mid + a, W * 2, mid + a), fill=col + (255,), width=w)
    for i in range(8):
        x = i * W * 2 / 8 + 20; d.rounded_rectangle((x, mid - 86, x + 92, mid + 86), 16, fill=(14, 10, 8, 255)); d.rounded_rectangle((x + 9, mid - 76, x + 83, mid + 76), 12, fill=(150, 112, 58, 255)); d.rectangle((x + 9, mid - 62, x + 83, mid - 30), fill=(232, 198, 124, 255)); d.rectangle((x + 9, mid + 34, x + 83, mid + 64), fill=(84, 58, 32, 255)); d.line((x + 46, mid - 72, x + 46, mid + 72), fill=(40, 26, 14, 255), width=8)
    return done(im)


def rule():
    """명령의 경계: 흰 눈금이 촘촘한 띠, 켜짐과 꺼짐이 칸마다 번갈아 든다"""
    im = strip(); d = ImageDraw.Draw(im); d.rectangle((0, mid - 74, W * 2, mid + 74), fill=(14, 16, 26, 235))
    for y in (-66, 66): d.line((0, mid + y, W * 2, mid + y), fill=(226, 222, 250, 255), width=13)
    for i in range(32):
        x = i * W * 2 / 32; d.line((x + 6, mid - 60, x + 6, mid - (6 if i % 4 == 0 else 32)), fill=(226, 222, 250, 255), width=11 if i % 4 == 0 else 7)
        if i % 4 == 1: d.rounded_rectangle((x + 14, mid - 12, x + 128, mid + 40), 20, fill=((178, 150, 255) if i % 8 == 1 else (50, 48, 78)) + (255,)); d.ellipse(((x + 84, mid - 8, x + 128, mid + 36) if i % 8 == 1 else (x + 14, mid - 8, x + 58, mid + 36)), fill=(250, 246, 255, 255) if i % 8 == 1 else (120, 116, 150, 255))
    return done(im)


def vine():
    """시간의 숲의 덩굴: 비틀린 나무 줄기 셋이 꼬이고 이끼가 얹혔다"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(6)
    for w, k in ((62, 0), (40, 1), (12, 2)):
        for p in (0, 2.1, 4.2): d.line([(x, mid + wave(x, 5, p) * 40 - (12 if k == 2 else 0)) for x in range(0, W * 2 + 1, 12)], fill=((12, 10, 10), (74, 66, 62), (158, 146, 132))[k] + (255,), width=w, joint='curve')
    for _ in range(46): x = r.randrange(W * 2); y = mid + wave(x, 5, r.choice((0, 2.1, 4.2))) * 40 - 22; q = r.uniform(9, 20); d.ellipse((x - q * 1.5, y - q * .7, x + q * 1.5, y + q * .7), fill=lerp((52, 74, 46), (142, 168, 104), r.random()) + (255,))
    return done(im)


def pipe():
    """공방의 배관: 검은 쇠관에 놋쇠 이음매, 유리창 너머로 검은 모래와 금빛 낟알이 지나간다"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(9)
    for a, w, col in ((0, 150, (8, 9, 12)), (0, 126, (58, 62, 76)), (-36, 24, (150, 158, 178)), (46, 22, (30, 32, 42))): d.line((0, mid + a, W * 2, mid + a), fill=col + (255,), width=w)
    for i in range(4):
        x0 = i * W * 2 / 4 + 92; x1 = x0 + 250; d.rounded_rectangle((x0, mid - 38, x1, mid + 38), 30, fill=(6, 8, 12, 255)); d.rounded_rectangle((x0 + 8, mid - 30, x1 - 8, mid + 30), 24, fill=(20, 42, 58, 255))
        for _ in range(90): x, y = r.uniform(x0 + 20, x1 - 20), mid + r.uniform(-22, 24); q = r.uniform(3, 7); d.ellipse((x - q, y - q, x + q, y + q), fill=r.choice(((14, 13, 18), (52, 48, 62), (130, 124, 146), (255, 218, 140))) + (255,))
        d.line((x0 + 26, mid - 22, x1 - 26, mid - 22), fill=(196, 236, 255, 255), width=7); x = i * W * 2 / 4
        for u, w in ((0, 40), (34, 30)): d.rounded_rectangle((x + u, mid - 90, x + u + w, mid + 90), 10, fill=(12, 9, 8, 255)); d.rounded_rectangle((x + u + 6, mid - 80, x + u + w - 6, mid + 80), 6, fill=(176, 134, 70, 255)); d.rectangle((x + u + 6, mid - 62, x + u + w - 6, mid - 34), fill=(244, 212, 142, 255))
    return done(im)


def cold():
    """온기 없는 불: 푸른 불길 속에 검은 모래가 탄다"""
    r = random.Random(21); im = strip(); ph = [r.random() * 6.3 for _ in range(6)]
    for k, col in enumerate(((10, 22, 66), (44, 118, 222), (156, 226, 255), (244, 252, 255))):
        sc = (1, .8, .5, .22)[k]; f = lambda p, q: [(x, .62 + .2 * wave(x, 7 + k, ph[p] + k) + .14 * wave(x, 17, ph[p + 1] + k * 2) + .08 * wave(x, 39, ph[p + 2])) for x in range(0, W * 2 + 1, 8)]
        ImageDraw.Draw(im).polygon([(x, mid - H * N * .47 * e * sc) for x, e in f(0, 0)] + [(x, mid + H * N * .47 * e * sc) for x, e in f(3, 0)][::-1], fill=col + (255,))
    d = ImageDraw.Draw(im)
    for _ in range(170): x = r.randrange(W * 2); y = mid + r.gauss(0, 44); q = r.uniform(3, 8); d.ellipse((x - q * 1.6, y - q, x + q * 1.6, y + q), fill=(8, 8, 14, 255))
    return done(im)


def wire():
    """조여 오는 명령선: 붉게 달아오른 가는 줄에 짧은 가시 눈금"""
    im = strip(); d = ImageDraw.Draw(im)
    for w, col in ((128, (38, 6, 8)), (92, (196, 40, 28)), (56, (255, 134, 84)), (26, (255, 248, 226))): d.line((0, mid, W * 2, mid), fill=col + (255,), width=w)
    for i in range(24): x = i * W * 2 / 24 + 16; s = 1 if i % 2 else -1; d.polygon([(x - 17, mid + s * 40), (x + 17, mid + s * 40), (x + 26, mid + s * 108)], fill=(40, 8, 8, 255)); d.polygon([(x - 8, mid + s * 42), (x + 9, mid + s * 42), (x + 22, mid + s * 92)], fill=(255, 150, 104, 255))
    return done(im)


def nerve():
    """신경 다발: 보랏빛 살 위로 푸른 신호 줄이 갈라졌다 만나고, 마디마다 부풀어 있다"""
    im = strip(); d = ImageDraw.Draw(im); w = lambda x: 58 + 20 * wave(x, 6, .4) + 8 * wave(x, 13, 1)
    P = lambda k, off=0: [(x, mid + off + s * w(x) * k) for s, L in ((-1, range(0, W * 2 + 1, 10)), (1, range(W * 2, -1, -10))) for x in L]
    d.polygon(P(1.28), fill=(16, 10, 24, 255)); d.polygon(P(1), fill=(112, 88, 138, 255)); d.polygon(P(.55, -18), fill=(172, 146, 196, 255)); d.polygon(P(.2, -34), fill=(232, 214, 246, 255))
    # 가운데를 끊김 없이 지나는 신호 한 가닥. 굵어졌다 가늘어질 뿐 점으로 나뉘지 않는다
    for z, g, col in ((25, 13, (18, 34, 78)), (16, 11, (74, 176, 246)), (7, 8, (236, 251, 255))): d.polygon([(x, mid + 12 + 12 * wave(x, 2, .3) + s * (z + g * max(0, wave(x, 3, 1)))) for s, L in ((-1, range(0, W * 2 + 1, 10)), (1, range(W * 2, -1, -10))) for x in L], fill=col + (255,))
    return done(im)


def pulse():
    """한 발 앞서 오는 신호: 끊기지 않는 한 가닥 빛 위를 부푼 맥이 달려간다"""
    im = strip(); d = ImageDraw.Draw(im); gl = Image.new('RGBA', im.size); e = ImageDraw.Draw(gl); hump = lambda x: max(math.exp(-(((x / (W * 2) - q + .5) % 1 - .5) / .075) ** 2) * z for q, z in ((.3, 1), (.78, .7))); P = lambda b, g: [(x, mid + s * (b + g * hump(x) + 5 * wave(x, 9, .7))) for s, L in ((-1, range(0, W * 2 + 1, 8)), (1, range(W * 2, -1, -8))) for x in L]
    d.polygon(P(40, 34), fill=(24, 18, 44, 255)); e.polygon(P(26, 52), fill=(60, 150, 255, 235)); im = Image.alpha_composite(im, gl.filter(BLUR(13))); d = ImageDraw.Draw(im); d.polygon(P(19, 44), fill=(92, 178, 255, 255)); d.polygon(P(9, 30), fill=(244, 252, 255, 255))
    return done(im)


# ── 빚은 것 ──
def leaf():
    """관문의 돌문짝: 놋쇠 창이 줄지어 박히고, 맞물리는 쪽에 반쪽 시계가 있다"""
    o = Clay(); n = noise(4, 7, 3)[..., None]; m = sm(.6, .57, np.abs(X)) * sm(.97, .94, np.abs(Y)); o.add(.2 + .06 * dome(np.abs(X) / .62), m, STONE * (.62 + n * .72)); edge = np.maximum(np.abs(X) / .6, np.abs(Y) / .97); o.paint(sm(.86, .9, edge) * m, c(150, 154, 170), .8); o.paint(sm(.018, .006, np.abs(edge - .85)) * m, c(34, 34, 44))
    for y in (-.62, .62):
        for x in (-.24, .02, .28): q = np.maximum(np.abs(X - x) / .085, np.abs(Y - y) / .17); o.add(.3 + .05 * dome(q), sm(1, .9, q), BRASS); o.light(sm(.5, .2, q) * .8, c(150, 96, 30))
    e = np.hypot(X - .6, Y) / .4; hf = sm(.6, .57, X); o.add(.34 + .05 * dome(e), sm(1, .97, e) * hf, BRASS); o.paint(sm(.85, .8, e) * hf, c(236, 230, 212))
    for i in range(7): a = math.pi / 2 + i * math.pi / 6; o.paint(sm(.022, .008, np.hypot(X - .6 - math.cos(a) * .28, Y - math.sin(a) * .28)) * hf, c(26, 22, 26))
    d, _ = tube([(.6, 0), (.36, -.12)], .03, .012); o.paint(sm(1, .7, d), c(26, 22, 26)); q = sm(.022, .005, np.abs(noise(12, 5, 2) - .5)) * m * (e > 1); o.paint(q, c(24, 24, 32), .8); return o.image(.35, base=True)


def slant(im):
    """벽을 따라 비스듬히: 오른쪽으로 갈수록 내려간다(관문 그림과 같은 기울기)"""
    im = im.crop(im.getbbox()); k = .42; w, h = im.size; w2 = round(w * .84); im = im.resize((w2, h), Image.LANCZOS); o = Image.new('RGBA', (w2, h + round(w2 * k))); o.paste(im, (0, 0)); return fit(o.transform(o.size, Image.AFFINE, (1, 0, 0, -k, 1, 0), Image.BICUBIC), base=True)


def knuckle():
    """명령이 새겨진 돌기둥 머리: 위에서 떨어져 짓누른다. 네모난 판에 끊긴 글줄, 아래는 뭉툭하다"""
    o = Clay(); n = noise(8, 7, 3)[..., None]; w = .56 + .1 * np.clip((Y + .5), 0, 1.2); q = np.maximum(np.abs(X) / w, np.abs(Y) / .94); m = sm(1, .97, q); o.add(.25 + .12 * dome(q), m, c(150, 128, 98) * (.6 + n * .75)); e = np.maximum(np.abs(X) / .43, np.abs(Y + .12) / .6); o.paint(sm(1, .97, e), c(58, 42, 30)); o.paint(sm(.03, .012, np.abs(e - 1)), BRASS); r = random.Random(4)
    for i in range(6):
        x = -.34
        while x < .3: u = r.uniform(.05, .17); y = -.56 + i * .18; o.paint(sm(1, .8, np.maximum(np.abs(X - x - u / 2) / (u / 2), np.abs(Y - y) / .035)), c(255, 214, 140)); o.light(sm(1, .8, np.maximum(np.abs(X - x - u / 2) / (u / 2), np.abs(Y - y) / .035)) * .5, c(200, 110, 30)); x += u + .055
    for s in (-1, 1): o.add(.42 + .1 * dome(np.hypot(X - s * .46, Y + .72) / .1), sm(1, .92, np.hypot(X - s * .46, Y + .72) / .1), BRASS)
    o.paint(sm(.6, .8, Y) * m, c(66, 52, 40), .7); return o.image(.3, key=(1., .95, .84), fill=(.4, .36, .34))


def bob():
    """흔들리는 진자의 추: 두꺼운 놋쇠 원판, 가운데 시계 눈금, 아래로 날이 섰다"""
    o = Clay(); e = np.hypot(X, Y - .06) / .72; blade = np.hypot(X, Y - .02) / .92; b = sm(1, .97, blade) * sm(.1, .16, Y); o.add(.1 + .1 * dome(blade), b, c(206, 212, 226)); o.paint(sm(.9, 1, blade) * b, c(255, 255, 255)); o.add(.3 + .3 * dome(e), sm(1, .98, e), BRASS * (.8 + .4 * noise(5, 5)[..., None])); o.paint(sm(.03, .012, np.abs(e - .84)) + sm(.02, .008, np.abs(e - .56)), c(60, 38, 18)); r = np.arctan2(Y - .06, X)
    o.paint(sm(.07, .03, np.abs(((r / math.tau * 12) % 1) - .5)) * sm(.6, .63, e) * sm(.82, .79, e), c(48, 30, 16)); o.add(.66, sm(1, .9, e / .5), c(238, 230, 206)); [o.paint(sm(1, .7, tube([(0, .06), P], .035, .012)[0]), c(26, 20, 20)) for P in ((.2, -.1), (-.1, -.2))]; d, _ = tube([(0, -.98), (0, -.6)], .1, .13); o.add(.3 + .1 * dome(d), sm(1, .93, d), BRASS * .8); return o.image(.7, key=(1., .95, .82))


def letter(k):
    """끝내 다 쓰지 못한 편지(0)와 덜 마른 그림(1)"""
    def f(d, im):
        q = [(150, 330), (820, 210), (884, 660), (220, 800)]; d.polygon([(x + (-16 if x < 500 else 16), y + (-16 if y < 500 else 16)) for x, y in q], fill=(22, 18, 20, 255)); d.polygon(q, fill=(244, 236, 214, 255)); L = lambda u, v: (q[0][0] + (q[1][0] - q[0][0]) * u + (q[3][0] - q[0][0]) * v, q[0][1] + (q[1][1] - q[0][1]) * u + (q[3][1] - q[0][1]) * v)
        if k == 0:
            for i in range(6): d.line([L(.1 + j * .1, .16 + i * .125 + .012 * math.sin(j * 2 + i)) for j in range(9 if i < 4 else (4 if i == 4 else 1))], fill=(70, 60, 74, 255), width=15, joint='curve')
            x, y = L(.52, .67); d.ellipse((x - 15, y - 12, x + 15, y + 12), fill=(40, 36, 60, 255))
        else:
            d.polygon([L(.07, .1), L(.93, .1), L(.93, .5), L(.07, .56)], fill=(232, 176, 146, 255)); d.polygon([L(.07, .56), L(.93, .5), L(.93, .9), L(.07, .9)], fill=(74, 128, 170, 255)); d.ellipse((*[v - 52 for v in L(.68, .32)], *[v + 52 for v in L(.68, .32)]), fill=(255, 232, 158, 255))
            for i in range(4): d.line([L(.12 + j * .1, .64 + i * .07 + .02 * math.sin(j * 1.6 + i)) for j in range(9)], fill=(170, 212, 226, 255), width=12, joint='curve')
            for u, z in ((.2, 120), (.46, 176), (.78, 96)): x, y = L(u, .9); d.line((x, y, x + 6, y + z), fill=(74, 128, 170, 255), width=22); d.ellipse((x - 12, y + z - 18, x + 24, y + z + 18), fill=(74, 128, 170, 255))
    return draw4(f)


def press():
    """공방의 압착기 머리: 위는 굵은 쇠기둥, 아래는 놋쇠 테를 두른 뭉툭한 쇳덩이"""
    o = Clay(); iron = c(84, 90, 108); d, _ = tube([(0, -.98), (0, .1)], .22, .22); o.add(.1 + .2 * dome(d), sm(1, .95, d), iron * 1.1); q = np.maximum(np.abs(X) / (.66 + .14 * np.clip(Y, 0, 1)), np.abs(Y - .42) / .5); o.add(.36 + .16 * dome(q), sm(1, .97, q), iron * (.7 + .5 * noise(6, 6)[..., None]))
    for y in (.02, .78): e = np.abs(Y - y) / .075; m = sm(1, .9, e) * sm(1, .97, np.abs(X) / (.68 + .14 * max(y, 0))); o.add(.56 + .06 * dome(e), m, BRASS)
    for x in (-.5, -.17, .17, .5): e = np.hypot(X - x, Y - .4) / .07; o.add(.6 + .06 * dome(e), sm(1, .9, e), c(178, 184, 202))
    o.light(sm(.86, .94, Y) * sm(1, .9, np.abs(X) / .8), c(40, 130, 220)); return o.image(.8)


def bulb():
    """신경 끝: 부푼 머리에서 갈고리 같은 돌기 다섯이 앞으로 벌어진다(오른쪽을 본다)"""
    o = Clay(); skin = c(142, 112, 168); limbs(o, [([(-.98, .1), (-.6, .04), (-.2, 0)], .16, .3, 0)], skin * .8); e = np.hypot((X + .08) / .5, Y / .44); o.add(.3 + .34 * dome(e) + .05 * (noise(15, 6) - .5), sm(1, .97, e), skin * (.8 + .4 * noise(3, 6)[..., None]))
    limbs(o, [([(.2, y * .5), (.56, y * 1.25), (.96, y * .7)], .12, .02, .3 - abs(y) * .3) for y in (-.62, -.3, .3, .62)], c(176, 146, 202)); limbs(o, [([(.24, 0), (.6, .02), (.86, 0)], .1, .02, .24)], c(206, 176, 226))
    for y in (-.62, -.3, 0, .3, .62): e2 = np.hypot(X - (.95 if y else .86), Y - y * .7) / .075; o.add(.6, sm(1, .8, e2), c(170, 230, 255)); o.light(sm(1.8, .2, e2), c(70, 170, 240))
    q = sm(.05, .014, np.abs(noise(23, 5, 2) - .5)) * (e < .92); o.paint(q, c(150, 220, 255), .9); o.light(q * .7, c(40, 110, 190)); i = np.hypot(X - .06, (Y + .06) * 1.2) / .17; o.paint(sm(1.2, 1, i), c(20, 12, 34)); o.paint(sm(1, .9, i), c(214, 240, 255)); o.paint(sm(.5, .4, i), c(18, 40, 96)); return o.image(.7, fill=(.36, .4, .6))


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2960.js 의 C 와 같다"""
    q = lambda *a: fit(whole(crop(z, *a)), base=True); of = lambda y, *a: fit(whole(crop(y, *a)), base=True); grain, gold = shard((10, 9, 14), (46, 42, 56), (128, 120, 144)), spark((255, 206, 120))
    if z == 'kair04': return [sand(), wisp((70, 64, 82), 6, (10, 9, 14)), beam((255, 214, 138)), thread((214, 160, 74), (255, 246, 214), (60, 38, 14))], [q(0, 0, 342, 428), of('kair05', 140, 510, 124, 152), q(560, 0, 80, 262), q(560, 262, 134, 238), q(345, 306, 184, 188), q(74, 430, 202, 154), q(0, 430, 74, 182), slant(leaf()), grain, gold, ash((84, 78, 92)), slant(leaf().transpose(Image.FLIP_LEFT_RIGHT))]
    if z == 'kair05': return [link(), sand(8), beam((255, 196, 112)), thread((214, 150, 74), (255, 246, 214), (60, 34, 14))], [of('kair04', 345, 0, 212, 300), knuckle(), q(170, 0, 124, 268), q(174, 268, 180, 238), q(444, 0, 112, 248), q(140, 510, 124, 152), q(354, 500, 128, 198), q(0, 530, 96, 152), grain, gold, ash((120, 104, 84)), q(98, 660, 170, 120)]
    if z == 'kair06': return [vine(), wisp((84, 96, 72), 8, (12, 16, 12)), beam((206, 190, 255)), rule()], [q(0, 0, 222, 356), q(438, 0, 146, 282), bob(), q(226, 0, 212, 300), q(74, 356, 98, 178), q(0, 356, 74, 184), q(440, 284, 206, 282), q(350, 566, 196, 118), q(226, 304, 160, 198), spark((206, 184, 255)), shard((40, 44, 30), (108, 116, 76), (196, 204, 150)), ash((104, 100, 112))]
    if z == 'kair07': return [pipe(), cold(), beam((150, 214, 255)), wire()], [q(0, 0, 324, 390), press(), q(490, 0, 86, 190), q(328, 282, 126, 182), q(448, 382, 82, 150), letter(0), letter(1), q(394, 536, 122, 108), q(490, 192, 114, 186), spark((140, 214, 255)), grain, ash((104, 108, 124))]
    if z == 'kair08': return [nerve(), wisp((108, 84, 140), 5, (18, 12, 28)), beam((168, 206, 255)), pulse()], [q(0, 344, 284, 306), q(308, 0, 104, 214), q(412, 0, 128, 214), q(308, 216, 100, 178), q(406, 216, 72, 180), bulb(), q(0, 0, 308, 340), of('kair06', 0, 356, 74, 184), spark((130, 216, 255)), shard((30, 20, 48), (110, 84, 146), (214, 190, 240)), ash((112, 96, 132)), spark((255, 255, 255))]
    raise SystemExit('모르는 지역: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['kair04', 'kair05', 'kair06', 'kair07', 'kair08']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
