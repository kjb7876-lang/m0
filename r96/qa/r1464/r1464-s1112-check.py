#!/usr/bin/env python3
"""R1464 Dots S11(백색 손님 박수 서리 고리)·S12(재판관 의사봉 판석 접힘) 적용 검사(PIL 만, 12-11).
 헤드리스(12-11): S11 가는 흰 서리 고리는 RB-6 회색 바닥에서 실선 몇 가닥으로만, S12 짙은 회색 판석·종이칼은 RC-3 푸른 밤 바닥에 묻혀 거의 안 보임
 → 먹 그림자 테로 바닥과 떼고(S18 QA 11차 통과 방식), S12 판석은 밝은 양피지 돌빛으로, 둘 다 크게.
 ① S11 표 scale 1.6   ② S11 정점 칸(7·9·12) 먹 테(밝기 < 60·알파 > 150, 2px 표본 ≥ 150)·서리(밝기 ≥ 150) 알파 평균 ≥ 230
 ③ S12 표 scale 1.6·py 122(Dots 타깃 기준점)   ④ S12 정점 칸(8·10·12) 판석 밝기 ≥ 140(밝기 ≥ 60 픽셀)·먹 테 ≥ 150
 ⑤ 두 시트 24번째 칸 완전 투명   ⑥ 두 보스 시전 6칸·파일
"""
import os, sys, json
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'runtime-text')
n = ok = 0
def chk(c, m, d=''):
    global n, ok
    n += 1; ok += bool(c); print(('ok ' if c else 'FAIL ') + m, '' if c else d)
js = open(os.path.join(R, 'samong-boss-dots-r1464-data.js'), encoding='utf-8').read()
D = json.loads(js[js.index('const D=') + 8:js.index(';const T=')])
_IM = {}
def cell(p, i):
    im = _IM.get(p) or _IM.setdefault(p, Image.open(os.path.join(R, p)).convert('RGBA'))
    return im.crop(((i % 6) * 256, (i // 6) * 256, (i % 6) * 256 + 256, (i // 6) * 256 + 256))
def stats(p, i, lo):
    c = cell(p, i); px = [c.getpixel((x, y)) for x in range(0, 256, 2) for y in range(0, 256, 2)]
    rim = sum(1 for q in px if q[3] > 150 and sum(q[:3]) / 3 < 60)
    body = [q for q in px if q[3] > 20 and sum(q[:3]) / 3 >= lo]
    return rim, (sum(q[3] for q in body) / max(1, len(body))), (sum(sum(q[:3]) / 3 for q in body if q[3] > 100) / max(1, sum(1 for q in body if q[3] > 100)))
f11 = D['fx'].get('백색 손님') or {}; f12 = D['fx'].get('재판관') or {}
chk(f11.get('scale') == 1.6, '① S11 표 scale 1.6', f11)
s11 = [stats(f11['path'], i, 150) for i in (7, 9, 12)]
chk(all(r >= 150 and a >= 230 for r, a, _ in s11), f'② S11 먹 테·서리 알파 {[(r, round(a)) for r, a, _ in s11]}')
chk(f12.get('scale') == 1.6 and f12.get('py') == 122, '③ S12 표 scale 1.6·py 122', f12)
s12 = [stats(f12['path'], i, 60) for i in (8, 10, 12)]
chk(all(r >= 150 and L >= 140 for r, _, L in s12), f'④ S12 판석 밝기·먹 테 {[(r, round(L)) for r, _, L in s12]}')
chk(all(cell(f['path'], 23).split()[3].getextrema()[1] == 0 for f in (f11, f12)), '⑤ 두 시트 마지막 칸 투명')
for nm in ('백색 손님', '재판관'):
    C = D['cast'].get(nm) or {}
    chk(C.get('n') == 6 and C.get('cell') == 512 and os.path.exists(os.path.join(R, C.get('path', 'x'))), f'⑥ {nm} 시전 6칸', C)
print(json.dumps({'total': n, 'failed': n - ok})); sys.exit(0 if ok == n else 1)
