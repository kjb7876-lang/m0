#!/usr/bin/env python3
"""R1461 검사(PIL 만) — 중반 이후 중간보스 2종을 사용자가 Gemini 나노바나나로 뽑은 시트(2026-12-10)로 바꿨는지.
  463 환수검 모조체(mb-hando03@hando03, 중간보스, 마젠타 배경, 죽음 6칸) · 464 꼭두각시 실안개(mb-last302-v31231@last302, 중간보스, 초록 배경, 죽음 6칸).
정상: R1395 표 키·r1395 번호·full·시트 9장(죽음 포함)·칸 규격(512, 발 줄 488).
완료 조건: 배경 번짐 한 칸 0.3% 이하, 서 있는 시트 몸 키 ±8% 안, 걷기·공격 이웃 칸 모양 차이 2% 초과·서로 다른 자세 n-1 이상,
          대기·걷기 몸 중심 x 256±24, 죽음 마지막 칸은 첫 칸 넓이 35% 아래.
          463 마젠타 빼기에서 사슬·검이 초록으로 물들지 않음(초록 우세 픽셀 0.5% 이하 — 처음 손질 도구가 G 를 max(R,B)로 올려 사슬이 초록이 됐던 것).
          464 위 공격·위 걷기 십자 조종대가 같은 쪽(왼쪽) — 원본 위 공격은 반대쪽이라 좌우 뒤집음.
회귀: 같은 이름 일반 몹 h103-s1@hando03(114)·악몽왕 h103-boss@hando03(040) 그대로, 앞 R1455~R1460 키 그대로.
사용: python3 r96/qa/r1461/r1461-sheet-check.py  (끝줄 'R1461 sheet check: PASS n', 실패면 종료 코드 1)"""
import os, sys, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, '..', 'r1448', 'r1448-sheet-check.py'), encoding='utf-8').read()
exec(compile(src[:src.rindex('# ── 회귀')].replace("os.path.abspath(__file__)", repr(os.path.join(HERE, 'x.py'))), 'r1448-helpers', 'exec'))
N8 = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
MOBS = {'463': ('mb-hando03@hando03', '환수검 모조체', 'm', {'death_side': 6}),
        '464': ('mb-last302-v31231@last302', '꼭두각시 실안개', 'g', {'death_side': 6})}
def _px(c, half=True):  # PIL 만(CI 에 numpy 없음), 2px 간격 표본(256×256)
    c = c.convert('RGBA')
    if half: c = c.resize((C // 2, C // 2), Image.NEAREST)
    f = getattr(c, 'get_flattened_data', None); return list(f() if f else c.getdata())
HOLD = set()
def _al(c): return [p[3] > 60 for p in _px(c)]
def _diff(x, y): return sum(1 for u, v in zip(x, y) if u != v) / max(1, sum(1 for u, v in zip(x, y) if u or v))
def _cx(m): xs = [(i % (C // 2)) * 2 for i, v in enumerate(m) if v]; return sum(xs) / len(xs) if xs else -1
for num, (K, name, key_bg, extra) in MOBS.items():
    D = RD.get(K); NN = {**N8, **extra}
    if num in HOLD: ok(D is None, f'{K}: QA 미달(HOLD)인데 표에 있음'); continue
    if not common(f'R1461 {K}', D, NN): continue
    ok(str(D.get('r1395')) == num, f"{K}: r1395 {D.get('r1395')!r} ≠ {num!r}(나노바나나 시트 아님)")
    ok(D.get('full') == 1 and D.get('name') == name, f"{K}: full·이름 {D.get('full')} {D.get('name')}")
    for key in NN:
        ok(f'/r1395/{num}-' in D['sheets'][key]['path'], f"{K} {key}: 경로 {D['sheets'][key]['path']}")
        for i, c in enumerate(cells(D, key)):
            P = [p for p in _px(c) if p[3] > 20]
            nb = sum(1 for r, g, b, a in P if (g > max(r, b) + 35 if key_bg == 'g' else (r > g + 60 and b > g + 60)))
            ok(len(P) > 500 and nb / len(P) <= .003, f'{K} {key} 칸{i} 배경 번짐 {nb}/{len(P)}')
    hs = {k: statistics.median((mask(c).getbbox()[3] - mask(c).getbbox()[1]) for c in cells(D, k)) for k in ('idle_side', 'walk_side', 'walk_up', 'walk_down', 'hit_side')}
    m = statistics.median(hs.values())
    for k, h in hs.items(): ok(abs(h / m - 1) <= .08, f'{K} {k} 몸 키 {h} (중앙 {m}, ±8% 밖)')
    for key in ('walk_side', 'walk_up', 'walk_down', 'atk_side', 'atk_up', 'atk_down'):
        cs = [_al(c) for c in cells(D, key)]
        for i, x in enumerate(cs): ok(sum(x) * 4 > 8000, f'{K} {key} 칸{i} 비었거나 조각만({sum(x) * 4})')
        for i in range(len(cs) - 1):
            d = _diff(cs[i], cs[i + 1]); ok(d > .02, f'{K} {key} 칸{i}→{i + 1} 모양 차이 {d:.3f} ≤ .02(모션 멈춤)')
        uniq = sum(1 for i in range(len(cs)) if all(_diff(cs[i], cs[j]) > .02 for j in range(i)))
        ok(uniq >= len(cs) - 1, f'{K} {key} 서로 다른 자세 {uniq} < {len(cs) - 1}')
    for key in ('idle_side', 'walk_side', 'walk_up', 'walk_down'):
        for i, c in enumerate(cells(D, key)):
            x = _cx(_al(c)); ok(x >= 0 and abs(x - 256) <= 24, f'{K} {key} 칸{i} 몸 중심 x {x:.0f}')
    if 'death_side' in NN:
        cs = [_al(c) for c in cells(D, 'death_side')]
        ok(sum(cs[-1]) < sum(cs[0]) * .35, f'{K} 죽음 마지막 칸 넓이 {sum(cs[-1])} ≥ 첫 칸 35%({sum(cs[0])})')
D3 = RD.get('mb-hando03@hando03')
if D3:  # 마젠타 빼기가 어두운 사슬·검을 초록으로 바꾸지 않음
    for key in ('idle_side', 'walk_side', 'atk_side'):
        for i, c in enumerate(cells(D3, key)):
            P = [p for p in _px(c) if p[3] > 60]; gr = sum(1 for r, g, b, a in P if g > max(r, b) + 12)
            ok(len(P) and gr / len(P) <= .005, f'환수검 {key} 칸{i} 초록 물듦 {gr}/{len(P)}')
D4 = RD.get('mb-last302-v31231@last302')
def _barx(c):  # 갈색 나무 조종대(R>G>B, 채도) 가운데 x
    xs = [(i % (C // 2)) * 2 for i, (r, g, b, a) in enumerate(_px(c)) if a > 150 and r > 60 and r > g + 10 and g > b + 5]
    return sum(xs) / len(xs) if len(xs) > 15 else None
if D4:
    for key in ('walk_up', 'atk_up'):
        xs = [x for x in (_barx(c) for c in cells(D4, key)) if x is not None]
        ok(len(xs) >= 2 and statistics.median(xs) < 256, f'꼭두각시 {key} 조종대가 왼쪽이 아님({[round(x) for x in xs]})')
if D4:  # QA 8.47 지적(12-10): 회백 한 톤이라 어두운 불면귀 마을에서 흰 덩어리 → 불투명 몸 명도 중앙값 .32 아래(옛 손질 .43~.45, 새 .21 안팎), 조종대 실이 대기·걷기 칸에 보임
    for key in ('idle_side', 'walk_side', 'walk_down'):
        for i, c in enumerate(cells(D4, key)):
            L = sorted((r * 3 + g * 6 + b) / 2550 for r, g, b, a in _px(c) if a > 230)
            ok(L and L[len(L) // 2] < .32, f'꼭두각시 {key} 칸{i} 몸 명도 중앙 {L[len(L) // 2] if L else None:.2f} ≥ .32(너무 밝음)')
# ── 회귀
ok(RD.get('h103-s1@hando03', {}).get('r1395') == '114', '회귀: 같은 이름 일반 몹 h103-s1 그림(114)이 바뀜')
ok(RD.get('h103-boss@hando03', {}).get('r1395') == '040', '회귀: 악몽왕 그림(040)이 바뀜')
for k in ('dist00-boss@dist00', 'mb-dist02@dist02', 'mb-dist03@dist03', 'mb-dist06@dist06', 'mb-ep1a10@ep1a10', 'mb-ep1a11@ep1a11', 'mb-ep1a08s@ep1a08'): ok(k in RD, f'회귀: R1395 표에서 {k} 빠짐')
ok(not any(k.endswith('@last303') for k in RD), '회귀: 불면귀 구역(last303)에 R1395 표가 생김(불면귀 제외 규칙)')
if fails:
    print('\n'.join('FAIL ' + f for f in fails)); print(f'R1461 sheet check: FAIL {len(fails)} (통과 {n_ok})'); sys.exit(1)
print(f'R1461 sheet check: PASS {n_ok}')
