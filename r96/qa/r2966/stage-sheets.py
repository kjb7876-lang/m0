#!/usr/bin/env python3
"""R2966 사몽 앞 다섯 보스(봉합부인·순찰자·검은 고리·강재헌 13층·강재헌 16층) 장면의 그림 시트. 짜임은 R2964 와 같다(띠 넷 + 256px 칸 열둘).
찻주전자 식탁·주민·얼굴·칠판·도복·관람석·능력 통·의자·거울 같은 물건은 그 방에 이미 선 것(assets/r1620/atlas)이고, 실·검은 혀·분필 글씨·열쇠 꾸러미·태엽·재단 가위·움켜쥐는 손은 새로 그린 임시 그림이다(최종 아트가 아니다).
쓰는 법: python3 r96/qa/r2966/stage-sheets.py [이름…]  (numpy·한글 글꼴 필요, CI 에서는 돌리지 않는다)"""
import glob, math, os, random, re, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2964', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2964'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
W, H, CELL, lerp, strip, done, beam, wisp, fit, draw4, shard, spark, whole, neon, mid, INK, nerve = (getattr(R, k) for k in 'W H CELL lerp strip done beam wisp fit draw4 shard spark whole neon mid INK nerve'.split()); OUT = os.path.join(os.path.dirname(R.OUT), 'r2966'); TEXT = os.path.join(HERE, '..', '..', 'runtime-text'); FONT = os.environ.get('CHALK_FONT', '/tmp/w/fonts/EastSeaDokdo-Regular.ttf')

# 사몽 방 꾸밈 자료(R1620)에서 이름으로 그림을 꺼낸다
ART, ATLAS = {}, {}
for f in sorted(glob.glob(os.path.join(HERE, '..', '..', 'client-source', 'samong-set-r16*.js'))):
    s = open(f, encoding='utf8').read()
    for a, p in re.findall(r'"(\w+)":\["(assets/r1620/atlas/\w+\.webp)"', s): ATLAS[a] = p
    for a, k, x, y, w, h in re.findall(r'"(\w+)":\["(\w+)",(\d+),(\d+),(\d+),(\d+),', s): ART[a] = (k, int(x), int(y), int(w), int(h))
def art(n): k, x, y, w, h = ART[n]; return Image.open(os.path.join(TEXT, ATLAS[k])).convert('RGBA').crop((x, y, x + w, y + h))
def q(n, base=True): return fit(whole(art(n)), base=base)
def prop(n, col, row=1): im = Image.open(os.path.join(TEXT, 'assets/r1640', n + '.webp')).convert('RGBA'); return im.crop((col * 288, row * 288, col * 288 + 288, row * 288 + 288))


# ── 띠 ──
def braid(dark, base, hi, eye=None):
    """꼰 실: 두 가닥이 서로 감기고 결마다 빛이 앉는다. eye 가 있으면 사이로 그 빛이 샌다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2; n = 12; Y = lambda x, s: mid + s * math.sin(x / L * math.tau * n / 2) * 46
    if eye: d.line((0, mid, L, mid), fill=eye + (255,), width=30)
    for s in (-1, 1):
        P = [(x, Y(x, s)) for x in range(-20, L + 21, 8)]
        for w, c in ((58, dark), (38, base)): d.line(P, fill=c + (255,), width=w, joint='curve')
        d.line([(x, y - 9) for x, y in P], fill=hi + (255,), width=10, joint='curve')
    return done(im)


def tongue():
    """찻주전자의 검은 혀: 젖은 검은 살 가운데 붉은 골이 있고, 바늘땀이 가로지른다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2; E = lambda s: [(x, mid + s * (86 + 12 * math.sin(x / L * math.tau * 6 + s))) for x in range(-20, L + 21, 12)]
    d.polygon(E(-1) + E(1)[::-1], fill=(10, 7, 11, 255)); k = lambda s, r: [(x, mid + (y - mid) * r) for x, y in E(s)]
    d.polygon(k(-1, .84) + k(1, .84)[::-1], fill=(52, 34, 48, 255)); d.polygon(k(-1, .84) + k(-1, .52)[::-1], fill=(104, 74, 94, 255)); d.line([(x, mid + 8 * math.sin(x / L * math.tau * 5)) for x in range(-20, L + 21, 12)], fill=(178, 44, 58, 255), width=30, joint='curve'); d.line([(x, mid - 5 + 8 * math.sin(x / L * math.tau * 5)) for x in range(-20, L + 21, 12)], fill=(246, 122, 122, 255), width=9, joint='curve')
    for i in range(16): x = (i + .5) * L / 16; d.line((x - 14, mid - 46, x + 14, mid + 46), fill=(10, 7, 11, 255), width=20); d.line((x - 14, mid - 46, x + 14, mid + 46), fill=(232, 224, 214, 255), width=9)
    return done(im)


def words(text, col, dark, size, n=2):
    """글씨가 이어진 띠. 획마다 어두운 테를 둘러 밝은 바닥에서도 읽힌다"""
    im = strip(); L = W * 2; f = ImageFont.truetype(FONT, size); d = ImageDraw.Draw(im); step = L / n
    for i in range(-1, n + 1):
        w = d.textlength(text, font=f); k = min(1, (step - 30) / w); t = Image.new('RGBA', (int(w) + 60, int(mid * 2))); e = ImageDraw.Draw(t); e.text((30, mid), text, font=f, fill=col + (255,), anchor='lm', stroke_width=11, stroke_fill=dark + (235,)); e.text((30, mid), text, font=f, fill=col + (255,), anchor='lm', stroke_width=2, stroke_fill=col + (255,))
        t = t.resize((int(t.width * k), t.height), Image.LANCZOS); im.alpha_composite(t, (max(0, int(i * step)), 0)) if i >= 0 else None
    return done(im)


def coil():
    """태엽: 납작한 강철 띠에 눌린 눈금이 있고 가운데로 붉은 명령이 흐른다"""
    im = strip(); d = ImageDraw.Draw(im); L = W * 2; d.rectangle((0, mid - 78, L, mid + 78), fill=(10, 10, 14, 255)); d.rectangle((0, mid - 64, L, mid + 64), fill=(74, 76, 92, 255)); d.rectangle((0, mid - 64, L, mid - 40), fill=(172, 176, 194, 255)); d.rectangle((0, mid + 40, L, mid + 64), fill=(44, 44, 56, 255)); d.rectangle((0, mid - 14, L, mid + 16), fill=(16, 12, 16, 255)); d.rectangle((0, mid - 7, L, mid + 8), fill=(236, 74, 66, 255))
    for i in range(24): x = (i + .5) * L / 24; d.line((x, mid - 40, x, mid - 20), fill=(16, 14, 20, 255), width=9); d.line((x, mid + 22, x, mid + 40), fill=(16, 14, 20, 255), width=9)
    return done(im)


# ── 물건 ──
def table():
    """찻주전자 식탁: 다과상 위의 흰 주전자 자리에 검은 매듭이 묶인 큰 주전자를 앉힌다"""
    t = art('s1_parlortable'); t = t.resize((t.width * 4, t.height * 4), Image.LANCZOS); p = prop('teapot', 4); p = p.crop(p.getbbox()); p = p.resize((round(t.width * .56), round(p.height * t.width * .56 / p.width)), Image.LANCZOS); up = round(p.height * .5); im = Image.new('RGBA', (t.width, t.height + up)); im.alpha_composite(t, (0, up)); im.alpha_composite(p, (round(t.width * .19), 0)); return fit(whole(im), base=True)


def apron():
    """안주인의 치마를 이루던 앞치마 하나: 옷걸이 줄에서 가장 왼쪽 것만 오려 낸다"""
    im = art('s1_apronrail_n'); m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([(2, 16), (30, 26), (42, 60), (44, 130), (0, 104)], fill=255); a = Image.new('L', im.size); a.paste(im.getchannel('A'), (0, 0), m); im.putalpha(a); im = im.crop(im.getbbox()); return fit(whole(im), base=False)


def shears(k):
    """재단 가위: 날이 아래로 간다. k = 벌어진 정도(라디안)"""
    def f(d, im):
        for s in (-1, 1):
            a = s * k; T = lambda x, y: (512 + x * math.cos(a) - y * math.sin(a), 440 + x * math.sin(a) + y * math.cos(a)); B = [T(-s * 6, -30), T(s * 62, -10), T(s * 54, 300), T(-s * 4, 560)]; hx, hy = T(-s * 74 if k > .1 else -s * 96, -270)
            d.line([T(0, 0), T(-s * 30, -150)], fill=INK + (255,), width=92); d.ellipse((hx - 128, hy - 148, hx + 128, hy + 148), outline=INK + (255,), width=74); d.line([T(0, 0), T(-s * 30, -150)], fill=(82, 34, 44, 255), width=56); d.ellipse((hx - 110, hy - 130, hx + 110, hy + 130), outline=(122, 48, 60, 255), width=38); d.arc((hx - 106, hy - 126, hx + 106, hy + 126), 190, 300, fill=(206, 120, 124, 255), width=14)
            d.line(B + B[:2], fill=INK + (255,), width=40, joint='curve'); d.polygon(B, fill=((178, 184, 202), (142, 148, 168))[s > 0] + (255,)); d.polygon([B[0], T(s * 20, -10), T(s * 14, 330), B[3]], fill=(244, 248, 255, 255))
        d.ellipse((474, 402, 550, 478), fill=INK + (255,)); d.ellipse((488, 416, 536, 464), fill=(226, 186, 104, 255))
    return draw4(f)


def keys():
    """순찰자의 열쇠 꾸러미: 쇠고리에 열쇠 다섯이 매달려 있다"""
    def f(d, im):
        d.ellipse((352, 24, 672, 344), outline=INK + (255,), width=66); d.ellipse((368, 40, 656, 328), outline=(152, 158, 176, 255), width=34); d.arc((374, 46, 650, 322), 190, 310, fill=(240, 244, 255, 255), width=12)
        for i, a in enumerate((-.62, .6, -.3, .3, 0)):
            T = lambda x, y: (512 + math.sin(a) * 130 + x * math.cos(a) + y * math.sin(a), 316 - abs(a) * 40 - x * math.sin(a) + y * math.cos(a)); L = 560 - abs(a) * 170; col, hi = ((168, 138, 78), (246, 218, 150)) if i % 2 else ((138, 144, 162), (234, 240, 252))
            for w, c in ((86, INK), (50, col)): d.line([T(0, 90), T(0, L)], fill=c + (255,), width=w); cx, cy = T(0, 40); d.ellipse((cx - 62 - w * .36, cy - 62 - w * .36, cx + 62 + w * .36, cy + 62 + w * .36), outline=c + (255,), width=round(w * .9)); [d.line([T(0, L - v), T(88, L - v)], fill=c + (255,), width=round(w * .8)) for v in (20, 104)]
            d.line([T(-12, 100), T(-12, L - 10)], fill=hi + (255,), width=13)
    return draw4(f)


def fist():
    """빼앗는 손: 정장 소매에서 뻗은 푸른 손이 위로 움켜쥔다"""
    def f(d, im):
        S = [[(512, 640), (300, 470), (250, 300)], [(512, 600), (392, 300), (372, 120)], [(520, 590), (512, 270), (520, 76)], [(530, 600), (634, 300), (664, 130)], [(560, 640), (740, 420), (806, 280)]]
        for w, c in ((150, INK), (106, (54, 116, 142))):
            for p in S: d.line(p, fill=c + (255,), width=w, joint='curve'); [d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=c + (255,)) for x, y in p]
            d.ellipse((512 - 150 - w * .3, 470, 512 + 150 + w * .3, 830), fill=c + (255,))
        for p in S: d.line([(x - 18, y) for x, y in p], fill=(150, 232, 240, 255), width=26, joint='curve')
        d.polygon([(330, 780), (694, 780), (740, 1010), (284, 1010)], fill=INK + (255,)); d.polygon([(356, 806), (668, 806), (700, 1000), (324, 1000)], fill=(38, 36, 50, 255)); d.polygon([(356, 806), (668, 806), (674, 846), (350, 846)], fill=(234, 236, 244, 255)); d.ellipse((620, 880, 656, 916), fill=(226, 186, 104, 255))
    return draw4(f)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2966.js 의 C 와 같다"""
    gold = spark((255, 206, 112)); red = spark((255, 96, 84)); ice = spark((150, 232, 255)); grit = shard((24, 24, 28), (92, 94, 104), (170, 174, 184)); bit = shard((10, 8, 13), (48, 38, 50), (196, 70, 74)); glass = shard((40, 60, 86), (150, 184, 216), (244, 250, 255)); petal = shard((84, 20, 34), (196, 78, 96), (255, 196, 200)); chalk = shard((120, 128, 122), (214, 222, 214), (255, 255, 250)); plaster = shard((92, 90, 88), (188, 186, 182), (250, 248, 244)); drop = shard((40, 56, 74), (132, 164, 190), (238, 248, 255))
    if z == 's01': return [braid((9, 7, 11), (46, 36, 48), (150, 126, 146), (170, 40, 54)), tongue(), beam((255, 226, 190)), wisp((116, 78, 84), 5, (26, 16, 20))], [table(), q('s1_lap_n'), q('s1_face_numb_n', False), q('s1_face_cry_n', False), q('s1_face_rage_n', False), q('s1_spoolcab_w'), q('s1_dressform0'), shears(.3), shears(.05), gold, petal, apron()]
    if z == 's02': return [words('은재는 먼저 돌아갔다', (246, 250, 240), (22, 40, 34), 232), neon((236, 250, 240), (108, 190, 170), (18, 52, 48)), beam((226, 240, 230)), wisp((86, 104, 104), 9, (18, 24, 26))], [q('s2_fullboard3_n'), q('s2_monspk_w'), q('s2_hang_tube', False), q('s2_hang_off', False), q('s2_clock1159_n', False), q('s2_clock1200_n', False), q('s2_faceless1_n'), q('s2_console_n'), keys(), spark((220, 255, 236)), chalk, grit]
    if z == 's03': return [braid((9, 8, 12), (64, 62, 76), (178, 176, 196), (232, 66, 60)), coil(), beam((240, 232, 226)), wisp((150, 148, 156), 7, (40, 38, 44))], [q('s3_puppet0'), q('s3_puppet1'), q('s3_fallen0'), q('s3_shadowstand1_n'), q('rc_gallery_n'), q('s3_drape1_n'), q('s3_fallencurtain1_n'), q('s3_gearseg0', False), q('s3_medscreen0_w'), red, plaster, bit]
    if z == 's04a': return [neon((236, 254, 255), (84, 214, 232), (14, 50, 70)), neon((255, 236, 226), (236, 84, 70), (66, 14, 18)), beam((214, 244, 255)), wisp((74, 84, 104), 11, (16, 18, 28))], [q('s4_power0'), q('s4_power1'), q('s4_power2'), q('s4_bigwedding_n'), q('s4_towermodel'), q('s4_capcabinet_w'), q('s4_bigdesk_n'), q('s4_slab0'), fist(), ice, glass, grit]
    if z == 's04b': return [words('한 사람만 남는다', (255, 226, 216), (120, 16, 22), 240), neon((255, 252, 236), (255, 200, 104), (112, 62, 18)), beam((255, 234, 196)), wisp((110, 100, 96), 13, (28, 24, 28))], [q('s4_c16_14'), q('s4_c16_12'), q('s4_c16_06'), q('s4_tallmirror_n'), q('s4_bag'), q('s4_soup', False), q('s4_hang_spot', False), q('s4_lift1_w'), q('s4_raincoat'), gold, drop, glass]
    raise SystemExit('모르는 이름: ' + z)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for z in sys.argv[1:] or ['s01', 's02', 's03', 's04a', 's04b']:
        rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
        for i, s in enumerate(rows): im.paste(s, (0, i * H))
        for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
        p = os.path.join(OUT, z + '.webp'); im.save(p, quality=86, method=6); print(z, len(cells), os.path.getsize(p))
