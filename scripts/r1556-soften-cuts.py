#!/usr/bin/env python3
"""R1556: 칸 테두리에서 일자로 잘린 몹 그림의 끝을 다듬는다(원본은 그대로 두고 assets/r1556 에 새 파일).

잘려 나간 몸은 되살릴 수 없으므로 '일자로 끊긴 선'만 없앤다.
  round  : 단단한 것·점액 — 잘린 변을 볼록한 호로 깎고 새 테두리를 원래 테두리처럼 어둡게(밝게) 한다
  ragged : 천·날개 — 끝을 들쭉날쭉 찢긴 올로 만든다
  fade   : 불꽃·연기·안개 — 서서히 옅어지게 한다
로컬에서만 쓴다(numpy). CI 검사는 결과 그림만 PIL 로 본다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

ASSETS = Path(__file__).resolve().parent.parent / 'r96/runtime-text/assets'
C = 512
# 시트: {칸: [(변, 방식, 깊이)]}
JOBS = {
    'r1452/23-first-trumpet/walk_up4': {i: [('t', 'round', 8)] for i in (0, 2)},
    'r1395/059-ep1b01-signet-remnant/atk_down6': {3: [('l', 'ragged', 40), ('r', 'ragged', 30)]},
    'r1395/097-u203-portal-void-remnant/atk_down6': {3: [('l', 'ragged', 44)]},
    'r1395/097-u203-portal-void-remnant/atk_up6': {3: [('l', 'ragged', 44), ('r', 'ragged', 36)]},
    'r1395/101-last304-rose-dew-slime/atk_side6': {3: [('r', 'round', 14)]},
    'r1395/099-last304-meadow-slime/atk_down6': {i: [('l', 'round', 10), ('r', 'round', 12)] for i in (3, 4)},
    'r1395/099-last304-meadow-slime/atk_side6': {3: [('r', 'round', 12)]},
    'r1395/099-last304-meadow-slime/atk_up6': {i: [('l', 'round', 14), ('r', 'round', 14)] for i in (3, 4)},
    'r1395/124-kair04-time-gatekeeper-02/atk_side6': {3: [('l', 'ragged', 34)]},
    'r1395/082-ep1b08-warlock-cursed-spear/atk_side6': {i: [('l', 'ragged', 34)] for i in (3, 4)},
    'r1395/121-kair04-upper-gatekeeper-49/atk_side6': {3: [('l', 'ragged', 26), ('r', 'round', 7)]},
    'r1395/456-horned-swamp-lord/death_side6': {5: [('r', 'fade', 40)]},
    'r1395/464-puppet-mist/atk_down6': {i: [('b', 'fade', 26)] for i in range(6)},
    'r1395/463-phantom-blade-replica/atk_up6': {i: [('b', 'ragged', 22)] for i in range(6)},
    'r1454/balrog/atk_up6': {i: [('t', 'fade', 40)] for i in (1, 2)},
}

# 첫 번째 나팔: 나팔 입(타원) 중심 x·y, 반지름 가로·세로. 입 밖 어깨 천의 잘린 선만 찢고, 입 테가 잘린 칸은 온전한 칸의 테로 잇는다
HORN = {
    'r1452/23-first-trumpet/atk_down6': [(221, 171.5, 79, 80.5), (222, 177, 78, 80), (246, 173, 96, 98),
                                         (247, 175, 96, 98), (222, 177, 78, 80), (221, 173, 79, 80)],
    'r1452/23-first-trumpet/walk_down4': [(298, 174, 80, 81), (223, 169, 80, 82), (195, 174, 81, 81), (218, 169.5, 80, 81.5)],
}
HORN_CUT = {'r1452/23-first-trumpet/atk_down6': (2, 3)}


def noise(n, seed):
    """0..1: 크고 작은 올이 섞인 톱니(천이 찢긴 결)."""
    g = np.random.default_rng(seed)
    out = np.zeros(n)
    for step, w in ((17, .55), (7, .3), (3, .15)):
        k = g.random(n // step + 3)
        out += w * np.interp(np.arange(n) / step, np.arange(len(k)), k)
    lo, hi = out.min(), out.max()
    return (out - lo) / max(1e-6, hi - lo)


def runs(on):
    out, s = [], None
    for i, v in enumerate(list(on) + [False]):
        if v and s is None:
            s = i
        if not v and s is not None:
            out.append((s, i - 1))
            s = None
    return out


def cut(cell, side, mode, depth, seed):
    """cell(h,w,4) 를 side 가 위로 오게 돌려 다듬고 되돌린다."""
    k = {'t': 0, 'r': 1, 'b': 2, 'l': 3}[side]
    a = np.rot90(cell, k).copy()
    al = a[..., 3].astype(float)
    rows = np.where((al > 24).any(1))[0]
    if not len(rows):
        return cell
    y0 = rows[0]
    edge = al[y0:y0 + 3].max(0) > 110
    d = np.arange(a.shape[0])[:, None] - y0
    keep = np.ones_like(al)
    for s, e in runs(edge):
        if e - s < 7:
            continue
        L = e - s + 1
        x = np.arange(a.shape[1])
        if mode == 'round':
            # 잘린 변의 양 끝을 depth 만큼 깎아 볼록하게: 가운데는 그대로
            u = np.clip((x - (s + e) / 2) / (L / 2), -1.6, 1.6)
            dep = min(depth, L * .3)
            line = dep * u * u
            m = np.clip((d - line) / 2.2, 0, 1)
            rim = np.clip(1 - (d - line - 1) / 5, 0, 1) * (np.abs(u) < 1.35)
            shade = 1 - .42 * rim * (al > 110)
            reach = np.abs(u) < 1.55
            a[..., :3] = np.where(reach[None, :, None], a[..., :3] * shade[..., None], a[..., :3]).astype(np.uint8)
            keep = np.where(reach[None, :], np.minimum(keep, m), keep)
        else:
            w = np.clip(np.minimum(x - s + 10, e + 10 - x) / 10, 0, 1)
            if mode == 'ragged':
                line = depth * (.12 + .88 * noise(a.shape[1], seed)) * w
                m = np.clip((d - line) / 3, 0, 1)
            else:
                line = depth * w
                m = np.clip(d / np.maximum(line, 1), 0, 1)
                m = m * m * (3 - 2 * m)
            keep = np.minimum(keep, np.where(w[None, :] > 0, m, 1))
    a[..., 3] = (al * keep).astype(np.uint8)
    return np.rot90(a, -k).copy()


def ell(e):
    y, x = np.mgrid[0:C, 0:C]
    return np.hypot((x - e[0]) / e[2], (y - e[1]) / e[3])


def horn(im, name):
    """나팔 입 밖 어깨 천의 일자 선은 찢고, 잘린 입 테는 0번 칸의 온전한 테를 늘려 잇는다."""
    es = HORN[name]
    src = Image.fromarray(im[:, :C])
    for i, e in enumerate(es):
        cell = im[:, i * C:(i + 1) * C].copy()
        r = ell(e)
        torn = cut(cell, 't', 'ragged', 26, 700 + i)
        out = np.where((r > 1.0)[..., None], torn, cell)
        if i in HORN_CUT.get(name, ()):
            f = es[0]
            sx, sy = f[2] / e[2], f[3] / e[3]
            t = np.asarray(src.transform((C, C), Image.AFFINE, (sx, 0, f[0] - e[0] * sx, 0, sy, f[1] - e[1] * sy), Image.BICUBIC)).astype(float)
            y0 = np.where((cell[..., 3] > 110).any(1))[0][0]
            y = np.arange(C)[:, None]
            w = np.clip((y0 + 16 - y) / 12, 0, 1) * np.clip((1.012 - r) / .02, 0, 1)
            base = out.astype(float)
            al = np.maximum(base[..., 3], 0)
            na = w * 255 + (1 - w) * al
            rgb = t[..., :3] * w[..., None] + base[..., :3] * (1 - w)[..., None]
            out = np.dstack([rgb, na]).clip(0, 255).astype(np.uint8)
        im[:, i * C:(i + 1) * C] = out
    return im


def rose(im):
    """장미이슬 슬라임 앞 공격 3·4번 칸: 위가 잘린 장미를 같은 시트 5번 칸의 온전한 장미로 바꾼다."""
    from PIL import ImageFilter
    src = im[:, 5 * C:6 * C]
    s = src.astype(int)
    pink = (s[..., 0] > s[..., 2] + 4) & (s[..., 3] > 60)
    y, x = np.mgrid[0:C, 0:C]
    pink &= (y < 308) & (y > 200) & (x > 180) & (x < 362)
    m = Image.fromarray((pink * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1))
    flower = Image.fromarray(src.copy())
    ma = np.minimum(np.asarray(m), src[..., 3])
    flower.putalpha(Image.fromarray(ma))
    for c, dx, dy in ((3, -2, -73), (4, 0, -78)):
        cell = Image.fromarray(im[:, c * C:(c + 1) * C].copy())
        layer = Image.new('RGBA', (C, C))
        layer.paste(flower, (dx, dy))
        im[:, c * C:(c + 1) * C] = np.asarray(Image.alpha_composite(cell, layer))
    return im


def collapse():
    """라우렌 붕괴 고리(6x4, 256칸): 고리 빛이 칸 테두리에서 끊긴 선을 옅게."""
    im = np.asarray(Image.open(ASSETS / 'r561/lauren/lauren-collapse.webp').convert('RGBA')).copy()
    N = 256
    v = np.arange(N)
    edge = np.clip(np.minimum(v - 12, 243 - v) / 34, 0, 1)
    edge = edge * edge * (3 - 2 * edge)
    m = np.minimum(edge[:, None], edge[None, :])
    for y in range(0, im.shape[0], N):
        for x in range(0, im.shape[1], N):
            c = im[y:y + N, x:x + N]
            c[..., 3] = (c[..., 3] * m).astype(np.uint8)
    return im


def save(im, name):
    out = ASSETS / 'r1556' / (name + '.webp')
    out.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(im).save(out, quality=90, method=4, alpha_quality=100)


def load(name):
    return np.asarray(Image.open(ASSETS / f'{name}.webp').convert('RGBA')).copy()


def main():
    for name in HORN:
        save(horn(load(name), name), name)
    name = 'r1395/101-last304-rose-dew-slime/atk_down6'
    save(rose(load(name)), name)
    for i, (name, cells) in enumerate(JOBS.items()):
        im = load(name)
        for c, ops in cells.items():
            cell = im[:, c * C:(c + 1) * C]
            for q, (side, mode, depth) in enumerate(ops):
                cell = cut(cell, side, mode, depth, 1000 + i * 40 + c * 4 + q)
            im[:, c * C:(c + 1) * C] = cell
        save(im, name)
    save(collapse(), 'r561/lauren/lauren-collapse')
    print('ok', len(JOBS) + len(HORN) + 2)


if __name__ == '__main__':
    sys.exit(main())
