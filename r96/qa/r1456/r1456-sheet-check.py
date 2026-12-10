#!/usr/bin/env python3
"""R1456 검사(PIL 만) — 늪의 뿔악마 군주(mb-dist02@dist02, 중간보스) 2D 시트를 사용자가 Gemini 나노바나나로 뽑은 9장(2026-12-09, 마젠타 배경)으로 바꿨는지.
정상: R1395 표 키·r1395 번호 456·full·시트 8장·칸 규격(512, 발 줄 488).
완료 조건: 마젠타 배경이 남지 않음(번짐 화소 한 칸 0.3% 이하 — 몸이 이끼 초록이라 초록 대신 마젠타로 받음), ✦ 워터마크가 떨어진 조각으로 남지 않음,
          서 있는 시트(대기·걷기 옆·위·아래·피격) 몸 키가 서로 ±6% 안, 식칼은 오른손 — 앞모습(아래)은 화면 왼쪽, 뒷모습(위)은 화면 오른쪽
          (Gemini 위 시트 2장이 왼손으로 그려 와서 좌우 뒤집어 맞춤).
경계: 귀퉁이 투명·위 끝 잘림 없음·칸마다 발 줄 ±8.
R1456b(12-10 사용자 '늪의뿔악마군주는 개선해서그냥적용', 7분야 8.52 지적 '팔다리 가늘어 위압감 약함·이끼 노란 녹색 사라짐' 손질):
          대기·걷기 몸 폭/키 중앙값이 손질 전(대기 .663·걷기 옆 .670·위 .642·아래 .612)의 1.12배 이상, 대기·걷기 옆의 밝은 노란 녹색 이끼 화소가 13% 이상(손질 전 8.7%).
회귀: R1458 추격자·R1459 검은기둥 키, R1455b 문지기 키 있음(12-10 사용자 지시), 같은 표의 다른 몹(보라검천사·안정화 감독·같은 지역 일반 몹)은 그대로, 다른 지역 mb-dist02 에는 번지지 않음.
사용: python3 r96/qa/r1456/r1456-sheet-check.py  (끝줄 'R1456 sheet check: PASS n', 실패면 종료 코드 1)"""
import os, sys, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, '..', 'r1448', 'r1448-sheet-check.py'), encoding='utf-8').read()
exec(compile(src[:src.index('# ── 회귀')].replace("os.path.abspath(__file__)", repr(os.path.join(HERE, 'x.py'))), 'r1448-helpers', 'exec'))
N8 = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
K = 'mb-dist02@dist02'; D = RD.get(K)
def metal(c):  # 녹슨 식칼 날: 허리 아래(y 300~480, 뿔에 매단 옅은 얼굴은 빼려고) 채도 낮고 밝은 회색(몸은 이끼 초록·갈색)
    px = c.load(); return [x for y in range(300, 480, 2) for x in range(0, C, 2) if px[x, y][3] > 160 and min(px[x, y][:3]) > 110 and max(px[x, y][:3]) - min(px[x, y][:3]) < 40]
if common('R1456 ' + K, D, N8):
    ok(str(D.get('r1395')) == '456', f"{K}: r1395 {D.get('r1395')!r} ≠ '456'(나노바나나 시트 아님)")
    ok(D.get('full') == 1, f'{K}: full 아님')
    for key in N8:
        ok('/r1395/456-' in D['sheets'][key]['path'], f"{K} {key}: 경로 {D['sheets'][key]['path']}")
        for i, c in enumerate(cells(D, key)):
            px = c.load(); tot = mg = 0
            for y in range(0, C, 2):
                for x in range(0, C, 2):
                    r, g, b, a = px[x, y]
                    if a > 20: tot += 1; mg += (min(r, b) > g + 35)
            ok(tot and mg / tot <= .003, f'{K} {key} 칸{i} 마젠타 번짐 {mg}/{tot}')
    hs = {key: statistics.median((mask(c).getbbox()[3] - mask(c).getbbox()[1]) for c in cells(D, key)) for key in ('idle_side', 'walk_side', 'walk_up', 'walk_down', 'hit_side')}
    m = statistics.median(hs.values())
    for key, h in hs.items(): ok(abs(h / m - 1) <= .06, f'{K} {key} 몸 키 {h} (중앙 {m}, ±6% 밖)')
    for key, side in (('walk_down', 'L'), ('walk_up', 'R')):
        for i, c in enumerate(cells(D, key)):
            xs = metal(c); bb = mask(c).getbbox(); mid = (bb[0] + bb[2]) / 2
            ok(len(xs) > 30 and ((statistics.mean(xs) < mid - 6) if side == 'L' else (statistics.mean(xs) > mid + 6)), f'{K} {key} 칸{i} 식칼이 화면 {"왼" if side == "L" else "오른"}쪽 아님(오른손 아님) n={len(xs)}')
if D:
    BASE = {'idle_side': .663, 'walk_side': .670, 'walk_up': .642, 'walk_down': .612}
    for key, b0 in BASE.items():
        rs = []
        for c in cells(D, key):
            bb = mask(c).getbbox(); rs.append((bb[2] - bb[0]) / (bb[3] - bb[1]))
        r = statistics.median(rs); ok(r >= b0 * 1.12, f'{K} {key} 몸 폭/키 {r:.3f} < 손질 전 {b0}×1.12(위압감 손질 안 됨)')
    for key in ('idle_side', 'walk_side'):
        sh = []
        for c in cells(D, key):
            px = c.load(); t = y = 0
            for yy in range(0, C, 2):
                for x in range(0, C, 2):
                    r_, g, b, a = px[x, yy]
                    if a > 160: t += 1; y += (g > b + 30 and r_ > b + 15 and g >= r_ * .95 and max(r_, g) > 90)
            sh.append(y / t)
        m = statistics.median(sh); ok(m >= .13, f'{K} {key} 노란 녹색 이끼 {m:.3f} < .13')
# ── 회귀
ok(str(RD.get('mb-dist03@dist03', {}).get('r1395')) == '458', '회귀: R1458 핏빛 추격자 키 빠짐')
ok(str(RD.get('mb-dist06@dist06', {}).get('r1395')) == '459', '회귀: R1459 검은기둥 키 빠짐')
ok(str(RD.get('dist00-boss@dist00', {}).get('r1395')) == '455', '회귀: R1455b 문지기(12-10 사용자 "일관성만 유지되면 됨") 키 빠짐')
for k in ('mb-dist01@dist01', 'mb-ep1a08@ep1a08', 'dist02-h1@dist02', 'dist02-m1@dist02'): ok(k in RD, f'회귀: R1395 표에서 {k} 빠짐')
ok(not any(k.startswith('mb-dist02@') and k != K for k in RD), '다른 지역 mb-dist02 에 번짐')
if fails:
    print('\n'.join('FAIL ' + f for f in fails)); print(f'R1456 sheet check: FAIL {len(fails)} (통과 {n_ok})'); sys.exit(1)
print(f'R1456 sheet check: PASS {n_ok}')
