#!/usr/bin/env python3
"""R1464 Dots S16(스토리텔러 원고 잉크 소나기) 적용 검사(PIL 만, 12-11).
 원본: 먹 안개(밝기 약 87)·회색 낱장이 칸 정점에서도 알파 약 .7 — RF 어두운 서재 바닥에 먹이 묻힐 위험
 → 정점 칸 알파 ×1.4, 낱장(밝기 ≥ 110)은 양피지빛으로 밝게, 먹 덩어리 아래에 옅은 종이빛 테(바닥과 떼기), 1.5배.
 ① 표 scale 1.5·py 128   ② 정점 칸(7·8·10, Dots 지시 정점 7~10) 먹·낱장 몸(⑤ 테 제외) 알파 평균 ≥ 215   ③ 낱장 밝기 ≥ 175(밝기 ≥ 110 픽셀)
 ④ 먹(밝기 < 80·알파 > 150) 칸마다 ≥ 300(2px 표본) — 먹이 살아 있음   ⑤ 종이빛 테(밝기 ≥ 150·알파 40~200) ≥ 150
 ⑥ 24번째 칸 완전 투명   ⑦ 시전 6칸 = Dots r2(같은 외형, 표 rev 'r2')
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
f = D['fx'].get('스토리텔러') or {}
chk(f.get('scale') == 1.5 and f.get('py') == 128, '① 표 scale 1.5·py 128', f)
im = Image.open(os.path.join(R, f['path'])).convert('RGBA') if f else None
def px(i):
    c = im.crop(((i % 6) * 256, (i // 6) * 256, (i % 6) * 256 + 256, (i // 6) * 256 + 256))
    return [c.getpixel((x, y)) for x in range(0, 256, 2) for y in range(0, 256, 2)]
L = lambda q: sum(q[:3]) / 3
st = []
for i in (7, 8, 10):  # Dots 지시 정점 = 7~10칸(12칸부터 사라지기 시작)
    P = px(i) if im else []
    vis = [q for q in P if q[3] > 40]; paper = [q for q in vis if L(q) >= 110 and q[3] > 100]
    body = [q for q in vis if not (L(q) >= 150 and q[3] <= 200)]  # 종이빛 테(⑤) 제외한 먹·낱장 몸
    st.append((sum(q[3] for q in body) / max(1, len(body)), sum(L(q) for q in paper) / max(1, len(paper)), sum(1 for q in vis if q[3] > 150 and L(q) < 80), sum(1 for q in vis if L(q) >= 150 and 40 <= q[3] <= 200)))
chk(im and all(a >= 215 for a, *_ in st), f'② 정점 알파 {[round(s[0]) for s in st]}')
chk(im and all(p >= 175 for _, p, *_ in st), f'③ 낱장 밝기 {[round(s[1]) for s in st]}')
chk(im and all(k >= 300 for *_, k, _ in st), f'④ 먹 {[s[2] for s in st]}')
chk(im and all(r >= 150 for *_, r in st), f'⑤ 종이빛 테 {[s[3] for s in st]}')
chk(im and im.crop((5 * 256, 3 * 256, 6 * 256, 4 * 256)).split()[3].getextrema()[1] == 0, '⑥ 마지막 칸 투명')
C = D['cast'].get('스토리텔러') or {}
chk(C.get('n') == 6 and C.get('cell') == 512 and 'r2' in C.get('rev', '') and os.path.exists(os.path.join(R, C.get('path', 'x'))), '⑦ 시전 6칸 = Dots r2(R380 마디 갑주·종이 얼굴, QA 15차 r1 연속성 미달 뒤)', C)
print(json.dumps({'total': n, 'failed': n - ok})); sys.exit(0 if ok == n else 1)
