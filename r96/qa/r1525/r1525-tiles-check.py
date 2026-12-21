#!/usr/bin/env python3
"""R1525 지형 그림 검사(PIL): 지형이 읽는 타일 반쪽이 비어(새까만 단색) 있으면 바위 옆면·바닥이 질감 없는 검은 판이 된다.
 · cave-r204.js ZONES.tex 의 [경로, 반쪽] (0 왼쪽, 1 오른쪽, -1 전체)  · world-tiles-r118.js REGIONS 의 floor=왼쪽, wall=오른쪽
 읽는 자리의 밝기 평균 12 이상, 표준편차 3 이상이어야 한다."""
import re, sys
from functools import lru_cache
from pathlib import Path
from PIL import Image, ImageStat
R = Path(__file__).resolve().parents[2]
bad = n = 0

@lru_cache(None)
def look(path, half):
    im = Image.open(R / 'runtime-text' / path).convert('L')
    if half >= 0 and im.width > im.height:
        w = im.width // 2
        im = im.crop((half * w, 0, half * w + w, im.height))
    s = ImageStat.Stat(im)
    return s.mean[0], s.stddev[0]

def check(zone, use, path, half):
    global bad, n
    n += 1
    m, d = look(path, half)
    if m < 12 or d < 3:
        bad += 1
        print(f'FAIL {zone} {use} {path} 반쪽 {half}: 밝기 {m:.0f} 편차 {d:.1f} (빈 그림)')

zone, zones = None, set()
for line in (R / 'client-source/cave-r204.js').read_text('utf8').split('\n'):
    m = re.match(r'\s*(\w+):\{.*seed:', line)
    if m: zone = m[1]
    if 'tex:{' in line:
        for use, path, half in re.findall(r"(\w+):\['([^']+)',(-?\d)\]", line):
            zones.add(zone); check(zone, use, path, int(half))
tiles = 0
for zone, body in re.findall(r"'?([\w-]+)'?:\{(file:'[^}]+)\}", (R / 'client-source/world-tiles-r118.js').read_text('utf8')):
    f = re.search(r"file:'([\w-]+)'", body)[1]
    d = re.search(r"dir:'([^']+)'", body); d = d[1] if d else 'assets/r118/tiles/'
    tiles += 1
    if 'floor:' in body: check(zone, 'floor', f'{d}{f}.webp', 0)
    if 'wall:' in body: check(zone, 'wall', f'{d}{f}.webp', 1)
if len(zones) < 20 or tiles < 25:
    bad += 1; print('FAIL 표를 다 읽지 못함', len(zones), tiles)
print(f'R1525 지형 그림 {n}곳 검사, 빈 그림 {bad}곳 (유기 지형 {len(zones)}지역, 타일 표 {tiles}줄)')
sys.exit(1 if bad else 0)
