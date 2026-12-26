#!/usr/bin/env python3
"""R2969 스토리텔러 둘·미카엘라 장면의 그림 시트. 짜임은 R2968 과 같다(띠 넷 + 256px 칸 열둘).
도면·저울·덮인 이젤·나팔·책장·스테인드글라스·성문·시계 분침·문짝·상담실 가구는 그 방에 이미 선 것(assets/r1620/atlas)이고, 위인전·찢긴 원고지·낚싯바늘·붉은 획·연결선·성벽 조각은 새로 그린 임시 그림이다(최종 아트가 아니다).
쓰는 법: python3 r96/qa/r2969/stage-sheets.py [이름…]  (numpy·한글 글꼴 필요, CI 에서는 돌리지 않는다)"""
import math, os, random, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2968', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2968'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, CELL, strip, done, beam, wisp, fit, draw4, shard, spark, whole, neon, mid, INK, FONT, art, q, braid, words, poly = (getattr(R, k) for k in 'W H CELL strip done beam wisp fit draw4 shard spark whole neon mid INK FONT art q braid words poly'.split()); OUT = os.path.join(os.path.dirname(R.OUT), 'r2969')


# ── 띠 ──
def stroke():
    """마지막 붉은 획: 붓이 눌린 굵은 획. 결이 갈라지고 가장자리가 마른다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2; rnd = random.Random(9); E = lambda s, r: [(x, mid + s * r * (1 + .1 * math.sin(x / L * math.tau * 5 + s) + .05 * math.sin(x / L * math.tau * 17))) for x in range(-20, L + 21, 12)]
    d.polygon(E(-1, 104) + E(1, 104)[::-1], fill=(46, 4, 8, 255)); d.polygon(E(-1, 92) + E(1, 92)[::-1], fill=(188, 18, 28, 255)); d.polygon(E(-1, 92) + E(-1, 40)[::-1], fill=(236, 54, 54, 255))
    for i in range(46):
        x = rnd.uniform(0, L - 260); y = mid + rnd.uniform(-78, 84); d.line((x, y, x + rnd.uniform(90, 250), y + rnd.uniform(-5, 5)), fill=((255, 134, 118) if y < mid - 20 else (112, 8, 16)) + (255,), width=rnd.choice((4, 6, 8)))
    return done(im)


def link():
    """문과 손끝을 잇는 줄: 검은 심에 흰 살결 같은 겹이 감겨 있다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2; d.rectangle((0, mid - 40, L, mid + 40), fill=INK + (255,)); d.rectangle((0, mid - 26, L, mid + 26), fill=(58, 50, 66, 255))
    for i in range(32): x = i * L / 32; d.polygon([(x, mid - 34), (x + 34, mid - 34), (x + 58, mid + 34), (x + 24, mid + 34)], fill=(222, 206, 208, 255)); d.line((x + 6, mid - 30, x + 30, mid + 30), fill=(255, 250, 248, 255), width=8)
    return done(im)


# ── 물건 ──
def hook(carry=None):
    """천장에서 내려오는 낚싯바늘. 바늘귀가 위, 끝에 잉크가 맺힌다"""
    def f(d, im):
        if carry: d.polygon([(286, 640), (700, 560), (760, 850), (346, 930)], fill=INK + (255,)); d.polygon([(306, 656), (686, 582), (738, 836), (358, 910)], fill=carry[0] + (255,)); d.polygon([(340, 684), (660, 622), (694, 790), (372, 852)], fill=carry[1] + (255,)); d.ellipse((470, 650, 570, 760), fill=carry[2] + (255,)); d.polygon([(440, 840), (470, 750), (580, 730), (620, 804)], fill=carry[2] + (255,))
        P = [(560, 60), (560, 560)] + [(560 - 170 + math.cos(a) * 170, 560 + math.sin(a) * 230) for a in [i / 16 * math.pi for i in range(17)]] + [(220, 440)]
        for w, c in ((86, INK), (58, (126, 134, 150)), (24, (236, 242, 252))): d.line([(x - (12 if w == 24 else 0), y) for x, y in P], fill=c + (255,), width=w, joint='curve')
        poly(d, [(220, 330), (330, 520), (190, 520)], INK, 1.2); poly(d, [(220, 350), (312, 508), (200, 508)], (214, 222, 236)); d.ellipse((500, 10, 620, 130), fill=INK + (255,)); d.ellipse((520, 30, 600, 110), fill=(170, 178, 194, 255)); d.ellipse((542, 52, 578, 88), fill=INK + (255,)); d.ellipse((350, 776, 430, 890), fill=(14, 12, 22, 255)); d.ellipse((368, 800, 388, 828), fill=(120, 130, 170, 255))
    return draw4(f)


def tome():
    """위인전 표지: 금박 테두리 안에 얼굴 없는 흉상"""
    def f(d, im):
        P = [(196, 90), (840, 130), (820, 930), (180, 900)]; poly(d, P, INK, 1.06); poly(d, P, (70, 24, 30)); d.polygon([(196, 90), (268, 95), (252, 904), (180, 900)], fill=(120, 44, 48, 255)); d.polygon([(300, 176), (786, 206), (770, 846), (288, 820)], outline=(222, 176, 84, 255), width=18); d.ellipse((430, 290, 640, 540), fill=(222, 196, 136, 255)); d.polygon([(360, 720), (420, 580), (650, 590), (714, 736)], fill=(222, 196, 136, 255)); ft = ImageFont.truetype(FONT, 104); d.text((540, 786), '위인전', font=ft, fill=(255, 232, 160, 255), anchor='mm')
    return draw4(f)


def torn():
    """얼굴을 가리던 찢긴 원고지"""
    def f(d, im):
        P = [(190, 130), (470, 100), (560, 150), (834, 120), (850, 470), (800, 560), (842, 880), (600, 850), (480, 920), (200, 880), (230, 600), (176, 480)]; poly(d, P, INK, 1.06); poly(d, P, (240, 234, 218))
        for i in range(1, 7): d.line((214, 130 + i * 108, 820, 126 + i * 108), fill=(196, 74, 70, 255), width=7); d.line((186 + i * 94, 150, 190 + i * 94, 870), fill=(196, 74, 70, 255), width=7)
        d.line([(520, 150), (490, 380), (560, 540), (500, 760)], fill=INK + (255,), width=13, joint='curve')
        for x, y in ((250, 270), (344, 270), (438, 380), (250, 490), (630, 380), (724, 380), (630, 600), (344, 706)): d.line((x, y, x + 46, y + 8), fill=(34, 26, 34, 255), width=16); d.line((x + 22, y - 20, x + 18, y + 36), fill=(34, 26, 34, 255), width=13)
    return draw4(f)


def spine():
    """바닥에 떨어진 두꺼운 책등. 펴진 면의 기록은 지워지지 않는다"""
    b = art('rg_bigbook_n'); b = b.crop(b.getbbox()); b = b.crop((0, 0, b.width, round(b.height * .62))); return fit(whole(b.crop(b.getbbox())))


def wall(k):
    """상담실 벽을 뚫고 밀려온 성채: 부서진 돌탑(0)과 뚫린 성벽(1). 게임 원화를 같은 돌빛으로 맞춘다"""
    if k == 0: return q('rb_towerfrag')
    a = art('s4_crackedwall_n'); g = a.convert('L'); t = Image.merge('RGB', [g.point(lambda v, c=c: min(255, round(v * c))) for c in (1.0, .95, .88)]); im = Image.blend(a.convert('RGB'), t, .86).convert('RGBA'); im.putalpha(a.getchannel('A')); return fit(whole(im))


def hand():
    """카이로의 시계 분침: 자루가 위, 창끝이 아래"""
    def f(d, im):
        P = [(470, 30), (554, 30), (570, 470), (640, 640), (512, 1000), (384, 640), (454, 470)]; poly(d, P, INK, 1.07); poly(d, P, (48, 44, 58)); d.polygon([(470, 40), (506, 40), (504, 480), (486, 640), (510, 960), (392, 640), (458, 470)], fill=(116, 110, 132, 255)); d.line([(396, 642), (512, 978), (630, 642)], fill=(238, 226, 200, 255), width=16, joint='curve'); d.ellipse((440, 380, 584, 524), fill=INK + (255,)); d.ellipse((456, 396, 568, 508), fill=(206, 160, 78, 255)); d.ellipse((486, 426, 538, 478), fill=INK + (255,))
    return draw4(f)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2969.js 의 C 와 같다"""
    ink = shard((8, 7, 12), (40, 38, 54), (120, 120, 168)); glass = shard((40, 40, 110), (190, 70, 120), (150, 220, 255)); stone = shard((40, 38, 44), (122, 118, 124), (206, 202, 200))
    if z == 'f1': return [braid((44, 4, 10), (186, 20, 34), (255, 116, 108)), words('어서 내 품으로 돌아오라', (255, 240, 226), (74, 8, 16), 220, 1), beam((236, 236, 250)), wisp((40, 38, 58), 41, (8, 7, 14))], [q('rf_blueprint_n'), hook(), hook(((236, 230, 220), (90, 86, 96), (200, 192, 186))), q('rf_easelcloth0'), q('rf_easelcloth2'), q('rf_easelcloth4'), q('rf_scale_c'), q('rf_trapchair'), tome(), torn(), spark((255, 206, 190)), ink]
    if z == 'g3': return [stroke(), words('이 모든 기적이 오직 당신 한 사람 덕분이다', (255, 236, 190), (70, 18, 20), 206, 1), beam((255, 236, 200)), wisp((84, 58, 84), 43, (22, 12, 26))], [q('rg_shelf0_n'), q('rg_shelf1_w'), q('rg_stained_n'), q('rg_brokenwin_n'), q('rg_trumpet0', False), q('rg_trumpet2', False), q('rg_masterchair0_n'), spine(), tome(), torn(), spark((255, 226, 170)), glass]
    if z == 'm1': return [link(), braid((6, 5, 8), (42, 34, 44), (112, 92, 108)), beam((255, 244, 222)), wisp((150, 142, 146), 47, (58, 54, 60))], [wall(0), wall(1), hand(), q('rg_castlegate_n'), q('rg_snowdoor_n'), q('rg_studiodoor_n'), q('rg_museumdoor_n'), q('rg_wdesk_n'), q('rg_arm_b'), q('rb_paintgate_n'), spark((255, 240, 206)), stone]
    raise SystemExit('모르는 이름: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['f1', 'g3', 'm1']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
