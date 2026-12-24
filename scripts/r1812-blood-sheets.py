#!/usr/bin/env python3
"""R1812 슬레이어 피의 검기 프레임 시트 굽기 (R·W 한 벌, 자체 제작).
 걸쭉한 피를 거리장(뾰족한 초승달 + 뒤로 찢기는 가닥 + 떨어져 나간 방울)으로 만들고 젖은 면으로 빛을 계산한다. 칸마다 모양이 실제로 흐르고 찢긴다.
 python3 scripts/r1812-blood-sheets.py <나갈 폴더> [이름 ...]    필요: numpy numba pillow (CI 에서는 돌리지 않는다)"""
import sys, math, os
import numpy as np
from numba import njit, prange
from PIL import Image
SS = 3
@njit(cache=True)
def h3(i, j, k):
    n = (i * 374761393 + j * 668265263 + k * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1103515245) & 0xffffffff
    n = ((n ^ (n >> 16)) * 2654435761) & 0xffffffff
    return ((n ^ (n >> 15)) & 0xffffff) / 16777215.
@njit(cache=True)
def vn(x, y, z):
    i, j, k = math.floor(x), math.floor(y), math.floor(z)
    a, b, c = x - i, y - j, z - k
    a, b, c = a * a * (3 - 2 * a), b * b * (3 - 2 * b), c * c * (3 - 2 * c)
    i, j, k = int(i), int(j), int(k); s = 0.
    for p in range(2):
        for q in range(2):
            for r in range(2):
                s += h3(i + p, j + q, k + r) * (a if p else 1 - a) * (b if q else 1 - b) * (c if r else 1 - c)
    return s
@njit(cache=True)
def fbm(x, y, z, o):
    s = 0.; a = .5; t = 0.
    for _ in range(o):
        s += a * vn(x, y, z); t += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 5.7; z = z * 1.6 + 3.3
    return s / t
@njit(parallel=True, cache=True)
def capsules(d, C, k):
    """부드럽게 이어지는 캡슐(가닥·방울). C = x0 y0 r0 x1 y1 r1 (픽셀)"""
    H, W = d.shape
    for y in prange(H):
        for c in range(C.shape[0]):
            x0, y0, r0, x1, y1, r1 = C[c]; R = max(r0, r1) + k * 1.6
            if y < min(y0, y1) - R or y > max(y0, y1) + R: continue
            dx, dy = x1 - x0, y1 - y0; L = dx * dx + dy * dy + 1e-9
            for x in range(max(0, int(min(x0, x1) - R)), min(W, int(max(x0, x1) + R) + 1)):
                t = ((x - x0) * dx + (y - y0) * dy) / L; t = 0. if t < 0 else 1. if t > 1 else t
                v = math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t)
                a = d[y, x]; h = max(k - abs(a - v), 0.) / k; d[y, x] = min(a, v) - h * h * k * .25
@njit(parallel=True, cache=True)
def crescent(W, H, S, px, py, half, depth, thick, skew, head, tail, erode, seed, tm, lean):
    """초승달: 앞선(+x) 날은 칼처럼 매끈하고 뒤는 피 결을 따라 찢긴다. d = 거리(음수 안쪽), e = 앞날에서의 깊이, a = 날을 따라간 자리"""
    d = np.empty((H, W), np.float64); e = np.empty((H, W), np.float64); q = np.empty((H, W), np.float64)
    for y in prange(H):
        v = (y / S - py) / half; vc = min(1., abs(v)); arc = half / math.sin(depth); bow = arc * (1 - math.sqrt(1 - (vc * math.sin(depth)) ** 2)) + (abs(v) - vc) * half
        for x in range(W):
            X = x / S; av = abs(v); lead = px - bow + lean * v
            body = max(0., 1 - av ** 2.1) ** .85 * (1 + skew * v)
            w = (head - v) / .16; w = 0. if w < 0 else 1. if w > 1 else w; u = (v - tail) / .3; u = 0. if u < 0 else 1. if u > 1 else u
            s = lead - X; al = v * half; c = al + s * 1.15; grain = fbm(c * .050 + 7., s * .012 + tm * 1.5, seed, 3); fine = fbm(c * .17, s * .022 + tm * 2.6, seed + 9., 2)
            T = thick * body * w * u * (.34 + 2.3 * max(0., grain - .30) + .55 * max(0., fine - .45))
            n = fbm(s * .11 + tm * 1.2, al * .035, seed + 21., 3)
            a = max(-s, s - T) + (0. if T > 1.4 else (1.4 - T) * 8.); a = a if av < 1 else max(a, (av - 1) * half)
            d[y, x] = max(a + erode * (n - .30) * 30., -s) * S; e[y, x] = s; q[y, x] = v
    return d, e, q
@njit(parallel=True, cache=True)
def shade(d, e, q, S, seed, tm, edgew, edge, fx, fy, dome):
    """젖은 피: 거리장에서 도톰한 면을 세우고 결(진행 방향으로 길게)로 흔든 뒤 빛·반짝임·가장자리 먹선을 넣는다"""
    H, W = d.shape; h = np.zeros((H, W)); out = np.zeros((H, W, 4), np.float32)
    for y in prange(H):
        for x in range(W):
            t = -d[y, x] / S
            if t <= 0: continue
            X, Y = x / S, y / S; a = X * fx + Y * fy; b = -X * fy + Y * fx
            g = fbm(e[y, x] * .19 - q[y, x] * 1.6, q[y, x] * 3.4 - tm * 3.2, seed + 40., 4) if edge > 0 else fbm(a * .045 + tm * 2.4, b * .20, seed + 40., 4); k = min(1., t / dome)
            h[y, x] = dome * math.sqrt(k * (2 - k)) * (.55 + .95 * g)
    for y in prange(1, H - 1):
        for x in range(1, W - 1):
            t = -d[y, x] / S
            cov = t * S + .5; cov = 0. if cov < 0 else 1. if cov > 1 else cov
            if cov <= 0: continue
            nx = -(h[y, x + 1] - h[y, x - 1]) * .5 * S * 1.25; ny = -(h[y + 1, x] - h[y - 1, x]) * .5 * S * 1.25; L = math.sqrt(nx * nx + ny * ny + 1)
            nx /= L; ny /= L; nz = 1 / L
            dif = nx * -.42 + ny * -.62 + nz * .66; dif = max(0., dif); hx, hy, hz = -.30, -.46, .835; sp = max(0., nx * hx + ny * hy + nz * hz) ** 46
            sp2 = max(0., nx * .50 + ny * .40 + nz * .77) ** 14
            m = min(1., h[y, x] / dome); v = .16 + .74 * dif * (.35 + .65 * m)
            if edge > 0: v *= .50 + .62 * math.exp(-max(0., e[y, x]) / 15.)      # 뒤로 갈수록 검붉게 식는다
            r = .115 + .98 * v ** 1.12; gg = .002 + .085 * v * v; bb = .012 + .17 * v * v + .02 * v
            r += .16 * sp2; gg += .012 * sp2; bb += .035 * sp2
            sp = min(1., sp * 1.15); r += (1. - r) * sp * .95; gg += (.80 - gg) * sp * .85; bb += (.82 - bb) * sp * .85
            if edge > 0:            # 칼날: 가장 앞은 은백, 안쪽으로 달아오른 진홍
                s = e[y, x]; w = math.exp(-max(0., s) / edgew) * edge; w2 = math.exp(-max(0., s) / (edgew * 3.2)) * edge
                r += (1.0 - r) * w2 * .85; gg += (.20 - gg) * w2 * .70; bb += (.27 - bb) * w2 * .70
                r += (1.0 - r) * w; gg += (.93 - gg) * w; bb += (.95 - bb) * w
            ink = min(1., t / 1.15); ink = .30 + .70 * ink
            if edge > 0: ink = max(ink, math.exp(-max(0., e[y, x]) / 2.2) * edge)
            out[y, x, 0] = min(1., max(0., r * ink)); out[y, x, 1] = min(1., max(0., gg * ink)); out[y, x, 2] = min(1., max(0., bb * ink)); out[y, x, 3] = cov
    return out
def down(im):
    H, W, _ = im.shape; a = im[..., 3:]; p = np.concatenate([im[..., :3] * a, a], -1).reshape(H // SS, SS, W // SS, SS, 4).mean((1, 3)); al = p[..., 3:]
    return np.concatenate([np.where(al > 1e-4, p[..., :3] / np.maximum(al, 1e-4), 0), al], -1)
def over(b, t):
    a = t[..., 3:] + b[..., 3:] * (1 - t[..., 3:]); c = t[..., :3] * t[..., 3:] + b[..., :3] * b[..., 3:] * (1 - t[..., 3:]); return np.concatenate([np.where(a > 1e-4, c / np.maximum(a, 1e-4), 0), a], -1)
def blur(a, r):
    k = np.exp(-.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum()
    for ax in (0, 1): a = np.apply_along_axis(lambda m: np.convolve(m, k, 'same'), ax, a)
    return a
def halo(im, r, col, k):
    """날이 달아오른 은은한 핏빛: 그림 바깥으로만 얇게"""
    a = blur(im[..., 3], r) * k; g = np.zeros_like(im); g[..., :3] = col; g[..., 3] = np.clip(a, 0, 1); return over(g, im)
def pack(fr, cols, path, q=88):
    h, w, _ = fr[0].shape; rows = -(-len(fr) // cols); S = np.zeros((rows * h, cols * w, 4))
    for i, f in enumerate(fr):
        f = f.copy(); f[..., 3][f[..., 3] < 16 / 255] = 0; m = np.minimum(1, np.minimum.outer(np.minimum(np.arange(h), np.arange(h)[::-1]) / 5, np.minimum(np.arange(w), np.arange(w)[::-1]) / 5)); f[..., 3] *= m; S[i // cols * h:(i // cols + 1) * h, i % cols * w:(i % cols + 1) * w] = f
    S[S[..., 3] == 0] = 0; Image.fromarray((np.clip(S, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(path, quality=q, method=6, exact=False); print(os.path.basename(path), S.shape[1], S.shape[0], os.path.getsize(path))
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., (x - a) / (b - a))))
def wave(seed, half, depth, thick, skew, lean, twin, pull=1., rim=1., glow=.34):
    """날아가는 검기 24칸: 0~4 한쪽 끝에서 그어지며 태어남 → 흐르며 찢김 → 17부터 날이 토막 나고 방울로 흩어짐.
    pull = 뒤로 끌리는 가닥·방울 길이, rim = 앞날의 은백 세기, glow = 바깥 핏빛 번짐"""
    W, H, N = 192, 288, 24; px, py = .74 * W, .5 * H; rs = np.random.RandomState(seed); fr = []
    st = [dict(v=v, L=rs.uniform(22, 74) * (1 - .35 * abs(v)), w=rs.uniform(1.0, 3.3), ph=rs.uniform(0, 6.3), k=rs.uniform(.6, 1.3), b=rs.uniform(-.16, .16), cut=rs.uniform(.50, .86)) for v in np.linspace(-.80, .90, 13) + rs.uniform(-.06, .06, 13)]
    dr = [dict(v=rs.uniform(-.92, .92), t=rs.uniform(.12, .70), s=rs.uniform(45, 120), r=rs.uniform(.9, 3.0) * (1 if rs.rand() < .75 else 1.35), up=rs.uniform(-16, 16), life=rs.uniform(.26, .46)) for _ in range(46)]
    arc = half / math.sin(depth); lead = lambda v: px - arc * (1 - math.sqrt(1 - (min(1, abs(v)) * math.sin(depth)) ** 2)) + lean * v
    for i in range(N):
        u = i / (N - 1); head = -.62 + 1.92 * (1 - (1 - min(1, u / .17)) ** 1.7); tail = -1.4 + 1.1 * sm(.80, 1.02, u) * 0; die = sm(.66, 1., u); er = die * 1.0 - .30 * (1 - die)
        d, e, q = crescent(W * SS, H * SS, SS, px, py, half, depth, thick * (.55 + .45 * sm(.02, .22, u)) * (1 - .62 * die), skew, head, tail, er * .62, seed * 1., u, lean); C = []
        for s in st:                                             # 뒤로 끌리는 피 가닥
            on = sm(s['v'] - .02, s['v'] + .5, head) if u < .17 else 1.; L = s['L'] * pull * on * (.35 + .95 * sm(.05, .55, u)); gone = sm(s['cut'], s['cut'] + .16, u)
            if L < 4 or gone >= 1: continue
            x0, y0 = lead(s['v']) - thick * .42 * (1 - abs(s['v']) ** 2), py + s['v'] * half; p = None; n = 9
            for j in range(n + 1):
                f = j / n; f2 = gone + (1 - gone) * f; x = x0 - L * f2; y = y0 + math.sin(f2 * 3.4 * s['k'] - u * 8 + s['ph']) * 4.6 * f2 - (.95 - .5 * f2 + s['b']) * L * f2; r = s['w'] * (1 - f) ** .8 * (1 - .5 * gone) + .34 + (.9 if j == n else 0) * (1 - gone); g = (x * SS, y * SS, r * SS)
                if p: C.append(p + g)
                p = g
        for b in dr:                                             # 떨어져 나간 방울: 뒤로 처지며 작아진다
            t = (u - b['t']) / b['life']
            if not 0 < t < 1 or b['v'] > head: continue
            x = lead(b['v']) - 8 - b['s'] * pull * (1 - (1 - t) ** 1.8); y = py + b['v'] * half - b['s'] * pull * .62 * (1 - (1 - t) ** 1.8) + b['up'] * t; r = b['r'] * (1 - t) ** .55; l = 3 + 8 * (1 - t); C.append((x * SS, y * SS, r * SS, (x - l) * SS, (y - l * .6) * SS, .30 * SS))
        if C: capsules(d, np.array([[c[0], c[1], c[2], c[3], c[4], c[5]] for c in C]), 3.2 * SS)
        im = shade(d, e, q, SS, seed * 1., u, 1.7 - .7 * die, (1. - .55 * die) * rim, 1., 0., 7.)
        if twin:                                                 # 둘째 벌: 한 박자 늦은 얇은 날이 뒤에 겹친다
            d2, e2, q2 = crescent(W * SS, H * SS, SS, px - 30 - 10 * u, py + 4, half * .78, depth * .96, thick * .42 * (1 - die), -skew, head - .35, -1.4, er * .62, seed + 5., u, -lean)
            im = over(shade(d2, e2, q2, SS, seed + 5., u, 1.4, .8 * (1 - die), 1., 0., 4.), im)
        f = down(im); fr.append(halo(f, 5, (.80, .03, .09), glow * (1 - .8 * die)))
    return fr
def tube(C, pts, back, split):
    for (a, b) in zip(pts[:-1], pts[1:]):
        if (a[3] + b[3] < 0) == back or not split: C.append((a[0] * SS, a[1] * SS, a[2] * SS, b[0] * SS, b[1] * SS, b[2] * SS))
@njit(parallel=True, cache=True)
def wrap(W, H, S, cx, cy, back, B, seed, tm):
    """몸을 감아 오르는 검기 띠: 화면 점을 원뿔 둘레의 (각, 높이)로 되돌려 띠를 놓는다. 윗날은 매끈하고 아래는 흘러내리며 찢긴다"""
    d = np.full((H, W), 1e3); e = np.zeros((H, W)); q = np.zeros((H, W))
    for y in prange(H):
        for x in range(W):
            X = x / S - cx; Y = y / S - cy; z = -Y; ok = True; R = 1.; th = 0.
            for _ in range(6):
                R = 60. - .235 * max(0., min(185., z)); c = X / R
                if abs(c) >= 1: ok = False; break
                th = math.acos(c); sn = math.sin(th); z = -Y + (-1 if back else 1) * R * sn * .5
            if not ok: continue
            if back: th = -th
            for i in range(B.shape[0]):
                a0, span, hd, tl, thick, z0, rise = B[i]
                for k in range(-1, 4):
                    f = th + 2 * math.pi * k - a0; u = f / span
                    if u < -.02 or u > 1.02: continue
                    lead = z0 + rise * max(0., u) ** 1.12; s = lead - z; al = f * R; c = al + s * .9; g = fbm(c * .055, s * .014 + tm * 1.3, seed + i * 7., 3); fi = fbm(c * .20, s * .02 + tm * 2.2, seed + 9. + i, 2)
                    w = (hd - u) / .20; w = 0. if w < 0 else 1. if w > 1 else w; v = (u - tl) / .34; v = 0. if v < 0 else 1. if v > 1 else v
                    T = thick * w ** .8 * v * (.36 + 2.1 * max(0., g - .30) + .5 * max(0., fi - .45)); t = max(-s, s - T) + (0. if T > 1.4 else (1.4 - T) * 8.); t *= S * .93
                    if t < d[y, x]: d[y, x] = t; e[y, x] = s; q[y, x] = u * 2.2 + i
    return d, e, q
def ignite():
    """W 시전 24칸: 검기 띠 두 줄이 발밑에서 몸을 감아 칼 높이까지 치솟고 → 핏빛 가시가 왕관처럼 터진 뒤 방울져 떨어진다. 몸 뒤·앞 두 장"""
    W, H, N = 224, 256, 24; cx, cy = .5 * W, .82 * H; rs = np.random.RandomState(77); out = ([], [])
    sp = [dict(a=j * 2 * math.pi / 20 + rs.uniform(-.13, .13), L=rs.uniform(30, 96), w=rs.uniform(1.9, 4.2), d=rs.uniform(0, .07), o=rs.uniform(24, 46)) for j in range(20)]
    dr = [dict(a=rs.uniform(0, 6.283), v=rs.uniform(46, 118), z=rs.uniform(110, 250), t=rs.uniform(.36, .52), r=rs.uniform(1.0, 3.1)) for _ in range(54)]
    pr = lambda r, a, z: (cx + r * math.cos(a), cy + r * math.sin(a) * .5 - z)
    for i in range(N):
        u = i / (N - 1); hd = -.02 + 1.30 * sm(-.12, .44, u); tl = -.36 + 1.42 * sm(.14, .62, u); rise = 168.; fl = math.exp(-((u - .38) / .07) ** 2); die = sm(.40, .62, u)
        B = np.array([[-.5 + u * 1.5, 7.6, hd, tl, 25. * (1 - .55 * die), 4., rise], [-.5 + math.pi + u * 1.5, 6.6, hd - .06, tl - .03, 17. * (1 - .55 * die), 0., rise * .86]])
        for back in (True, False):
            C = []
            for b in sp:                                         # 가시 왕관: 안에서 밖으로 휘며 솟았다가 뿌리부터 마른다
                t = (u - .33 - b['d']) / .40
                if 0 < t < 1:
                    k = 1 - (1 - min(1, t / .32)) ** 2.4; g = sm(.42, 1, t); P = []
                    for j in range(9):
                        f = g + (k - g) * j / 8 if k > g else k; x, y = pr(30 + b['o'] * f ** .8, b['a'] + .22 * f, b['L'] * f ** 1.5 * (1 - .25 * g)); P.append((x, y, b['w'] * (1 - j / 8) ** .9 * (1 - g * .55) + .22, math.sin(b['a'])))
                    if k > g + .05: tube(C, P, back, True)
            for b in dr:
                t = (u - b['t']) * .8
                if t > 0:
                    z = 22 + b['z'] * t - 420 * t * t; R = 18 + b['v'] * t
                    if z > 0: x, y = pr(R, b['a'], z); vz = b['z'] - 840 * t; vx = b['v'] * math.cos(b['a']); n = math.hypot(vx, vz) + 1; l = 7; r = b['r'] * (1 - .35 * t); tube(C, [(x, y, r, math.sin(b['a'])), (x - vx / n * l, y + vz / n * l, .3, math.sin(b['a']))], back, True)
                    else:
                        t0 = (b['z'] + math.sqrt(b['z'] ** 2 + 4 * 420 * 22)) / 840; g = (t - t0) / .16
                        if g < 1: x, y = pr(18 + b['v'] * t0, b['a'], 0); r = b['r'] * (1 - g) * .8; tube(C, [(x - 1.7 * r, y, r * .5, math.sin(b['a'])), (x + 1.7 * r, y, r * .5, math.sin(b['a']))], back, True)
            d, e, q = wrap(W * SS, H * SS, SS, cx, cy, back, B, 7., u); f = down(shade(d, e, q, SS, 7., u, 1.7 + 1.6 * fl, 1. - .5 * die, 1., 0., 5.5))
            if C: d = np.full((H * SS, W * SS), 1e3); capsules(d, np.array(C), 1.8 * SS); f = over(f, down(shade(d, d, d, SS, 7., u * 1.5, 1., 0., .35, -.94, 3.6)))
            out[0 if back else 1].append(halo(f, 5, (.80, .03, .09), (.34 + .4 * fl) * (1 - sm(.6, .95, u))))
    return out
def pool():
    """W 지속 16칸 고리: 발밑 핏물 고리가 소용돌이치며 가시처럼 끝이 튄다(바닥, 가로세로 2:1)"""
    W, H, N = 256, 128, 16; y, x = np.mgrid[0:H * SS, 0:W * SS]; X = (x + .5) / SS - W / 2; Y = ((y + .5) / SS - H / 2) * 2; R = np.hypot(X, Y); A = np.arctan2(Y, X); fr = []
    for i in range(N):
        t = i / N * 2 * math.pi; d = np.full(R.shape, 1e3)
        for arm in range(3):                                     # 세 갈래 소용돌이: 한 바퀴의 1/3 을 돌면 처음 모양
            a0 = arm * 2 * math.pi / 3 + t / 3; u = np.mod(A - a0, 2 * math.pi) / (2 * math.pi); rad = 92 - 26 * u + 3.2 * np.sin(A * 5 + t); wd = 9.5 * np.sin(np.pi * np.clip(u * 1.08, 0, 1)) ** .7 * (.75 + .30 * np.sin(A * 9 - 2 * t + arm * 2.1)); d = np.minimum(d, np.where(u < .93, np.abs(R - rad) - wd, 1e3))
        C = []
        for j in range(15):                                      # 고리에서 튀는 짧은 가시와 방울
            a = j * 2 * math.pi / 15 + t / 3 * 0 + .1 * math.sin(j * 3.1); p = (i / N + j * .381966) % 1; L = 21 * math.sin(math.pi * p); r0, r1 = 84, 88 + L; w = 2.9 * math.sin(math.pi * p)
            if w > .3: C.append(((W / 2 + r0 * math.cos(a)) * SS, (H / 2 + r0 * math.sin(a) / 2) * SS, w * SS, (W / 2 + r1 * math.cos(a)) * SS, (H / 2 + r1 * math.sin(a) / 2 - L * .45) * SS, .3 * SS))
        d = d * SS * .62; capsules(d, np.array(C), 3. * SS); f = down(shade(d, d, d, SS, 3., 0., 1., 0., 1., 0., 4.6)); fr.append(halo(f, 4, (.62, .02, .07), .42))
    return fr
if __name__ == '__main__':
    out = sys.argv[1]; want = set(sys.argv[2:]); os.makedirs(out, exist_ok=True); go = lambda n: not want or n in want
    if go('a'): pack(wave(11, 128, 1.16, 46, .20, 4, False), 6, f'{out}/slayer-bloodwave-a.webp')
    if go('b'): pack(wave(29, 128, 1.05, 34, .26, -3, True), 6, f'{out}/slayer-bloodwave-b.webp')
    # R 의 고리용: 활이 얕고 두꺼우며 가닥이 짧은 '끊어진 호'(손그림). 옆으로 여덟이 서도 꽃잎처럼 말리지 않는다
    if go('arc-a'): pack(wave(43, 128, .78, 56, .16, 3, False, .5, .62, .16), 6, f'{out}/slayer-r-bloodwave-a.webp')
    if go('arc-b'): pack(wave(61, 128, .72, 50, -.18, -4, False, .55, .62, .16), 6, f'{out}/slayer-r-bloodwave-b.webp')
    if go('ignite'):
        b, f = ignite(); pack(b, 6, f'{out}/slayer-w-ignite-back.webp'); pack(f, 6, f'{out}/slayer-w-ignite-front.webp')
    if go('pool'): pack(pool(), 4, f'{out}/slayer-w-pool.webp')
