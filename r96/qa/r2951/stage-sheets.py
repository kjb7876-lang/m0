#!/usr/bin/env python3
"""R2951 1부 보스 장면의 그림 시트. 지역마다 한 장(1024×1024): 위 256px 은 띠 넷(64px, 가로로 이어짐), 아래는 256px 칸 열둘.
칸은 그 방에 이미 선 조형물(assets/r1740/atlas, assets/r105/props)에서 떼어 오고, 띠·깃·불티 같은 작은 조각만 여기서 그린다.
쓰는 법: python3 r96/qa/r2951/stage-sheets.py [지역…]"""
import math, os, random, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, '..', '..', 'runtime-text', 'assets'); OUT = os.path.join(A, 'r2951')
W, H, N = 1024, 64, 4  # 띠 한 줄, 겹쳐 그려 줄이는 배수
CELL = 256


def lerp(a, b, k): return tuple(int(x + (y - x) * k) for x, y in zip(a, b))


def strip(): return Image.new('RGBA', (W * 2, H * N), (0, 0, 0, 0))


def done(im): return im.resize((W, H), Image.LANCZOS)


def wave(x, k, p): return math.sin(x / (W * 2) * math.tau * k + p)


def silk(seed, fibres, ink=(38, 30, 46), base=(196, 190, 204), light=(252, 250, 255), spread=.34):
    """꼬인 거미줄: 가는 올 여럿이 서로 감기고 군데군데 이슬이 맺힌다"""
    r = random.Random(seed); im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2
    rows = [(r.randint(2, 7), r.random() * 6.3, r.uniform(.2, 1), r.random()) for _ in range(fibres)]
    for pas in (0, 1):
        for k, p, a, t in rows:
            pts = [(x, mid + wave(x, k, p) * a * H * N * spread * (.72 + .28 * wave(x, 3, p * 2))) for x in range(0, W * 2 + 1, 16)]
            d.line(pts, fill=(ink if pas == 0 else lerp(base, light, t)) + (255,), width=17 if pas == 0 else 8, joint='curve')
    for _ in range(26):
        x = r.randrange(40, W * 2 - 40); k, p, a, t = r.choice(rows); y = mid + wave(x, k, p) * a * H * N * spread * (.72 + .28 * wave(x, 3, p * 2)); q = r.uniform(7, 15)
        d.ellipse((x - q, y - q * .8, x + q, y + q * .8), fill=ink + (255,)); d.ellipse((x - q + 4, y - q * .8 + 4, x + q - 4, y + q * .8 - 4), fill=light + (255,))
    return done(im)


def chain(hot):
    """쇠사슬: 마주 보는 고리와 옆으로 선 고리가 번갈아 잇는다"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; n = 16; step = W * 2 / n; dark, base, hi = (14, 11, 13), (70, 60, 60), (186, 170, 160)
    def ring(cx, edge):
        L = step * .82; h = H * N * (.17 if edge else .43)
        box = (cx - L, mid - h, cx + L, mid + h); d.rounded_rectangle(box, h, outline=None if edge else dark + (255,), width=0 if edge else 58, fill=dark + (255,) if edge else None)
        g = 11; b2 = (box[0] + g, box[1] + g, box[2] - g, box[3] - g)
        if edge:
            d.rounded_rectangle(b2, h - g, fill=base + (255,)); d.line((cx - L * .8, mid - h * .35, cx + L * .7, mid - h * .35), fill=hi + (255,), width=9)
        else:
            d.rounded_rectangle(b2, h - g, outline=base + (255,), width=36); d.arc((b2[0] + 7, b2[1] + 7, b2[2] - 7, b2[3] - 7), 190, 330, fill=hi + (255,), width=10)
            if hot: d.arc((b2[0] + 16, b2[1] + 16, b2[2] - 16, b2[3] - 16), 20, 160, fill=(255, 116, 44, 255), width=9)
    for i in range(-1, n + 1, 2): ring((i + 1.5) * step, True)
    for i in range(-1, n + 1, 2): ring((i + .5) * step, False)
    return done(im)


def weed(seed):
    """머리카락 같은 수초: 짙은 잎 여럿이 한 줄기로 엉키고 끝이 갈라진다"""
    r = random.Random(seed); im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2
    for i in range(20):
        k, p, a, t = r.randint(1, 5), r.random() * 6.3, r.uniform(.1, .82), r.random(); w = r.randint(16, 40); c = lerp((26, 42, 30), (104, 126, 62), t * (i / 20))
        pts = [(x, mid + wave(x, k, p) * a * H * N * .33) for x in range(0, W * 2 + 1, 16)]
        d.line(pts, fill=(9, 14, 11, 255), width=w + 10, joint='curve'); d.line(pts, fill=c + (255,), width=w, joint='curve'); d.line([(x, y - w * .22) for x, y in pts], fill=lerp(c, (190, 206, 128), .45) + (255,), width=max(4, w // 7), joint='curve')
    return done(im)


def flame(cols, seed):
    """세로로 타오르는 기둥 불: 바깥 붉음, 안쪽 노랑, 가장자리는 혀처럼 갈라진다(띠의 가로가 높이)"""
    r = random.Random(seed); im = strip(); mid = H * N / 2; ph = [r.random() * 6.3 for _ in range(6)]
    for k, c in enumerate(cols):
        m = Image.new('L', im.size, 0); d = ImageDraw.Draw(m); sc = (1, .72, .4)[k]; up, dn = [], []
        for x in range(0, W * 2 + 1, 8):
            e = .62 + .2 * wave(x, 7 + k, ph[0] + k) + .14 * wave(x, 17, ph[1] + k * 2) + .08 * wave(x, 39, ph[2]); g = .62 + .2 * wave(x, 6 + k, ph[3] + k) + .14 * wave(x, 19, ph[4] + k) + .08 * wave(x, 43, ph[5])
            up.append((x, mid - H * N * .46 * e * sc)); dn.append((x, mid + H * N * .46 * g * sc))
        d.polygon(up + dn[::-1], fill=255); im.paste(Image.new('RGBA', im.size, c + (255,)), (0, 0), m)
    return done(im)


def beam(c):
    """부드러운 빛기둥: 가운데가 밝고 세로 결이 있다"""
    im = Image.new('RGBA', (W, H)); px = im.load(); r = random.Random(5); g = [r.uniform(.72, 1) for _ in range(H)]
    for y in range(H):
        k = max(0, 1 - abs((y + .5) / H * 2 - 1)); a = k * k * (3 - 2 * k) * g[y]; q = lerp(c, (255, 253, 244), min(1, a * a * 1.1))
        for x in range(W): px[x, y] = q + (int(255 * a),)
    return im


def wisp(c, seed, ink):
    """넋의 실·그림자 줄기: 굵기가 숨 쉬고 가장자리가 먹처럼 풀린다"""
    r = random.Random(seed); im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2
    for i in range(9):
        k, p, a, t = r.randint(1, 4), r.random() * 6.3, r.uniform(0, .7), i / 8; pts = [(x, mid + wave(x, k, p) * a * H * N * .3) for x in range(0, W * 2 + 1, 16)]; w = int(54 - 40 * t)
        d.line(pts, fill=lerp(ink, c, t) + (int(90 + 165 * t),), width=w, joint='curve')
    return done(im.filter(ImageFilter.GaussianBlur(5)))


def fit(im, pad=10, base=False):
    """칸 하나에 맞춘다. base = 바닥에 서는 것(아래 가운데에 붙임)"""
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()); k = min((CELL - pad * 2) / im.width, (CELL - pad * 2) / im.height); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    o = Image.new('RGBA', (CELL, CELL)); o.alpha_composite(im, ((CELL - im.width) // 2, CELL - pad - im.height if base else (CELL - im.height) // 2)); return o


def src(rel): return Image.open(os.path.join(A, rel)).convert('RGBA')


def whole(im):
    """가장 큰 한 덩어리만 남긴다(잘라 낸 자리에 떠 있는 찌꺼기를 지움)"""
    m = im.getchannel('A').point(lambda v: 255 if v > 60 else 0); best, size = None, 0
    for y in range(4, im.height, 12):
        for x in range(4, im.width, 12):
            if m.getpixel((x, y)) != 255: continue
            ImageDraw.floodfill(m, (x, y), 128); one = m.point(lambda v: 255 if v == 128 else 0); n = one.histogram()[255]; m = m.point(lambda v: 90 if v == 128 else v)
            if n > size: best, size = one, n
    o = im.copy(); o.putalpha(ImageChops.multiply(im.getchannel('A'), best.filter(ImageFilter.MaxFilter(3)))); return o


def poly(im, pts):
    m = Image.new('L', (im.width * 4, im.height * 4), 0); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in pts], fill=255); o = im.copy(); o.putalpha(ImageChops.multiply(im.getchannel('A'), m.resize(im.size, Image.LANCZOS))); return o


def draw4(fn):
    im = Image.new('RGBA', (CELL * 4, CELL * 4)); fn(ImageDraw.Draw(im), im); return im.resize((CELL, CELL), Image.LANCZOS)


def feather(tone=((150, 140, 140), (246, 240, 230)), ink=(20, 14, 18)):
    def f(d, im):
        r = random.Random(77); top, bot = [], []
        for i in range(61):
            k = i / 60; x = 50 + k * 900; b = 512 - math.sin(k * math.pi) * 90; w = 250 * math.sin(math.pi * k ** .62) * (1 - k * .3) * (1 if k < .93 else (1 - k) / .07)
            top.append((x, b - w * .42 + (r.random() < .16) * 26)); bot.append((x, b + w * .58 - (r.random() < .16) * 34))
        d.polygon(top + bot[::-1], fill=ink + (255,)); d.line(top + bot[::-1] + top[:1], fill=ink + (255,), width=26, joint='curve')
        inn = Image.new('L', im.size, 0); ImageDraw.Draw(inn).polygon(top + bot[::-1], fill=255); q = Image.new('RGBA', im.size)
        e = ImageDraw.Draw(q)
        for x in range(0, 1024, 4): e.line((x, 0, x, 1024), fill=lerp(tone[0], tone[1], min(1, x / 700)) + (255,), width=4)
        for i in range(60):
            k = i / 60; x = 50 + k * 900; b = 512 - math.sin(k * math.pi) * 90; c = lerp(tone[0], ink, .45 if i % 4 == 0 else .12) + (255,)
            e.line((x, b, x + 95, b - 210), fill=c, width=7); e.line((x, b, x + 105, b + 260), fill=c, width=7)
        im.paste(q, (0, 0), inn); d.line([(30 + k * 9.2, 520 - math.sin(k / 100 * math.pi) * 96) for k in range(101)], fill=ink + (255,), width=17, joint='curve'); d.line([(30 + k * 9.2, 517 - math.sin(k / 100 * math.pi) * 96) for k in range(101)], fill=(232, 222, 206, 255), width=6)
    return draw4(f)


def bone():
    def f(d, im):
        for g, c in ((26, (24, 18, 22)), (0, (206, 196, 176))):
            d.line((250, 560, 780, 440), fill=c + (255,), width=86 + g * 2)
            for x, y in ((230, 500), (250, 622), (770, 372), (802, 500)): d.ellipse((x - 74 - g, y - 66 - g, x + 74 + g, y + 66 + g), fill=c + (255,))
        d.line((270, 528, 760, 416), fill=(246, 240, 224, 255), width=22); d.line((280, 590, 780, 476), fill=(150, 136, 122, 255), width=18)
    return draw4(f)


def shard(dark, base, hi, ink=(12, 9, 14)):
    def f(d, im):
        q = [(150, 560), (420, 330), (800, 300), (900, 470), (640, 640), (330, 720)]
        d.polygon(q, fill=base + (255,)); d.polygon([q[0], q[1], (520, 520), q[5]], fill=dark + (255,)); d.polygon([q[1], q[2], (700, 450), (520, 520)], fill=hi + (255,)); d.line(q + q[:2], fill=ink + (255,), width=30, joint='curve'); d.line([q[1], (520, 520), q[4]], fill=ink + (255,), width=10); d.line([(520, 520), (700, 450), q[3]], fill=ink + (255,), width=10)
    return draw4(f)


def spark(c, core=(255, 244, 214)):
    def f(d, im): d.polygon([(40, 512), (440, 400), (984, 512), (440, 624)], fill=c + (255,)); d.polygon([(230, 512), (470, 462), (820, 512), (470, 562)], fill=core + (255,))
    return draw4(f)


def ash(c=(146, 141, 137)):
    def f(d, im):
        r = random.Random(9); q = [(512 + math.cos(i / 13 * math.tau) * r.uniform(170, 330), 512 + math.sin(i / 13 * math.tau) * r.uniform(110, 210)) for i in range(13)]
        d.polygon(q, fill=c + (255,)); d.line(q + q[:2], fill=(38, 34, 36, 255), width=24, joint='curve'); d.line([q[7], (500, 500), q[1]], fill=(86, 80, 80, 255), width=16)
    return draw4(f)


def soft(im, mask, items):
    """가면 안쪽에 부드러운 그늘과 빛을 얹는다: (타원, 색, 세기, 번짐)"""
    for box, c, k, bl in items:
        m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse(box, fill=int(255 * k)); m = ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(bl)), mask); im.paste(Image.new('RGBA', im.size, c + (255,)), (0, 0), m)


def face(warm=False):
    """물밑에서 떠오르는 얼굴: 감은 눈, 물에 풀린 머리카락. warm = 잠깐 돌아온 사람의 얼굴빛"""
    base, sh, hi, hair = ((222, 184, 150), (134, 82, 62), (255, 236, 206), (44, 28, 22)) if warm else ((172, 196, 186), (54, 86, 84), (236, 250, 240), (16, 26, 24))
    def f(d, im):
        r = random.Random(12)
        def lock(x0, y0, sx, w, c): pts = [(x0 + sx * k / 14 + math.sin(k * .5 + x0) * 24, y0 + k * 52) for k in range(15)]; d.line(pts, fill=c + (255,), width=w, joint='curve')
        for i in range(26): t = i / 25; lock(210 + t * 600, 150 + abs(t - .5) * 260, (t - .5) * 420 + r.uniform(-50, 50), r.randint(22, 46), lerp(hair, (70, 92, 70) if not warm else (92, 60, 44), r.random() * .5))
        m = Image.new('L', im.size, 0); q = ImageDraw.Draw(m); q.polygon([(512 + 268 * math.sin(a) * (1 if math.cos(a) > -.1 else 1 - .3 * (-math.cos(a) - .1)), 500 - 360 * math.cos(a)) for a in [i / 80 * math.tau for i in range(80)]], fill=255)
        im.paste(Image.new('RGBA', im.size, (10, 14, 16, 255)), (0, 0), m.filter(ImageFilter.MaxFilter(17))); im.paste(Image.new('RGBA', im.size, base + (255,)), (0, 0), m)
        soft(im, m, [((560, 100, 900, 960), sh, .75, 60), ((300, 640, 420, 800), sh, .55, 34), ((310, 380, 480, 500), sh, .85, 26), ((548, 380, 716, 500), sh, .95, 26), ((520, 420, 580, 640), sh, .5, 20), ((330, 190, 560, 350), hi, .9, 50), ((470, 430, 514, 620), hi, .8, 14), ((330, 540, 440, 640), hi, .55, 30), ((440, 800, 560, 850), hi, .4, 20)])
        e = ImageDraw.Draw(im); k = lerp(sh, (10, 10, 12), .7) + (255,)
        for x in (394, 632): e.arc((x - 74, 372, x + 74, 482), 18, 162, fill=k, width=17); e.arc((x - 86, 300, x + 86, 420), 205, 335, fill=lerp(sh, base, .25) + (255,), width=16); [e.line((x - 50 + j * 25, 470 + 10 * (1 - abs(j - 2) / 2), x - 58 + j * 29, 496), fill=k, width=7) for j in range(5)]
        e.arc((470, 590, 560, 652), 20, 160, fill=k, width=13); e.line([(430, 742), (474, 728), (512, 738), (552, 728), (600, 744)], fill=k, width=15, joint='curve'); e.arc((452, 700, 578, 792), 35, 145, fill=lerp(sh, base, .3) + (255,), width=14)
        for i in range(34):
            g = -1 if i % 2 else 1; t = (i // 2) / 16; x1 = 512 + g * (130 + 190 * t); y1 = 640 - 330 * (1 - t) ** 1.4 * .9
            pts = [((1 - k) ** 2 * (512 + g * 6) + 2 * k * (1 - k) * (512 + g * (150 + 130 * t)) + k * k * x1, (1 - k) ** 2 * (112 + t * 26) + 2 * k * (1 - k) * (96 + 70 * (1 - t)) + k * k * y1) for k in [j / 14 for j in range(15)]]; d.line(pts, fill=lerp(hair, (70, 92, 70) if not warm else (92, 60, 44), r.random() * .6) + (255,), width=r.randint(16, 30), joint='curve')
        for i in range(9): t = i / 8; lock(250 + t * 520, 150 + abs(t - .5) * 200, (t - .5) * 620, r.randint(12, 26), lerp(hair, (90, 116, 86) if not warm else (110, 76, 56), r.random() * .6)) if abs(t - .5) > .2 else None
    return draw4(f)


def skull():
    """종처럼 매달린 머리뼈"""
    def f(d, im):
        m = Image.new('L', im.size, 0); q = ImageDraw.Draw(m); q.ellipse((230, 130, 800, 690), fill=255); q.rounded_rectangle((350, 560, 680, 860), 70, fill=255)
        im.paste(Image.new('RGBA', im.size, (18, 14, 18, 255)), (0, 0), m.filter(ImageFilter.MaxFilter(33))); im.paste(Image.new('RGBA', im.size, (206, 198, 182, 255)), (0, 0), m)
        soft(im, m, [((600, 130, 900, 900), (104, 92, 96), .85, 60), ((280, 180, 560, 400), (250, 246, 232), .9, 46), ((300, 560, 420, 700), (120, 106, 104), .7, 24)]); e = ImageDraw.Draw(im); k = (22, 15, 24, 255)
        e.ellipse((318, 430, 486, 600), fill=k); e.ellipse((556, 430, 718, 600), fill=k); e.polygon([(520, 590), (478, 690), (562, 690)], fill=k); [e.line((x, 740, x, 850), fill=k, width=12) for x in range(400, 660, 44)]; e.line((362, 745, 670, 745), fill=k, width=12)
        e.line([(640, 150), (600, 250), (650, 320), (620, 400)], fill=(70, 58, 62, 255), width=10, joint='curve')
    return draw4(f)


def lock():
    """소환진 한가운데의 자물쇠: 열쇠 구멍에서 불빛이 샌다"""
    def f(d, im):
        ink, iron, lo, hi = (12, 10, 12, 255), (78, 76, 82, 255), (44, 42, 48, 255), (176, 172, 174, 255)
        d.arc((300, 60, 724, 640), 180, 360, fill=ink, width=130); d.arc((324, 84, 700, 616), 180, 360, fill=iron, width=82); d.arc((336, 96, 688, 604), 196, 262, fill=hi, width=20); d.line((360, 340, 360, 470), fill=iron, width=76); d.line((664, 340, 664, 470), fill=lo, width=76)
        d.rounded_rectangle((190, 420, 834, 960), 60, fill=ink); d.rounded_rectangle((216, 446, 808, 934), 40, fill=iron); d.polygon([(620, 446), (808, 446), (808, 934), (520, 934)], fill=lo); d.line((240, 474, 780, 474), fill=hi, width=16); d.line((244, 480, 244, 900), fill=hi, width=10)
        for x in (270, 754):
            for y in (504, 880): d.ellipse((x - 24, y - 24, x + 24, y + 24), fill=ink); d.ellipse((x - 14, y - 16, x + 12, y + 8), fill=hi)
        for g, c in ((34, (150, 30, 12, 255)), (16, (244, 104, 34, 255)), (0, (255, 232, 170, 255))): d.ellipse((512 - 62 - g, 580 - g, 512 + 62 + g, 704 + g), fill=c); d.polygon([(486 - g, 680), (538 + g, 680), (566 + g, 850 + g), (458 - g, 850 + g)], fill=c)
    return draw4(f)


def drop(c, hi, ink):
    def f(d, im):
        q = [(120, 540)] + [(560 + 250 * math.cos(a), 512 + 170 * math.sin(a)) for a in [-2.2 + i / 24 * 4.4 for i in range(25)]]
        d.polygon(q, fill=c + (255,)); d.line(q + q[:2], fill=ink + (255,), width=26, joint='curve'); d.ellipse((560, 400, 700, 480), fill=hi + (255,))
    return draw4(f)


def crest(c, core):
    """갑옷과 묘비에 새겨진 나무 문양(assets/r1740/atlas/dist04 의 방패·묘비와 같은 모양)"""
    def f(d, im):
        for w, q in ((70, c + (120,)), (34, c + (255,)), (12, core + (255,))):
            d.ellipse((130, 130, 894, 894), outline=q, width=w); d.line((512, 860, 512, 250), fill=q, width=w)
            for y, l in ((640, 250), (510, 235), (390, 170)):
                for s in (-1, 1): d.line((512, y, 512 + s * l, y - l * .8), fill=q, width=w)
    return draw4(f)


A1 = lambda z: src(f'r1740/atlas/{z}.webp')
crop = lambda z, x, y, w, h: A1(z).crop((x, y, x + w, y + h))
WHITE = (232, 236, 255)


def hands(i):
    return whole(poly(src('r105/props/dist02-hands.webp'), [[(0, 150), (100, 150), (146, 214), (174, 270), (206, 304), (222, 441), (0, 441)], [(120, 0), (390, 0), (390, 160), (314, 200), (312, 430), (210, 430), (208, 300), (178, 262), (150, 200), (120, 160)], [(316, 200), (380, 190), (512, 180), (512, 441), (300, 441)]][i]))


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2951.js 의 CELLS 와 같다"""
    if z == 'dist01':
        ck = crop(z, 48, 320, 98, 140); sw = crop(z, 372, 369, 108, 126)
        return [silk(3, 7), silk(8, 16, spread=.44), beam((178, 128, 255)), wisp((214, 176, 255), 4, (92, 44, 150))], [fit(ck, base=True), fit(skull()), fit(sw, base=True), feather(), bone(), shard((84, 50, 132), (146, 98, 214), (222, 196, 255)), spark((186, 130, 255))]
    if z == 'dist02':
        wd = src('r105/props/dist02-waterweed.webp')
        return [weed(6), wisp((66, 112, 102), 7, (10, 22, 22)), beam((255, 236, 190)), wisp((214, 255, 236), 9, (40, 120, 104))], [fit(hands(0), base=True), fit(hands(1), base=True), fit(hands(2), base=True), face(), fit(wd), feather(), drop((46, 96, 90), (206, 240, 226), (8, 16, 17)), spark((150, 214, 190), (236, 255, 246)), face(True)]
    if z == 'dist03':
        ch = src('r105/props/dist03-chain.webp')
        return [chain(True), wisp((10, 6, 9), 11, (30, 12, 16)), beam((255, 96, 60)), flame(((150, 24, 18), (238, 92, 34), (255, 214, 130)), 3)], [fit(poly(ch, [(296, 150), (330, 140), (448, 200), (448, 281), (300, 281)])), shard((44, 38, 42), (92, 82, 84), (156, 144, 140)), ash(), spark((255, 98, 40)), fit(ch)]
    if z == 'dist04':
        sw = crop(z, 322, 187, 80, 161); hd = crop(z, 405, 333, 104, 122); gv = crop(z, 66, 209, 153, 154)
        return [wisp((190, 236, 255), 13, (34, 84, 120)), chain(False), beam((150, 214, 255)), flame(((26, 62, 106), (86, 164, 220), (226, 248, 255)), 8)], [fit(sw, base=True), fit(hd, base=True), fit(gv, base=True), crest((120, 206, 255), (238, 251, 255)), ash((168, 176, 188)), shard((58, 62, 72), (120, 128, 142), (206, 216, 228)), spark((130, 206, 255))]
    if z == 'dist05':
        return [chain(True), flame(((150, 26, 14), (240, 104, 32), (255, 226, 150)), 5), beam((255, 150, 72)), wisp((255, 210, 140), 15, (170, 50, 20))], [lock(), shard((40, 36, 40), (84, 78, 82), (150, 140, 138)), spark((255, 112, 40)), ash()]
    if z == 'dist06':
        g = lambda x, y, w, h: crop(z, x, y, w, h)
        return [chain(True), flame(((132, 16, 10), (236, 84, 24), (255, 216, 124)), 2), beam((255, 128, 60)), wisp((22, 12, 26), 17, (52, 26, 60))], [fit(g(194, 383, 88, 156)), fit(g(417, 202, 86, 169)), fit(g(417, 374, 87, 159)), fit(poly(g(142, 0, 156, 200), [(0, 56), (62, 56), (62, 200), (0, 200)])), fit(poly(g(301, 0, 121, 199), [(8, 40), (92, 60), (92, 170), (30, 170), (8, 90)])), fit(g(301, 202, 113, 195), base=True), shard((38, 30, 34), (86, 72, 74), (168, 146, 138)), spark((255, 104, 34)), ash()]
    raise SystemExit('모르는 지역: ' + z)


def main():
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or [f'dist0{i}' for i in range(1, 7)]:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=88, method=6); print(z, len(cells), os.path.getsize(p))


main()
