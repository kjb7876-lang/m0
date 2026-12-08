#!/usr/bin/env python3
"""R1448 검사(PIL 만) — 8.7 미달로 옛 그림을 쓰던 사몽 1부 4종·2부 9종의 손질 시트가 표에 들어갔고, QA 가 짚은 흠이 시트에서 고쳐졌는지 잰다.
정상: 표 키·시트 파일·칸 규격. 완료 조건: 02 총신 뻗음, 04 덩치, 07 위·아래 네발 실루엣, 11 가면 넓이, 2부 명암·강조색·덩치·공격 정점.
경계: 귀퉁이 투명·발 줄·떨어진 조각 없음. 회귀: 이미 적용된 몹 키(R1445a~d)가 그대로 있는지.
사용: python3 r96/qa/r1448/r1448-sheet-check.py   (끝줄 'R1448 sheet check: PASS n' 또는 FAIL 목록, 실패면 종료 코드 1)"""
import os, re, sys, json, colorsys
from PIL import Image, ImageFilter, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
RT = os.path.join(ROOT, 'r96', 'runtime-text'); C, FOOT = 512, 488
fails, n_ok = [], 0
def ok(cond, msg):
    global n_ok
    if cond: n_ok += 1
    else: fails.append(msg)
def table(js):
    s = open(os.path.join(ROOT, 'r96', 'client-source', js), encoding='utf-8').read(); m = re.search(r'const A=(\{.*?\});for', s, re.S)
    return json.loads(m.group(1)) if m else {}
def cells(D, key):
    S = (D.get('sheets') or {}).get(key)
    if not S: return []
    p = os.path.join(RT, S['path'])
    if not os.path.exists(p): return []
    im = Image.open(p).convert('RGBA'); return [im.crop((i * C, 0, i * C + C, C)) for i in range(im.width // C)]
def mask(c, th=40): return c.getchannel('A').point(lambda v: 255 if v > th else 0)
def cols(c):
    m = mask(c); bb = m.getbbox(); px = m.load(); h = bb[3] - bb[1]
    t = [sum(1 for y in range(bb[1], bb[3]) if px[x, y]) for x in range(C)]; body = [x for x in range(C) if t[x] >= .4 * h]
    return m, bb, h, body
def reach(c):
    m, bb, h, body = cols(c); px = m.load()
    if not body: return 0
    cut = bb[1] + int(h * .62); mx = max((x for x in range(C) for y in range(bb[1], cut, 2) if px[x, y]), default=body[-1])
    return (mx - body[-1]) / (body[-1] - body[0] + 1)
def corew(c): m, bb, h, body = cols(c); return (body[-1] - body[0] + 1) / h if body else 0
def aspect(c): bb = mask(c).getbbox(); return (bb[2] - bb[0]) / (bb[3] - bb[1])
def pieces(c):
    m = mask(c, 20).filter(ImageFilter.MaxFilter(9)); n = 0; big = 0; sizes = []
    for y in range(0, C, 2):
        for x in range(0, C, 2):
            if m.getpixel((x, y)) == 255: n += 1; ImageDraw.floodfill(m, (x, y), 1 + n % 250); sizes.append(1 + n % 250)
    h = m.histogram(); s = sorted((h[v] for v in sizes), reverse=True)
    return sum(1 for v in s[1:] if v > 40), (s[0] if s else 0)
def ivory(c):
    px = c.load(); return sum(1 for y in range(C) for x in range(C) if px[x, y][3] > 120 and min(px[x, y][:3]) > 150 and max(px[x, y][:3]) - min(px[x, y][:3]) < 50)
def lum(c):
    px = c.load(); L = sorted((px[x, y][0] * 3 + px[x, y][1] * 6 + px[x, y][2]) // 10 for y in range(0, C, 2) for x in range(0, C, 2) if px[x, y][3] > 160)
    return (L[len(L) // 2], L[len(L) * 9 // 10]) if L else (0, 0)
def hue_count(c, f):
    px = c.load(); n = 0
    for y in range(0, C, 2):
        for x in range(0, C, 2):
            r, g, b, a = px[x, y]
            if a > 120 and f(*colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)): n += 1
    return n
def common(tag, D, need, fl=0):
    ok(bool(D), f'{tag}: 표에 없음')
    if not D: return False
    for key, n in need.items():
        cs = cells(D, key); ok(len(cs) == n, f'{tag} {key}: 칸 {len(cs)} ≠ {n}')
        for i, c in enumerate(cs):
            bb = mask(c).getbbox(); ok(bool(bb), f'{tag} {key} 칸{i} 비었음')
            if not bb: continue
            ok(all(c.getpixel(p)[3] <= 20 for p in ((0, 0), (C - 1, 0), (0, C - 1), (C - 1, C - 1))), f'{tag} {key} 칸{i} 귀퉁이 불투명')
            ok(abs(bb[3] - FOOT) <= (40 if fl else 8), f'{tag} {key} 칸{i} 발 y={bb[3]}')
            ok(bb[1] > 2, f'{tag} {key} 칸{i} 위 끝이 칸에 닿음(잘림)')
            p, _ = pieces(c); ok(p == 0, f'{tag} {key} 칸{i} 떨어진 조각 {p}개')
    return True
N8 = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
SA = table('samong-art-r1394-data.js'); RD = table('mob-2d-r1395-data.js')
# ── 회귀: R1445a~d 로 이미 들어간 키
for nm in ('붉은 교정 표시', '기운 누더기 골렘', '검은 고리', '규칙을 어기지 않는 마네킹', '백은 없는 그림자', '되살아난 방패동료', '불면병동 무안 환자', '교주의 인장', '종이 왕'):
    ok('@samong:' + nm in SA, f'회귀: 사몽 표에서 {nm} 빠짐')
for k in ('dist04-c2@dist04', 'dist06-h1@dist06', 'a08-o1@ep1a08', 'a08-o2@ep1a08'): ok(k in RD, f'회귀: R1395 표에서 {k} 빠짐')
# ── 02 다음 자리를 노리는 사격: 옆 대기·걷기 모든 칸 총신이 몸 폭 0.6배 이상 앞으로(위 62% 높이), 피격·공격은 나빠지지 않음
D = SA.get('@samong:다음 자리를 노리는 사격')
if common('02', D, N8):
    for key, lo in (('idle_side', .6), ('walk_side', .6), ('hit_side', .3), ('atk_side', .4)):
        for i, c in enumerate(cells(D, key)): r = reach(c); ok(r >= lo, f'02 {key} 칸{i} 총신 뻗음 {r:.2f} < {lo}')
# ── 04 다시 일으켜 세워진 도전자: 몸통 폭/키 0.38 이상(1차 0.32~0.33 의 약 1.2배), 투구 차가운 반사점(푸른 기 밝은 점)
D = SA.get('@samong:다시 일으켜 세워진 도전자')
if common('04', D, N8):
    for key in ('idle_side', 'walk_down', 'walk_up'):
        for i, c in enumerate(cells(D, key)): w = corew(c); ok(w >= .38, f'04 {key} 칸{i} 몸통 폭/키 {w:.2f} < .38')
    for i, c in enumerate(cells(D, 'idle_side')):
        bb = mask(c).getbbox(); head = c.crop((0, bb[1], C, bb[1] + (bb[3] - bb[1]) // 5)); px = head.load()
        n = sum(1 for y in range(head.height) for x in range(C) if px[x, y][3] > 160 and px[x, y][2] - px[x, y][0] >= 14 and px[x, y][2] > 150)
        ok(n >= 12, f'04 idle_side 칸{i} 투구 차가운 반사점 {n}px < 12')
# ── QA 미달(1차 07 8.66→8.68, 2차 206 8.68·207 8.55·208 8.55): 옛 그림 유지 — 표에 넣지 않는다(재손질·Dots 다음 판 뒤 다음 PR)
HOLD = {'@samong:폭격기억 사이보그 사냥개', 'dist06-m1@dist06'}  # 206·208 은 R1451 에서 재손질해 다시 넣음(조건은 r1451 검사)
R1451 = {'dist06-c1@dist06', 'a08-c1@ep1a08'}
for k in HOLD: ok(k not in SA and k not in RD, f'미달 몹 {k} 가 표에 있음(옛 그림 유지해야 함)')
# ── 07 사냥개: 위·아래 모든 칸이 네발 긴 몸(가로/세로 0.7 이상; 1차 정면 0.40~0.62)
D = SA.get('@samong:폭격기억 사이보그 사냥개')
if D and common('07', D, N8):  # HOLD 인 동안은 안 탐
    for key in ('walk_up', 'atk_up', 'walk_down', 'atk_down'):
        for i, c in enumerate(cells(D, key)): a = aspect(c); ok(a >= .7, f'07 {key} 칸{i} 가로/세로 {a:.2f} < .7')
    ok(D.get('vis', 0) >= 250, f"07 vis {D.get('vis')} < 250")
    # QA 1차(8.66): 은백색으로 바램 → 강철색(명도 중앙값 ≤ 86, 1차 적용본 100 안팎), 호박색 눈(옆 시트 모든 칸 20px 이상; 뒤통수 칸 없음)
    for key in N8:
        for i, c in enumerate(cells(D, key)): m = lum(c)[0]; ok(m <= 86, f'07 {key} 칸{i} 명도 중앙값 {m} > 86(바램)')
    for key in ('idle_side', 'walk_side', 'atk_side', 'hit_side'):
        for i, c in enumerate(cells(D, key)):
            n = hue_count(c, lambda h, s, v: .06 < h < .13 and s > .6 and v > .8) * 4; ok(n >= 20, f'07 {key} 칸{i} 호박색 눈 {n}px < 20')
# ── 11 박수치는 객석의 잔영: 밝은 가면 넓이 1차(옆 165·정면 500px)의 1.6배 이상
D = SA.get('@samong:박수치는 객석의 잔영')
if common('11', D, N8, fl=1):
    for key, lo in (('idle_side', 265), ('walk_side', 220), ('walk_down', 800)):
        for i, c in enumerate(cells(D, key)): v = ivory(c); ok(v >= lo, f'11 {key} 칸{i} 가면 밝은 넓이 {v} < {lo}')
# ── 2부 9종
N6 = {'walk_side': 6, 'atk_side': 6, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
S2 = {'dist05-s1@dist05': {'peak': 12}, 'dist05-c1@dist05': {'w': .40, 'peak': 12}, 'dist05-h1@dist05': {'w': .36, 'hue': (lambda h, s, v: h < .1 and s > .45 and v > .5, 250)},
      'dist06-c1@dist06': {}, 'dist06-m1@dist06': {'w': .27}, 'a08-c1@ep1a08': {'hue': (lambda h, s, v: .36 < h < .58 and s > .2 and v > .3, 1500)},
      'dist03-s1@ep1a09b': {'hue': (lambda h, s, v: (h < .04 or h > .96) and s > .35 and v > .3, 900)}, 'dist03-s1-w1-r1@ep1a09b': {'hue': (lambda h, s, v: (h < .04 or h > .96) and s > .45 and v > .35, 900)},
      'a10-s1@ep1a10': {'fl': 1}}
for k, R in S2.items():
    D = RD.get(k)
    if k in HOLD or k in R1451: continue
    if not common('S2 ' + k, D, N6, fl=1 if k in ('dist06-c1@dist06', 'dist06-m1@dist06', 'a10-s1@ep1a10') else 0): continue
    ok(D.get('full') == 1, f'S2 {k}: full 아님')
    c0 = cells(D, 'walk_side')[0]; p50, p90 = lum(c0)
    ok(p50 >= 96 and p90 >= 150, f'S2 {k}: 명도 중앙 {p50}(≥96)·상위 {p90}(≥150) — 어두운 바닥에 묻힘')
    if 'w' in R: w = corew(c0); ok(w >= R['w'], f"S2 {k}: 몸통 폭/키 {w:.2f} < {R['w']}")
    if 'hue' in R: f, lo = R['hue']; v = hue_count(c0, f); ok(v >= lo, f'S2 {k}: 강조색 {v} < {lo}')
    if 'peak' in R:
        a = cells(D, 'atk_side'); b0, b2 = mask(a[0]).getbbox(), mask(a[2]).getbbox(); d = b2[2] - b0[2]
        ok(d >= R['peak'], f"S2 {k}: 공격 정점이 대기보다 앞으로 {d}px < {R['peak']}")
if fails:
    print('\n'.join('FAIL ' + f for f in fails)); print(f'R1448 sheet check: FAIL {len(fails)} (통과 {n_ok})'); sys.exit(1)
print(f'R1448 sheet check: PASS {n_ok}')
