#!/usr/bin/env python3
"""R1459 검사(PIL 만) — 소환진 검은기둥(mb-dist06@dist06, 중간보스) 2D 시트를 사용자가 Gemini 나노바나나로 뽑은 9장(2026-12-10, 초록 배경)으로 바꿨는지.
정상: R1395 표 키·r1395 번호 458·full·시트 8장·칸 규격(512, 발 줄 488).
완료 조건: 초록 배경이 남지 않음(번짐 화소 한 칸 0.3% 이하), ✦ 워터마크·죽음 시트 칸 세로줄이 떨어진 조각으로 남지 않음,
          서 있는 시트(대기·걷기 옆·위·아래·피격) 몸 키가 서로 ±6% 안(Gemini 시트마다 축척이 달랐음).
경계: 귀퉁이 투명·위 끝 잘림 없음·칸마다 발 줄 ±8.
회귀: R1458 핏빛 추격자 키 그대로, R1455b 문지기 키 있음(12-10 사용자 지시), 같은 지역(발록 dist06) 몹 키 그대로, 다른 지역 mb-dist06 에는 번지지 않음.
R1459b(QA 8.62 지적 반영): ① 균열 빛이 수묵 필터 뒤에도 주황으로 남게 진한 주황 화소(r>200, .3r<g<.62r, b<.3r)가 대기·아래 걷기·피격 칸마다 1,400 이상(손질 전 대기 약 760),
          공격 칸은 준비 동작에서 균열이 일부러 어두워지므로 주황 500 이상·분홍(b>.45r) 15% 이하,
          ② 공격 정점(4칸째) 연기 꼭대기가 수평 뚜껑이 아님 — 꼭대기 4px 아래 폭이 60px 아래 폭의 60% 이하(손질 전 113~142%),
          ③ 대기 4칸 균열 밝기 맥동 (최대−최소)/평균 ≥ .2.
추가: 공격 시트 연기·파편에 초록 배경이 밴 라임·올리브 색(g>r, g>b+20)이 칸마다 0.5% 이하.
사용: python3 r96/qa/r1458/r1459-sheet-check.py  (끝줄 'R1459 sheet check: PASS n', 실패면 종료 코드 1)"""
import os, sys, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, '..', 'r1448', 'r1448-sheet-check.py'), encoding='utf-8').read()
exec(compile(src[:src.index('# ── 회귀')].replace("os.path.abspath(__file__)", repr(os.path.join(HERE, 'x.py'))), 'r1448-helpers', 'exec'))
N8 = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
K = 'mb-dist06@dist06'; D = RD.get(K)
if common('R1459 ' + K, D, N8):
    ok(str(D.get('r1395')) == '459', f"{K}: r1395 {D.get('r1395')!r} ≠ '459'(나노바나나 시트 아님)")
    ok(D.get('full') == 1, f'{K}: full 아님')
    for key in N8:
        ok('/r1395/459-' in D['sheets'][key]['path'], f"{K} {key}: 경로 {D['sheets'][key]['path']}")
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
    for key in ('atk_side', 'atk_up', 'atk_down'):
        for i, c in enumerate(cells(D, key)):
            px = c.load(); tot = lime = 0
            for y in range(0, C, 2):
                for x in range(0, C, 2):
                    r, g, b, a = px[x, y]
                    if a > 20: tot += 1; lime += (g > r and g > b + 20)
            ok(tot and lime / tot <= .005, f'{K} {key} 칸{i} 라임·올리브 번짐 {lime}/{tot}')
    def _px(c):  # PIL 만(CI 에 numpy 없음): 칸 화소 목록(RGBA), Pillow 11·12 겸용
        c = c.convert('RGBA'); f = getattr(c, 'get_flattened_data', None); return list(f() if f else c.getdata())
    def _is_orange(p): r, g, b, al = p; return al > 160 and r > 200 and r * .3 < g < r * .62 and b < r * .3
    for key in ('idle_side', 'walk_down', 'hit_side'):  # 뒷모습(walk_up)은 균열이 없음
        for i, c in enumerate(cells(D, key)):
            n = sum(1 for p in _px(c) if _is_orange(p)); ok(n >= 1400, f'{K} {key} 칸{i} 진한 주황 균열 {n} < 1400(수묵 뒤 분홍으로 바램)')
    for key in ('atk_side', 'atk_up', 'atk_down'):  # 공격은 준비 칸에서 균열이 일부러 어두워짐 → 양 대신 '분홍 아닌 주황' 비율
        for i, c in enumerate(cells(D, key)):
            P = _px(c); pink = sum(1 for r, g, b, al in P if al > 160 and r > 150 and b > r * .45 and g < r * .62); n = sum(1 for p in P if _is_orange(p))
            ok(n >= 500 and pink <= n * .15, f'{K} {key} 칸{i} 균열 주황 {n}·분홍 {pink}')
    for key in ('atk_side', 'atk_up', 'atk_down'):
        P = _px(cells(D, key)[3]); al = [P[y * C:(y + 1) * C] for y in range(C)]
        rows = [[x for x, p in enumerate(row) if p[3] > 60] for row in al]; t = next(y for y, xs in enumerate(rows) if xs)
        w = lambda y: rows[y][-1] - rows[y][0] if rows[y] else 0
        ok(w(t + 4) <= .6 * w(t + 60), f'{K} {key} 칸3 연기 꼭대기 수평 뚜껑(폭 {w(t + 4)} vs {w(t + 60)})')
    br = []
    for c in cells(D, 'idle_side'):
        br.append(sum(r + g for r, g, b, al in _px(c) if al > 160 and r > 150 and r > g + 50))
    ok((max(br) - min(br)) / (sum(br) / len(br)) >= .2, f'{K} 대기 균열 맥동 약함 {[int(v) for v in br]}')
# ── 회귀
ok(str(RD.get('mb-dist03@dist03', {}).get('r1395')) == '458', '회귀: R1458 핏빛 추격자 키 빠짐')
ok(str(RD.get('dist00-boss@dist00', {}).get('r1395')) == '455', '회귀: R1455b 문지기(12-10 사용자 "일관성만 유지되면 됨") 키 빠짐')
for k in ('dist06-h1@dist06', 'dist06-c1@dist06'): ok(k in RD, f'회귀: R1395 표에서 {k} 빠짐')
ok(not any(k.startswith('mb-dist06@') and k != K for k in RD), '다른 지역 mb-dist06 에 번짐')
if fails:
    print('\n'.join('FAIL ' + f for f in fails)); print(f'R1459 sheet check: FAIL {len(fails)} (통과 {n_ok})'); sys.exit(1)
print(f'R1459 sheet check: PASS {n_ok}')
