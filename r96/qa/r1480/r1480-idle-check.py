#!/usr/bin/env python3
"""R1480 검사(PIL 만) — Dots 옆 대기 4칸(R1395 146·142·109, R1392 03)이 표에 idle_side 로 들어갔는지.
정상: 각 항목에 sheets.idle_side {path,n:4,feet} 가 있고 webp 가 2048×512 RGBA 4칸, 4칸이 서로 다르고(동일 복제 아님),
      첫 칸 몸 아래 끝이 걷기 첫 칸과 ±2px(부유형 451, 바닥형 487), 칸 가장자리 3px 투명, 표 발(feet)은 488±3.
경계: 4칸 모두 같은 키 ±4%, 몸 폭 변화 ≤8%.
회귀: 다른 시트 키·경로·n 은 그대로, 표 항목 수(R1395 210·R1392 28) 그대로, 같은 항목의 hit_side 는 새로 만들지 않음.
사용: python3 r96/qa/r1480/r1480-idle-check.py  (끝줄 'R1480 idle check: PASS n', 실패면 종료 코드 1)"""
import os, sys, json
from PIL import Image, ImageChops
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
CS = os.path.join(ROOT, 'r96', 'client-source'); RT = os.path.join(ROOT, 'r96', 'runtime-text')
fails = []; n_ok = 0
def ok(c, m):
    global n_ok
    if c: n_ok += 1
    else: fails.append(m)
def table(name):
    s = open(os.path.join(CS, name), encoding='utf-8').read(); i = s.index('const A=') + 8; d = 0
    for j in range(i, len(s)):
        if s[j] == '{': d += 1
        elif s[j] == '}':
            d -= 1
            if d == 0: return json.loads(s[i:j + 1])
def cells(p, n):
    im = Image.open(os.path.join(RT, p)).convert('RGBA'); return im, [im.crop((i * 512, 0, i * 512 + 512, 512)) for i in range(n)]
def bbox(c): return c.getchannel('A').point(lambda v: 255 if v > 64 else 0).getbbox()
T = {'mob-2d-r1395-data.js': table('mob-2d-r1395-data.js'), 'mob-2d-r1392-data.js': table('mob-2d-r1392-data.js')}
ok(len(T['mob-2d-r1395-data.js']) == 210, f"R1395 표 항목 {len(T['mob-2d-r1395-data.js'])} ≠ 210")
ok(len(T['mob-2d-r1392-data.js']) == 28, f"R1392 표 항목 {len(T['mob-2d-r1392-data.js'])} ≠ 28")
WANT = [('mob-2d-r1395-data.js', 'kair-guardian-20@kair07', 451), ('mob-2d-r1395-data.js', 'kair-guardian-18@kair06', 451),
        ('mob-2d-r1395-data.js', 'h101-s2@hando01', 487), ('mob-2d-r1392-data.js', 'c101-e3@cult01', 487)]
for f, k, base in WANT:
    D = T[f].get(k)
    if not ok(D is not None, f'{k}: 표 항목 없음') and D is None: continue
    S = D.get('sheets', {}); I = S.get('idle_side')
    ok(I is not None, f'{k}: idle_side 없음')
    ok(set(S) >= {'walk_side', 'atk_side', 'walk_up', 'atk_up', 'walk_down', 'atk_down'}, f'{k}: 기존 시트 키 사라짐')
    ok('hit_side' not in S, f'{k}: hit_side 는 이번에 만들지 않음')
    if not I: continue
    ok(I.get('n') == 4 and len(I.get('feet', [])) == 4, f'{k}: n/feet 규격 {I.get("n")}')
    ok(all(abs(x - 488) <= 3 for x in I.get('feet', [0])), f'{k}: 표 발 {I.get("feet")} 가 488±3 밖')
    p = I.get('path', ''); ok(os.path.exists(os.path.join(RT, p)), f'{k}: 파일 없음 {p}')
    if not os.path.exists(os.path.join(RT, p)): continue
    im, cs = cells(p, 4); ok(im.size == (2048, 512), f'{k}: 크기 {im.size}')
    _, wc = cells(S['walk_side']['path'], 1)
    bbs = [bbox(c) for c in cs]; ok(all(bbs), f'{k}: 빈 칸')
    if not all(bbs): continue
    hs = [b[3] - b[1] for b in bbs]; ws = [b[2] - b[0] for b in bbs]
    ok(max(hs) <= min(hs) * 1.04, f'{k}: 키 변화 {hs}'); ok(max(ws) <= min(ws) * 1.08, f'{k}: 폭 변화 {ws}')
    wb = bbox(wc[0]); ok(abs(bbs[0][3] - wb[3]) <= 2, f'{k}: 첫 칸 아래 끝 {bbs[0][3]} vs 걷기 {wb[3]}'); ok(abs(bbs[0][3] - 1 - base) <= 3, f'{k}: 아래 끝 {bbs[0][3]} ≠ {base}±3')
    for i, c in enumerate(cs):
        a = c.getchannel('A'); edge = [a.crop((0, 0, 512, 3)), a.crop((0, 509, 512, 512)), a.crop((0, 0, 3, 512)), a.crop((509, 0, 512, 512))]
        ok(all(e.getextrema()[1] == 0 for e in edge), f'{k}: 칸{i} 가장자리 3px 불투명')
    ok(all(ImageChops.difference(cs[0], cs[i]).getbbox() for i in (1, 2, 3)), f'{k}: 칸이 첫 칸 복제')
print(f'R1480 idle check: {"FAIL" if fails else "PASS"} {n_ok}' + ''.join('\n  ✗ ' + m for m in fails)); sys.exit(1 if fails else 0)
