#!/usr/bin/env python3
"""R1677 꿈의 길 장치 그림 — 사몽·역행 전투 구역 장치의 '쓰기 전' 보정본과 '쓴 뒤' 그림.

R1674 와 같은 방법이다: 이미 있는 조형물을 잘라 옮기고 돌리고 빛만 식혀, 할 일의 결과가 멀리서도 보이게 한다(원본은 그대로 둔다).
사용: python3 scripts/r1677-after-art.py [이름 …] [--sheet 모음그림]   (numpy·PIL, 만들 때만 쓴다)
"""
import argparse
from importlib.machinery import SourceFileLoader
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

K = SourceFileLoader('r1674art', str(Path(__file__).with_name('r1674-after-art.py'))).load_module()
from r1674art import (FIRE, COLD, RED, arr, both, bulb, blur, cut, dent, face, glow, hsv, lines, move, over, pad, path, pic, poly, quench, ramp, rim, rough, tidy, tone, warp, without)  # noqa: E402

OUT = K.SRC / 'r1677'
MAKE = {}


def make(name):
    return lambda f: MAKE.setdefault(name, f)


def load(art):
    p = Path(art if '.' in art else art + '.webp')
    im = Image.open(next(d / p for d in (K.SRC, K.SITE) if (d / p).exists())).convert('RGBA')
    im.load()
    return im


def flat(size, color):
    return Image.new('RGBA', size, tuple(color) + (255,))


def ell(c, rx, ry, turn=0, a=0, b=360, n=48):
    t = np.deg2rad(turn)
    q = np.deg2rad(np.linspace(a, b, n))
    return [(c[0] + rx * np.cos(k) * np.cos(t) - ry * np.sin(k) * np.sin(t), c[1] + rx * np.cos(k) * np.sin(t) + ry * np.sin(k) * np.cos(t)) for k in q]


def curve(p, n=40):
    """여러 점을 지나는 부드러운 선(Catmull-Rom)."""
    p = [np.array(q, float) for q in p]
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n // (len(p) - 3) + 2, endpoint=i == len(p) - 3):
            a, b, c, d = p[i - 1:i + 3]
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out


def cord(size, pts, color, width=3., edge=.35):
    """끈 한 가닥: 어두운 테, 몸, 위쪽의 가는 빛."""
    c = np.array(color, float)
    out = cut(flat(size, (c * edge).astype(int)), lines(size, pts, width + 1.6))
    out = over(out, cut(flat(size, c.astype(int)), lines(size, pts, width)))
    return over(out, cut(flat(size, np.minimum(255, c * 1.35 + 14).astype(int)), lines(size, [(x - width * .16, y - width * .22) for x, y in pts], max(.6, width * .32))))


def lower(im, down):
    """그림 전체를 아래로(위가 비도록)."""
    return move(im, 0, down)


def fit(im, w, h):
    """w×h 판의 아래 가운데에 놓는다."""
    box = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    im = im.crop(box)
    if im.width > w - 4 or im.height > h - 2:
        k = min((w - 4) / im.width, (h - 2) / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.paste(im, ((w - im.width) // 2, h - im.height - 1))
    return out


# ── 쓰기 전: 원본에서 떨어진 점만 지운 것 ──
#   옛 조형물(props/v290)은 게임이 이름을 보고 줄여 그린다. 앞뒤 그림의 크기가 달라지지 않게 '쓰기 전'도 같은 폴더의 그림으로 쓴다.
for _new, _old in (('market', 'ruined_market'), ('barricade', 'industrial_barricade'), ('wall', 'armored_wall'), ('gate', 'broken_gate'), ('rail', 'rail_signal'), ('lamp', 'broken_street_lamp'), ('shrine', 'corrupted_shrine')):
    make(_new)(lambda old=_old: tidy(load('props/v290/' + old), 60))


# ── S-01 봉합 정원 ──
@make('wheel-cut')
def _():  # 실 끊기: 테가 끊겨 한 토막이 떨어지고, 실패가 고꾸라져 풀린 실이 늘어진다
    im = pad(load('r1020/x1020-wheel-n'), 30)
    o = 30
    thread = poly(im.size, [(o + 160, 74), (o + 182, 66), (o + 226, 100), (o + 214, 128), (o + 168, 162)])
    a = arr(im)
    h, s, v = hsv(a[..., :3])
    a[..., 3] *= 1 - np.asarray(thread, np.float32) / 255 * (a[..., 3] < .85)
    im = pic(a)
    ring = ImageDraw.Draw(m := Image.new('L', im.size, 0))
    ring.polygon(ell((o + 84, 123), 92, 116, 14, 128, 236) + ell((o + 84, 123), 62, 84, 14, 236, 128), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(.6))
    piece = cut(im, m)
    base = without(im, m)
    head = poly(im.size, [(o + 150, -4), (o + 236, -4), (o + 236, 84), (o + 222, 92), (o + 168, 74), (o + 150, 40)])
    bob, base = cut(base, head), without(base, head)
    out = over(move(piece, 22, 150, -62, (o + 24, 120)), base, move(bob, 26, 60, 78, (o + 200, 84)))
    for k, pts in enumerate(([(o + 176, 96), (o + 160, 170), (o + 184, 232), (o + 158, 300), (o + 176, 344)], [(o + 214, 150), (o + 232, 216), (o + 214, 276), (o + 236, 330)])):
        out = over(out, cord(im.size, curve(pts), (206, 190, 178), 2.2))
    return tidy(out, 60)


# ── S-03 배틀로얄 ──
def notice(im):
    """시험 공고: 바랜 종이에 세로로 쓴 붓글(읽히지 않는 획)과 붉은 도장."""
    paper = paper_of(im)
    a = arr(im)
    k = (np.asarray(paper, np.float32) / 255)[..., None]
    lum = a[..., :3].mean(-1, keepdims=True)
    a[..., :3] = a[..., :3] * (1 - k) + np.clip(lum * np.array([1.62, 1.46, 1.16]), 0, 1) * k
    im = pic(a)
    rng = np.random.default_rng(7)
    ink = Image.new('RGBA', im.size, (0, 0, 0, 0))
    ux, uy = np.array([164, 74]) / 180, np.array([0, 1])
    o = np.array([166, 250])
    for c in range(6):
        x, y = 146 - c * 25, 12
        while y < 104 - c % 3 * 16:
            for _ in range(3):
                p = o + ux * (x + rng.uniform(-7, 7)) + uy * (y + rng.uniform(-5, 5))
                q = p + (ux * rng.uniform(5, 11) if rng.random() < .55 else uy * rng.uniform(6, 11) + ux * rng.uniform(-3, 3))
                ink = over(ink, cut(flat(im.size, (30, 24, 22)), lines(im.size, [tuple(p), tuple((p + q) / 2 + rng.uniform(-1, 1, 2)), tuple(q)], rng.uniform(1.8, 3.4))))
            y += 17
    s = o + ux * 20 + uy * 92
    seal = poly(im.size, [tuple(s), tuple(s + ux * 26), tuple(s + ux * 26 + uy * 26), tuple(s + uy * 26)])
    ink = over(ink, cut(flat(im.size, (152, 34, 30)), seal), cut(flat(im.size, (214, 178, 150)), both(seal, lines(im.size, [tuple(s + ux * 6 + uy * 7), tuple(s + ux * 20 + uy * 8), tuple(s + ux * 8 + uy * 19), tuple(s + ux * 20 + uy * 19)], 2.4))))
    return over(im, cut(ink, paper))


def paper_of(im):
    a = arr(im)
    h, s, v = hsv(a[..., :3])
    m = poly(im.size, [(148, 232), (340, 306), (340, 408), (300, 414), (150, 330)], 0)
    k = (s < .27) & (v > .26)
    k = Image.fromarray((k * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MaxFilter(5))
    return both(k, m).filter(ImageFilter.GaussianBlur(.6))


@make('memorial-notice')
def _():  # 시험 공고(쓰기 전)
    return notice(load('props/v290/blank_memorial'))


@make('memorial-torn')
def _():  # 공고문 찢기: 아래 반이 비스듬히 찢겨 널이 드러나고, 찢긴 장은 발치에 떨어진다
    im = load('props/v290/blank_memorial')
    full = notice(im)
    paper = paper_of(im)
    tear = rough((140, 262), (352, 398), 5, 6, 9)
    low = poly(im.size, tear + [(352, 512), (140, 512)], .4)
    gone = both(paper, low)
    board = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for i in range(7):  # 종이 뒤의 널
        y = 236 + i * 26
        q = [(140, y), (352, y + 96), (352, y + 121), (140, y + 25)]
        g = .78 + .22 * ((i * 37) % 5) / 4
        board = over(board, face(im.size, [q[0], q[1]], (0, 25), np.array([.20, .145, .10]) * g, 40 + i, .30), cut(flat(im.size, (12, 9, 8)), lines(im.size, [q[3], q[2]], 2)))
    out = over(full, cut(board, gone), cut(flat(im.size, (208, 196, 168)), both(lines(im.size, tear, 3.2), paper)))
    scrap = cut(full, gone)
    fallen = warp(scrap, [(150, 260), (340, 380), (340, 414), (150, 330)], [(150, 462), (256, 500), (214, 510), (104, 486)])
    return over(out, tone(fallen, .92))


@make('lamp-out')
def _():  # 가로등 두드리기: 유리가 깨지고 불이 꺼진 머리가 고개를 떨군다
    im = load('props/v290/broken_street_lamp')
    head = poly(im.size, [(276, 176), (300, 168), (330, 184), (372, 220), (372, 330), (262, 330), (262, 226)])
    dark = tone(quench(im, (-.02, .2), .35, .34, .14, .9), .9, .8)
    wire = cord(im.size, curve([(287, 176), (293, 190), (300, 204)]), (60, 58, 60), 2.6)
    return tidy(over(without(dark, head), wire, move(cut(dark, head), 4, 18, 30, (292, 192))), 60)


# ── S-04 ──
@make('diner')
def diner():  # 식탁의 마네킹(쓰기 전): 어두운 식당에서 혼자 밝던 나무 몸을 방의 빛에 맞춘다
    return tone(load('r106/drive/mannequin-eating-1'), .76, .76)


@make('diner-down')
def _():  # 의자 넘어뜨리기: 마네킹이 의자째 옆으로 쓰러지고 접시가 구른다
    im = diner()
    w, h = im.size
    big = Image.new('RGBA', (520, 520), (0, 0, 0, 0))
    big.paste(im, (160, 70))
    down = move(big, 0, 0, 78, (260, 260))
    return fit(tone(down, .95), 400, h)


@make('monitor-alarm')
def _():  # 심박 모니터(쓰기 전): 화면에 붉은 경보가 뛴다
    im = load('hospital-maze/monitor.png')
    scr = poly(im.size, [(42, 32), (92, 54), (92, 104), (42, 84)], .5)
    a = arr(im)
    k = (np.asarray(scr, np.float32) / 255)[..., None]
    lum = a[..., :3].max(-1, keepdims=True)
    lit = np.clip((lum - .30) / .45, 0, 1)
    red = np.array([.30, .03, .04]) + lit * np.array([.95, .42, .32])
    a[..., :3] = a[..., :3] * (1 - k) + np.clip(red, 0, 1) * k
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)
    halo = np.exp(-(((x - 66) / 44) ** 2 + ((y - 68) / 44) ** 2))[..., None] * .34 * (1 - k)
    a[..., :3] = 1 - (1 - a[..., :3]) * (1 - halo * np.array([1, .16, .12]))
    return bulb(pic(a), (131, 61), 5, (1., .16, .12), 13)


@make('monitor-flat')
def _():  # 경보 끄기: 화면이 꺼지고 머리가 숙으며, 뽑힌 선이 바닥에 늘어진다
    im = pad(load('hospital-maze/monitor.png'), 24)
    o = 24
    scr = poly(im.size, [(o + 42, 32), (o + 92, 54), (o + 92, 104), (o + 42, 84)], .5)
    off = over(im, cut(flat(im.size, (17, 22, 24)), scr), cut(flat(im.size, (58, 70, 72)), both(scr, poly(im.size, [(o + 46, 36), (o + 60, 42), (o + 74, 96), (o + 62, 92)], 2))))
    wire = poly(im.size, [(o - 4, 56), (o + 38, 60), (o + 44, 116), (o + 92, 150), (o + 88, 268), (o + 40, 272), (o + 10, 200)])
    post = poly(im.size, [(o + 84, 120), (o + 118, 120), (o + 118, 300), (o + 84, 300)])
    body = over(without(off, wire), cut(off, both(wire, post)))
    head = poly(im.size, [(o + 34, -4), (o + 160, -4), (o + 160, 128), (o + 150, 150), (o + 64, 150), (o + 34, 100)])
    out = over(without(body, head), move(cut(body, head), -7, 8, -15, (o + 100, 140)))
    for pts, end in (([(o + 52, 116), (o + 40, 190), (o + 46, 280), (o + 18, 340), (o + 44, 366), (o + 74, 350)], (190, 198, 190)), ([(o + 62, 120), (o + 56, 200), (o + 66, 288), (o + 44, 336), (o + 86, 372)], (150, 60, 54))):
        c = curve(pts, 60)
        out = over(out, cord(im.size, c, (58, 62, 64), 3.4), cord(im.size, c[-6:], end, 6))
    return tidy(out, 60)


@make('vase-empty')
def _():  # 꽃 거두기: 병에는 물과 자른 줄기만 남고, 거둔 꽃은 시들어 발치에 눕는다
    im = pad(load('r129/props/vase'), 20)
    o = 20
    glass = poly(im.size, [(o + 160, 306), (o + 172, 290), (o + 222, 283), (o + 272, 290), (o + 284, 306), (o + 280, 500), (o + 240, 512), (o + 190, 512), (o + 164, 496)])
    body = cut(im, glass)
    c = o + 222
    right = poly(im.size, [(c, 280), (o + 300, 280), (o + 300, 352), (c, 352)], 1.5)
    flip = move(cut(body, right).transpose(Image.FLIP_LEFT_RIGHT), 2 * c - im.width, 0)
    left = poly(im.size, [(o + 140, 280), (c + 1, 280), (c + 1, 352), (o + 140, 352)], 1.5)
    out = over(without(body, left), flip)
    leaf = arr(out)
    h, s, v = hsv(leaf[..., :3])
    y = np.mgrid[0:im.height, 0:im.width][0]
    k = (blur(((h > .12) & (h < .45) & (s > .30) & (y < 372)).astype(np.float32), 2.4) > .2)
    k = blur(k.astype(np.float32), 1.6)[..., None]
    clear = np.array([.66, .68, .66]) + (blur(np.random.default_rng(3).random(k.shape[:2]).astype(np.float32), 14)[..., None] - .5) * .8
    leaf[..., :3] = leaf[..., :3] * (1 - k) + clear * k
    leaf[..., 3] = np.where(k[..., 0] > .02, np.minimum(leaf[..., 3], 1 - .35 * k[..., 0]), leaf[..., 3])
    out = pic(leaf)
    rimc = (o + 222, 300)
    out = over(out, cut(flat(im.size, (232, 236, 232)), lines(im.size, ell(rimc, 58, 13), 2.6)), cut(flat(im.size, (120, 128, 128)), lines(im.size, ell((rimc[0], rimc[1] + 3), 57, 13, 0, 0, 180), 1.4)))
    flowers = cut(im, poly(im.size, [(o + 214, 196), (o + 236, 60), (o + 330, -4), (o + 420, -4), (o + 420, 110), (o + 352, 196), (o + 290, 214), (o + 240, 214)]))
    a = arr(flowers)
    h, s, v = hsv(a[..., :3])
    a[..., 3] *= 1 - blur(np.asarray(Image.fromarray((((h > .11) & (h < .45) & (s > .22)) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(5)), np.float32) / 255, .8)
    stalk = cord(im.size, curve([(o + 330, 90), (o + 288, 176), (o + 262, 250), (o + 258, 300)]), (112, 84, 58), 6)
    dead = tone(over(stalk, tidy(pic(a), 500)), .72, .42, (1.06, .96, .86))
    out2 = Image.new('RGBA', (im.width + 80, im.height), (0, 0, 0, 0))
    out2.paste(out, (0, 0))
    d2 = Image.new('RGBA', out2.size, (0, 0, 0, 0))
    d2.paste(dead, (0, 0))
    laid = move(d2, 70, 292, 40, (o + 320, 130), .9)
    return fit(over(out2, laid), 520, 512)


@make('shrine-out')
def _():  # 불 끄기: 제단의 불과 핏줄 같은 빛이 식어 재가 되고, 첨탑 끝이 꺾인다
    im = load('props/v290/corrupted_shrine')
    out = tone(quench(im, (-.09, .09), .30, .18, .62, .95), 1.0, .62)
    line = rough((222, 214), (274, 206), 6, 4, 6)
    tip = poly(im.size, [(210, 140), (284, 140)] + line[::-1], .4)
    return tidy(over(without(out, tip), move(cut(out, tip), 58, 122, 104, (247, 190))), 40)


# ── S-05 ──
@make('lantern-out')
def _():  # 등불 끄기: 심지가 죽은 등이 줄 하나에 매달려 기운다
    im = pad(load('r1206/props/lantern'), 26)
    o = 26
    lamp = poly(im.size, [(o + 80, 60), (o + 98, 60), (o + 118, 76), (o + 118, 196), (o + 60, 196), (o + 60, 80)])
    body = tone(cut(im, lamp), .34, .55, (1.02, .98, 1.02))
    body = over(body, cut(flat(im.size, (14, 10, 12)), both(poly(im.size, path([(o + 70, 100), (o + 92, 112), (o + 84, 134), (o + 72, 126)], 4, 3, 6)), body.getchannel('A'))))
    return over(without(im, lamp), cord(im.size, [(o + 91, 56), (o + 90, 74)], (92, 74, 60), 2), move(body, 0, 12, 24, (o + 90, 62)))


@make('clock-stopped')
def _():  # 시계 멈추기: 몸통 문이 열려 멎은 추가 드러난다
    im = pad(load('r1020/x1020-clock-n'), 26)
    o = 26
    door = [(o + 29, 140), (o + 73, 158), (o + 73, 298), (o + 29, 280)]
    m = poly(im.size, door, .4)
    hole = cut(flat(im.size, (26, 12, 12)), m)
    back = cut(flat(im.size, (52, 26, 20)), both(m, poly(im.size, [(o + 40, 140), (o + 80, 158), (o + 80, 298), (o + 40, 280)], 2)))
    rod = cord(im.size, [(o + 55, 154), (o + 61, 246)], (176, 138, 70), 2.4)
    disc = cut(flat(im.size, (196, 150, 72)), poly(im.size, ell((o + 62, 250), 10, 11)))
    shine = cut(flat(im.size, (244, 214, 140)), poly(im.size, ell((o + 59, 246), 4, 4.4), 1.4))
    weights = [cut(flat(im.size, (150, 112, 58)), poly(im.size, [(x, y), (x + 6, y + 2), (x + 6, y + 30), (x, y + 28)])) for x, y in ((o + 38, 196), (o + 47, 178))]
    leaf = warp(cut(im, m), door, [(o + 29, 140), (o - 14, 156), (o - 14, 304), (o + 29, 280)])
    return over(im, hole, back, *weights, rod, disc, shine, tone(leaf, .78))


# ── S-06 ──
@make('market-down')
def _():  # 기둥 무너뜨리기: 기둥이 꺾여 차양이 좌판 위로 주저앉는다
    im = load('props/v290/ruined_market')
    line = [(80, 330), (128, 322), (190, 316), (240, 306), (318, 312), (330, 330), (404, 300), (452, 300)]
    top = poly(im.size, [(60, 120), (460, 120)] + line[::-1], .5)
    roof, base = cut(im, top), without(im, top)
    posts = poly(im.size, [(96, 330), (116, 326), (116, 352), (96, 352)])
    a = arr(base)
    keep = np.mgrid[0:512, 0:512][0] > 330
    a[..., 3] *= keep | (np.mgrid[0:512, 0:512][1] < 60)
    base = pic(a)
    return tidy(over(base, tone(move(base, 0, 0), 1), move(roof, 6, 74, 9, (270, 260))), 80)


@make('pylon')
def pylon():  # 통신 중계기(쓰기 전): 어두운 바닥에 묻히던 철골의 윤곽에 찬빛을 걸친다
    im = load('r129/props/pylon')
    a = im.getchannel('A').point(lambda v: 255 if v > 128 else 0)
    edge = ImageChops.subtract(a, a.filter(ImageFilter.MinFilter(5)))
    return tone(rim(im, edge, 2.2, .8), 1.16, 1, (.98, 1, 1.05))


@make('pylon-cut')
def _():  # 중계기 끊기: 철탑의 머리가 꺾여 옆으로 고꾸라진다
    im = pad(pylon(), 130)
    o = 130
    line = rough((o + 20, 232), (o + 190, 214), 12, 7, 12)
    top = poly(im.size, [(-4, -4), (im.width, -4), (im.width, 214)] + line[::-1] + [(-4, 232)], .5)
    head, base = cut(im, top), without(im, top)
    head = quench(head, FIRE, .45, .4, .2, .6)
    out = over(base, move(head, -6, 6, 158, (o + 150, 214)))
    for pts in ([(o + 60, 232), (o + 52, 262), (o + 66, 292)], [(o + 120, 226), (o + 130, 256), (o + 122, 280)]):
        out = over(out, cord(im.size, curve(pts), (62, 60, 58), 3))
    return tidy(out, 60)


@make('barricade-out')
def _():  # 경고등 끄기: 두 등이 꺼지고 하나는 받침에서 떨어진다
    im = tidy(load('props/v290/industrial_barricade'), 200)
    dark = quench(im, COLD, .28, .30, .16, .95)
    lamp = poly(im.size, [(118, 188), (150, 188), (152, 232), (116, 232)])
    return over(without(dark, lamp), move(cut(dark, lamp), 38, 190, 74, (134, 212)))


@make('wall-down')
def _():  # 통로 무너뜨리기: 높은 쪽 벽이 금을 따라 꺾여 앞으로 쏟아지고 통로가 막힌다
    im = load('props/v290/armored_wall')
    line = path([(60, 330), (110, 318), (150, 300), (196, 296), (250, 336)], 9, 6, 9)
    top = poly(im.size, [(60, 160), (262, 160), (262, 336)] + line[::-1], .5)
    tower, base = cut(im, top), without(im, top)
    a = poly(im.size, path([(60, 150), (150, 150), (150, 262), (60, 262)], 5, 4, 9), .5)
    one, two = cut(tower, a), without(tower, a)
    out = over(base, tone(move(two, 26, 92, 24, (190, 270)), .96), tone(move(one, 30, 214, -58, (105, 215), .92), .98))
    return tidy(out, 80)


@make('beacon-lock')
def _():  # 벙커 잠금장치(쓰기 전): 잠김을 알리는 붉은 불
    return pad(bulb(load('r1206/props/beacon'), (35.5, 68), 8, (1., .13, .08), 20, .9), 4)


@make('beacon-open')
def _():  # 잠금 풀기: 불이 초록으로 바뀌고 앞판이 열려 손잡이가 내려가 있다
    im = bulb(load('r1206/props/beacon'), (35.5, 68), 8, (.16, .95, .50), 20, .9)
    im = pad(im, 22)
    o = 22
    q = [(o + 20, 98), (o + 54, 106), (o + 54, 176), (o + 20, 168)]
    m = poly(im.size, q, .4)
    hole = cut(flat(im.size, (15, 17, 18)), m)
    side = cut(flat(im.size, (44, 48, 48)), both(m, poly(im.size, [(o + 47, 100), (o + 58, 104), (o + 58, 180), (o + 47, 176)], .8)))
    lever = over(cord(im.size, [(o + 34, 122), (o + 35, 152)], (120, 124, 120), 3.2), cut(flat(im.size, (178, 58, 44)), poly(im.size, ell((o + 35, 153), 4.6, 4.6))))
    leaf = tone(warp(cut(im, m), q, [(o + 20, 98), (o - 13, 110), (o - 13, 182), (o + 20, 168)]), .74)
    return over(im, hole, side, lever, leaf, cut(flat(im.size, (150, 146, 134)), lines(im.size, [q[0], q[1], q[2]], 1.2)))


# ── R-B 중세 성채·봉합부인 ──
@make('gate-barred')
def _():  # 빗장 지르기: 벌어진 두 문짝 사이에 통나무 빗장과 널이 걸린다
    im = load('props/v290/broken_gate')
    out = im
    wood = cut(im, poly(im.size, [(176, 318), (252, 288), (252, 308), (176, 338)], .4))

    def beam(p, q, w, g):
        nonlocal out
        p, q = np.array(p, float), np.array(q, float)
        d = (q - p) / np.hypot(*(q - p))
        n = np.array([-d[1], d[0]]) * w
        size = im.size
        body = face(size, [tuple(p), tuple(q)], tuple(n), np.array([.27, .205, .15]) * g, int(p[0]), .24)
        under = face(size, [tuple(p + n), tuple(q + n)], (0, 6), np.array([.13, .09, .06]) * g, 5, .1)
        out = over(out, under, body, cut(flat(size, (int(112 * g), int(90 * g), int(68 * g))), lines(size, [tuple(p + n * .06), tuple(q + n * .06)], 1.4)))
        for k in (.36, .66):
            a = p + n * k
            out = over(out, cut(flat(size, (40, 27, 18)), both(lines(size, rough(tuple(a), tuple(q + n * k), int(k * 90), .9, 12), 1.1), body.getchannel('A'))))
        out = over(out, wood_end_at(size, tuple(p + n * .5), 4.5, w * .52, np.degrees(np.arctan2(d[1], d[0])), g))
        for k in (.16, .84):
            c = p + (q - p) * k + n * .5
            out = over(out, cut(flat(size, (34, 32, 34)), poly(size, ell(c, 5, 5))), cut(flat(size, (138, 134, 132)), poly(size, ell(c - (1.4, 1.6), 2, 2))))
    beam((168, 402), (372, 330), 17, .92)
    beam((172, 330), (366, 262), 19, 1.0)
    return tidy(out, 60)


def wood_end_at(size, c, rx, ry, turn, g):
    return tone(K.wood_end(size, c, rx, ry, turn, 3), g)


@make('spool-cut')
def _():  # 붉은 끈 끊기: 실패가 쓰러지고 끊긴 끈이 바닥에 풀어진다
    im = load('r1206/props/spool')
    w, h = im.size
    big = Image.new('RGBA', (360, 360), (0, 0, 0, 0))
    big.paste(im, (106, 68))
    down = fit(move(big, 0, 0, 74, (180, 180)), 330, h)
    red = (150, 58, 66)
    out = Image.new('RGBA', down.size, (0, 0, 0, 0))
    down = move(down, -34, -10)
    for pts in ([(150, 176), (196, 214), (246, 202), (262, 178), (236, 168), (222, 188), (262, 214), (306, 204)], [(120, 170), (150, 212), (92, 218), (40, 208), (22, 190)]):
        out = over(out, cord(out.size, curve(pts, 90), red, 3.4))
    return over(out, down, cord(out.size, curve([(158, 128), (176, 158), (162, 186), (190, 210)], 40), red, 3.4))


# ── R-C 사슬과 황금 ──
def chain(size, pts, link=26, wide=13, color=(58, 58, 66), first=0):
    """쇠사슬: 눕힌 고리와 세운 고리가 번갈아 걸린다."""
    pts = curve(pts, 160)
    d = np.concatenate([[0], np.cumsum([np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])])])
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    at = lambda s: np.array([np.interp(s, d, [p[0] for p in pts]), np.interp(s, d, [p[1] for p in pts])])
    gap = link * .66
    c = np.array(color, float)
    for turn in (1, 0):  # 세운 고리(얇은 옆모습)를 먼저, 눕힌 고리를 위에
        for i in range(int(d[-1] / gap)):
            if (i + first) % 2 != turn:
                continue
            p, q = at(i * gap), at(min(d[-1], i * gap + link))
            a = np.degrees(np.arctan2(*(q - p)[::-1]))
            m, L = (p + q) / 2, np.hypot(*(q - p)) / 2
            if turn:
                out = over(out, cord(size, [tuple(p), tuple(q)], c * .82, wide * .42))
            else:
                ring = ell(m, L, wide / 2, a)
                out = over(out, cut(flat(size, (14, 13, 16)), lines(size, ring + ring[:2], wide * .46)), cut(flat(size, c.astype(int)), lines(size, ring + ring[:2], wide * .30)), cut(flat(size, np.minimum(255, c * 2.3 + 20).astype(int)), lines(size, [(x - .8, y - 1.2) for x, y in ell(m, L, wide / 2, a, 190, 320)], wide * .10)))
    return out


def pillar():
    """사슬 기둥의 몸: 원본에 붙어 있던 흐린 실을 걷은 것."""
    im = load('r106/drive/link-pillar')
    return cut(im, poly(im.size, [(150, 60), (190, -4), (310, -4), (352, 50), (322, 160), (340, 200), (338, 250), (316, 262), (318, 330), (356, 392), (330, 482), (140, 482), (140, 400), (178, 330), (180, 270), (160, 250), (160, 172), (190, 160)], .6))


@make('chain-bound')
def _():  # 사슬 기둥(쓰기 전): 검은 사슬이 기둥을 감고 양쪽 바닥으로 팽팽하다
    im = pillar()
    s = im.size
    back = over(chain(s, [(176, 128), (90, 250), (22, 410)]), chain(s, [(322, 262), (396, 340), (470, 432)], first=1))
    front = over(chain(s, [(176, 122), (236, 172), (322, 150)]), chain(s, [(172, 306), (240, 330), (330, 258)], first=1), chain(s, [(150, 420), (236, 398), (330, 330)]))
    pin = lambda c: over(cut(flat(s, (20, 19, 22)), poly(s, ell(c, 17, 9))), cut(flat(s, (86, 84, 90)), poly(s, ell((c[0] - 1, c[1] - 3), 11, 5))))
    return over(back, im, front, pin((22, 418)), pin((470, 440)))


@make('link-cut')
def _():  # 사슬 베기: 감겨 있던 사슬이 끊겨 기둥 발치에 쏟아지고 기둥에는 쓸린 자국만 남는다
    im = pillar()
    s = im.size
    scar = Image.new('RGBA', s, (0, 0, 0, 0))
    for pts in ([(182, 126), (236, 170), (316, 150)], [(178, 306), (240, 330), (322, 262)]):
        scar = over(scar, cut(flat(s, (30, 27, 28)), lines(s, rough(pts[0], pts[1], 3, 1.5, 10) + rough(pts[1], pts[2], 4, 1.5, 10), 7)), cut(flat(s, (176, 168, 158)), lines(s, [(x, y + 5) for x, y in pts], 1.4)))
    body = over(im, cut(tone(scar, 1), im.getchannel('A')))
    pin = lambda c: over(cut(flat(s, (20, 19, 22)), poly(s, ell(c, 17, 9))), cut(flat(s, (86, 84, 90)), poly(s, ell((c[0] - 1, c[1] - 3), 11, 5))))
    front = over(chain(s, [(22, 414), (70, 440), (110, 424), (150, 452)]), chain(s, [(170, 462), (230, 436), (262, 466), (330, 456), (362, 470)], first=1), chain(s, [(380, 466), (410, 446), (436, 462), (470, 436)]))
    return over(body, pin((22, 418)), pin((470, 440)), front)


# ── R-D ──
POND, STILL = (420, 372), (206, 326, 168, 40)  # 수련이 뜬 물: 판 크기, 수면(가운데 x·y, 반지름 둘)


def afloat(im, level=318):
    """수면 아래로 내려간 줄기를 물빛 속으로 지운다."""
    a = arr(im)
    y, x = np.mgrid[0:im.height, 0:im.width].astype(np.float32)
    a[..., 3] *= ramp(level + 3 * np.sin(x * .13) - y, -3, 9)
    return pic(a)


def pond(size=POND):
    return K.ripple(size, [STILL])


@make('gold-cut')
def _():  # 금기둥 베기: 비스듬히 잘린 윗동이 미끄러져 바닥에 기댄다
    im = pad(load('r1206/props/goldpillar'), 112)
    o = 112
    a, b, c = (o + 4, 196), (o + 44, 176), (o + 84, 128)
    side = poly(im.size, [(-4, -4), (im.width, -4), (im.width, 110), c, b, a, (-4, 200)], .4)
    top, base = cut(im, side), without(im, side)
    cutface = [(o + 6, 197), (o + 44, 178), (o + 80, 132), (o + 42, 150)]
    f = face(im.size, [cutface[0], cutface[3]], (38, -19), (.93, .73, .30), 5, .06)
    shine = cut(flat(im.size, (255, 232, 160)), lines(im.size, cutface + cutface[:1], 1.3))
    plate = cut(over(flat(im.size, (232, 184, 78)), f), poly(im.size, cutface, .4))
    return tidy(over(base, plate, shine, move(top, 62, 140, 27, (o + 44, 100))), 60)


@make('lotus')
def _():  # 수련(쓰기 전): 뿌리가 허공에 뜨지 않게 검은 물 위에 띄운다
    im = Image.new('RGBA', POND, (0, 0, 0, 0))
    im.paste(load('r106/drive/lotus').crop((0, 0, 321, 372)), (62, 4))
    return over(pond(), afloat(im))


@make('lotus-cut')
def _():  # 수련 베기: 꽃이 줄기에서 떨어져 빛을 잃고 물 위에 눕는다
    o = 40
    im = pad(load('r106/drive/lotus'), o)
    line = rough((o + 100, 176), (o + 160, 192), 6, 2, 7)
    stem_zone = poly(im.size, [(o + 84, 226), (o + 100, 200), (o + 100, 172)] + line + [(o + 176, 214), (o + 214, 236), (o + 240, 424), (o + 40, 424)], .5)
    stem, flower = cut(im, stem_zone), without(im, stem_zone)
    pale = tone(quench(flower, (-.02, .2), .10, .62, .62, .5, (1, .96, 1.02)), .74, .62, (1, .97, 1.04))
    end = cut(tone(K.wood_end(im.size, (o + 133, 186), 24, 8, 12, 4), 1, .6, (.86, 1.02, .84)), poly(im.size, ell((o + 133, 186), 24, 8, 12)))
    root = move(tone(over(stem, end), .8, .7), -66, 26, -10, (o + 130, 200), size=POND)
    return over(pond(), afloat(root), move(pale, 40, 166, 16, (o + 170, 130), .8, size=POND))


@make('locker-dent')
def _():  # 사물함 두드리기: 문짝이 움푹 패고 한쪽 문이 튕겨 열려 덜컹거린다 (비스듬히 선 사물함, R1688)
    im = pad(load('r279/props/locker-left'), 60)
    o = 60
    d = [(o + 156, 52), (o + 238, 36), (o + 238, 431), (o + 156, 447)]
    out = (56, 32)  # 문이 열려 나오는 쪽: 옆판의 깊이 방향
    m = poly(im.size, d, .4)
    hole = cut(flat(im.size, (17, 20, 18)), m)
    deep = (-25, -15)  # 안쪽 벽이 보이는 깊이
    wall = cut(flat(im.size, (38, 45, 39)), both(m, poly(im.size, [d[1], (d[1][0] + deep[0], d[1][1] - 6), (d[2][0] + deep[0], d[2][1] + deep[1]), d[2]], .8)))
    floor = cut(flat(im.size, (30, 35, 31)), both(m, poly(im.size, [d[3], d[2], (d[2][0] + deep[0], d[2][1] + deep[1]), (d[3][0], d[3][1] + deep[1] - 6)], .8)))
    a, b = (o + 156, 150), (o + 238, 134)
    shelf = over(cut(flat(im.size, (60, 70, 60)), both(m, poly(im.size, [a, b, (b[0] + deep[0], b[1] + deep[1]), (a[0], a[1] + deep[1] - 5)]))), cut(flat(im.size, (92, 104, 90)), lines(im.size, [a, b], 2.4)))
    hook = cord(im.size, [(o + 190, 146), (o + 190, 165), (o + 197, 171), (o + 202, 163)], (120, 124, 116), 3)
    leaf = dent(cut(im, m), [(o + 196, 246, 25, 48, 8, .9)])
    leaf = tone(warp(leaf, d, [(d[1][0] + out[0], d[1][1] + out[1]), d[1], d[2], (d[2][0] + out[0], d[2][1] + out[1])]), .74)
    edge = cut(flat(im.size, (96, 100, 84)), lines(im.size, [(d[1][0] + out[0], d[1][1] + out[1]), (d[2][0] + out[0], d[2][1] + out[1])], 2.6))
    left = dent(im, [(o + 108, 196, 26, 42, -8, .95), (o + 100, 352, 20, 28, 12, .8)])
    return over(left, hole, wall, floor, shelf, hook, leaf, edge)


# ── R-E·R-F·R-G ──
@make('rail-red')
def _():  # 신호 바꾸기: 푸른 등이 붉은 등으로 바뀌고 신호 팔이 내려가 길을 막는다
    im = load('props/v290/rail_signal')
    out = quench(im, COLD, .30, .28, .16, .9)
    out = bulb(out, (210, 222), 15, (1., .14, .08), 30, .9)
    arm = poly(im.size, [(192, 252), (208, 246), (264, 268), (264, 296), (190, 266)])
    a, base = cut(out, arm), without(out, arm)
    a = K.pic(np.where(arr(a)[..., 3:] > 0, arr(tone(a, 1.0, .5, (1.25, .62, .56))), arr(a)))
    return tidy(over(base, move(a, -4, 4, 34, (194, 256), 1.25)), 60)


def names(size, cols, rows, box, rng, ink=(58, 44, 44), w=3.2):
    """읽을 수 없는 이름 글씨: box 안을 cols×rows 칸으로 나눠 칸마다 붓 자국 몇 획."""
    x0, y0, x1, y1 = box
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    dx, dy = (x1 - x0) / cols, (y1 - y0) / rows
    for r in range(rows):
        for c in range(cols):
            o = np.array([x0 + dx * (c + .5), y0 + dy * (r + .5)])
            for _ in range(5):
                a = o + rng.uniform(-.36, .16, 2) * (dx, dy)
                b = a + (np.array([rng.uniform(.3, .56) * dx, rng.uniform(-.05, .08) * dy]) if rng.random() < .5 else np.array([rng.uniform(-.12, .1) * dx, rng.uniform(.3, .56) * dy]))
                out = over(out, cut(flat(size, ink), lines(size, [tuple(a), tuple((a + b) / 2 + rng.uniform(-1, 1, 2)), tuple(b)], rng.uniform(w * .55, w))))
    return out


def seal(im, c, r):
    """붉은 지장 하나."""
    mark = cut(flat(im.size, (150, 38, 32)), poly(im.size, ell(c, r * .8, r, 12), .8))
    for k in (.4, .74):
        mark = over(mark, cut(flat(im.size, (206, 132, 112)), lines(im.size, ell(c, r * .8 * k, r * k, 12, 200, 520), .9)))
    return over(im, cut(mark, poly(im.size, ell(c, r * .8, r, 12), .8)))


@make('record-named')
def _():  # 이름 적기: 비어 있던 장마다 이름이 적히고, 이름을 옮겨 적은 종이띠가 교탁 앞으로 드리워진다
    im = load('r406/props/lectern')
    rng = np.random.default_rng(17)
    for quad in ([(188, 46), (266, 56), (238, 146), (146, 138)], [(98, 40), (174, 50), (136, 136), (56, 120)]):
        page = names((200, 240), 5, 5, (8, 8, 192, 226), rng, w=7)
        im = over(im, cut(warp(page, [(0, 0), (200, 0), (200, 240), (0, 240)], quad, im.size), im.getchannel('A')))
    strips = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for x, long, sway in ((46, 86, -3), (88, 118, 2), (160, 126, -2), (202, 100, 3), (242, 78, 2)):
        slip = over(flat((52, 260), (206, 190, 158)), cut(flat((52, 260), (150, 128, 98)), lines((52, 260), [(1, 0), (1, 260)], 3)))
        slip = seal(over(slip, names((52, 260), 1, 4, (8, 18, 46, 206), rng, w=6)), (27, 232), 12)
        y = 141 + (x - 25) * .14
        quad = [(x, y), (x + 25, y + 3.5), (x + 25 + sway, y + 3.5 + long), (x + sway, y + long + rng.uniform(-4, 4))]
        slip = warp(slip, [(0, 0), (52, 0), (52, 260), (0, 260)], quad, im.size)
        slip = cut(slip, poly(im.size, quad, .6))
        dark = cut(flat(im.size, (12, 8, 8)), both(move(slip, 4, 3).getchannel('A').filter(ImageFilter.GaussianBlur(2)).point(lambda v: round(v * .6)), im.getchannel('A')))
        fold = cut(flat(im.size, (60, 46, 36)), both(lines(im.size, [(x - 1, y + 31), (x + 26, y + 35)], 5).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v: round(v * .5)), slip.getchannel('A')))
        strips = over(strips, dark, slip, fold)
    return over(im, strips)


@make('gear-wedged')
def _():  # 톱니 멈추기: 쇠지레가 이 사이에 쐐기처럼 박혀 톱니 하나가 부러진다
    im = pad(load('r1206/props/gear'), 40)
    o = 40
    tooth = poly(im.size, [(o + 160, 24), (o + 176, 60), (o + 196, 76), (o + 217, 60), (o + 196, 20), (o + 180, 10)])
    line = rough((o + 160, 34), (o + 200, 78), 4, 3, 5)
    chip = cut(im, tooth)
    out = without(im, tooth)
    crack = path([(o + 176, 58), (o + 160, 78), (o + 150, 76)], 8, 3, 5)
    out = over(out, cut(flat(im.size, (24, 12, 8)), both(lines(im.size, crack, 3.4), out.getchannel('A'))))
    steel = cord(im.size, [(o + 234, 12), (o + 104, 134), (o + 40, 196)], (112, 116, 124), 10, .28)
    tip = cord(im.size, [(o + 234, 12), (o + 246, 9), (o + 251, 19)], (112, 116, 124), 9, .28)
    grip = cut(flat(im.size, (118, 40, 32)), lines(im.size, [(o + 222, 21), (o + 186, 56)], 10))
    mid = cut(im, poly(im.size, ell((o + 107, 118), 54, 60, 0), .5))
    ringed = without(out, poly(im.size, ell((o + 112, 118), 36, 43, 12), .5))
    front = both(ringed.getchannel('A'), poly(im.size, [(o - 40, 130), (o + 96, 130), (o + 96, 240), (o - 40, 240)], .5))
    out = over(out, tip, steel, grip, cut(ringed, front))
    return over(out, move(chip, 18, 146, 64, (o + 190, 44), .95))


def main():
    p = argparse.ArgumentParser()
    p.add_argument('names', nargs='*')
    p.add_argument('--sheet')
    a = p.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    done = []
    for n in a.names or MAKE:
        im = MAKE[n]()
        px = arr(im)
        px[..., :3] *= px[..., 3:] > .004
        px[..., 3] *= px[..., 3] > .02
        im = pic(px)
        im.save(OUT / f'{n}.webp', quality=92, method=6, exact=False)
        done.append(im)
        print(n, im.size, (OUT / f'{n}.webp').stat().st_size)
    if a.sheet:
        K.preview(done, a.sheet, 400)


if __name__ == '__main__':
    main()
