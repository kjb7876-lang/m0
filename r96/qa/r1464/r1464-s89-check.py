#!/usr/bin/env python3
"""R1464 Dots S8(검은 명령선)·S9(페르소나 거울 분신) 적용 검사(PIL 만, 12-11).
 헤드리스(12-11): 원본 그대로는 S8 검은 선(정점 밝기 약 34)이 S-06 어두운 초록 바닥에, S9 회청 유리 조각(약 98)이 S-07 회색 돌바닥에 묻히고
 화면에서 손톱만 하게 보임(S5·S6 QA 7차와 같은 흠) → 크기·대비 손질.
 ① S9 정점 칸(8·9) 밝기 ≥ 150, 푸른 유리 기운 유지(B-R 평균 ≥ 25) — 게임에서는 R1095 가 페르소나 이펙트를 연지·주홍으로 물들이므로 밝기가 읽힘을 정함   ② S9 표 scale 1.5
 ③ S8 정점 칸 붉은 신호선 픽셀 R 평균 ≥ 200·개수 450 이상, 검은 선 몸은 어둡게 유지(밝기 ≤ 60)   ④ S8 표 scale 1.4
 ⑤ 페르소나 시전 자세는 환도 얼굴(persona-hwando-w)일 때만(when), 두 보스 시전 6칸·파일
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
def cells(p, idx):
    im = Image.open(os.path.join(R, p)).convert('RGBA')
    return [[q for q in im.crop(((i % 6) * 256, (i // 6) * 256, (i % 6) * 256 + 256, (i // 6) * 256 + 256)).getdata() if q[3] > 100] for i in idx]
f8 = D['fx'].get('검은 명령선') or {}; f9 = D['fx'].get('페르소나') or {}
s9 = []
for px in cells(f9['path'], (8, 9)):
    s9.append((sum((q[0] + q[1] + q[2]) / 3 for q in px) / len(px), sum(q[2] - q[0] for q in px) / len(px)))
chk(all(L >= 150 and b >= 25 for L, b in s9), f'① S9 밝기·푸른 기운 {[(round(L), round(b)) for L, b in s9]}')
chk(f9.get('scale') == 1.5, '② S9 표 scale 1.5', f9)
s8 = []
for px in cells(f8['path'], (8, 9)):
    red = [q for q in px if q[0] > q[1] + 40]; body = [q for q in px if not q[0] > q[1] + 40]
    s8.append((sum(q[0] for q in red) / max(1, len(red)), len(red), sum((q[0] + q[1] + q[2]) / 3 for q in body) / max(1, len(body))))
chk(all(r >= 200 and c >= 450 and L <= 60 for r, c, L in s8), f'③ S8 붉은 신호선·검은 몸 {[(round(r), c, round(L)) for r, c, L in s8]}')
chk(f8.get('scale') == 1.4, '④ S8 표 scale 1.4', f8)
C9 = D['cast'].get('페르소나') or {}; C8 = D['cast'].get('검은 명령선') or {}
chk(C9.get('when') == 'persona-hwando-w' and not C8.get('when'), '⑤ 페르소나 시전 자세는 환도 얼굴만', C9)
for nm, C in (('검은 명령선', C8), ('페르소나', C9)):
    chk(C.get('n') == 6 and C.get('cell') == 512 and os.path.exists(os.path.join(R, C.get('path', 'x'))), f'⑤ {nm} 시전 6칸', C)
print(json.dumps({'total': n, 'failed': n - ok})); sys.exit(0 if ok == n else 1)
