#!/usr/bin/env python3
"""R1684 '맞은 자리에 그 적의 것이 남는다' — 베거나 부딪친 적이 무엇으로 되어 있는지에 따라 다른 조각이 영웅 뒤로 튄다. 열여섯 장, 한 장에 열두 칸.

사용자 2026-12-23 "어느 지역을 가도 똑같은 … 연출이 반복되지 않도록", 자산 규칙 "각 객체는 깔끔해야함 품질높고 군더더기없고".
  · 조각은 게임에 있는 그림에서 떼어 온다: 부서진 장치 조각(assets/r1681), 종이(r299), 깃털(r118/drive), 톱니(r1206), 전기 불꽃(r99).
    게임에 없던 것(실·털·옷감·붕대·전선·잎)만 여기서 그린다. 점액·물은 R1682 진흙과 같은 높이판 덩어리다.
  · 색만 다른 같은 그림이 되지 않게 조각의 생김새뿐 아니라 날아가는 결도 다르다: 쇠와 돌은 무겁게 떨어져 튀고, 종이와 깃털은 뒤집히며 떠돌고, 실과 전선은 풀리며 늘어지고, 불티는 위로 오른다.
  · 칸 안에서 조각은 오른쪽(때린 반대쪽)으로 빠져나간다. 왼쪽은 게임이 뒤집어 쓴다.
쓰는 법: python3 scripts/r1684-strike-sheets.py [이름…] [--sheet 보기.png]   (로컬 전용: numpy)"""
import argparse, importlib.util, math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
A = ROOT / 'r96/runtime-text/assets'
OUT = A / 'r1684'
_s = importlib.util.spec_from_file_location('ground', ROOT / 'scripts/r1682-ground-sheets.py'); G = importlib.util.module_from_spec(_s); _s.loader.exec_module(G)

W, H, PX, PY = 256, 224, 100, 96   # 한 칸, 가슴 자리. 영웅 키 = 130
FLOOR = 60                         # 가슴에서 발까지
COLS, FR, FPS, SS = 6, 12, 16, 3
BIG = 1.22                         # 조각 크기: 화면에서 무엇인지 읽히게
G.W, G.H = W, H
G.YY, G.XX = np.mgrid[0:H, 0:W].astype(np.float32)


# ── 조각 그림 ─────────────────────────────────────────────────────────
def trim(im, lo=12):
    b = im.getchannel('A').point(lambda v: 255 if v > lo else 0).getbbox()
    return im.crop(b) if b else im


def atlas(*rows, skip=()):
    im = Image.open(A / 'r1681/device-shards.webp').convert('RGBA')
    return [trim(im.crop((c * 48, r * 48, c * 48 + 48, r * 48 + 48))) for r in rows for c in range(8) if (r, c) not in skip]


def tone(im, bright=1., sat=1., con=1., tint=None):
    a = im.getchannel('A'); r = im.convert('RGB')
    for f, v in ((ImageEnhance.Color, sat), (ImageEnhance.Brightness, bright), (ImageEnhance.Contrast, con)):
        if v != 1.: r = f(r).enhance(v)
    if tint: r = ImageChops.multiply(r, Image.new('RGB', r.size, tint))
    r.putalpha(a); return r


def islands(im, least=300):
    """붙어 있지 않은 조각마다 따로 떼어 낸다"""
    a = np.asarray(im.getchannel('A')) > 60; seen = np.zeros(a.shape, bool); out = []; h, w = a.shape
    for y0, x0 in zip(*np.nonzero(a)):
        if seen[y0, x0]: continue
        q = [(y0, x0)]; seen[y0, x0] = True; m = np.zeros(a.shape, np.uint8)
        while q:
            y, x = q.pop(); m[y, x] = 255
            for u, v in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= u < h and 0 <= v < w and a[u, v] and not seen[u, v]: seen[u, v] = True; q.append((u, v))
        if (m > 0).sum() >= least:
            o = im.copy(); o.putalpha(ImageChops.multiply(im.getchannel('A'), Image.fromarray(m).filter(ImageFilter.MaxFilter(3)))); out.append(trim(o))
    return out


def canvas(w, h, k=4):
    im = Image.new('RGBA', (w * k, h * k), (0, 0, 0, 0)); return im, ImageDraw.Draw(im), k


def shade(im, mask_rim=2.2, depth=.45):
    """그린 조각에 왼쪽 위 빛과 어두운 가장자리를 준다(게임 그림의 먹선 결)"""
    a = np.asarray(im, np.float32); al = a[..., 3] / 255.
    b = G.gaussian_filter(al, 2.4); gy, gx = np.gradient(b); l = np.clip(1 + (gx * .62 + gy * .8) * 5.2, .5, 1.45)
    rim = np.clip((G.gaussian_filter(al, mask_rim) - .5) * 2.3, 0, 1); k = l * (1 - depth + depth * rim)
    a[..., :3] = np.clip(a[..., :3] * k[..., None], 0, 255); return Image.fromarray(a.astype(np.uint8), 'RGBA')


def bez(p, n=26):
    p = [np.array(q, float) for q in p]; o = []
    for i in range(n + 1):
        t = i / n; q = p
        while len(q) > 1: q = [a * (1 - t) + b * t for a, b in zip(q, q[1:])]
        o.append(tuple(q[0]))
    return o


def tube(d, pts, r0, r1, col, hi=None, k=1):
    n = len(pts) - 1
    for i, (x, y) in enumerate(pts):
        r = (r0 + (r1 - r0) * i / n) * k; d.ellipse([x * k - r, y * k - r, x * k + r, y * k + r], fill=col)
    if hi: d.line([((x - r0 * .22) * k, (y - r0 * .34) * k) for x, y in pts[1:-1]], fill=hi, width=max(1, round(r0 * k * .62)), joint='curve')


def scrap(rng, w, h, base, weave, pale=False):
    """찢긴 옷감: 울퉁불퉁한 가장자리, 올이 풀린 실, 씨줄과 날줄"""
    im, d, k = canvas(w + 16, h + 16); cx, cy = (w + 16) / 2, (h + 16) / 2; n = 22; p = []
    for i in range(n):
        a = i / n * math.tau; sq = 1 / max(abs(math.cos(a)), abs(math.sin(a))) ** .55; j = .78 + .3 * rng.random()
        p.append((cx + math.cos(a) * w / 2 * sq * j, cy + math.sin(a) * h / 2 * sq * j))
    for i in range(0, n, 3):                              # 풀린 올
        x, y = p[i]; dx, dy = x - cx, y - cy; l = math.hypot(dx, dy) or 1; s = 3 + 4 * rng.random()
        tube(d, bez([(x - dx * .12, y - dy * .12), (x + dx / l * s * .5 + rng.uniform(-2, 2), y + dy / l * s * .5), (x + dx / l * s + rng.uniform(-2, 2), y + dy / l * s)], 10), .55, .3, tuple(int(c * .95) for c in base) + (255,), None, k)
    d.polygon([(x * k, y * k) for x, y in p], fill=base + (255,)); a = im.getchannel('A')
    t = Image.new('RGBA', im.size, (0, 0, 0, 0)); e = ImageDraw.Draw(t); st = max(2, int(1.5 * k))
    for i in range(0, im.width + im.height, st):
        v = rng.randint(-weave, weave); c = (255, 255, 255, v) if v > 0 else (0, 0, 0, -v)
        if i % 2: e.line([(i, 0), (i - im.height * .16, im.height)], fill=c, width=max(1, k // 3))
        else: e.line([(0, i), (im.width, i + im.width * .12)], fill=c, width=max(1, k // 3))
    for _ in range(2):                                    # 접힌 주름
        x = rng.uniform(.25, .75) * im.width; s = rng.uniform(-.4, .4) * im.width
        q = bez([(x, 0), (x + s * .4, im.height * .5), (x + s, im.height)], 30)
        e.line(q, fill=(0, 0, 0, 70), width=int(1.5 * k)); e.line([(u - 1.3 * k, v) for u, v in q], fill=(255, 255, 255, 60 if pale else 34), width=k)
    t = t.filter(ImageFilter.GaussianBlur(k * .22)); t.putalpha(ImageChops.multiply(t.getchannel('A'), a)); im.alpha_composite(t)
    return trim(shade(im))


def leaf(rng, l, w, base):
    im, d, k = canvas(l + 8, w + 10); y = (w + 10) / 2; up = bez([(4, y), (l * .28, y - w * .82), (l * .72, y - w * .5), (l + 3, y)]); dn = bez([(l + 3, y), (l * .7, y + w * .62), (l * .3, y + w * .7), (4, y)])
    p = up + dn; p = [(a + rng.uniform(-.35, .35), b + rng.uniform(-.45, .45)) for a, b in p]
    d.polygon([(a * k, b * k) for a, b in p], fill=base + (255,)); lt = tuple(min(255, int(c * 1.6)) for c in base) + (190,); dk = tuple(int(c * .55) for c in base) + (150,)
    d.line([(4 * k, y * k), ((l + 2) * k, y * k)], fill=lt, width=int(.8 * k))
    for i in range(1, 6):
        x = 4 + l * i / 6.5; s = w * .42 * math.sin(math.pi * i / 6.4)
        for g in (-1, 1): d.line([(x * k, y * k), ((x + l * .13) * k, (y + g * s) * k)], fill=dk, width=max(1, int(.6 * k)))
    if rng.random() < .6:                                # 벌레 먹은 자리
        x, r = rng.uniform(.35, .7) * l, rng.uniform(1.2, 2); im.paste((0, 0, 0, 0), (int((x - r) * k), int((y - w * .3 - r) * k), int((x + r) * k), int((y - w * .3 + r) * k)))
    return trim(shade(im, 1.6))


def tuft(rng, l, w, base, tip):
    """털 한 줌: 뿌리에서 모인 가는 털이 한쪽으로 함께 휘고, 끝은 길이가 제각각이라 들쭉날쭉하다. 뿌리는 어둡고 끝은 밝다"""
    im, d, k = canvas(l + 18, w * 5 + 14, 5); y = (w * 5 + 14) / 2; bow = rng.choice((-1, 1)) * rng.uniform(1.2, 1.7) * w; n = 40
    for i in sorted(range(n), key=lambda _: rng.random()):
        s = max(-1., min(1., rng.gauss(0, .55))); e = l * rng.uniform(.4, 1.1); m = rng.uniform(.6, 1.25); lean = rng.uniform(-.34, .34) * w; z = e / l   # 끝으로 갈수록 벌어져 잎이 아니라 털 뭉치로 보인다
        q = bez([(4 + abs(s) * 3, y - bow * .4 + s * 2.4), (e * .4, y - bow * .6 + s * w * .22), (e * .8, y - bow * .1 * z + s * w * .5 + lean), (e + 4, y + bow * .6 * z * z + s * w * .95 + lean * 1.7)], 30)
        for a in range(0, 30, 2):
            u = a / 30; c = tuple(int(min(255, (base[j] * (1 - u) + tip[j] * u) * m)) for j in range(3)) + (255,); d.line([(px * k, py * k) for px, py in q[a:a + 4]], fill=c, width=max(1, round((1.5 - u * 1.05) * k * .7)))
    return trim(shade(im, .9, .26))


def coil(rng, l, col, thick, loops, slack=8, hi=None):
    """풀린 실·전선. 매 칸 다시 그려 늘어지게 한다 → (늘어남 u) 를 받는 함수로 돌려준다"""
    ph, am = rng.uniform(0, 6.28), rng.uniform(.75, 1.2); bend = rng.uniform(-.5, .5)
    def draw(u):
        w = int(l + 24); h = int(l * .9 + 24); im, d, k = canvas(w, h, 4); p = []; n = 64; ln = l * (.46 + .54 * u); amp = slack * am * (1.35 - .75 * u)
        for i in range(n + 1):
            t = i / n; x = 12 + ln * t + math.sin(t * loops * 6.283 + ph) * amp * .55 * (1 - .4 * t); y = h / 2 + math.cos(t * loops * 6.283 + ph) * amp * (.5 + .5 * math.sin(math.pi * min(1, t * 1.1))) + bend * l * .35 * t * t
            p.append((x, y))
        tube(d, p, thick, thick * .8, col, hi, k); return im, p
    return draw


# ── 날아가는 결 ───────────────────────────────────────────────────────
class Bit:
    """가슴께에서 확 튀어나와 끌림에 느려지는 조각. weight 가 크면 떨어져 튀고, 작으면 떠돈다"""
    def __init__(s, rng, im, size, far=(38, 128), lift=(-52, 26), g=620., drag=7.2, tumble=(3, 9), spin=(-7, 7), back=.12, bounce=.3, flutter=0., life=(.5, .74), ox=8, oy=16, u=None, v=None):
        s.im = im; s.size = size; u = rng.random() if u is None else u; v = rng.random() if v is None else v   # 고르게 흩어 놓는다: 같은 곳에 뭉치지 않게
        s.x0, s.y0 = rng.uniform(-ox, ox), (v - .5) * 2 * oy; s.dx = (far[0] + (far[1] - far[0]) * u) * (1 if rng.random() > back else -.42); s.dy = lift[0] + (lift[1] - lift[0]) * v; s.g = g; s.k = drag
        s.a0, s.w = rng.uniform(0, 6.28), rng.uniform(*spin); s.b0, s.t = rng.uniform(0, 6.28), rng.uniform(*tumble); s.bounce = bounce; s.fl = flutter; s.ph = rng.uniform(0, 6.28); s.floor = FLOOR + rng.uniform(-5, 20); s.life = rng.uniform(*life)

    def at(s, t):
        q = (1 - math.exp(-s.k * t)); x = s.x0 + s.dx * q + (math.sin(t * 9 + s.ph) - math.sin(s.ph)) * s.fl; y = s.y0 + s.dy * q + .5 * s.g * t * t; roll = 1.
        if s.floor < y:                                   # 바닥에 닿으면 한 번 튀고 눕는다
            c = (s.floor - s.y0 - s.dy * .9); t1 = math.sqrt(max(0, 2 * c / s.g)) if c > 0 else 0; u = max(0, t - t1); v = s.g * t1 * s.bounce; y = min(s.floor, s.floor - v * u + .5 * s.g * u * u); roll = math.exp(-u * 9)
        fade = 1. if t < s.life - .1 else max(0., (s.life - t) / .1)
        return x, y, s.a0 + s.w * t * (roll if roll < 1 else 1), s.b0 + s.t * t * (roll if roll < 1 else 1), fade


def stamp(dst, im, x, y, size, ang, tilt, fade=1., bright=1., flat_min=.34):
    """조각 하나를 돌리고 뒤집어 놓는다. 가장자리에 흰 테가 생기지 않게 미리 곱한 채로 줄인다"""
    if fade <= .02 or size < 1: return
    k = size * SS / max(im.size); c = math.cos(tilt); sq = max(flat_min, abs(c)); w, h = max(2, round(im.width * k)), max(2, round(im.height * k * sq))
    p = im.convert('RGBa').resize((w, h), Image.LANCZOS if k < 1 else Image.BICUBIC).rotate(-math.degrees(ang), Image.BICUBIC, expand=True)
    big = Image.new('RGBa', (W * SS, H * SS), (0, 0, 0, 0)); big.paste(p, (round((PX + x) * SS - p.width / 2), round((PY + y) * SS - p.height / 2)))
    a = np.asarray(big.resize((W, H), Image.BOX), np.float32) / 255.; a = a * fade
    a[..., :3] *= (bright * (1.08 if c > 0 else .8)); a[..., :3] = np.minimum(a[..., :3], a[..., 3:]); G.put(dst, a)


def crumbs(rng, n, cols, far=(20, 120), lift=(-70, 20), g=700., r=(.7, 1.7), life=(.25, .55)):
    o = [(rng.uniform(-6, 6), rng.uniform(-12, 12), rng.uniform(*far) * (1 if rng.random() > .2 else -.4), rng.uniform(*lift), rng.uniform(*r), rng.choice(cols), rng.uniform(*life)) for _ in range(n)]
    def draw(dst, t):
        q = 1 - math.exp(-8 * t); G.specks(dst, [(PX + x + dx * q, PY + min(FLOOR + 8, y + dy * q + .5 * g * t * t), rr, c, max(0., min(1., (lf - t) / .1))) for x, y, dx, dy, rr, c, lf in o], 1)
    return draw


def bits(rng, pics, sizes, life=(.5, .74), **kw):
    a, b = rng.random(), rng.random(); L = [life[0] + (life[1] - life[0]) * ((.3 + i * .7548) % 1) for i in range(len(sizes))]   # 한꺼번에 끊기지 않고 하나씩 스러진다
    return [Bit(rng, pics[i % len(pics)], s * BIG, u=(a + i * .618) % 1, v=(b + i * .3247 + (i % 2) * .5) % 1, life=(L[i], L[i]), **({**kw, 'back': 0} if i < 3 else kw)) for i, s in enumerate(sizes)]


def show(dst, B, t, **kw):
    for b in B: x, y, a, c, f = b.at(t); stamp(dst, b.im, x, y, b.size, a, c, f, **kw)


# ── 열여섯 가지 ───────────────────────────────────────────────────────
def metal():
    r = random.Random(1684_1); gear = tone(Image.open(A / 'r1206/props/gear.webp').convert('RGBA'), .95, .8, 1.1); iron = [tone(p, .92, .9, 1.1) for p in atlas(12, 21)]
    gears = bits(r, [gear], [38, 27, 19], far=(48, 126), g=900, tumble=(2, 5), spin=(6, 12), back=0, bounce=.42); pl = bits(r, r.sample(iron, 8), [24, 21, 18, 16, 14, 12], g=980, bounce=.4)
    c = crumbs(r, 12, [(255, 214, 140), (255, 176, 84), (150, 140, 128)], far=(40, 146), lift=(-90, 0), r=(.6, 1.3))
    return lambda d, t: (show(d, pl, t), show(d, gears, t, flat_min=.5), c(d, t))


def ring(rng, n, col):
    """터진 사슬 갑옷: 맞물린 고리 몇 개"""
    im, d, k = canvas(12 + n * 7, 24, 5)
    for i in range(n):
        x, y = 9 + i * 7, 12 + (1.8 if i % 2 else -1.8); b = [(x - 5) * k, (y - 5) * k, (x + 5) * k, (y + 5) * k]; g = rng.uniform(0, 360); m = rng.uniform(.8, 1.15); d.arc(b, g, g + (300 if i in (0, n - 1) else 360), fill=tuple(int(c * m) for c in col) + (255,), width=int(1.9 * k))
    return trim(shade(im, 1.2, .35))


def plate():
    r = random.Random(1684_2); P = [tone(p, 1.16, .34, 1.1, (236, 204, 186)) for p in atlas(21, 12)]; r.shuffle(P); K = [ring(r, n, (150, 140, 134)) for n in (4, 3, 2, 1)]
    B = bits(r, P, [29, 25, 21, 17], far=(34, 104), g=1080, tumble=(2, 6), spin=(-5, 5), bounce=.26) + bits(r, K, [32, 25, 17, 11, 11, 10, 25, 17], far=(26, 128), g=900, tumble=(1, 4), spin=(-8, 8), bounce=.34, back=.1); c = crumbs(r, 20, [(134, 74, 44), (98, 56, 38), (164, 98, 58)], g=520, r=(.8, 2.1))
    return lambda d, t: (c(d, t), show(d, B, t))


def glass():
    r = random.Random(1684_3); P = [tone(p, 1.3, .6, 1.2, (206, 234, 250)) for p in atlas(11)]; s = tone(Image.open(A / 'r1206/props/shard.webp').convert('RGBA').crop((28, 0, 104, 150)), 1.36, .7, 1.2, (212, 236, 250))
    B = bits(r, P, [27, 24, 21, 19, 17, 15, 13, 11, 9], far=(30, 146), lift=(-78, 40), g=760, tumble=(7, 15), spin=(-10, 10), bounce=.34); L = bits(r, [trim(s)], [40, 31, 24], far=(56, 146), lift=(-74, 44), g=760, tumble=(4, 8), back=0)
    c = crumbs(r, 14, [(236, 248, 252), (190, 220, 232)], far=(30, 150), r=(.5, 1.1), life=(.3, .7))
    return lambda d, t: (show(d, L, t), show(d, B, t, flat_min=.16), c(d, t))


def ribbon(d, t, x, y, ln, w, ph, tl, col, seed, amp=9., wave=5.2, hem=0., stain=None, taper=0.):
    """물결치는 띠 하나(옷자락·붕대). 뒤집히는 자리는 좁아지고 어두워지며, 결은 띠를 따라간다"""
    im = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); e = ImageDraw.Draw(im); n = 56; r = random.Random(seed); P = []; up = [r.uniform(0, 1) for _ in range(n + 1)]; dn = [r.uniform(0, 1) for _ in range(n + 1)]
    for i in range(n + 1):
        u = i / n; a = u * wave + ph + t * 8; cx = x - ln / 2 + ln * u; cy = y + tl * ln * (u - .5) + math.sin(a) * amp * (.45 + .55 * u); f = math.cos(a); wd = w * (1 - taper * u) * (.5 + .5 * abs(f)); g = 1 + .5 * math.sin(tl); P.append((cx, cy - wd / 2 - hem * up[i], cy + wd / 2 + hem * dn[i], f))
    for i in range(n):
        a, b = P[i], P[i + 1]; v = .66 + .42 * (a[3] * .5 + .5); c = stain if stain and .42 < i / n < .56 else col
        e.polygon([(a[0] * SS, a[1] * SS), (b[0] * SS + 1, b[1] * SS), (b[0] * SS + 1, b[2] * SS), (a[0] * SS, a[2] * SS)], fill=tuple(int(min(255, k * v)) for k in c) + (255,))
    for h, m in ((.2, .84), (.4, 1.1), (.6, .86), (.8, 1.08)):   # 띠를 따라가는 올
        e.line([(q[0] * SS, (q[1] + (q[2] - q[1]) * h) * SS) for q in P], fill=tuple(int(min(255, k * m * .95)) for k in col) + (150,), width=2, joint='curve')
    for q, s0 in ((P[0], -1), (P[-1], 1)):                       # 뜯긴 끝의 올
        for h in (.1, .3, .52, .74, .92): y0 = q[1] + (q[2] - q[1]) * h; e.line([(q[0] * SS, y0 * SS), ((q[0] + s0 * r.uniform(2.5, 7)) * SS, (y0 + r.uniform(-2.5, 2.5)) * SS)], fill=tuple(int(k * .9) for k in col) + (255,), width=2)
    G.put(d, G.flat(shade(im, 1.4, .42)))


def gone(t, end, over=.12):
    return max(0., min(1., (end - t) / over))


def cloth():
    r = random.Random(1684_4); C = [(112, 92, 84), (84, 72, 76), (134, 110, 92), (96, 80, 74), (118, 98, 88)]; S = [(l, w, r.uniform(0, 6.28), f, u, tl, c, i) for i, (l, w, f, u, tl, c) in enumerate(zip((58, 46, 36, 27, 20), (25, 21, 17, 15, 11), (62, 30, 100, 76, 118), (-34, 16, -6, 30, -52), (-.5, .35, .15, -.2, .6), C))]
    def f(d, t):
        q = 1 - math.exp(-8 * t)
        for l, w, ph, far, up, tl, c, i in S:                    # 작은 것부터 차례로 스러진다
            L = np.zeros_like(d); ribbon(L, t, PX + far * q, PY + up * q + 105 * t * t, l * (.6 + .4 * q), w, ph, tl, c, 40 + i, amp=6, wave=3.4 + i * .4, hem=2.4, taper=.34); G.put(d, L * gone(t, .74 - i * .05))
    return f


def gauze():
    r = random.Random(1684_5); S = [(l, w, r.uniform(0, 6.28), f, u, tl, st) for l, w, f, u, tl, st in ((112, 10.5, 66, -26, -.34, (164, 112, 96)), (84, 10, 54, 18, .26, None), (52, 9, 104, -4, -.6, None))]; c = crumbs(r, 8, [(214, 206, 190), (178, 168, 152)], g=260, r=(.6, 1.2))
    def f(d, t):
        q = 1 - math.exp(-7 * t)
        for i, (l, w, ph, far, up, tl, st) in enumerate(S):
            L = np.zeros_like(d); ribbon(L, t, PX + far * q, PY + up * q + 120 * t * t, l * (.36 + .64 * q), w, ph, tl, (226, 216, 198), 60 + i, amp=7 + 7 * (1 - q), wave=6.4 * l / 100 + 1.4, stain=st); G.put(d, L * gone(t, .74 - i * .1))
        c(d, t)
    return f


def thread():
    r = random.Random(1684_6); S = [(coil(r, l, col, th, lp, 9, hi), r.uniform(26, 92), r.uniform(-50, 26), r.uniform(-1.1, .9), l) for l, col, th, lp, hi in [(74, (150, 34, 40, 255), 1.15, 2.2, (222, 112, 104, 255)), (62, (206, 196, 180, 255), 1.0, 1.7, (246, 240, 228, 255)), (56, (150, 34, 40, 255), 1.05, 2.7, (222, 112, 104, 255)), (48, (206, 196, 180, 255), .95, 2.1, (246, 240, 228, 255)), (40, (120, 26, 34, 255), 1.05, 1.5, (200, 90, 88, 255)), (30, (206, 196, 180, 255), .9, 1.3, (246, 240, 228, 255))]]
    im, e, k = canvas(44, 8, 6); e.polygon([(4 * k, 4 * k), (38 * k, 2.9 * k), (41 * k, 4 * k), (38 * k, 5.1 * k)], fill=(196, 198, 204, 255)); e.ellipse([36.6 * k, 3.5 * k, 39.6 * k, 4.5 * k], fill=(0, 0, 0, 0)); N = bits(r, [trim(shade(im, 1., .4))], [30, 22], far=(76, 132), lift=(-44, -6), g=640, back=0, spin=(5, 9), tumble=(0, .2))
    def f(d, t):
        q = 1 - math.exp(-7.5 * t)
        for i, (dr, far, up, a, l) in enumerate(S):
            im, _ = dr(q); im = shade(im, .9, .28); stamp(d, im, far * q, up * q + 150 * t * t, max(im.size) / 4, a + t * (1.2 if i % 2 else -1.0), 0, gone(t, .5 + .048 * (len(S) - 1 - i)))
        show(d, N, t)
    return f


def _goo(seed, tone_, tex, n, far, lift, g, alpha, gloss, rad, crown=1.):
    r = random.Random(seed); fb, bl = G.noise_tex(seed % 97 + 3), G.noise_tex(seed % 89 + 5, billow=True); T = type('T', (), {'im': tex})
    D = [(r.uniform(-5, 5), r.uniform(-9, 9), r.uniform(*far) * (1 if r.random() > .1 else -.4), r.uniform(*lift), r.uniform(*rad), r.uniform(.42, .72)) for _ in range(n)]
    def f(d, t):
        q = 1 - math.exp(-7.4 * t); B = []
        for x, y, dx, dy, rr, lf in D:
            for j in range(4):                            # 꼬리: 덩어리가 늘어나며 뒤따른다
                qq = 1 - math.exp(-7.4 * max(0, t - j * .012)); yy = y + dy * qq + .5 * g * max(0, t - j * .012) ** 2; fl = FLOOR + 8; sink = max(0, yy - fl); k = (1 - j * .2) * max(0, 1 - t / lf * .55) * (1 if sink <= 0 else max(0, 1 - sink / 36))
                if t < lf and rr * k > .9: B.append((PX + x + dx * qq, PY + min(fl, yy), rr * k * (1 + (.5 if sink > 0 else 0))))
        if t < .16: B += [(PX + 8 + 70 * q * i / 5, PY + math.sin(i * 1.9) * 9 * crown, 11 * (1 - t / .2) * (1 - i * .1)) for i in range(5)]
        G.goo(d, B, T, tone_, 3, (fb, bl), alpha * max(0., min(1., (.74 - t) / .16)), gloss, 1.3)
    return f


def slime():
    y, x = np.mgrid[0:1024, 0:1024]; n = G.noise_tex(21, 1024); t = np.stack([58 + 62 * n, 40 + 46 * n, 66 + 64 * n], -1).clip(0, 255).astype(np.uint8)
    return _goo(16847, (112, 84, 128), Image.fromarray(t), 17, (24, 122), (-64, 30), 760, .97, 2.1, (4.5, 10.5))    # 이 게임의 점액체는 검보랏빛 타르다. 젖은 빛이 세야 어두운 바닥에서도 덩어리가 읽힌다


def jelly():
    n = G.noise_tex(27, 1024); t = np.stack([74 + 48 * n, 98 + 50 * n, 58 + 38 * n], -1).clip(0, 255).astype(np.uint8)    # 맑은 풀빛 젤리: 타르보다 크고 둥글고 속이 비친다
    return _goo(16851, (100, 124, 78), Image.fromarray(t), 11, (22, 104), (-58, 26), 640, .8, 1.5, (7.5, 13.5), 1.2)


def water():
    n = G.noise_tex(31, 1024); t = np.stack([128 + 50 * n, 162 + 50 * n, 176 + 50 * n], -1).clip(0, 255).astype(np.uint8); g = _goo(16848, (178, 212, 224), Image.fromarray(t), 26, (28, 150), (-96, 24), 980, .74, 1.9, (2.8, 7.2), .6)
    r = random.Random(16849); c = crumbs(r, 26, [(214, 232, 238), (160, 192, 204)], far=(30, 158), lift=(-104, 10), g=900, r=(.6, 1.5), life=(.3, .6)); return lambda d, t: (g(d, t), c(d, t))


def paper():
    r = random.Random(1684_9); P = [tone(p, 1.1, .85, 1.06) for p in islands(Image.open(A / 'r299/papers.webp').convert('RGBA'), 220)]; P.sort(key=lambda p: -p.width * p.height); big = []
    for p in P[:7]:                                       # 글이 적힌 종이: 줄이 보이게
        ink = p.copy(); e = ImageDraw.Draw(ink); a = p.getchannel('A'); q = None
        for y in range(7, p.height - 4, 8):               # 낱말만큼 끊긴 글줄. 옅어야 나뭇결로 보이지 않는다
            x = 5
            while x < p.width * r.uniform(.62, .95): n = r.randint(5, 12); e.line([(x, y - x * .06), (x + n, y - (x + n) * .06)], fill=(84, 68, 60, 255), width=1); x += n + 4
        q = Image.blend(p, ink, .5); q.putalpha(a); big.append(q)
    B = bits(r, big + P[7:], [42, 36, 32, 28, 23, 18, 14, 11], far=(28, 126), lift=(-66, 10), g=190, drag=8.8, tumble=(6, 12), spin=(-3, 3), flutter=8, bounce=0., life=(.6, .75))
    return lambda d, t: show(d, B, t, flat_min=.2)


def feather():
    r = random.Random(1684_10); im = Image.open(A / 'r118/drive/mask-feather.png').convert('RGBA'); a = np.asarray(im, np.float32); red = np.clip((a[..., 0] - a[..., 1]) / 255., 0, 1); lum = np.clip(a[..., 1] / 235., 0, 1)
    def dye(lo, hi): c = np.array(lo, np.float32) + (np.array(hi, np.float32) - lo) * (lum ** .8 * (1 - red * .55))[..., None]; o = a.copy(); o[..., :3] = np.clip(c, 0, 255); o = trim(Image.fromarray(o.astype(np.uint8), 'RGBA')); return o.resize((o.width, int(o.height * 1.42)), Image.LANCZOS)
    pale, dark = dye((74, 66, 78), (238, 230, 218)), dye((26, 22, 32), (120, 108, 124))
    B = bits(r, [pale, dark, pale, pale, dark], [50, 43, 36, 31, 27, 23, 19], far=(22, 134), lift=(-78, 22), g=150, drag=8.4, tumble=(2.4, 5), spin=(-2.4, 2.4), flutter=9, bounce=0., life=(.52, .76)); c = crumbs(r, 12, [(232, 224, 214), (150, 140, 150)], g=120, r=(.7, 1.6), life=(.4, .72))
    return lambda d, t: (c(d, t), show(d, B, t, flat_min=.68))


def fur():
    r = random.Random(1684_11); P = [tuft(r, l, w, b, tp) for l, w, b, tp in [(36, 11, (74, 66, 62), (204, 194, 182)), (31, 10, (58, 52, 50), (156, 146, 138)), (28, 10, (84, 74, 66), (218, 206, 190)), (24, 9, (54, 48, 47), (142, 132, 126))]]
    B = bits(r, P, [42, 37, 33, 29, 26, 22, 19], far=(26, 112), lift=(-56, 20), g=300, drag=8.2, tumble=(.6, 2), spin=(-4, 4), flutter=5, bounce=0., life=(.54, .75)); c = crumbs(r, 16, [(150, 130, 110), (96, 82, 70)], g=200, r=(.5, 1.), life=(.4, .72))
    return lambda d, t: (c(d, t), show(d, B, t, flat_min=.55))


def ember():
    r = random.Random(1684_12); P = atlas(3, 5, 16); r.shuffle(P); hot = bits(r, P, [24, 20, 18, 15, 13, 11, 9], far=(28, 112), g=820, bounce=.32)
    S = [(r.uniform(-4, 70), r.uniform(-14, 26), r.uniform(10, 66), r.uniform(50, 120), r.uniform(.9, 2.3), r.uniform(.4, .74), r.uniform(0, 6.28)) for _ in range(20)]
    ash = crumbs(r, 14, [(58, 50, 50), (92, 82, 80)], g=300, r=(.8, 1.7), life=(.4, .7))
    def f(d, t):
        ash(d, t)
        for b in hot:                                     # 식으며 꺼진다
            x, y, a, c, fd = b.at(t); stamp(d, tone(b.im, 1.25 - 1.15 * min(1, t / .7), 1.1 - .7 * min(1, t / .7)), x, y, b.size, a, c, fd)
        q = 1 - math.exp(-6 * t); pts = []
        for x, y, dx, up, rr, lf, ph in S:                # 불티는 위로 오른다
            k = t / lf; col = (255, int(226 - 150 * k), int(140 - 120 * k))
            for j in range(15, -1, -1): tt = max(0, t - j * .0034); qq = 1 - math.exp(-6 * tt); h = 1 - j / 16; pts.append((PX + x * qq + dx * qq + math.sin(tt * 11 + ph) * 4, PY + y - up * qq * 1.0, rr * (.35 + .65 * h) * (1 - .4 * k), (int(255 * (.42 + .58 * h)), int(col[1] * (.16 + .84 * h) * h), int(col[2] * h ** 3)), h ** 1.6 * .9 * max(0., min(1., (lf - t) / .14))))
        G.specks(d, pts, 2)
    return f


def bark():
    r = random.Random(1684_13); P = [tone(p, 1.0, .9, 1.08) for p in atlas(0)]; Q = [tone(p, .9, .8, 1.1) for p in atlas(4)]; V = [leaf(r, l, w, b) for l, w, b in [(24, 11, (84, 92, 46)), (20, 9, (110, 84, 42)), (16, 8, (66, 78, 42))]]
    B = bits(r, P, [30, 26, 22, 18, 14], g=860, bounce=.3) + bits(r, Q, [28, 24, 19, 15], far=(44, 134), g=820, spin=(-10, 10), bounce=.3); L = bits(r, V, [25, 22, 19, 17, 14], far=(30, 110), lift=(-64, -10), g=170, drag=8.4, tumble=(4, 8), spin=(-3, 3), flutter=7, bounce=0., life=(.6, .75))
    c = crumbs(r, 12, [(74, 58, 40), (112, 90, 60)], r=(.7, 1.5)); return lambda d, t: (c(d, t), show(d, B, t), show(d, L, t, flat_min=.3))


def stone():
    r = random.Random(1684_14); P = [tone(p, 1.04, .7, 1.05) for p in atlas(55, 6)]; r.shuffle(P); B = bits(r, P, [28, 24, 21, 18, 16, 13, 11, 10], far=(24, 126), lift=(-60, 24), g=1150, tumble=(1, 3), spin=(-6, 6), bounce=.22)
    c = crumbs(r, 30, [(132, 126, 122), (92, 88, 88), (168, 160, 152)], g=560, r=(.8, 2.2)); return lambda d, t: (c(d, t), show(d, B, t, flat_min=.72))


def bone():
    r = random.Random(1684_15); P = [tone(p, .98, .6, 1.08, (250, 240, 222)) for p in atlas(8)]; S = []
    for l, w in ((34, 9), (27, 8), (22, 7)):              # 부러진 발톱·이: 뿌리는 거칠고 끝은 휘어 뾰족하다
        im, e, k = canvas(l + 10, w * 3 + 8); y = (w * 3 + 8) * .62; up = bez([(4, y - w / 2), (l * .5, y - w * .9), (l + 4, y - w * 1.15)]); dn = bez([(l + 4, y - w * 1.15), (l * .55, y - w * .02), (4, y + w / 2)]); root = [(4 + r.uniform(-1.6, 1.6), y + w * (.5 - i / 4)) for i in range(1, 4)]
        e.polygon([(a * k, b * k) for a, b in up + dn + root], fill=(214, 198, 168, 255)); m = im.getchannel('A'); g = np.asarray(im, np.float32); u = np.linspace(0, 1, g.shape[1])[None, :, None]; g[..., :3] = g[..., :3] * (.62 + .5 * u); im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8), 'RGBA'); im.putalpha(m); S.append(trim(shade(im, 1.6)))
    B = bits(r, P, [24, 20, 17, 14, 11], g=880, bounce=.36) + bits(r, S, [33, 27, 23, 18], far=(48, 130), g=840, tumble=(1, 2), spin=(-9, 9), back=.1, bounce=.36); c = crumbs(r, 12, [(214, 200, 172), (160, 146, 122)], r=(.6, 1.4))
    return lambda d, t: (c(d, t), show(d, B, t, flat_min=.5))


def wire():
    r = random.Random(1684_16); S = [(coil(r, l, (34, 32, 38, 255), 2.1, lp, 7, (112, 108, 120, 255)), r.uniform(24, 84), r.uniform(-46, 24), r.uniform(-1.2, .8), l) for l, lp in ((78, 1.1), (62, .9), (50, 1.4), (38, .8))]; Z = Image.open(A / 'r99/fx/contact-shock.webp').convert('RGBA'); Z = [Z.crop((i * 256, 0, i * 256 + 256, 256)) for i in (2, 3, 4, 5)]; Z = [trim(z) for z in Z]
    T = []
    for l in (17, 14, 12):                                # 짧게 끊긴 토막: 양 끝에 구리
        im, e, k = canvas(l + 10, 14, 5); tube(e, bez([(6, 8), ((l + 10) / 2, 5), (l + 4, 8)], 16), 1.6, 1.6, (206, 124, 70, 255), None, k); tube(e, bez([(8.5, 7.6), ((l + 10) / 2, 5.4), (l + 1.5, 7.6)], 16), 2.7, 2.7, (34, 32, 38, 255), (120, 116, 128, 255), k); T.append(trim(shade(im, 1.1, .3)))
    K = bits(r, T, [17, 14, 12, 11], far=(52, 138), lift=(-60, 30), g=820, back=0, spin=(-10, 10), tumble=(0, 1), bounce=.34); c = crumbs(r, 14, [(196, 232, 255), (120, 190, 255)], far=(30, 150), lift=(-80, 20), r=(.5, 1.2), life=(.18, .5))
    def f(d, t):
        q = 1 - math.exp(-7 * t); n = int(t * FPS + .01)
        for i, (dr, far, up, a, l) in enumerate(S):
            im, p = dr(q); e = ImageDraw.Draw(im)
            for j in range(5):                            # 끊어진 끝: 구리 가닥
                x, y = p[-1]; x0, y0 = p[-4]; b = math.atan2(y - y0, x - x0) + (j - 2) * .3; e.line([(x * 4, y * 4), ((x + math.cos(b) * 6) * 4, (y + math.sin(b) * 6) * 4)], fill=(206, 124, 70, 255), width=3)
            im = shade(im, 1.1, .3); ang = a + t * (1.0 if i % 2 else -.8); fd = gone(t, .74 - i * .07); cx, cy = far * q, up * q + 210 * t * t; stamp(d, im, cx, cy, max(im.size) / 4, ang, 0, fd)
            if (n + i) % 3 != 2 and t < .5 - i * .06:     # 끝에서 튀는 불꽃
                ex, ey = p[-1][0] - im.width / 8, p[-1][1] - im.height / 8; z = Z[(n + i) % 4]; stamp(d, z, cx + ex * math.cos(ang) - ey * math.sin(ang), cy + ex * math.sin(ang) + ey * math.cos(ang), 30 - i * 3, i * 1.7 + n, 0, .95)
        show(d, K, t, flat_min=.8); c(d, t)
    return f


ALL = dict(metal=metal, plate=plate, glass=glass, cloth=cloth, gauze=gauze, thread=thread, slime=slime, jelly=jelly, water=water, paper=paper, feather=feather, fur=fur, ember=ember, bark=bark, stone=stone, bone=bone, wire=wire)
EDGE = np.minimum(np.minimum(G.XX, W - 1 - G.XX), np.minimum(G.YY, H - 1 - G.YY)); EDGE = np.clip((EDGE - 2) / 9., 0, 1)[..., None]   # 칸 끝에 닿는 것은 잘리지 않고 스러진다


def build(name):
    fn = ALL[name](); sheet = Image.new('RGBA', (W * COLS, H * 2))
    for i in range(FR):
        d = np.zeros((H, W, 4), np.float32); fn(d, (i + .55) / FPS); d *= EDGE; a = d[..., 3:]; rgb = np.where(a > 1e-3, d[..., :3] / np.maximum(a, 1e-3), 0); a = np.where(a < .02, 0, a)
        sheet.paste(Image.fromarray(np.clip(np.concatenate([rgb, a], -1) * 255 + .5, 0, 255).astype(np.uint8), 'RGBA'), (i % COLS * W, i // COLS * H))
    return sheet


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('names', nargs='*'); ap.add_argument('--sheet'); o = ap.parse_args(); OUT.mkdir(parents=True, exist_ok=True); done = []
    for n in o.names or ALL:
        s = build(n); s.save(OUT / f'left-{n}.webp', quality=88, alpha_quality=95, method=6); done.append((n, s)); print(n, (OUT / f'left-{n}.webp').stat().st_size)
    if o.sheet:
        pick = [0, 1, 2, 4, 6, 8, 10]; v = Image.new('RGB', (len(pick) * 170 * 2, ((len(done) + 1) // 2) * 150), (74, 68, 70))
        for i, (n, s) in enumerate(done):
            for j, f in enumerate(pick):
                c = s.crop((f % COLS * W, f // COLS * H, f % COLS * W + W, f // COLS * H + H)).resize((170, 149), Image.LANCZOS); v.paste(c, ((i % 2) * len(pick) * 170 + j * 170, i // 2 * 150), c)
        v.save(o.sheet, quality=92)
