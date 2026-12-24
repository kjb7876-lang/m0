#!/usr/bin/env python3
"""R1674 길의 장치 그림 — 41곳 모두 '쓴 뒤' 그림을 할 일의 결과에 맞춘다(7분야 심사 12-23 지적).

닫기 = 뚜껑이 덮인 관, 베기·끊기 = 잘려 벌어진 것, 부수기·깨기 = 금을 따라 어긋난 조각, 끄기 = 빛이 식은 것, 켜기·울리기 = 불이 들어온 것.
원본 조형물을 잘라 옮기고 돌리고 빛만 식혀 만든다(원본은 그대로 둔다). 잘린 면과 빈속만 그 그림의 색으로 메운다.
사용: python3 scripts/r1674-after-art.py [이름 …] [--out 폴더]   (numpy·PIL, 만들 때만 쓴다)
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC, SITE = ROOT / 'r96/runtime-text/assets', ROOT / 'r96/hospital-three-pc/site/assets'
FIRE, COLD, RED = (-.03, .15), (.42, .86), (-.07, .07)
MAKE = {}


# ── 바탕 도구 ──
def load(art):
    p = next(p for p in (SRC / f'{art}.webp', SITE / f'{art}.webp') if p.exists())
    im = Image.open(p).convert('RGBA')
    im.load()
    return im


def make(name):
    return lambda f: MAKE.setdefault(name, f)


def poly(size, pts, soft=.7):
    """가장자리가 부드러운 다각형 가림판."""
    m = Image.new('L', (size[0] * 4, size[1] * 4), 0)
    ImageDraw.Draw(m).polygon([(x * 4 + 2, y * 4 + 2) for x, y in pts], fill=255)
    m = m.resize(size, Image.LANCZOS)
    return m.filter(ImageFilter.GaussianBlur(soft)) if soft else m


def both(a, b):
    return ImageChops.multiply(a, b)


def cut(im, mask):
    """가림판 안쪽만 남긴 조각."""
    out = im.copy()
    out.putalpha(both(im.getchannel('A'), mask))
    return out


def without(im, mask):
    return cut(im, ImageChops.invert(mask))


def over(base, *tops):
    base = base.copy()
    for t in tops:
        base.alpha_composite(t)
    return base


def arr(im):
    return np.asarray(im, np.float32) / 255


def pic(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')


def move(im, dx=0, dy=0, turn=0, about=None, scale=1, size=None):
    """조각을 옮기고 돌린다(투명한 곳의 색이 번지지 않게 알파를 곱해서)."""
    size = size or im.size
    a = arr(im)
    a[..., :3] *= a[..., 3:]
    cx, cy = about or (im.width / 2, im.height / 2)
    t = np.deg2rad(turn)
    c, s = np.cos(t) / scale, np.sin(t) / scale
    m = (c, s, cx - c * (cx + dx) - s * (cy + dy), -s, c, cy + s * (cx + dx) - c * (cy + dy))
    ch = [np.asarray(Image.fromarray(a[..., i]).transform(size, Image.AFFINE, m, Image.BICUBIC)) for i in range(4)]
    a = np.clip(np.stack(ch, -1), 0, 1)
    a[..., :3] = np.where(a[..., 3:] > 1e-3, a[..., :3] / np.maximum(a[..., 3:], 1e-3), 0)
    return pic(a)


def warp(im, src, dst, size=None):
    """src 네 점이 dst 네 점에 오게 편다(원근)."""
    rows = []
    for (x, y), (u, v) in zip(dst, src):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]]
    r = np.array(rows, float)
    k = np.linalg.solve(r[:, :8], r[:, 8])
    a = arr(im)
    a[..., :3] *= a[..., 3:]
    ch = [np.asarray(Image.fromarray(a[..., i]).transform(size or im.size, Image.PERSPECTIVE, tuple(k), Image.BICUBIC)) for i in range(4)]
    a = np.clip(np.stack(ch, -1), 0, 1)
    a[..., :3] = np.where(a[..., 3:] > 1e-3, a[..., :3] / np.maximum(a[..., 3:], 1e-3), 0)
    return pic(a)


def tone(im, gain=1., sat=1., tint=(1, 1, 1), gamma=1.):
    a = arr(im)
    g = a[..., :3].max(-1, keepdims=True)
    a[..., :3] = (g + (a[..., :3] - g) * sat) ** gamma * gain * np.array(tint, np.float32)
    return pic(a)


def pad(im, side):
    """가로만 양옆으로 똑같이 넓힌다(키와 가운데가 그대로라 게임에서 튀지 않는다)."""
    out = Image.new('RGBA', (im.width + side * 2, im.height), (0, 0, 0, 0))
    out.paste(im, (side, 0))
    return out


def hsv(rgb):
    v, n = rgb.max(-1), rgb.min(-1)
    d = np.maximum(v - n, 1e-6)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(v == r, ((g - b) / d) % 6, np.where(v == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    return h, (v - n) / np.maximum(v, 1e-6), v


def ramp(v, lo, hi):
    return np.clip((v - lo) / (hi - lo), 0, 1)


def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def glow(im, hues, sat=.45, val=.4, only=None):
    """빛나는 곳의 세기(0~1): 정한 색상의 선명하고 밝은 픽셀과, 그 한가운데의 거의 흰 픽셀."""
    a = arr(im)
    h, s, v = hsv(a[..., :3])
    h = np.where(h > 1 + hues[0], h - 1, h)
    k = ((h >= hues[0]) & (h <= hues[1])) * ramp(s, sat - .15, sat + .1) * ramp(v, val - .12, val + .1)
    near = blur(np.maximum(k, 0), 4)
    k = np.maximum(k, (v > .72) * (s < sat) * ramp(near, .12, .4))
    if only is not None:
        k = k * (np.asarray(only, np.float32) / 255)
    return k


def quench(im, hues, sat=.45, val=.4, dim=.34, spill=.75, tint=(1.0, .99, 1.02), only=None):
    """빛을 식힌다: 경계는 부드럽게, 원래 명암과 결은 남기고 선명도와 밝기만 낮춘다. 둘레에 번진 빛도 함께 줄인다."""
    k = glow(im, hues, sat, val, only)
    wide = np.asarray(Image.fromarray((k * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)), np.float32) / 255
    k = np.maximum(k, blur(wide, 1.1) * .95)
    a = arr(im)
    rgb = a[..., :3]
    h, s, v = hsv(rgb)
    h = np.where(h > 1 + hues[0], h - 1, h)
    lum = rgb @ np.array([.35, .45, .2], np.float32)
    detail = lum - blur(lum, 5)
    cold = np.clip(dim * (.30 + .75 * lum) + detail * .55, .02, 1)[..., None] * np.array(tint, np.float32)
    halo = blur(k, 9) * spill * ((h >= hues[0] - .03) & (h <= hues[1] + .03)) * ramp(s, .1, .4)
    grey = lum[..., None] * np.array(tint, np.float32) * .82
    out = rgb + (grey - rgb) * halo[..., None]
    a[..., :3] = out + (cold - out) * np.clip(k, 0, 1)[..., None]
    return pic(a)


def rough(p, q, seed, jag=5, step=9):
    """두 점을 잇는 들쭉날쭉한 금."""
    rng = np.random.default_rng(seed)
    p, q = np.array(p, float), np.array(q, float)
    n = max(2, int(np.hypot(*(q - p)) / step))
    side = np.array([-(q - p)[1], (q - p)[0]]) / max(1e-6, np.hypot(*(q - p)))
    off = rng.normal(0, jag, n + 1)
    off[1:-1] = (off[1:-1] + .4 * off[:-2]) / 1.2
    off[0] = off[-1] = 0
    return [tuple(p + (q - p) * i / n + side * off[i]) for i in range(n + 1)]


def path(points, seed, jag=4, step=8):
    out = []
    for i in range(len(points) - 1):
        out += rough(points[i], points[i + 1], seed + i, jag, step)[: None if i == len(points) - 2 else -1]
    return out


def shell(im, line, far, gain=.2, wide=16, tint=(1, .97, .95)):
    """벌어진 틈 속: 같은 그림을 어둡게 깐 것. 금 둘레 wide 픽셀 안에만."""
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).line([(x, y) for x, y in line] + [(line[-1][0] + far[0], line[-1][1] + far[1])], fill=255, width=wide * 2, joint='curve')
    return cut(tone(im, gain, .7, tint), m.filter(ImageFilter.GaussianBlur(1)))


def face(size, line, depth, color, seed, grain=.16):
    """잘린 면: 금을 따라 depth 만큼 이어진 띠. 결을 조금 준다."""
    dx, dy = depth
    m = poly(size, list(line) + [(x + dx, y + dy) for x, y in reversed(line)], .5)
    rng = np.random.default_rng(seed)
    n = blur(rng.random((size[1], size[0])).astype(np.float32), .8)
    n = (n - n.mean()) / max(1e-6, n.std())
    a = np.zeros((size[1], size[0], 4), np.float32)
    a[..., :3] = np.array(color, np.float32) * np.clip(1 + n * grain, .5, 1.5)[..., None]
    a[..., 3] = np.asarray(m, np.float32) / 255
    return pic(a)


def rim(im, mask_edge, gain=1.5, r=1.2):
    """잘린 가장자리에 얇은 밝은 결."""
    e = np.asarray(mask_edge.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
    a = arr(im)
    a[..., :3] *= 1 + (gain - 1) * e[..., None]
    return pic(a)


def lines(size, pts, width=2):
    m = Image.new('L', (size[0] * 4, size[1] * 4), 0)
    ImageDraw.Draw(m).line([(x * 4 + 2, y * 4 + 2) for x, y in pts], fill=255, width=int(width * 4), joint='curve')
    return m.resize(size, Image.LANCZOS)


def tidy(im, least=40):
    """본 그림에서 떨어진 작은 조각과 옅은 찌꺼기를 지운다."""
    a = np.asarray(im.getchannel('A'))
    h, w = a.shape
    on = a > 40
    seen = np.zeros_like(on)
    keep = np.zeros_like(on)
    for sy, sx in zip(*np.nonzero(on)):
        if seen[sy, sx]:
            continue
        seen[sy, sx] = True
        stack, cells = [(sy, sx)], []
        while stack:
            y, x = stack.pop()
            cells.append((y, x))
            for ny in (y - 1, y, y + 1):
                for nx in (x - 1, x, x + 1):
                    if 0 <= ny < h and 0 <= nx < w and on[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
        if len(cells) >= least:
            ys, xs = zip(*cells)
            keep[list(ys), list(xs)] = True
    m = np.asarray(Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) * ~(on & ~keep)
    return cut(im, Image.fromarray(m.astype(np.uint8)))


def stroke_out(im, mask, near, seed=1):
    """가림판 안을 옆 결(near 만큼 옮긴 같은 그림)로 메운다."""
    return over(without(im, mask), cut(move(im, *near), both(mask, move(im, *near).getchannel('A'))))


# ── 끄기 ──
@make('pillar-out')
def _(only=None):  # 불씨 끄기: 갈라진 틈의 용암이 식는다
    return quench(load('world-r80/r80-018'), FIRE, .55, .34, .20, .9)


@make('console-out')
def _():  # 제어반 끊기
    return tidy(quench(load('r1674/wall-console'), COLD, .30, .26, .22, .9), 30)


@make('anchor-out')
def _():  # 닻 풀기: 구와 모래시계의 빛, 떠 있던 수정의 빛이 함께 사라진다
    im = load('props/v31238/memory-time-anchor')
    return tidy(quench(im, COLD, .32, .30, .42, .9, (.95, .97, 1.05)), 60)


@make('turret-asleep')
def _():  # 포탑 깨우기의 '전': 수정이 잠든 포탑. 깨우면 원래 그림(빛나는 수정)이 된다
    return quench(load('world-r80/r80-035'), COLD, .17, .32, .40, .8, (.93, .97, 1.05))


@make('obelisk-out')
def _():  # 첨탑 끄기
    return tidy(quench(load('r1674/sand-obelisk'), COLD, .34, .26, .22, .9), 30)


@make('furnace-out')
def _():  # 화로 끄기: 아궁이의 불만 꺼지고 놋쇠에 비친 불빛이 가신다
    im = load('world-r80/r80-039')
    grate = poly(im.size, [(76, 330), (182, 352), (186, 424), (78, 402)], 3)
    out = quench(im, FIRE, .7, .5, .16, 0, only=grate)
    return tone(out, .80, .62, (.98, 1, 1.05))


@make('gate-out')
def _():  # 지시 끊기: 호박 세 개가 꺼지고 시침이 떨어져 나간다
    im = load('world-r80/r80-042')
    amber = poly(im.size, [(186, 122), (246, 122), (262, 196), (338, 186), (350, 258), (236, 268), (190, 236)], 3)
    return tone(quench(im, FIRE, .55, .38, .24, 0, only=amber), .84, .66)


def preview(names, out, cell=300, bg=(92, 88, 96)):
    """눈으로 볼 때 쓰는 모음 그림."""
    ims = [Image.open(n).convert('RGBA') if not isinstance(n, Image.Image) else n for n in names]
    cols = 6
    sheet = Image.new('RGB', (cols * cell, -(-len(ims) // cols) * cell), bg)
    for i, s in enumerate(ims):
        s = s.copy()
        s.thumbnail((cell - 8, cell - 8))
        sheet.paste(s, (i % cols * cell + (cell - s.width) // 2, i // cols * cell + (cell - s.height) // 2), s)
    sheet.save(out)

# ── 베기·끊기 ──
def wood_end(size, c, rx, ry, turn, seed):
    """잘린 나무 끝: 옅은 속살과 나이테."""
    y, x = np.mgrid[0:size[1], 0:size[0]].astype(np.float32)
    t = np.deg2rad(turn)
    u = ((x - c[0]) * np.cos(t) + (y - c[1]) * np.sin(t)) / rx
    v = (-(x - c[0]) * np.sin(t) + (y - c[1]) * np.cos(t)) / ry
    n = blur(np.random.default_rng(seed).random(x.shape).astype(np.float32), 2.2)
    n = (n - n.mean()) / n.std()
    r = np.hypot(u, v) + n * .05
    ring = .5 + .5 * np.sin(r * 17 + n * .5)
    a = np.zeros((*x.shape, 4), np.float32)
    a[..., :3] = np.array([.60, .45, .28]) * (.62 + .30 * ring + n * .04 - .22 * ramp(r, .75, 1))[..., None]
    a[..., 3] = ramp(-r, -1.0, -.88)
    return pic(a)


@make('root-cut')
def _():  # 굵은 뿌리 베기: 두 토막으로 갈라져 벌어진다
    im = pad(load('r138/props/root'), 34)
    line = rough((262, 128), (330, 282), 3, 3, 10)
    left = cut(im, poly(im.size, [(0, 0)] + [(262, 0)] + line + [(330, im.height), (0, im.height)]))
    right = cut(im, poly(im.size, [(im.width, 0), (262, 0)] + line + [(330, im.height), (im.width, im.height)]))
    left, right = move(left, -30, 2, 2, (120, 300)), move(right, 28, 26, 7, (420, 180))
    return over(right, left, wood_end(im.size, (264, 209), 15, 47, -18, 5))


@make('chain-gone')
def _():  # 사슬 걷어 내기: 고리는 걷히고 끊어진 끝 하나와 재가 된 돌만 남는다
    im = quench(load('r105/props/dist03-chain'), (-.04, .13), .42, .30, .26, .9)
    stones = [poly(im.size, q) for q in (
        [(0, 104), (24, 108), (40, 124), (56, 118), (92, 138), (110, 150), (140, 160), (140, 200), (0, 200)],
        [(226, 218), (262, 222), (284, 238), (306, 262), (306, 281), (226, 281)])]
    link = cut(im, poly(im.size, [(296, 128), (340, 140), (428, 178), (448, 200), (448, 281), (300, 281), (272, 236), (270, 196), (292, 170)]))
    out = over(cut(im, stones[0]), cut(im, stones[1]), link)
    return tidy(out, 24)


def shut(im):
    """관 뚜껑: 원본 뚜껑의 널결을 관 테두리 모양으로 펴 덮는다."""
    rim = [(2, 112), (44, 68), (132, 74), (500, 240), (416, 322), (58, 154)]
    seat = [(x, y - 3) for x, y in rim]
    box = without(im, poly(im.size, [(40, 0), (512, 0), (512, 238), (500, 240), (470, 224), (132, 72), (52, 66), (30, 78)], .6))
    strip = [(110, 13), (400, 141), (418, 184), (120, 56)]  # 원본 뚜껑에서 널결이 온전한 띠
    b1, b2, f1, f2 = (28, 34), (520, 226), (-10, 124), (432, 332)
    m1, m2 = ((b1[0] + f1[0]) / 2, (b1[1] + f1[1]) / 2), ((b2[0] + f2[0]) / 2, (b2[1] + f2[1]) / 2)
    back = cut(warp(im, strip, [b1, b2, m2, m1]), poly(im.size, [b1, b2, m2, m1], .3))
    front = cut(warp(im, [strip[1], strip[0], strip[3], strip[2]], [m1, m2, f2, f1]), poly(im.size, [m1, m2, f2, f1], .3))
    lid = cut(over(Image.new('RGBA', im.size, (40, 28, 20, 255)), tone(back, 1.12, .95), tone(front, 1.22, .95)), poly(im.size, seat))
    side = cut(Image.new('RGBA', im.size, (34, 24, 17, 255)), poly(im.size, [(x, y + 9) for x, y in seat]))
    out = over(box, side, lid)
    a = arr(out)
    for p, q, g in (((2, 109), (58, 151), 1.7), ((58, 151), (416, 319), 1.7), ((416, 319), (500, 237), 1.45), (m1, m2, .38)):
        m = np.asarray(lines(im.size, rough(p, q, 11, .8, 14), 2.2), np.float32) / 255
        a[..., :3] *= (1 + (g - 1) * m)[..., None]
    out = pic(a)
    for x in (.20, .72):  # 쇠띠 두 줄
        p, q = np.array([2 + x * 414 + 30, 112 + x * 208 + 11]), np.array([44 + x * 456 + 14, 68 + x * 172 - 2])
        band = [tuple(p), tuple(p + (20, 9)), tuple(q + (20, 9)), tuple(q)]
        metal = face(im.size, [band[0], band[3]], (20, 9), (.30, .25, .22), 21, .22)
        out = over(out, cut(metal, both(poly(im.size, band), poly(im.size, seat))))
        for r in (.2, .8):
            c = p + (q - p) * r + (10, 5)
            out = over(out, cut(Image.new('RGBA', im.size, (132, 112, 96, 255)), poly(im.size, [(c[0] + 3.2 * np.cos(t), c[1] + 2.4 * np.sin(t)) for t in np.linspace(0, 6.2, 12)], .4)))
    return out


@make('coffin-shut')
def _():  # 관 닫기
    return shut(load('world-r80/r80-017'))


@make('rack-cut')
def _():  # 실 끊기: 실이 짧게 끊기고, 당기던 가지 하나가 처진다
    im = load('world-r80/r80-028')
    a = arr(im)
    y, x = np.mgrid[0:im.height, 0:im.width]
    rng = np.random.default_rng(8)
    stub = np.repeat(rng.integers(0, 20, im.width // 9 + 1), 9)[:im.width]
    left = (x < 138) & (y > 156 + stub) & (y < 415) & ~((x < 36) & (y < 192))
    right = (x > 184) & (y > 122 + stub) & (y < 415) & ~((x > 308) & (y < 142))
    a[..., 3] *= ~(left | right)
    im = pad(pic(a), 10)
    arm = poly(im.size, [(4, 118), (20, 106), (140, 86), (156, 92), (158, 116), (120, 132), (52, 166), (42, 200), (12, 200)])
    return tidy(over(move(cut(im, arm), 2, 2, -24, (156, 100)), without(im, arm)), 20)


@make('snow-cable')
def _():  # 검은 전선(쓰기 전): 눈의 두꺼운 흰 테를 걷고 그늘을 넣어 전선이 먼저 보이게 한다
    im = load('r257/props/cable')
    a = arr(im)
    h, s, v = hsv(a[..., :3])
    snow = ramp(v, .38, .62) * (1 - ramp(s, .45, .6))
    solid = Image.fromarray(((a[..., 3] > .5) * 255).astype(np.uint8))
    deep = blur(np.asarray(solid.filter(ImageFilter.MinFilter(15)), np.float32) / 255, 7)
    low = np.linspace(1.0, .72, im.height)[:, None]
    a[..., :3] *= (1 - snow * (1 - (.40 + .34 * deep) * low))[..., None]
    a[..., 3] *= np.asarray(solid.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)), np.float32) / 255
    return tidy(pic(a), 60)


def cable_end(size, c, rx, ry, turn, way=0):
    """잘린 전선 끝: 검은 고무 속의 구리 가닥. way 가 있으면 그쪽(도)으로 가닥이 삐져나온다."""
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    t = np.deg2rad(turn)

    def at(k, q):
        return (c[0] + k * (rx * np.cos(q) * np.cos(t) - ry * np.sin(q) * np.sin(t)), c[1] + k * (rx * np.cos(q) * np.sin(t) + ry * np.sin(q) * np.cos(t)))

    def oval(k, col):
        return cut(Image.new('RGBA', size, col), poly(size, [at(k, q) for q in np.linspace(0, 6.283, 40)], .5))
    out = over(out, oval(1, (26, 26, 30, 255)), oval(.84, (58, 58, 66, 255)), oval(.74, (12, 11, 13, 255)))
    rng = np.random.default_rng(int(c[0] * 7 + c[1]))
    for i in range(11):
        r, q, g = .56 * rng.random() ** .5, rng.uniform(0, 6.283), rng.uniform(.55, 1.1)
        p = at(r, q)
        z = np.deg2rad(way + rng.uniform(-34, 34))
        n = rng.uniform(.35, .75) * max(rx, ry)
        mid, end = (p[0] + n * .5 * np.cos(z), p[1] + n * .5 * np.sin(z)), (p[0] + n * np.cos(z) + rng.uniform(-3, 3), p[1] + n * np.sin(z) + rng.uniform(0, 5))
        out = over(out, cut(Image.new('RGBA', size, tuple(int(k * g) for k in (172, 108, 66)) + (255,)), lines(size, [p, mid, end], 2.1)))
    return out


@make('cable-cut')
def _():  # 전선 끊기: 앞의 굵은 전선과 뒤의 전선이 끊겨 구리 심이 드러난다
    im = MAKE['snow-cable']()
    back = poly(im.size, [(246, -4), (318, -4), (312, 60), (262, 64)], .5)
    out = without(im, back)
    out = over(out, cable_end(im.size, (252, 32), 8, 25, 14, 10), cable_end(im.size, (316, 27), 8, 22, -8, 170))
    gap = poly(im.size, [(292, 118), (346, 98), (362, 194), (306, 214)], 1.2)
    ground = tone(move(im, 118, 22), .80, 1)
    out = over(out, cut(over(Image.new('RGBA', im.size, (92, 100, 122, 255)), ground), both(gap, im.getchannel('A'))))
    return over(out, cable_end(im.size, (298, 163), 12, 41, -14, 0), cable_end(im.size, (356, 146), 11, 42, -8, 176))


@make('spire-cut')
def _():  # 첨탑 끊기: 꼭대기가 꺾여 걸리고 등이 모두 꺼진다
    im = quench(load('world-r80/r80-000'), (.0, .14), .74, .62, .20, 0)
    tip = poly(im.size, [(160, -4), (212, -4), (212, 78), (160, 78)], .4)
    stump = cut(Image.new('RGBA', im.size, (20, 17, 16, 255)), poly(im.size, [(183 + 11 * np.cos(q), 78 + 4 * np.sin(q)) for q in np.linspace(0, 6.2, 20)], .5))
    return tone(tidy(over(without(im, tip), stump, move(cut(im, tip), 34, 44, 122, (185, 76))), 60), .80, .62)


@make('hoses-cut')
def _():  # 방어 장치 끄기: 앞쪽 굵은 관 세 줄이 끊긴다
    im = load('world-r80/r80-001')
    tubes = [[(38, 300), (85, 304), (92, 350), (46, 346)], [(88, 306), (136, 314), (127, 374), (82, 364)], [(134, 318), (174, 326), (161, 388), (119, 378)]]
    gap = poly(im.size, tubes[0], .6)
    for q in tubes[1:]:
        gap = ImageChops.lighter(gap, poly(im.size, q, .6))
    body = poly(im.size, [(103, 0), (512, 0), (512, 512), (103, 512)], .6)
    wall = over(Image.new('RGBA', im.size, (24, 21, 20, 255)), tone(move(im, -36, 6), .36, .6))
    out = over(without(im, gap), cut(wall, both(gap, body)))
    for c, rx, ry, t, way in (((62, 302), 20, 7, 6, 90), ((112, 310), 20, 7, 8, 95), ((154, 322), 17, 6, 10, 95), ((69, 348), 20, 7, 4, -90), ((104, 369), 20, 7, 10, -88), ((140, 383), 18, 6, 12, -85)):
        out = over(out, cable_end(im.size, c, rx, ry, t, way))
    plate = [(196, 24), (344, 82), (262, 116), (118, 54)]  # 윗판도 뜯겨 밀려난다
    m = poly(im.size, plate, .5)
    pit = cut(face(im.size, [(0, 0), (im.width, 0)], (0, 140), (.06, .055, .05), 7, .3), m)
    top = move(cut(im, m), -30, 26, -9, (230, 70))
    shade = move(tone(top, .05), 3, 8)
    return over(out, pit, cut(shade, out.getchannel('A')), tone(top, 1.25))


@make('seal-cut')
def _():  # 명령선 베기: 빛줄기가 꺼지고 기둥이 비스듬히 베여 어긋난다
    im = quench(load('r1674/seal-pillar'), COLD, .26, .30, .26, .9)
    im = pad(im, 8)
    cx, cy, rx, ry, lean = 128, 146, 59, 16, .24

    def rim_at(q, k=1):
        return cx + k * rx * np.cos(q), cy + k * ry * np.sin(q) + lean * k * rx * np.cos(q)
    front = [rim_at(q) for q in np.linspace(np.pi, 0, 30)]
    top = poly(im.size, [(0, -4), (im.width, -4), (im.width, front[-1][1])] + front[::-1] + [(0, front[0][1])], .5)
    ring = [rim_at(q) for q in np.linspace(0, 6.283, 48)]
    metal = cut(face(im.size, [(0, 90), (im.width, 90)], (0, 120), (.42, .43, .47), 4, .1), poly(im.size, ring))
    core = cut(face(im.size, [(0, 90), (im.width, 90)], (0, 120), (.10, .10, .13), 9, .25), poly(im.size, [rim_at(q, .84) for q in np.linspace(0, 6.283, 48)]))
    return over(without(im, top), metal, core, move(cut(im, top), 17, -1, 6, (128, 150)))


@make('command-out')
def _():  # 고리 끊기: 기둥에 물린 붉은 줄이 모두 끊기고 불이 꺼진다
    im = quench(load('props/v31238/seal-command-pillar'), RED, .5, .28, .20, .9)
    cuts = [[(140, 176), (190, 176), (206, 168), (216, 206), (196, 226), (150, 262)], [(66, 330), (118, 322), (126, 352), (104, 392), (66, 392)], [(172, 272), (206, 250), (216, 282), (184, 300)],
            [(314, 266), (346, 278), (340, 304), (312, 296)],]
    for q in cuts:
        im = without(im, poly(im.size, q, .6))
    return tidy(im, 24)


@make('circuit-cut')
def _():  # 회로 끊기: 매달린 호박 두 개가 끊겨 떨어지고 빛이 꺼진다
    im = load('world-r80/r80-071')
    dark = quench(im, FIRE, .66, .5, .26, .55)
    gems = [poly(im.size, [(100, 100), (152, 92), (204, 108), (204, 210), (190, 240), (182, 272), (152, 276), (120, 268), (114, 240), (98, 180)]),
            poly(im.size, [(290, 172), (342, 162), (390, 178), (390, 250), (376, 296), (376, 330), (340, 340), (304, 328), (300, 296), (288, 250)])]
    out = without(without(dark, gems[0]), gems[1])
    out = over(out, move(cut(dark, gems[0]), 26, 142, 74, (152, 190), .92), move(cut(dark, gems[1]), -10, 124, -78, (340, 250), .92))
    return out


# ── 부수기·깨기·열기 ──
def smaller(im, k, side=0):
    """바닥 가운데를 붙인 채 조금 줄여 조각이 움직일 자리를 만든다."""
    im = pad(im, side) if side else im
    return move(im, 0, 0, 0, (im.width / 2, im.height - 2), k)


def halves(im, line, lead, tail):
    """금(line)의 왼쪽·오른쪽. lead 는 금의 위 끝에서, tail 은 아래 끝에서 그림 밖으로 나가는 점."""
    w, h = im.size
    left = poly(im.size, [(-4, -4), lead] + line + [tail, (-4, h + 4)], .5)
    return cut(im, left), without(im, left)


@make('circle-broken')
def _():  # 소환진 부수기: 호가 세 토막으로 갈라지고 용암빛이 꺼진다
    im = pad(quench(load('world-r80/r80-020'), FIRE, .62, .5, .20, .7), 26)
    o = 26
    l1 = path([(o + 262, 186), (o + 240, 262), (o + 262, 330), (o + 236, 452)], 31, 5, 10)
    l2 = path([(o + 204, 78), (o + 128, 108), (o + 24, 126)], 41, 4, 10)
    a, b = halves(im, l1, (o + 262, -4), (o + 236, im.height + 4))
    up = poly(im.size, [(-4, -4), (im.width, -4), (im.width, 78)] + l2 + [(-4, 126)], .5)
    top, mid = cut(a, up), without(a, up)
    dark = over(shell(im, l1, (0, 10), .16, 17), shell(im, l2, (0, 0), .16, 13))
    return over(dark, move(top, -13, 2, -5, (o + 100, 100)), move(mid, -9, 0, 0), move(b, 17, 1, 2.5, (o + 390, 480)))


@make('reliquary-open')
def _():  # 봉인 열기: 띠가 끊긴 뚜껑이 옆으로 밀려나 속이 드러난다
    im = pad(load('world-r80/r80-072'), 46)
    o = 46
    lid = [(17, 100), (60, 72), (118, 44), (150, 36), (232, 28), (244, 6), (256, 0), (270, 6), (282, 24), (326, 20), (336, 34), (408, 44), (490, 96), (488, 134), (430, 166), (324, 200), (170, 200), (150, 206), (84, 190), (78, 160), (17, 132)]
    mask = poly(im.size, [(x + o, y) for x, y in lid], .5)
    top = cut(im, mask)
    mask = ImageChops.lighter(mask, poly(im.size, [(o + 60, -4), (o + 440, -4), (o + 480, 96), (o + 400, 62), (o + 100, 62), (o + 22, 102)], .5))
    hole = [(28, 112), (124, 62), (374, 62), (478, 112), (420, 150), (318, 182), (176, 182), (84, 150)]
    y = np.mgrid[0:im.height, 0:im.width][0].astype(np.float32)
    inside = np.zeros((im.height, im.width, 4), np.float32)
    light = np.exp(-((y - 150) / 46) ** 2)
    inside[..., :3] = np.array([.055, .048, .045]) + light[..., None] * np.array([.30, .25, .16]) * .55
    inside[..., 3] = 1
    ledge = [(18, 114), (122, 58), (376, 58), (488, 114), (488, 136), (430, 168), (324, 202), (170, 202), (84, 190), (17, 134)]
    wall = cut(face(im.size, [(0, 0), (im.width, 0)], (0, 260), (.20, .19, .20), 12, .22), poly(im.size, [(x + o, y) for x, y in ledge], .5))
    well = cut(pic(inside), poly(im.size, [(x + o, y + 12) for x, y in hole]))
    edge = [(x + o, y + 6) for x, y in hole]
    a = arr(over(without(im, mask), wall, well))
    a[..., :3] *= (1 + .9 * np.asarray(lines(im.size, edge + edge[:1], 2.4), np.float32) / 255)[..., None]
    return over(pic(a), move(tone(top, .22), -52, 74, -15, (o + 250, 110)), move(top, -58, 64, -15, (o + 250, 110)))


@make('mask-split')
def _():  # 가면 깨기: 금을 따라 두 쪽이 난다
    im = smaller(load('world-r80/r80-074'), .94, 40)

    def f(x, y):
        return 40 + 256 + (x - 256) * .94, 431 + (y - 431) * .94
    line = [f(*q) for q in ((207, 28), (240, 52), (268, 88), (300, 122), (322, 154), (366, 178), (412, 206), (440, 226), (450, 258), (468, 292), (484, 330), (500, 372), (504, 396))]
    a, b = halves(im, line, (line[0][0] - 6, -4), (line[-1][0] + 4, im.height + 4))
    thick = face(im.size, line, (8, 3), (.52, .46, .38), 3, .10)
    return over(move(over(cut(thick, im.getchannel('A')), a), -20, 0, -3, (250, 420)), move(b, 22, 14, 8, (450, 380)))


@make('seal-broken')
def _():  # 인장 깨기: 원반이 세 조각으로 갈라져 들린다
    im = smaller(load('world-r80/r80-023'), .93, 22)
    l1 = path([(170, 22), (232, 84), (272, 128), (300, 196), (352, 290)], 5, 6, 10)
    l2 = path([(272, 128), (372, 120), (546, 158)], 15, 5, 10)
    a, b = halves(im, l1, (166, -4), (352, im.height + 4))
    up = poly(im.size, [(-4, -4), (im.width + 4, -4), (im.width + 4, 158)] + l2[::-1] + [(-4, 128)], .5)
    dark = over(shell(im, l1, (0, 6), .15, 15), shell(im, l2, (0, 0), .15, 12))
    return over(dark, move(cut(b, up), 9, -6, 3, (400, 90)), move(a, -12, 1, -2.4, (140, 220)), move(without(b, up), 14, 3, 2, (420, 220)))


@make('trash-fallen')
def _():  # 더미 무너뜨리기: 꼭대기 봉투가 굴러떨어지고 더미가 주저앉는다
    im = pad(load('world-r80/r80-025'), 58)
    o = 58
    bag = poly(im.size, [(x + o, y) for x, y in ((158, 122), (164, 100), (160, 70), (190, 40), (250, 14), (276, -4), (346, -4), (352, 36), (368, 76), (358, 146), (318, 160), (292, 172), (226, 172), (196, 160), (164, 140))], .7)
    lefty = poly(im.size, [(x + o, y) for x, y in ((-4, 200), (40, 150), (60, 118), (96, 118), (150, 140), (170, 178), (160, 236), (112, 262), (60, 282), (-4, 280))], .7)
    top, rest = cut(im, bag), without(im, bag)
    left, rest = cut(rest, lefty), without(rest, lefty)
    rest = warp(rest, [(0, 0), (im.width, 0), (im.width, im.height), (0, im.height)], [(0, 58), (im.width, 58), (im.width, im.height), (0, im.height)])
    top = move(top, 146, 142, 78, (o + 262, 100), .92)
    shade = move(tone(top, .05), -8, 6)
    shade.putalpha(shade.getchannel('A').filter(ImageFilter.GaussianBlur(5)).point(lambda v: v * .55))
    rest = without(rest, poly(im.size, [(150, 110), (236, 110), (236, 176), (226, 200), (150, 200)], .5))  # 매달려 있던 부스러기
    seat = tone(move(left, 326 - (o + 80), 8, 14, (o + 80, 220), 1.02), .82)  # 빠진 자리에 드러난 속 봉투
    return tidy(over(move(left, -34, 34, -16, (o + 80, 220)), seat, rest, cut(shade, rest.getchannel('A')), top), 60)


@make('mirror-empty')
def _():  # 거울 깨기: 유리가 쏟아져 뒤판이 드러나고 조각이 발치에 흩어진다
    im = load('world-r80/r80-026')
    glass = [(79, 84), (84, 74), (100, 66), (112, 50), (136, 44), (160, 46), (178, 58), (190, 74), (203, 78), (206, 160), (212, 250), (220, 372), (160, 394), (96, 414), (90, 300), (84, 190)]
    mask = poly(im.size, glass, .6)
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)
    n = blur(np.random.default_rng(6).random(x.shape).astype(np.float32), 1.6)
    n = (n - n.mean()) / n.std()
    grain = np.sin(x * .55 + n * 1.4) * .5 + n * .5
    a = np.zeros((im.height, im.width, 4), np.float32)
    a[..., :3] = np.array([.115, .082, .062]) * (1 + .22 * grain - .35 * ramp(-x, -130, -78) + .0012 * (y - 230))[..., None]
    a[..., 3] = 1
    out = over(im, cut(pic(a), mask))
    keep = [[(96, 414), (91, 330), (112, 372), (148, 398)], [(220, 372), (212, 268), (196, 330), (176, 388)], [(80, 84), (112, 50), (104, 96), (84, 168)], [(203, 78), (178, 58), (172, 70), (190, 112), (206, 158)], [(84, 196), (108, 226), (89, 282)]]
    bright = tone(im, 1.12, .9)
    for q in keep:
        out = over(out, cut(tone(im, .12), both(mask, poly(im.size, [(u + 2, v + 3) for u, v in q], .5))), cut(bright, both(mask, poly(im.size, q, .4))))
    for q, (u, v), r, k in (([(108, 120), (156, 108), (142, 176)], (138, 474), 82, .62), ([(146, 180), (190, 196), (160, 246)], (176, 489), 196, .66), ([(104, 236), (152, 260), (124, 304)], (214, 470), 124, .60), ([(146, 288), (188, 300), (172, 346)], (236, 494), 24, .52)):
        c = np.mean(q, 0)
        piece = over(cut(Image.new('RGBA', im.size, (22, 20, 22, 255)), poly(im.size, [tuple(c + (np.array(p) - c) * 1.16 + (0, 2)) for p in q], .4)), cut(tone(im, .86, .8, (.92, 1, 1.06)), poly(im.size, q, .4)))
        out = over(out, move(piece, u - c[0], v - c[1], r, tuple(c), k))
    return out


def dent(im, spots):
    """찌그러진 자국: 왼쪽 위에서 오는 빛을 받아 위쪽 안벽은 어둡고 아래쪽 안벽은 밝다."""
    a = arr(im)
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)
    for cx, cy, rx, ry, turn, k in spots:
        t = np.deg2rad(turn)
        u = ((x - cx) * np.cos(t) + (y - cy) * np.sin(t)) / rx
        v = (-(x - cx) * np.sin(t) + (y - cy) * np.cos(t)) / ry
        r = np.hypot(u, v)
        n = blur(np.random.default_rng(int(cx)).random(x.shape).astype(np.float32), 3)
        r = r + (n - n.mean()) / n.std() * .015
        slope = ramp(-r, -1, -.62) * ramp(r, .0, .55)
        a[..., :3] *= (1 + k * slope * (.55 * u + .85 * v) - .22 * k * ramp(-r, -.8, -.2) + .30 * k * np.exp(-((r - 1.02) / .07) ** 2) * (v < 0))[..., None]
    return pic(a)


@make('counter-dent')
def _():  # 조리대 두드리기: 상판과 문짝이 움푹 꺼지고 문이 틀어져 속이 벌어진다
    im = load('r138/props/counter')
    door = [(172, 222), (311, 174), (311, 306), (172, 352)]
    door = [(x - 35, y) for x, y in door]
    mask = poly(im.size, door, .5)
    panel = cut(im, mask)
    hole = cut(over(Image.new('RGBA', im.size, (20, 21, 23, 255)), tone(im, .13)), mask)
    out = over(im, hole, move(tone(panel, .1), 3, 8, 5.5, (140, 226)), move(panel, -3, 5, 5.5, (140, 226)))
    return dent(out, [(236, 98, 62, 21, -17, .52), (352, 66, 34, 12, -17, .42), (126, 130, 26, 9, -17, .40), (214, 284, 27, 34, -8, .40), (396, 238, 26, 34, 0, .34)])


@make('tree-bare')
def _():  # 눈 털기: 가지의 눈이 떨어져 발치에 쌓인다
    im = load('world-r80/r80-030')
    a = arr(im)
    rgb = a[..., :3]
    h, s, v = hsv(rgb)
    snow = ramp(v, .30, .52) * (1 - ramp(s, .34, .52)) * ((rgb[..., 2] >= rgb[..., 0] - .02))
    snow = np.maximum(snow, blur(snow, 1.6) * .9)
    lum = rgb.mean(-1)
    fine = lum - blur(lum, 2.2)
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)
    n = blur(np.random.default_rng(3).random(x.shape).astype(np.float32), .9)
    n = (n - n.mean()) / n.std()
    needle = .5 + .5 * np.sin((x * .62 + y * 1.05) * .9 + n * 1.6)
    leaf = (.085 + .075 * needle + .030 * n + fine * .8 + .06 * ramp(blur(lum, 6), .4, .8))[..., None] * np.array([.86, 1.12, .98])
    a[..., :3] = rgb + (leaf - rgb) * (snow ** .8)[..., None]
    out = pic(a)
    heap = load('r257/props/cable')
    drift = cut(heap, poly(heap.size, [(150, 176), (250, 206), (400, 176), (440, 214), (300, 238), (140, 226)], 5))
    drift = tone(move(drift, -88, 268, 0, size=im.size), .84, 1)
    return over(out, drift)


@make('tomb-broken')
def _():  # 봉인 끊기: 관이 가운데서 갈라지고 붉은 봉인 천과 사슬이 끊긴다
    im = quench(load('world-r80/r80-033'), RED, .42, .24, .34, .5, (1.02, .97, .95))
    im = pad(im, 22)
    o = 22
    line = path([(o + 306, 64), (o + 303, 122), (o + 254, 206), (o + 258, 276)], 51, 3, 9)
    a, b = halves(im, line, (o + 306, -4), (o + 258, im.height + 4))
    return over(shell(im, line, (0, 6), .13, 19), move(a, -13, -1, -1, (o + 120, 230)), move(b, 17, 1, 1.5, (o + 410, 340)))


@make('cradle-broken')
def _():  # 이주대 부수기: 몸을 붙들던 팔 하나가 꺾여 쓰러진다
    im = load('world-r80/r80-002')
    arm = poly(im.size, [(300, 126), (340, 112), (462, 110), (474, 262), (446, 268), (400, 262), (346, 252), (344, 190), (300, 168)], .5)
    piece = cut(im, arm)
    stump = cut(Image.new('RGBA', im.size, (18, 17, 18, 255)), poly(im.size, [(352, 250), (400, 258), (446, 262), (440, 274), (396, 272), (356, 262)], .8))
    down = move(piece, -150, 122, -76, (398, 190), .96)
    shade = move(tone(down, .04), -6, 10)
    shade.putalpha(shade.getchannel('A').filter(ImageFilter.GaussianBlur(4)).point(lambda v: v * .6))
    rest = without(im, arm)
    return tidy(over(rest, stump, cut(shade, rest.getchannel('A')), down), 60)


@make('vent-torn')
def _():  # 환기구 부수기: 덮개가 뒤틀려 내려앉아 날개를 막는다
    im = load('world-r80/r80-058')
    hood = poly(im.size, [(-4, 146), (-4, 96), (40, 60), (170, 10), (300, -4), (440, -4), (516, 60), (516, 146), (466, 130), (440, 134), (268, 206), (246, 208), (226, 160), (196, 128), (120, 90), (84, 88), (40, 104), (14, 140)], .5)
    top, box = cut(im, hood), without(im, hood)
    dark = cut(Image.new('RGBA', im.size, (17, 19, 21, 255)), poly(im.size, [(84, 96), (230, 40), (438, 118), (438, 150), (262, 212), (226, 170)], .6))
    deep = tone(box, .62, .8)
    slats = poly(im.size, [(76, 90), (446, 90), (446, 214), (240, 300), (76, 222)], 6)
    box = over(box, cut(deep, slats))
    fallen = move(tone(top, .94), -8, 40, -10, (256, 110))
    shade = move(tone(fallen, .03), 4, 16)
    shade.putalpha(shade.getchannel('A').filter(ImageFilter.GaussianBlur(5)).point(lambda v: v * .6))
    out = over(dark, box, cut(shade, box.getchannel('A')), fallen)
    return dent(out, [(214, 116, 60, 26, -20, .8), (352, 116, 38, 20, 12, .6)])


@make('bed-out')
def _():  # 이음매 끊기: 침상에 물려 있던 판이 뽑혀 나와 빈자리만 남는다
    im = load('world-r80/r80-062')
    chip = [(140, 258), (184, 226), (278, 276), (232, 328)]
    mask = poly(im.size, chip, .6)
    part = cut(im, mask)
    pit = cut(face(im.size, [(0, 180), (im.width, 180)], (0, 200), (.055, .048, .044), 5, .2), mask)
    out = over(im, pit)
    a = arr(out)
    for i, g in ((0, .4), (1, 1.5), (2, 1.6), (3, .5)):
        a[..., :3] *= (1 + (g - 1) * np.asarray(lines(im.size, [chip[i], chip[(i + 1) % 4]], 2.4), np.float32) / 255)[..., None]
    fall = move(part, -132, 172, 12, (212, 278), .92)
    slab = move(tone(fall, .25), 2, 6)
    return over(pic(a), slab, fall)


@make('node-broken')
def _():  # 결절 부수기: 세 팔이 가운데에서 떨어져 나가고 심이 비어 버린다
    im = smaller(load('world-r80/r80-063'), .90, 20)

    def f(x, y):
        return 20 + 256 + (x - 256) * .9, 423 + (y - 423) * .9
    c = f(243, 172)
    hub = [(c[0] + 92 * np.cos(q), c[1] + 14 + 58 * np.sin(q) - (22 if np.sin(q) < 0 else 0) * abs(np.sin(q))) for q in np.linspace(0, 6.283, 60)]
    m = poly(im.size, hub, .5)
    core, arms = cut(im, m), without(im, m)
    far = 900
    dirs = {'up': (162, 286), 'right': (-74, 62), 'low': (62, 162)}
    out = shell(im, hub + hub[:1], (0, 0), .12, 17)
    out.putalpha(out.getchannel('A').point(lambda v: min(255, max(0, (v - 90) * 4))))  # 벌어진 틈은 비치지 않는 그늘
    shift = {'up': (-13, -13), 'right': (17, 2), 'low': (-22, 0)}
    for k, (p, q) in dirs.items():
        ang = np.linspace(np.deg2rad(p), np.deg2rad(q), 12)
        wedge = [c] + [(c[0] + far * np.cos(t), c[1] + far * np.sin(t)) for t in ang]
        out = over(out, move(cut(arms, poly(im.size, wedge, .5)), *shift[k]))
    pit = [(c[0] - 2 + 40 * np.cos(q), c[1] - 14 + 20 * np.sin(q)) for q in np.linspace(0, 6.283, 40)]
    crown = tone(core, .62, .7)
    return over(out, crown, cut(Image.new('RGBA', im.size, (12, 11, 13, 255)), poly(im.size, pit, 1.2)))


@make('slab-broken')
def _():  # 석판 깨기: 세로로 쪼개진 석판이 양쪽으로 벌어진다
    im = pad(load('world-r80/r80-069'), 34)
    o = 34
    line = path([(o + 232, 30), (o + 258, 120), (o + 226, 210), (o + 252, 300), (o + 236, 420)], 61, 6, 11)
    a, b = halves(im, line, (o + 230, -4), (o + 236, im.height + 4))
    edge = face(im.size, line, (13, 5), (.27, .27, .29), 7, .25)
    a = over(cut(edge, im.getchannel('A')), a)
    return over(move(a, -20, 0, -3.4, (o + 60, 370)), move(b, 22, 0, 3.0, (o + 360, 500)))


@make('command-broken')
def _():  # 기둥 부수기: 불이 꺼진 기둥의 머리가 꺾여 떨어진다
    im = pad(quench(load('props/v31238/seal-command-pillar'), RED, .5, .28, .20, .9), 10)
    o = 10
    line = path([(o + 218, 196), (o + 262, 180), (o + 316, 200)], 71, 5, 8)
    top = poly(im.size, [(o + 150, -4), (o + 350, -4), (o + 350, 190)] + line[::-1] + [(o + 150, 262), (o + 134, 200)], .5)
    ring = [(o + 266 + 44 * np.cos(q), 194 + 10 * np.sin(q)) for q in np.linspace(0, 6.283, 40)]
    core = face(im.size, ring[:21], (0, 0), (.13, .11, .11), 5)
    hole = cut(face(im.size, [(0, 150), (im.width, 150)], (0, 90), (.15, .13, .13), 5, .3), poly(im.size, ring, .8))
    rest = without(im, top)
    fall = move(cut(im, top), 92, 206, 108, (o + 262, 110), .9)
    shade = move(tone(fall, .04), -4, 9)
    shade.putalpha(shade.getchannel('A').filter(ImageFilter.GaussianBlur(4)).point(lambda v: v * .6))
    return tidy(over(rest, core, hole, cut(shade, rest.getchannel('A')), fall), 24)


# ── 물밑·뼈·불·켜기 ──
def ripple(size, spots, depth=1.):
    """손이 잠긴 물결: 어두운 물 위에 옅은 고리 둘."""
    y, x = np.mgrid[0:size[1], 0:size[0]].astype(np.float32)
    a = np.zeros((size[1], size[0], 4), np.float32)
    a[..., :3] = (.10, .16, .14)
    for cx, cy, rx, ry in spots:
        q = np.hypot((x - cx) / rx, (y - cy) / ry)
        w = q + .03 * np.sin(np.arctan2(y - cy, x - cx) * 5 + cx)
        body = ramp(-w, -1, -.55) * .62 * depth
        ring = (np.exp(-((w - .93) / .035) ** 2) + .7 * np.exp(-((w - .62) / .04) ** 2)) * (.35 + .65 * (y > cy))
        a[..., :3] += (np.array([.46, .58, .53]) - a[..., :3]) * np.clip(ring, 0, 1)[..., None] * .7
        a[..., 3] = np.maximum(a[..., 3], np.clip(body + ring * .55, 0, .9))
    return pic(a)


def sunk(im, mask, down, water, cx, wide):
    """손 하나를 down 만큼 물속으로 내리고 수면(water) 아래는 부드럽게 지운다."""
    one = move(cut(im, mask), 0, down)
    a = arr(one)
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)
    level = water + 10 * np.sqrt(np.clip(1 - ((x - cx) / wide) ** 2, 0, 1)) + 2.2 * np.sin(x * .16)
    a[..., 3] *= ramp(level - y, -2, 7)
    return pic(a)


HANDS = {'mid': [(150, -4), (390, -4), (390, 260), (322, 270), (322, 441), (196, 441), (196, 300), (186, 280), (150, 262)],
         'left': [(-4, 176), (120, 176), (186, 262), (224, 330), (232, 441), (-4, 441)], 'right': [(322, 200), (512, 200), (512, 441), (296, 441), (322, 330)]}


def hands(downs, waters):
    im = load('r105/props/dist02-hands')
    m = {k: poly(im.size, v, .6) for k, v in HANDS.items()}
    m['left'] = both(m['left'], ImageChops.invert(poly(im.size, [(196, 250), (324, 250), (324, 441), (226, 441), (222, 332), (196, 300)], .6)))
    at = {'mid': (264, 96), 'left': (112, 112), 'right': (398, 112)}
    order = ['mid', 'left', 'right']
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for k in order:
        cx, wide = at[k]
        out = over(out, ripple(im.size, [(cx, waters[k] + 6, wide, 17)]), sunk(im, m[k], downs[k], waters[k], cx, wide * .8))
    return out


@make('water-hands')
def _():  # 물밑 손(쓰기 전): 자로 자른 듯하던 손목 아래를 물결에 잠근다
    return hands({'mid': 0, 'left': 0, 'right': 0}, {'mid': 356, 'left': 414, 'right': 414})


@make('hands-sunk')
def _():  # 손 떼어 내기: 손들이 물밑으로 가라앉아 손끝만 남는다
    return hands({'mid': 296, 'left': 196, 'right': 172}, {'mid': 356, 'left': 414, 'right': 414})


@make('bones-fallen')
def _():  # 뼈 울리기: 줄 하나가 끊겨 뼈가 떨어지고 나머지는 엇갈려 멎는다
    im = pad(load('r138/props/bones'), 58)
    o = 58
    a = arr(im)
    h, s, v = hsv(a[..., :3])
    web = ((h > .66) & (h < .86)) * ramp(s, .12, .3)
    a[..., :3] = a[..., :3] * (1 - .35 * web[..., None])
    im = pic(a)
    left = poly(im.size, [(o - 4, 172), (o + 44, 168), (o + 84, 178), (o + 84, 226), (o + 70, 290), (o + 56, 420), (o - 4, 420)], .5)
    rib = poly(im.size, [(o + 112, 184), (o + 136, 176), (o + 190, 190), (o + 190, 380), (o + 136, 380), (o + 158, 300), (o + 140, 240), (o + 112, 226)], .5)
    bone, hang = cut(im, left), cut(im, rib)
    rest = without(without(im, left), rib)
    web = poly(im.size, [(o - 2, 226), (o + 88, 226), (o + 88, 380), (o - 2, 380)], .5)
    rest = without(rest, web)
    return tidy(over(move(hang, -3, 2, -17, (o + 128, 190)), rest, move(bone, 22, 172, 74, (o + 40, 300))), 30)


@make('brazier-out')
def _():  # 화로 끄기: 불꽃이 걷히고 숯이 식으며, 기둥에 비친 주황빛도 가신다
    im = load('world-r80/r80-022')
    src = arr(im)
    cx, cy = 256, 202
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)

    def rim_y(a, b):
        return cy - b * np.sqrt(np.clip(1 - ((x - cx) / a) ** 2, 0, 1))
    a = src.copy()
    h, s, v = hsv(src[..., :3])
    hot = ((h < .16) | (h > .97)) & (s > .55) & (v > .34)
    top, inner = rim_y(206, 63), rim_y(187, 55)
    above = (y < top - 1) & (x > 186) & (x < 358)
    post = (x < 222) & (y > 64) & ~hot & (x > 160)
    a[..., 3] = np.where(above & ~post, 0, a[..., 3])
    # 불꽃이 가렸던 뒤쪽 테는 왼쪽 테를 이어 붙인다
    ux = np.where((x > 182) & (x < 360), 112 + np.mod(x - 184, 70), x)
    ur = cy - 63 * np.sqrt(np.clip(1 - ((ux - cx) / 206) ** 2, 0, 1))
    band = (y >= top - 1) & (y < inner + 2) & (x > 182) & (x < 360)
    uy = np.clip(np.round(y - top + ur), 0, im.height - 1).astype(int)
    lent = src[uy, np.clip(ux, 0, im.width - 1).astype(int)]
    a = np.where(band[..., None], lent, a)
    # 숯: 명암은 남기고 식은 재 빛으로
    bowl = ((x - cx) / 187) ** 2 + ((y - cy) / np.where(y < cy, 55, 62)) ** 2 < 1
    front = (y > 212) & (np.abs(x - 258) < (y - 212) * .36 + 2)
    lum = src[..., :3] @ np.array([.30, .45, .25], np.float32)
    n = blur(np.random.default_rng(2).random(x.shape).astype(np.float32), 2.4)
    n = (n - n.mean()) / n.std()
    fine = lum - blur(lum, 4)
    ash = np.clip(.115 + .10 * ramp(y, 150, 262) + fine * .42 + n * .020, .03, .42)
    coal = ash[..., None] * np.array([1.03, 1.0, .98])
    k = blur((bowl & ~front).astype(np.float32), 1.2)[..., None]
    a[..., :3] += (coal - a[..., :3]) * k
    out = pic(a)
    # 쇠에 비친 주황빛은 녹슨 쇠색으로
    b = arr(out)
    h, s, v = hsv(b[..., :3])
    warm = np.maximum(((h < .13) | (h > .97)) * ramp(s, .38, .75), (h < .2) * (v > .6) * 1.16)
    b[..., :3] *= np.where((h < .2) & (v > .6) & (s > .4), .45, 1)[..., None]
    g = b[..., :3].mean(-1, keepdims=True)
    b[..., :3] += (g * np.array([1.08, 1.0, .94]) * .92 - b[..., :3]) * (warm * .86)[..., None]
    return tidy(pic(b), 200)


@make('tree-freed')
def _():  # 시간 되찾기: 가지에 매달렸던 모래시계 등이 비고 시계판의 빛이 사라진다
    im = load('world-r80/r80-037')
    lamps = Image.new('L', im.size, 0)
    for q in ([(162, 30), (196, 30), (198, 84), (162, 84)], [(300, 46), (324, 46), (324, 92), (300, 92)], [(122, 112), (156, 112), (158, 182), (122, 182)], [(416, 128), (446, 128), (446, 182), (416, 182)], [(358, 190), (386, 190), (386, 238), (358, 238)]):
        lamps = ImageChops.lighter(lamps, poly(im.size, q, 2))
    out = quench(im, (.02, .16), .62, .46, .13, 0, only=lamps)
    return tone(out, .74, .42, (.97, 1.0, 1.06))


@make('rings-out')
def _():  # 고리 멈추기: 고리와 바닥의 빛이 꺼지고 앞의 고리 둘이 기운다
    im = quench(load('world-r80/r80-043'), COLD, .26, .26, .24, .9)
    for q, about, turn, shift in (([(110, 262), (188, 262), (190, 352), (152, 364), (130, 360), (108, 330)], (148, 356), -26, (-3, 4)), ([(262, 262), (338, 262), (338, 336), (318, 362), (290, 362), (262, 344)], (304, 356), 27, (4, 4))):
        m = poly(im.size, q, .6)
        gold = arr(im)
        h, s, v = hsv(gold[..., :3])
        m = Image.fromarray((np.asarray(m, np.float32) * blur((ramp(s, .22, .36) * ramp(v, .16, .3)), .8)).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.6))
        m = both(m, poly(im.size, q, .6))
        ring = cut(im, m)
        im = over(im, cut(Image.new('RGBA', im.size, (40, 40, 44, 255)), m), move(ring, *shift, turn, about))
    return tone(im, .86, .66)


def bulb(im, c, r, color, reach, power=1.):
    """불이 들어온 알: 흰 속, 짙은 둘레, 가까운 곳에 번지는 빛."""
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)
    d = np.hypot(x - c[0], y - c[1])
    a = arr(im)
    col = np.array(color, np.float32)
    a[..., :3] = 1 - (1 - a[..., :3]) * (1 - (np.exp(-(d / reach) ** 2) * .55 * power)[..., None] * col)
    core = ramp(-d, -r, -r * .55)[..., None]
    a[..., :3] += (col * 1.0 + np.array([.9, .8, .7]) * (np.exp(-(d / (r * .42)) ** 2) * .55)[..., None] - a[..., :3]) * core
    return pic(a)


@make('signal-red')
def _():  # 신호 누르기: 초록불이 빨간불로 바뀐다
    im = load('world-r80/r80-052')
    k = glow(im, COLD, .38, .30)
    out = quench(im, COLD, .38, .30, .15, .9)
    a, b = arr(im), arr(out)
    g = a[..., :3].max(-1)
    dy = -145
    lamp = np.zeros_like(b)
    lamp[:dy] = np.dstack([g, g * .20, g * .15, blur(k, .8)])[-dy:]
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)
    b[..., :3] += (np.clip(lamp[..., :3] * np.array([1.18, 1, 1]) + np.array([.08, 0, 0]), 0, 1) - b[..., :3]) * np.clip(lamp[..., 3:], 0, 1)
    halo = np.exp(-(((x - 136) / 34) ** 2 + ((y - 92) / 32) ** 2)) * .34
    b[..., :3] = 1 - (1 - b[..., :3]) * (1 - halo[..., None] * np.array([1, .16, .10]))
    return pic(b)


@make('monitor-on')
def _():  # 화면 켜기: 네 칸 감시 화면이 들어온다. 어느 칸에도 사람은 없다
    im = load('world-r80/r80-054')
    w, h = 360, 220
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    v = np.full((h, w), .16, np.float32)
    for i, (ox, oy) in enumerate(((0, 0), (180, 0), (0, 110), (180, 110))):
        u, t = (x - ox - 90) / 86, (y - oy - 55) / 51
        inn = (np.abs(u) < 1) & (np.abs(t) < 1)
        vx = (.12, -.18, .0, .22)[i]
        depth = np.maximum(np.abs(u - vx) / (1 + abs(vx)), np.abs(t))
        lamp = np.exp(-((u - vx) ** 2 * 18 + (t + .62) ** 2 * 30))
        hall = .20 + .48 * depth ** 1.4 * (.72 + .28 * (t > np.abs(u - vx))) + .34 * lamp
        doors = (np.abs(((np.abs(u - vx) * 6) % 2) - 1) < .30) & (np.abs(u - vx) > .3) & (np.abs(t) < np.abs(u - vx) * .8)
        hall = np.where(doors, hall * .62, hall)
        hall = np.where(depth < .22, .10, hall)
        v = np.where(inn, hall * (1.0, .86, .92, 1.05)[i], v)
    v *= 1 - .16 * (np.floor(y / 2) % 2)
    scr = np.dstack([v * .50, v * 1.30, v * 1.42, np.ones_like(v)])
    quad = [(97, 44), (246, 103), (229, 206), (64, 148)]
    flat = pic(scr).resize((w, h))
    big = Image.new('RGBA', im.size, (0, 0, 0, 0))
    big.paste(flat, (0, 0))
    m = poly(im.size, quad, .8)
    glass = cut(warp(big, [(0, 0), (w, 0), (w, h), (0, h)], quad), m)
    out = over(im, glass)
    a = arr(out)
    near = blur(np.asarray(m, np.float32) / 255, 16) * (1 - np.asarray(m, np.float32) / 255)
    a[..., :3] = 1 - (1 - a[..., :3]) * (1 - near[..., None] * .34 * np.array([.45, .85, .95]))
    return pic(a)


@make('bell-on')
def _():  # 경보 울리기: 경보등이 켜지고 종이 울린다
    im = load('world-r80/r80-056')
    out = bulb(im, (75, 299), 12.5, (1.0, .34, .10), 74, 1.0)
    a = arr(out)
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)
    d = np.hypot((x - 88) / 90, (y - 128) / 100)
    lit = np.exp(-((d - .84) / .11) ** 2) * (y > 128)
    a[..., :3] = 1 - (1 - a[..., :3]) * (1 - lit[..., None] * .34 * np.array([1, .42, .16]))
    return pic(a)


@make('watch-on')
def _():  # 감시 장치(쓰기 전): 유리창 안에서 푸른 눈빛이 지킨다. 끄면 원래의 어두운 유리가 된다
    im = load('world-r80/r80-075')
    quad = [(150, 112), (356, 158), (312, 236), (112, 186)]
    m = poly(im.size, quad, 1.2)
    w, h = 300, 150
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u, t = (x - 150) / 150, (y - 75) / 75
    lid = np.exp(-((np.abs(t) - .62 * np.sqrt(np.clip(1 - u ** 2, 0, 1))) / .055) ** 2) * (np.abs(u) < .98)
    iris = np.hypot(u * 2, t)
    v = .30 + .22 * np.exp(-iris ** 2) + .75 * lid + .85 * np.exp(-((iris - .46) / .07) ** 2) + .95 * np.exp(-(iris / .20) ** 2)
    v *= 1 - .22 * (np.floor(y / 3) % 2)
    big = Image.new('RGBA', im.size, (0, 0, 0, 0))
    big.paste(pic(np.dstack([v * .30, v * .92, v * .86, np.ones_like(v)])), (0, 0))
    eye = cut(warp(big, [(0, 0), (w, 0), (w, h), (0, h)], quad), m.point(lambda q: int(q * .86)))
    a = arr(over(im, eye))
    near = blur(np.asarray(m, np.float32) / 255, 14) * (1 - np.asarray(m, np.float32) / 255)
    a[..., :3] = 1 - (1 - a[..., :3]) * (1 - near[..., None] * .42 * np.array([.20, .80, .74]))
    return pic(a)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('names', nargs='*')
    ap.add_argument('--out', default=str(SRC / 'r1674'))
    ap.add_argument('--sheet')
    o = ap.parse_args()
    done = {n: tidy(MAKE[n](), 24) for n in (o.names or MAKE)}
    if o.sheet:
        preview(list(done.values()), o.sheet)
    else:
        Path(o.out).mkdir(parents=True, exist_ok=True)
        for n, im in done.items():
            f = Path(o.out) / f'{n}.webp'
            im.save(f, quality=90, method=6, exact=False)
            print(n, im.size, f.stat().st_size)
