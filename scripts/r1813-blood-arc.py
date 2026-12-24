#!/usr/bin/env python3
"""R1813 슬레이어 R '끊어진 호' 프레임 시트(본편·탑 공용, 자체 제작).
 R1812 심사 권고 반영: 안쪽 톱니가 크고 고르게 나 박쥐 날개처럼 보이던 것을 → 얇은 날 + 길이가 제각각인 가닥(짧은 것 많고 긴 것 몇) + 구슬처럼 끊겨 떨어지는 핏방울 + 뒤로 사라지는 핏빛 결로 바꾼다.
 재료(거리장·젖은 면 셈·묶기)는 scripts/r1812-blood-sheets.py 것을 그대로 쓴다.
 python3 scripts/r1813-blood-arc.py <나갈 폴더> [a|b|glow ...]    필요: numpy numba pillow (CI 에서는 돌리지 않는다)"""
import sys, os, math, importlib.util
import numpy as np
from numba import njit, prange
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location('r1812', os.path.join(HERE, 'r1812-blood-sheets.py')); B = importlib.util.module_from_spec(_s); sys.modules['r1812'] = B; _s.loader.exec_module(B)
fbm, capsules, shade, down, over, blur, pack, sm, SS = B.fbm, B.capsules, B.shade, B.down, B.over, B.blur, B.pack, B.sm, B.SS
W, H, N = 256, 384, 24
PX, PY = .74 * W, .5 * H


@njit(parallel=True, cache=True)
def blade(W, H, S, px, py, half, depth, thick, skew, head, erode, seed, tm, lean):
    """얇은 날: 앞날은 매끈한 원호, 뒤는 낮은 물결(굵은 곳·가는 곳) 위에 드문드문 난 혀만. d 거리, e 앞날에서의 깊이, q 날을 따라간 자리"""
    d = np.empty((H, W), np.float64); e = np.empty((H, W), np.float64); q = np.empty((H, W), np.float64)
    for y in prange(H):
        v = (y / S - py) / half; av = abs(v); vc = min(1., av); arc = half / math.sin(depth)
        bow = arc * (1 - math.sqrt(1 - (vc * math.sin(depth)) ** 2)) + (av - vc) * half
        for x in range(W):
            s = px - bow + lean * v - x / S; al = v * half
            body = max(0., 1 - av ** 2.4) ** .9 * (1 + skew * v)
            w = (head - v) / .16; w = 0. if w < 0 else 1. if w > 1 else w
            c = al + s * 1.5                                                     # 결은 도는 쪽으로 눕는다
            low = fbm(al * .016 + 3., tm * .8, seed, 2)                          # 굵은 곳과 가는 곳(고르지 않게)
            gate = fbm(al * .030 + 40., tm * .6, seed + 5., 2); gate = (gate - .47) / .16; gate = 0. if gate < 0 else 1. if gate > 1 else gate
            tooth = fbm(c * .085 + 7., s * .010 + tm * 1.3, seed + 9., 3); fine = fbm(c * .24, s * .016 + tm * 2.4, seed + 13., 2)
            T = thick * body * w * (.30 + .95 * low + gate * 2.1 * max(0., tooth - .40) + .75 * max(0., fine - .52))
            n = fbm(s * .10 + tm * 1.2, al * .030, seed + 21., 3)
            a = max(-s, s - T) + (0. if T > 1.2 else (1.2 - T) * 8.); a = a if av < 1 else max(a, (av - 1) * half)
            d[y, x] = max(a + erode * (n - .30) * 30., -s) * S; e[y, x] = s; q[y, x] = v
    return d, e, q


@njit(parallel=True, cache=True)
def mist(W, H, px, py, half, depth, head, seed, tm, lean, L, k):
    """날이 지나간 자리의 핏빛 결: 앞날 뒤로 L 만큼 길게 끌리며 사라진다. 줄마다 길이가 다르다"""
    o = np.zeros((H, W, 4))
    for y in prange(H):
        v = (y + .5 - py) / half; av = abs(v)
        if av >= 1 or v > head: continue
        arc = half / math.sin(depth); bow = arc * (1 - math.sqrt(1 - (av * math.sin(depth)) ** 2)); body = (1 - av ** 2.) ** 1.1 * min(1., (head - v) / .2)
        for x in range(W):
            s = px - bow + lean * v - (x + .5)
            if s <= 0: continue
            c = v * half + s * .62; g = fbm(c * .13, s * .006 - tm * .9, seed + 60., 3); l = L * body * (.35 + 1.5 * max(0., g - .28)); u = s / max(1., l)
            if u >= 1: continue
            a = k * body * (1 - u) ** 1.5 * (.45 + 1.1 * g) * min(1., s / 3.)
            o[y, x, 0] = .62 - .28 * u; o[y, x, 1] = .018; o[y, x, 2] = .055; o[y, x, 3] = min(1., a)
    return o


def arc_frames(seed, half, depth, thick, skew, lean):
    rs = np.random.RandomState(seed); fr = []; R = half / math.sin(depth)
    lead = lambda v: PX - R * (1 - math.sqrt(1 - (min(1, abs(v)) * math.sin(depth)) ** 2)) + lean * v
    # 가닥 34: 자리는 뭉쳐 나고 길이는 짧은 것이 많고 긴 것이 드물다. 셋에 하나는 구슬로 끊긴다
    st = []
    for j in range(34):
        long = j < 9; v = float(np.clip((-.80 + 1.62 * (j + rs.uniform(.1, .9)) / 9) if long else rs.choice([-.58, -.12, .34, .66]) + rs.normal(0, .20), -.90, .92)); L = (34 + 84 * rs.rand() ** 1.3 if long else min(40., 8. + 7. / max(.1, rs.rand()))) * (1 - .40 * abs(v))
        st.append(dict(v=v, L=L, w=(1.1 + 1.9 * rs.rand() ** 1.6) * (1 + L / 150.), ph=rs.uniform(0, 6.3), k=rs.uniform(.5, 1.2), b=rs.uniform(-.16, .16), cut=rs.uniform(.40, .84), bead=rs.rand() < .38, on=rs.uniform(0, .12)))
    dr = [dict(v=rs.uniform(-.94, .94), t=rs.uniform(.08, .74), s=26 + 116 * rs.rand() ** 1.5, r=.6 + 2.9 * rs.rand() ** 2.6, up=rs.uniform(-15, 15), life=rs.uniform(.22, .46)) for _ in range(70)]
    for i in range(N):
        u = i / (N - 1); head = -.62 + 1.92 * (1 - (1 - min(1, u / .17)) ** 1.7); die = sm(.68, 1., u); er = die - .30 * (1 - die)
        d, e, q = blade(W * SS, H * SS, SS, PX, PY, half, depth, thick * (.6 + .4 * sm(.02, .22, u)) * (1 - .55 * die), skew, head, er * .62, float(seed), u, lean); C = []
        for s in st:
            on = sm(s['v'] - .02, s['v'] + .5, head) if u < .17 else 1.; L = s['L'] * on * (.30 + 1.0 * sm(.04 + s['on'], .55, u)); gone = sm(s['cut'], s['cut'] + .18, u)
            if L < 4 or gone >= 1: continue
            x0, y0 = lead(s['v']) - thick * .30 * (1 - abs(s['v']) ** 2), PY + s['v'] * half; p = None; n = 14
            for j in range(n + 1):
                f = j / n; f2 = gone + (1 - gone) * f; x = x0 - L * f2; y = y0 + math.sin(f2 * 3.1 * s['k'] - u * 7 + s['ph']) * 4.4 * f2 - (.80 - .42 * f2 + s['b']) * L * f2 * .82
                r = s['w'] * (1 - f) ** .75 * (1 - .5 * gone) + .30
                if s['bead']:                                                    # 구슬로 끊기는 가닥: 목이 가늘어지다 끊긴다
                    z = .5 + .5 * math.cos(f * 6.283 * (2.6 + L / 34.) + s['ph'] - u * 5); pinch = sm(.18, .62, u) * f; r = r * (1 - pinch) + pinch * (2.3 * z ** 2.2 * (1 - .4 * f) * min(1.2, s['w'] * .7) - .25)
                g = (x * SS, y * SS, r * SS)
                if p and (r > .12 or p[2] > .12 * SS): C.append((p[0], p[1], max(p[2], .05 * SS), g[0], g[1], max(g[2], .05 * SS)))
                p = g
        for b in dr:
            t = (u - b['t']) / b['life']
            if not 0 < t < 1 or b['v'] > head: continue
            m = 1 - (1 - t) ** 1.8; x = lead(b['v']) - 6 - b['s'] * m; y = PY + b['v'] * half - b['s'] * .52 * m + b['up'] * t; r = b['r'] * (1 - t) ** .5; l = 2.5 + 9 * (1 - t); C.append((x * SS, y * SS, r * SS, (x - l) * SS, (y - l * .55) * SS, .24 * SS))
        if C: capsules(d, np.array(C), 2.6 * SS)
        im = shade(d, e, q, SS, float(seed), u, 2.0 - .8 * die, (1. - .55 * die) * .86, 1., 0., 6.)
        # 안쪽으로 갈수록 비친다: 몸은 액체 막, 날만 꽉 차 있다
        s = np.clip(e / (thick * .95), 0, None); im[..., 3] *= (1 - .42 * np.clip(s - .22, 0, 1) ** .8).astype(np.float32)
        k = (.74 * np.clip((s - .70) / .5, 0, 1))[..., None]; lum = np.clip(im[..., :1] * 1.3 + .46, 0, 1.2); im[..., :3] = im[..., :3] * (1 - k) + np.array([.80, .035, .10]) * lum * k   # 가는 가닥·방울은 먹선에 묻혀 갈색이 된다 → 핏빛을 되돌린다
        f = over(mist(W, H, PX, PY, half, depth, head, float(seed), u, lean, 128. * (.45 + .55 * sm(.04, .4, u)), .95 * (1 - die) * (1 - .3 * u)), down(im))
        g = np.zeros_like(f); g[..., :3] = (.86, .05, .12); g[..., 3] = np.clip(blur(f[..., 3] * (np.arange(W)[None] > W * .45), 4) * .17 * (1 - .8 * die), 0, 1); fr.append(over(g, f))
    return fr


def glow_frames(fr):
    """바닥에 번지는 핏빛 24칸: 호를 칸마다 흐려 놓은 것(탑에서 가산으로 바닥에 깐다)"""
    out = []; top = 1e-6
    for f in fr: a = blur(f[..., 3].reshape(H // 4, 4, W // 4, 4).mean((1, 3)), 5); top = max(top, a.max()); out.append(a)
    for i, a in enumerate(out): g = np.zeros((H // 4, W // 4, 4)); g[..., :3] = (.78, .035, .07); g[..., 3] = np.clip(a / top * 1.12 - .07, 0, 1); out[i] = g
    return out


if __name__ == '__main__':
    out = sys.argv[1]; want = set(sys.argv[2:]); os.makedirs(out, exist_ok=True)
    if not want or 'a' in want or 'glow' in want:
        A = arc_frames(143, 170, .80, 46, .14, 4); pack(A, 6, f'{out}/slayer-r-bloodwave-a.webp', 86); pack(glow_frames(A), 6, f'{out}/slayer-r-bloodwave-glow.webp', 90)
    if not want or 'b' in want: pack(arc_frames(171, 170, .74, 40, -.20, -5), 6, f'{out}/slayer-r-bloodwave-b.webp', 86)
