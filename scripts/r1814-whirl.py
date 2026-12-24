#!/usr/bin/env python3
"""R1814 슬레이어 R 의 굵은 회오리 시트 만들기 — Dots 가 그린 Q 회오리(assets/r585/slayer-q-tornado-back·front, 192칸 × 20)를 다듬는다.

  python3 scripts/r1814-whirl.py [출력 폴더=r96/runtime-text/assets/r1814]   → slayer-r-whirl.webp (192×150 × 20칸, 5열)

심사(8.46)의 권고: "R의 회오리는 아직 가는 S자 낙서처럼 보여요 … 수를 줄이고 하나를 더 굵게 하면 파동이 더 잘 읽혀요."
원본은 가는 띠 사이가 비어 있어, 작고 옅게 여럿이 겹치면 S 자 줄만 남는다. 새로 그리지 않고 Dots 의 붓결 그대로 세 가지만 한다.
  1. 띠를 아래로 겹겹이 내려 굵은 띠로 만든다. 아래로 갈수록 어둡고 띠와 나란한 붓털 줄이 남는다. 튄 방울은 그대로 둔다(BIG 화소보다 작은 덩이).
  2. 깔때기 안쪽을 옅은 핏빛으로 채워 몸통이 있는 소용돌이로 읽히게 한다. 뒤 띠 → 속살 → 앞 띠를 한 장에 담아 게임은 판 하나만 그린다.
  3. 세로를 SQUASH 로 눌러 낮고 굵게 하고, 색을 검기(slayer-bloodwave)와 같은 서늘한 핏빛으로 맞춘다(어두운 곳은 더 어둡게, 젖은 결은 더 밝게).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'r96/runtime-text/assets/r585'
W, N, COLS, IN_COLS = 192, 20, 5, 6
SQUASH, BIG, FOOT = .78, 260, 158           # 세로 누름, 띠로 볼 덩이의 화소 수, 피웅덩이가 시작하는 줄(두껍게 하지 않는다)
DARK, GRAIN, BRISTLE, CONTRAST = .42, .38, .2, 1.5
Y = np.arange(W)
# 깔때기의 왼끝·오른끝(스무 칸에서 잰 줄마다의 가운데값을 매끈하게)과 띠를 내리는 화소 수: 위의 넓은 띠는 굵게, 발치는 가늘게
LEFT = np.interp(Y, [10, 24, 44, 62, 80, 98, 116, 134, 150, 160], [92, 62, 34, 33, 52, 62, 68, 76, 82, 86])
RIGHT = np.interp(Y, [10, 24, 44, 62, 80, 98, 116, 134, 150, 160], [136, 160, 170, 166, 152, 146, 132, 116, 106, 102])
DROP = np.interp(Y, [0, 30, 60, 110, 150, 158, 160], [9, 11, 11, 8, 5, 3, 0])

over = lambda a, b: a + b * (1 - a[..., 3:])  # 곱한 알파끼리 겹치기

def blur1(a, k, ax):
    r = np.arange(-int(np.ceil(3 * k)), int(np.ceil(3 * k)) + 1); g = np.exp(-.5 * (r / k) ** 2); g /= g.sum(); n = len(r) // 2
    p = [(0, 0)] * a.ndim; p[ax] = (n, n); q = np.pad(a, p); out = np.zeros_like(a)
    for i, w in enumerate(g): out += w * q[tuple(slice(i, i + a.shape[ax]) if d == ax else slice(None) for d in range(a.ndim))]
    return out

def blur(a, ky, kx):
    if ky: a = blur1(a, ky, 0)
    return blur1(a, kx, 1) if kx else a

def big(m, least):
    """least 화소보다 큰 덩이만(네 방향으로 이어진 것)."""
    h, w = m.shape; seen = np.zeros((h, w), bool); keep = np.zeros((h, w), bool)
    for y, x in zip(*np.where(m)):
        if seen[y, x]: continue
        seen[y, x] = True; stack, got = [(y, x)], []
        while stack:
            v, u = stack.pop(); got.append((v, u))
            for a, b in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                if 0 <= a < h and 0 <= b < w and m[a, b] and not seen[a, b]: seen[a, b] = True; stack.append((a, b))
        if len(got) > least: keep[tuple(np.array(got).T)] = True
    return keep

def thick(a):
    m = a * (blur(big(a[..., 3] > .3, BIG).astype(np.float32), 1, 1) > .05)[..., None]; m[FOOT:] = 0
    al = m[..., 3] * .6 + blur(m[..., 3], 0, 1.2) * .4
    col = blur(m[..., :3], 1, 5) / np.maximum(blur(m[..., 3], 1, 5), 1e-3)[..., None]
    col = col * (1 - GRAIN) + np.where(m[..., 3:] > .05, m[..., :3] / np.maximum(m[..., 3:], .05), col) * GRAIN
    acc, top = np.zeros_like(a), int(np.ceil(DROP.max()))
    for s in range(top, 0, -1):
        d = np.zeros_like(a); d[s:] = np.concatenate([col * al[..., None], al[..., None]], -1)[:W - s]; d *= np.clip(DROP - s + 1, 0, 1)[:, None, None]
        d[..., :3] *= (1 - (1 - DARK) * (s / top) ** .8) * (1 + BRISTLE * np.sin(s * 2.1)); acc = over(d, acc)
    return over(a, acc)

def flesh(back, front):
    """깔때기 안쪽의 옅은 핏빛. 둘레로 갈수록 진하고, 띠가 지나는 높이는 띠의 빛을 받아 밝다."""
    mid, half = ((LEFT + RIGHT) / 2)[:, None], ((RIGHT - LEFT) / 2)[:, None]; u = np.abs(np.arange(W)[None] - mid) / np.maximum(half, 1)
    inside = np.clip((1 - u) * half / 9, 0, 1) * np.clip((Y[:, None] - 20) / 30, 0, 1) * np.clip((160 - Y[:, None]) / 8, 0, 1)
    lum = blur((back[..., 3] + front[..., 3]) * .5, 2, 12); a = inside * (.30 * (.5 + .5 * u ** 2) + .26 * lum)
    return np.stack([a * (.30 + .24 * lum), a * .02, a * .035, a], -1)

def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'r96/runtime-text/assets/r1814'
    src = [np.asarray(Image.open(SRC / f'slayer-q-tornado-{k}.webp').convert('RGBA')).astype(np.float32) / 255 for k in ('back', 'front')]
    H = round(W * SQUASH); sheet = np.zeros((H * (N // COLS), W * COLS, 4), np.float32); yy = np.arange(H) / SQUASH
    for i in range(N):
        y, x = i // IN_COLS * W, i % IN_COLS * W; layers = []
        for a in src:
            c = a[y:y + W, x:x + W].copy(); c[..., :3] *= c[..., 3:]; layers.append(thick(c))
        b, f = layers; c = over(f, over(b, flesh(b, f)))
        c = np.stack([[np.interp(yy, Y, c[:, u, k]) for k in range(4)] for u in range(W)]).transpose(2, 0, 1)
        sheet[i // COLS * H:i // COLS * H + H, i % COLS * W:i % COLS * W + W] = c
    a = sheet[..., 3:]; rgb = np.where(a > 1e-4, sheet[..., :3] / np.maximum(a, 1e-4), 0)
    v = rgb.max(-1, keepdims=True); rgb = rgb * np.clip(1 + (v - .36) * CONTRAST, .55, 1.6); wet = np.clip((v[..., 0] - .55) / .3, 0, 1)
    r, g, bl = rgb[..., 0], rgb[..., 1] * .8, rgb[..., 2]; rgb = np.stack([r, g + wet * .10, np.maximum(bl, g + .035 * r / .4) + wet * .12], -1)
    im = Image.fromarray((np.clip(np.concatenate([rgb, a], -1), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA'); p = out / 'slayer-r-whirl.webp'
    im.save(p, quality=88, method=6); print(p.name, im.size, p.stat().st_size)

if __name__ == '__main__': main()
