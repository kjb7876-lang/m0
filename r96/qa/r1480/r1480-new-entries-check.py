#!/usr/bin/env python3
"""R1480 검사(PIL 만) — 새 표 항목 2개(mob-2d-r1480-data.js, R1395 표와 분리): B40 되살아난 방패동료(dist04-c1@dist04), B92 기계화 기억 공백 망령(u204-e2@u204, 2D 전용, 옆 걷기·공격 6칸 포함 — 옆 시트가 없던 첫 판은 QA 7.52 보류).
정상: full=1·anyRef=1·game 이름 맞춤, 시트 키·칸 수·webp 규격(칸 512, 발 줄 487±3), 표 발 488±3, vis = 서 있는 시트 몸 키 중앙값.
경계: 칸 가장자리 3px 투명, 연속 칸이 같은 그림 아님, 공격 칸이 걷기 칸과 다름, 키가 vis 의 ±12% 안.
회귀: R1395 표는 210 그대로(새 항목이 섞이지 않음), 새 파일 키는 정확히 2개, 같은 지역 다른 몹 dist04-c2·dist04-g1 그대로, B40 은 hit_side·idle_side 없음.
사용: python3 r96/qa/r1480/r1480-new-entries-check.py"""
import os, sys, json
from PIL import Image, ImageChops
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); CS = os.path.join(ROOT, 'r96', 'client-source'); RT = os.path.join(ROOT, 'r96', 'runtime-text')
fails = []; n_ok = 0
def ok(c, m):
    global n_ok
    if c: n_ok += 1
    else: fails.append(m)
    return c
def table(f):
    s = open(os.path.join(CS, f), encoding='utf-8').read(); i = s.index('const A=') + 8; d = 0
    for j in range(i, len(s)):
        if s[j] == '{': d += 1
        elif s[j] == '}':
            d -= 1
            if d == 0: return json.loads(s[i:j + 1])
R5 = table('mob-2d-r1395-data.js'); A = table('mob-2d-r1480-data.js')
ok(len(R5) == 210, f'R1395 표 항목 {len(R5)} ≠ 210'); ok(sorted(A) == ['dist04-c1@dist04', 'u204-e2@u204'], f'새 파일 키 {sorted(A)}')
ok(not (set(A) & set(R5)), '새 키가 R1395 표와 겹침')
for k in ('dist04-c2@dist04', 'dist04-g1@dist04', 'u204-e3@u204'): ok(k in R5, f'{k} 사라짐')
def cells(p, n):
    im = Image.open(os.path.join(RT, p)).convert('RGBA'); ok(im.size == (512 * n, 512), f'{p} 크기 {im.size}')
    return [im.crop((x * 512, 0, x * 512 + 512, 512)) for x in range(n)]
def bb(c): return c.getchannel('A').point(lambda v: 255 if v > 64 else 0).getbbox()
SPEC = {'dist04-c1@dist04': ('되살아난 방패동료', {'walk_side': 6, 'atk_side': 4, 'walk_up': 4, 'atk_up': 4, 'walk_down': 4, 'atk_down': 4}),
        'u204-e2@u204': ('기억 공백 망령', {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'walk_up': 4, 'atk_up': 4, 'walk_down': 4, 'atk_down': 4})}
for k, (game, want) in SPEC.items():
    D = A.get(k)
    if not ok(D is not None, f'{k}: 표 항목 없음'): continue
    ok(D.get('full') == 1 and D.get('anyRef') == 1, f'{k}: full/anyRef'); ok(D.get('game') == game, f"{k}: game {D.get('game')!r}")
    ok(D.get('cell') == 512 and D.get('foot') == 488 and D.get('cx') == 256, f'{k}: 칸 규격')
    S = D.get('sheets', {}); ok(set(S) == set(want), f'{k}: 시트 키 {sorted(S)} ≠ {sorted(want)}')
    ok('hit_side' not in S, f'{k}: hit_side 있음')
    stand = []; seen = {}
    for key, n in want.items():
        if key not in S: continue
        ok(S[key].get('n') == n and len(S[key].get('feet', [])) == n, f'{k} {key}: n/feet'); ok(all(abs(x - 488) <= 3 for x in S[key].get('feet', [0])), f'{k} {key}: 표 발')
        p = S[key]['path']
        if not ok(os.path.exists(os.path.join(RT, p)), f'{k} {key}: 파일 없음 {p}'): continue
        cs = cells(p, n); bs = [bb(c) for c in cs]
        if not ok(all(bs), f'{k} {key}: 빈 칸'): continue
        seen[key] = cs
        for x, b in enumerate(bs):
            ok(484 <= b[3] <= 490, f'{k} {key} 칸{x}: 아래 끝 {b[3]}'); a = cs[x].getchannel('A')
            ok(all(e.getextrema()[1] == 0 for e in (a.crop((0, 0, 512, 3)), a.crop((0, 509, 512, 512)), a.crop((0, 0, 3, 512)), a.crop((509, 0, 512, 512)))), f'{k} {key} 칸{x}: 가장자리 불투명')
        ok(all(ImageChops.difference(cs[x], cs[x + 1]).getbbox() for x in range(n - 1)), f'{k} {key}: 연속 칸 동일')
        if key.split('_')[0] in ('walk', 'idle'): stand += [b[3] - b[1] for b in bs]
    if stand:
        stand.sort(); vis = stand[len(stand) // 2]; ok(D.get('vis') == vis, f"{k}: vis {D.get('vis')} ≠ 서 있는 시트 중앙값 {vis}")
        ok(all(abs(h - vis) <= vis * .12 for h in stand), f'{k}: 걷기·대기 키 {stand} 가 vis ±12% 밖')
    ok(k != 'u204-e2@u204' or 'hit_side' not in S, f'{k}: hit_side')
    for ud in ('up', 'down'):
        if f'atk_{ud}' in seen and f'walk_{ud}' in seen: ok(any(ImageChops.difference(seen[f'atk_{ud}'][x], seen[f'walk_{ud}'][x]).getbbox() for x in range(4)), f'{k}: atk_{ud} 가 walk_{ud} 와 같음')
print(f'R1480 new-entries check: {"FAIL" if fails else "PASS"} {n_ok}' + ''.join('\n  ✗ ' + m for m in fails)); sys.exit(1 if fails else 0)
