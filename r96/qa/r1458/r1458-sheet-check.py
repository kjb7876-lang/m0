#!/usr/bin/env python3
"""R1458 검사(PIL 만) — 핏빛 수호로 추격자(mb-dist03@dist03, 중간보스) 2D 시트를 사용자가 Gemini 나노바나나로 뽑은 9장(2026-12-09, 초록 배경)으로 바꿨는지.
정상: R1395 표 키·r1395 번호 458·full·시트 8장·칸 규격(512, 발 줄 488).
완료 조건: 초록 배경이 남지 않음(번짐 화소 한 칸 0.3% 이하), ✦ 워터마크·죽음 시트 칸 세로줄이 떨어진 조각으로 남지 않음,
          서 있는 시트(대기·걷기 옆·위·아래·피격) 몸 키가 서로 ±6% 안(Gemini 시트마다 축척이 달랐음).
경계: 귀퉁이 투명·위 끝 잘림 없음·칸마다 발 줄 ±8.
회귀: R1455b 문지기는 12-10 사용자 지시로 적용돼 표에 있음, R1456b 늪의 뿔악마는 12-10 사용자 지시로 손질 적용돼 표에 있음, 같은 지역 일반 몹 키 그대로, 다른 지역 mb-dist03 에는 번지지 않음.
사용: python3 r96/qa/r1458/r1458-sheet-check.py  (끝줄 'R1458 sheet check: PASS n', 실패면 종료 코드 1)"""
import os, sys, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, '..', 'r1448', 'r1448-sheet-check.py'), encoding='utf-8').read()
exec(compile(src[:src.index('# ── 회귀')].replace("os.path.abspath(__file__)", repr(os.path.join(HERE, 'x.py'))), 'r1448-helpers', 'exec'))
N8 = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
K = 'mb-dist03@dist03'; D = RD.get(K)
if common('R1458 ' + K, D, N8):
    ok(str(D.get('r1395')) == '458', f"{K}: r1395 {D.get('r1395')!r} ≠ '458'(나노바나나 시트 아님)")
    ok(D.get('full') == 1, f'{K}: full 아님')
    for key in N8:
        ok('/r1395/458-' in D['sheets'][key]['path'], f"{K} {key}: 경로 {D['sheets'][key]['path']}")
        for i, c in enumerate(cells(D, key)):
            px = c.load(); tot = gr = 0
            for y in range(0, C, 2):
                for x in range(0, C, 2):
                    r, g, b, a = px[x, y]
                    if a > 20: tot += 1; gr += (g > max(r, b) + 35)
            ok(tot and gr / tot <= .003, f'{K} {key} 칸{i} 초록 번짐 {gr}/{tot}')
    hs = {key: statistics.median((mask(c).getbbox()[3] - mask(c).getbbox()[1]) for c in cells(D, key)) for key in ('idle_side', 'walk_side', 'walk_up', 'walk_down', 'hit_side')}
    m = statistics.median(hs.values())
    for key, h in hs.items(): ok(abs(h / m - 1) <= .06, f'{K} {key} 몸 키 {h} (중앙 {m}, ±6% 밖)')
# ── 회귀
ok(str(RD.get('dist00-boss@dist00', {}).get('r1395')) == '455', '회귀: R1455b 문지기(12-10 사용자 "일관성만 유지되면 됨") 키 빠짐')
ok(str(RD.get('mb-dist02@dist02', {}).get('r1395')) == '456', '회귀: R1456b 늪의 뿔악마(12-10 사용자 "개선해서 그냥 적용") 키 빠짐')
for k in ('mb-dist01@dist01', 'dist03-s1@dist03', 'dist03-g1@dist03'): ok(k in RD, f'회귀: R1395 표에서 {k} 빠짐')
ok(not any(k.startswith('mb-dist03@') and k != K for k in RD), '다른 지역 mb-dist03 에 번짐')
if fails:
    print('\n'.join('FAIL ' + f for f in fails)); print(f'R1458 sheet check: FAIL {len(fails)} (통과 {n_ok})'); sys.exit(1)
print(f'R1458 sheet check: PASS {n_ok}')
