#!/usr/bin/env python3
"""R1464 Dots S10(총지배인 선택지 벽)·S18(미카엘라 마지막에 남은 사람) 적용 검사(PIL 만, 12-11).
 헤드리스(12-11): S10 문 세 짝 벽은 RB 세피아 바닥에서 영웅 키의 1/3 정도로 작고 옅음, S18 판석·액자 파편(밝기 약 66, 무채색)은
 M-1 어두운 상담실 바닥에 검은 얼룩으로만 보임 → 크기·밝기 손질(S5·S6·S8·S9 와 같은 흠).
 ① S10 표 scale 1.5·py 190(문 밑동 y≈193 을 자리 점에)·bright 1.2   ② S10 정점 칸(9·10) 불투명 문짝 유지(알파 255 픽셀 ≥ 6000), 24번째 칸 완전 투명
 ③ S18 정점 칸(7~10) 밝기 ≥ 140, 회청(B-R 평균 ≥ 12)   ④ S18 타깃 중심 27px 안 알파 ≤ 96(Dots 규격 — 타깃을 가리지 않음)
 ⑤ S18 표 scale 1.5·py 134   ⑥ 총지배인 시전 자세 원본 표 = 본편 b06-boss(R1395/013) 사본, 미카엘라 시전 자세는 persona-michaela-w 몸일 때만, 시전 6칸·파일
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
f10 = D['fx'].get('총지배인') or {}; f18 = D['fx'].get('미카엘라') or {}
chk(f10.get('scale') == 1.5 and f10.get('py') == 190 and f10.get('bright') == 1.2, '① S10 표 scale 1.5·py 190·bright 1.2', f10)
op = [sum(1 for v in cell(f10['path'], i).split()[3].getdata() if v >= 250) for i in (9, 10)]
chk(all(c >= 6000 for c in op) and cell(f10['path'], 23).split()[3].getextrema()[1] == 0, f'② S10 정점 불투명 문짝 {op}, 마지막 칸 투명')
s18 = []
for i in (7, 8, 9, 10):
    px = [q for q in cell(f18['path'], i).getdata() if q[3] > 100]
    s18.append((sum((q[0] + q[1] + q[2]) / 3 for q in px) / len(px), sum(q[2] - q[0] for q in px) / len(px)))
chk(all(L >= 140 and b >= 12 for L, b in s18), f'③ S18 밝기·회청 {[(round(L), round(b, 1)) for L, b in s18]}')
ctr = max(max(c.getpixel((x, y))[3] for x in range(100, 157) for y in range(106, 163) if (x - 128) ** 2 + (y - 134) ** 2 <= 27 * 27) for c in (cell(f18['path'], i) for i in range(24)))
chk(ctr <= 96, f'④ S18 타깃 중심 27px 알파 최대 {ctr} ≤ 96')
chk(f18.get('scale') == 1.5 and f18.get('py') == 134, '⑤ S18 표 scale 1.5·py 134', f18)
C10 = D['cast'].get('총지배인') or {}; C18 = D['cast'].get('미카엘라') or {}
chk(C10.get('host') == 'b06-boss@ep1b06' and not C10.get('when'), '⑥ 총지배인 시전 자세 원본 표 b06-boss@ep1b06', C10)
chk(C18.get('when') == 'persona-michaela-w' and not C18.get('host'), '⑥ 미카엘라 시전 자세는 persona-michaela-w 몸일 때만', C18)
for nm, C in (('총지배인', C10), ('미카엘라', C18)):
    chk(C.get('n') == 6 and C.get('cell') == 512 and os.path.exists(os.path.join(R, C.get('path', 'x'))), f'⑥ {nm} 시전 6칸', C)
print(json.dumps({'total': n, 'failed': n - ok})); sys.exit(0 if ok == n else 1)
