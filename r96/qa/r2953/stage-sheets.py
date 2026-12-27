#!/usr/bin/env python3
"""R2953 1부 뒤쪽 네 보스(병원·주사실·중독의 도시·천사의 가면) 장면의 그림 시트. 짜임은 R2951 과 같다(띠 넷 + 256px 칸 열둘).
조형물은 그 방에 이미 선 것(assets/r1740/atlas)에서 떼고, 약병·말의 띠·표정 가면·깃 같은 조각만 여기서 그린다.
쓰는 법: python3 r96/qa/r2953/stage-sheets.py [지역…]  (말의 띠는 fontTools·brotli 가 있어야 한다)"""
import importlib.util, io, math, os, random, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x', 'none']
_s = open(os.path.join(HERE, '..', 'r2951', 'stage-sheets.py'), encoding='utf8').read().rsplit('main()', 1)[0]
B = type(sys)('sheets2951'); B.__file__ = os.path.join(HERE, '..', 'r2951', 'stage-sheets.py'); exec(compile(_s, B.__file__, 'exec'), B.__dict__); sys.argv = _argv
W, H, N, CELL, lerp, strip, done, wave, beam, wisp, fit, poly, crop, draw4, soft, feather, shard, spark = (getattr(B, k) for k in 'W H N CELL lerp strip done wave beam wisp fit poly crop draw4 soft feather shard spark'.split())
OUT = os.path.join(B.A, 'r2953')


def cable():
    """검은 전깃줄: 두 가닥이 꼬이고 군데군데 흰 테이프"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2
    for k in (0, math.pi):
        pts = [(x, mid + wave(x, 9, k) * 34) for x in range(0, W * 2 + 1, 12)]; d.line(pts, fill=(8, 8, 10, 255), width=66, joint='curve'); d.line(pts, fill=(44, 44, 50, 255), width=44, joint='curve'); d.line([(x, y - 12) for x, y in pts], fill=(118, 120, 128, 255), width=8, joint='curve')
    for x in (300, 960, 1500): d.rectangle((x, mid - 78, x + 90, mid + 78), fill=(16, 16, 18, 255)); d.rectangle((x + 8, mid - 68, x + 82, mid + 68), fill=(196, 194, 184, 255)); d.rectangle((x + 8, mid + 24, x + 82, mid + 68), fill=(140, 138, 132, 255))
    return done(im)


def strap():
    """침대의 가죽 띠: 가장자리 바느질과 쇠고리, 구멍"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2
    d.rectangle((0, mid - 92, W * 2, mid + 92), fill=(16, 10, 8, 255)); d.rectangle((0, mid - 78, W * 2, mid + 78), fill=(112, 72, 48, 255)); d.rectangle((0, mid - 78, W * 2, mid - 42), fill=(154, 106, 72, 255)); d.rectangle((0, mid + 44, W * 2, mid + 78), fill=(72, 44, 30, 255))
    for x in range(0, W * 2, 64): d.line((x + 10, mid - 58, x + 44, mid - 58), fill=(226, 204, 164, 255), width=9); d.line((x + 10, mid + 58, x + 44, mid + 58), fill=(196, 170, 130, 255), width=9)
    for x in range(120, W * 2, 512):
        d.rounded_rectangle((x, mid - 120, x + 150, mid + 120), 26, outline=(14, 13, 14, 255), width=44); d.rounded_rectangle((x + 10, mid - 110, x + 140, mid + 110), 20, outline=(150, 152, 156, 255), width=24); d.line((x + 70, mid, x + 230, mid), fill=(14, 13, 14, 255), width=30); d.line((x + 70, mid, x + 226, mid), fill=(196, 198, 202, 255), width=15)
        for j in range(3): d.ellipse((x + 290 + j * 60, mid - 13, x + 316 + j * 60, mid + 13), fill=(20, 12, 10, 255))
    return done(im)


def cloth(c, sh, hi):
    """병실 커튼: 세로 주름이 진 천"""
    im = Image.new('RGBA', (W, H)); px = im.load(); r = random.Random(4); q = [r.random() * 6.3 for _ in range(4)]
    for x in range(W):
        t = x / W * math.tau; k = .5 + .3 * math.sin(t * 13 + q[0]) + .2 * math.sin(t * 29 + q[1]); col = lerp(sh, c, min(1, k * 1.5)) if k < .66 else lerp(c, hi, (k - .66) * 2.6)
        for y in range(H):
            e = min(y, H - 1 - y); px[x, y] = (lerp((20, 12, 14), col, min(1, e / 4))) + (255 if e > 0 else 120,)
    return im


def tube():
    """금빛 실처럼 보이는 수액 줄: 투명한 관 속에 금빛이 흐른다"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; p = lambda a: [(x, mid + wave(x, 2, .6) * 14 + a) for x in range(0, W * 2 + 1, 16)]
    for a, w, c in ((0, 104, (40, 26, 10)), (0, 82, (222, 170, 74)), (0, 50, (255, 224, 146)), (-18, 14, (255, 252, 232))): d.line(p(a), fill=c + (255,), width=w, joint='curve')
    r = random.Random(3)
    for _ in range(22): x = r.randrange(20, W * 2 - 20); y = mid + r.uniform(-18, 22); q = r.uniform(6, 13); d.ellipse((x - q, y - q, x + q, y + q), fill=(255, 250, 226, 255))
    return done(im)


def words(lines):
    """스스로를 속이던 말이 이어진 띠: 바랜 종이 위 먹글씨"""
    from fontTools.ttLib import TTFont
    t = TTFont(os.path.join(B.A, 'r2069', 'myeongjo-700.woff2')); t.flavor = None; b = io.BytesIO(); t.save(b); f = ImageFont.truetype(io.BytesIO(b.getvalue()), 110)
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(8); up = [(x, 14 + r.random() * 22) for x in range(0, W * 2 + 1, 26)]; dn = [(x, H * N - 14 - r.random() * 22) for x in range(0, W * 2 + 1, 26)]
    d.polygon(up + dn[::-1], fill=(30, 26, 26, 255)); d.polygon([(x, y + 11) for x, y in up] + [(x, y - 11) for x, y in dn[::-1]], fill=(198, 194, 182, 255))
    for _ in range(60): x, y = r.randrange(W * 2), r.randrange(40, H * N - 40); d.line((x, y, x + r.randrange(30, 160), y + r.randrange(-6, 6)), fill=(174, 168, 156, 255), width=5)
    ws = [d.textlength(s, font=f) for s in lines]; gap = (W * 2 - sum(ws)) / len(lines); x = gap / 2
    for i, (s, w) in enumerate(zip(lines, ws)): d.text((x, H * N / 2), s, font=f, fill=(132, 26, 22, 255) if i == 2 else (24, 20, 22, 255), anchor='lm'); x += w + gap
    assert gap > 8, gap; return done(im)


def vane():
    """금빛 깃 한 장의 결: 가운데 깃대에서 가는 올이 비스듬히 뻗는다. 끝으로 갈수록 좁히면 깃 한 장이 된다"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; n = 128; st = W * 2 / n; r = random.Random(9); T = [r.random() for _ in range(n)]
    d.rectangle((0, mid - 122, W * 2, mid + 122), fill=(46, 27, 10, 255))
    for i in range(-6, n + 2):
        for s in (-1, 1):
            t = T[i % n]; c = lerp((168, 112, 44), (244, 206, 122), .25 + .75 * t) if s < 0 else lerp((128, 82, 32), (206, 156, 78), .2 + .8 * t); x = i * st; d.polygon([(x, mid), (x + st * 1.05, mid), (x + st * 5.4, mid + s * 112), (x + st * 4.35, mid + s * 112)], fill=c + (255,)); d.line((x, mid, x + st * 4.35, mid + s * 112), fill=lerp(c, (60, 34, 12), .55) + (255,), width=3)
    d.line((0, mid, W * 2, mid), fill=(66, 38, 12, 255), width=30); d.line((0, mid - 3, W * 2, mid - 3), fill=(255, 238, 192, 255), width=14); return done(im)


def plume(pale=(218, 214, 216), dark=(28, 24, 32), quill=(206, 198, 190), ink=(10, 8, 12), dusk=3):
    """희던 깃이 검게 물드는 날개 띠: 가로로 갈수록 검어지지 않고, 깃마다 흑백이 엇갈린다"""
    im = strip(); d = ImageDraw.Draw(im); mid = H * N / 2; n = 32; st = W * 2 / n
    for i in range(-2, n + 2):
        for s in (-1, 1):
            x = i * st; blk = (i % n + (s > 0)) % dusk == 0; c = dark if blk else pale; q = [(x, mid), (x + st * 1.1, mid + s * 104), (x + st * 2.5, mid + s * 116), (x + st * 1.7, mid + s * 20)]
            d.polygon(q, fill=ink + (255,)); g = [(x + 9, mid + s * 6), (x + st * 1.1 + 6, mid + s * 92), (x + st * 2.3, mid + s * 104), (x + st * 1.6, mid + s * 20)]; d.polygon(g, fill=c + (255,)); d.line((g[0], g[2]), fill=lerp(c, (120, 114, 124), .6) + (255,), width=6)
    d.line((0, mid, W * 2, mid), fill=ink + (255,), width=30); d.line((0, mid - 2, W * 2, mid - 2), fill=quill + (255,), width=12); return done(im)


def rift(c, core):
    """갈라진 금: 들쭉날쭉한 검은 틈에서 빛이 샌다"""
    im = strip(); d = ImageDraw.Draw(im); r = random.Random(21); mid = H * N / 2; pts = [(x, mid + (r.uniform(-54, 54) if 0 < x < W * 2 else 0)) for x in range(0, W * 2 + 1, 64)]
    for w, q in ((104, (12, 8, 14, 255)), (54, c + (255,)), (20, core + (255,))): d.line(pts, fill=q, width=w, joint='curve')
    for x, y in pts[2:-2:3]: s = r.choice((-1, 1)); d.line((x, y, x + 60, y + s * 84), fill=(12, 8, 14, 255), width=34); d.line((x, y, x + 52, y + s * 70), fill=c + (255,), width=14)
    return done(im)


def lit(im, k):
    """꺼진 등을 켠다: 밝은 곳은 희게, 나머지는 그대로"""
    a = im.getchannel('A'); g = im.convert('L'); m = g.point(lambda v: max(0, min(255, int((v - 118) * 3.2)))); o = im.copy(); o.paste(Image.new('RGBA', im.size, k + (255,)), (0, 0), ImageChops.multiply(m, a)); o.putalpha(a); return o


def plain(im):
    """악마의 가면이 사라진 흰 가운: 같은 자리, 같은 크기"""
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rectangle((0, 86, CELL, CELL), fill=255); im.putalpha(ImageChops.multiply(im.getchannel('A'), m)); return im


def mirror(im): return im.transpose(Image.FLIP_LEFT_RIGHT)


def head(im):
    """받침대를 떼고 머리와 뿔만"""
    m = Image.new('L', im.size, 0); d = ImageDraw.Draw(m); d.ellipse((38, 6, 198, 206), fill=255); d.rectangle((112, 0, 236, 78), fill=255); im.putalpha(ImageChops.multiply(im.getchannel('A'), m)); return B.whole(im)


def paper():
    def f(d, im): q = [(180, 300), (800, 220), (862, 700), (240, 800)]; d.polygon(q, fill=(20, 18, 20, 255)); q = [(208, 326), (778, 252), (832, 678), (264, 768)]; d.polygon(q, fill=(226, 224, 212, 255)); [d.line((280, 400 + i * 74, 740 - (i % 2) * 120, 344 + i * 74), fill=(128, 124, 122, 255), width=14) for i in range(5)]
    return draw4(f)


def sheet(z):
    """(띠 넷, 칸들). 칸 번호는 boss-scenes-r2953.js 의 C 와 같다"""
    g = lambda *a: crop(z, *a)
    if z == 'ep1a08':
        fl = g(0, 247, 126, 159); fl = B.whole(poly(fl, [(8, 60), (30, 40), (126, 120), (126, 152), (96, 152), (8, 92)])); cu = g(345, 0, 139, 221)
        return [cable(), cloth((186, 52, 46), (92, 18, 22), (232, 106, 90)), beam((206, 240, 230)), strap()], [fit(lit(fl, (250, 255, 250))), fit(fl), fit(poly(cu, [(0, 0), (82, 34), (82, 176), (0, 176)]), base=True), fit(poly(cu, [(80, 30), (139, 50), (139, 221), (80, 221)]), base=True), fit(g(495, 202, 49, 171), base=True), fit(g(487, 0, 60, 199), base=True), plain(fit(g(487, 0, 60, 199), base=True)), fit(g(495, 376, 65, 145), base=True), paper(), shard((120, 150, 148), (196, 222, 216), (250, 255, 252)), spark((190, 240, 226), (255, 255, 250))]
    if z == 'ep1a09':
        return [tube(), vane(), beam((255, 222, 150)), wisp((30, 26, 22), 19, (12, 10, 10))], [B.relief.vial(), fit(g(114, 428, 91, 61)), feather(((196, 140, 58), (255, 236, 176)), (38, 22, 8)), paper(), shard((140, 170, 166), (206, 230, 226), (255, 255, 252)), spark((255, 206, 110)), fit(g(303, 214, 140, 210), base=True), feather(), shard((188, 122, 30), (246, 196, 92), (255, 244, 196))]
    if z == 'ep1a10':
        a, b = g(240, 523, 137, 140), g(0, 536, 120, 114)
        return [words(['나는 다르다', '끊을 수 있다', '이번이 마지막']), wisp((206, 222, 246), 6, (66, 84, 120)), beam((206, 224, 255)), rift((112, 140, 190), (232, 242, 255))], [fit(b, base=True), fit(mirror(B.whole(poly(b, [(26, 0), (100, 0), (100, 114), (20, 114), (20, 70)]))), base=True), fit(B.whole(poly(a, [(82, 24), (137, 24), (137, 140), (40, 140), (48, 104), (66, 84), (80, 66)])), base=True), fit(g(123, 536, 109, 61)), shard((86, 104, 132), (158, 180, 210), (240, 248, 255)), paper(), spark((178, 206, 255), (255, 255, 255)), feather(), feather(((24, 20, 28), (74, 66, 80)), (6, 5, 8))]
    if z == 'ep1a11':
        mk = poly(g(0, 0, 199, 280), [(18, 100), (40, 60), (90, 50), (140, 70), (168, 60), (199, 40), (199, 110), (170, 200), (120, 254), (70, 250), (30, 200)])
        return [plume(), rift((206, 60, 40), (255, 214, 170)), beam((255, 226, 170)), wisp((18, 14, 22), 12, (40, 30, 50))], [head(fit(mk)), B.relief.visage(0), B.relief.visage(1), B.relief.visage(2), B.relief.visage(3), fit(poly(g(202, 0, 126, 241), [(0, 0), (126, 0), (126, 150), (100, 152), (60, 118), (0, 110)])), fit(poly(g(0, 283, 78, 158), [(0, 0), (78, 0), (78, 112), (0, 112)]), base=True), fit(g(202, 244, 109, 160)), feather(), feather(((24, 20, 28), (74, 66, 80)), (6, 5, 8)), shard((70, 64, 80), (190, 184, 188), (255, 252, 250)), spark((255, 200, 130))]
    raise SystemExit('모르는 지역: ' + z)


os.makedirs(OUT, exist_ok=True)
for z in sys.argv[1:] or ['ep1a08', 'ep1a09', 'ep1a10', 'ep1a11']:
    rows, cells = sheet(z); im = Image.new('RGBA', (1024, 1024))
    for i, s in enumerate(rows): im.paste(s, (0, i * H))
    for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
    p = os.path.join(OUT, z + '.webp'); im.save(p, quality=88, method=6); print(z, len(cells), os.path.getsize(p))
