#!/usr/bin/env python3
"""R2958 3부 여섯 보스(방어의 군단·잔인한 구원·시스템의 거부권·관리자 권한·중앙 코어 이주실·기억의 문) 장면의 그림 시트. 짜임은 R2957 과 같다(띠 넷 + 256px 칸 열둘).
조형물은 그 방에 이미 선 것(assets/r1740/atlas)에서 떼고, 군단의 병사·드론·강철 손·가면·통제자의 그림자·빈 몸·갑옷 조각만 새로 빚는다. 스크립트로 만든 임시 그림이다.
쓰는 법: python3 r96/qa/r2958/stage-sheets.py [지역…]  (numpy 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2957', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2957'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, N, CELL, lerp, strip, done, wave, beam, wisp, fit, crop, draw4, shard, spark, whole, ash = (getattr(R, k) for k in 'W H N CELL lerp strip done wave beam wisp fit crop draw4 shard spark whole ash'.split())
OUT = os.path.join(R.R.B.A, 'r2958'); c, g, sm, X, Y, S, tube, Clay, noise, blur, bands, thread, dome, limbs = R.c, R.g, R.sm, R.X, R.Y, R.S, R.tube, R.Clay, R.noise, R.blur, R.bands, R.thread, R.dome, R.limbs
BLUR = ImageFilter.GaussianBlur
box = lambda x, y, w, h, r=.03: np.hypot(np.maximum(np.abs(X - x) - w + r, 0), np.maximum(np.abs(Y - y) - h + r, 0)) / r


# ── 띠 ──
def chain(hot=None):
    """굵은 사슬. hot 이면 고리마다 붉은 빛이 돈다"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; n = 12; w = W * 2 / n
    if hot: gl = Image.new('RGBA', im.size); ImageDraw.Draw(gl).line((0, mid, W * 2, mid), fill=hot + (210,), width=96); im = Image.alpha_composite(im, gl.filter(BLUR(20))); d = ImageDraw.Draw(im)
    for i in range(n):
        x = (i + .5) * w; a, b, e = ((120, 26, 24), (238, 86, 62), (255, 220, 180)) if hot else ((52, 58, 68), (124, 134, 148), (232, 240, 248))
        if i % 2: d.rounded_rectangle((x - w * .74, mid - 21, x + w * .74, mid + 21), 21, fill=(8, 9, 13, 255)); d.rounded_rectangle((x - w * .7, mid - 13, x + w * .7, mid + 13), 13, fill=b + (255,)); d.line((x - w * .6, mid - 7, x + w * .6, mid - 7), fill=e + (255,), width=6)
        else: d.rounded_rectangle((x - w * .74, mid - 84, x + w * .74, mid + 84), 80, outline=(8, 9, 13, 255), width=46); d.rounded_rectangle((x - w * .69, mid - 76, x + w * .69, mid + 76), 74, outline=a + (255,), width=30); d.arc((x - w * .69, mid - 76, x + w * .69, mid + 76), 185, 350, fill=b + (255,), width=24); d.arc((x - w * .66, mid - 71, x + w * .66, mid + 71), 205, 320, fill=e + (255,), width=8)
    return done(im)


def barb():
    """가시철조망: 꼬인 두 가닥에 매듭"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2
    for k in (0, math.pi):
        p = [(x, mid + wave(x, 8, k) * 20) for x in range(0, W * 2 + 1, 12)]; d.line(p, fill=(12, 10, 10, 255), width=30, joint='curve'); d.line(p, fill=(104, 86, 76, 255), width=16, joint='curve')
    for i in range(16):
        x = (i + .5) * W * 2 / 16
        for a, b in ((-34, -88), (34, 88), (30, -84), (-30, 84)): d.line((x, mid, x + a, mid + b), fill=(12, 10, 10, 255), width=26); d.line((x, mid, x + a * .92, mid + b * .92), fill=(196, 176, 158, 255), width=11)
        d.ellipse((x - 24, mid - 26, x + 24, mid + 26), fill=(12, 10, 10, 255)); d.ellipse((x - 15, mid - 17, x + 15, mid + 17), fill=(136, 114, 98, 255))
    return done(im)


def film(col, hi, dark=False):
    """기억이 담긴 필름. dark 면 칸마다 검게 덧칠되었다(가운데에 긁힌 결만 남는다)"""
    im = strip(); d = ImageDraw.Draw(im); h = H * N; r = random.Random(7); d.rectangle((0, 16, W * 2, h - 16), fill=(12, 10, 12, 255)); d.line((0, 24, W * 2, 24), fill=(96, 86, 82, 255), width=8); d.line((0, h - 24, W * 2, h - 24), fill=(58, 50, 50, 255), width=8)
    for i in range(48): x = (i + .5) * W * 2 / 48; [d.rounded_rectangle((x - 10, y, x + 10, y + 22), 6, fill=(170, 160, 150, 255)) for y in (36, h - 58)]
    for i in range(8):
        x0, x1 = i * W * 2 / 8 + 12, (i + 1) * W * 2 / 8 - 12; y0, y1 = 74, h - 74
        if dark: d.rectangle((x0, y0, x1, y1), fill=(2, 2, 4, 255)); [d.line((x0 + 8, y, x1 - 8, y + r.randint(-7, 7)), fill=(40, 38, 46, 255), width=5) for y in range(y0 + 14, y1 - 6, 20)]; continue
        t = r.random(); d.rectangle((x0, y0, x1, y1), fill=lerp(col, hi, .25 + t * .35) + (255,)); q = x0 + (x1 - x0) * r.uniform(.3, .7); d.ellipse((q - 20, y0 + 12, q + 20, y0 + 52), fill=lerp(col, (0, 0, 0), .72) + (255,)); d.polygon([(q - 34, y1), (q - 26, y0 + 56), (q + 26, y0 + 56), (q + 34, y1)], fill=lerp(col, (0, 0, 0), .72) + (255,)); d.line((x0, y0 + 4, x1, y0 + 4), fill=hi + (255,), width=8)
    return done(im)


def stream():
    """끌려가는 기도의 힘: 금빛 결이 점점 푸르게 식는다"""
    r = random.Random(21); im = strip(); mid = H * N / 2; gl = Image.new('RGBA', im.size); e = ImageDraw.Draw(gl)
    for i in range(7): k, p, a = r.randint(1, 3), r.random() * 6.3, r.uniform(.1, .7); e.line([(x, mid + wave(x, k, p) * a * mid * .7) for x in range(0, W * 2 + 1, 16)], fill=lerp((206, 128, 40), (255, 214, 130), r.random()) + (150,), width=34, joint='curve')
    im = Image.alpha_composite(im, gl.filter(BLUR(12))); d = ImageDraw.Draw(im)
    for i in range(9): k, p, a = r.randint(1, 4), r.random() * 6.3, r.uniform(.05, .8); d.line([(x, mid + wave(x, k, p) * a * mid * .72) for x in range(0, W * 2 + 1, 12)], fill=lerp((250, 190, 96), (255, 250, 226), r.random()) + (235,), width=r.choice((5, 8, 12)), joint='curve')
    return done(im)


# ── 빚은 것 ──
STEEL = c(112, 120, 132)


def plates(o, L, col, z=.3):
    for x, y, w, h, k in L: e = box(x, y, w, h, min(w, h) * .45); o.add(z + k + .05 * dome(np.clip(e * .9, 0, 1)), sm(1, .93, e), col)


def trooper(k):
    """군단의 병사: 표정 없는 강철 투구, 방패와 소총. k = 번갈아 드는 다리"""
    o = Clay(); n = noise(5, 14, 3)[..., None]; st = STEEL * (.55 + n * .7); dk = c(44, 48, 56) * (.7 + n * .6); s = 1 if k else -1
    limbs(o, [([(s * .16, .3), (s * .2, .56), (s * .17, .92)], .13, .1, .02), ([(-s * .15, .3), (-s * .22, .5), (-s * .13, .72)], .13, .1, .12)], dk); plates(o, [(s * .19, .58, .1, .07, -.02), (s * .17, .92, .15, .055, .0), (-s * .21, .49, .11, .08, .1), (-s * .12, .74, .15, .055, .12)], st)
    limbs(o, [([(0, -.36), (0, .3)], .27, .23, .08)], dk); plates(o, [(0, -.2, .29, .2, .08), (0, .1, .2, .1, .06), (-.38, -.33, .15, .12, .1), (.38, -.33, .15, .12, .1), (0, .32, .25, .06, .1)], st)
    limbs(o, [([(.4, -.24), (.5, .0), (.24, .1)], .085, .075, .2), ([(-.4, -.24), (-.5, .02), (-.3, .12)], .085, .075, .2)], dk); limbs(o, [([(.36, .3), (.18, -.1), (.02, -.86)], .05, .028, .34)], c(26, 24, 28)); plates(o, [(.27, .1, .06, .13, .12)], c(38, 34, 38), .34)
    e = np.hypot(X / .19, (Y + .64) / .215); o.add(.3 + .2 * dome(e), sm(1, .95, e), st * 1.1); o.paint(sm(.045, .03, np.abs(Y + .62)) * (np.abs(X) < .155) * (e < 1), c(10, 10, 14)); o.paint(sm(.012, .004, np.abs(X)) * (Y > -.58) * (e < 1), c(30, 32, 40)); e2 = np.hypot(X / .235, (Y + .76) / .1); o.add(.38 + .1 * dome(e2), sm(1, .94, e2) * (Y < -.7), st * .85)
    e = box(-.36, .12, .26, .4, .1); o.add(.52 + .05 * dome(np.hypot((X + .36) / .3, (Y - .12) / .46)), sm(1, .94, e), st * 1.05); o.paint(sm(.03, .018, np.abs(Y + .1)) * (np.abs(X + .36) < .17), c(10, 10, 14)); o.paint(sm(.02, .008, np.abs(box(-.36, .12, .26, .4, .1) - .7)) * (e < 1), c(38, 42, 50), .8)
    for x, y in ((-.55, -.2), (-.17, -.2), (-.55, .44), (-.17, .44)): e = np.hypot(X - x, Y - y) / .025; o.add(.6 + .02 * dome(e), sm(1, .9, e), st * 1.4)
    o.paint(sm(.5, .7, noise(15, 6)) * sm(.3, .9, Y) * .6, c(66, 52, 38)); return o.image(.7, key=(1., .97, .9), fill=(.36, .4, .52), base=True)


def drone():
    """머리 위의 드론: 앞을 보는 외눈과 네 날개"""
    o = Clay(); n = noise(6, 12)[..., None]; st = c(92, 100, 96) * (.6 + n * .7)
    limbs(o, [([(0, 0), (s * .4, y * .5), (s * .7, y)], .06, .045, .0) for s in (-1, 1) for y in (-.26, .2)], st * .8)
    for s in (-1, 1):
        for y, z in ((-.3, -.05), (.16, .2)): e = np.hypot((X - s * .7) / .29, (Y - y) / .085); o.add(np.full((S, S), z + .1), sm(1, .93, e) * sm(.74, .82, e), c(150, 160, 160)); o.add(np.full((S, S), z + .09), sm(.8, .7, e) * .38 * (np.sin(np.arctan2(Y - y, (X - s * .7) * .3) * 2 + 1) > .2), c(170, 184, 190)); e = np.hypot(X - s * .7, Y - y - .02) / .06; o.add(z + .16 + .04 * dome(e), sm(1, .9, e), st)
    e = np.hypot(X / .32, Y / .23); o.add(.2 + .24 * dome(e), sm(1, .95, e), st * 1.1); e = np.hypot(X, Y - .07) / .12; o.add(.44 + .08 * dome(e), sm(1, .93, e), c(20, 22, 26)); e = np.hypot(X, Y - .07) / .07; o.add(np.full((S, S), .56), sm(1, .85, e), c(255, 150, 90)); o.light(sm(2.2, .2, e), c(210, 60, 20)); plates(o, [(0, .28, .12, .06, 0)], c(40, 42, 48), .25); return o.image(.6)


def shell():
    """폭격에서 쏟아지던 탄피"""
    o = Clay(); w = np.where(Y < -.3, .2 * np.clip(1 - np.clip((-.3 - Y) / .62, 0, 1) ** 1.7, 0, 1), np.where(Y > .74, .29, .235)); m = sm(1, .95, np.abs(X) / np.maximum(w, .001)) * (Y > -.93) * (Y < .88); br = np.where((Y < -.28)[..., None], c(96, 82, 78), c(196, 142, 62)) * (.7 + noise(9, 8)[..., None] * .5); o.add(.3 * dome(np.abs(X) / np.maximum(w, .01)), m, br)
    for y in (-.28, -.1, .74): o.paint(sm(.02, .008, np.abs(Y - y)) * m, c(52, 32, 18))
    return o.image(1.1, key=(1., .92, .76))


def hand(k):
    """통제자의 자비: 감싸 쥐려는 거대한 강철 손. k=0 은 오므린 손, k=1 은 펴진 손"""
    o = Clay(); n = noise(12, 9, 3)[..., None]; st = c(126, 134, 148) * (.55 + n * .8); dk = c(40, 44, 54)
    limbs(o, [([(-.06, .56), (-.1, .98)], .27, .33, -.38)], dk); plates(o, [(-.08, .72, .33, .07, .0), (-.1, .92, .37, .07, .02)], st * .9, .2)
    F = (((-.36, .02), (-.62, -.4), (-.34, -.8), .115), ((-.13, -.1), (-.26, -.62), (.06, -.95), .12), ((.12, -.1), (.14, -.6), (.42, -.84), .115), ((.34, .0), (.5, -.38), (.68, -.56), .1)) if not k else (((-.36, .02), (-.56, -.34), (-.78, -.66), .11), ((-.13, -.1), (-.2, -.55), (-.28, -.96), .118), ((.12, -.1), (.18, -.52), (.24, -.93), .115), ((.34, .02), (.52, -.3), (.7, -.62), .1))
    e = np.hypot(X / .5, (Y - .26) / .44); o.add(.12 + .2 * dome(e), sm(1, .95, e), st); e = np.hypot((X - .02) / .3, (Y - .24) / .28); o.h -= .1 * np.clip(1 - e, 0, 1)
    for a, b, d, w in F:
        for i, (p, q) in enumerate(((a, b), (b, d))): t, s = tube([p, q], w * (1 - i * .12), w * (.88 - i * .3)); o.add(.26 + i * .1 + w * dome(t), sm(1, .94, t), st * (1.05 + i * .12)); o.paint(sm(.06, .02, np.abs(s - .5)) * (t < 1) * .7, dk)
        for p, z in ((b, .44), (a, .32)): r = np.hypot(X - p[0], Y - p[1]) / (w * 1.12); o.add(z + .06 * dome(r), sm(1, .92, r), c(74, 80, 94)); o.add(z + .08 + .02 * dome(r * 2.2), sm(1, .85, r * 2.2), c(212, 222, 232))
    P = [(.36, .42), (.74, .2), (.8 if k else .52, -.12 if k else -.06)]; t, s = tube(P, .15, .09); o.add(.42 + .15 * dome(t), sm(1, .94, t), st * 1.1); r = np.hypot(X - .7, Y - .2) / .13; o.add(.54 + .06 * dome(r), sm(1, .92, r), c(74, 80, 94))
    for i in range(5): o.paint(sm(.012, .004, np.abs(np.hypot(X + .02, Y - .26) - .1 - i * .07)) * (np.hypot(X / .4, (Y - .26) / .34) < 1) * .55, dk)
    return o.image(.9, key=(1., .98, .95), fill=(.36, .42, .56), base=True)


def mask(k):
    """군단의 얼굴. 0 겁에 질림 · 1 울음 · 2 지워진 얼굴"""
    o = Clay(); n = noise(3 + k, 6, 3)[..., None]; w = .68 * np.clip(1 - np.abs((Y + .08) / .92) ** 2.9, 0, 1) ** .5 * (1 - .42 * sm(.0, .95, Y)); r = np.abs(X) / np.maximum(w, .001); m = sm(1, .96, r) * (np.abs(Y + .08) < .92); col = c(214, 216, 214) * (.82 + n * .3)
    h = .42 * dome(np.clip(r, 0, 1)) + .1 * g(0, .06, .1, .24); o.add(h, m, col)
    if k < 2:
        for s in (-1, 1):
            e = np.hypot((X - s * .25) / (.15 if k == 0 else .17), (Y + .16 - (.0 if k == 0 else s * (X - s * .25) * .5)) / (.17 if k == 0 else .06)); o.paint(sm(1.25, 1., e), c(92, 88, 96)); o.paint(sm(1, .88, e), c(8, 8, 12)); o.paint(sm(.022, .008, np.abs(Y + .42 + s * (X - s * .25) * (.5 if k == 0 else .4))) * (np.abs(X - s * .25) < .17), c(84, 80, 88), .9)
            if k: o.paint(sm(.05, .02, np.abs(X - s * (.27 + .03 * np.sin(Y * 7)))) * sm(-.1, 0, Y) * sm(.72, .5, Y), c(16, 16, 24), .9)
        e = np.hypot(X / (.13 if k == 0 else .22), (Y - .5) / (.19 if k == 0 else .08)); o.paint(sm(1.2, 1, e), c(92, 84, 90)); o.paint(sm(1, .85, e), c(10, 8, 12))
    else:
        for s in (-1, 1): e = np.hypot((X - s * .25) / .2, (Y + .15) / .13); o.h -= .1 * np.clip(1 - e, 0, 1) ** .7; o.paint(sm(1.15, .2, e) * m, c(88, 90, 102), .8); o.paint(sm(.02, .006, np.abs(Y + .15 - .02 * np.sin(X * 20))) * (np.abs(X - s * .25) < .17), c(44, 42, 52), .9)
        o.paint(sm(1, .2, np.hypot(X / .24, (Y - .48) / .09)) * m, c(104, 104, 114), .75)
        for i in range(7): x = -.18 + i * .06; o.paint(sm(.014, .005, np.abs(X - x)) * (np.abs(Y - .48) < .07), c(44, 42, 52), .9)
        for i in range(8): y = -.6 + i * .16 + .02 * math.sin(i * 2.1); o.paint(sm(.02, .004, np.abs(Y - y - .09 * X - .03 * np.sin(X * 4 + i))) * sm(.56, .3, np.abs(X)) * m, c(150, 152, 160), .6)
    o.paint(sm(.014, .003, np.abs(X - .3 + .12 * np.sin(Y * 5 + k))) * sm(-.3, -.6, Y) * m, c(70, 68, 76), .8); o.paint(sm(.88, .97, r) * m, c(120, 124, 132), .7); return o.image(.5, fill=(.34, .4, .54))


def shadow():
    """통제자의 그림자: 팔이 긴 그림자, 머리 둘레의 안테나 살. 아래로 갈수록 흩어진다"""
    m = Image.new('L', (1024, 1024), 0); d = ImageDraw.Draw(m); P = lambda *a: d.polygon(a, fill=255)
    for i in range(9): a = -math.pi / 2 + (i - 4) * .33; L = 176 + (34 if i % 2 == 0 else 0); d.line((512 + math.cos(a) * 60, 190 + math.sin(a) * 60, 512 + math.cos(a) * L, 190 + math.sin(a) * L), fill=255, width=11); x, y = 512 + math.cos(a) * L, 190 + math.sin(a) * L; d.ellipse((x - 11, y - 11, x + 11, y + 11), fill=255)
    d.ellipse((452, 116, 572, 276), fill=255); P((482, 250), (542, 250), (558, 330), (700, 372), (724, 470), (640, 640), (690, 1010), (334, 1010), (384, 640), (300, 470), (324, 372), (466, 330))
    for s in (-1, 1):
        q = lambda x, y: (512 + s * x, y); d.line([q(180, 400), q(262, 590), q(232, 790), q(276, 930)], fill=255, width=46, joint='curve'); [d.line([q(270, 900), q(270 + (j - 1.5) * 34, 985 + (10 if j in (1, 2) else -12))], fill=255, width=15) for j in range(4)]
    sn = lambda im, r, lo: im.filter(BLUR(r)).point(lambda v: max(0, min(255, (v - lo) * 5))); a, b = sn(m, 5, 96), sn(m, 5, 142); yy = np.linspace(0, 1, 1024)[:, None]; fade = Image.fromarray(np.broadcast_to(np.clip((1.02 - yy) / .3, 0, 1) * 255, (1024, 1024)).astype(np.uint8))
    o = Image.new('RGBA', m.size); o.paste(Image.new('RGBA', m.size, (206, 130, 58, 255)), (0, 0), a.filter(BLUR(22)).point(lambda v: int(v * .5))); o.paste(Image.new('RGBA', m.size, (240, 176, 92, 255)), (0, 0), a); o.paste(Image.new('RGBA', m.size, (12, 9, 14, 255)), (3, 6), b); d = ImageDraw.Draw(o)
    d.ellipse((474, 170, 550, 212), fill=(255, 206, 110, 255)); d.ellipse((500, 176, 524, 206), fill=(20, 8, 6, 255)); o.putalpha(ImageChops.multiply(o.getchannel('A'), fade)); return o.resize((CELL, CELL), Image.LANCZOS)


def vessel():
    """아무도 들어 있지 않은 기계 육체: 고개를 떨군 흰 몸, 가슴은 비어 있다"""
    o = Clay(); n = noise(14, 7)[..., None]; wh = c(206, 214, 220) * (.8 + n * .3); dk = c(46, 54, 66)
    limbs(o, [([(s * .15, .26), (s * .17, .56), (s * .13, .93)], .105, .07, .02) for s in (-1, 1)] + [([(s * .3, -.4), (s * .42, -.06), (s * .4, .3)], .085, .06, .08) for s in (-1, 1)] + [([(0, -.1), (0, .24)], .13, .15, .02), ([(0, -.62), (0, -.46)], .07, .07, .0)], dk)
    plates(o, [(s * .165, .44, .1, .14, .02) for s in (-1, 1)] + [(s * .14, .76, .085, .13, .02) for s in (-1, 1)] + [(s * .13, .95, .11, .04, .06) for s in (-1, 1)] + [(s * .33, -.4, .12, .11, .1) for s in (-1, 1)] + [(s * .39, .1, .07, .15, .08) for s in (-1, 1)] + [(0, .22, .2, .09, .1)], wh, .1)
    e = np.maximum(np.abs(X) / (.3 - .14 * (Y + .3)), np.abs(Y + .28) / .26) ** 1.; o.add(.24 + .1 * dome(np.clip(e, 0, 1)), sm(1, .95, e), wh); e = np.hypot(X, Y + .28) / .15; o.paint(sm(1.12, 1, e), dk); o.paint(sm(1, .92, e), c(6, 10, 16)); o.paint(sm(.05, .02, np.abs(e - .72)), c(90, 214, 220)); o.light(sm(.2, .0, np.abs(e - .72)), c(20, 90, 96))
    e = np.hypot(X / .15, (Y + .72) / .19); o.add(.3 + .14 * dome(e), sm(1, .95, e), wh); o.paint(sm(.018, .006, np.abs(X)) * (e < 1), dk, .7); o.paint(sm(.03, .014, np.abs(Y + .64 - .5 * X ** 2)) * (np.abs(X) < .11), c(12, 18, 26)); return o.image(.9, key=(1., 1., 1.), fill=(.34, .46, .56), base=True)


def reel():
    """기억을 감는 릴"""
    o = Clay(); r = np.hypot(X, Y) / .94; n = noise(8, 10)[..., None]; hole = np.ones((S, S))
    for i in range(5): q = np.hypot(X - math.cos(i * 1.2566) * .52, Y - math.sin(i * 1.2566) * .52) / .2; hole *= sm(.94, 1.04, q)
    o.add(np.full((S, S), .0), sm(.8, .78, r), c(26, 30, 38)); o.paint(sm(.4, .6, np.abs((r * 26) % 1 - .5) * 2) * (r < .78), c(58, 66, 78)); o.add(.16 + .05 * sm(.86, .93, r), sm(1, .985, r) * hole, c(138, 150, 164) * (.7 + n * .5)); e = r / .17; o.add(.24 + .08 * dome(e), sm(1, .94, e), c(70, 78, 92)); e = r / .07; o.add(np.full((S, S), .36), sm(1, .9, e), c(120, 236, 240)); o.light(sm(2, .2, e), c(20, 120, 126)); return o.image(1.)


def armor(k):
    """상처가 덧대어진 갑옷 조각: 우그러진 철판, 꿰맨 틈, 붉게 비치는 금"""
    o = Clay(); r = random.Random(30 + k); n = noise(24 + k, 9, 3)[..., None]; ax, ay = np.abs(X + .08 * Y * (1 if k else -1)) / .66, np.abs(Y) / .92; e = np.maximum(np.maximum(ax, ay), (ax + ay) / 1.74); o.add(.2 + .22 * dome(np.clip(e, 0, 1)) + .05 * (noise(40 + k, 7) - .5), sm(1, .97, e), c(92, 80, 116) * (.5 + n * .8)); q = np.abs(e - .84); o.paint(sm(.03, .012, q), c(34, 26, 46), .9); o.paint(sm(.03, .012, np.abs(e - .885)), c(176, 164, 196), .6); o.paint(sm(.022, .008, np.abs(np.abs(Y) - .3)) * (e < .84), c(38, 28, 50), .75)
    pts = [(-.4, -.7), (-.1, -.3), (-.2, .1), (.2, .4), (.1, .78)] if k else [(.44, -.62), (.12, -.2), (.24, .14), (-.18, .36), (-.24, .8)]
    for a, b in zip(pts, pts[1:]): d, s = tube([a, b], .06, .06); o.h -= .08 * (d < 1); o.paint(sm(1.5, 1, d), c(26, 14, 20)); o.paint(sm(.85, .3, d), c(236, 44, 34)); o.light(sm(2.4, .2, d) * .9, c(168, 18, 12))
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for t in (.25, .7): x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t; d, s = tube([(x - .15, y - .04), (x + .15, y + .04)], .03, .03); o.add(.46 + .02 * dome(d), sm(1, .85, d), c(206, 200, 206))
    for _ in range(7): x, y, a = r.uniform(-.4, .4), r.uniform(-.6, .6), r.uniform(-.5, .5); d, s = tube([(x, y), (x + math.cos(a) * .24, y + math.sin(a) * .24)], .012, .003); o.paint(sm(1, .6, d), c(128, 108, 148), .7)
    for s in (-1, 1):
        for y in (-.68, .68): q = np.hypot(X - s * .44 + .12 * y * (1 if k else -1), Y - y) / .05; o.add(.44 + .04 * dome(q), sm(1, .9, q), c(168, 164, 176))
    return o.image(.8, key=(1., .95, .96), fill=(.44, .3, .5))


def child(k):
    """빛을 등진 아이 하나. 0 = 무릎을 안고 웅크린 옆모습, 1 = 일어나 걸어 나오는 모습"""
    m = Image.new('L', (1024, 1024), 0); d = ImageDraw.Draw(m); P = lambda *a: d.polygon(a, fill=255); T = lambda w, *a: (d.line(a, fill=255, width=w, joint='curve'), [d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=255) for x, y in a])
    if k == 0: d.ellipse((520, 320, 742, 552), fill=255); P((506, 420), (520, 330), (620, 296), (700, 330), (640, 380), (560, 560), (500, 540)); P((548, 500), (470, 500), (372, 600), (312, 760), (300, 900), (330, 980), (560, 980), (600, 800), (640, 560)); T(92, (400, 920), (610, 900), (712, 640)); T(76, (712, 640), (724, 800), (716, 940)); T(60, (716, 950), (800, 958)); T(56, (500, 590), (600, 720), (748, 742))
    else:  # 정본은 아이의 성별을 적지 않는다. 흐트러진 짧은 머리, 가는 목, 헐렁한 웃옷과 반바지, 한 발을 앞에 디딘 걸음
        d.ellipse((446, 176, 588, 366), fill=255); P((432, 316), (426, 262), (438, 206), (472, 164), (524, 146), (556, 142), (552, 156), (594, 176), (616, 222), (614, 268), (624, 312), (602, 306), (592, 336), (580, 300), (452, 300), (450, 338))
        P((494, 316), (544, 316), (548, 402), (490, 402)); P((456, 406), (520, 388), (584, 406), (602, 480), (600, 580), (618, 706), (574, 690), (546, 716), (508, 694), (468, 718), (424, 700), (440, 580), (442, 480))
        T(30, (462, 430), (412, 530), (396, 626)); T(20, (396, 626), (386, 672)); P((462, 406), (446, 490), (424, 574), (372, 552), (414, 452)); T(30, (584, 430), (638, 520), (668, 604)); T(20, (668, 604), (688, 646)); P((580, 406), (598, 486), (634, 556), (682, 522), (630, 440))
        P((440, 690), (522, 690), (510, 806), (436, 800)); P((526, 690), (606, 690), (628, 790), (556, 806)); T(36, (474, 790), (462, 880), (470, 964)); T(26, (464, 970), (424, 986)); T(36, (592, 790), (608, 860), (588, 926)); T(26, (590, 928), (618, 946))
    sn = lambda im, r, lo: im.filter(BLUR(r)).point(lambda v: max(0, min(255, (v - lo) * 5))); w = 4 if k else 9; a = sn(m, w, 104); o = Image.new('RGBA', a.size); o.paste(Image.new('RGBA', a.size, (255, 178, 104, 255)), (0, 0), a.filter(BLUR(26)).point(lambda v: int(v * .6))); o.paste(Image.new('RGBA', a.size, (255, 222, 164, 255)), (0, 0), a); o.paste(Image.new('RGBA', a.size, (30, 24, 34, 255)), (5, 7), sn(m, w, 134)); return o.resize((CELL, CELL), Image.LANCZOS)


def digits():
    """돌아갈 좌표의 숫자가 안개처럼 흐려진다"""
    F = {'0': '1110111', '1': '0010010', '3': '1011011', '4': '0111010', '7': '1010010', '8': '1111111'}; im = Image.new('RGBA', (1024, 1024)); d = ImageDraw.Draw(im)
    for i, ch in enumerate('3178'):
        x, y, w, h = 96 + i * 216, 372 + (i % 2) * 40, 130, 240; seg = [(x, y, x + w, y), (x, y, x, y + h / 2), (x + w, y, x + w, y + h / 2), (x, y + h / 2, x + w, y + h / 2), (x, y + h / 2, x, y + h), (x + w, y + h / 2, x + w, y + h), (x, y + h, x + w, y + h)]
        [d.line(s, fill=(230, 224, 255, 255), width=34) for s, b in zip(seg, F[ch]) if b == '1']
    gl = im.filter(BLUR(26)); im = Image.alpha_composite(gl, im.filter(BLUR(5))); f = np.asarray(Image.fromarray((np.clip(noise(4, 5) * 2.4 - .5, .12, 1) * 255).astype(np.uint8)).resize((1024, 1024))); im.putalpha(ImageChops.multiply(im.getchannel('A'), Image.fromarray(f))); return im.resize((CELL, CELL), Image.LANCZOS)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2958.js 의 C 와 같다"""
    q = lambda *a: fit(whole(crop(z, *a)), base=True); of = lambda y, *a: fit(whole(crop(y, *a)), base=True)
    if z == 'u201':
        return [barb(), wisp((120, 104, 88), 4, (20, 16, 14)), beam((255, 226, 168)), thread((104, 96, 86), (206, 194, 170), (18, 16, 14))], [trooper(0), trooper(1), drone(), shell(), q(0, 0, 238, 250), q(243, 0, 72, 163), q(316, 0, 150, 158), of('u202', 0, 0, 204, 268), shard((52, 42, 32), (106, 88, 66), (184, 160, 124)), spark((255, 196, 110)), ash((120, 108, 94)), child(0)]
    if z == 'u202':
        return [chain(), wisp((150, 172, 196), 6, (18, 22, 30)), beam((255, 224, 176)), chain((255, 70, 40))], [hand(0), hand(1), q(0, 0, 204, 268), q(206, 0, 165, 193), q(206, 195, 215, 175), q(0, 271, 106, 148), q(145, 372, 134, 130), q(108, 271, 36, 140), shard((44, 50, 60), (118, 128, 142), (230, 238, 246)), spark((196, 226, 255)), spark((255, 200, 120)), ash((120, 126, 138))]
    if z == 'u204':
        return [film((186, 104, 54), (255, 206, 140)), film((186, 104, 54), (255, 206, 140), True), beam((255, 176, 104)), thread((190, 30, 30), (255, 190, 170), (60, 6, 8))], [q(0, 0, 194, 291), q(124, 384, 120, 131), q(197, 197, 143, 185), q(346, 0, 78, 163), mask(0), mask(1), mask(2), q(0, 292, 121, 176), shard((8, 8, 12), (30, 30, 38), (120, 124, 138)), spark((255, 150, 90)), shard((120, 122, 126), (206, 208, 206), (255, 255, 255)), ash((96, 90, 92))]
    if z == 'u205':
        return [stream(), wisp((60, 46, 54), 9, (10, 7, 12)), beam((255, 206, 128)), thread((206, 150, 70), (255, 240, 200), (60, 34, 14))], [shadow(), q(177, 0, 145, 249), of('u203', 368, 0, 108, 210), q(0, 263, 188, 179), q(325, 0, 131, 224), q(0, 0, 174, 260), q(191, 250, 106, 174), q(297, 422, 71, 127), shard((40, 34, 40), (104, 86, 74), (206, 176, 128)), spark((255, 200, 108)), spark((255, 110, 70)), ash((104, 92, 84))]
    if z == 'u206':
        return [film((44, 122, 138), (176, 246, 246)), R.P.cable(), beam((176, 240, 246)), thread((200, 36, 36), (255, 206, 190), (64, 8, 10))], [vessel(), reel(), q(214, 0, 139, 243), q(0, 332, 87, 177), q(216, 245, 157, 212), of('u202', 206, 0, 165, 193), q(87, 332, 126, 140), of('u203', 0, 0, 254, 380), shard((52, 74, 84), (140, 190, 200), (238, 255, 255)), spark((130, 240, 244)), spark((255, 96, 80)), ash((120, 132, 142))]
    if z == 'u203':
        return [chain(), chain((255, 60, 36)), beam((255, 222, 178)), wisp((190, 176, 220), 7, (40, 32, 56))], [q(0, 0, 254, 380), armor(0), armor(1), q(367, 213, 134, 171), q(258, 0, 109, 210), q(368, 0, 108, 210), q(258, 213, 107, 209), child(1), digits(), shard((40, 32, 44), (126, 112, 134), (232, 220, 240)), spark((255, 140, 96)), q(367, 387, 127, 72)]
    raise SystemExit('모르는 지역: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['u201', 'u202', 'u204', 'u205', 'u206', 'u203']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
