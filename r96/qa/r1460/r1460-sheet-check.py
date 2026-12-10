#!/usr/bin/env python3
"""R1460 검사(PIL 만) — 초반부 중간보스·보스 3종을 사용자가 Gemini 나노바나나로 뽑은 시트(2026-12-10)로 바꿨는지.
  460 오만의 폐허핵(mb-ep1a10@ep1a10, 중간보스) · 461 초천사의 웃는 가면(mb-ep1a11@ep1a11, 중간보스, 죽음 6칸) · 462 병원 심부의 집도의(ep1a08 보스, 이름 전용 표).
정상: R1395 표 키·r1395 번호·full·시트 8장(+461 죽음)·칸 규격(512, 발 줄 488).
완료 조건: 초록·마젠타 배경 번짐 한 칸 0.3% 이하, 서 있는 시트(대기·걷기 옆·위·아래·피격) 몸 키 ±8% 안(Gemini 시트마다 축척 다름),
          걷기·공격 이웃 칸 모양 차이 2% 초과(모션 멈춤 없음, 고리 이음매 제외)·서로 다른 자세 n-1 이상, 대기·걷기 몸 중심 x 256±24(방향 바꿀 때 튐 없음),
          공격 옆 시트 6칸이 모두 그려짐(Gemini 가 칸을 고르지 않게 놓아 한 칸이 비었던 것 — 460 원본), 461 죽음 마지막 칸은 첫 칸 몸 넓이의 35% 아래(재로 사라짐).
경계: 귀퉁이 투명·칸마다 발 줄 ±18(표 feet).
회귀: R1455·R1456·R1458·R1459 키 그대로, 같은 엔진 id 다른 몹(주사기 환영체 mb-ep1a10@ep1a09·안정화 감독 mb-ep1a08@ep1a08)은 제 그림 그대로.
사용: python3 r96/qa/r1460/r1460-sheet-check.py  (끝줄 'R1460 sheet check: PASS n', 실패면 종료 코드 1)"""
import os, sys, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, '..', 'r1448', 'r1448-sheet-check.py'), encoding='utf-8').read()
exec(compile(src[:src.rindex('# ── 회귀')].replace("os.path.abspath(__file__)", repr(os.path.join(HERE, 'x.py'))), 'r1448-helpers', 'exec'))
N8 = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
MOBS = {'460': ('mb-ep1a10@ep1a10', '오만의 폐허핵', 'g', {}), '461': ('mb-ep1a11@ep1a11', '초천사의 웃는 가면', 'g', {'death_side': 6}),
        '462': ('mb-ep1a08s@ep1a08', '병원 심부의 집도의', 'm', {})}
def _px(c, half=True):  # PIL 만(CI 에 numpy 없음), 2px 간격 표본(256×256)
    c = c.convert('RGBA')
    if half: c = c.resize((C // 2, C // 2), Image.NEAREST)
    f = getattr(c, 'get_flattened_data', None); return list(f() if f else c.getdata())
HOLD = set()  # 12-10 03:18Z 사용자 '웃는가면 집도의 둘다 좋던데 모션만 일관성 있다면' → QA 8.56·8.66 이어도 적용(이전 HOLD 461·462)
def _al(c): return [p[3] > 60 for p in _px(c)]
def _diff(x, y): return sum(1 for u, v in zip(x, y) if u != v) / max(1, sum(1 for u, v in zip(x, y) if u or v))
def _cx(m): xs = [(i % (C // 2)) * 2 for i, v in enumerate(m) if v]; return sum(xs) / len(xs) if xs else -1
for num, (K, name, key_bg, extra) in MOBS.items():
    D = RD.get(K); NN = {**N8, **extra}
    if num in HOLD: ok(D is None, f'{K}: QA 미달(HOLD)인데 표에 있음'); continue
    if not common(f'R1460 {K}', D, NN): continue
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
D2 = RD.get('mb-ep1a08s@ep1a08')
if D2:  # R1460c 사용자 '발은 너가 그려서': 위·아래 공격(원본이 허리 아래 잘림)에 다리가 있고, 공격 중 다리가 한 자세로 굳어 있지 않음(내딛기)
    for key in ('atk_up', 'atk_down'):
        legs = []
        for i, c in enumerate(cells(D2, key)):
            lc = c.crop((0, 400, C, C)); m = _al(lc.resize((C, C - 400)))  # 발 줄 위 88px
            ok(sum(m) > 3000, f'집도의 {key} 칸{i} 다리 없음({sum(m)})'); legs.append(m)
        ok(any(_diff(legs[0], x) > .08 for x in legs[1:]), f'집도의 {key} 다리가 6칸 내내 같은 자세(내딛기 없음)')
if D2: ok(D2.get('game') == '병원 심부의 집도의', f"집도의 표 game {D2.get('game')!r}(같은 엔진 id 안정화 감독과 이름으로 나눔)")
# ── 회귀
for k in ('dist00-boss@dist00', 'mb-dist02@dist02', 'mb-dist03@dist03', 'mb-dist06@dist06', 'mb-dist01@dist01', 'a11-boss@ep1a11'): ok(k in RD, f'회귀: R1395 표에서 {k} 빠짐')
ok(RD.get('mb-ep1a10@ep1a09', {}).get('name') == '중독을 부르는 주사기 환영체', '회귀: 주사실 주사기 환영체 표가 바뀜')
ok(RD.get('mb-ep1a08@ep1a08', {}).get('name') == '백의 안정화 감독', '회귀: 안정화 감독 표가 바뀜')
ok(RD.get('mb-ep1a08@ep1a08', {}).get('game') == '백의 안정화 감독', '회귀: 안정화 감독 표 game 이 바뀜(집도의가 이 그림을 받게 됨)')
if fails:
    print('\n'.join('FAIL ' + f for f in fails)); print(f'R1460 sheet check: FAIL {len(fails)} (통과 {n_ok})'); sys.exit(1)
print(f'R1460 sheet check: PASS {n_ok}')
