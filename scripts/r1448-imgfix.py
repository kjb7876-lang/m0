#!/usr/bin/env python3
"""R1448 미달 2D 몹 시트 직접 손질(사용자 12-08 "2,3,4 페이블로 적극개선") — Dots SW-2D-SAMONG9 1차 시트 가운데 7분야 8.7 미달분을
Dots r2 를 기다리지 않고 이미지 처리로 고쳐 apply 스크립트가 읽는 이름(…_r2.png)으로 내놓는다(PIL 만).
사용: python3 scripts/r1448-imgfix.py <SAMONG9 원본 폴더(src/NN, src2/S2-*)> <out 1394 폴더> <out 1395 폴더> [번호…]
 1부(표 번호 = Dots 번호+14): 02→16 총 든 팔을 앞으로 겨눔, 04→18 덩치 넓힘(투구 반사점은 r1394 apply 쪽), 07→21 위·아래를 옆 그림 비스듬히, 11→25 가면 얼굴 1.3배.
 2부(R1395 표 202~213 미달 9종): 어두운 바닥에서 읽히게 명암 폭·밝은 테·강조색 하나·덩치.
그 뒤 r1394-samong-apply.py / r1395-redesign-apply.py 의 기존 FIX(tidy·rim2 등)가 이어서 탄다."""
import os, sys, glob, math, colorsys
from PIL import Image, ImageFilter, ImageChops, ImageDraw, ImageEnhance

C, FOOT, CX = 512, 488, 256
def cells(im): im = im.convert('RGBA'); return [im.crop((i * C, 0, i * C + C, C)) for i in range(im.width // C)]
def join(cs):
    o = Image.new('RGBA', (C * len(cs), C), (0, 0, 0, 0))
    for i, c in enumerate(cs): o.paste(c, (i * C, 0))
    return o
def amask(c, th=40): return c.getchannel('A').point(lambda v: 255 if v > th else 0)
def seat(c, foot=FOOT, cx=None):
    """몸 아래 끝을 발 줄에, (cx 주면) 가로 가운데를 cx 에."""
    bb = amask(c).getbbox()
    if not bb: return c
    dx = 0 if cx is None else int(cx - (bb[0] + bb[2]) / 2); n = Image.new('RGBA', c.size, (0, 0, 0, 0)); n.alpha_composite(c, (max(-bb[0], min(C - bb[2], dx)), 0) if False else (0, 0))
    n = Image.new('RGBA', (C * 3, C * 3), (0, 0, 0, 0)); n.alpha_composite(c, (C + dx, C + foot + 1 - bb[3])); return n.crop((C, C, 2 * C, 2 * C))
def widen(c, kx, ky=1.0):
    """발 줄·가로 가운데 고정으로 kx(가로)·ky(세로) 배."""
    bb = amask(c).getbbox()
    if not bb: return c
    s = c.resize((round(C * kx), round(C * ky)), Image.LANCZOS); n = Image.new('RGBA', (C * 3, C * 3), (0, 0, 0, 0))
    n.alpha_composite(s, (round(C + CX - CX * kx), round(C + bb[3] - bb[3] * ky))); return n.crop((C, C, 2 * C, 2 * C))
def gold_center(c, box=None):
    px = c.load(); xs = ys = n = 0; x0, y0, x1, y1 = box or (0, 0, C, C)
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b, a = px[x, y]
            if a > 150 and r - b > 45 and r > 120 and r >= g > b: xs += x; ys += y; n += 1
    return (xs / n, ys / n) if n > 12 else None

def biggest(c, keep=.1):
    """칸에서 가장 큰 덩어리와 그 10% 넘는 덩어리만 남긴다(몸 아래 떨어진 조각·이웃 칸 조각 지움)."""
    a = c.getchannel('A').point(lambda v: 255 if v > 20 else 0); m = a.filter(ImageFilter.MaxFilter(9)); comps = []
    for y in range(0, C, 2):
        for x in range(0, C, 2):
            if m.getpixel((x, y)) != 255: continue
            v = 1 + len(comps) % 250; ImageDraw.floodfill(m, (x, y), v); comps.append(v)
    if len(comps) < 2: return c
    hist = m.histogram(); big = max(comps, key=lambda v: hist[v]); drop = {v for v in comps if v != big and hist[v] < hist[big] * keep}
    if not drop: return c
    c = c.copy(); c.putalpha(ImageChops.subtract(c.getchannel('A'), m.point(lambda q: 255 if q in drop else 0))); return c
def band_tint(c, y0, y1, col, k=.55, lo=40, hi=190):
    """몸 키의 y0~y1 띠(허리 아래 천·치마 갑옷)에서 중간 명도 픽셀을 col 로 — 옛 그림의 붉은 천."""
    bb = amask(c).getbbox()
    if not bb: return c
    h = bb[3] - bb[1]; L = c.convert('L'); m = L.point(lambda v: 255 if lo < v < hi else 0); lim = Image.new('L', c.size, 0)
    lim.paste(255, (0, bb[1] + int(h * y0), C, bb[1] + int(h * y1))); lim = lim.filter(ImageFilter.GaussianBlur(8))
    m = ImageChops.multiply(m, lim).filter(ImageFilter.GaussianBlur(1.5))
    t = Image.merge('RGB', tuple(L.point(lambda v, cc=cc: min(255, int(v * cc / 120))) for cc in col))
    rgb = Image.composite(t, c.convert('RGB'), m.point(lambda v: int(v * k))); rgb.putalpha(c.getchannel('A')); return rgb
def shrink_top(c, k=.76, fade=14):
    """칸 위 끝에서 잘린 그림(204 아래 방향): 발 줄 고정으로 k 배 줄이고 잘린 윗변을 fade px 에 걸쳐 흐리게."""
    c = biggest(c); bb = amask(c).getbbox()
    if not bb: return c
    c = widen(c, k, k); bb = amask(c).getbbox(); g = Image.new('L', (C, C), 255); d = ImageDraw.Draw(g)
    for i in range(fade): d.line([(0, bb[1] + i), (C, bb[1] + i)], fill=int(255 * i / fade))
    d.rectangle((0, 0, C, bb[1]), fill=0); c.putalpha(ImageChops.multiply(c.getchannel('A'), g)); return c
# ───────── 02 다음 자리를 노리는 사격: 옆 대기·걷기·피격 칸의 늘어뜨린 총팔을 지우고, 공격 칸의 뻗은 총팔을 비스듬히 겨눈 자세로 단다
def arm_piece(atk_cell):
    e = gold_center(atk_cell, (260, 200, 320, 260)) or (283, 232)
    box = (int(e[0]) - 14, int(e[1]) - 30, 400, int(e[1]) + 22); p = atk_cell.crop(box)
    # 왼쪽(망토 쪽) 가장자리는 부드럽게, 아래쪽 망토 조각은 뺀다
    m = Image.new('L', p.size, 255); d = ImageDraw.Draw(m); d.rectangle((0, 0, 5, p.height), fill=0); d.polygon([(0, p.height), (0, 44), (26, p.height)], fill=0)
    m = m.filter(ImageFilter.GaussianBlur(2)); p.putalpha(ImageChops.multiply(p.getchannel('A'), m))
    return p, (e[0] - box[0], e[1] - box[1])
def aim_arm(cell, arm, pivot, deg, k=1.18):
    e = gold_center(cell, (250, 230, 340, 330))
    if not e: return cell
    a = cell.getchannel('A'); hard = a.point(lambda v: 255 if v > 60 else 0)
    # 늘어뜨린 팔 = 휘장 아래·오른쪽에서 몸통 덩어리(열림 연산) 밖으로 나온 것
    body = hard.filter(ImageFilter.MinFilter(25)).filter(ImageFilter.MaxFilter(29))
    out = ImageChops.subtract(hard, body); lim = Image.new('L', (C, C), 0); ImageDraw.Draw(lim).polygon([(e[0] - 6, e[1] + 4), (C, e[1] - 30), (C, e[1] + 140), (e[0] + 6, e[1] + 140)], fill=255)
    kill = ImageChops.multiply(out, lim).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    c = cell.copy(); c.putalpha(ImageChops.subtract(a, kill))
    s = arm.resize((round(arm.width * k), round(arm.height * k)), Image.LANCZOS); pv = (pivot[0] * k, pivot[1] * k)
    big = Image.new('RGBA', (C * 2, C * 2), (0, 0, 0, 0)); big.alpha_composite(s, (round(C - pv[0]), round(C - pv[1])))
    big = big.rotate(-deg, resample=Image.BICUBIC, center=(C, C))
    lay = Image.new('RGBA', (C, C), (0, 0, 0, 0)); lay.alpha_composite(big, (round(e[0] - C), round(e[1] - C))) if False else None
    lay = big.crop((round(C - e[0]), round(C - e[1]), round(C - e[0]) + C, round(C - e[1]) + C))
    c.alpha_composite(lay); return c
def fix02(sheets):
    arm, pv = arm_piece(cells(sheets['atk_side'])[2])
    for key, degs in (('idle_side', (20, 21, 22, 21)), ('walk_side', (20, 23, 20, 17, 20, 23)), ('hit_side', (8, 14, 20))):
        sheets[key] = join([aim_arm(c, arm, pv, dg) for c, dg in zip(cells(sheets[key]), degs)])
    return sheets

# ───────── 04 다시 일으켜 세워진 도전자: 가로 1.2배(발·가운데 고정) + 투구 차가운 반사점
def fix04(sheets):
    for k in sheets: sheets[k] = join([widen(c, 1.32 if k == 'walk_up' else 1.22) for c in cells(sheets[k])])  # 투구 반사점은 apply 의 helm_glint(녹슨 밧줄 색 입힌 뒤)
    return sheets

# ───────── 07 폭격기억 사이보그 사냥개: 위·아래 시트(정면 정투영 = 선 사람처럼 읽힘)를 옆 그림을 비스듬히 틀어 만든다
def tilt(c, deg, kx=.9, k=.94):
    c = biggest(c); bb = amask(c, 20).getbbox()
    if not bb: return c
    s = c.crop(bb); big = Image.new('RGBA', (C * 2, C * 2), (0, 0, 0, 0)); big.alpha_composite(s, (C - s.width // 2, C - s.height // 2))
    big = big.rotate(deg, resample=Image.BICUBIC); big = big.resize((round(C * 2 * kx * k), round(C * 2 * k)), Image.LANCZOS)
    b2 = amask(big, 20).getbbox(); s = big.crop(b2); n = Image.new('RGBA', (C, C), (0, 0, 0, 0))
    n.alpha_composite(s, (max(0, CX - s.width // 2), FOOT + 1 - s.height)); return n
def amber_eye(c, col=(255, 190, 64)):
    """QA 1차(8.66): 원화의 호박색 눈이 게임 크기에서 안 읽힘 → 있던 눈 자리에 밝은 점 + 옅은 번짐."""
    bb = amask(c, 60).getbbox()
    if not bb: return c
    bw = bb[2] - bb[0]; px = c.load(); x0 = bb[2] - int(bw * .25); pts = []
    for yy in range(bb[1], bb[1] + int((bb[3] - bb[1]) * .6)):
        for xx in range(x0, bb[2]):
            r, g_, b, a = px[xx, yy]
            if a > 150 and r - b > 34 and r > 96 and r >= g_ > b: pts.append((xx, yy))
    if len(pts) > 3: x = sum(p[0] for p in pts) / len(pts); y = sum(p[1] for p in pts) / len(pts)
    else:  # 눈이 안 잡히는 칸: 주둥이 끝(맨 오른쪽)에서 몸 폭의 11% 뒤·8.5% 위
        col = [yy for yy in range(bb[1], bb[3]) if px[bb[2] - 2, yy][3] > 60]; ty = sum(col) / len(col) if col else bb[1]
        x = bb[2] - bw * .115; y = ty - bw * .085
    x, y = round(x), round(y); glow = Image.new('L', (C, C), 0); d = ImageDraw.Draw(glow); d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=150); glow = glow.filter(ImageFilter.GaussianBlur(4))
    d = ImageDraw.Draw(glow); d.ellipse((x - 6, y - 5, x + 6, y + 5), fill=255); glow = ImageChops.multiply(glow, c.getchannel('A').point(lambda v: 255 if v > 60 else 0))
    rgb = Image.composite(Image.new('RGB', (C, C), col), c.convert('RGB'), glow); rgb.putalpha(c.getchannel('A')); return rgb
def fix07(sheets):
    for k in ('idle_side', 'walk_side', 'atk_side', 'hit_side'): sheets[k] = join([amber_eye(c) for c in cells(sheets[k])])
    w = cells(sheets['walk_side']); a = cells(sheets['atk_side'])
    sheets['walk_up'] = join([tilt(w[i], 24) for i in (0, 2, 3, 5)]); sheets['atk_up'] = join([tilt(c, 24 + (8 if i in (2, 3) else 0)) for i, c in enumerate(a)])
    sheets['walk_down'] = join([tilt(w[i], -20) for i in (0, 2, 3, 5)]); sheets['atk_down'] = join([tilt(c, -20 - (8 if i in (2, 3) else 0)) for i, c in enumerate(a)])
    return sheets

# ───────── 11 박수치는 객석의 잔영: 가면 얼굴 1.3배·상아색 대비·어두운 테, 손 밝게
def ivory_mask(c, lo=128):
    px = c.load(); m = Image.new('L', (C, C), 0); q = m.load()
    for y in range(C):
        for x in range(C):
            r, g, b, a = px[x, y]
            if a > 120 and min(r, g, b) > lo and max(r, g, b) - min(r, g, b) < 60: q[x, y] = 255
    return m
def big_face(c, k=1.32):
    bb0 = amask(c).getbbox()
    if not bb0: return c
    h = bb0[3] - bb0[1]; top = Image.new('L', (C, C), 0); top.paste(255, (0, bb0[1], C, bb0[1] + int(h * .42)))
    iv = ImageChops.multiply(ivory_mask(c), top).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5)); fb = iv.getbbox()
    if not fb or (fb[2] - fb[0]) * (fb[3] - fb[1]) < 300: return c  # 뒤통수 칸
    fw, fh = fb[2] - fb[0], fb[3] - fb[1]; cx, cy = (fb[0] + fb[2]) / 2, (fb[1] + fb[3]) / 2
    # 머리 = 얼굴 상자를 머리카락까지 넓힌 타원, 턱 아래(목)를 축으로 키운다
    hb = (int(cx - fw * 1.05), int(cy - fh * 1.0), int(cx + fw * 1.05), int(fb[3] + fh * .12))
    em = Image.new('L', (C, C), 0); ImageDraw.Draw(em).ellipse((hb[0], hb[1], hb[2], hb[3] + int(fh * .25)), fill=255); em = em.filter(ImageFilter.GaussianBlur(3))
    head = c.copy(); head.putalpha(ImageChops.multiply(c.getchannel('A'), em)); head = head.crop(hb)
    # 얼굴 손질: 상아색 밝게, 구멍 먹색, 둘레 어두운 테
    hi = ivory_mask(head.resize((head.width, head.height)), 120) if False else None
    s = head.resize((round(head.width * k), round(head.height * k)), Image.LANCZOS)
    ax, ay = cx, fb[3] + fh * .1  # 턱 밑
    out = c.copy(); out.alpha_composite(s, (max(0, round(ax - (ax - hb[0]) * k)), max(0, round(ay - (ay - hb[1]) * k))))
    return out
def mask_pop(c, ivory=(238, 230, 212), ink=(18, 16, 20)):
    iv = ivory_mask(c, 120).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    bb0 = amask(c).getbbox()
    if not bb0: return c
    h = bb0[3] - bb0[1]; top = Image.new('L', (C, C), 0); top.paste(255, (0, bb0[1], C, bb0[1] + int(h * .5))); face = ImageChops.multiply(iv, top)
    fb = face.getbbox()
    if not fb or (fb[2] - fb[0]) * (fb[3] - fb[1]) < 400: return c
    rgb = c.convert('RGB'); a = c.getchannel('A')
    soft = face.filter(ImageFilter.GaussianBlur(1))
    L = rgb.convert('L'); bright = Image.merge('RGB', tuple(L.point(lambda v, t=t: min(255, int(t * (.55 + .5 * v / 200)))) for t in ivory))
    rgb = Image.composite(bright, rgb, soft.point(lambda v: int(v * .85)))
    # 얼굴 안 구멍(눈·입): 얼굴 볼록 껍질 안의 어두운 곳 → 먹색
    hull = face.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(21)); holes = ImageChops.subtract(hull, face.filter(ImageFilter.MaxFilter(3))).filter(ImageFilter.GaussianBlur(.8))
    rgb = Image.composite(Image.new('RGB', (C, C), ink), rgb, holes.point(lambda v: int(v * .8)))
    ring = ImageChops.subtract(hull.filter(ImageFilter.MaxFilter(7)), hull).filter(ImageFilter.GaussianBlur(1))
    rgb = Image.composite(Image.new('RGB', (C, C), ink), rgb, ImageChops.multiply(ring, a).point(lambda v: int(v * .75)))
    rgb.putalpha(a); return rgb
def pale_hands(c, k=1.5):
    """얼굴 아래의 살색(손)만 밝게 — 어두운 외투 앞에서 박수 손이 읽히게."""
    bb0 = amask(c).getbbox()
    if not bb0: return c
    px = c.load(); m = Image.new('L', (C, C), 0); q = m.load(); y0 = bb0[1] + int((bb0[3] - bb0[1]) * .3)
    for y in range(y0, C):
        for x in range(C):
            r, g, b, a = px[x, y]
            if a > 120 and r > 92 and r >= g >= b and r - b < 70 and (r + g + b) > 270: q[x, y] = 255
    m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    rgb = c.convert('RGB'); up = rgb.point(lambda v: min(255, int(v * k + 14))); rgb = Image.composite(up, rgb, m); rgb.putalpha(c.getchannel('A')); return rgb
def fix11(sheets):
    for k in sheets:
        sheets[k] = join([pale_hands(mask_pop(big_face(c))) for c in cells(sheets[k])])
    return sheets

# ───────── 2부 공통: 어두운 바닥에서 읽히게
def pop(c, gamma=.82, sharp=110, rim=.55, rimcol=(226, 220, 206), rw=3, ink=0, sat=1.0):
    r, g, b, a = c.split(); rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(radius=9, percent=int(sharp * .6), threshold=3))
    rgb = rgb.point([int(255 * (v / 255) ** gamma) for v in range(256)] * 3)
    if sat != 1.0: rgb = ImageEnhance.Color(rgb).enhance(sat)
    hard = a.point(lambda v: 255 if v > 120 else 0)
    edge = ImageChops.subtract(hard, hard.filter(ImageFilter.MinFilter(2 * rw + 1))).filter(ImageFilter.GaussianBlur(.8)); edge = ImageChops.multiply(edge, hard).point(lambda v: int(v * rim))
    # 빛은 왼쪽 위(Dots 조명 규칙): 테를 왼쪽 위로 치우치게
    sh = ImageChops.offset(hard, 3, 3); lit = ImageChops.subtract(hard, sh).filter(ImageFilter.GaussianBlur(1)); edge = ImageChops.lighter(edge.point(lambda v: int(v * .6)), ImageChops.multiply(edge, lit.point(lambda v: min(255, v * 2))))
    out = Image.composite(Image.new('RGB', c.size, rimcol), rgb, edge); out.putalpha(a)
    if ink:
        ring = ImageChops.subtract(a.point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(2 * ink + 1)), a.point(lambda v: 255 if v > 90 else 0)).filter(ImageFilter.GaussianBlur(.8)).point(lambda v: int(v * .85))
        under = Image.new('RGBA', c.size, (14, 13, 18, 0)); under.putalpha(ring); under.alpha_composite(out); out = ImageChops.offset(under, 0, -ink)  # 먹선만큼 발 줄이 내려가지 않게 위로
    return out
def hue_tint(c, test, col, k=.7):
    """test(r,g,b,h,s,v)→bool 인 픽셀을 명도는 남기고 col 색으로."""
    px = c.load(); m = Image.new('L', c.size, 0); q = m.load()
    for y in range(c.height):
        for x in range(c.width):
            r, g, b, a = px[x, y]
            if a < 60: continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if test(r, g, b, h, s, v): q[x, y] = 255
    m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.3))
    L = c.convert('L'); t = Image.merge('RGB', tuple(L.point(lambda v, cc=cc: min(255, int(v * cc / 110))) for cc in col))
    rgb = Image.composite(t, c.convert('RGB'), m.point(lambda v: int(v * k))); rgb.putalpha(c.getchannel('A')); return rgb
def lunge(c, dx=26, deg=-6, k=1.08):
    """공격 정점 칸: 발 줄 고정으로 앞(오른쪽)으로 기울이고 내밀며 조금 키운다 — 대기와 확실히 다르게."""
    bb = amask(c).getbbox()
    if not bb: return c
    big = Image.new('RGBA', (C * 2, C * 2), (0, 0, 0, 0)); big.alpha_composite(c, (C // 2, C // 2))
    piv = (C // 2 + (bb[0] + bb[2]) // 2, C // 2 + bb[3]); big = big.rotate(deg, resample=Image.BICUBIC, center=piv)
    s = big.resize((round(C * 2 * k), round(C * 2 * k)), Image.LANCZOS); n = Image.new('RGBA', (C * 3, C * 3), (0, 0, 0, 0))
    n.alpha_composite(s, (round(C + C // 2 + dx - piv[0] * k + piv[0] - C // 2 - C // 2 + C // 2) if False else round(C + (piv[0] - C // 2) - piv[0] * k + dx), round(C + (piv[1] - C // 2) - piv[1] * k)))
    return seat(n.crop((C, C, 2 * C, 2 * C)))
def thicken(c, r=2):
    """가는 실루엣을 r px 굵게(가장자리 색을 밖으로 번지게 한 뒤 알파만 넓힘)."""
    a = c.getchannel('A'); rgb = c.convert('RGB'); pre = Image.new('RGB', c.size, (0, 0, 0)); pre.paste(rgb, mask=a)
    blur = pre.filter(ImageFilter.GaussianBlur(r + 1)); ab = a.filter(ImageFilter.GaussianBlur(r + 1))
    # 번진 색 / 번진 알파 = 가장자리 색 연장
    ext = Image.merge('RGB', tuple(ImageChops.multiply(ch, Image.new('L', c.size, 255)) for ch in blur.split()))
    px, ap = ext.load(), ab.load()
    for y in range(c.height):
        for x in range(c.width):
            t = ap[x, y]
            if t > 8: p = px[x, y]; px[x, y] = tuple(min(255, int(v * 255 / t)) for v in p)
    na = a.filter(ImageFilter.MaxFilter(2 * r + 1)).filter(ImageFilter.GaussianBlur(.7)); out = Image.composite(rgb, ext, a); out.putalpha(ImageChops.lighter(na, a)); return out

def each(sheets, fn, peak=None):
    for k in sheets:
        cs = [fn(c) for c in cells(sheets[k])]
        if peak and k.startswith('atk_') and len(cs) == 6: cs = [peak(c, k) if i in (2, 3) else c for i, c in enumerate(cs)]
        sheets[k] = join(cs)
    return sheets
def coat_stain(c, coat=(206, 198, 180), stain=(168, 66, 38), y0=.2, y1=.86):
    """208 2차 QA(8.55): 청록 띠가 청록 바닥과 같은 색 → 코트는 원화의 탁한 회백색(따뜻한 쪽)으로, 코트의 어두운 얼룩 줄기만 녹슨 주황으로."""
    bb = amask(c).getbbox()
    if not bb: return c
    h = bb[3] - bb[1]; a = c.getchannel('A'); L = c.convert('L'); lim = Image.new('L', c.size, 0); lim.paste(255, (0, bb[1] + int(h * y0), C, bb[1] + int(h * y1))); lim = lim.filter(ImageFilter.GaussianBlur(6))
    mid = ImageChops.multiply(L.point(lambda v: 255 if v > 70 else 0), lim)  # 장갑·장화·두건 그늘(어두운 것)은 그대로
    L2 = L.point(lambda v: min(255, int(40 + v * 1.25))); t = Image.merge('RGB', tuple(L2.point(lambda v, cc=cc: min(255, int(v * cc / 190))) for cc in coat))
    rgb = Image.composite(t, c.convert('RGB'), mid.filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: int(v * .92)))
    loc = L.filter(ImageFilter.GaussianBlur(9)); vein = ImageChops.subtract(loc, L).point(lambda v: 255 if v > 17 else 0); vein = ImageChops.multiply(vein, mid).filter(ImageFilter.GaussianBlur(.8))
    rgb = Image.composite(Image.new('RGB', c.size, stain), rgb, vein.point(lambda v: int(v * .85))); rgb.putalpha(a); return rgb
def torso_dark(c, w=.24, k=.46, glow=(150, 104, 236)):
    """206 2차 QA(8.68): 회색 날개 덩어리(해파리) → 가운데 몸통 세로 띠를 한 단계 어둡게 해 날개와 떼고, 가슴에 차가운 보라 강조점(원화 보라 검 색)."""
    bb = amask(c, 60).getbbox()
    if not bb: return c
    a = c.getchannel('A'); px = a.load(); cols = [sum(1 for y in range(bb[1], bb[3], 2) if px[x, y] > 60) for x in range(C)]
    win = max(8, int((bb[2] - bb[0]) * w)); best = max(range(bb[0], bb[2] - win), key=lambda x: sum(cols[x:x + win])); cx = best + win // 2; hh = bb[3] - bb[1]
    m = Image.new('L', c.size, 0); d = ImageDraw.Draw(m); d.rectangle((cx - win // 2, bb[1], cx + win // 2, bb[1] + int(hh * .72)), fill=255); m = m.filter(ImageFilter.GaussianBlur(win * .3))
    dark = c.convert('RGB').point(lambda v: int(v * k)); rgb = Image.composite(dark, c.convert('RGB'), m)
    g = Image.new('L', c.size, 0); d = ImageDraw.Draw(g); gy = bb[1] + int(hh * .27); d.ellipse((cx - 13, gy - 15, cx + 13, gy + 15), fill=170); g = g.filter(ImageFilter.GaussianBlur(5)); d = ImageDraw.Draw(g); d.ellipse((cx - 6, gy - 8, cx + 6, gy + 8), fill=255)
    g = ImageChops.multiply(g.filter(ImageFilter.GaussianBlur(1)), a.point(lambda v: 255 if v > 60 else 0))
    rgb = Image.composite(Image.new('RGB', c.size, glow), rgb, g); rgb.putalpha(a); return rgb
RED = (176, 52, 44)
def is_ochre(r, g, b, h, s, v): return .05 < h < .2 and s > .14 and v > .28
S2 = {
 # 202 가고일 A(4족 돌짐승): 흐림 → 선명·명암, 공격 정점은 앞으로 덮치기
 'dist05-s1': ('202', lambda S: each(S, lambda c: pop(c, gamma=.78, sharp=150, rim=.6), lambda c, k: lunge(c, 30, -9 if 'side' in k else 0, 1.1))),
 # 203 가고일 B(기둥형): 가늘고 옅음 → 가로 1.22·테·먹선, 공격 정점 내밀기
 'dist05-c1': ('203', lambda S: each(S, lambda c: pop(widen(c, 1.22), gamma=.74, sharp=130, rim=.7, ink=3), lambda c, k: lunge(c, 24, -7 if 'side' in k else 0, 1.1))),
 # 204 순례악마: 창백·가늚 → 가로 1.18, 낫날(주황) 강조색 진하게
 'dist05-h1': ('204', lambda S: each({k: (join([shrink_top(c) for c in cells(v)]) if k.endswith('_down') else join([seat(biggest(c, 1.0)) for c in cells(v)])) for k, v in S.items()}, lambda c: hue_tint(pop(widen(c, 1.18), gamma=.76, sharp=120, rim=.5, ink=3, sat=1.25), lambda r, g, b, h, s, v: h < .09 and s > .3 and v > .35, (224, 112, 48), .65), lambda c, k: lunge(c, 20, -5 if 'side' in k else 0, 1.06))),
 # 206 타락천사: 날개 번짐 → 선명·먹선, 몸통 밝게(가운데 세로 띠), 날개는 한 단계 어둡게
 'dist06-c1': ('206', lambda S: each(S, lambda c: torso_dark(pop(c, gamma=.9, sharp=170, rim=.65, ink=3)), lambda c, k: lunge(c, 18, -4 if 'side' in k else 0, 1.06))),
 # 207 주문사: 아주 작고 가늚 → 가로 1.3·굵게, 주문 빛(보라) 하나
 'dist06-m1': ('207', lambda S: each(S, lambda c: pop(thicken(widen(c, 1.38), 2), gamma=.7, sharp=130, rim=.7, ink=3), lambda c, k: lunge(c, 18, -5 if 'side' in k else 0, 1.08))),
 # 208 감염 의료인: 흐림 → 선명·윤곽선, 청록 강조
 'a08-c1': ('208', lambda S: each(S, lambda c: coat_stain(pop(c, gamma=.86, sharp=150, rim=.55, ink=3)))),
 # 211 쓰러진 수호병: 붉은 천(옛 그림 색), 가로 1.1
 'dist03-s1': ('211', lambda S: each(S, lambda c: band_tint(hue_tint(pop(widen(c, 1.1), gamma=.72, sharp=130, rim=.6, ink=3), is_ochre, RED, .8), .48, .7, (160, 46, 40), .62))),
 # 212 중간보스: 진하게·붉은 천·어깨 폭
 'fallen-guard-mid': ('212', lambda S: each(S, lambda c: hue_tint(pop(widen(c, 1.08), gamma=.64, sharp=150, rim=.7, ink=4), is_ochre, RED, .85))),
 # 213 부정의 잔영: 몸·팔 굵게, 얼굴 가린 손 실루엣
 'a10-s1': ('213', lambda S: each(S, lambda c: pop(thicken(widen(c, 1.12), 3), gamma=.8, sharp=140, rim=.6, ink=3))),
}
S1 = {'02': ('16', fix02), '04': ('18', fix04), '07': ('21', fix07), '11': ('25', fix11)}

# R1451 3부(S3) 가운데 손질이 필요한 것: 216 초자아 잠식체 — 검은 몸이 바닥에 묻힘 → 가로 1.1배·선명·밝은 테·먹선(검은 몸 대비는 유지)
S3 = {'superego': ('216', lambda S: each(S, lambda c: pop(widen(c, 1.1), gamma=.86, sharp=190, rim=.7, ink=3)))}
def load(d):
    S = {}
    for f in sorted(glob.glob(os.path.join(d, '*.png'))):
        b = os.path.basename(f)
        for key in ('idle_side', 'walk_side', 'atk_side', 'hit_side', 'walk_up', 'atk_up', 'walk_down', 'atk_down'):
            if '_' + key in b: S[key] = Image.open(f).convert('RGBA')
    return S
def main():
    src, o94, o95 = sys.argv[1:4]; only = set(sys.argv[4:])
    os.makedirs(o94, exist_ok=True); os.makedirs(o95, exist_ok=True)
    for n, (t, fn) in S1.items():
        if only and n not in only: continue
        S = fn(load(os.path.join(src, 'src', n)))
        for k, im in S.items(): im.save(os.path.join(o94, f'SW-2D-R1394_{t}_{k}{im.width // C}_r2.png'))
        print(n, '→', t, len(S))
    for sid, (t, fn) in S2.items():
        if only and sid not in only and t not in only: continue
        d = os.path.join(src, 'src2', 'S2-' + ('fallen-guard-mid' if sid == 'fallen-guard-mid' else sid)); S = fn(load(d))
        for k, im in S.items(): im.save(os.path.join(o95, f'SW-2D-R1395_{t}_{k}{im.width // C}_r2.png'))
        print(sid, '→', t, len(S))
    for sid, (t, fn) in S3.items():
        if only and sid not in only and t not in only: continue
        S = fn(load(os.path.join(src, 'src3', 'S3-' + sid)))
        for k, im in S.items(): im.save(os.path.join(o95, f'SW-2D-R1395_{t}_{k}{im.width // C}_r2.png'))
        print(sid, '→', t, len(S))
if __name__ == '__main__': main()
