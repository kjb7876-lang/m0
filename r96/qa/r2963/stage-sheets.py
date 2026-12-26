#!/usr/bin/env python3
"""R2963 7부 파란불 네 보스(역주행 목격자·야간 감사관·진술 봉쇄 인과핵·파란불 집행체) 장면의 그림 시트. 짜임은 R2962 와 같다(띠 넷 + 256px 칸 열둘).
차·신호등·정류장·프런트·감시 화면·현관문·책상·옥상 시설은 그 방에 이미 선 것(assets/r1740/atlas)이고, 전조등 빛·바퀴 자국·필름·먹줄·글줄·도로 띠·교정지·화면 한 칸·진술서만 새로 그린다. 스크립트로 만든 임시 그림이다.
15세에 맞춰 떨어지는 사람은 그리지 않는다. 비어 있는 자리만 보인다.
쓰는 법: python3 r96/qa/r2963/stage-sheets.py [지역…]  (numpy 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2962', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2962'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, CELL, lerp, strip, done, beam, wisp, fit, crop, draw4, shard, spark, whole, ash, mid, INK = (getattr(R, k) for k in 'W H CELL lerp strip done beam wisp fit crop draw4 shard spark whole ash mid INK'.split()); OUT = os.path.join(os.path.dirname(R.OUT), 'r2963')


# ── 띠 ──
def skid():
    """젖은 도로에 남은 바퀴 자국: 결이 난 두 줄"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(3)
    for y in (-66, 66):
        d.line((0, mid + y, W * 2, mid + y), fill=(10, 11, 16, 235), width=64)
        for x in range(0, W * 2, 44): d.line((x, mid + y - 26, x + 24, mid + y, x, mid + y + 26), fill=(74, 82, 100, 255), width=11, joint='curve')
        for _ in range(26): x = r.randrange(W * 2); d.line((x, mid + y + r.randint(-34, 34), x + r.randint(30, 90), mid + y + r.randint(-34, 34)), fill=(120, 160, 190, 150), width=5)
    return done(im)


def neon(core, glow, dark):
    """신호등 빛이 흐르는 줄: 가운데가 흰 관 하나, 양옆에 끊긴 화살"""
    im = strip(); d = ImageDraw.Draw(im)
    for w, col in ((100, dark), (62, glow), (22, core)): d.line((0, mid, W * 2, mid), fill=col + (255,), width=w)
    for i in range(10): x = i * W * 2 / 10 + 60; [d.polygon([(x - 34, mid + s * 104), (x + 34, mid + s * 82), (x - 34, mid + s * 60)], fill=glow + (255,)) for s in (-1, 1)]
    return done(im)


def tape():
    """감시 영상 필름: 칸마다 같은 횡단보도와 같은 차. 사람이 떨어지던 자리만 비어 있다"""
    im = strip(); d = ImageDraw.Draw(im); T = mid * 2; d.rectangle((0, 14, W * 2, T - 14), fill=(12, 13, 17, 255)); d.line((0, 20, W * 2, 20), fill=(104, 116, 132, 255), width=8); d.line((0, T - 20, W * 2, T - 20), fill=(60, 68, 80, 255), width=8)
    for i in range(48): x = (i + .5) * W * 2 / 48; [d.rounded_rectangle((x - 10, y, x + 10, y + 20), 5, fill=(176, 190, 204, 255)) for y in (34, T - 54)]
    for i in range(8):
        a, b = i * W * 2 / 8 + 12, (i + 1) * W * 2 / 8 - 12; t, u = 68, T - 68; d.rectangle((a, t, b, u), fill=(44, 66, 78, 255)); [d.polygon([(a + 26 + k * 46, u), (a + 50 + k * 46, u), (a + 66 + k * 46, u - 38), (a + 46 + k * 46, u - 38)], fill=(170, 202, 206, 255)) for k in range(4)]
        x = a + 40 + (i % 4) * 14; d.rounded_rectangle((x, u - 78, x + 110, u - 48), 12, fill=(206, 224, 226, 255)); d.polygon([(x + 22, u - 76), (x + 40, u - 100), (x + 78, u - 100), (x + 92, u - 76)], fill=(206, 224, 226, 255)); d.line((a, t + 5, b, t + 5), fill=(120, 164, 176, 255), width=8)
    return done(im)


def bar():
    """기록을 덮는 검은 줄: 붓으로 그은 듯 끝이 거칠고 아래로 원래 글씨가 비친다"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(8)
    for i in range(70): y = r.uniform(-86, 86); x = r.randrange(-200, W * 2); d.line((x, mid + y, x + r.randint(300, 900), mid + y + r.randint(-6, 6)), fill=lerp((8, 8, 12), (34, 32, 42), r.random()) + (255,), width=r.choice((10, 16, 24)))
    d.line((0, mid, W * 2, mid), fill=(12, 11, 16, 255), width=132)
    for i in range(22): x = i * W * 2 / 22; d.line((x + 10, mid - 74, x + r.randint(40, 80), mid - 74), fill=(96, 92, 106, 255), width=9)
    return done(im)


def pen():
    """손으로 적은 진술: 검은 글줄에 붉은 고침표가 드문드문"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(12); x = 10
    while x < W * 2 - 60:
        P = []
        for _ in range(r.randint(2, 4)): a = r.uniform(24, 58); P += [(x + t * 6, mid + math.sin(t * .95 + r.random()) * a) for t in range(9)]; x += 50
        for w, col in ((44, (226, 214, 190)), (17, (24, 22, 32))): d.line(P, fill=col + (255,), width=w, joint='curve')
        if r.random() < .3: d.line((P[0][0], mid + 8, P[-1][0], mid - 12), fill=(204, 50, 46, 255), width=14)
        x += 44
    return done(im)


def road():
    """고리로 이어진 도로: 아스팔트, 흰 가장자리 줄, 끊긴 노란 가운데 줄"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(5); d.rectangle((0, 20, W * 2, mid * 2 - 20), fill=(12, 13, 18, 255)); d.rectangle((0, 34, W * 2, mid * 2 - 34), fill=(50, 54, 66, 255))
    for _ in range(420): x, y = r.randrange(W * 2), r.randrange(38, int(mid * 2) - 38); d.ellipse((x, y, x + 5, y + 4), fill=lerp((34, 37, 48), (88, 96, 114), r.random()) + (255,))
    for y in (56, mid * 2 - 56): d.line((0, y, W * 2, y), fill=(226, 236, 242, 255), width=12)
    for i in range(12): x = i * W * 2 / 12; d.line((x + 20, mid, x + 100, mid), fill=(238, 196, 84, 255), width=14)
    return done(im)


# ── 물건 ──
def page(k):
    """교정지(0 = 붉은 고침표, 1 = 젖어 번진 종이, 2 = 진술서, 3 = 검게 지운 진술서)"""
    def f(d, im):
        q = [(190, 120), (790, 170), (850, 880), (230, 900)] if k != 1 else [(150, 260), (800, 150), (890, 760), (240, 880)]; d.polygon([(x + (-20 if x < 500 else 20), y + (-20 if y < 500 else 20)) for x, y in q], fill=(20, 18, 24, 255)); d.polygon(q, fill=((246, 244, 236), (198, 208, 220), (244, 232, 204), (222, 212, 190))[k] + (255,))
        L = lambda u, v: (q[0][0] + (q[1][0] - q[0][0]) * u + (q[3][0] - q[0][0]) * v, q[0][1] + (q[1][1] - q[0][1]) * u + (q[3][1] - q[0][1]) * v); ink = (62, 58, 72, 255)
        for i in range(8):
            v = .12 + i * .1; e = (.9, .82, .9, .7, .9, .86, .9, .5)[i]
            if k == 3 and i not in (0, 7): d.line([L(.1, v), L(.9, v)], fill=(12, 11, 16, 255), width=52); continue
            d.line([L(.1 + j * (e - .1) / 8, v + .008 * math.sin(j * 2 + i)) for j in range(9)], fill=ink, width=17, joint='curve')
        if k == 0: d.line([L(.18, .22), L(.44, .23)], fill=(214, 44, 40, 255), width=22); d.line([L(.5, .4), L(.56, .45), L(.64, .34)], fill=(214, 44, 40, 255), width=20, joint='curve'); d.arc((*L(.3, .56), *L(.74, .74)), 0, 350, fill=(214, 44, 40, 255), width=18)
        if k == 1:
            m = Image.new('RGBA', im.size); e = ImageDraw.Draw(m); r = random.Random(4); [e.ellipse((x - s, y - s * .7, x + s, y + s * .7), fill=(34, 40, 62, 190)) for x, y, s in ((*L(r.uniform(.1, .9), r.uniform(.2, .9)), r.randint(30, 96)) for _ in range(9))]; a = Image.new('L', im.size); ImageDraw.Draw(a).polygon(q, fill=255); m = m.filter(ImageFilter.GaussianBlur(20)); o = Image.new('RGBA', im.size); o.paste(m, (0, 0), a); im.alpha_composite(o)
        if k == 2: d.ellipse((*[v - 46 for v in L(.8, .88)], *[v + 46 for v in L(.8, .88)]), outline=(200, 48, 44, 255), width=16)
    return draw4(f)


def screen(k):
    """감시 화면 한 칸. 0 = 같은 횡단보도와 차가 되풀이된다, 1 = 떨어지던 자리만 텅 빈 채 표시되어 있다"""
    def f(d, im):
        o = [(110, 190), (880, 250), (900, 850), (120, 880)]; d.polygon(o, fill=INK + (255,)); d.polygon([(134, 214), (858, 270), (876, 828), (142, 856)], fill=(82, 88, 100, 255)); s = [(186, 268), (808, 316), (824, 776), (194, 800)]; d.polygon(s, fill=(18, 40, 50, 255)); L = lambda u, v: (s[0][0] + (s[1][0] - s[0][0]) * u + (s[3][0] - s[0][0]) * v, s[0][1] + (s[1][1] - s[0][1]) * u + (s[3][1] - s[0][1]) * v)
        m = Image.new('RGBA', im.size); e = ImageDraw.Draw(m); a, b = (92, 190, 206, 255), (206, 248, 250, 255); e.polygon([L(0, .62), L(1, .62), L(1, 1), L(0, 1)], fill=(34, 74, 88, 255))
        for i in range(5): e.polygon([L(.06 + i * .19, .96), L(.17 + i * .19, .96), L(.2 + i * .17, .7), L(.12 + i * .17, .7)], fill=a)
        if k == 0: e.polygon([L(.3, .66), L(.3, .5), L(.42, .5), L(.5, .36), L(.72, .36), L(.8, .5), L(.94, .54), L(.94, .66)], fill=b); [e.ellipse((*[v - 34 for v in L(u, .68)], *[v + 34 for v in L(u, .68)]), fill=(8, 22, 30, 255)) for u in (.42, .82)]
        else:
            for i in range(14):
                t = i / 14 * math.tau; u = (i + .55) / 14 * math.tau; e.line([L(.5 + .17 * math.cos(t), .4 + .28 * math.sin(t)), L(.5 + .17 * math.cos(u), .4 + .28 * math.sin(u))], fill=(255, 120, 104, 255), width=18)
        im.alpha_composite(m.filter(ImageFilter.GaussianBlur(16))); im.alpha_composite(m); [ImageDraw.Draw(im).line((L(.01, v / 16), L(.99, v / 16)), fill=(6, 20, 28, 170), width=7) for v in range(1, 16)]
    return draw4(f)


def tag():
    """703호 열쇠: 놋쇠 열쇠와 붉은 나무 이름표"""
    def f(d, im):
        for g, col in ((26, INK), (0, (206, 166, 84))): d.ellipse((404 - g, 90 - g, 620 + g, 306 + g), outline=col + (255,), width=52 + g * 2); d.line((512, 300, 512, 560), fill=col + (255,), width=46 + g * 2); d.line((512, 470, 610, 470), fill=col + (255,), width=36 + g * 2); d.line((512, 545, 590, 545), fill=col + (255,), width=36 + g * 2)
        q = [(330, 570), (470, 540), (560, 930), (400, 965)]; d.line(q + q[:2], fill=INK + (255,), width=44, joint='curve'); d.polygon(q, fill=(166, 48, 44, 255)); d.line((372, 610, 452, 592), fill=(244, 214, 180, 255), width=14); [d.line((404 + i * 14, 680 + i * 74, 480 + i * 14, 664 + i * 74), fill=(250, 236, 214, 255), width=24) for i in range(3)]
    return draw4(f)


def lampcell(on):
    """신호등 머리 하나: 0 = 붉은불, 1 = 파란불"""
    def f(d, im):
        d.rounded_rectangle((300, 90, 724, 930), 60, fill=INK + (255,)); d.rounded_rectangle((330, 120, 694, 900), 44, fill=(62, 68, 84, 255)); d.rectangle((330, 160, 370, 860), fill=(104, 112, 130, 255))
        for y, lit, c in ((320, not on, (236, 74, 62)), (690, on, (96, 232, 226))):
            d.ellipse((372, y - 150, 672, y + 150), fill=INK + (255,)); q = c if lit else lerp(c, (20, 20, 28), .82); d.ellipse((396, y - 126, 648, y + 126), fill=q + (255,))
            if lit: d.ellipse((440, y - 90, 560, y + 10), fill=lerp(c, (255, 255, 255), .75) + (255,))
    return draw4(f)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2963.js 의 C 와 같다"""
    q = lambda *a: fit(whole(crop(z, *a)), base=True); q2 = lambda s, *a: fit(whole(crop(s, *a)), base=True); drop = shard((14, 24, 40), (70, 116, 150), (190, 228, 244)); glass = shard((20, 24, 32), (120, 138, 156), (226, 240, 250)); blue = spark((120, 236, 236)); blot = shard((8, 8, 12), (30, 28, 40), (84, 80, 98)); grit = shard((24, 24, 28), (92, 94, 104), (170, 174, 184))
    if z == 'murder01': return [neon((240, 255, 255), (92, 222, 226), (14, 46, 62)), skid(), beam((255, 240, 206)), wisp((60, 82, 108), 5, (14, 18, 28))], [q(288, 284, 336, 216), q(556, 0, 60, 252), q(184, 716, 124, 112), page(0), q(288, 0, 268, 284), q(0, 0, 164, 356), q(308, 716, 148, 148), q(672, 216, 96, 100), page(1), blue, drop, glass]
    if z == 'murder02': return [tape(), wisp((70, 72, 82), 8, (16, 16, 22)), beam((150, 226, 236)), neon((226, 255, 236), (70, 196, 130), (10, 48, 34))], [q(252, 0, 200, 240), q(0, 0, 252, 284), q(452, 180, 96, 144), screen(0), screen(1), q(252, 240, 132, 224), q(424, 324, 72, 140), tag(), page(2), blue, q(0, 480, 160, 120), grit]
    if z == 'murder04': return [bar(), pen(), beam((255, 226, 172)), wisp((74, 66, 92), 11, (18, 15, 24))], [q(348, 0, 88, 224), q(0, 572, 176, 160), page(2), page(3), q(336, 436, 184, 212), q(620, 624, 132, 144), q(600, 436, 128, 192), q(420, 640, 130, 124), q2('murder01', 0, 0, 164, 356), spark((255, 210, 140)), blot, grit]
    if z == 'murder03': return [road(), neon((240, 255, 255), (92, 222, 226), (14, 46, 62)), beam((170, 232, 246)), wisp((92, 112, 138), 6, (22, 28, 40))], [q(860, 364, 336, 212), lampcell(0), lampcell(1), q(0, 364, 288, 336), q(676, 364, 184, 216), q(412, 364, 204, 256), q2('murder01', 184, 716, 124, 112), page(2), q(1868, 364, 88, 128), blue, drop, grit]
    raise SystemExit('모르는 지역: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['murder01', 'murder02', 'murder04', 'murder03']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
