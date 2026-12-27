#!/usr/bin/env python3
"""R2968 사몽역행 네 보스(백색 손님·재판관·종이 왕·백색 사수) 장면의 그림 시트. 짜임은 R2967 과 같다(띠 넷 + 256px 칸 열둘).
식탁·거울·장교·법대·관람석·금박 사람·금고·군악대·조명 지지대 같은 물건은 그 방에 이미 선 것(assets/r1620/atlas)이고, 식탁보·중식도·계급장·조간신문·시선의 줄·종이칼·유리관·빈 서명지는 새로 그린 임시 그림이다(최종 아트가 아니다).
쓰는 법: python3 r96/qa/r2968/stage-sheets.py [이름…]  (numpy·한글 글꼴 필요, CI 에서는 돌리지 않는다)"""
import math, os, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2967', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2967'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, CELL, strip, done, beam, wisp, fit, draw4, shard, spark, whole, neon, mid, INK, FONT, art, q, braid, words = (getattr(R, k) for k in 'W H CELL strip done beam wisp fit draw4 shard spark whole neon mid INK FONT art q braid words'.split()); OUT = os.path.join(os.path.dirname(R.OUT), 'r2968')


# ── 띠 ──
def cloth():
    """공실 장부로 짠 식탁보: 누런 종이를 이어 붙인 천에 빈방 표시와 줄이 빽빽하다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2; d.rectangle((0, mid - 112, L, mid + 112), fill=INK + (255,)); d.rectangle((0, mid - 100, L, mid + 100), fill=(228, 220, 198, 255)); ft = ImageFont.truetype(FONT, 118)
    for i in range(8):
        x = i * L / 8; d.rectangle((x, mid - 100, x + 34, mid + 100), fill=(196, 184, 160, 255)); d.line((x, mid - 100, x, mid + 100), fill=(120, 104, 88, 255), width=7)
        for k in range(5): d.line((x + 46, mid - 78 + k * 39, x + L / 8 - 12, mid - 78 + k * 39), fill=(164, 150, 130, 255), width=5)
        d.text((x + L / 16 + 14, mid + 4), '空' if i % 2 else '빈방', font=ft, fill=((176, 28, 34) if i % 2 else (40, 32, 36)) + (255,), anchor='mm', stroke_width=3, stroke_fill=((176, 28, 34) if i % 2 else (40, 32, 36)) + (255,))
    return done(im)


def gaze():
    """시선의 줄: 희고 가는 줄에 뜬 눈이 꿰여 있다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2; d.line((0, mid, L, mid), fill=INK + (255,), width=30); d.line((0, mid, L, mid), fill=(206, 220, 240, 255), width=15); d.line((0, mid - 4, L, mid - 4), fill=(255, 255, 255, 255), width=5)
    for i in range(6):
        x = (i + .5) * L / 6
        for r, c in ((1.16, INK), (1, (248, 246, 240))): d.polygon([(x - 92 * r, mid), (x - 44 * r, mid - 46 * r), (x + 44 * r, mid - 46 * r), (x + 92 * r, mid), (x + 44 * r, mid + 46 * r), (x - 44 * r, mid + 46 * r)], fill=c + (255,))
        d.ellipse((x - 36, mid - 36, x + 36, mid + 36), fill=(58, 104, 190, 255)); d.ellipse((x - 17, mid - 17, x + 17, mid + 17), fill=INK + (255,)); d.ellipse((x - 22, mid - 26, x - 8, mid - 12), fill=(255, 255, 255, 255))
    return done(im)


def tube():
    """손목을 감는 유리관: 맑은 관 속에 붉은 것이 드문드문 끌려간다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2; d.rectangle((0, mid - 66, L, mid + 66), fill=(26, 34, 46, 255)); d.rectangle((0, mid - 54, L, mid + 54), fill=(126, 160, 184, 255)); d.rectangle((0, mid - 30, L, mid + 34), fill=(74, 98, 120, 255))
    for i in range(7): x = i * L / 7; d.rounded_rectangle((x + 20, mid - 24, x + L / 7 - 90, mid + 28), 24, fill=(172, 22, 36, 255)); d.rounded_rectangle((x + 34, mid - 18, x + L / 7 - 120, mid - 4), 7, fill=(240, 98, 98, 255))
    d.rectangle((0, mid - 50, L, mid - 34), fill=(240, 250, 255, 255)); d.rectangle((0, mid + 40, L, mid + 48), fill=(196, 222, 238, 255))
    for i in range(5): x = (i + .9) * L / 5; d.rectangle((x - 26, mid - 70, x + 26, mid + 70), fill=INK + (255,)); d.rectangle((x - 17, mid - 62, x + 17, mid + 62), fill=(226, 176, 70, 255)); d.rectangle((x - 17, mid - 62, x - 6, mid + 62), fill=(255, 232, 150, 255))
    return done(im)


# ── 물건 ──
def poly(d, P, c, r=1): cx = sum(x for x, _ in P) / len(P); cy = sum(y for _, y in P) / len(P); d.polygon([(cx + (x - cx) * r, cy + (y - cy) * r) for x, y in P], fill=c + (255,))


def cleaver():
    """만찬의 중식도: 넓은 날에 꼬리표가 붙어 있다. 날이 아래, 자루가 위"""
    def f(d, im):
        d.rounded_rectangle((590, 60, 690, 420), 34, fill=INK + (255,)); d.rounded_rectangle((604, 74, 676, 410), 26, fill=(92, 50, 38, 255)); d.rounded_rectangle((612, 80, 634, 404), 10, fill=(152, 92, 64, 255))
        for y in (150, 240, 330): d.ellipse((628, y - 12, 652, y + 12), fill=(226, 196, 120, 255))
        B = [(330, 388), (716, 388), (716, 930), (300, 960)]; poly(d, B, INK, 1.07); poly(d, B, (150, 160, 176)); d.polygon([(330, 388), (716, 388), (716, 470), (326, 470)], fill=(92, 102, 120, 255)); d.polygon([(302, 900), (716, 872), (716, 930), (300, 960)], fill=(246, 250, 255, 255)); d.polygon([(380, 480), (470, 480), (420, 880), (334, 888)], fill=(214, 224, 238, 255)); d.ellipse((620, 500, 676, 556), fill=INK + (255,))
        d.polygon([(470, 620), (650, 600), (660, 700), (480, 724)], fill=(232, 222, 198, 255)); d.line((500, 660, 636, 644), fill=(160, 32, 38, 255), width=14)
    return draw4(f)


def medal():
    """빈 접시 위로 튀는 계급장"""
    def f(d, im):
        P = [(512 + math.cos(i / 10 * math.tau - math.pi / 2) * (430 if i % 2 == 0 else 200), 560 + math.sin(i / 10 * math.tau - math.pi / 2) * (430 if i % 2 == 0 else 200)) for i in range(10)]; poly(d, P, INK, 1.12); poly(d, P, (206, 146, 48)); poly(d, P, (255, 214, 112), .7)
        for i in range(5): a = i / 5 * math.tau - math.pi / 2; d.line((512, 560, 512 + math.cos(a) * 380, 560 + math.sin(a) * 380), fill=(255, 244, 196, 255), width=16)
        d.ellipse((420, 468, 604, 652), fill=INK + (255,)); d.ellipse((436, 484, 588, 636), fill=(168, 28, 36, 255)); d.arc((450, 498, 574, 622), 190, 290, fill=(255, 150, 140, 255), width=14)
    return draw4(f)


def press():
    """얼굴을 가리는 조간신문: 특진 결정. 사진 속 입꼬리만 올라가 있다"""
    def f(d, im):
        P = [(170, 90), (852, 120), (836, 900), (190, 930)]; poly(d, P, INK, 1.05); poly(d, P, (228, 222, 206)); d.polygon([(500, 100), (530, 102), (524, 916), (498, 918)], fill=(188, 180, 164, 255)); ft = ImageFont.truetype(FONT, 176); d.text((512, 216), '특진 결정', font=ft, fill=(28, 22, 26, 255), anchor='mm', stroke_width=5, stroke_fill=(28, 22, 26, 255)); d.line((214, 308, 812, 318), fill=(28, 22, 26, 255), width=12)
        d.rectangle((228, 350, 640, 800), fill=(76, 72, 80, 255)); d.ellipse((330, 420, 540, 660), fill=(214, 206, 198, 255)); d.polygon([(258, 800), (300, 690), (570, 690), (612, 800)], fill=(134, 130, 138, 255)); d.polygon([(322, 540), (326, 420), (434, 372), (544, 420), (550, 540), (508, 460), (364, 460)], fill=(26, 22, 28, 255)); d.arc((378, 540, 492, 640), 12, 168, fill=(160, 30, 36, 255), width=16)
        for x in (392, 478): d.line((x - 20, 526, x + 20, 526), fill=(26, 22, 28, 255), width=11)
        for i in range(11): d.line((668, 362 + i * 40, 806 - (i % 3) * 22, 364 + i * 40), fill=(116, 108, 102, 255), width=12)
    return draw4(f)


def paperknife():
    """책장을 접어 만든 종이칼. 끝이 아래"""
    def f(d, im):
        P = [(400, 90), (624, 90), (660, 420), (512, 980), (364, 420)]; poly(d, P, INK, 1.08); poly(d, P, (236, 238, 242)); d.polygon([(512, 90), (624, 90), (660, 420), (512, 980)], fill=(158, 172, 200, 255)); d.line((512, 96, 512, 960), fill=(96, 108, 140, 255), width=9)
        for i in range(4): d.line((410 - i * 6, 190 + i * 66, 494, 190 + i * 66), fill=(120, 126, 146, 255), width=10)
        d.rectangle((382, 470, 640, 500), fill=(178, 34, 40, 255))
    return draw4(f)


def gavel():
    """천장에서 내려오는 의사봉: 손잡이에 눈금이 새겨져 있다. 머리가 아래"""
    g = art('rc_gavel_n'); g = g.crop(g.getbbox()).resize((g.width * 5, g.height * 5), Image.LANCZOS).rotate(125, expand=True, resample=Image.BICUBIC); return fit(whole(g.crop(g.getbbox())), base=False)


def stamp():
    """재주문 도장: 쇠사슬을 떼고 바닥 면에 붉은 글자가 보인다"""
    s = art('rc_stamp'); s = s.crop((0, round(s.height * .27), s.width, s.height)); return fit(whole(s.crop(s.getbbox())), base=False)


def blank():
    """이름을 적지 않는 서명지: 마지막 줄이 비어 있다"""
    def f(d, im):
        P = [(214, 110), (830, 150), (800, 930), (196, 900)]; poly(d, P, INK, 1.05); poly(d, P, (240, 232, 206)); d.polygon([(214, 110), (830, 150), (827, 214), (212, 174)], fill=(222, 170, 62, 255))
        for i in range(8): d.line((276, 270 + i * 52, 744 - (i % 3) * 46, 292 + i * 52), fill=(126, 112, 96, 255), width=12)
        d.rectangle((420, 742, 756, 850), outline=(170, 30, 36, 255), width=12)
    return draw4(f)


def rig():
    """매달린 조명 지지대. 줄은 떼어 낸다"""
    r = art('re_rig_n'); r = r.crop((0, round(r.height * .5), r.width, r.height)); return fit(whole(r.crop(r.getbbox())), base=False)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2968.js 의 C 와 같다"""
    glass = shard((40, 50, 70), (156, 178, 206), (246, 250, 255)); page = shard((70, 66, 74), (206, 200, 190), (255, 252, 244)); leaf = shard((92, 58, 14), (226, 168, 52), (255, 240, 170)); steel = shard((24, 28, 34), (110, 120, 134), (220, 232, 244))
    if z == 'b6': return [cloth(), braid((40, 6, 12), (176, 28, 40), (255, 132, 124)), beam((255, 250, 240)), wisp((206, 206, 214), 31, (120, 118, 130))], [q('rb_feast0_n'), q('rb_mirrora_n'), q('rb_mirrorb_n'), q('rb_officer0_n'), q('rb_officer1_n'), q('rb_clapper0_s'), q('rb_clapper1_s'), spark((255, 236, 196)), cleaver(), medal(), press(), glass]
    if z == 'c3': return [gaze(), words('내가 내리는 판단이 절대적으로 옳다', (232, 240, 255), (18, 26, 58), 214, 1), beam((214, 230, 255)), wisp((66, 100, 172), 33, (18, 28, 62))], [q('rc_judgebench_n'), gavel(), q('rc_hanggallery_n', False), paperknife(), q('rc_slab0_n'), q('rc_slab1_n'), q('rc_goldchair1'), q('rc_fallchair0', False), page, spark((190, 214, 255)), q('rc_nails0', False), q('rc_bluejar')]
    if z == 'c6': return [tube(), words('재주문', (255, 226, 140), (110, 14, 20), 236, 4), beam((255, 226, 150)), wisp((190, 140, 52), 35, (92, 58, 16))], [q('rc_paperthrone_n'), q('rc_vaultdoora_w'), q('rc_vaultdoorb_w'), q('rc_gild0_n'), q('rc_gild1_n'), q('rc_gild2_n'), stamp(), q('rc_papercrown', False), q('rc_gildshell0_n'), blank(), spark((255, 224, 130)), leaf]
    if z == 'e3': return [neon((255, 236, 226), (240, 60, 50), (70, 10, 14)), words('실패와 상실을 모르는 완벽한 영웅', (255, 238, 196), (52, 12, 16), 210, 1), beam((255, 246, 220)), wisp((120, 118, 124), 37, (36, 34, 42))], [q('re_onedesk_n'), q('re_band0_a'), q('re_band1_a'), q('re_band2_a'), q('re_band3_a'), q('re_turret_c'), rig(), q('re_banner_n'), q('re_car0_5'), spark((255, 240, 190)), steel, q('re_spot_n')]
    raise SystemExit('모르는 이름: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['b6', 'c3', 'c6', 'e3']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
