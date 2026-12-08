#!/usr/bin/env python3
"""R1451 검사(PIL 만) — Dots SW-2D-SAMONG9 3부(S3) 전면 시트 5종이 R1395 표에 들어갔는지 + R1448 2차 QA 미달 206·208 재손질 조건.
정상: 표 키(<id>@<지역>, full=1, game 이름 맞춤)·시트 8장·칸 규격. 경계: 귀퉁이 투명·발 줄·칸 위 안 닿음·떨어진 조각 없음.
완료 조건: 206 모든 칸에 보라 강조점, 208 청록 물듦 없음·코트 회백색·녹슨 얼룩 조금. 회귀: R1448 통과 9종 키, 같은 엔진 id 를 쓰는 다른 인물(집도의 보스)에 번지지 않게 game 이름.
사용: python3 r96/qa/r1451/r1451-sheet-check.py  (끝줄 'R1451 sheet check: PASS n', 실패면 종료 코드 1)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, '..', 'r1448', 'r1448-sheet-check.py'), encoding='utf-8').read()
exec(compile(src[:src.index('# ── 회귀')].replace("os.path.abspath(__file__)", repr(os.path.join(HERE, 'x.py'))), 'r1448-helpers', 'exec'))  # 재는 함수만 빌려 씀(검사 줄은 안 돎)
N8 = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
S3 = {'a08-s1@ep1a08': ('복도 비명잔영', 1), 'mb-ep1a08@ep1a08': ('백의 안정화 감독', 0), 'a11-d1@ep1a11': ('초자아 잠식체', 1), 'u205-mid@u205': ('제14단계 역전 관리자', 0), 'u204-e3@u204': ('문턱 관측거미', 0)}
for k, (game, fl) in S3.items():
    D = RD.get(k)
    if not common('S3 ' + k, D, N8, fl=fl): continue
    ok(D.get('full') == 1, f'S3 {k}: full 아님'); ok(D.get('game') == game, f"S3 {k}: game {D.get('game')!r} ≠ {game!r}(같은 id 다른 인물에 번짐)")
    for key in N8:
        for i, c in enumerate(cells(D, key)):
            bb = mask(c).getbbox(); ok(bb and bb[3] - bb[1] >= 150, f'S3 {k} {key} 칸{i} 키 {bb and bb[3] - bb[1]} < 150')
# ── 216 초자아 잠식체: 원본 그대로는 상위 명도 154~172 라 어두운 바닥에서 옛 그림보다 옅음 → 흰 가면·깃(상위 10% 185 이상)을 살리되
#    검은 몸·금 균열 대비는 남긴다(하위 25% 명도 70 이하). 처음엔 '중앙값 100 이상'으로 썼으나 격자에서 온몸이 흰 덩어리가 돼 인물 대비가 사라짐 → 조건을 대비 유지로 바로잡음(12-08).
def lum4(c):
    px = c.load(); L = sorted((px[x, y][0] * 3 + px[x, y][1] * 6 + px[x, y][2]) // 10 for y in range(0, C, 2) for x in range(0, C, 2) if px[x, y][3] > 160)
    return (L[len(L) // 4], L[len(L) * 9 // 10]) if L else (0, 0)
D = RD.get('a11-d1@ep1a11')
if D:
    for key in N8:
        for i, c in enumerate(cells(D, key)): lo, hi = lum4(c); ok(hi >= 185 and lo <= 70, f'216 {key} 칸{i} 명도 하위25% {lo}·상위10% {hi} (70 이하·185 이상이어야)')
# ── 206 타락천사: 보라 강조점(모든 칸 60px 이상), 208 감염 의료인: 청록 물듦 없음·코트 회백색·녹슨 얼룩
N6 = {'walk_side': 6, 'atk_side': 6, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
D = RD.get('dist06-c1@dist06')
if common('206', D, N6, fl=1):
    for key in N6:
        for i, c in enumerate(cells(D, key)): n = hue_count(c, lambda h, s, v: .68 < h < .8 and s > .4 and v > .6) * 4; ok(n >= 60, f'206 {key} 칸{i} 보라 강조점 {n}px < 60')
D = RD.get('a08-c1@ep1a08')
if common('208', D, N6):
    for key in N6:
        for i, c in enumerate(cells(D, key)):
            t = hue_count(c, lambda h, s, v: .36 < h < .58 and s > .2 and v > .3) * 4; ok(t <= 300, f'208 {key} 칸{i} 청록 {t}px > 300(바닥과 같은 색)')
            r = hue_count(c, lambda h, s, v: (h < .08 or h > .97) and s > .45 and v > .4) * 4; ok(40 <= r <= 2500, f'208 {key} 칸{i} 녹슨 얼룩 {r}px (40~2500 밖)')
            ok(lum(c)[0] >= 110, f'208 {key} 칸{i} 명도 중앙값 {lum(c)[0]} < 110(코트 회백색 아님)')
# ── 회귀: R1448 통과 9종, 아직 미달인 07·207 은 표에 없어야
for k in ('dist05-s1@dist05', 'dist05-c1@dist05', 'dist05-h1@dist05', 'dist03-s1@ep1a09b', 'dist03-s1-w1-r1@ep1a09b', 'a10-s1@ep1a10', 'a08-o1@ep1a08', 'a08-o2@ep1a08'): ok(k in RD, f'회귀: R1395 표에서 {k} 빠짐')
for nm in ('다음 자리를 노리는 사격', '다시 일으켜 세워진 도전자', '박수치는 객석의 잔영'): ok('@samong:' + nm in SA, f'회귀: 사몽 표에서 {nm} 빠짐')
ok('@samong:폭격기억 사이보그 사냥개' not in SA and 'dist06-m1@dist06' not in RD, '미달 07·207 이 표에 있음')
if fails:
    print('\n'.join('FAIL ' + f for f in fails)); print(f'R1451 sheet check: FAIL {len(fails)} (통과 {n_ok})'); sys.exit(1)
print(f'R1451 sheet check: PASS {n_ok}')
