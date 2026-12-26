#!/usr/bin/env python3
"""R2964 8부 다섯 보스(하나로 묶인 악몽·교주가 기다리는 전쟁·돌아오는 현실의 기억·처음 세웠던 목표·사몽의 문턱) 장면의 그림 시트. 짜임은 R2963 과 같다(띠 넷 + 256px 칸 열둘).
매듭·잠든 신도·배양조·두 창문·작전판·합일 회로·질서의 방벽 같은 큰 물건은 그 방에 이미 선 것(assets/r1740/atlas)이고, 신경선·이음새·이마의 칩·이름표·기억 조각·황금 판은 새로 그린 임시 그림이다(최종 아트가 아니다).
15세에 맞춰 잠든 사람은 다치지 않은 모습 그대로 두고, 내려 쥐는 팔은 배양체의 것만 쓴다.
쓰는 법: python3 r96/qa/r2964/stage-sheets.py [지역…]  (numpy 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2963', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2963'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, CELL, lerp, strip, done, beam, wisp, fit, crop, draw4, shard, spark, whole, neon, mid, INK = (getattr(R, k) for k in 'W H CELL lerp strip done beam wisp fit crop draw4 shard spark whole neon mid INK'.split()); OUT = os.path.join(os.path.dirname(R.OUT), 'r2964'); vein, order = R.R.signal, R.R.R.order


# ── 띠 ──
def nerve(glow, hot):
    """신경 다발: 검은 관 세 가닥이 서로 꼬이고 그 사이로 빛이 샌다. 마디마다 굵은 고리가 죈다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2; Y = lambda x, k: mid + math.sin(x / L * math.tau * 4 + k * math.tau / 3) * 66
    d.line([(x, mid) for x in range(-20, L + 21, 12)], fill=(8, 7, 11, 255), width=132); d.line((0, mid, L, mid), fill=glow + (255,), width=104); d.line((0, mid, L, mid), fill=hot + (255,), width=40)
    for k in range(3):
        P = [(x, Y(x, k)) for x in range(-20, L + 21, 10)]
        for w, col in ((50, (8, 7, 11)), (36, (44, 38, 48))): d.line(P, fill=col + (255,), width=w, joint='curve')
        d.line([(x, y - 9) for x, y in P], fill=(120, 108, 124, 255), width=8, joint='curve')
    for i in range(4): x = (i + .5) * L / 4; d.rounded_rectangle((x - 30, mid - 92, x + 30, mid + 92), 14, fill=(8, 7, 11, 255)); d.rounded_rectangle((x - 20, mid - 80, x + 20, mid + 80), 10, fill=(72, 66, 80, 255)); d.rectangle((x - 20, mid - 58, x + 20, mid - 38), fill=(168, 160, 178, 255))
    return done(im)


def seam():
    """성벽의 이음새: 위는 누런 벽돌, 아래는 회색 돌. 맞지 않는 금 사이로 흰빛이 샌다"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(21); L = W * 2; T = mid * 2
    for top, base, n in ((True, (150, 98, 66), 22), (False, (108, 110, 118), 17)):
        for j in range(2):
            for i in range(-1, n + 1):
                x = (i + (j % 2) * .5) * L / n; y = (16 + j * (mid - 26) / 2) if top else (mid + 10 + j * (mid - 26) / 2); d.rounded_rectangle((x, y, x + L / n - 8, y + (mid - 26) / 2 - 7), 7, fill=(16, 12, 14, 255)); d.rounded_rectangle((x + 5, y + 5, x + L / n - 13, y + (mid - 26) / 2 - 12), 6, fill=lerp(base, (30, 24, 26), r.uniform(0, .4)) + (255,)); d.line((x + 10, y + 11, x + L / n - 20, y + 11), fill=lerp(base, (255, 246, 230), .45) + (255,), width=6)
    P = [(i * L / 40, mid + (0 if i % 40 == 0 else r.uniform(-24, 24))) for i in range(41)]
    for w, col in ((46, (20, 14, 16)), (30, (238, 226, 196)), (12, (255, 255, 250))): d.line(P, fill=col + (255,), width=w, joint='curve')
    return done(im)


# ── 물건 ──
def chip():
    """이마에 심는 전자 칩: 네모난 판, 금빛 발, 가운데 붉은 눈"""
    def f(d, im):
        for i in range(5):
            v = 300 + i * 106
            for a in ((130, v, 894, v), (v, 130, v, 894)): d.line(a, fill=INK + (255,), width=58); d.line(a, fill=(206, 166, 88, 255), width=32)
        d.rounded_rectangle((214, 214, 810, 810), 54, fill=INK + (255,)); d.rounded_rectangle((242, 242, 782, 782), 40, fill=(52, 48, 62, 255)); d.polygon([(262, 262), (762, 262), (700, 330), (330, 330), (330, 700), (262, 762)], fill=(98, 92, 112, 255)); d.ellipse((366, 366, 658, 658), fill=INK + (255,)); d.ellipse((394, 394, 630, 630), fill=(220, 54, 58, 255)); d.ellipse((440, 430, 540, 520), fill=(255, 222, 208, 255))
    return draw4(f)


def plate(k):
    """신도의 이름표. 0 = 손으로 쓴 이름이 두 줄 있다(글자로 읽히지 않는 흘림 줄), 1 = 이름이 갈려 나가고 긁힌 자국만 남았다"""
    def f(d, im):
        r = random.Random(6); q = [(120, 330), (880, 260), (904, 700), (140, 774)]; L = lambda u, v: (q[0][0] + (q[1][0] - q[0][0]) * u + (q[3][0] - q[0][0]) * v, q[0][1] + (q[1][1] - q[0][1]) * u + (q[3][1] - q[0][1]) * v)
        d.line(q + q[:2], fill=INK + (255,), width=60, joint='curve'); d.polygon(q, fill=((206, 196, 172), (112, 112, 122))[k] + (255,)); d.polygon([L(0, 0), L(1, 0), L(.97, .1), L(.03, .1), L(.03, 1), L(0, 1)], fill=((248, 242, 222), (160, 160, 170))[k] + (255,))
        if k == 0:
            for v, e in ((.36, .84), (.68, .66)): d.line([L(.16 + t * (e - .16) / 22, v + .085 * math.sin(t * 1.7 + v * 9) * (1 if t % 5 else .3)) for t in range(23)], fill=(46, 38, 48, 255), width=30, joint='curve')
        else:
            for _ in range(26): u, v = r.uniform(.08, .8), r.uniform(.2, .84); d.line([L(u, v), L(u + r.uniform(.08, .2), v - r.uniform(.02, .12))], fill=((64, 62, 74), (176, 176, 188))[_ % 2] + (255,), width=14)
        for u in (.05, .95): x, y = L(u, .5); d.ellipse((x - 22, y - 22, x + 22, y + 22), fill=INK + (255,))
    return draw4(f)


def arm():
    """배양된 거대한 몸의 팔: 어깨 대신 쇠고리와 검은 관에 매달려 있다"""
    im = crop('cult02', 0, 160, 150, 380); m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([(40, 128), (122, 150), (104, 232), (98, 300), (96, 346), (36, 379), (0, 379), (0, 318), (44, 288), (50, 226)], fill=255)
    a = Image.new('L', im.size); a.paste(im.getchannel('A'), (0, 0), m); im.putalpha(a); im = im.resize((im.width * 4, im.height * 4), Image.LANCZOS); d = ImageDraw.Draw(im)
    for i, x in enumerate((250, 310, 370, 430)): P = [(x + (i - 1.5) * 12, 610), (x + (i - 1.5) * 44, 420), (x - (i - 1.5) * 20, 200), (x + (i - 1.5) * 26, 40)]; [d.line(P, fill=c + (255,), width=w, joint='curve') for w, c in ((58, INK), (40, (42, 40, 50)))]; d.line([(u - 9, v) for u, v in P], fill=(116, 112, 128, 255), width=8, joint='curve')
    c = [(128, 520), (512, 610), (490, 716), (112, 622)]; d.line(c + c[:2], fill=INK + (255,), width=34, joint='curve'); d.polygon(c, fill=(92, 92, 106, 255)); d.line((c[0], c[1]), fill=(196, 198, 212, 255), width=18); [d.ellipse((x - 17, y - 17, x + 17, y + 17), fill=(228, 70, 64, 255)) for x, y in ((210, 596), (312, 620), (414, 644))]
    return fit(whole(im), base=True)


def piece(box, n, warm):
    """기억 조각: 깨진 유리 한 쪽에 그때의 장면이 비친다"""
    im = Image.new('RGBA', (CELL * 4, CELL * 4)); r = random.Random(n); c = 512; q = [(c + math.cos(t) * a * 460, c + math.sin(t) * a * 460) for t, a in ((i / 6 * math.tau + n * .7 + r.uniform(-.2, .2), r.uniform(.68, 1)) for i in range(6))]; m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(q, fill=255)
    s = crop('cult05', *box); g = Image.new('RGBA', s.size, ((236, 214, 176), (176, 196, 226))[not warm] + (255,)); g.alpha_composite(s); k = 1024 / min(g.size); g = g.resize((round(g.width * k), round(g.height * k)), Image.LANCZOS); g = g.crop(((g.width - 1024) // 2, (g.height - 1024) // 2, (g.width + 1024) // 2, (g.height + 1024) // 2)); im.paste(g, (0, 0), m); d = ImageDraw.Draw(im)
    v = Image.new('RGBA', im.size); ImageDraw.Draw(v).polygon([(0, 700), (760, 0), (900, 0), (0, 860)], fill=(255, 255, 255, 96)); v.putalpha(Image.composite(v.getchannel('A'), Image.new('L', im.size), m)); im.alpha_composite(v)
    for w, col in ((54, INK), (24, (214, 230, 246))): ImageDraw.Draw(im).line(q + q[:2], fill=col + (255,), width=w, joint='curve')
    return im.resize((CELL, CELL), Image.LANCZOS)


def board():
    """질서의 방벽에서 떨어져 나온 황금 판 하나: 위가 뾰족하고 가운데 흰 줄이 서 있다"""
    def f(d, im):
        q = [(512, 30), (690, 230), (660, 960), (364, 960), (334, 230)]; d.line(q + q[:2], fill=INK + (255,), width=54, joint='curve'); d.polygon(q, fill=(186, 146, 70, 255)); d.polygon([q[0], q[4], q[3], (430, 960), (420, 260)], fill=(248, 216, 132, 255)); d.polygon([(512, 190), (612, 306), (594, 890), (430, 890), (412, 306)], fill=(44, 40, 54, 255)); d.line((512, 330, 512, 820), fill=(255, 250, 232, 255), width=24); d.ellipse((466, 284, 558, 376), fill=(255, 250, 232, 255))
    return draw4(f)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2964.js 의 C 와 같다"""
    q = lambda *a: fit(whole(crop(z, *a)), base=True); red = spark((255, 96, 84)); gold = spark((255, 206, 112)); grit = shard((24, 24, 28), (92, 94, 104), (170, 174, 184)); bit = shard((10, 8, 13), (48, 38, 50), (196, 70, 74)); drop = shard((60, 14, 22), (170, 56, 62), (255, 190, 180)); glass = shard((40, 60, 86), (150, 184, 216), (244, 250, 255)); brick = shard((70, 42, 30), (150, 98, 66), (214, 176, 140))
    if z == 'cult01': return [nerve((150, 26, 34), (255, 96, 84)), neon((255, 238, 228), (236, 78, 70), (66, 12, 18)), beam((255, 226, 196)), wisp((96, 62, 82), 5, (22, 14, 22))], [q(0, 0, 337, 372), q(453, 515, 218, 151), q(340, 0, 165, 316), q(508, 262, 126, 250), q(508, 0, 161, 259), q(0, 375, 174, 250), q(340, 319, 110, 197), q(177, 519, 187, 127), chip(), red, bit, grit]
    if z == 'cult02': return [nerve((120, 70, 40), (255, 190, 120)), vein(), beam((255, 214, 170)), wisp((120, 66, 70), 8, (30, 14, 18))], [arm(), q(660, 0, 153, 244), q(0, 642, 190, 254), q(193, 642, 224, 197), q(660, 247, 156, 235), plate(0), plate(1), q(420, 642, 187, 127), q(660, 485, 78, 116), gold, drop, grit]
    if z == 'cult05': return [seam(), neon((250, 250, 255), (150, 190, 236), (30, 44, 84)), beam((255, 236, 200)), wisp((116, 128, 158), 6, (30, 34, 48))], [q(257, 0, 137, 230), q(397, 0, 137, 230), q(0, 0, 254, 320), q(257, 233, 250, 222), q(654, 577, 105, 135), piece((262, 238, 220, 190), 1, True), piece((285, 40, 90, 130), 2, True), piece((425, 40, 90, 130), 3, False), piece((654, 577, 105, 125), 4, False), spark((190, 222, 255)), brick, glass]
    if z == 'cult06': return [neon((255, 238, 228), (236, 78, 70), (66, 12, 18)), neon((240, 250, 255), (92, 160, 240), (16, 34, 74)), beam((226, 240, 255)), wisp((84, 80, 104), 11, (20, 18, 28))], [q(0, 0, 244, 296), q(247, 0, 166, 254), q(291, 482, 233, 153), q(247, 257, 250, 222), q(0, 299, 138, 210), q(416, 0, 89, 230), q(508, 0, 96, 191), q(141, 482, 147, 172), chip(), spark((150, 206, 255)), bit, grit]
    if z == 'cult03': return [nerve((150, 26, 34), (255, 96, 84)), order((255, 252, 232), (244, 196, 92), (92, 58, 20)), beam((255, 234, 182)), wisp((110, 84, 70), 9, (26, 18, 18))], [q(0, 351, 176, 241), q(0, 0, 339, 348), q(342, 0, 176, 265), q(179, 521, 211, 230), q(342, 268, 126, 250), q(521, 0, 84, 205), q(521, 208, 110, 197), board(), q(393, 521, 187, 127), gold, shard((96, 64, 22), (206, 162, 76), (255, 240, 190)), bit]
    raise SystemExit('모르는 지역: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['cult01', 'cult02', 'cult05', 'cult06', 'cult03']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
