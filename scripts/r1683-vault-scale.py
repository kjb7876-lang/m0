#!/usr/bin/env python3
"""R1683 '맘몬의 금고' 길 위의 장치 — 한쪽으로 기운 황동 저울(치기 전)과, 수평이 되고 동전이 쏟아진 저울(친 뒤).

근거(정본 ep1b06): "발치에 떨어진 하나를 확인한 뒤 근처의 동전들도 살펴보았다. 드러난 뒷면이 전부 똑같았다." ·
"어느 길을 골라도 마지막에는 총지배인의 이익으로 이어지게 되어 있는 알고리즘이었다." → 처음부터 한쪽으로 기운 저울, 동전은 모두 같은 얼굴이다.
  · 저울 = 게임에 있던 r406/props/judgment-scale(팔·접시·기둥을 떼어 다시 이음). 동전 = 게임에 있던 r1640/coin 의 정면 동전(둘레의 번짐은 버리고 금빛으로).
  · 두 장은 도화지와 받침 자리가 같다: 엔진이 빈 여백을 잘라 내고 남은 몸을 키에 맞추므로(map-node-r1674 fitOf) 높이가 다르면 저울이 커지거나 작아진다.
쓰는 법: python3 scripts/r1683-vault-scale.py [--sheet 보기.png]   (로컬 전용: numpy)"""
import argparse, math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'r96/runtime-text/assets'
OUT = ART / 'r1683'
SS = 3                      # 원본(371x384)의 세 배에서 만들고 줄인다
W, H, OX, OY = 1260, 1200, 36, 6   # 도화지와 저울 원본이 놓이는 자리
PIVOT = (518, 260)          # 팔이 도는 축(세 배 좌표, 원본 기준)
LEFT, RIGHT = (180, 186), (908, 490)   # 접시가 걸린 고리
PAN = (906, 926, 178, 80)   # 동전이 담기는 낮은 접시의 안쪽 타원
BRASS = np.array([1.20, 1.20, .92], np.float32)   # 원본은 거의 검은 청동이라 검은 화강암 바닥에 묻힌다. 이 방의 불빛이 붉어서 붉은 기를 덜 준다
FINAL = 480                 # 저장할 키


def shape(size, pts):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    return m


def part(im, pts):
    out = im.copy()
    a = np.asarray(im.getchannel('A')).astype(np.uint16) * np.asarray(shape(im.size, pts)).astype(np.uint16) // 255
    out.putalpha(Image.fromarray(a.astype(np.uint8)))
    return out


def scale_parts():
    im = Image.open(ART / 'r406/props/judgment-scale.webp').convert('RGBA')
    im = im.resize((im.width * SS, im.height * SS), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    a[..., :3] = np.clip(a[..., :3] * BRASS, 0, 255)
    im = Image.fromarray(a.astype(np.uint8), 'RGBA')
    w, h = im.size
    return {
        'left_pan': part(im, [(0, 168), (212, 168), (212, 210), (380, 480), (380, 700), (0, 700)]),
        'right_pan': part(im, [(872, 472), (948, 472), (960, 520), (w, 820), (w, 985), (1060, 1034), (960, 1066), (850, 1066), (788, 1040), (738, 1006), (700, 958), (694, 880), (860, 520)]),
        'left_arm': part(im, [(140, 80), (240, 90), (400, 146), (462, 178), (490, 210), (512, 222), (512, 292), (400, 296), (210, 190), (196, 170), (140, 170)]),
        'right_arm': part(im, [(552, 228), (606, 228), (700, 262), (960, 390), (948, 474), (872, 474), (860, 456), (600, 392), (552, 300)]),
        'post': part(im, [(470, 0), (610, 0), (610, 186), (598, 226), (586, 292), (590, 640), (612, 880), (720, 960), (764, 1080), (700, h), (380, h), (310, 1090), (372, 940), (470, 870), (470, 640), (488, 300), (482, 226), (476, 186)]),
    }, (w, h)


def face():
    """동전 한 닢의 정면(지름 1 로 맞춘 512px). 둘레의 번짐은 버린다"""
    sheet = Image.open(ART / 'r1640/coin.webp').convert('RGBA')
    cw, ch = sheet.width // 6, sheet.height // 4
    f = sheet.crop((5 * cw, 0, 6 * cw, ch))
    a = np.asarray(f.getchannel('A')).astype(np.float32) / 255
    solid = Image.fromarray(((a > .97) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))
    ys, xs = np.where(np.asarray(solid) > 0)
    m = np.stack([xs, ys], 1).astype(np.float64)
    c = m.mean(0)
    vals, vecs = np.linalg.eigh(np.cov((m - c).T))
    r = 2 * np.sqrt(vals)       # 타원의 두 반지름(작은 것부터)
    n = 512
    k = r / (n / 2 - 6)
    A = vecs @ np.diag(k) @ vecs.T  # 비스듬한 타원을 동그랗게 편다(돌리지는 않아 눈은 바로 있다)
    t = c - A @ np.array([n / 2, n / 2])
    rgb = f.convert('RGB').transform((n, n), Image.AFFINE, (A[0, 0], A[0, 1], t[0], A[1, 0], A[1, 1], t[1]), Image.BICUBIC)
    px = np.asarray(rgb).astype(np.float32) / 255
    lum = px @ np.array([.3, .59, .11], np.float32)
    lum = np.clip((lum - .05) / .72, 0, 1) ** .72
    dark, mid, high = np.array([.15, .09, .02]), np.array([.80, .61, .17]), np.array([1, .96, .68])
    gold = np.where(lum[..., None] < .5, dark + (mid - dark) * (lum[..., None] * 2), mid + (high - mid) * (lum[..., None] * 2 - 1))
    yy, xx = np.mgrid[0:n, 0:n]
    d = np.hypot(xx - n / 2 + .5, yy - n / 2 + .5)
    al = np.clip((n / 2 - 7 - d) / 2, 0, 1)
    return Image.fromarray((np.dstack([gold, al]) * 255).astype(np.uint8), 'RGBA')


def coin(base, d, tilt, turn, lean=0., light=1.):
    """누운 동전 한 닢. d 지름(px), tilt 세로로 눌린 비율(1 정면 ~ .2 거의 옆), turn 얼굴이 도는 각, lean 기운 각. 두께는 어두운 옆면 몇 겹"""
    n = 256
    f = base.rotate(turn, Image.BICUBIC).resize((n, n), Image.LANCZOS)
    w, h = max(3, round(d)), max(3, round(d * tilt))
    thick = max(1, round(d * .13 * math.sqrt(max(0, 1 - tilt * tilt))))
    pad = 6
    out = Image.new('RGBA', (w + pad * 2, h + thick + pad * 2))
    f = f.resize((w, h), Image.LANCZOS)
    a = f.getchannel('A')
    for i in range(thick, 0, -1):   # 옆면: 아래로 갈수록 어둡다
        v = .62 - .34 * i / thick
        side = Image.new('RGBA', f.size, (round(196 * v * light), round(146 * v * light), round(46 * v * light), 255))
        side.putalpha(a)
        out.alpha_composite(side, (pad, pad + i))
    if light != 1:
        g = np.asarray(f).astype(np.float32)
        g[..., :3] = np.clip(g[..., :3] * light, 0, 255)
        f = Image.fromarray(g.astype(np.uint8), 'RGBA')
    out.alpha_composite(f, (pad, pad))
    return out.rotate(lean, Image.BICUBIC, expand=True) if lean else out


def drop(im, c, x, y, shade=.5):
    """바닥이나 다른 동전 위에 닿은 자리에 짧은 그늘을 깔고 놓는다"""
    a = c.getchannel('A')
    s = Image.new('RGBA', c.size, (14, 9, 5, 0))
    s.putalpha(a.filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * shade)))
    px, py = round(x - c.width / 2), round(y - c.height / 2)
    im.alpha_composite(s, (px + 2, py + 5))
    im.alpha_composite(c, (px, py))


def put(im, p, dx=0, dy=0):
    layer = Image.new('RGBA', im.size)
    layer.alpha_composite(p, (0, 0)) if (OX + dx, OY + dy) == (0, 0) else layer.paste(p, (round(OX + dx), round(OY + dy)))
    im.alpha_composite(layer)


def swing(p, deg):
    """축을 가운데 두고 돌린다"""
    return p.rotate(deg, Image.BICUBIC, center=PIVOT)


def turned(pt, deg):
    a = math.radians(-deg)
    x, y = pt[0] - PIVOT[0], pt[1] - PIVOT[1]
    return PIVOT[0] + x * math.cos(a) - y * math.sin(a), PIVOT[1] + x * math.sin(a) + y * math.cos(a)


def heap(base, rng):
    """낮은 접시에 수북이 쌓인 동전. 접시 앞 테두리는 나중에 다시 덮는다"""
    im = Image.new('RGBA', (W, H))
    cx, cy, rx, ry = PAN
    cx += OX
    cy += OY
    rows = []
    for ring, (k, up) in enumerate([(.80, 0), (.60, 26), (.40, 50), (.18, 70)]):
        n = [15, 11, 7, 3][ring]
        for i in range(n):
            t = math.tau * (i + rng.uniform(-.2, .2)) / n + ring * .4
            rows.append((ring, cy + math.sin(t) * ry * k - up, cx + math.cos(t) * rx * k, t))
    rows.sort(key=lambda r: (r[0], r[1]))
    for ring, y, x, t in rows:
        c = coin(base, rng.uniform(68, 78), rng.uniform(.40, .58), rng.uniform(0, 360), rng.uniform(-24, 24), 1.0 + .1 * ring + .08 * math.sin(t + 2.4))
        drop(im, c, x, y, .6)
    return im


def lip(pan):
    """접시 앞 테두리(안쪽 타원의 아래 활 바깥)"""
    cx, cy, rx, ry = PAN
    a = np.asarray(pan.getchannel('A')).copy()
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    inside = ((xx - cx) / (rx + 3)) ** 2 + ((yy - cy) / (ry + 8)) ** 2 < 1
    a[inside | (yy < cy)] = 0
    out = pan.copy()
    out.putalpha(Image.fromarray(a))
    return out


FOOT = (300, 1128)  # 발치에 떨어진 한 닢


def before(P, base):
    rng = random.Random(1683)
    im = Image.new('RGBA', (W, H))
    for k in ('left_arm', 'right_arm', 'post', 'left_pan', 'right_pan'):
        put(im, P[k])
    im.alpha_composite(heap(base, rng))
    put(im, lip(P['right_pan']))
    drop(im, coin(base, 84, .5, 0, 0, 1.15), FOOT[0], FOOT[1] + OY)
    return im


def after(P, base):
    rng = random.Random(16831)
    im = Image.new('RGBA', (W, H))
    deg = math.degrees(math.atan2(RIGHT[1] - LEFT[1], RIGHT[0] - LEFT[0]))
    put(im, swing(P['left_arm'], deg))
    put(im, swing(P['right_arm'], deg))
    # 받침 뒤로 굴러간 것부터 앞의 것까지, 밑동 둘레에만
    # 가득 찼던 오른쪽 접시 아래에 한 무더기, 나머지는 굴러가다 멎은 것
    spots = []
    for cx, cy, rx, ry, n, gap in ((880, 1070, 170, 52, 17, 40), (540, 1050, 430, 84, 27, 92)):
        for _ in range(900):
            if len(spots) >= n:
                break
            t, k = rng.uniform(0, math.tau), math.sqrt(rng.random()) if n == 17 else rng.uniform(.78, 1.06)
            x, y = cx + math.cos(t) * rx * k, cy + math.sin(t) * ry * k
            if y > FOOT[1] or math.hypot(x + OX - FOOT[0], (y - FOOT[1]) / .55) < 96 or any(math.hypot(x - a, (y - b) / .55) < gap for a, b in spots):
                continue
            spots.append((x, y))
    back = [p for p in spots if p[1] < 1050]
    front = sorted([p for p in spots if p[1] >= 1050], key=lambda p: p[1])
    for x, y in sorted(back, key=lambda p: p[1]):
        drop(im, coin(base, rng.uniform(70, 80), rng.uniform(.44, .54), rng.uniform(-40, 40), rng.uniform(-12, 12), .92), x + OX, y + OY)
    put(im, P['post'])
    for k, ring in (('left_pan', LEFT), ('right_pan', RIGHT)):
        x, y = turned(ring, deg)
        put(im, P[k], x - ring[0], y - ring[1])
    for x, y in front:
        drop(im, coin(base, rng.uniform(74, 84), rng.uniform(.46, .56), rng.uniform(-40, 40), rng.uniform(-14, 14), rng.uniform(1.06, 1.2)), x + OX, y + OY)
    drop(im, coin(base, 84, .5, 0, 0, 1.15), FOOT[0], FOOT[1] + OY)
    return im


def finish(im):
    a = np.asarray(im).copy()
    a[a[..., 3] < 14] = 0
    im = Image.fromarray(a, 'RGBA').resize((round(W * FINAL / H), FINAL), Image.LANCZOS, reducing_gap=3)
    a = np.asarray(im).copy()
    a[a[..., 3] < 10] = 0
    return Image.fromarray(sweep(a), 'RGBA')


def sweep(a, least=12):
    """접시를 옮기며 남은 점 몇 개짜리 부스러기를 지운다"""
    h, w = a.shape[:2]
    seen = a[..., 3] < 40
    for y0, x0 in zip(*np.where(~seen)):
        if seen[y0, x0]:
            continue
        seen[y0, x0], stack, blob = True, [(y0, x0)], []
        while stack:
            y, x = stack.pop()
            blob.append((y, x))
            for v in range(max(0, y - 1), min(h, y + 2)):
                for u in range(max(0, x - 1), min(w, x + 2)):
                    if not seen[v, u]:
                        seen[v, u] = True
                        stack.append((v, u))
        if len(blob) < least:
            for y, x in blob:
                a[max(0, y - 1):y + 2, max(0, x - 1):x + 2][a[max(0, y - 1):y + 2, max(0, x - 1):x + 2, 3] < 255] = 0
    return a


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheet')
    o = ap.parse_args()
    P, _ = scale_parts()
    base = face()
    OUT.mkdir(parents=True, exist_ok=True)
    made = {'scale-tilted': finish(before(P, base)), 'scale-spilled': finish(after(P, base))}
    for k, im in made.items():
        im.save(OUT / f'{k}.webp', 'WEBP', quality=90, method=6, alpha_quality=96)
        print(k, im.size, im.getchannel('A').getbbox(), (OUT / f'{k}.webp').stat().st_size)
    if o.sheet:
        s = Image.new('RGB', (1060, 700), (66, 62, 60))
        for i, im in enumerate(made.values()):
            s.paste(im, (10 + i * 520, 10), im)
            t = im.resize((round(im.width * 130 / im.height), 130), Image.LANCZOS)
            s.paste(t, (60 + i * 520, 530), t)
        s.save(o.sheet)


if __name__ == '__main__':
    main()
