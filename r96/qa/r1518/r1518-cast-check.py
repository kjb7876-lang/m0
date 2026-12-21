#!/usr/bin/env python3
"""R1518 검사(PIL 만) — 컨트롤러·기억의 문(u203-boss@u203, R1395 026) 옆 시전 6칸(Dots SW-2D-R1504_2 cast_side6 r1, 두 낫을 가슴 앞에 모았다 앞으로 내밈)이 표에 들어갔는지.
정상: sheets.cast_side {path,n:6,feet 6개} + webp 3072×512 RGBA, 6칸이 서로 다르고 정점(팔을 가장 멀리 뻗은 칸)이 3·4번째 칸, 첫·끝 칸은 정점보다 좁음.
경계: 칸 가장자리 3px 투명, 발 줄 488±3, 몸 키가 걷기 시트 몸 키의 ±15%, 몸이 칸 안(좌우 잘림 없음).
회귀: 다른 시트 키·경로·n 그대로, R1395 표 항목 수 210 그대로, hit_side·idle_side 를 새로 만들지 않음, R1377 이 cast_side 를 읽는 줄 존재.
사용: python3 r96/qa/r1518/r1518-cast-check.py  (끝줄 'R1518 cast check: PASS n', 실패면 종료 코드 1)"""
import os, json
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
CS = os.path.join(ROOT, 'r96', 'client-source'); RT = os.path.join(ROOT, 'r96', 'runtime-text')
fails = []; n_ok = 0
def ok(c, m):
    global n_ok
    if c: n_ok += 1
    else: fails.append(m)
    return c
s = open(os.path.join(CS, 'mob-2d-r1395-data.js'), encoding='utf-8').read(); i = s.index('const A=') + 8; d = 0
for j in range(i, len(s)):
    if s[j] == '{': d += 1
    elif s[j] == '}':
        d -= 1
        if d == 0: A = json.loads(s[i:j + 1]); break
ok(len(A) == 210, f'R1395 표 항목 {len(A)} ≠ 210')
D = A.get('u203-boss@u203'); ok(D is not None and D['name'] == '컨트롤러 · 기억의 문', '컨트롤러 항목 없음')
S = D['sheets']; C = S.get('cast_side')
ok(set(S) >= {'walk_side', 'atk_side', 'walk_up', 'atk_up', 'walk_down', 'atk_down'}, '기존 시트 키 사라짐')
ok('hit_side' not in S and 'idle_side' not in S, 'hit/idle 은 이번에 만들지 않음')
ok(S['walk_side']['path'].endswith('026-memory-gate-controller/walk_side6.webp') and S['atk_side']['n'] == 6, '기존 시트 바뀜')
if ok(C is not None, 'cast_side 없음'):
    ok(C.get('n') == 6 and len(C.get('feet', [])) == 6, f'n/feet 규격 {C.get("n")}')
    ok(all(485 <= f <= 491 for f in C.get('feet', [])), f'표 발 488±3 아님 {C.get("feet")}')
    p = os.path.join(RT, C['path']); ok(os.path.exists(p), 'webp 파일 없음')
    if os.path.exists(p):
        im = Image.open(p).convert('RGBA'); ok(im.size == (3072, 512), f'크기 {im.size}')
        a = im.getchannel('A'); cells = [a.crop((512 * k, 0, 512 * k + 512, 512)) for k in range(6)]
        bb = [c.point(lambda v: 255 if v > 64 else 0).getbbox() for c in cells]
        ok(len({c.tobytes() for c in cells}) == 6, '칸 복제')
        w = [b[2] - b[0] for b in bb]; peak = w.index(max(w))
        ok(peak in (2, 3), f'정점 칸 {peak} (뻗음 폭 {w})')
        ok(w[0] < w[peak] and w[5] < w[peak], '처음·끝 칸이 정점보다 안 좁음')
        ok(all(b[0] >= 3 and b[2] <= 509 and b[1] >= 3 for b in bb), f'몸이 칸 가장자리에 닿음 {bb}')
        ok(all(485 <= b[3] <= 491 for b in bb), f'발 줄 {[b[3] for b in bb]}')
        for k, c in enumerate(cells):
            e = max(max(c.crop((0, 0, 3, 512)).getdata()), max(c.crop((509, 0, 512, 512)).getdata()), max(c.crop((0, 0, 512, 3)).getdata()), max(c.crop((0, 509, 512, 512)).getdata()))
            ok(e == 0, f'{k}칸 가장자리 불투명')
        wk = Image.open(os.path.join(RT, S['walk_side']['path'])).convert('RGBA').getchannel('A')
        wh = sorted((lambda b: b[3] - b[1])(wk.crop((512 * k, 0, 512 * k + 512, 512)).point(lambda v: 255 if v > 64 else 0).getbbox()) for k in range(6))[3]
        ch = sorted(b[3] - b[1] for b in bb)[3]; ok(abs(ch - wh) <= .15 * wh, f'몸 키 {ch} vs 걷기 {wh}')
src = open(os.path.join(CS, 'mob-dir-art-r1377.js'), encoding='utf-8').read(); ok("D.sheets.cast_side" in src, 'R1377 이 cast_side 를 안 읽음')
for m in fails: print('  ✗', m)
print(f'R1518 cast check: {"FAIL "+str(len(fails)) if fails else "PASS "+str(n_ok)}')
raise SystemExit(1 if fails else 0)
