#!/usr/bin/env python3
"""R2130 초승달 시트 손질(심사 지적): 오른쪽 끝에 박힌 흰 별을 양옆 날의 결로 메워 테를 둥글게 잇고, 은빛 날을 위아래 끝까지 조금 넓힌다.
  python3 scripts/r2130-ink-crescent-fix.py <Dots 원본 A.png> <나올 webp>   (원본은 건드리지 않는다)"""
import math, sys
import numpy as np
from PIL import Image
S, CX, CY = 512, 253., 245.5; H, A, C = (math.radians(v) for v in (15, 46, 8))
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float64); a[..., :3] *= a[..., 3:] / 255; out = a.copy()
def smooth(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
def fit(c):  # 별을 뺀 바깥 테로 원을 맞춘다. 거의 사라진 칸은 앞 칸의 원을 쓴다
    p = []
    for d in np.arange(-62, 62.1, 1.5):
        if abs(d) < 12: continue
        t = math.radians(d); r = next((r for r in np.arange(200, 165, -.5) if c[int(round(CY + math.sin(t) * r)), int(round(CX + math.cos(t) * r)), 3] > 120), None)
        if r: p.append((CX + math.cos(t) * r, CY + math.sin(t) * r))
    if len(p) < 45: return None
    p = np.array(p); q = np.linalg.lstsq(np.c_[2 * p, np.ones(len(p))], (p ** 2).sum(1), rcond=None)[0]; return q[0], q[1], math.sqrt(q[2] + q[0] ** 2 + q[1] ** 2)
def take(c, x, y):  # 두 방향 선형 보간
    x = np.clip(x, 0, S - 1.001); y = np.clip(y, 0, S - 1.001); i, j = x.astype(int), y.astype(int); u, v = (x - i)[..., None], (y - j)[..., None]
    return (c[j, i] * (1 - u) + c[j, i + 1] * u) * (1 - v) + (c[j + 1, i] * (1 - u) + c[j + 1, i + 1] * u) * v
Y, X = np.mgrid[0:S, 0:S].astype(float); last = (CX, CY, 186.)
for k in range(12):
    s = np.s_[k // 4 * S:k // 4 * S + S, k % 4 * S:k % 4 * S + S]; c = a[s]; last = fit(c) or last; x0, y0, R = last
    r, t = np.hypot(X - x0, Y - y0), np.arctan2(Y - y0, X - x0); at = lambda rr, tt: take(c, x0 + np.cos(tt) * rr, y0 + np.sin(tt) * rr)
    w = smooth(-C, C, t)[..., None]; pull = lambda q: np.where(q > -A, -A + (q + A) * (A - H) / (A + C), q)          # 별 바로 바깥까지의 결을 가운데로 늘여 와서(접지 않으니 꺾이지 않는다) 섞는다
    fill = at(r, pull(t)) * (1 - w) + at(r, -pull(-t)) * w; m = (smooth(A, A * .94, np.abs(t)) * smooth(R - 60, R - 34, r))[..., None]; g = c * (1 - m) + fill * m
    T = np.radians(np.arange(-60, 61.)); edge = lambda q, tt: next((v for v in np.arange(R + 9, R - 12, -.25) if take(q, np.array([x0 + math.cos(tt) * v]), np.array([y0 + math.sin(tt) * v]))[0, 3] > 120), None)
    e = [edge(g, v) for v in T]; u = [i for i, v in enumerate(e) if v and abs(v - R) < 5] or [60]; e = np.interp(np.arange(121), u, [(e[i] or R) - R for i in u]); e = np.convolve(np.pad(e, 3, 'edge'), np.ones(7) / 7, 'valid') * smooth(math.radians(60), math.radians(40), np.abs(T))   # 남은 볼록함은 원에 맞춰 편다
    rr = r + np.interp(t, T, e, 0, 0) * smooth(R - 60, R - 20, r); g = take(g, x0 + np.cos(t) * rr, y0 + np.sin(t) * rr)
    d = R + 3 - r; grow = .34 * smooth(math.radians(100), math.radians(60), np.abs(t)) * (1 - smooth(7, 34, d)) * (d > 0)   # 바깥 3~10px 의 은빛 결을 안쪽으로 늘인다(먹은 그만큼 눌린다)
    src = R + 3 - d * (1 - grow); g = take(g, x0 + np.cos(t) * src, y0 + np.sin(t) * src)
    lum = g[..., :3].sum(-1); lift = (smooth(260, 520, lum) * smooth(R - 26, R - 12, r) * smooth(math.radians(100), math.radians(70), np.abs(t)) * .3)[..., None]
    g[..., :3] += (np.array([240, 246, 255]) * g[..., 3:] / 255 - g[..., :3]) * lift
    if k > 8: g *= 1 - (.6 * smooth(math.radians(30), 0, np.abs(t)) * smooth(R - 24, R - 12, r))[..., None]                    # 먹이 걷힐 때 날도 같이 걷힌다
    out[s] = g
al = np.clip(out[..., 3:], 0, 255); out[..., :3] = np.where(al > .5, out[..., :3] * 255 / np.maximum(al, .5), 0); out[..., 3:] = al
Image.fromarray(np.clip(out + .5, 0, 255).astype('uint8')).save(sys.argv[2], 'WEBP', quality=90, alpha_quality=100, method=6)
