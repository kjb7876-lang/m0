#!/usr/bin/env python3
"""R1455 검사(PIL 만) — 첫 보스 뿌리의 문지기(dist00-boss@dist00) 2D 시트를 사용자가 Gemini 나노바나나로 뽑은 9장(2026-12-09)으로 바꿨는지.
정상: R1395 표 키·r1395 번호 455·full·시트 8장·칸 규격(512, 발 줄 488).
완료 조건: 초록 배경이 남지 않음(초록 번짐 화소 한 칸 0.3% 이하), ✦ 워터마크·칸 사이 세로줄이 떨어진 조각으로 남지 않음,
          서 있는 시트(대기·걷기 옆·위·아래·피격) 몸 키가 서로 ±6% 안(Gemini 시트마다 축척이 달랐음), 옆 시트는 날개(흰 깃)가 몸 뒤(왼쪽)에 있음(오른쪽을 봄).
경계: 귀퉁이 투명·위 끝 잘림 없음·칸마다 발 줄 ±8.
회귀: 옛 R1377 시트(assets/r1377/dist00-boss-dist00)는 되돌리기용으로 남음, 같은 표의 다른 몹(보라검천사·안정화 감독 등)은 그대로,
      같은 엔진 id 를 쓰는 다른 지역 문지기(ep1a09b 등)에는 번지지 않음.
사용: python3 r96/qa/r1455/r1455-sheet-check.py  (끝줄 'R1455 sheet check: PASS n', 실패면 종료 코드 1)"""
import os, sys, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, '..', 'r1448', 'r1448-sheet-check.py'), encoding='utf-8').read()
exec(compile(src[:src.index('# ── 회귀')].replace("os.path.abspath(__file__)", repr(os.path.join(HERE, 'x.py'))), 'r1448-helpers', 'exec'))
N8 = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
K = 'dist00-boss@dist00'; D = RD.get(K)
if common('R1455 ' + K, D, N8):
    ok(str(D.get('r1395')) == '455', f"{K}: r1395 {D.get('r1395')!r} ≠ '455'(나노바나나 시트 아님)")
    ok(D.get('full') == 1, f'{K}: full 아님')
    for key in N8:
        ok('/r1395/455-' in D['sheets'][key]['path'], f"{K} {key}: 경로 {D['sheets'][key]['path']}")
        for i, c in enumerate(cells(D, key)):
            px = c.load(); tot = grn = 0
            for y in range(0, C, 2):
                for x in range(0, C, 2):
                    r, g, b, a = px[x, y]
                    if a > 20: tot += 1; grn += (g > max(r, b) + 35)
            ok(tot and grn / tot <= .003, f'{K} {key} 칸{i} 초록 번짐 {grn}/{tot}')
    hs = {}
    for key in ('idle_side', 'walk_side', 'walk_up', 'walk_down', 'hit_side'):
        hs[key] = statistics.median((mask(c).getbbox()[3] - mask(c).getbbox()[1]) for c in cells(D, key))
    m = statistics.median(hs.values())
    for key, h in hs.items(): ok(abs(h / m - 1) <= .06, f'{K} {key} 몸 키 {h} (중앙 {m}, ±6% 밖)')
    for key in ('idle_side', 'walk_side', 'atk_side', 'hit_side'):
        for i, c in enumerate(cells(D, key)):
            px = c.load(); xs = [x for y in range(0, C, 2) for x in range(0, C, 2) if px[x, y][3] > 160 and min(px[x, y][:3]) > 170]
            bb = mask(c).getbbox(); mid = (bb[0] + bb[2]) / 2
            ok(len(xs) > 200 and statistics.mean(xs) < mid, f'{K} {key} 칸{i} 날개가 몸 앞(오른쪽)에 있음 — 옆 그림 좌우 뒤집힘?')
# ── 회귀
ok(os.path.isdir(os.path.join(RT, 'assets', 'r1377', 'dist00-boss-dist00')), '회귀: 옛 R1377 문지기 시트 폴더가 없어짐(되돌리기용)')
for k in ('mb-dist01@dist01', 'mb-ep1a08@ep1a08', 'a11-boss@ep1a11', 'a11-c1@dist00', 'dist02-g1@dist00'): ok(k in RD, f'회귀: R1395 표에서 {k} 빠짐')
ok(not any(k.startswith('dist00-boss@') and k != K for k in RD), '다른 지역 dist00-boss 에 번짐')
if fails:
    print('\n'.join('FAIL ' + f for f in fails)); print(f'R1455 sheet check: FAIL {len(fails)} (통과 {n_ok})'); sys.exit(1)
print(f'R1455 sheet check: PASS {n_ok}')
