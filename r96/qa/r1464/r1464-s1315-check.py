#!/usr/bin/env python3
"""R1464 Dots S13(종이 왕 종이 성벽)·S15(백색 사수 승전식 저격 탄흔) 적용 검사(PIL 만, 12-11).
 원본: S13 베이지 종이 성벽(밝기 약 154)이 RC-6 종이 바닥과 같은 톤, S15 회색 탄흔(밝기 약 105, 칸당 2천 픽셀)은 작고 어두움
 → 먹 그림자 테로 바닥과 떼고(S18 QA 11차 통과 방식), S15 는 은빛으로 밝게, 둘 다 크게·밑동을 자리 점에.
 ① S13 표 scale 1.5·py 179(성벽 밑동)   ② S13 정점 칸(8·10·12) 먹 테 ≥ 150·성벽(밝기 ≥ 100) 알파 평균 ≥ 235·밝기 ≥ 150
 ③ S15 표 scale 1.6·py 180(탄착 밑동)   ④ S15 정점 칸(9·10·12) 탄흔 밝기 ≥ 150(밝기 ≥ 60 픽셀)·먹 테 ≥ 100
 ⑤ 두 시트 24번째 칸 완전 투명   ⑥ 두 보스 시전 6칸·파일
 ⑦ QA 13차(S15 시전 8.64: 총이 늘어진 손짓만이라 사수로 안 읽힘) → 가리키는 손끝(3번째 칸 x≈405,y≈159)에 은빛 섬광·조준선: 4번째 칸 손끝 오른쪽(x 415~505, y 150~170) 밝은 픽셀 ≥ 60, 3번째 칸 손끝 섬광 ≥ 20, 1번째 칸은 그대로(x>380 없음)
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
f13 = D['fx'].get('종이 왕') or {}; f15 = D['fx'].get('백색 사수') or {}
chk(f13.get('scale') == 1.5 and f13.get('py') == 179, '① S13 표 scale 1.5·py 179', f13)
s13 = [stats(f13['path'], i, 100) for i in (8, 10, 12)] if f13 else []
chk(s13 and all(r >= 150 and a >= 235 and L >= 150 for r, a, L in s13), f'② S13 먹 테·성벽 알파·밝기 {[(r, round(a), round(L)) for r, a, L in s13]}')
chk(f15.get('scale') == 1.6 and f15.get('py') == 180, '③ S15 표 scale 1.6·py 180', f15)
s15 = [stats(f15['path'], i, 60) for i in (9, 10, 12)] if f15 else []
chk(s15 and all(r >= 100 and L >= 150 for r, _, L in s15), f'④ S15 탄흔 밝기·먹 테 {[(r, round(L)) for r, _, L in s15]}')
chk(bool(f13 and f15) and all(cell(f['path'], 23).split()[3].getextrema()[1] == 0 for f in (f13, f15)), '⑤ 두 시트 마지막 칸 투명')
for nm in ('종이 왕', '백색 사수'):
    C = D['cast'].get(nm) or {}
    chk(C.get('n') == 6 and C.get('cell') == 512 and os.path.exists(os.path.join(R, C.get('path', 'x'))), f'⑥ {nm} 시전 6칸', C)
C15 = D['cast'].get('백색 사수') or {}
if C15:
    cim = Image.open(os.path.join(R, C15['path'])).convert('RGBA')
    def bright(i, x0, x1, y0, y1):
        c = cim.crop((i * 512, 0, i * 512 + 512, 512)); return sum(1 for x in range(x0, x1) for y in range(y0, y1) if (lambda q: q[3] > 120 and sum(q[:3]) / 3 >= 200)(c.getpixel((x, y))))
    a0 = cim.crop((0, 0, 512, 512)).split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()
    b3, b2 = bright(3, 415, 505, 150, 170), bright(2, 380, 410, 145, 175)
    chk(b3 >= 60 and b2 >= 20 and a0 and a0[2] <= 380, f'⑦ S15 손끝 조준선 {b3}·섬광 {b2}·1칸 오른끝 {a0 and a0[2]}')
    b4 = bright(4, 400, 512, 140, 180)
    chk(b4 == 0, f'⑧ QA 14차: 5번째 칸(손 내림)엔 손끝에서 떨어져 허공에 뜬 조준선 잔상 없음 {b4}')
else:
    chk(False, '⑦ S15 시전 없음')
print(json.dumps({'total': n, 'failed': n - ok})); sys.exit(0 if ok == n else 1)
