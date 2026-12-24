#!/usr/bin/env python3
"""R1814 — Dots 가 그린 슬레이어 피 이펙트(SW-2D-R1812 A~F)를 게임에 넣을 시트로 다듬는다. 원본 그림은 새로 그리거나 색을 바꾸지 않는다.

A·B 피의 검기(192×288 × 24칸)·F 큰 검기(256×384 × 24칸) → slayer-bloodwave-a/-b/-c.webp : 줄(y)마다 앞뒤로만 민다. 꼬리는 늘 뒤로 누워 있으므로 줄 단위로 밀어도 붓결이 휘지 않는다.
  1. 앞날 한가운데가 화살촉처럼 꺾인 것을 둥근 활로 펴고, 활 깊이를 --bow 로 맞춘다(칸마다 같은 양만 밀어 칸 사이가 흔들리지 않는다).
     R 에서 여덟 개가 꽃잎처럼 말리지 않고 끊어진 고리로 이어지는 깊이다.
     흰 앞날이 꺾인 자리에서 뚝 끊겨 가시처럼 보이던 것은, 앞날을 따라서만 고르게 번지게 해 매끈하게 잇는다(가운데 둘레와 앞날 가까이만, soothe).
  2. 날이 짧게 그려진 벌은 앞날 끝을 중심으로 키워 세 벌의 날 길이를 맞춘다(--zoom, 순서대로).
  3. 찢긴 꼬리는 앞날에서 멀어질수록 옅게 한다(--fade 시작 끝 남김, 칸 폭 기준). 여덟이 둘러설 때 안쪽 톱니가 박쥐 날개로 읽히지 않고 날아간 자취로 남는다.
C·D W 시전 몸 뒤·앞(224×256 × 24칸) → slayer-w-ignite-back/-front.webp : 형식만 바꾼다.
E 발밑 고리(256×128 × 16칸) → slayer-w-pool.webp : 눈높이에서 본 납작한 타원(3.2:1)을 게임 바닥의 기울기(2:1)에 맞게 세로로만 1.6배 편다.
쓰는 법: python3 scripts/r1814-dots-sheets.py <출력 폴더> <A.png … F.png 가 든 폴더>
"""
import argparse, numpy as np
from pathlib import Path
from PIL import Image

COLS, N, PX = 6, 24, .74
SLOPE = .3
SPAN = .41  # 활 깊이를 재는 자리: 가운데에서 위아래로 칸 높이의 .41

def cells(path):
    im = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    ch, cw = im.shape[0] // (N // COLS), im.shape[1] // COLS
    return [im[i // COLS * ch:i // COLS * ch + ch, i % COLS * cw:i % COLS * cw + cw] for i in range(N)]

def front(cs):
    """가득 펼쳐진 칸들(6~15)의 앞날 자리의 가운데값을 줄마다 재고, 끝은 2차식으로 잇는다."""
    CH, q = cs[0].shape[0], cs[0].shape[0] / 288  # q = A·B 칸에 견준 크기
    ys = np.arange(CH)
    e = np.full((10, CH), np.nan)
    for k, c in enumerate(cs[5:15]):
        for y in ys:
            x = np.where(c[y, :, 3] > .35)[0]
            if len(x): e[k, y] = x.max()
    have = np.where((~np.isnan(e)).sum(0) >= 8)[0]
    med = np.nanmedian(e[:, have], 0)
    # 가장자리는 들쭉날쭉하니 11줄 이동 가운데값으로 고르고, 잰 자리 밖은 양 끝 기울기를 그대로 잇는다
    pad = np.pad(med, 5, mode='edge')
    med = np.array([np.median(pad[i:i + 11]) for i in range(len(med))])
    keep = (have > CH * (.5 - SPAN)) & (have < CH * (.5 + SPAN))
    fit = np.polynomial.Polynomial.fit(have[keep], med[keep], 6)
    lo, hi = have[keep][0], have[keep][-1]
    out = fit(np.clip(ys, lo, hi))
    d = fit.deriv()
    out = np.where(ys < lo, out + d(lo) * (ys - lo), np.where(ys > hi, out + d(hi) * (ys - hi), out))
    # 6차식은 꺾인 모서리를 뭉갠다 → 가운데 둘레(칸 높이의 ±14%)는 잰 값을 그대로 쓴다. 한 칸보다 잘게 재야 가시가 남지 않는다
    mid = np.interp(ys, *rim(cs[5:15]))
    w = np.clip(1 - np.abs(ys - CH / 2) / (40 * q), 0, 1)
    return out * (1 - w) + mid * w

def rim(cs):
    """줄마다 앞날이 놓인 자리(알파 .5 를 지나는 곳, 화소보다 잘게)의 칸 사이 가운데값."""
    CH, CW = cs[0].shape[:2]; e = np.full((len(cs), CH), np.nan)
    for k, c in enumerate(cs):
        a = np.pad(c[..., 3], ((0, 0), (0, 1)))
        for y in range(CH):
            x = np.where(a[y] > .5)[0]
            if len(x): i = x.max(); e[k, y] = i + (a[y, i] - .5) / max(1e-6, a[y, i] - a[y, i + 1])
    have = np.where((~np.isnan(e)).sum(0) >= len(cs) * .8)[0]
    if not len(have): return have, have
    return have, np.convolve(np.pad(np.nanmedian(e[:, have], 0), 1, mode='edge'), (.25, .5, .25), 'valid')

def arc(bow, CW, CH):
    """앞날이 (PX, 가운데)에서 가장 앞서고 SPAN 자리에서 bow(칸 폭 기준)만큼 처지는 원호."""
    h, b = SPAN * CH, bow * CW
    r = (h * h + b * b) / (2 * b)
    y = np.clip(np.abs(np.arange(CH) - CH / 2), 0, r * .98)
    return PX * CW - (r - np.sqrt(r * r - y * y))

def ease(dx, slope):
    """가운데에서 바깥으로 갈수록 밀기가 한 줄에 slope 칸 넘게 늘지 않게 한다. 날 끝의 피 가닥이 세로로 말려 서지 않고 뒤로 누운 채 남는다."""
    out, CH = dx.copy(), len(dx); c = CH // 2
    for y in range(c + 1, CH): out[y] = out[y - 1] + np.clip(dx[y] - out[y - 1], -slope, slope)
    for y in range(c - 1, -1, -1): out[y] = out[y + 1] + np.clip(dx[y] - out[y + 1], -slope, slope)
    return np.convolve(np.pad(out, 6, mode='edge'), np.ones(13) / 13, 'valid')

def warp(c, dx):
    CH, CW = c.shape[:2]
    pre = c.copy(); pre[..., :3] *= pre[..., 3:]
    x = np.arange(CW)
    out = np.empty_like(pre)
    for y in range(CH):
        for k in range(4): out[y, :, k] = np.interp(x - dx[y], x, pre[y, :, k], left=0, right=0)
    a = out[..., 3:]
    out[..., :3] = np.where(a > 1e-4, out[..., :3] / np.maximum(a, 1e-4), 0)
    out[..., 3] = np.where(out[..., 3] < 3 / 255, 0, out[..., 3])
    return np.clip(out, 0, 1)

def soothe(c, A):
    """앞날(A) 바로 뒤의 빛을 앞날을 따라 위아래로만 고르게 한다. 가운데 둘레와 앞날에 바짝 붙은 곳만 하고 바깥 붓결은 그대로 둔다."""
    CH, CW = c.shape[:2]; q = CH / 288; x = np.arange(CW); ys = np.arange(CH)
    ease2 = lambda v: (t := np.clip(v, 0, 1)) * t * (3 - 2 * t)
    have, e = rim([c]); near = np.abs(have - CH / 2) < 40 * q
    if near.sum() > 70 * q:  # 칸마다 남은 화소 한두 개의 들쭉날쭉함도 활에 맞춘다(펼쳐진 칸만)
        c = warp(c, np.clip(np.interp(ys, have[near], (A[have] - e)[near]), -3 * q, 3 * q) * ease2((40 * q - np.abs(ys - CH / 2)) / (16 * q)))
    pre = c.copy(); pre[..., :3] *= pre[..., 3:]
    # 앞날이 곧은 줄이 되게 눕힌 판에서 위아래로 번지게 한 뒤 되돌린다
    flat = np.stack([[np.interp(x + A[y] - CW * .75, x, pre[y, :, k], left=0, right=0) for k in range(4)] for y in ys]).transpose(0, 2, 1)
    r = round(16 * q); g = np.exp(-.5 * (np.arange(-r, r + 1) / (5 * q)) ** 2); g /= g.sum()
    blur = np.stack([np.stack([np.convolve(np.pad(flat[:, i, k], r, mode='edge'), g, 'valid') for i in range(CW)], 1) for k in range(4)], -1)
    w = ease2((34 * q - np.abs(ys - CH / 2)) / (16 * q))[:, None] * ease2((12 * q - np.abs(CW * .75 - x)) / (6 * q))[None]
    flat = flat * (1 - w[..., None]) + blur * w[..., None]
    out = np.stack([[np.interp(x - A[y] + CW * .75, x, flat[y, :, k], left=0, right=0) for k in range(4)] for y in ys]).transpose(0, 2, 1)
    m = (ease2((36 * q - np.abs(ys - CH / 2)) / (2 * q))[:, None] * ease2((14 * q - np.abs(A[:, None] - x[None])) / (2 * q)))[..., None]
    out = pre * (1 - m) + out * m; a = out[..., 3:]
    out[..., :3] = np.where(a > 1e-4, out[..., :3] / np.maximum(a, 1e-4), 0)
    return np.clip(out, 0, 1)

def zoom(c, k):
    if k == 1: return c
    CH, CW = c.shape[:2]
    pre = c.copy(); pre[..., :3] *= pre[..., 3:]
    ax, ay = PX * CW, CH / 2
    im = [Image.fromarray(pre[..., i]).transform((CW, CH), Image.AFFINE, (1 / k, 0, ax - ax / k, 0, 1 / k, ay - ay / k), Image.BICUBIC) for i in range(4)]
    out = np.clip(np.stack([np.asarray(i) for i in im], -1), 0, 1); a = out[..., 3:]
    out[..., :3] = np.where(a > 1e-4, out[..., :3] / np.maximum(a, 1e-4), 0)
    return np.clip(out, 0, 1)

def sheet(cs, bow, k, tail):
    cs = [zoom(c, k) for c in cs]; CH, CW = cs[0].shape[:2]
    A = arc(bow, CW, CH); f = front(cs); dx = ease(A - f, SLOPE)
    t = np.clip((((f + dx)[:, None] - np.arange(CW)) / CW - tail[0]) / (tail[1] - tail[0]), 0, 1)
    keep = 1 - (1 - tail[2]) * t * t * (3 - 2 * t)
    out = np.zeros((N // COLS * CH, COLS * CW, 4), np.float32)
    for i, c in enumerate(cs): out[i // COLS * CH:i // COLS * CH + CH, i % COLS * CW:i % COLS * CW + CW] = np.concatenate([(w := soothe(warp(c, dx), A))[..., :3], (w[..., 3] * keep)[..., None]], -1)
    edge = 0
    for i in range(N):
        a = out[i // COLS * CH:i // COLS * CH + CH, i % COLS * CW:i % COLS * CW + CW, 3]
        edge = max(edge, a[:2].max(), a[-2:].max(), a[:, :2].max(), a[:, -2:].max())
    return out, dx, edge

def flat(path, k=1.6, cw=256, ch=128, cols=4, n=16):
    """칸 한가운데를 축으로 세로만 k 배. 알파를 곱한 채로 키워 붓끝에 검은 테가 생기지 않는다."""
    im = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    im = im.copy(); im[..., :3] *= im[..., 3:]
    out = np.zeros_like(im)
    for i in range(n):
        y, x = i // cols * ch, i % cols * cw
        c = [Image.fromarray(im[y:y + ch, x:x + cw, j]).transform((cw, ch), Image.AFFINE, (1, 0, 0, 0, 1 / k, ch / 2 - ch / 2 / k), Image.BICUBIC) for j in range(4)]
        out[y:y + ch, x:x + cw] = np.clip(np.stack([np.asarray(v) for v in c], -1), 0, 1)
    a = out[..., 3:]
    out[..., :3] = np.where(a > 1e-4, out[..., :3] / np.maximum(a, 1e-4), 0)
    return np.clip(out, 0, 1)

def save(im, p):
    if im.dtype != np.uint8: im = (im * 255 + .5).astype(np.uint8)
    Image.fromarray(im, 'RGBA').save(p, quality=90, alpha_quality=100, method=6)
    return p.stat().st_size

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('out'); ap.add_argument('src')
    ap.add_argument('--bow', type=float, default=.33); ap.add_argument('--zoom', type=float, nargs='+', default=[1, 1.14, 1.08]); ap.add_argument('--fade', type=float, nargs=3, default=[.1, .5, .2])
    ap.add_argument('--only', default='abcCDE', help='만들 것(검기는 소문자)')
    o = ap.parse_args(); out, src = Path(o.out), Path(o.src); out.mkdir(parents=True, exist_ok=True)
    for i, (k, f) in enumerate(zip('abc', 'ABF')):
        if k not in o.only: continue
        im, dx, edge = sheet(cells(src / f'{f}.png'), o.bow, o.zoom[i] if i < len(o.zoom) else 1, o.fade)
        size = save(im, out / f'slayer-bloodwave-{k}.webp')
        print(f'slayer-bloodwave-{k}.webp', '밀기', round(float(dx.min()), 1), '~', round(float(dx.max()), 1), '칸 가장자리 알파', round(float(edge), 3), size)
    for k, name in (('C', 'slayer-w-ignite-back.webp'), ('D', 'slayer-w-ignite-front.webp')):
        if k in o.only: print(name, save(np.asarray(Image.open(src / f'{k}.png').convert('RGBA')), out / name))
    if 'E' in o.only: print('slayer-w-pool.webp', save(flat(src / 'E.png'), out / 'slayer-w-pool.webp'))
