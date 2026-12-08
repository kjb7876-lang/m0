#!/usr/bin/env python3
"""R1394 사몽 전용 2D 몹 그림 적용 — Dots SW-2D-R1394 시트를 검사해 webp 로 바꾸고 samong-art-r1394-data.js 를 만든다(PIL 만).
사용: python3 scripts/r1394-samong-apply.py <Dots 결과 폴더> [--apply]
- 몹 번호 → 사몽 이름은 아래 MOBS 표(요청서 SW-2D-R1394 와 같은 순서). 표에 있는 번호 중 시트가 모두(8장) 온 것만 넣는다.
- 칸마다 발 줄(알파>40 아래 끝, R1377 과 같은 잣대)을 feet 로, 서 있는 시트(idle·walk·hit) 몸통 키 중앙값을 vis 로.
- 폴더 이름(slug)에 R1369 몸 겹침 이펙트 낱말(guard·halo·aura·shield·veil·cloak·hurt 등)을 쓰지 않는다 — 몸 그림이 이펙트로 읽혀 알파 0.3 아래로 옅어진다(14 근위천사 실측).
- FIX: 시트별 손질(04 walk_down4 의 반투명 흰 번짐 — 몸 알파 150 아래를 지우고 150~225 를 255 로 늘림; 06 밝은 테·아래 공격 큰 구두 0.5배·위 공격 파편 벌림).
"""
import os, re, sys, json, hashlib
from PIL import Image, ImageFilter, ImageChops, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CELL, FOOT, CX = 512, 488, 256
NAME = re.compile(r'SW-2D-R1394_(\d{2})_(atk|walk|idle|hit)_(up|down|side)(\d+)_r(\d+)\.png$')
NEED = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
MOBS = {
    '01': ('faceless-applause', '얼굴 없는 남자의 박수'), '02': ('root-spilled-afterimage', '뿌리에서 쏟아진 잔영'),
    '03': ('chalk-escaped-writing', '칠판을 벗어난 글씨'), '04': ('cult-seal', '교주의 인장'),
    '05': ('alien-invader', '외계 침공군'), '06': ('late-footsteps', '정해진 시각에 도착하지 못한 발자국'),
    '07': ('stand-gaze', '관람석의 시선'), '08': ('torn-photo-wraith', '찢어진 사진의 망령'),
    '09': ('paper-king', '종이 왕'), '10': ('city-eating-endings', '서로의 결말을 먹는 도시'),
    '11': ('ending-splice', '결말 접합체'), '12': ('sealed-names', '막힌 이름들'),
    '13': ('wall-clockhand-wreck', '성벽과 시곗바늘의 잔해'), '14': ('false-heaven-sentry-angel', '거짓천국 근위천사'),
    # R1445 SW-2D-SAMONG9(12-07 사용자 '전용그림 닷츠로 생성'): Dots 번호 NN → 표 번호 NN+14. slug 에 R1369 낱말(shield 등)·R1377 FX 낱말(ring·shadow 등) 금지
    '15': ('red-correction-mark', '붉은 교정 표시'), '16': ('next-seat-shot', '다음 자리를 노리는 사격'),
    '17': ('patched-rag-golem', '기운 누더기 골렘'), '18': ('re-raised-challenger', '다시 일으켜 세워진 도전자'),
    '19': ('black-loop-sparrer', '검은 고리'), '20': ('rule-keeping-mannequin', '규칙을 어기지 않는 마네킹'),
    '21': ('bomb-memory-cyber-hound', '폭격기억 사이보그 사냥개'), '22': ('white-lost-silhouette', '백은 없는 그림자'),
    '23': ('revived-buckler-comrade', '되살아난 방패동료'), '24': ('insomnia-faceless-patient', '불면병동 무안 환자'),
    '25': ('applause-stand-afterimage', '박수치는 객석의 잔영'),
}

def lift_haze(im, lo=150, hi=225):
    a = im.getchannel('A').point(lambda v: 0 if v < lo else min(255, int((v - lo) * 255 / (hi - lo))))
    im = im.copy(); im.putalpha(a.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.6))); return im

def shrink_step_shoe(im, frames=(3, 4), box=(96, 308, 284, 490), donor=2, k=.5):
    """06 atk_down 내딛는 큰 구두(칸 3·4 왼쪽 아래)를 k 배로 줄여 같은 발 자리(밑 가운데)에 두고, 빈 자리는 칸 donor 의 같은 영역으로 채운다."""
    im = im.copy()
    for f in frames:
        ox = f * CELL; x0, y0, x1, y1 = box
        shoe = im.crop((ox + x0, y0, ox + x1, y1))
        cell = im.crop((ox, 0, ox + CELL, CELL)); don = im.crop((donor * CELL, 0, donor * CELL + CELL, CELL))
        m = Image.new('L', (CELL, CELL), 0); m.paste(255, (x0 + 10, y0 + 10, x1 - 10, CELL)); m = m.filter(ImageFilter.GaussianBlur(7))
        mix = Image.composite(don, cell, m); a = mix.getchannel('A')
        a = Image.composite(a.point(lambda v: 0 if v < 110 else v), a, m.point(lambda v: 255 if v > 8 else 0)); mix.putalpha(a)
        im.paste(mix, (ox, 0))  # 큰 구두 자리를 칸 donor 로 부드럽게(경계 실 끊김 없이) 메움
        bb = shoe.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        s = shoe.crop(bb); w, h = s.size; s = s.resize((max(1, int(w * k)), max(1, int(h * k))), Image.LANCZOS)
        cx = x0 + (bb[0] + bb[2]) / 2; bottom = y0 + bb[3]
        im.alpha_composite(s, (int(ox + cx - s.width / 2), int(bottom - s.height)))
    return im
def rim_light(im, w=4, amt=.38, col=(214, 206, 188), lift=.88):
    """작은 화면에서 어두운 구두가 바닥에 묻히지 않게: 알파 가장자리 w px 에 밝은 테, 몸 전체 명도 감마 lift."""
    r, g, b, a = im.split()
    lut = [int(255 * (v / 255) ** lift) for v in range(256)]
    r, g, b = (c.point(lut) for c in (r, g, b))
    hard = a.point(lambda v: 255 if v > 160 else 0)
    thick = hard.filter(ImageFilter.MinFilter(11)).filter(ImageFilter.MaxFilter(11))  # 실(가는 선)은 빼고 구두·파편 덩어리만
    edge = ImageChops.subtract(thick, thick.filter(ImageFilter.MinFilter(2 * w + 1))).filter(ImageFilter.GaussianBlur(1))
    edge = ImageChops.multiply(edge, hard)
    edge = edge.point(lambda v: int(v * amt))
    base = Image.merge('RGB', (r, g, b)); light = Image.new('RGB', im.size, col)
    out = Image.composite(light, base, edge); out.putalpha(a); return out
def up_attack_flare(im, spread=(1, 1.08, 1.22, 1.34, 1.3, 1.06), rise=(1, 1.02, 1.06, 1.1, 1.08, 1.01)):
    """06 atk_up: 위(등 쪽)에서는 실 기둥만 보여 공격이 안 읽힘 → 내딛는 칸일수록 위쪽 시계 파편을 좌우로 벌리고(행마다 가로 배율, 위로 갈수록 커짐) 기둥을 발 기준으로 위로 늘린다."""
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for f in range(im.width // CELL):
        c = im.crop((f * CELL, 0, f * CELL + CELL, CELL)); bb = c.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        if not bb: continue
        top, h = bb[1], bb[3] - bb[1]; cx = (bb[0] + bb[2]) / 2; sp = spread[f]
        w = Image.new('RGBA', c.size, (0, 0, 0, 0))
        for y in range(CELL):
            t = min(1, max(0, (top + h * .45 - y) / (h * .4)))  # 몸 위 45% 에서 시작해 꼭대기에서 최대
            k = 1 + (sp - 1) * t * t * (3 - 2 * t)
            row = c.crop((0, y, CELL, y + 1))
            if k == 1: w.paste(row, (0, y)); continue
            nw = int(CELL * k); r2 = row.resize((nw, 1), Image.BICUBIC); w.alpha_composite(r2.crop((int(cx * k - cx), 0, int(cx * k - cx) + CELL, 1)), (0, y))
        if rise[f] != 1:
            nh = int(CELL * rise[f]); w2 = w.resize((CELL, nh), Image.BICUBIC); w = w2.crop((0, nh - CELL, CELL, CELL)) if FOOT == CELL else w2.crop((0, int(FOOT * rise[f]) - FOOT, CELL, int(FOOT * rise[f]) - FOOT + CELL))
        out.paste(w, (f * CELL, 0))
    return out

def shrink_blob(im, f, box, donor, k=.5, open_px=41):
    """칸 f 의 box 안 큰 덩어리(가는 실·작은 구두는 열림 연산으로 빠짐)만 골라 k 배로 줄여 같은 가운데에 두고, 원래 자리는 칸 donor 로 메운다."""
    im = im.copy(); ox = f * CELL
    cell = im.crop((ox, 0, ox + CELL, CELL)); don = im.crop((donor * CELL, 0, donor * CELL + CELL, CELL))
    hard = cell.getchannel('A').point(lambda v: 255 if v > 120 else 0)
    lim = Image.new('L', (CELL, CELL), 0); lim.paste(255, box)
    blob = ImageChops.multiply(hard.filter(ImageFilter.MinFilter(open_px)).filter(ImageFilter.MaxFilter(open_px)), lim)
    take = blob.filter(ImageFilter.MaxFilter(9))  # 덩어리 + 가장자리
    shoe = cell.copy(); shoe.putalpha(ImageChops.multiply(cell.getchannel('A'), take))
    m = take.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(4))
    mix = Image.composite(don, cell, m); a = mix.getchannel('A')
    a = Image.composite(a.point(lambda v: 0 if v < 110 else v), a, m.point(lambda v: 255 if v > 8 else 0)); mix.putalpha(a)
    im.paste(mix, (ox, 0))
    bb = shoe.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    if not bb: return im
    s = shoe.crop(bb); s = s.resize((max(1, int(s.width * k)), max(1, int(s.height * k))), Image.LANCZOS)
    cx = (bb[0] + bb[2]) / 2; cy = (bb[1] + bb[3]) / 2
    im.alpha_composite(s, (int(ox + cx - s.width / 2), int(cy - s.height / 2))); return im
def walk_down_fix(im):
    im = shrink_blob(im, 0, (110, 225, 260, 400), 1); return shrink_blob(im, 2, (220, 255, 380, 410), 3)

def paper_ink(im, w=9, ink=(26, 24, 28), amt=.42, gamma=1.13, hole=(14, 12, 16, 215)):
    """08 찢어진 사진의 망령(QA 8.62): 작은 화면에서 회색 유령으로만 읽힘 → 종이 오린 자국 같은 어두운 테, 몸 안 사진 대비(국소 대비+감마), 찢긴 얼굴 구멍을 먹색으로 메움."""
    r, g, b, a = im.split(); rgb = Image.merge('RGB', (r, g, b))
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=14, percent=70, threshold=2))
    lut = [int(255 * (v / 255) ** gamma) for v in range(256)]; rgb = rgb.point(lut * 3)
    hard = a.point(lambda v: 255 if v > 90 else 0)
    edge = ImageChops.subtract(hard, hard.filter(ImageFilter.MinFilter(2 * w + 1))).filter(ImageFilter.GaussianBlur(1.5)).point(lambda v: int(v * amt))
    rgb = Image.composite(Image.new('RGB', im.size, ink), rgb, edge)
    out = rgb.copy(); out.putalpha(a)
    # 구멍: 칸마다 바깥에서 닿지 않는 투명 영역(작은 틈 제외) = 몸에 둘러싸인 얼굴 구멍
    for f in range(im.width // CELL):
        m = hard.crop((f * CELL, 0, f * CELL + CELL, CELL)).filter(ImageFilter.MaxFilter(3)).convert('L')
        fl = m.copy(); ImageDraw.floodfill(fl, (0, 0), 128)
        holes = fl.point(lambda v: 255 if v == 0 else 0)
        bb = holes.getbbox()
        if not bb: continue
        holes = holes.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(7))  # 실 같은 틈은 버림
        fill = Image.new('RGBA', (CELL, CELL), hole); fill.putalpha(holes.point(lambda v: hole[3] if v else 0).filter(ImageFilter.GaussianBlur(1)))
        cell = out.crop((f * CELL, 0, f * CELL + CELL, CELL)); cell = Image.alpha_composite(fill, cell); out.paste(cell, (f * CELL, 0))
    return out

def splice_split(im, lift=1.18, sink=.9, lo=8, hi=13, gold=(238, 214, 150)):
    """11 결말 접합체(QA 8.55): 사몽 채도 필터를 거치면 두 사람의 반쪽(짙은 양복·올리브)이 같은 회색 → 올리브 반쪽(흐린 그림의 G−B 가 큰 곳)을 밝게, 나머지는 조금 어둡게, 금실은 밝은 줄로."""
    r, g, b, a = im.split(); rgb = Image.merge('RGB', (r, g, b))
    br, bg, bb = rgb.filter(ImageFilter.BoxBlur(5)).split()
    d = ImageChops.subtract(bg, bb)  # G−B (0 아래는 0)
    m = d.point(lambda v: 0 if v <= lo else 255 if v >= hi else int((v - lo) * 255 / (hi - lo))).filter(ImageFilter.GaussianBlur(1.5))
    up = rgb.point(lambda v: min(255, int(v * lift))); dn = rgb.point(lambda v: int(v * sink))
    out = Image.composite(up, dn, m)
    # 금실: 붉은 기 도는 밝은 노랑(R≥G>B, R−B 큼)
    px = rgb.load(); gm = Image.new('L', im.size, 0); q = gm.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            R, G, B = px[x, y]
            if R - B > 35 and R >= G > B and R + G + B > 285: q[x, y] = 255
    gm = gm.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    out = Image.composite(Image.new('RGB', im.size, gold), out, gm.point(lambda v: int(v * .85)))
    out.putalpha(a); return out

def narrow_box(im, f, box, k):
    """칸 f 의 box 안 그림(앞으로 내딛어 원근으로 커진 구두)을 가로로만 k 배 — 위(발목)·아래(땅) 닿는 곳은 그대로."""
    im = im.copy(); ox = f * CELL; x0, y0, x1, y1 = box
    part = im.crop((ox + x0, y0, ox + x1, y1)); im.paste(Image.new('RGBA', part.size, (0, 0, 0, 0)), (ox + x0, y0))
    s = part.resize((max(1, int(part.width * k)), part.height), Image.LANCZOS)
    im.alpha_composite(s, (int(ox + (x0 + x1) / 2 - s.width / 2), y0)); return im

def lift_step(im, f, box, k):
    """칸 f 의 box 안 내딛는 발(카메라 쪽 원근으로 몸통 폭만큼 커짐)을 k 배로 줄이고 위 가운데(다리와 닿는 곳) 고정 — 든 발로 읽힌다(다른 발이 땅에 닿아 발 줄 유지)."""
    im = im.copy(); ox = f * CELL; x0, y0, x1, y1 = box
    part = im.crop((ox + x0, y0, ox + x1, y1)); im.paste(Image.new('RGBA', part.size, (0, 0, 0, 0)), (ox + x0, y0))
    s = part.resize((max(1, int(part.width * k)), max(1, int(part.height * k))), Image.LANCZOS)
    im.alpha_composite(s, (int(ox + (x0 + x1) / 2 - s.width / 2), y0)); return im
def wall_step(im):
    return lift_step(lift_step(im, 0, (140, 380, 266, 490), .7), 2, (254, 392, 388, 490), .7)

def tidy(im, keep=.1, seat=True, lift=0):
    """R1445 SAMONG9 02~08: 칸마다 가장 큰 몸 덩어리만 남긴다 — 작은 조각(keep 미만)·칸 좌우 끝에 닿은 이웃 칸 조각을 지우고,
    몸 발이 발 줄(488)에서 8px 넘게 뜬 칸은 발 줄로 내린다(07 사냥개 몸 아래 떨어진 귀 조각이 발 줄을 대신하던 것, 03 골렘 내지르기 칸)."""
    im = im.copy()
    for f in range(im.width // CELL):
        c = im.crop((f * CELL, 0, f * CELL + CELL, CELL)); a = c.getchannel('A').point(lambda v: 255 if v > 20 else 0)
        m = a.filter(ImageFilter.MaxFilter(9)); comps = []
        for y in range(0, CELL, 2):
            for x in range(0, CELL, 2):
                if m.getpixel((x, y)) != 255: continue
                v = 1 + len(comps) % 250; ImageDraw.floodfill(m, (x, y), v); comps.append(v)
        if comps:
            hist = m.histogram(); big = max(comps, key=lambda v: hist[v]); tot = sum(hist[v] for v in comps)
            def edge(v):
                bb = m.point(lambda q: 255 if q == v else 0).getbbox(); return bb[0] <= 4 or bb[2] >= CELL - 4
            drop = {v for v in comps if v != big and (hist[v] < tot * keep or edge(v))}
            if drop:
                al = ImageChops.subtract(c.getchannel('A'), m.point(lambda q: 255 if q in drop else 0)); c.putalpha(al)
        if seat:
            bb = c.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
            if bb and FOOT - bb[3] > max(8, lift):
                n = Image.new('RGBA', c.size, (0, 0, 0, 0)); n.alpha_composite(c, (0, FOOT + 1 - lift - bb[3])); c = n
        im.paste(c, (f * CELL, 0))
    return im

def pop_dark(im):
    """R1445 02·04: 잿빛 몸이 잿빛 바닥에 묻힘 → 국소 대비 + 명도 조금 올림 + 밝은 테."""
    r, g, b, al = im.split(); rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(radius=10, percent=80, threshold=2))
    o = rgb.convert('RGBA'); o.putalpha(al); return rim_light(o, w=3, amt=.5, col=(226, 220, 204), lift=.8)

def ink_out(im, w=3, ink=(22, 20, 26), amt=.7):
    """R1445 06: 흰 마네킹이 밝은 바닥에 묻힘 → 몸 바깥 w px 먹선(알파만 넓힘, 몸 안 색은 그대로)."""
    a = im.getchannel('A'); hard = a.point(lambda v: 255 if v > 90 else 0)
    ring = ImageChops.subtract(hard.filter(ImageFilter.MaxFilter(2 * w + 1)), hard).filter(ImageFilter.GaussianBlur(.8)).point(lambda v: int(v * amt))
    under = Image.new('RGBA', im.size, ink + (0,)); under.putalpha(ring); under.alpha_composite(im); return under

def rim2(im, w=3, amt=.6, col=(232, 226, 210), gamma=1.0, sharp=90):
    """R1445 QA 2차: 얇은 부분(총신·밧줄·금속 판 끝)까지 테 — rim_light 와 달리 가는 선을 빼지 않음. gamma>1 이면 몸을 한 단계 어둡게."""
    r, g, b, al = im.split(); rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(radius=6, percent=sharp, threshold=1))
    rgb = rgb.point([int(255 * (v / 255) ** gamma) for v in range(256)] * 3)
    hard = al.point(lambda v: 255 if v > 120 else 0)
    edge = ImageChops.subtract(hard, hard.filter(ImageFilter.MinFilter(2 * w + 1))).filter(ImageFilter.GaussianBlur(.8))
    edge = ImageChops.multiply(edge, hard).point(lambda v: int(v * amt))
    out = Image.composite(Image.new('RGB', im.size, col), rgb, edge); out.putalpha(al); return out

def cool_shade(im, k=.75, tint=(.6, .67, .84)):
    """R1445 06 QA: 흰 몸 그늘 쪽(어두운 면)에 회청색 음영 — 밝은 바닥에서 입체로 읽히게."""
    r, g, b, al = im.split(); L = Image.merge('RGB', (r, g, b)).convert('L')
    t = L.point(lambda v: int(255 * min(1, max(0, (235 - v) / 90)) * k + 60))
    dark = Image.merge('RGB', tuple(c.point(lambda v, m=m: int(v * m)) for c, m in zip((r, g, b), tint)))
    out = Image.composite(dark, Image.merge('RGB', (r, g, b)), t); out.putalpha(al); return out

def tint_mask(im, mask, col, k=.6):
    r, g, b, al = im.split(); rgb = Image.merge('RGB', (r, g, b)); L = rgb.convert('L')
    # 명도는 남기고 색만 col 쪽으로(곱하기 → 밝기 맞춤)
    t = Image.merge('RGB', tuple(L.point(lambda v, c=c: min(255, int(v * c / 150))) for c in col))
    out = Image.composite(t, rgb, mask.point(lambda v: int(v * k))); out.putalpha(al); return out

def brass_reach(im, col=(168, 136, 90), k=.62):
    """R1445 02 QA 3차: 회색 몸·회색 총·회색 바닥 → 몸통 덩어리 밖으로 뻗은 가는 부분(총신·망원경, 허리 위)만 낮은 채도 놋쇠색."""
    al = im.getchannel('A'); hard = al.point(lambda v: 255 if v > 100 else 0); m = Image.new('L', im.size, 0)
    for f in range(im.width // CELL):
        c = hard.crop((f * CELL, 0, f * CELL + CELL, CELL)); bb = c.getbbox()
        if not bb: continue
        body = c.filter(ImageFilter.MinFilter(31)).filter(ImageFilter.MaxFilter(41))
        reach = ImageChops.subtract(c, body); cut = bb[1] + int((bb[3] - bb[1]) * .62)
        reach.paste(0, (0, cut, CELL, CELL)); m.paste(reach.filter(ImageFilter.GaussianBlur(1.5)), (f * CELL, 0))
    return tint_mask(im, m, col, k)

def rust_rope(im, col=(150, 74, 52), k=.6, th=48):
    """R1445 04 QA 3차: 몸을 묶은 밧줄·투구 테(몸보다 밝은 가는 선)를 녹슨 붉은 갈색으로 — 잿빛 몸과 색으로 뗌."""
    al = im.getchannel('A'); L = im.convert('RGB').convert('L')
    top = ImageChops.subtract(L, L.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(7))).point(lambda v: 255 if v > th else 0)
    top = ImageChops.multiply(top, al.point(lambda v: 255 if v > 160 else 0)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1))
    return tint_mask(im, top, col, k)

def drop_strays(im, keep=.03):
    """R1445 01 QA: 몸에서 떨어진 작은 붉은 획(칸마다 알파 덩어리 중 전체의 keep 미만이면서 가장 큰 덩어리와 안 닿는 것)을 지운다."""
    im = im.copy()
    for f in range(im.width // CELL):
        c = im.crop((f * CELL, 0, f * CELL + CELL, CELL)); a = c.getchannel('A').point(lambda v: 255 if v > 20 else 0)
        m = a.filter(ImageFilter.MaxFilter(9)); px = m.load(); seen = {}; comps = []
        for y in range(0, CELL, 2):
            for x in range(0, CELL, 2):
                if px[x, y] != 255: continue
                lab = len(comps) + 1; ImageDraw.floodfill(m, (x, y), 100 + lab % 150 if lab < 150 else 99); comps.append(((x, y), 100 + lab % 150))
                px = m.load()
        if len(comps) < 2: continue
        hist = m.histogram(); sizes = [(hist[v], v) for _, v in comps]; tot = sum(n for n, _ in sizes); big = max(sizes)[1]
        drop = {v for n, v in sizes if v != big and n < tot * keep}
        if not drop: continue
        mask = m.point(lambda v: 255 if v in drop else 0)
        r, g, b, al = c.split(); al = ImageChops.subtract(al, mask); c.putalpha(al); im.paste(c, (f * CELL, 0))
    return im

def red_reach(im, up, frames=(2, 3), k=(.55, .9)):
    """R1445 01 QA: 위·아래 공격 정점 칸의 붉은 획이 좌우로만 펼쳐져 방향이 안 읽힘 → 붉은 픽셀만 가운데로 모으고(가로 k[0]) 몸 가운데에서 먼 만큼 위(아래)로 휘어 올린다(세로 k[1]). 발 줄 아래로는 안 내림."""
    import colorsys
    im = im.copy()
    for f in frames:
        c = im.crop((f * CELL, 0, f * CELL + CELL, CELL)); W = CELL; src = c.load()
        red = Image.new('RGBA', c.size, (0, 0, 0, 0)); rest = c.copy(); rp = red.load(); qp = rest.load()
        for y in range(W):
            for x in range(W):
                R, G, B, A = src[x, y]
                if A < 30: continue
                h, sat, v = colorsys.rgb_to_hsv(R / 255, G / 255, B / 255)
                if sat > .45 and v > .25 and (h < .04 or h > .93): rp[x, y] = (R, G, B, A); qp[x, y] = (0, 0, 0, 0)
        bb = red.getchannel('A').getbbox()
        if not bb: continue
        cx = CX; cy = (bb[1] + bb[3]) / 2; out = Image.new('RGBA', c.size, (0, 0, 0, 0)); op = out.load()
        for y in range(bb[1], bb[3]):
            for x in range(bb[0], bb[2]):
                P = rp[x, y]
                if P[3] == 0: continue
                d = x - cx; nx = int(cx + d * k[0]); ny = int(y + (-1 if up else 1) * abs(d) * k[1])
                for dx in (0, 1):
                    for dy in (0, 1):
                        X, Y = nx + dx, ny + dy
                        if 0 <= X < W and 0 <= Y < FOOT - 2 and op[X, Y][3] < P[3]: op[X, Y] = P
        rest.alpha_composite(out); im.paste(rest, (f * CELL, 0))
    return im

# 06 발자국(QA 8.30 → R1377 8.7 손질): 모든 시트 밝은 테(작은 화면에서 구두 광택), 아래 공격 큰 구두 줄임, 위 공격 파편 벌림·기둥 늘림
FIX = {('04', 'walk_down'): lift_haze, **{('06', k): rim_light for k in NEED},
       ('06', 'atk_down'): lambda im: rim_light(shrink_step_shoe(im)), ('06', 'atk_up'): lambda im: rim_light(up_attack_flare(im)),
       ('06', 'walk_down'): lambda im: rim_light(walk_down_fix(im))}  # 재심사 8.65: 아래 걷기 0·2칸 큰 구두도 0.5배
FIX.update({('08', k): paper_ink for k in NEED})  # 08 QA 8.62: 어두운 테·사진 대비·얼굴 구멍 먹색
FIX.update({('11', k): splice_split for k in NEED})  # 11 QA 8.55: 두 반쪽 명도 갈림·금실 밝게
FIX[('11', 'walk_down')] = lambda im: splice_split(narrow_box(im, 2, (244, 430, 320, 492), .74))  # 아래 걷기 2칸 내딛는 구두 가로 0.74
FIX[('13', 'walk_down')] = wall_step
# R1445 01 붉은 교정 표시 QA 8.67: 위·아래 공격 정점(3·4칸) 붉은 획을 그 방향으로, 몸에서 떨어진 작은 획 지움
FIX[('15', 'atk_up')] = lambda im: drop_strays(red_reach(im, True))
FIX[('15', 'atk_down')] = lambda im: drop_strays(red_reach(im, False))
FIX[('15', 'atk_side')] = drop_strays
for _n in ('16', '17', '18', '19', '20', '21'): FIX.update({(_n, k): tidy for k in NEED})  # R1445 02~07 조각·이웃 칸 조각·뜬 발
# R1445 QA 2차(02 8.43·04 8.43·06 8.37·07 8.27): 밝은 손질이 바닥과 같은 명도 → 몸을 한 단계 어둡게 + 가는 선까지 밝은 테, 06 회청 음영 + 5px 먹선
FIX.update({('16', k): (lambda im: brass_reach(rim2(tidy(im), w=3, amt=.7, gamma=1.18))) for k in NEED})  # 02 총신 어둡고 테 + 놋쇠(3차)
def helm_glint(im, col=(204, 226, 250)):
    """R1448 04 QA: 투구가 몸과 구분 안 됨 → 투구 위쪽에 작은 차가운 금속 반사점(녹슨 밧줄 색·어둡게 한 뒤에 얹는다 — 먼저 얹으면 밝은 선으로 잡혀 붉게 물듦).
    머리 = 칸에서 위부터 처음 만나는 굵은 덩어리(등 뒤 깃대는 가늘어 빠짐)."""
    im = im.copy()
    for f in range(im.width // CELL):
        c = im.crop((f * CELL, 0, f * CELL + CELL, CELL)); a = c.getchannel('A')
        thick = a.point(lambda v: 255 if v > 120 else 0).filter(ImageFilter.MinFilter(21)); tb = thick.getbbox()
        if not tb: continue
        row = thick.crop((0, tb[1], CELL, tb[1] + 8)).getbbox(); hx, hy = (row[0] + row[2]) / 2 + 5, tb[1] + 5
        g = Image.new('L', (CELL, CELL), 0); ImageDraw.Draw(g).ellipse((hx - 4, hy - 5, hx + 3, hy + 3), fill=250); g = g.filter(ImageFilter.GaussianBlur(1.4))
        g = ImageChops.multiply(g, a.point(lambda v: 255 if v > 160 else 0))
        rgb = Image.composite(Image.new('RGB', (CELL, CELL), col), c.convert('RGB'), g); rgb.putalpha(a); im.paste(rgb, (f * CELL, 0))
    return im
FIX.update({('18', k): (lambda im: helm_glint(rim2(rust_rope(tidy(im)), w=3, amt=.65, gamma=1.3))) for k in NEED})  # 04 이끼 바닥보다 어둡게 + 녹슨 밧줄(3차)
FIX.update({('20', k): (lambda im: ink_out(cool_shade(tidy(im), k=.5), w=5, amt=.9)) for k in NEED})  # 06
def keep_amber(im, out):
    """R1448 07: 선명·감마가 호박색 눈을 노랗게 밀지 않게, 손질본의 밝은 호박색 점은 그대로 되돌린다."""
    r, g, b, a = im.split(); m = ImageChops.multiply(r.point(lambda v: 255 if v > 200 else 0), ImageChops.subtract(r, b).point(lambda v: 255 if v > 100 else 0)).filter(ImageFilter.GaussianBlur(1))
    return Image.composite(im, out, m)
def hound21(im): t = tidy(im); return keep_amber(t, rim2(t, w=1, amt=.3, gamma=1.45, sharp=220))
FIX.update({('21', k): hound21 for k in NEED})  # 07 R1448 QA: 은백색으로 바램 → 테 옅게·몸 어둡게(강철색)·선명
FIX.update({('22', k): (lambda im: tidy(im, lift=12)) for k in NEED})  # 08 부유형: 조각 지우고, 내지르기 칸이 12px 넘게 뜨면 12px 뜬 자리로  # 13 QA 8.62: 아래 걷기 0·2칸 내딛는 돌발 0.7배(든 발)

FIX.update({('23', k): tidy for k in NEED})  # R1445c 09 방패동료(QA 8.81)

def needle_burst(im, cells=(3,), mode='side', k=2.4, alpha=.92):
    """R1445c 10 무안 환자(QA 조건부 8.72 → 8.74): 옛 r380 그림 공격 칸(7번째)에 그림째 들어 있던 바늘 다발을 떼어
    새 시트 공격 정점 칸에 옮겨 붙인다(옆=손 앞, 위=들어 올린 손 위로, 아래=손 아래로). 옛 그림 손 자리 (111,66) 를 새 손 끝에 맞춤."""
    src = Image.open(os.path.join(ROOT, 'r96', 'runtime-text', 'assets', 'r380', 'mobs', 'r200-insomnia-patient-v2.webp')).convert('RGBA').crop((1152, 0, 1344, 144))
    px = src.load(); lay = Image.new('RGBA', src.size); lp = lay.load()
    for y in range(src.height):
        for x in range(120, src.width):
            r, g, b, a = px[x, y]
            if a >= 10 and not (x < 136 and (r * 3 + g * 6 + b) / 10 > 150): lp[x, y] = (r, g, b, a)
    lay = lay.crop((82, 0, 192, 144)); hx, hy = 29 * k, 66 * k
    lay = lay.resize((round(lay.width * k), round(lay.height * k)), Image.LANCZOS); lay.putalpha(lay.getchannel('A').point(lambda v: int(v * alpha)))
    out = im.copy()
    for i in cells:
        c = out.crop((i * CELL, 0, i * CELL + CELL, CELL)); a = c.getchannel('A').point(lambda v: 255 if v > 60 else 0); W, H = a.size; ap = a.load(); best = None
        if mode == 'up':
            for y in range(H):
                xs = [x for x in range(W) if ap[x, y]]
                if xs: best = (max(xs), y); break
            L = lay.rotate(90, expand=True); ax, ay = hy, lay.width - hx
        else:
            for y in range(60, 330):
                for x in range(W - 1, 0, -1):
                    if ap[x, y]:
                        if best is None or x > best[0]: best = (x, y)
                        break
            L, ax, ay = (lay, hx, hy) if mode == 'side' else (lay.rotate(-90, expand=True), lay.height - hy, hx)
        if not best: continue
        big = Image.new('RGBA', (W * 3, H * 3)); big.alpha_composite(L, (int(W + best[0] - ax), int(H + best[1] - ay)))
        c.alpha_composite(big.crop((W, H, 2 * W, 2 * H))); out.paste(c, (i * CELL, 0))
    return out
FIX.update({('24', k): tidy for k in NEED})  # R1445c 10
FIX.update({('24', 'atk_' + d): (lambda im, d=d: needle_burst(tidy(im), mode=d)) for d in ('side', 'up', 'down')})

FIX.update({('25', k): (lambda im: tidy(im, lift=12)) for k in NEED})  # R1448 11 객석의 잔영(부유형)

def rows_body(a):
    w, h = a.size; px = a.load(); rows = [sum(1 for x in range(0, w, 2) if px[x, y]) for y in range(h)]
    m = max(rows) or 1; ys = [y for y, n in enumerate(rows) if n >= m * .12]
    return (ys[-1] - ys[0] + 1) if ys else 0

VIS = {'21': 260}  # R1445 07 사냥개: 4족이라 몸통 줄 잣대(rows_body)가 다리를 빼 180 → 표 하한(250) 아래. 그림 키(260)를 vis 로
FLOAT = {'15', '22', '25'}  # R1445 SAMONG9 부유형(01 붉은 교정 표시·08 백은 없는 그림자)

def check(im, n, fl=False):
    errs, feet, bodies = [], [], []
    if im.size != (CELL * n, CELL): errs.append(f'크기 {im.size}')
    for i in range(n):
        c = im.crop((i * CELL, 0, i * CELL + CELL, CELL)); a = c.getchannel('A').point(lambda v: 255 if v > 40 else 0); bb = a.getbbox()
        if not bb: errs.append(f'칸 {i} 비었음'); feet.append(FOOT); bodies.append(0); continue
        if any(c.getpixel(p)[3] > 20 for p in ((0, 0), (CELL - 1, 0), (0, CELL - 1), (CELL - 1, CELL - 1))): errs.append(f'칸 {i} 귀퉁이 불투명')
        if abs(bb[3] - FOOT) > (16 if fl else 8): errs.append(f'칸 {i} 발 y={bb[3]}')  # R1445 부유형: 1~3% 출렁임 허용
        feet.append(bb[3]); bodies.append(rows_body(a))
    return errs, feet, bodies

def main():
    src = sys.argv[1]; apply = '--apply' in sys.argv
    by = {}
    for f in sorted(os.listdir(src)):
        m = NAME.search(f)
        if not m or m.group(1) not in MOBS: continue
        key = f'{m.group(2)}_{m.group(3)}'; cur = by.setdefault(m.group(1), {}).get(key)
        if not cur or int(m.group(5)) > int(NAME.search(os.path.basename(cur)).group(5)): by[m.group(1)][key] = os.path.join(src, f)
    out, report = {}, {}
    for num, sheets in sorted(by.items()):
        slug, name = MOBS[num]; R = report[num] = {'name': name, 'errors': [], 'sheets': {}}
        miss = [k for k in NEED if k not in sheets]
        if miss: R['errors'].append('시트 없음 ' + ','.join(miss)); continue
        M = {'name': name, 'anyRef': 1, 'idle': [], 'block': [], 'cell': CELL, 'foot': FOOT, 'cx': CX, 'sheets': {}}; stand = []
        for key, n in NEED.items():
            p = sheets[key]; im = Image.open(p).convert('RGBA')
            if (num, key) in FIX: im = FIX[(num, key)](im)
            errs, feet, bodies = check(im, n, num in FLOAT); R['errors'] += [f'{key}: {e}' for e in errs]
            R['sheets'][key] = {'src': os.path.basename(p), 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'feet': feet, 'body': bodies}
            if key.split('_')[0] in ('idle', 'walk', 'hit'): stand += bodies
            rel = f'assets/r1394/{num}-{slug}/{key}{n}.webp'; M['sheets'][key] = {'path': rel, 'n': n, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
                im.save(dst, 'WEBP', quality=90, method=6)
        stand = sorted(b for b in stand if b > 0); M['vis'] = stand[len(stand) // 2] if stand else 340
        if num in VIS: M['vis'] = VIS[num]
        R['vis'] = M['vis']
        if not R['errors']: out['@samong:' + name] = M
    print(json.dumps(report, ensure_ascii=False, indent=1))
    if apply:
        js = ("// R1394 사몽 전용 2D 몹 그림 표 — scripts/r1394-samong-apply.py 가 Dots SW-2D-R1394 결과(검사 통과분)로 만든다.\n"
              "// R1377 방향 그림 표(enemies)에 '@samong:<사몽 이름>' 으로 덧붙인다. mob-dir-art-r1377.js entry() 가 사몽 몹(id 'sm103:')만 이 이름으로 찾는다.\n"
              "(function(){'use strict';const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;const A="
              + json.dumps(out, ensure_ascii=False, separators=(',', ':')) +
              ";for(const k in A)T.enemies[k]=A[k];const N=new Set(Object.keys(A).map(k=>k.slice(8))),nm=e=>String(e&&e.name||'').replace(/^(?:보스격|보스|중간보스|준보스)\\s*·\\s*/,'').replace(/\\s*·\\s*짙은 형상$/,'').trim();"
              "window.__STORYWORLD_SAMONG_ART_R1394__=Object.freeze({rev:'R1394-samong-art-1',names:[...N],covers:e=>!!e&&String(e.id||'').startsWith('sm103:')&&N.has(nm(e))});})();\n")
        open(os.path.join(ROOT, 'r96', 'client-source', 'samong-art-r1394-data.js'), 'w', encoding='utf-8').write(js)
        print('적용', list(out))

if __name__ == '__main__':
    main()
