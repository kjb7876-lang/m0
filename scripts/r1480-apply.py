#!/usr/bin/env python3
"""R1480 Dots 옆 대기 4칸 적용(PIL 만) — R1395 146·142·109(B03), R1392 03 의 표 항목에 sheets.idle_side 를 덧붙인다.
사용: python3 scripts/r1480-apply.py <원본 폴더>   (원본 PNG 이름은 IDLE 표 참고, 원본은 건드리지 않는다)
- 시트는 2048×512 RGBA(512 칸 4개, 발 줄 488)라 그대로 webp(quality 88, R1395 와 같음)로 옛 시트 폴더에 둔다.
- 표 발(feet)은 488 고정(부유형 몸은 칸 안 451 이지만 R1395 규약대로 표 발은 발 줄). hit_side 는 만들지 않는다.
- 데이터 파일은 JSON 왕복이 원본과 글자 단위로 같은지 먼저 확인한 뒤에만 고친다."""
import os, sys, json
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); CS = os.path.join(ROOT, 'r96', 'client-source'); RT = os.path.join(ROOT, 'r96', 'runtime-text')
IDLE = [  # (원본 PNG, 데이터 파일, 표 키, 새 webp 경로)
    ('C146_idle_side4_r2.png', 'mob-2d-r1395-data.js', 'kair-guardian-20@kair07', 'assets/r1395/146-kair07-time-gatekeeper-20/idle_side4.webp'),
    ('C142_idle_side4_r2.png', 'mob-2d-r1395-data.js', 'kair-guardian-18@kair06', 'assets/r1395/142-kair06-time-gatekeeper-18/idle_side4.webp'),
    ('B03_idle_side4_r2.png', 'mob-2d-r1395-data.js', 'h101-s2@hando01', 'assets/r1395/109-hando01-dependence-signal-devourer/idle_side4.webp'),
    ('R1392_03_idle_side4_r2.png', 'mob-2d-r1392-data.js', 'c101-e3@cult01', 'assets/r1392/03-brainwash-signal-slime/idle_side4.webp')]
def split(s):
    i = s.index('const A=') + 8; d = 0
    for j in range(i, len(s)):
        if s[j] == '{': d += 1
        elif s[j] == '}':
            d -= 1
            if d == 0: return s[:i], json.loads(s[i:j + 1]), s[i:j + 1], s[j + 1:]
def main(src):
    docs = {}; new = []
    for png, f, key, rel in IDLE:
        if f not in docs:
            s = open(os.path.join(CS, f), encoding='utf-8').read(); head, A, raw, tail = split(s)
            assert json.dumps(A, ensure_ascii=False, separators=(',', ':')) == raw, f + ' JSON 왕복이 원본과 다름 — 손으로 고칠 것'
            docs[f] = [head, A, tail]
        im = Image.open(os.path.join(src, png)).convert('RGBA'); assert im.size == (2048, 512), (png, im.size)
        dst = os.path.join(RT, rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=88, method=6); new.append(rel)
        docs[f][1][key]['sheets']['idle_side'] = {'path': rel, 'n': 4, 'feet': [488, 488, 488, 488]}
    for f, (head, A, tail) in docs.items():
        open(os.path.join(CS, f), 'w', encoding='utf-8').write(head + json.dumps(A, ensure_ascii=False, separators=(',', ':')) + tail)
    print('새 자산:', *new, sep='\n  ')
if __name__ == '__main__': main(sys.argv[1])
