#!/usr/bin/env python3
"""R3910 사몽 각성 시트 굽기: 이미 게임에 있는 Dots 프레임 시트를 형상 열 가지의 색으로 옮기고, 끊김 없이 도는 칸으로 다시 짠다.
원본(읽기만): r585/slayer-r-aura-back·front(20칸), r585/slayer-burst-big(24칸), r1198/persona-hl-ring(24칸).
결과: assets/r3910/aura-<형상>.webp  1536×864 — 뒤 불꽃 192×192 20칸(위 세 줄, 발 = 96,168), 앞 불꽃 192×96 20칸(아래 세 줄, 발 = 96,80)
      assets/r3910/burst-<형상>.webp 1280×1920 — 솟는 물결 320×320 16칸(발 = 160,280), 퍼지는 고리 320×160 16칸(가운데 = 160,81)"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
A = os.path.join(os.path.dirname(__file__), '..', 'r96', 'runtime-text', 'assets')
OUT = os.path.join(A, 'r3910')
# 어두운 곳 → 가운데 → 밝은 곳
FORMS = {
 'hwando':   ((14, 15, 20), (138, 145, 158), (246, 243, 232)),
 'ego':      ((22, 10, 10), (190, 46, 34), (246, 240, 228)),
 'persona':  ((10, 3, 5), (142, 14, 22), (255, 104, 70)),
 'seoha':    ((8, 22, 48), (58, 152, 226), (232, 247, 255)),
 'neon':     ((4, 34, 30), (44, 204, 164), (232, 255, 244)),
 'michaela': ((52, 10, 26), (208, 46, 92), (255, 228, 236)),
 'lauren':   ((26, 12, 48), (140, 80, 214), (241, 228, 255)),
 'hunter':   ((74, 18, 6), (238, 98, 28), (255, 232, 166)),
 'slayer':   ((34, 4, 8), (204, 20, 34), (255, 206, 184)),
 'gunner':   ((8, 18, 42), (62, 124, 232), (228, 240, 255)),
}
def cells(path, cw, ch, cols, n):
    im = np.asarray(Image.open(os.path.join(A, path)).convert('RGBA')).astype(np.float32) / 255
    return [im[(i // cols) * ch:(i // cols + 1) * ch, (i % cols) * cw:(i % cols + 1) * cw].copy() for i in range(n)]
def pre(c): c = c.copy(); c[..., :3] *= c[..., 3:]; return c
def tone(cs):
    """시트 전체에서 밝기 순위를 0~1 로 편다(칸마다 따로 펴면 깜빡인다)."""
    v = np.concatenate([(c[..., 0] * .72 + c[..., 1] * .9 + c[..., 2] * .35)[c[..., 3] > .15] for c in cs])
    return np.percentile(v, 4), np.percentile(v, 99.2)
def paint(c, form, lo, hi):
    d, k, l = (np.array(x, np.float32) / 255 for x in FORMS[form])
    t = np.clip(((c[..., 0] * .72 + c[..., 1] * .9 + c[..., 2] * .35) - lo) / max(1e-3, hi - lo), 0, 1)[..., None]
    rgb = np.where(t < .5, d + (k - d) * (t / .5), k + (l - k) * np.clip((t - .5) / .5, 0, 1) ** 1.25)
    return np.concatenate([rgb, c[..., 3:]], -1)
def big(c, w, h):
    """물결은 가장자리가 또렷해야 하므로, 키운 뒤 알파를 조금 세운다."""
    p = Image.fromarray((np.clip(pre(c), 0, 1) * 255).astype(np.uint8), 'RGBA').resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 90, 0))
    q = np.asarray(p).astype(np.float32) / 255; al = np.maximum(q[..., 3:], 1e-4); rgb = np.clip(q[..., :3] / al, 0, 1)
    a = np.clip((q[..., 3:] - .04) / .9, 0, 1); return np.concatenate([rgb, a], -1)
def soft(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
def ink(c):
    """환도: 회색 물결이 회색 몹 떼에 묻혔다(심사 지적) → 속은 진한 먹으로 누르고, 빛을 받는 위쪽 가장자리만 밝은 흰 획으로. 스티커 같은 흰 테가 되지 않게 아래쪽은 옅다."""
    c = c.copy(); v = c[..., :3].mean(-1, keepdims=True); c[..., :3] = np.where(v < .8, c[..., :3] * (.18 + .55 * (v / .8) ** 2.2), c[..., :3])
    al = c[..., 3]; core = np.clip((al - .3) / .4, 0, 1); near = np.clip(soft(core, 2.1) * 3.2 - .34, 0, 1)
    wide = soft(core, 3.0); up = np.roll(wide, -3, 0) - np.roll(wide, 3, 0); light = .42 + .58 * np.clip(.5 + up * 1.6, 0, 1)
    rim = near * light * (1 - al); out = al + rim; w = np.array([.97, .955, .91], np.float32)
    rgb = (c[..., :3] * al[..., None] + w * rim[..., None]) / np.maximum(out, 1e-4)[..., None]
    return np.concatenate([rgb, out[..., None]], -1)
def edge(c, m=5):
    """칸 가장자리에 걸친 그림이 잘려 보이지 않게 마지막 몇 픽셀을 녹인다."""
    h, w = c.shape[:2]; x = np.minimum(np.arange(w), np.arange(w)[::-1]) / m; y = np.minimum(np.arange(h), np.arange(h)[::-1]) / m
    c = c.copy(); c[..., 3] *= np.clip(x, 0, 1)[None] * np.clip(y, 0, 1)[:, None]; return c
def put(S, c, x, y): S[y:y + c.shape[0], x:x + c.shape[1]] = c
def save(S, name):
    S = np.clip(S, 0, 1); S[S[..., 3] < .012] = 0
    Image.fromarray((S * 255 + .5).astype(np.uint8), 'RGBA').save(os.path.join(OUT, name), quality=84, alpha_quality=90, method=6)
def main():
    os.makedirs(OUT, exist_ok=True)
    B = cells('r585/slayer-r-aura-back.webp', 192, 192, 6, 20); F = cells('r585/slayer-r-aura-front.webp', 192, 192, 6, 20)
    U = cells('r585/slayer-burst-big.webp', 192, 192, 6, 24); R = cells('r1198/persona-hl-ring.webp', 192, 192, 6, 24)
    back, front = B, F  # 원본이 이미 이음새 없는 20칸 되풀이
    tb, tf, tu, tr = tone(back), tone(front), tone(U), tone(R)
    # 앞 불꽃은 몸 위(가운데)를 비운다: 몸 자리 알파는 .3 아래(R1369)
    x = np.abs(np.arange(192) - 96) / 96; hole = np.clip((x - .20) / .22, 0, 1); hole = .24 + .76 * hole * hole * (3 - 2 * hole)
    burst = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20, 22]; ring = [1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19]
    for form in (sys.argv[1:] or FORMS):
        S = np.zeros((864, 1536, 4), np.float32)
        for i, c in enumerate(back): put(S, edge(paint(c, form, *tb)), (i % 8) * 192, (i // 8) * 192)
        for i, c in enumerate(front):
            q = edge(paint(c, form, *tf)[88:184]); q[..., 3] *= hole[None]; put(S, q, (i % 8) * 192, 576 + (i // 8) * 96)
        save(S, f'aura-{form}.webp')
        rim = ink if form == 'hwando' else (lambda c: c)
        S = np.zeros((1920, 1280, 4), np.float32)
        for i, k in enumerate(burst): put(S, edge(rim(big(paint(U[k], form, *tu), 320, 320))), (i % 4) * 320, (i // 4) * 320)
        for i, k in enumerate(ring): put(S, edge(rim(big(paint(R[k], form, *tr), 320, 320))[72:232]), (i % 4) * 320, 1280 + (i // 4) * 160)
        save(S, f'burst-{form}.webp')
        print(form, os.path.getsize(f'{OUT}/aura-{form}.webp') // 1024, os.path.getsize(f'{OUT}/burst-{form}.webp') // 1024, 'KB')
main()
