#!/usr/bin/env python3
"""R2962 6부 두 사람의 성 세 보스(의존 신호 포식자·코어 운반 집행자·EGO 강탈 악몽왕) 장면의 그림 시트. 짜임은 R2961 과 같다(띠 넷 + 256px 칸 열둘).
성문·의자·해태·투구 장식·무너진 탑·쌍둥이 깃발은 그 방에 이미 선 것(assets/r1740/atlas)이고, 의존 신호·쇠사슬·두 주인·창·몰려드는 적·부적·코어·검은 손만 새로 그린다. 스크립트로 만든 임시 그림이다.
쓰는 법: python3 r96/qa/r2962/stage-sheets.py [지역…]  (numpy 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2961', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2961'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, CELL, lerp, strip, done, beam, wisp, fit, crop, draw4, shard, spark, whole, ash, chain, mid = (getattr(R, k) for k in 'W H CELL lerp strip done beam wisp fit crop draw4 shard spark whole ash chain mid'.split()); OUT = os.path.join(os.path.dirname(R.OUT), 'r2962'); INK = (14, 11, 17)


# ── 띠 ──
def signal():
    """의존 신호: 물결치는 맥 하나를 얇은 막이 감싼다. 삼킬 때마다 볼록한 덩이가 줄을 따라 간다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2
    def y(x, k): return mid + math.sin(x / L * math.tau * 6 + k) * 34
    for w, col in ((104, (20, 8, 14)), (76, (74, 22, 36)), (50, (122, 38, 50))): d.line([(x, y(x, 0)) for x in range(-20, L + 21, 12)], fill=col + (255,), width=w, joint='curve')
    for i in range(6):
        x = (i + .5) * L / 6; h = y(x, 0)
        for r, q, col in ((88, 74, (20, 8, 14)), (74, 60, (138, 42, 52)), (34, 26, (236, 116, 98))): d.ellipse((x - r, h - q, x + r, h + q), fill=col + (255,))
    d.line([(x, y(x, 0) - 13) for x in range(-20, L + 21, 12)], fill=(214, 112, 104, 255), width=8, joint='curve'); return done(im)


def will(core, glow, dark):
    """제 뜻으로 뻗은 권한의 빛: 곧은 굵은 줄에 가는 줄 둘이 나란히 간다"""
    im = strip(); d = ImageDraw.Draw(im)
    for a, w in ((0, 74), (-74, 26), (74, 26)): d.line((0, mid + a, W * 2, mid + a), fill=dark + (255,), width=w + 24); d.line((0, mid + a, W * 2, mid + a), fill=glow + (255,), width=w)
    d.line((0, mid, W * 2, mid), fill=core + (255,), width=34)
    for i in range(8): x = i * W * 2 / 8 + 70; d.polygon([(x - 54, mid - 44), (x + 26, mid), (x - 54, mid + 44), (x - 26, mid)], fill=core + (255,))
    return done(im)


# ── 두 주인 ──
class Ink:
    """먹 테두리를 두른 조각을 차례로 얹는다(1024 → 256)"""
    def __init__(s): s.im = Image.new('RGBA', (1024, 1024)); s.d = ImageDraw.Draw(s.im)

    def poly(s, P, col, w=15, light=None):
        s.d.line(P + [P[0], P[1]], fill=INK + (255,), width=w * 2, joint='curve'); s.d.polygon(P, fill=col + (255,))
        if light:
            m = Image.new('L', s.im.size); ImageDraw.Draw(m).polygon(P, fill=255); q = Image.new('L', s.im.size); ImageDraw.Draw(q).polygon([(x + light[0], y + light[1]) for x, y in P], fill=255)
            a = np.minimum(np.asarray(m, np.int16), 255 - np.asarray(q, np.int16)).clip(0, 255).astype('uint8'); s.im.paste(lerp(col, light[2], .55) + (255,), (0, 0), Image.fromarray(a).filter(ImageFilter.GaussianBlur(3)))

    def limb(s, P, w0, w1, col):
        def go(k, c):
            for i in range(49):
                t = i / 48; u = t * (len(P) - 1); j = min(int(u), len(P) - 2); f = u - j; x, y = (P[j][q] + (P[j + 1][q] - P[j][q]) * f for q in (0, 1)); r = (w0 + (w1 - w0) * t) / 2 + k; s.d.ellipse((x - r, y - r, x + r, y + r), fill=c + (255,))
        go(14, INK); go(0, col)

    def line(s, P, col, w): s.d.line(P, fill=col + (255,), width=w, joint='curve')

    def disc(s, x, y, a, b, col, w=14): s.d.ellipse((x - a - w, y - b - w, x + a + w, y + b + w), fill=INK + (255,)); s.d.ellipse((x - a, y - b, x + a, y + b), fill=col + (255,))

    def spear(s, a, b, west):
        """a = 자루 끝, b = 날 끝"""
        L = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-u[1], u[0]); at = lambda t, k=0: (b[0] - u[0] * t + n[0] * k, b[1] - u[1] * t + n[1] * k)
        s.line([a, at(120)], INK, 46); s.line([a, at(120)], (104, 70, 48) if west else (132, 40, 36), 22); s.line([at(L, 4), at(150, 4)], (168, 126, 88) if west else (206, 92, 74), 6)
        s.poly([b, at(74, 34), at(150, 13), at(150, -13), at(74, -34)], (196, 206, 226), 12); s.line([b, at(146)], (248, 252, 255), 8)
        if west: s.poly([at(150, 44), at(166, 44), at(178, 0), at(166, -44), at(150, -44)], (214, 176, 96), 10)
        else:
            for k in (-1, 0, 1): s.poly([at(154, k * 9 + 12), at(154, k * 9 - 12), at(258, k * 36 - 8), at(270, k * 40 + 10)], (206, 48, 42), 9)

    def out(s): return fit(s.im, base=True)


STEEL, CAPE, ROBE, SLEEVE, HAIRW, HAIRE = (150, 162, 190), (66, 84, 130), (158, 48, 44), (226, 218, 206), (112, 76, 52), (34, 28, 34)
FIVE = ((62, 108, 176), (208, 58, 48), (236, 190, 72), (240, 236, 226), (60, 60, 74))


LAUREN = os.path.join(HERE, '..', '..', 'runtime-text', 'assets', 'r130', 'lauren')


def twin(west, pose):
    """두 주인 = 정본의 '라우렌 쌍둥이 기사'(잔혹동화의 창기사·무속 몽세의 창술사). 게임에 있는 라우렌 원화에서 보랏빛만 푸른빛·붉은빛으로 옮긴다.
    0 = 빈손의 뒷모습(창을 든 쪽을 지우고 빈손 쪽 몸을 맞대어 둔다), 1 = 창을 비껴 들어 권한을 쓴다, 2 = 창을 내지르며 뛰어든다"""
    im = Image.open(os.path.join(LAUREN, ('actions-consistent-lauren-attack-back', 'g-ne', 'g-e')[pose] + '.webp')).convert('RGBA')
    if pose == 0:
        box = im.getchannel('A').point(lambda v: 255 if v > 90 else 0); a = np.asarray(box)[:, :]; ys, xs = np.nonzero(a); y0, y1 = ys.min(), ys.max(); band = a[int(y0 + (y1 - y0) * .2):int(y0 + (y1 - y0) * .26)]; q = np.nonzero(band.any(0))[0]; cuts = np.nonzero(np.diff(q) > 3)[0]; head = q[:cuts[0] + 1] if len(cuts) else q; c = int((head.min() + head.max()) / 2)
        L = im.crop((0, 0, c, im.height)); o = Image.new('RGBA', (c * 2, im.height)); o.paste(L, (0, 0)); o.paste(L.transpose(Image.FLIP_LEFT_RIGHT), (c, 0)); im = o
    if pose == 2: im = Image.open(os.path.join(LAUREN, '..', '..', 'r437', 'attack', 'lauren', 'attack-e.webp')).convert('RGBA'); w = im.width // 6; im = im.crop((w * 3, 0, w * 4, im.height))
    return fit(dye(im, west), base=True)


def dye(im, west):
    """보랏빛만 골라 서쪽은 푸른빛, 동쪽은 붉은빛으로"""
    p = np.asarray(im).astype(np.float32); r, g, b = p[..., 0], p[..., 1], p[..., 2]; hi, lo = p[..., :3].max(-1), p[..., :3].min(-1); d = hi - lo
    violet = np.clip((np.minimum(r, b) - g) / 26, 0, 1) * np.clip((b - r * .62) / 24, 0, 1); k = np.clip(d * 1.25, 0, 255); base = lo * .82
    new = np.stack([base + k * .16, base + k * .42, base + k * 1.12], -1) if west else np.stack([base + k * 1.16, base + k * .2, base + k * .17], -1)
    p[..., :3] = p[..., :3] + (np.clip(new * 1.2 + 8, 0, 255) - p[..., :3]) * violet[..., None]; p[..., :3] = np.clip(p[..., :3] * 1.12 + 6, 0, 255)
    return Image.fromarray(p.astype(np.uint8), 'RGBA')


def pike(west):
    """주인 없는 창: 두 사람이 드는 바로 그 창. 원화에서 날과 자루 윗부분을 오려 자루만 이어 붙인다"""
    im = Image.open(os.path.join(LAUREN, 'actions-consistent-lauren-attack-back.webp')).convert('RGBA'); A = np.asarray(im.getchannel('A')) > 90; ys = np.nonzero(A.any(1))[0]; y0, y1 = ys.min(), ys.max(); xs = np.nonzero(A[y0:y0 + 20].any(0))[0]; c = int(xs.mean()); r = 15; cut = int(y0 + (y1 - y0) * .33)
    hh = int((y1 - y0) * .3); n = int(hh * 2.7); k = 4  # 원화 그대로는 자루가 실처럼 가늘어 멀리서 사라진다 → 날은 그대로 두고 자루를 줄여 굵기를 살린다
    o = Image.new('RGBA', (r * 2 * k, n * k)); d = ImageDraw.Draw(o); x = r * k
    for w, col in ((20, (12, 9, 14)), (13, (92, 74, 70)), (5, (186, 158, 138))): d.rectangle((x - w - (3 if w == 5 else 0), int(hh * k * .9), x + w - (6 if w == 5 else 0), n * k - (0 if w == 20 else 5)), fill=col + (255,))
    for y in range(int(hh * k * 1.25), n * k - 40, 150): d.rectangle((x - 18, y, x + 18, y + 34), fill=(12, 9, 14, 255)); d.rectangle((x - 13, y + 5, x + 13, y + 29), fill=((74, 116, 206) if west else (206, 66, 58)) + (255,))
    head = dye(im.crop((c - r, y0, c + r, y0 + hh)), west).resize((r * 2 * k, hh * k), Image.LANCZOS).resize((int(r * 2 * k * 1.3), hh * k), Image.LANCZOS); q = Image.new('RGBA', (head.width, o.height)); q.paste(o, ((head.width - o.width) // 2, 0)); q.alpha_composite(head)
    return fit(q)


def links():
    """굵은 쇠사슬: 넓적한 고리와 모로 선 고리가 번갈아 물려, 휘둘러도 고리가 보인다"""
    im = strip(); d = ImageDraw.Draw(im); n = 16; L = W * 2 / n
    for i in range(1, n, 2):
        x = i * L; d.rounded_rectangle((x - 40, mid - 36, x + L + 40, mid + 36), 34, fill=(10, 9, 13, 255)); d.rounded_rectangle((x - 30, mid - 25, x + L + 30, mid + 25), 24, fill=(120, 118, 128, 255)); d.line((x - 16, mid - 11, x + L + 16, mid - 11), fill=(232, 226, 220, 255), width=11)
    for i in range(0, n, 2):
        for x in (i * L, i * L + W * 2):
            d.rounded_rectangle((x - 26, mid - 88, x + L + 26, mid + 88), 76, outline=(10, 9, 13, 255), width=56); d.rounded_rectangle((x - 16, mid - 78, x + L + 16, mid + 78), 68, outline=(128, 124, 134, 255), width=36); d.arc((x - 8, mid - 70, x + L + 8, mid + 60), 185, 350, fill=(240, 234, 226, 255), width=14)
    return done(im)


def raid():
    """성문으로 몰려드는 적: 같은 성에 나오는 악몽 척후가 몸을 뉘어 덮쳐 오는 자세를 그대로 쓴다. 어두운 바닥에서 읽히게 천의 결만 밝힌다"""
    im = Image.open(os.path.join(HERE, '..', '..', 'runtime-text', 'assets', 'r1395', '110-hando01-nightmare-scout', 'atk_side6.webp')).convert('RGBA'); w = im.width // 6; m = im.crop((w * 3, 0, w * 4, int(im.height * .9))); p = np.asarray(m).astype(np.float32); p[..., :3] = np.clip(p[..., :3] * np.array((1.42, 1.34, 1.5)) + (14, 8, 14), 0, 255); m = Image.fromarray(p.astype(np.uint8), 'RGBA')
    return fit(whole(m))


def lord(west, pose):
    """두 주인의 뒷모습. 0 = 빈손으로 서서 고개를 돌려 지시를 기다린다, 1 = 창을 짚고 한 팔을 뻗어 권한을 쓴다, 2 = 창을 내지르며 뛰어든다"""
    o = Ink(); L = (-16, 10, (236, 226, 214))
    if pose == 2:
        if west:
            o.limb([(420, 640), (300, 740), (150, 800)], 74, 40, STEEL); o.limb([(480, 650), (590, 740), (610, 900)], 78, 44, STEEL); o.poly([(560, 330), (470, 300), (300, 330), (90, 280), (170, 400), (40, 470), (190, 540), (130, 660), (330, 640), (520, 560)], CAPE, 15, (10, 16, (180, 196, 236))); o.poly([(500, 330), (640, 350), (620, 520), (520, 680), (400, 650), (430, 470)], STEEL, 15, (14, 12, (250, 252, 255))); o.line([(440, 600), (560, 640)], (214, 176, 96), 22)
        else:
            o.limb([(430, 640), (300, 720), (170, 810)], 70, 38, (58, 50, 60)); o.limb([(480, 660), (600, 730), (640, 890)], 74, 40, (58, 50, 60)); o.poly([(500, 330), (640, 350), (620, 520), (560, 640), (380, 760), (210, 720), (270, 640), (120, 600), (300, 560), (430, 470)], ROBE, 15, (12, 14, (250, 160, 130)))
            for i, q in enumerate(FIVE): o.poly([(480, 560 + i * 14), (330, 560 + i * 34), (130 + i * 14, 470 + i * 62), (150 + i * 12, 510 + i * 62), (340, 590 + i * 34)], q, 8)
        o.spear((250, 560), (1000, 330), west); o.limb([(600, 380), (700, 440), (760, 410)], 62, 40, STEEL if west else SLEEVE); o.limb([(520, 390), (470, 480), (450, 500)], 60, 38, STEEL if west else SLEEVE); o.disc(640, 250, 74, 82, (232, 196, 168)); o.poly([(700, 200), (640, 150), (560, 170), (530, 250), (560, 330), (610, 330), (620, 250), (680, 240)], HAIRW if west else HAIRE)
        if west: o.poly([(570, 190), (470, 180), (420, 230), (540, 260)], HAIRW, 11)
        else: o.disc(560, 150, 30, 30, HAIRE); o.poly([(550, 180), (430, 190), (380, 280), (520, 230)], HAIRE, 11); o.line([(540, 176), (590, 172)], (208, 58, 48), 18)
        return fit(o.im)
    if west:
        o.limb([(460, 700), (450, 900)], 84, 62, STEEL); o.limb([(570, 700), (586, 900)], 84, 62, STEEL); o.limb([(640, 380), (690, 520), (676, 640)], 74, 50, STEEL); o.poly([(420, 330), (600, 330), (660, 560), (690, 800), (600, 780), (520, 850), (430, 780), (330, 810), (360, 560)], CAPE, 15, (18, 8, (180, 196, 236)))
        for x in (420, 520, 610): o.line([(500 + (x - 510) * .5, 400), (x, 740)], (42, 54, 90), 14)
        for s in (-1, 1): o.disc(511 + s * 112, 352, 62, 46, STEEL); o.line([(511 + s * 150, 330), (511 + s * 80, 322)], (250, 252, 255), 10)
        o.disc(512, 208, 86, 98, HAIRW); o.poly([(430, 210), (512, 100), (596, 210), (580, 330), (512, 300), (446, 330)], HAIRW, 8); o.line([(470, 170), (452, 280)], (170, 124, 88), 12); o.line([(540, 150), (560, 280)], (74, 48, 34), 12)
    else:
        o.limb([(470, 760), (466, 910)], 60, 50, (58, 50, 60)); o.limb([(560, 760), (566, 910)], 60, 50, (58, 50, 60)); o.poly([(430, 320), (600, 320), (640, 540), (720, 830), (520, 870), (310, 830), (390, 540)], ROBE, 15, (18, 8, (250, 160, 130)))
        for x in (400, 516, 630): o.line([(504 + (x - 516) * .5, 560), (x, 810)], (98, 24, 28), 14)
        o.poly([(396, 520), (634, 520), (640, 580), (390, 580)], (40, 34, 44), 10)
        for i, q in enumerate(FIVE): o.poly([(470 + i * 20, 560), (494 + i * 20, 560), (430 + i * 48, 800), (394 + i * 48, 790)], q, 7)
        o.limb([(610, 370), (690, 500), (680, 620)], 88, 70, SLEEVE); o.disc(512, 214, 80, 92, HAIRE); o.disc(512, 100, 40, 38, HAIRE); o.line([(462, 138), (562, 138)], (208, 58, 48), 22); o.line([(480, 170), (470, 260)], (92, 84, 100), 10)
    arm = STEEL if west else SLEEVE; w0, w1 = (74, 50) if west else (88, 70)
    if pose == 0: o.limb([(412, 380), (346, 510), (352, 630)], w0, w1, arm); o.disc(352, 660, 26, 28, (232, 196, 168), 11); o.disc(680, 660, 26, 28, (232, 196, 168), 11)
    else: o.spear((706, 930), (706, 40), west); o.disc(700, 640, 32, 30, (232, 196, 168), 11); o.limb([(412, 380), (330, 350), (236, 262)], w0, w1 * .9, arm); o.disc(212, 240, 30, 28, (232, 196, 168), 11)
    return o.out()


def spear(west):
    """벽에서 떨어져 나온 창 한 자루(날이 위로)"""
    o = Ink(); o.spear((512, 1000), (512, 30), west); return fit(o.im)


def raider():
    """성문으로 몰려드는 악몽의 병사: 뿔 달린 투구, 톱니 난 칼을 끌며 내닫는 검은 그림자. 눈만 붉다"""
    o = Ink(); B = (30, 22, 32); E = (168, 60, 66)
    P = [(610, 250), (690, 330), (700, 460), (640, 560), (720, 700), (660, 860), (590, 850), (610, 730), (510, 640), (400, 720), (290, 860), (220, 840), (300, 680), (380, 560), (330, 470), (180, 540), (120, 500), (300, 380), (420, 300)]
    o.d.line(P + P[:2], fill=E + (255,), width=26, joint='curve'); o.d.polygon(P, fill=B + (255,)); o.d.line([(690, 440), (820, 500), (900, 470)], fill=E + (255,), width=80, joint='curve'); o.d.line([(690, 440), (820, 500), (900, 470)], fill=B + (255,), width=58, joint='curve')
    H_ = [(520, 260), (470, 120), (560, 180), (640, 150), (740, 60), (720, 200), (730, 290), (640, 340), (550, 320)]; o.d.line(H_ + H_[:2], fill=E + (255,), width=26, joint='curve'); o.d.polygon(H_, fill=B + (255,)); o.d.polygon([(640, 240), (716, 226), (706, 262)], fill=(255, 150, 120, 255))
    o.poly([(880, 480), (960, 400), (930, 330), (980, 290), (930, 230), (970, 170), (900, 60), (890, 240), (850, 440)], (120, 118, 134), 12)
    for Q in ([(560, 400), (480, 520), (400, 640)], [(620, 420), (600, 560), (640, 700)]): o.line(Q, (74, 46, 58), 16)
    return fit(o.im)


def charm():
    """봉인 부적: 누런 종이에 붉은 획. 위쪽 끝이 접혀 있다"""
    def f(d, im):
        q = [(330, 60), (690, 90), (720, 900), (640, 960), (560, 910), (440, 970), (340, 920)]; d.line(q + q[:2], fill=INK + (255,), width=40, joint='curve'); d.polygon(q, fill=(238, 206, 122, 255)); d.polygon([(330, 60), (690, 90), (680, 190), (336, 150)], fill=(202, 160, 80, 255)); red = (196, 40, 34, 255)
        for L in ([(420, 260), (620, 280)], [(520, 230), (510, 430)], [(420, 420), (630, 430), (430, 560), (640, 580)], [(530, 580), (450, 700), (610, 720), (520, 860)]): d.line(L, fill=red, width=34, joint='curve')
        d.ellipse((400, 760, 460, 820), fill=red); d.ellipse((600, 790, 654, 846), fill=red)
    return draw4(f)


def core():
    """두 사람의 공동 EGO 코어: 금빛 결정을 반달 강철과 붉은 고리가 함께 안고 있다"""
    def f(d, im):
        d.arc((130, 130, 894, 894), 250, 110, fill=INK + (255,), width=84); d.arc((148, 148, 876, 876), 252, 108, fill=(176, 188, 214, 255), width=46); d.arc((130, 130, 894, 894), 116, 244, fill=INK + (255,), width=84); d.arc((148, 148, 876, 876), 118, 242, fill=(200, 58, 48, 255), width=46)
        q = [(512, 150), (690, 440), (650, 640), (512, 880), (374, 640), (334, 440)]; d.line(q + q[:2], fill=INK + (255,), width=44, joint='curve'); d.polygon(q, fill=(255, 196, 88, 255)); d.polygon([(512, 150), (690, 440), (512, 500)], fill=(255, 226, 150, 255)); d.polygon([(512, 150), (334, 440), (512, 500)], fill=(255, 246, 214, 255)); d.polygon([(690, 440), (650, 640), (512, 880), (512, 500)], fill=(226, 142, 52, 255)); d.line([(334, 440), (512, 500), (690, 440)], fill=(255, 252, 236, 255), width=12); d.line([(512, 500), (512, 880)], fill=(255, 230, 170, 255), width=10)
    return draw4(f)


def claw():
    """코어를 움켜쥐던 악몽의 손: 바닥에서 솟은 팔뚝과 갈고리 같은 다섯 손가락"""
    o = Ink(); B, E = (34, 24, 44), (134, 84, 176)
    F_ = [[(400, 560), (250, 420), (210, 230), (300, 110)], [(450, 520), (390, 330), (400, 150), (490, 40)], [(520, 510), (530, 310), (580, 130), (680, 60)], [(580, 530), (670, 370), (750, 240), (850, 220)], [(600, 640), (740, 600), (830, 510), (820, 420)]]
    def go(k, c):
        for P in F_:
            for i in range(61):
                t = i / 60; u = t * 3; j = min(int(u), 2); f = u - j; x, y = (P[j][q] + (P[j + 1][q] - P[j][q]) * f for q in (0, 1)); r = (78 * (1 - t) + 8) / 2 + k; o.d.ellipse((x - r, y - r, x + r, y + r), fill=c + (255,))
        A = [(390, 520), (610, 500), (640, 680), (600, 1010), (420, 1010), (380, 680)]; o.d.polygon(A, fill=c + (255,)); o.d.line(A + A[:2], fill=c + (255,), width=max(2, int(k * 2)), joint='curve')
    go(24, INK); go(11, E); go(0, B)
    for Q in ([(470, 600), (460, 980)], [(540, 590), (556, 980)], [(430, 540), (400, 340)], [(520, 520), (540, 320)], [(590, 560), (690, 380)]): o.line(Q, (84, 56, 112), 12)
    return fit(o.im, base=True)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2962.js 의 C 와 같다"""
    q = lambda *a: fit(whole(crop(z, *a)), base=True); q2 = lambda s, *a: fit(whole(crop(s, *a)), base=True); gold = spark((255, 206, 120)); brick = shard((30, 24, 26), (128, 78, 66), (206, 150, 124)); slab = shard((26, 28, 36), (96, 104, 124), (178, 188, 208))
    if z == 'hando01': return [signal(), wisp((84, 56, 96), 7, (22, 14, 28)), beam((255, 190, 214)), chain()], [q(0, 0, 313, 388), q(497, 0, 272, 328), q(428, 852, 149, 189), q(316, 386, 157, 246), twin(1, 0), twin(0, 0), pike(1), pike(0), core(), spark((255, 176, 206)), brick, slab]
    if z == 'hando02': return [links(), will((240, 248, 255), (104, 150, 232), (20, 30, 66)), beam((255, 222, 166)), will((255, 244, 226), (226, 84, 66), (62, 16, 16))], [q(0, 0, 313, 388), q(316, 0, 281, 315), q(246, 555, 175, 153), q(424, 555, 140, 142), q(567, 543, 122, 155), twin(1, 1), twin(0, 1), raid(), charm(), gold, brick, slab]
    if z == 'hando03': return [links(), wisp((104, 72, 140), 9, (24, 14, 36)), beam((255, 226, 160)), will((255, 252, 236), (232, 176, 88), (56, 34, 14))], [q2('hando02', 424, 701, 163, 120), q(275, 0, 103, 304), q(0, 0, 272, 328), q(760, 0, 125, 286), twin(1, 2), twin(0, 2), twin(1, 1), twin(0, 1), core(), gold, slab, claw()]
    raise SystemExit('모르는 지역: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['hando01', 'hando02', 'hando03']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
