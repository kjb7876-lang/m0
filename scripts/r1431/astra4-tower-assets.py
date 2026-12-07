#!/usr/bin/env python3
"""R1431d 아스트라 SW-ASTRA4 ③ 탑 방 변주 12종·④ 탑 전투 이펙트 18종 → 게임용 WebP 가공.

  python3 -I scripts/r1431/astra4-tower-assets.py <받은 원본 폴더> [rooms|fx|all]

원본(읽기 전용 드라이브에서 받은 PNG)은 저장소에 넣지 않는다. 가공본만 r96/runtime-text/assets/r1431/ 에 쓴다.
 · 방 변주 ATLAS(2048², 1024 칸 4개: 윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) → 칸별 WebP(바닥·벽·결투단 1024, 기둥 512).
   평균 밝기가 목표(바닥 92·벽 84·기둥 88·결투단 100, sRGB)보다 어두운 칸만 감마로 들어 올린다(SW-TOWER-GPT 때와 같은 방식). KEY(게임 시점 콘셉트)는 참고용이라 넣지 않는다.
 · 이펙트 시트(256 칸, 4×4 또는 6×4) → 알파 있는 WebP(크기 그대로). 칸 경계 넘침(칸 가장자리 1 px 띠의 알파)·빈 칸을 같이 잰다.
표(JSON)를 표준 출력으로 낸다."""
import sys, os, json, hashlib, glob
from PIL import Image
SRC = sys.argv[1]; WHAT = sys.argv[2] if len(sys.argv) > 2 else 'all'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'r96', 'runtime-text', 'assets', 'r1431')
TARGET = {'floor': 92, 'wall': 84, 'pillar': 88, 'dais': 100}
CELL = {'floor': (0, 0, 1024), 'wall': (1024, 0, 1024), 'pillar': (0, 1024, 512), 'dais': (1024, 1024, 1024)}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def mean_l(im):
    h = im.convert('L').histogram(); n = sum(h); return sum(i * v for i, v in enumerate(h)) / n
def lift(im, target):
    m = mean_l(im)
    if m >= target: return im, m, 1.0
    g = 1.0
    for _ in range(24):
        g *= 0.93; lut = [round(255 * (i / 255) ** g) for i in range(256)]; t = im.point(lut * 3)
        if mean_l(t) >= target: return t, m, g
    return t, m, g
rows = []
if WHAT in ('rooms', 'all'):
    for f in sorted(glob.glob(os.path.join(SRC, 'T?V?_*_ATLAS.png'))):
        name = os.path.basename(f); fam, var = name[1], name[3]; rid = 'R%sV%s' % (fam, var)
        A = Image.open(f).convert('RGB'); assert A.size == (2048, 2048), name
        for slot, (x, y, size) in CELL.items():
            c = A.crop((x, y, x + 1024, y + 1024)); c, m0, g = lift(c, TARGET[slot])
            if size != 1024: c = c.resize((size, size), Image.LANCZOS)
            out = 'SW-ASTRA4_%s_%s.webp' % (rid, slot); p = os.path.join(OUT, out); c.save(p, 'WEBP', quality=82, method=6)
            rows.append({'file': out, 'src': name, 'srcSha': sha(f), 'srcBytes': os.path.getsize(f), 'slot': slot, 'size': size, 'bytes': os.path.getsize(p), 'sha': sha(p), 'mean0': round(m0, 1), 'gamma': round(g, 3), 'mean': round(mean_l(c), 1)})
if WHAT in ('fx', 'all'):
    for f in sorted(glob.glob(os.path.join(SRC, 'E??_*f.png'))):
        name = os.path.basename(f); eid = name[:3]; n = int(name.rsplit('_', 1)[1][:-5]); S = Image.open(f).convert('RGBA')
        cols = S.size[0] // 256; rws = S.size[1] // 256; assert cols * rws == n and S.size == (cols * 256, rws * 256), (name, S.size)
        a = S.getchannel('A'); edge = 0; empty = []; cover = []
        for i in range(n):
            cx, cy = (i % cols) * 256, (i // cols) * 256; cell = a.crop((cx, cy, cx + 256, cy + 256)); px = cell.load()
            e = max(max(px[k, 0], px[k, 255], px[0, k], px[255, k]) for k in range(256)); edge = max(edge, e)
            h = cell.histogram(); cov = sum(h[16:]) / 65536; cover.append(round(cov, 3))
            if cov < 0.0004: empty.append(i)
        out = 'SW-ASTRA4_%s.webp' % eid; p = os.path.join(OUT, out); S.save(p, 'WEBP', quality=84, method=6, exact=False)
        rows.append({'file': out, 'src': name, 'srcSha': sha(f), 'srcBytes': os.path.getsize(f), 'frames': n, 'cols': cols, 'rows': rws, 'bytes': os.path.getsize(p), 'sha': sha(p), 'edgeAlphaMax': edge, 'empty': empty, 'cover': cover})
json.dump(rows, sys.stdout, ensure_ascii=False, indent=0)
