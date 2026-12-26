#!/usr/bin/env python3
"""R2959 4부 네 보스(고블린 두목·타락천사 기사·꼭두각시 실안개·불면귀) 장면의 그림 시트. 짜임은 R2958 과 같다(띠 넷 + 256px 칸 열둘).
조형물은 그 방에 이미 선 것(assets/r1740/atlas), 늑대·기사·불면귀는 게임이 이미 쓰는 2D 시트(assets/r1395, r1377)의 한 장면이고, 납작한 주민·말뚝·장미 인장·눈·명령문만 새로 빚는다. 스크립트로 만든 임시 그림이다.
쓰는 법: python3 r96/qa/r2959/stage-sheets.py [지역…]  (numpy 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2958', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2958'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, N, CELL, lerp, strip, done, wave, beam, wisp, fit, crop, draw4, shard, spark, whole, ash, thread = (getattr(R, k) for k in 'W H N CELL lerp strip done wave beam wisp fit crop draw4 shard spark whole ash thread'.split())
c, g, sm, X, Y, S, tube, Clay, noise, blur, dome, limbs = (getattr(R, k) for k in 'c g sm X Y S tube Clay noise blur dome limbs'.split()); BLUR = ImageFilter.GaussianBlur; A = os.path.dirname(R.OUT); OUT = os.path.join(A, 'r2959')


def frame(rel, i, base=True, rim=None, size=512):
    """게임이 이미 쓰는 시트의 한 장면. rim 이면 위쪽 테두리에 옅은 빛을 둘러 어두운 방에서 윤곽이 읽히게 한다"""
    im = Image.open(os.path.join(A, rel)).convert('RGBA').crop((i * size, 0, (i + 1) * size, size)); im = fit(whole(im), base=base)
    if rim:
        a = np.asarray(im).astype(float) / 255; al = a[..., 3]; sh = np.zeros_like(al); sh[3:, :] = al[:-3, :]; e = blur(np.clip(al - sh, 0, 1), .7)[..., None]; a[..., :3] = a[..., :3] * (1 - e * .8) + np.array(rim) / 255 * e * .8; im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    return im


# ── 띠 ──
def tune():
    """피리 소리: 나란한 다섯 결이 함께 휘고, 사이사이 짧은 숨이 끊긴다"""
    im = strip(); mid = H * N / 2; gl = Image.new('RGBA', im.size); e = ImageDraw.Draw(gl); L = []
    for i in range(5): y = (i - 2) * 38; L.append([(x, mid + y * (1 + .35 * wave(x, 2, i * .3)) + wave(x, 3, .7) * 26) for x in range(0, W * 2 + 1, 12)])
    for i, p in enumerate(L): e.line(p, fill=(126, 176, 92, 170), width=26, joint='curve')
    im = Image.alpha_composite(im, gl.filter(BLUR(10))); d = ImageDraw.Draw(im)
    for i, p in enumerate(L):
        for k in range(0, len(p) - 14, 28): d.line(p[k + (i * 5) % 9:k + 22 + (i * 3) % 6], fill=((236, 250, 200) if i % 2 == 0 else (178, 214, 130)) + (255,), width=13 if i % 2 == 0 else 8, joint='curve')
    return done(im)


def brine():
    """검은 바다의 물마루: 거의 검은 물 위로 찬 거품이 갈라진다"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(12); h = H * N; T = lambda x, a: h * .3 + wave(x, 3, .4) * 26 + wave(x, 7, 1.1) * 13 + a
    d.polygon([(x, T(x, 0)) for x in range(0, W * 2 + 1, 8)] + [(W * 2, h), (0, h)], fill=(8, 13, 24, 255))
    for i in range(1, 6): d.line([(x, T(x, i * 30) + wave(x, 4 + i, i) * 9) for x in range(0, W * 2 + 1, 12)], fill=lerp((62, 88, 118), (14, 22, 38), i / 6) + (255,), width=16 - i * 2, joint='curve')
    for x in range(0, W * 2, 13): y = T(x, r.uniform(-8, 20)); q = r.uniform(4, 17); d.ellipse((x - q, y - q * .8, x + q, y + q * .8), fill=lerp((150, 178, 204), (244, 250, 255), r.random()) + (255,))
    for _ in range(50): x = r.randrange(0, W * 2); y = T(x, r.uniform(24, 90)); d.line((x - r.uniform(14, 40), y, x + r.uniform(14, 40), y + r.uniform(-5, 5)), fill=(140, 170, 198, 235), width=6)
    return done(im)


def slash():
    """검은 칼날이 지나간 자리: 가운데는 검고 가장자리만 희게 선다"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; w = lambda x: (abs(math.sin(x / (W * 2) * math.pi)) ** .6) * 70
    for k, col in ((1.25, (84, 66, 126, 150)), (1., (232, 226, 255, 255)), (.78, (74, 56, 108, 255)), (.6, (8, 6, 14, 255))): d.polygon([(x, mid - w(x) * k) for x in range(0, W * 2 + 1, 16)] + [(x, mid + w(x) * k * .8) for x in range(W * 2, -1, -16)], fill=col)
    return done(im)


def talisman():
    """붉은 줄에 매단 부적 조각"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; r = random.Random(5); d.line((0, mid - 40, W * 2, mid - 40), fill=(40, 8, 8, 255), width=26); d.line((0, mid - 42, W * 2, mid - 42), fill=(196, 48, 38, 255), width=13)
    for i in range(16): x = (i + .5) * W * 2 / 16; t = r.uniform(-10, 10); P = [(x - 26, mid - 44), (x + 26, mid - 44), (x + 26 + t, mid + 88), (x - 26 + t, mid + 88)]; d.polygon([(a - 5 if a < x else a + 5, b + (6 if b > mid else 0)) for a, b in P], fill=(30, 12, 8, 255)); d.polygon(P, fill=(222, 192, 120, 255)); [d.line((x - 14 + t * k, mid - 26 + k * 100, x + 14 + t * k, mid - 20 + k * 100), fill=(176, 28, 24, 255), width=9) for k in (0, .3, .6)]; d.line((x, mid - 34, x + t * .8, mid + 74), fill=(176, 28, 24, 255), width=8)
    return done(im)


def command():
    """시계 너머에서 쏟아진 낯선 명령문: 뜻을 알 수 없는 기계 글자 두 줄"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(17); h = H * N; d.rectangle((0, 30, W * 2, h - 30), fill=(6, 10, 12, 235))
    for y0 in (52, 140):
        for i in range(44):
            x = i * W * 2 / 44 + 8
            if r.random() < .16: continue
            b = r.random() < .2; col = (255, 206, 120, 255) if b else (150, 236, 214, 255)
            for u in range(3):
                for v in range(4):
                    if r.random() < .5: d.rectangle((x + u * 10, y0 + v * 15, x + u * 10 + 8, y0 + v * 15 + 12), fill=col)
    return done(im)


# ── 빚은 것 ──
def stake():
    """부족의 울타리 말뚝: 불에 그슬려 뾰족하게 깎은 통나무, 붉은 천 매듭"""
    o = Clay(); n = noise(9, 6, 3)[..., None]; w = np.where(Y < -.5, .2 * np.clip((Y + .98) / .48, 0, 1), .2 + .02 * np.sin(Y * 9)); m = sm(1, .94, np.abs(X + .03 * Y) / np.maximum(w, .001)) * (Y > -.98); col = np.where((Y < -.46 + .04 * np.sin(X * 30))[..., None], c(214, 178, 122), c(112, 78, 50)) * (.6 + n * .7); o.add(.32 * dome(np.abs(X + .03 * Y) / np.maximum(w, .01)), m, col)
    for x in (-.09, .02, .1): o.paint(sm(.012, .004, np.abs(X - x - .02 * np.sin(Y * 8 + x * 40))) * (Y > -.45) * m, c(48, 30, 20), .8)
    o.paint(sm(.12, .02, np.abs(Y + .93)) * m, c(48, 30, 24), .8); limbs(o, [([(-.24, .06), (0, .12), (.24, .04)], .07, .07, .28), ([(.18, .1), (.28, .26), (.24, .44)], .06, .02, .2)], c(150, 38, 32)); return o.image(.7, key=(1., .92, .8), fill=(.4, .46, .36), base=True)


def rose():
    """장미 인장: 가시 고리 안에 겹꽃잎"""
    def f(d, im):
        for w, q in ((62, (120, 14, 26, 130)), (30, (238, 70, 74, 255)), (10, (255, 222, 206, 255))): d.ellipse((128, 128, 896, 896), outline=q, width=w)
        for i in range(16): a = i / 16 * math.tau; d.polygon([(512 + math.cos(a + s) * r, 512 + math.sin(a + s) * r) for s, r in ((-.05, 392), (.05, 392), (.09, 470))], fill=(238, 70, 74, 255))
        for k, (n, r, z) in enumerate(((6, 230, 128), (5, 150, 104), (3, 74, 76))):
            for i in range(n): a = i / n * math.tau + k * .5; x, y = 512 + math.cos(a) * r, 512 + math.sin(a) * r; d.ellipse((x - z, y - z, x + z, y + z), fill=(86, 8, 20, 255)); d.ellipse((x - z + 12, y - z + 12, x + z - 12, y + z - 12), fill=lerp((190, 32, 44), (255, 128, 112), k / 2) + (255,)); d.arc((x - z + 26, y - z + 26, x + z - 26, y + z - 26), math.degrees(a) - 70, math.degrees(a) + 70, fill=(255, 214, 196, 255), width=12)
        d.ellipse((476, 476, 548, 548), fill=(255, 236, 214, 255))
    return draw4(f)


def villager(i, dx, dy):
    """젖은 한지처럼 납작한 주민: 게임의 종이 인물(r1394/09)에서 왕관을 걷고 쪽 찐 머리, 충혈된 눈, 벌어진 입을 그린다. i = 장면(0 팔을 늘어뜨림 · 1 팔꿈치가 끌려 올라감 · 3 손을 뻗음)"""
    im = Image.open(os.path.join(A, 'r1394/09-paper-king/atk_side6.webp')).convert('RGBA').crop((i * 512, 0, i * 512 + 512, 512)); a = np.asarray(im).astype(int).copy(); gold = (a[..., 0] - a[..., 2] > 34) & (np.arange(512)[:, None] < 152); gold |= np.roll(gold, 1, 0) | np.roll(gold, -1, 0) | np.roll(gold, 1, 1) | np.roll(gold, -1, 1); a[..., 3][gold] = 0
    cold = np.array((.93, .97, 1.04)); a[..., :3] = np.clip(a[..., :3] * cold, 0, 255); im = Image.fromarray(a.astype(np.uint8), 'RGBA').resize((2048, 2048), Image.LANCZOS); d = ImageDraw.Draw(im); Q = lambda *L: [((160 + dx + x / 2) * 4, (40 + dy + y / 2) * 4) for x, y in L]; E = lambda x, y, u, v, col: d.ellipse([k for q in Q((x - u, y - v), (x + u, y + v)) for k in q], fill=col)
    ink, hair, sheen = (14, 11, 16, 255), (34, 28, 36, 255), (92, 82, 98, 255); cap = [(188, 226), (182, 190), (200, 156), (238, 134), (284, 134), (316, 156), (327, 194), (300, 200), (262, 210), (224, 224)]
    E(214, 136, 30, 26, ink); E(214, 136, 24, 20, hair); d.polygon(Q(*cap), fill=ink); d.polygon(Q(*[(x + (4 if x < 250 else -4), y + (4 if y < 180 else -4)) for x, y in cap]), fill=hair)
    for k in range(6): d.line(Q((196 + k * 6, 210 - k * 3), (214 + k * 12, 162 - k * 3), (262 + k * 9, 146 + k * 6)), fill=sheen, width=5, joint='curve')
    d.line(Q((198, 152), (230, 146)), fill=(176, 44, 40, 255), width=26); [d.line(Q((x, y), (x - 14, y + 44), (x - 6, y + 74)), fill=hair, width=9, joint='curve') for x, y in ((196, 214), (214, 218), (322, 192))]
    E(303, 217, 13, 9, (74, 18, 22, 255)); E(303, 217, 10, 6.5, (238, 206, 190, 255)); [d.line(Q((303 + s * 9, 213 + t), (303, 217)), fill=(214, 34, 34, 255), width=6) for s in (-1, 1) for t in (0, 7)]; E(304, 217, 3.6, 4.6, ink); E(306, 248, 6, 10, ink); return fit(whole(im.resize((512, 512), Image.LANCZOS)), base=True)


def slippers():
    """방문 앞의 신발: 모두 바깥을 향해 놓였다"""
    def f(d, im):
        for i, (x, col) in enumerate(((170, (150, 116, 70)), (430, (208, 204, 206)), (690, (164, 52, 48)))):
            for s in (0, 104): X0 = x + s; y = 520 + (i % 2) * 40; d.ellipse((X0 - 10, y - 150, X0 + 92, y + 150), fill=(16, 12, 16, 255)); d.ellipse((X0, y - 138, X0 + 82, y + 138), fill=col + (255,)); d.ellipse((X0 + 14, y - 110, X0 + 68, y + 44), fill=(30, 24, 28, 255)); d.arc((X0 + 6, y - 20, X0 + 76, y + 126), 20, 160, fill=lerp(col, (255, 255, 255), .5) + (255,), width=9)
    return fit(draw4(f).resize((CELL, 150), Image.LANCZOS), base=True)


def eye(shut):
    """안개 속의 눈. shut 이면 감은 눈"""
    def f(d, im):
        P = lambda k, up, dn: [(512 + x * 4.4 * k, 512 - up * (1 - (x / 100) ** 2) ** .8 * k) for x in range(-100, 101, 4)] + [(512 + x * 4.4 * k, 512 + dn * (1 - (x / 100) ** 2) ** .9 * k) for x in range(100, -101, -4)]
        if shut:
            d.line([(512 + x * 4.4, 512 + 90 * (1 - (x / 100) ** 2)) for x in range(-100, 101, 4)], fill=(6, 5, 10, 255), width=60, joint='curve'); d.line([(512 + x * 4.3, 512 + 88 * (1 - (x / 100) ** 2)) for x in range(-100, 101, 4)], fill=(178, 170, 186, 255), width=20, joint='curve')
            for i in range(9): x = (i - 4) * 92; y = 512 + 90 * (1 - (x / 440) ** 2); d.line((x + 512, y + 8, x * 1.14 + 512, y + 86), fill=(6, 5, 10, 255), width=26); d.line((x + 512, y + 8, x * 1.12 + 512, y + 72), fill=(150, 142, 160, 255), width=10)
            return
        d.polygon(P(1.09, 236, 226), fill=(6, 5, 10, 255)); d.polygon(P(1, 206, 196), fill=(214, 204, 192, 255)); r = random.Random(2)
        for i in range(22): a = r.uniform(0, math.tau); q = [(512 + math.cos(a) * (430 - j * 60), 512 + math.sin(a) * (180 - j * 24) + r.uniform(-14, 14)) for j in range(4)]; d.line(q, fill=(190, 38, 34, 255), width=7, joint='curve')
        d.ellipse((330, 330, 694, 694), fill=(30, 14, 8, 255)); d.ellipse((346, 346, 678, 678), fill=(206, 122, 34, 255))
        for i in range(40): a = i / 40 * math.tau; d.line((512 + math.cos(a) * 80, 512 + math.sin(a) * 80, 512 + math.cos(a) * 158, 512 + math.sin(a) * 158), fill=((255, 206, 110) if i % 2 else (132, 62, 16)) + (255,), width=9)
        d.ellipse((428, 428, 596, 596), fill=(4, 3, 8, 255)); d.ellipse((408, 392, 470, 454), fill=(255, 252, 240, 255)); im.putalpha(ImageChops.multiply(im.getchannel('A'), _lid(im)))
    return draw4(f)


def _lid(im):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([(512 + x * 4.8, 512 - 257 * (1 - (x / 100) ** 2) ** .8) for x in range(-100, 101, 4)] + [(512 + x * 4.8, 512 + 246 * (1 - (x / 100) ** 2) ** .9) for x in range(100, -101, -4)], fill=255); return m


def core():
    """어두운 핵: 빛을 삼키는 검은 돌, 금 사이로 식은 보랏빛"""
    o = Clay(); n = noise(41, 8, 3)[..., None]; e = np.hypot(X, Y * 1.05) / (.72 + .08 * np.sin(np.arctan2(Y, X) * 5 + 1)); o.add(.5 * dome(np.clip(e, 0, 1)) + .08 * (noise(43, 5) - .5), sm(1, .96, e), c(40, 34, 56) * (.5 + n)); q = sm(.05, .012, np.abs(noise(47, 6, 2) - .5)) * (e < .95); o.paint(q, c(206, 176, 255)); o.light(q, c(120, 84, 220)); o.light(sm(.16, .0, np.abs(noise(47, 6, 2) - .5)) * (e < .95) * .6, c(66, 40, 130)); return o.image(1.)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2959.js 의 C 와 같다"""
    q = lambda *a: fit(whole(crop(z, *a)), base=True); of = lambda y, *a: fit(whole(crop(y, *a)), base=True)
    if z == 'last305':
        w = 'r1395/100-last304-meadow-wolf/'; m = (206, 226, 196); return [tune(), wisp((84, 104, 66), 5, (16, 22, 14)), beam((206, 236, 170)), thread((84, 150, 226), (236, 248, 255), (20, 40, 96))], [frame(w + 'walk_side6.webp', 0, rim=m), frame(w + 'walk_side6.webp', 3, rim=m), frame(w + 'atk_side6.webp', 3, rim=m), stake(), q(372, 0, 244, 270), q(584, 226, 140, 236), q(562, 462, 190, 204), q(206, 286, 118, 226), frame('r1395/102-last305-forest-goblin/walk_side6.webp', 0, rim=(255, 214, 150)), rose(), spark((190, 240, 140)), ash((92, 104, 62))]
    if z == 'last301':
        k = 'r1395/029-fallen-angel-knight/'; m = (214, 206, 246); return [brine(), wisp((66, 58, 92), 8, (10, 8, 18)), beam((190, 204, 255)), slash()], [frame(k + 'atk_down6.webp', 0, rim=m), frame(k + 'atk_side6.webp', 2, rim=m), frame(k + 'atk_side6.webp', 3, rim=m), R.R.P.feather((( 40, 36, 52), (126, 118, 150)), (8, 6, 12)) if hasattr(R.R.P, 'feather') else R.R.feather(), q(236, 0, 140, 266), q(0, 480, 196, 166), q(546, 0, 78, 246), q(196, 520, 156, 136), shard((34, 38, 50), (92, 98, 116), (196, 204, 222)), spark((206, 200, 255)), shard((20, 34, 56), (96, 134, 172), (232, 244, 255)), q(0, 300, 110, 180)]
    if z == 'last302':
        return [thread((186, 178, 170), (255, 252, 244), (40, 34, 44)), wisp((92, 100, 124), 6, (16, 18, 30)), beam((255, 212, 150)), talisman()], [villager(0, 0, 0), villager(1, 10, 6), villager(3, 6, 1), q(122, 0, 200, 242), q(0, 0, 124, 268), q(566, 0, 78, 196), q(180, 246, 122, 180), slippers(), shard((120, 112, 104), (214, 206, 190), (255, 252, 242)), spark((255, 214, 150)), spark((255, 86, 70)), ash((150, 148, 156))]
    if z == 'last303':
        k = 'r1377/l303-boss-last303/'; m = (170, 158, 206); return [wisp((44, 40, 62), 9, (4, 3, 8)), R.R.P.cable(), beam((190, 176, 255)), command()], [frame(k + 'idle_side6.webp', 0, rim=m), frame(k + 'atk_side6.webp', 2, rim=m), eye(False), eye(True), of('u203', 367, 213, 134, 171), q(178, 500, 172, 116), q(180, 0, 156, 186), q(0, 0, 178, 384), core(), spark((200, 180, 255)), shard((10, 9, 14), (44, 40, 54), (120, 112, 140)), ash((60, 56, 74))]
    raise SystemExit('모르는 지역: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['last305', 'last301', 'last302', 'last303']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
