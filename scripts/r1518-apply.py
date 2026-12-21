#!/usr/bin/env python3
"""R1518 컨트롤러·기억의 문(u203-boss@u203) 옆 시전 6칸 적용(PIL 만): 원본 PNG(3072×512 RGBA)를 webp(quality 88)로 옛 시트 폴더에 두고
mob-2d-r1395-data.js 표 항목에 sheets.cast_side 를 덧붙인다. 사용: python3 scripts/r1518-apply.py <원본 PNG>"""
import os, sys, json
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REL = 'assets/r1395/026-memory-gate-controller/cast_side6.webp'
f = os.path.join(ROOT, 'r96', 'client-source', 'mob-2d-r1395-data.js'); s = open(f, encoding='utf-8').read()
i = s.index('const A=') + 8; d = 0
for j in range(i, len(s)):
    if s[j] == '{': d += 1
    elif s[j] == '}':
        d -= 1
        if d == 0: break
raw = s[i:j + 1]; A = json.loads(raw); assert json.dumps(A, ensure_ascii=False, separators=(',', ':')) == raw
im = Image.open(sys.argv[1]).convert('RGBA'); assert im.size == (3072, 512)
dst = os.path.join(ROOT, 'r96', 'runtime-text', REL); im.save(dst, 'WEBP', quality=88, method=6)
a = im.getchannel('A'); feet = [a.crop((512 * k, 0, 512 * k + 512, 512)).point(lambda v: 255 if v > 64 else 0).getbbox()[3] for k in range(6)]
A['u203-boss@u203']['sheets']['cast_side'] = {'path': REL, 'n': 6, 'feet': feet}
open(f, 'w', encoding='utf-8').write(s[:i] + json.dumps(A, ensure_ascii=False, separators=(',', ':')) + s[j + 1:])
print('feet', feet)
