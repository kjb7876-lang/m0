#!/usr/bin/env python3
"""R1464 Dots S5(강재헌 감정 해일)·S6(교주의 인장 십자 덧찍힘) 적용 검사(PIL 만, 12-11).
 ① S5 해일 정점 칸(8~11) 몸통 평균 밝기 ≥ 140 — Dots 원본(약 98)은 S-04 탑 회색 돌바닥(약 80~90)에서 묻혀 안 읽힘(헤드리스 12-11) → 밝게·보랏빛
 ② S5 알파는 원본 그대로(정점 칸 최대 239 이상 — 옅게 만들지 않음, 정점 칸 덮는 넓이 20% 이상)
 ③ S6 도장(QA 7차 7.66 미달 손질): 표 scale 1.6, 정점 칸(6~9) 붉은 밀랍 픽셀 R 평균 ≥ 175·붉은 정도(R-(G+B)/2) ≥ 85 — 원본 142·49 는 바닥 갈색·글자 무늬에 섞임, 정점 칸 알파 최대 255(옅게 안 함)
 ⑤ S5 해일 표 scale 1.3(QA 7차 후속: 영웅 아래 작게 깔림)
 ④ 두 보스 시전 자세 6칸 표·파일, 몸 키 vis 300~450
"""
import os, sys, json
from PIL import Image, ImageStat
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'runtime-text')
n = ok = 0
def chk(c, m, d=''):
    global n, ok
    n += 1; ok += bool(c); print(('ok ' if c else 'FAIL ') + m, '' if c else d)
def peak(p):
    im = Image.open(os.path.join(R, p)).convert('RGBA'); out = []
    for i in range(8, 12):
        c = im.crop(((i % 6) * 256, (i // 6) * 256, (i % 6) * 256 + 256, (i // 6) * 256 + 256)); m = c.split()[3].point(lambda v: 255 if v > 40 else 0)
        if m.getbbox(): out.append((ImageStat.Stat(c.convert('L'), m).mean[0], ImageStat.Stat(c.convert('RGB'), m).mean, sum(1 for v in m.getdata() if v) / 65536, c.split()[3].getextrema()[1]))
    return out
js = open(os.path.join(R, 'samong-boss-dots-r1464-data.js'), encoding='utf-8').read()
D = json.loads(js[js.index('const D=') + 8:js.index(';const T=')])
f5 = D['fx'].get('강재헌') or {}; f6 = D['fx'].get('교주의 인장') or {}
P5 = peak(f5['path']) if f5.get('path') else []; P6 = peak(f6['path']) if f6.get('path') else []
chk(P5 and min(x[0] for x in P5) >= 140, f'① S5 정점 밝기 {[round(x[0]) for x in P5]} ≥ 140')
chk(P5 and max(x[3] for x in P5) >= 239 and max(x[2] for x in P5) >= .2, f'② S5 알파 {[x[3] for x in P5]}·넓이 {[round(x[2], 2) for x in P5]}')
im6 = Image.open(os.path.join(R, f6['path'])).convert('RGBA') if f6.get('path') else None
red = []
for i in range(6, 10):
    c = im6.crop(((i % 6) * 256, (i // 6) * 256, (i % 6) * 256 + 256, (i // 6) * 256 + 256)); px = [q for q in c.getdata() if q[3] > 100 and q[0] > q[1] + 30]
    red.append((sum(q[0] for q in px) / max(1, len(px)), sum(q[0] - (q[1] + q[2]) / 2 for q in px) / max(1, len(px)), c.split()[3].getextrema()[1]))
chk(f6.get('scale') == 1.6, '③ S6 표 scale 1.6', f6)
chk(red and all(r >= 175 and d >= 85 and a == 255 for r, d, a in red), f'③ S6 진홍 밀랍 {[(round(r), round(d), a) for r, d, a in red]}')
chk(f5.get('scale') == 1.3, '⑤ S5 표 scale 1.3', f5)
for nm in ('강재헌', '교주의 인장'):
    C = D['cast'].get(nm) or {}
    chk(C.get('n') == 6 and C.get('cell') == 512 and os.path.exists(os.path.join(R, C.get('path', 'x'))) and 300 < C.get('vis', 0) < 450, f'④ {nm} 시전 6칸', C)
print(json.dumps({'total': n, 'failed': n - ok})); sys.exit(0 if ok == n else 1)
