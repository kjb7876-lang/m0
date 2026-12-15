#!/usr/bin/env python3
"""R1464 Dots SW-R1464 적용 — 사몽 보스 전용 몸(B)·전용 스킬 fx24(S)·시전 자세 cast_side6(S)을 검사해 webp 로 바꾸고
r96/client-source/samong-boss-dots-r1464-data.js 를 만든다(PIL 만).
사용: python3 scripts/r1464-dots-apply.py <원본 폴더(B1/ B3/ B4/ S4/ S7/ S14/ S17/ F1/)> [--apply]

- 몸: R1377 규격(512칸, 발 줄 488) 8시트 → 표 키 '@samongboss:<이름>'. 같은 이름 일반 몹(검은 고리 = R1394 19)의 '@samong:' 표와 따로
  (mob-dir-art-r1377.js entry 가 사몽 보스면 @samongboss 를 먼저 본다).
- 스킬 fx24: 256칸 6×4, 16fps. Dots 는 최고 알파 102/255(.4)로 구웠는데, 게임은 R1369 규칙(보스 고유 스킬 범위 ≤.7, 몸 자리 ≤.3)이
  그릴 때 다시 깎는다 → 두 번 깎이면 바닥에 묻혀 안 보임. 알파를 ×2(최대 204)로 펴서 R1369 이 최종 투명도를 정하게 한다.
- 시전 자세 cast_side6: 512칸 6장, 보스가 고유 스킬을 쓰는 동안 몸 그림(samong-boss-own-r1464.js castFrame).
- 영문 폴더에 R1369 몸 겹침 낱말(guard·halo·aura·shield·veil·cloak·hurt)·R1377 FX 낱말(ring·shadow) 금지.
"""
import os, sys, json, hashlib, importlib.util
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'scripts', file)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
A94 = _mod('r1394apply', 'r1394-samong-apply.py')
CELL, FOOT, CX = 512, 488, 256
NEED = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
BODY = {'B1': ('b1-rival-superhuman', '상대 초인', False), 'B3': ('b3-seventh-trumpet', '일곱 번째 나팔', True), 'B4': ('b4-black-loop-boss', '검은 고리', True)}  # (폴더, 이름, 부유형)
SKILL = {'S1': ('s1-black-root', '코어 아래의 검은 뿌리'), 'S2': ('s2-stitched-lady', '봉합부인'), 'S3': ('s3-patroller-steps', '순찰자'), 'S4': ('s4-black-loop', '검은 고리'), 'S7': ('s7-rival-vibro', '상대 초인'), 'S14': ('s14-first-trumpet', '첫 번째 나팔'), 'S17': ('s17-seventh-trumpet', '일곱 번째 나팔'), 'S5': ('s5-kang-emotion-surge', '강재헌'), 'S6': ('s6-cult-seal-cross', '교주의 인장'), 'S8': ('s8-command-wire', '검은 명령선'), 'S9': ('s9-persona-mirror', '페르소나'), 'S10': ('s10-choice-wall', '총지배인'), 'S18': ('s18-counsel-slab', '미카엘라'), 'S11': ('s11-guest-clap-frost', '백색 손님'), 'S12': ('s12-judge-gavel-fold', '재판관'), 'S13': ('s13-paper-king-rampart', '종이 왕'), 'S15': ('s15-white-sniper-tracks', '백색 사수'), 'S16': ('s16-manuscript-ink-squall', '스토리텔러')}  # 경로 낱말: R1369 BODY(orbit·guard·aura…)·EXCLUDE(rain·fog·mist…) 피함
ALPHA_K = 2.0
FIX = {}  # (B번호, 시트) → 손질

# ---- QA 3차(12-10) 검은 고리 보스 B4 손질: 8.48 미달 — 공격이 안 읽힘·검은 한 덩어리·쓰러짐 첫 칸 검은 원판 ----
from PIL import ImageChops, ImageFilter, ImageEnhance, ImageDraw
def _cells(im, n): return [im.crop((i * CELL, 0, i * CELL + CELL, CELL)) for i in range(n)]
def _join(C):
    out = Image.new('RGBA', (CELL * len(C), CELL), (0, 0, 0, 0))
    for i, c in enumerate(C): out.paste(c, (i * CELL, 0))
    return out
def _mask(c): return c.split()[3].point(lambda v: 255 if v > 60 else 0)
def _rim(c):
    """금속 반사광: 몸 전체 밝기 ×1.3, 가장자리 띠(9px)에 위쪽일수록 센 은빛 스크린 덧칠"""
    a = c.split()[3]; m = _mask(c); bb = m.getbbox()
    if not bb: return c
    rgb = ImageEnhance.Brightness(c.convert('RGB')).enhance(1.3)
    edge = ImageChops.subtract(m, m.filter(ImageFilter.MinFilter(9))).filter(ImageFilter.GaussianBlur(1.5))
    y0, y1 = bb[1], bb[3]; grad = Image.new('L', (CELL, CELL), 0); gd = ImageDraw.Draw(grad)
    for y in range(CELL):
        t = 0 if y < y0 else min(1, (y - y0) / max(1, y1 - y0)); gd.line([(0, y), (CELL, y)], fill=int(255 * (1 - .55 * t)))
    w = ImageChops.multiply(edge, grad).point(lambda v: int(v * .75))
    hi = ImageChops.screen(rgb, Image.new('RGB', (CELL, CELL), (205, 210, 222)))
    rgb = Image.composite(hi, rgb, w); out = rgb.convert('RGBA'); out.putalpha(a); return out
def _place(c, ang, sc, sy=1.0):
    """칸을 몸 상자 가운데로 돌리고(ang°) 키우고(sc) 세로로 눌러(sy) 발 아래끝을 원래 줄에 맞춤"""
    bb = _mask(c).getbbox()
    if not bb: return c
    cx, cy, bot = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, bb[3]
    r = c.rotate(ang, resample=Image.BICUBIC, center=(cx, cy))
    if sc != 1 or sy != 1:
        W, H = int(CELL * sc), int(CELL * sc * sy); r = r.resize((W, H), Image.BICUBIC)
        t = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0)); t.paste(r, (int(cx - cx * sc), int(cy - cy * sc * sy))); r = t
    b2 = _mask(r).getbbox()
    if b2:
        t = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0)); t.paste(r, (0, bot - b2[3])); r = t
    return r
def _hole(c):
    f = _mask(c).copy(); ImageDraw.floodfill(f, (0, 0), 128); return f.point(lambda v: 255 if v == 0 else 0)
def _glow(c, k):
    """정점: 고리 안쪽 빈 구멍에 창백한 빛(닫힌 고리가 시간을 삼키는 순간)"""
    H = _hole(c); bb = H.getbbox()
    if not bb: return c
    cx, cy, rx, ry = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, max(1, (bb[2] - bb[0]) / 2), max(1, (bb[3] - bb[1]) / 2)
    rad = Image.new('L', (CELL, CELL), 0); rd = ImageDraw.Draw(rad)
    for i in range(24, 0, -1):  # 가운데가 가장 밝고 테두리 쪽으로 옅어지는 동심 타원
        f = i / 24; rd.ellipse((cx - rx * f, cy - ry * f, cx + rx * f, cy + ry * f), fill=int(255 * (1 - .7 * f)))
    h = ImageChops.multiply(H.filter(ImageFilter.GaussianBlur(8)), rad.filter(ImageFilter.GaussianBlur(4))).point(lambda v: min(255, int(v * k * 1.25)))
    g = Image.new('RGBA', (CELL, CELL), (232, 226, 255, 0)); g.putalpha(h)
    return Image.alpha_composite(g, c)
B4_ANG, B4_SC, B4_GLOW = [0, 8, 22, 36, 22, 8], [1, 1.02, 1.06, 1.08, 1.04, 1.0], {2: .62, 3: .85, 4: .4}
def b4_atk(im):
    C = [_place(_rim(c), B4_ANG[i], B4_SC[i]) for i, c in enumerate(_cells(im, 6))]
    return _join([_glow(c, B4_GLOW[i]) if i in B4_GLOW else c for i, c in enumerate(C)])
def b4_plain(n): return lambda im: _join([_rim(c) for c in _cells(im, n)])
def b4_death(idle_cell):
    """쓰러짐 6칸(Dots 죽음 시트 없음): 고리가 돌며 바닥으로 눕고 어두워짐 — R462 가 .16초씩 넘김(구멍은 끝까지 남음)"""
    SY, AN, BR, AL = [1, .85, .65, .45, .3, .2], [0, 10, 20, 30, 40, 50], [1, .85, .7, .56, .46, .38], [1, 1, 1, .9, .78, .62]
    out = []
    for i in range(6):
        c = _place(idle_cell, AN[i], 1.0, SY[i]); a = c.split()[3].point(lambda v, k=AL[i]: int(v * k))
        rgb = ImageEnhance.Brightness(c.convert('RGB')).enhance(BR[i]).convert('RGBA'); rgb.putalpha(a); out.append(rgb)
    return _join(out)
# ---- QA 5차(12-10) 순찰자 S3 손질: 발자국 fx 가 옅은 흰 얼룩(VFX 7.48)·시전 6칸이 걷기와 구분 안 됨(8.52) ----
def s3_fx(im):
    """발자국을 젖은 먹·핏빛 자국으로(밝기 → 어두운 붉은 먹), 알파 ×1.6 후 .6(153) 상한 — 표 scale 1.5 로 크기"""
    r, g, b, a = im.split(); L = im.convert('L')
    R_ = L.point(lambda v: int(92 + v * .34)); G_ = L.point(lambda v: int(22 + v * .1)); B_ = L.point(lambda v: int(20 + v * .09))  # 녹슨 붉은 자국 — 어두운 나무 바닥(S-02)에서 먹색은 묻힘(헤드리스 12-10), 피 웅덩이·튐 없음(15세)
    return Image.merge('RGBA', (R_, G_, B_, a.point(lambda v: min(153, int(v * 1.6)))))
def s3_cast(im):
    """열쇠 꾸러미를 들어 흔드는 칸(3)을 세 칸 머물게 하고 가운데 칸은 1.06배(발 기준) — 0,2,3,3*,3,5"""
    C = _cells(im, 6); big = C[3]; bb = _mask(big).getbbox()
    if bb:
        W, H = int(CELL * 1.06), int(CELL * 1.06); r = big.resize((W, H), Image.BICUBIC); cx = (bb[0] + bb[2]) / 2
        t = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0)); t.paste(r, (int(cx - cx * 1.06), int(bb[3] - bb[3] * 1.06))); big = t
    return _join([C[0], C[2], C[3], big, C[3], C[5]])
def s5_fx(im):
    """감정 해일을 밝은 은보랏빛으로(밝기 ×1.5+보랏빛) — Dots 원본 회백색(정점 밝기 약 98)은 S-04 탑 회색 돌바닥에서 묻힘(헤드리스 12-11). 알파·모양은 그대로"""
    r, g, b, a = im.split(); L = im.convert('L')
    R_ = L.point(lambda v: min(255, int(40 + v * 1.45))); G_ = L.point(lambda v: min(255, int(30 + v * 1.4))); B_ = L.point(lambda v: min(255, int(62 + v * 1.5)))
    return Image.merge('RGBA', (R_, G_, B_, a))
def s6_fx(im):
    """QA 7차(12-11) S6 7.66 미달 손질: 붉은 밀랍 테두리를 진홍으로(R ×1.35+14, G ×.7, B ×.75 — 붉은 픽셀만), 찍히는 정점 칸(6~9) 알파 ×1.25.
    원본은 화면에서 손톱만 한 분홍 꽃무늬로 바닥 갈색·글자 무늬에 섞임. 크기는 표 scale 1.6"""
    im = im.copy(); px = im.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if a and r > g + 30: r, g, b = min(255, int(r * 1.35 + 14)), int(g * .7), int(b * .75)
            if a and 256 <= y < 512 and x < 1024: a = min(255, int(a * 1.25))  # 2행 0~3칸 = 6~9칸
            px[x, y] = (r, g, b, a)
    return im
def s8_fx(im):
    """S8 검은 명령선: 검은 선 몸은 그대로, 붉은 신호선만 달군 빛(R → 150+R×.8, G ×.85) — 원본(정점 R 약 126)은 S-06 어두운 초록 바닥에서 안 읽힘(헤드리스 12-11). 크기는 표 scale 1.4"""
    r, g, b, a = im.split(); px = im.copy().load(); W, H = im.size; out = im.copy(); o = out.load()
    for y in range(H):
        for x in range(W):
            R_, G_, B_, A_ = px[x, y]
            if A_ and R_ > G_ + 40: o[x, y] = (min(255, int(150 + R_ * .8)), int(G_ * .85), B_, A_)
    return out
def s9_fx(im):
    """S9 페르소나 거울 분신: 회청 유리 조각을 밝은 얼음빛으로(밝기 ×1.5+푸른 기운) — 원본(정점 밝기 약 98)은 S-07 회색 돌바닥에서 묻힘. 알파·모양 그대로, 크기는 표 scale 1.5.
    게임에서는 R1095 가 페르소나 소유 이펙트를 연지·주홍 한 빛으로 물들임(사용자 11-16 페르소나 고유색) — 밝기를 올려야 그 붉은 유리 조각이 바닥에서 읽힘"""
    r, g, b, a = im.split(); L = im.convert('L')
    R_ = L.point(lambda v: min(255, int(18 + v * 1.42))); G_ = L.point(lambda v: min(255, int(34 + v * 1.5))); B_ = L.point(lambda v: min(255, int(70 + v * 1.6)))
    return Image.merge('RGBA', (R_, G_, B_, a))
def s18_fx(im):
    """S18 미카엘라(마지막에 남은 사람): 상담실 판석·빈 액자 파편(정점 밝기 약 66, 무채색)이 M-1 어두운 상담실 바닥에 검은 얼룩으로만 보임(헤드리스 12-11)
    → 채널마다 밝기 ×1.6~1.9 + 회청 기운(Dots 지시 '회청색 판석'), 갈색 액자는 따뜻한 쪽 유지. 알파·모양 그대로(타깃 중심 27px 알파 ≤96 규격 유지), 크기는 표 scale 1.5"""
    r, g, b, a = im.split()
    lit = Image.merge('RGBA', (r.point(lambda v: min(255, int(24 + v * 1.75))), g.point(lambda v: min(255, int(30 + v * 1.85))), b.point(lambda v: min(255, int(50 + v * 2.05))), a))  # 먹 테 가장자리 섞임만큼 한 단 더 밝게
    # QA 10차(7.62): 게임에서 회색 바닥·벽 위 반투명 회청 얼룩 → 정점 칸(7~18) 판석 알파 ×1.4 + 모든 칸 먹 그림자 테(알파 4px 넓혀 짙은 남먹, 판석 아래)로 바닥·벽과 떼어 냄.
    #  Dots 규격: 타깃 중심 (128,134) 27px 안 알파 ≤ 96 은 손질 뒤에도 원래 값 이하로 유지
    out = Image.new('RGBA', lit.size)
    for i in range(24):
        box = ((i % 6) * 256, (i // 6) * 256, (i % 6) * 256 + 256, (i // 6) * 256 + 256); c = lit.crop(box); ca = c.split()[3]
        if 7 <= i <= 18: ca = ca.point(lambda v: min(255, int(v * 1.4)))
        body = Image.merge('RGBA', c.split()[:3] + (ca,))
        sh = Image.new('RGBA', (256, 256), (14, 18, 28, 0)); sh.putalpha(ca.filter(ImageFilter.MaxFilter(9)).point(lambda v: int(v * .8)))
        sh.alpha_composite(body)
        a0 = c.split()[3]; A = sh.split()[3]
        for y in range(134 - 27, 134 + 28):
            for x in range(128 - 27, 128 + 28):
                if (x - 128) ** 2 + (y - 134) ** 2 <= 27 * 27: A.putpixel((x, y), min(A.getpixel((x, y)), a0.getpixel((x, y)), 96))
        sh.putalpha(A); out.paste(sh, box)
    return out
def ink_rim(lit, cells=range(7, 19), mul=1.4, grow=9, k=.8, keep=None):
    """판석·서리처럼 바닥과 같은 톤의 fx 를 바닥에서 떼어 냄(S18 QA 11차 통과 방식): 정점 칸 알파 ×mul + 알파를 grow px 넓힌 남먹 그림자 테를 아래에 깔기.
    keep=(cx, cy, r, cap): Dots 타깃 중심 반경 안 알파는 원래 값·cap 이하로 유지"""
    out = Image.new('RGBA', lit.size)
    for i in range(24):
        box = ((i % 6) * 256, (i // 6) * 256, (i % 6) * 256 + 256, (i // 6) * 256 + 256); c = lit.crop(box); ca = c.split()[3]
        if i in cells: ca = ca.point(lambda v: min(255, int(v * mul)))
        body = Image.merge('RGBA', c.split()[:3] + (ca,))
        sh = Image.new('RGBA', (256, 256), (14, 18, 28, 0)); sh.putalpha(ca.filter(ImageFilter.MaxFilter(grow)).point(lambda v: int(v * k)))
        sh.alpha_composite(body)
        if keep:
            cx, cy, r, cap = keep; a0 = c.split()[3]; A = sh.split()[3]
            for y in range(cy - r, cy + r + 1):
                for x in range(cx - r, cx + r + 1):
                    if (x - cx) ** 2 + (y - cy) ** 2 <= r * r: A.putpixel((x, y), min(A.getpixel((x, y)), a0.getpixel((x, y)), cap))
            sh.putalpha(A)
        out.paste(sh, box)
    return out
def s11_fx(im):
    """S11 백색 손님 박수 서리 고리: 가는 흰 서리·양식기 파편이 RB-6 회색 바닥에서 실선 몇 가닥으로만 보임(헤드리스 12-11) → 색은 그대로, 정점 칸 알파 ×1.3 + 먹 그림자 테, 표 scale 1.6"""
    return ink_rim(im, cells=range(4, 19), mul=1.3, grow=7)
def s12_fx(im):
    """S12 재판관 의사봉 판석 접힘: 짙은 회색 판석(밝기 약 104)·종이칼이 RC-3 푸른 밤 바닥에 묻힘(헤드리스 12-11) → 판석을 밝은 양피지 돌빛(따뜻한 회백)으로 ×1.5, 먹 그림자 테, 표 scale 1.6"""
    r, g, b, a = im.split()
    lit = Image.merge('RGBA', (r.point(lambda v: min(255, int(30 + v * 1.5))), g.point(lambda v: min(255, int(26 + v * 1.45))), b.point(lambda v: min(255, int(18 + v * 1.3))), a))
    return ink_rim(lit, cells=range(6, 19), mul=1.3, grow=7)
def s13_fx(im):
    """S13 종이 왕 종이 성벽: 베이지 종이 성벽(밝기 약 154)은 읽히지만 RC-6 종이 바닥과 비슷한 색 → 먹 그림자 테로 성벽 윤곽만 세움(정점 칸 알파 ×1.15), 표 scale 1.5·py 179(성벽 밑동)"""
    return ink_rim(im, cells=range(5, 19), mul=1.15, grow=7)
def s15_fx(im):
    """S15 백색 사수 승전식 저격: 회색 발자국 탄흔(밝기 약 105, 칸당 2천 픽셀)이 작고 어두움 → 은빛으로 밝게(+28, ×1.55)·정점 칸 알파 ×1.4·먹 그림자 테, 표 scale 1.6·py 180(탄착 밑동)"""
    r, g, b, a = im.split()
    lit = Image.merge('RGBA', (r.point(lambda v: min(255, int(28 + v * 1.55))), g.point(lambda v: min(255, int(30 + v * 1.58))), b.point(lambda v: min(255, int(36 + v * 1.62))), a))
    return ink_rim(lit, cells=range(2, 20), mul=1.4, grow=7)
def s16_fx(im):
    """S16 스토리텔러 원고 잉크 소나기: 먹 안개(밝기 약 87)·회색 낱장이 정점에서도 알파 약 .7 → RF 어두운 바닥에 먹이 묻힘
    → 낱장(밝기 ≥ 110)은 양피지빛으로 밝게, 정점 칸(3~16) 알파 ×1.4, 먹 덩어리 아래 옅은 종이빛 테(알파 넓힘 3px, .3 — .45·5px 는 헤드리스 RF 에서 먹이 종이 덩어리로 묻힘)로 바닥과 뗌. 표 scale 1.5"""
    from PIL import ImageFilter
    out = Image.new('RGBA', im.size)
    for i in range(24):
        box = ((i % 6) * 256, (i // 6) * 256, (i % 6) * 256 + 256, (i // 6) * 256 + 256); c = im.crop(box)
        r, g, b, a = c.split(); lum = Image.merge('RGB', (r, g, b)).convert('L')
        m = lum.point(lambda v: 255 if v >= 110 else 0)
        lit = Image.merge('RGB', (r.point(lambda v: min(255, int(22 + v * 1.25))), g.point(lambda v: min(255, int(18 + v * 1.22))), b.point(lambda v: min(255, int(10 + v * 1.12)))))
        rgb = Image.composite(lit, Image.merge('RGB', (r, g, b)), m)
        if 3 <= i <= 16: a = a.point(lambda v: min(255, int(v * 1.4)))
        c = Image.merge('RGBA', (*rgb.split(), a))
        if 3 <= i <= 16:
            ink = Image.composite(a, Image.new('L', a.size, 0), lum.point(lambda v: 255 if v < 90 else 0))
            rim = ink.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(2)).point(lambda v: int(v * .3))
            sh = Image.merge('RGBA', (*Image.new('RGB', a.size, (214, 202, 178)).split(), rim)); sh.alpha_composite(c); c = sh
        out.paste(c, box[:2])
    return out
def s15_cast(im):
    """S15 백색 사수 시전(QA 13차 8.64: 총이 늘어진 손짓·가리키기뿐이라 '사수'로 안 읽힘, QA 권고 ②) → 손짓이 곧 발사 명령으로 읽히게
    3번째 칸 손 내밂(손끝 ≈ 390,160)에 은빛 모임 섬광, 4번째 칸 가리킴(손끝 ≈ 405,159)에서 칸 끝까지 은빛 조준선+손끝 섬광. 원본 몸 픽셀은 그대로(위에만 얹음)"""
    from PIL import ImageDraw, ImageFilter
    out = im.copy()
    def put(i, draw_fn, fade=1.0):
        lay = Image.new('RGBA', (512, 512)); draw_fn(ImageDraw.Draw(lay))
        glow = lay.filter(ImageFilter.GaussianBlur(5)); ga = glow.split()[3].point(lambda v: int(min(255, v * 1.6) * fade * .8))
        g = Image.merge('RGBA', (*Image.new('RGB', (512, 512), (176, 206, 236)).split(), ga))
        core = lay.split()[3].point(lambda v: int(v * fade)); c = Image.merge('RGBA', (*lay.convert('RGB').split(), core))
        box = (i * 512, 0, i * 512 + 512, 512); cell = out.crop(box); cell.alpha_composite(g); cell.alpha_composite(c); out.paste(cell, box)
    def star(d, x, y, r, w):
        d.ellipse((x - w, y - w, x + w, y + w), fill=(248, 252, 255, 255))
        d.polygon([(x - r, y), (x, y - w * .7), (x + r, y), (x, y + w * .7)], fill=(236, 244, 255, 255))
        d.polygon([(x, y - r * .6), (x + w * .7, y), (x, y + r * .6), (x - w * .7, y)], fill=(236, 244, 255, 255))
    def line(d, x0, y0, x1, y1):
        d.line((x0, y0, x1, y1), fill=(232, 242, 255, 255), width=4); d.line((x0, y0, x1, y1), fill=(255, 255, 255, 255), width=2)
    put(2, lambda d: star(d, 392, 160, 16, 5))
    put(3, lambda d: (line(d, 410, 159, 508, 157), star(d, 409, 159, 24, 7)))
    # 5번째 칸 잔상선은 뺌(QA 14차: 손을 내린 칸에서 손끝과 떨어져 허공에 뜬 선 조각으로 보임)
    return out
FX_LOSSLESS = {'S8'}
FX_FIX = {'S3': s3_fx, 'S5': s5_fx, 'S6': s6_fx, 'S8': s8_fx, 'S9': s9_fx, 'S18': s18_fx, 'S11': s11_fx, 'S12': s12_fx, 'S13': s13_fx, 'S15': s15_fx, 'S16': s16_fx}; CAST_FIX = {'S15': s15_cast}; FX_EXTRA = {'S3': {'scale': 1.5}, 'S5': {'scale': 1.3}, 'S6': {'scale': 1.6}, 'S8': {'scale': 1.4}, 'S9': {'scale': 1.5}, 'S10': {'py': 190, 'scale': 1.5, 'bright': 1.2}, 'S18': {'py': 134, 'scale': 1.7}, 'S12': {'py': 122, 'scale': 1.6}, 'S11': {'scale': 1.6}, 'S13': {'py': 179, 'scale': 1.5}, 'S15': {'py': 180, 'scale': 1.6}, 'S16': {'scale': 1.5}}  # S10 선택지 벽은 문 밑동(y≈193)을 자리 점에 세움(RB 세피아 바닥에서 작고 옅어 1.5배·밝기 1.2), S18 은 Dots 타깃 중심 (128,134)
# QA 재심사(12-10 13:0xZ): S3 시전 6칸은 열쇠를 드는 칸이 없어 걷기로 읽힘(8.60) → 시전 자세는 빼고 R380 기본 몸 유지, Dots 새 시전 칸 재요청
CAST_FACING = {'S3': 'left'}  # S3 r2 는 왼쪽(오른손 열쇠를 앞으로) 보는 시트 — 나머지 시전 시트는 오른쪽
CAST_WHEN = {'S9': 'persona-hwando-w', 'S18': 'persona-michaela-w'}  # S9 페르소나 시전 자세는 환도 얼굴 한 가지(Dots 12-11) — 그 얼굴 그림일 때만
CAST_OFF = set()  # S16 r1 시전 몸은 QA 15차(8.52, 다른 인물)로 껐다가 Dots r2(12-11 14:08Z, R380 마디 갑주·종이 얼굴 그대로, sha f0d559a8)로 다시 켬
CAST_REV = {'S16': 'r2'}
# R1377 표 몸인데 '@samong:' 표가 없는 보스: 시전 자세 사본을 만들 원본 표 키(총지배인 = 새빛호텔 총지배인 본인 R1395/013; 본편 b06-boss 표 자체는 안 건드림)
CAST_HOST = {'S10': 'b06-boss@ep1b06'}  # S3 r2(12-10 14:16Z) 받음 — 예전 r1 은 열쇠 드는 칸이 없어 뺐었음
for _k, _n in NEED.items(): FIX[('B4', _k)] = b4_atk if _k.startswith('atk_') else b4_plain(_n)

# 제 R380 그림 보스는 frameFor 칸으로 시전 자세를 그린다 → 엔진이 visibleHeight 를 보스 키로 맞추므로, R380 시트의 (visibleHeight ÷ 실제 몸 키) 비율을
#  시전 칸 몸 키에 곱해 같은 축척으로 그린다(검은 뿌리 R380 = vh 90 / 몸 약 50 — 비율 없이 두면 시전 자세가 두 배로 커짐, 헤드리스 12-10)
R380_OF = {'코어 아래의 검은 뿌리': 'samong-p2-core-root-v1', '봉합부인': 'samong-hostess-boss-v1', '순찰자': 'samong-patroller-boss-v1', '강재헌': 'samong-s04-kang-jaeheon-v1', '검은 명령선': 'samong-s06-command-wire-v1', '페르소나': 'persona-hwando-w', '미카엘라': 'persona-michaela-w', '백색 손님': 'reverse-m086-v4-right', '재판관': 'reverse-m089-v4-right', '백색 사수': 'reverse-m093-v1-right', '스토리텔러': 'samong-rf-storyteller-v1'}
def r380k(name):
    mid = R380_OF.get(name)
    if not mid: return 1.0
    idx = json.load(open(os.path.join(ROOT, 'r96', 'runtime-text', 'assets', 'r380', 'mobs', 'index.json'), encoding='utf-8'))
    m = next(x for x in idx['mobs'] if x['id'] == mid); cw, ch = m['cell']; im = Image.open(os.path.join(ROOT, 'r96', 'runtime-text', m['path'])).convert('RGBA'); a = im.split()[3].point(lambda v: 255 if v > 60 else 0)
    hs = sorted(b[3] - b[1] for b in (a.crop((i * cw, 0, i * cw + cw, ch)).getbbox() for i in range(im.width // cw)) if b)
    return m['visibleHeight'] / hs[len(hs) // 2]

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def main():
    src = sys.argv[1]; apply = '--apply' in sys.argv
    out = {'bodies': {}, 'fx': {}, 'cast': {}}; report = {}
    for b, (slug, name, fl) in BODY.items():
        R = report[b] = {'name': name, 'errors': [], 'sheets': {}}
        M = {'name': name, 'r1464': b, 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': CELL, 'foot': FOOT, 'cx': CX, 'sheets': {}}; stand = []
        for key, n in NEED.items():
            p = os.path.join(src, b, f'{key}{n}.png')
            if not os.path.exists(p): R['errors'].append('없음 ' + key); continue
            im = Image.open(p).convert('RGBA')
            if (b, key) in FIX: im = FIX[(b, key)](im)
            errs, feet, bodies = A94.check(im, n, fl); R['errors'] += [f'{key}: {e}' for e in errs]
            R['sheets'][key] = {'sha256': sha(p), 'feet': feet, 'body': bodies}
            if key.split('_')[0] in ('idle', 'walk', 'hit'): stand += bodies
            rel = f'assets/r1464/{slug}/{key}{n}.webp'; M['sheets'][key] = {'path': rel, 'n': n, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
        if b == 'B4' and 'idle_side' in M['sheets']:
            idle0 = _rim(Image.open(os.path.join(src, b, 'idle_side4.png')).convert('RGBA').crop((0, 0, CELL, CELL)))
            dim = b4_death(idle0); errs, feet, _ = A94.check(dim, 6, fl); R['errors'] += [f'death_side: {e}' for e in errs if '몸' not in e]
            rel = f'assets/r1464/{slug}/death_side6.webp'; M['sheets']['death_side'] = {'path': rel, 'n': 6, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); dim.save(dst, 'WEBP', quality=90, method=6)
        stand = sorted(x for x in stand if x > 0); M['vis'] = max(250, stand[len(stand) // 2]) if stand else 340; R['vis'] = M['vis']
        if not R['errors']: out['bodies']['@samongboss:' + name] = M
    for s, (slug, name) in SKILL.items():
        R = report[s] = {'name': name, 'errors': []}
        fx = os.path.join(src, s, 'fx24.png'); cs = os.path.join(src, s, 'cast_side6.png')
        for p, size in ((fx, (1536, 1024)),) + (() if s in CAST_OFF else ((cs, (3072, 512)),)):
            if not os.path.exists(p): R['errors'].append('없음 ' + os.path.basename(p)); continue
            im = Image.open(p).convert('RGBA')
            if im.size != size: R['errors'].append(f'{os.path.basename(p)} 크기 {im.size}'); continue
            R[os.path.basename(p)] = sha(p)
            if p == fx and s in FX_FIX: im = FX_FIX[s](im)
            if p == cs and s in CAST_FIX: im = CAST_FIX[s](im)
            if p == fx:
                r, g, bb, a = im.split(); R['alphaMax'] = a.getextrema()[1]; K = ALPHA_K if R['alphaMax'] <= 128 else 1.0; R['alphaK'] = K  # 최고 알파를 .4 로 구운 시트만 ×2 (S2·S3 는 255 로 옴)
                im = Image.merge('RGBA', (r, g, bb, a.point(lambda v, K=K: min(255, int(v * K)))))
                rel = f'assets/r1464/fx/{slug}-fx24.webp'; out['fx'][name] = {'path': rel, 'cell': 256, 'n': 24, 'cols': 6, 'fps': 16, 'py': 128}; out['fx'][name].update(FX_EXTRA.get(s, {}))
            else:
                errs, feet, cb = A94.check(im, 6, True); R['castFeet'] = feet; cb = sorted(x for x in cb if x > 0); R['castVis'] = cb[len(cb) // 2] if cb else 0; R['errors'] += ['cast: ' + e for e in errs if '발' not in e]
                # R1369 이 몸 그림으로 알아보게 '/atk_side6' (cast_side6 이면 이펙트로 옅어짐)
                rel = f'assets/r1464/{slug}/cast/atk_side6.webp'; out['cast'][name] = {'path': rel, 'cell': 512, 'n': 6, 'fps': 10, 'feet': feet, 'vis': round(R['castVis'] * r380k(name), 1), **({'facing': CAST_FACING[s]} if s in CAST_FACING else {}), **({'host': CAST_HOST[s]} if s in CAST_HOST else {}), **({'when': CAST_WHEN[s]} if s in CAST_WHEN else {}), **({'rev': CAST_REV[s]} if s in CAST_REV else {})}  # vis: R380 제 그림 보스는 frameFor 칸으로 그림(몸 키 기준)
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
                if p == fx and s in FX_LOSSLESS: im.save(dst, 'WEBP', lossless=True, quality=100, method=6)  # 가는 붉은 선은 손실 webp 색 줄임(4:2:0)에 빛이 뭉개짐(S8 R 243→151)
                else: im.save(dst, 'WEBP', quality=90, method=6)
    fin = os.path.join(src, 'F1', 'finisher12.png')
    if os.path.exists(fin):
        im = Image.open(fin).convert('RGBA'); report['F1'] = {'size': im.size, 'sha256': sha(fin)}
        if im.size == (6144, 512):
            # F1 은 이펙트가 아니라 상대 초인 몸이 동력관에서 무너지는 12칸(영웅 없음) → 보스 전용 표의 죽음 시트(R1377 deathOf)로. '/death_side' 이름이라 R1369 이 몸 그림으로 봄
            _, feet, _ = A94.check(im, 12, True); report['F1']['feet'] = feet
            rel = 'assets/r1464/b1-rival-superhuman/death_side12.webp'; out['finisher'] = {'path': rel, 'cell': 512, 'n': 12, 'fps': 18}
            if '@samongboss:상대 초인' in out['bodies']: out['bodies']['@samongboss:상대 초인']['sheets']['death_side'] = {'path': rel, 'n': 12, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
        else: report['F1']['error'] = '크기'
    print(json.dumps(report, ensure_ascii=False, indent=1))
    if apply:
        js = ("// R1464 Dots SW-R1464 사몽 보스 전용 그림 표 — scripts/r1464-dots-apply.py 가 만든다.\n"
              "// 몸: R1377 방향 그림 표(enemies)에 '@samongboss:<이름>'(mob-dir-art-r1377.js entry 가 사몽 보스만 먼저 봄; 같은 이름 일반 몹 '@samong:' 과 따로).\n"
              "// fx·cast·finisher: samong-boss-own-r1464.js 가 고유 스킬 시트·시전 자세·동력관 마무리로 쓴다.\n"
              "(function(){'use strict';const D=" + json.dumps(out, ensure_ascii=False, separators=(',', ':')) +
              ";const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(T&&T.enemies){for(const k in D.bodies)T.enemies[k]=D.bodies[k];"
              "/* 시전 자세: 보스 전용 표(없으면 같은 이름 사몽 표를 얕게 베낀 보스 표)에 cast_side — 같은 이름 일반 몹 표는 건드리지 않음 */"
              "for(const n in D.cast){const kb='@samongboss:'+n,base=T.enemies[kb]||T.enemies['@samong:'+n]||(D.cast[n].host&&T.enemies[D.cast[n].host]);if(!base)continue;const E=T.enemies[kb]===base?base:{...base,sheets:{...base.sheets}};E.sheets.cast_side=D.cast[n];T.enemies[kb]=E;}}"
              "window.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__=Object.freeze({rev:'R1464-dots-1',fx:Object.freeze(D.fx),cast:Object.freeze(D.cast),finisher:D.finisher||null,names:Object.keys(D.bodies).map(k=>k.slice(13))});})();\n")
        for d in ('client-source', 'runtime-text'):
            open(os.path.join(ROOT, 'r96', d, 'samong-boss-dots-r1464-data.js'), 'w', encoding='utf-8').write(js)
        print('적용', list(out['bodies']), list(out['fx']))

if __name__ == '__main__':
    main()
