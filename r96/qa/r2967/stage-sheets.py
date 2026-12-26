#!/usr/bin/env python3
"""R2967 사몽 뒤 네 보스(교주의 인장·상대 초인·검은 명령선·페르소나) 장면의 그림 시트. 짜임은 R2966 과 같다(띠 넷 + 256px 칸 열둘).
관사·게시판·포탑·부유 포구·붉은 코어·시간 장치·원룸 책상·식탁의 여섯 물건·가면은 그 방에 이미 선 것(assets/r1620/atlas)이고, 인장·호외·문장 띠·명령선·탄피는 새로 그린 임시 그림이다(최종 아트가 아니다).
쓰는 법: python3 r96/qa/r2967/stage-sheets.py [이름…]  (numpy·한글 글꼴 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2966', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2966'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, CELL, strip, done, beam, wisp, fit, draw4, shard, spark, whole, neon, mid, INK, FONT, art, q, prop, braid, words = (getattr(R, k) for k in 'W H CELL strip done beam wisp fit draw4 shard spark whole neon mid INK FONT art q prop braid words'.split()); OUT = os.path.join(os.path.dirname(R.OUT), 'r2967')


# ── 띠 ──
def flame():
    """불길: 붉은 겉불 안에 주황, 그 안에 노란 심이 있다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2
    for col, r, s in (((92, 14, 10), 104, 1), ((214, 64, 18), 80, 2), ((255, 148, 38), 52, 3), ((255, 232, 150), 24, 4)):
        up = [(x, mid - r * (.66 + .34 * math.sin(x / L * math.tau * 9 + s) * math.sin(x / L * math.tau * 5 + s * 2))) for x in range(-20, L + 21, 10)]; dn = [(x, mid + r * (.66 + .34 * math.sin(x / L * math.tau * 7 + s * 3) * math.sin(x / L * math.tau * 4 + s))) for x in range(L + 20, -21, -10)]
        d.polygon(up + dn, fill=col + (255,))
    return done(im)


# ── 물건 ──
def seal(k):
    """교주의 인장: 붉은 밀랍에 눌린 가시 돋친 장미와 고리. k=1 이면 금이 가고 빛이 꺼졌다"""
    def f(d, im):
        rnd = random.Random(5); edge = [(512 + math.cos(a) * r, 512 + math.sin(a) * r) for i in range(40) for a in [i / 40 * math.tau] for r in [430 + 34 * math.sin(i * 1.9) + rnd.uniform(-12, 12)]]; wax = ((196, 30, 40), (96, 34, 40))[k]; dk = ((116, 12, 24), (50, 18, 24))[k]; hi = ((255, 122, 112), (158, 92, 92))[k]
        d.polygon(edge, fill=INK + (255,)); d.polygon([(512 + (x - 512) * .93, 512 + (y - 512) * .93) for x, y in edge], fill=wax + (255,)); d.ellipse((196, 196, 828, 828), fill=dk + (255,)); d.ellipse((222, 222, 802, 802), fill=wax + (255,)); d.arc((210, 210, 814, 814), 190, 300, fill=hi + (255,), width=20); d.arc((110, 110, 914, 914), 200, 280, fill=hi + (255,), width=26)
        for i in range(12): a = i / 12 * math.tau; d.polygon([(512 + math.cos(a + s) * r, 512 + math.sin(a + s) * r) for s, r in ((-.1, 262), (0, 206), (.1, 262))], fill=dk + (255,))
        for j, (r, n, w) in enumerate(((170, 5, 1.1), (118, 5, 1.0), (62, 3, .9))):
            for i in range(n): a = i / n * math.tau + j * .6; x, y = 512 + math.cos(a) * r * .62, 512 + math.sin(a) * r * .62; d.ellipse((x - r * w * .62, y - r * w * .62, x + r * w * .62, y + r * w * .62), fill=INK + (255,)); d.ellipse((x - r * w * .54, y - r * w * .54, x + r * w * .54, y + r * w * .54), fill=(dk if j % 2 else hi if not k and j == 2 else wax) + (255,))
        if k:
            for a0 in (.4, 2.3, 4.4):
                P = [(512, 512)]
                for t in range(1, 8): P.append((512 + math.cos(a0 + rnd.uniform(-.16, .16)) * t * 66, 512 + math.sin(a0 + rnd.uniform(-.16, .16)) * t * 66))
                d.line(P, fill=INK + (255,), width=30, joint='curve')
    return draw4(f)


def hoei():
    """호외 한 장: 굵은 머리글자와 사진, 가장자리가 그을렸다"""
    def f(d, im):
        P = [(150, 150), (540, 110), (884, 176), (850, 520), (880, 876), (500, 906), (160, 850), (186, 500)]; d.polygon(P, fill=INK + (255,)); d.polygon([(512 + (x - 512) * .94, 512 + (y - 512) * .94) for x, y in P], fill=(74, 40, 26, 255)); d.polygon([(512 + (x - 512) * .88, 512 + (y - 512) * .88) for x, y in P], fill=(232, 222, 196, 255))
        ft = ImageFont.truetype(FONT, 210); d.text((520, 290), '호외', font=ft, fill=(30, 22, 24, 255), anchor='mm', stroke_width=5, stroke_fill=(30, 22, 24, 255)); d.rectangle((240, 430, 500, 770), fill=(60, 54, 56, 255)); d.ellipse((310, 480, 430, 620), fill=(196, 184, 166, 255)); d.polygon([(260, 770), (300, 650), (440, 650), (480, 770)], fill=(150, 138, 126, 255)); d.polygon([(300, 560), (306, 470), (370, 450), (434, 470), (440, 560), (410, 510), (330, 510)], fill=(24, 18, 22, 255))
        for i in range(9): d.line((550, 450 + i * 38, 800 - (i % 3) * 34, 450 + i * 38), fill=(92, 82, 74, 255), width=13)
    return draw4(f)


def crane():
    """크레인 전자석에 붙은 강철 다발"""
    m = art('s6_hang_magnet'); m = m.crop((0, round(m.height * .55), m.width, m.height)); m = m.crop(m.getbbox()); m = m.resize((round(m.width * 5.2), round(m.height * 5.2)), Image.LANCZOS); b = art('s6_steelbundle'); b = b.crop(b.getbbox()).resize((round(b.width * 4), round(b.height * 4)), Image.LANCZOS).rotate(28, expand=True, resample=Image.BICUBIC); b = b.crop(b.getbbox())
    w = max(m.width, b.width); im = Image.new('RGBA', (w, m.height + round(b.height * .82))); im.alpha_composite(b, ((w - b.width) // 2, im.height - b.height)); im.alpha_composite(m, ((w - m.width) // 2, 0)); return fit(whole(im), base=False)


def dark(im, k=.42): a = im.getchannel('A'); im = ImageEnhance.Brightness(ImageEnhance.Color(im.convert('RGB')).enhance(.18)).enhance(k * 1.7).convert('RGBA'); im.putalpha(a); return im


def shell():
    """날짜가 없는 탄피"""
    def f(d, im):
        B = [(392, 300), (632, 300), (650, 860), (374, 860)]; d.polygon([(362, 270), (662, 270), (684, 910), (340, 910)], fill=INK + (255,)); d.polygon(B, fill=(176, 126, 58, 255)); d.polygon([(410, 306), (478, 306), (470, 856), (394, 856)], fill=(255, 226, 158, 255)); d.polygon([(590, 306), (628, 306), (644, 856), (596, 856)], fill=(98, 62, 30, 255)); d.rectangle((360, 846, 664, 892), fill=(206, 158, 84, 255)); d.ellipse((392, 244, 632, 340), fill=INK + (255,)); d.ellipse((414, 260, 610, 324), fill=(58, 40, 30, 255)); d.rectangle((352, 806, 672, 822), fill=INK + (255,))
    return draw4(f)


def mask(k):
    """사람들에게 다가가던 평범한 얼굴. k=1 은 베인 뒤 드러난 더 깨끗한 얼굴(금빛 테), 2 는 그 얼굴이 눈을 떴을 때"""
    def f(d, im):
        if k:
            for i in range(24): a = i / 24 * math.tau; r = 500 if i % 2 else 452; d.line((512 + math.cos(a) * 404, 500 + math.sin(a) * 404, 512 + math.cos(a) * r, 500 + math.sin(a) * r), fill=(240, 200, 112, 255), width=16)
            d.ellipse((102, 90, 922, 910), outline=INK + (255,), width=44); d.ellipse((114, 102, 910, 898), outline=(246, 208, 122, 255), width=24)
        E = [(512 + math.cos(a) * (262 if math.sin(a) < 0 else 262 - 74 * math.sin(a) ** 2), 480 + math.sin(a) * (330 if math.sin(a) < 0 else 392)) for a in [i / 60 * math.tau for i in range(60)]]; base, sh = (((214, 204, 194), (150, 138, 140)), ((250, 248, 244), (196, 192, 204)))[k > 0]
        d.polygon([(512 + (x - 512) * 1.08, 490 + (y - 490) * 1.06) for x, y in E], fill=INK + (255,)); d.polygon(E, fill=base + (255,)); d.polygon([p for p in E if p[0] > 512] + [(610, 846), (640, 500), (600, 190)], fill=sh + (255,))
        if k == 2:
            for s in (-1, 1): x = 512 + s * 120; d.polygon([(x - 88, 436), (x - 40, 384), (x + 40, 384), (x + 88, 436), (x + 40, 486), (x - 40, 486)], fill=INK + (255,)); d.polygon([(x - 66, 436), (x - 30, 400), (x + 30, 400), (x + 66, 436), (x + 30, 470), (x - 30, 470)], fill=(255, 252, 246, 255)); d.ellipse((x - 34, 402, x + 34, 470), fill=(176, 24, 34, 255)); d.ellipse((x - 15, 421, x + 15, 451), fill=INK + (255,))
        for s in (-1, 1): k == 2 or d.arc((512 + s * 120 - 72, 396, 512 + s * 120 + 72, 500), 20, 160, fill=INK + (255,), width=24); d.arc((512 + s * 120 - 78, 296, 512 + s * 120 + 78, 400), 200, 340, fill=(94, 78, 80, 255), width=18)
        d.line([(520, 420), (488, 588), (536, 598)], fill=sh if k else (128, 112, 114), width=16, joint='curve'); d.arc((412, 560, 612, 700), 24, 156, fill=(150, 52, 58, 255), width=26)
        if not k: d.line([(300, 330), (392, 420), (372, 520), (452, 640)], fill=(70, 56, 60, 255), width=12, joint='curve')
        else: d.line([(392, 470), (386, 560)], fill=(120, 190, 230, 255), width=14)
    return draw4(f)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2967.js 의 C 와 같다"""
    ash = shard((30, 26, 28), (104, 96, 94), (196, 186, 176)); ink = shard((8, 7, 11), (40, 36, 48), (206, 62, 60)); steel = shard((24, 28, 34), (110, 120, 134), (220, 232, 244)); glass = shard((40, 60, 86), (150, 184, 216), (244, 250, 255))
    if z == 's05': return [flame(), words('처음으로 돌아갈 수 있다', (255, 196, 168), (112, 12, 18), 220), beam((255, 210, 160)), wisp((92, 80, 80), 21, (28, 20, 22))], [q('s5_residwall_n'), q('s5_ruinshop2_n'), seal(0), seal(1), hoei(), q('s5_fire0a'), q('s5_residgate_n'), q('s5_lastglass'), q('s5_noticeboard_n'), spark((255, 190, 90)), ash, q('s5_burnpost')]
    if z == 's06a': return [neon((236, 254, 255), (84, 214, 232), (14, 50, 70)), neon((255, 232, 222), (240, 74, 60), (70, 12, 16)), beam((226, 240, 255)), wisp((82, 88, 100), 23, (18, 20, 28))], [q('s6_bigscreen_n'), q('s6_turret0_w'), q('s6_turret1_n'), q('s6_turret2'), q('s6_floatgun0', False), q('s6_floatgun1', False), crane(), q('s6_corestand'), dark(q('s6_corestand')), spark((255, 120, 92)), steel, q('s6_cover0_n')]
    if z == 's06b': return [braid((6, 6, 9), (40, 38, 48), (134, 130, 152), (196, 38, 44)), words('모든 통제 권한을 넘기라', (244, 240, 246), (16, 12, 20), 214), beam((210, 236, 250)), wisp((70, 72, 86), 25, (12, 12, 18))], [q('s6_quantum0'), q('s6_roomdesk_n'), q('s6_rack1_n'), q('s6_console1_n'), q('s6_hang_cable0', False), q('s6_irondoor_n'), fit(whole(prop('vial', 0)), base=False), q('s6_serverpillar'), dark(q('s6_quantum0')), spark((150, 226, 255)), ink, glass]
    if z == 's07': return [neon((255, 250, 232), (244, 200, 116), (96, 62, 22)), wisp((22, 18, 28), 27, (4, 3, 7)), beam((255, 232, 200)), wisp((112, 98, 108), 29, (26, 20, 26))], [q('s7_table_7'), q('s7_empty_n'), q('s7_bigdoll_n'), fit(whole(prop('wetledger', 0)), base=False), q('s7_bigdobok_w', False), q('s7_bigreceipt_n', False), q('s7_bigglass', False), shell(), mask(0), mask(1), mask(2), spark((255, 226, 160))]
    raise SystemExit('모르는 이름: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['s05', 's06a', 's06b', 's07']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
