#!/usr/bin/env python3
"""R1556 ⑦: 칸 테두리에서 일자로 잘린 몹·이펙트 시트가 게임에서 쓰이지 않는다(PIL 만 씀).

게임이 실제로 읽는 표를 태그 순서대로 돌려 그 시트 경로를 찾아, 그 그림의 '일자로 끊긴 변'을 잰다.
  끊긴 정도 = 그 변의 맨 끝 줄에서 진한 칸이 이어진 가장 긴 길이. 잘린 그림은 길고, 둥글거나 찢긴 끝은 짧다.
"""
import json
import re
import subprocess
import sys
from pathlib import Path
from PIL import Image

R96 = Path(__file__).resolve().parents[2]
SRC, RT = R96 / 'client-source', R96 / 'runtime-text'
S = 512
SHEETS = [  # 시트, 칸, 변
    ('r1452/23-first-trumpet/atk_down6', range(6), 't'), ('r1452/23-first-trumpet/walk_down4', (0, 2), 't'),
    ('r1452/23-first-trumpet/walk_up4', (0, 2), 't'),
    ('r1395/059-ep1b01-signet-remnant/atk_down6', (3,), 'lr'), ('r1395/097-u203-portal-void-remnant/atk_down6', (3,), 'l'),
    ('r1395/097-u203-portal-void-remnant/atk_up6', (3,), 'lr'), ('r1395/101-last304-rose-dew-slime/atk_down6', (3, 4), 't'),
    ('r1395/101-last304-rose-dew-slime/atk_side6', (3,), 'r'), ('r1395/099-last304-meadow-slime/atk_down6', (3, 4), 'lr'),
    ('r1395/099-last304-meadow-slime/atk_side6', (3,), 'r'), ('r1395/099-last304-meadow-slime/atk_up6', (3, 4), 'lr'),
    ('r1395/124-kair04-time-gatekeeper-02/atk_side6', (3,), 'l'), ('r1395/082-ep1b08-warlock-cursed-spear/atk_side6', (3, 4), 'l'),
    ('r1395/121-kair04-upper-gatekeeper-49/atk_side6', (3,), 'lr'), ('r1395/456-horned-swamp-lord/death_side6', (5,), 'r'),
    ('r1395/464-puppet-mist/atk_down6', (1, 2, 3), 'b'), ('r1395/463-phantom-blade-replica/atk_up6', (1, 2, 3), 'b'),
    ('r1454/balrog/atk_up6', (2,), 't'),
]
# 회귀: 원래 끝이 평평한 그림(투구·나팔 목·기계 팔)은 손대지 않는다
KEEP = ['r1395/098-u203-final-gate-echo-knight/walk_down4', 'r1395/090-u202-mechanized-oblivion-spider-1/atk_side6',
        'r1395/205-hellgate-sentry-demon/atk_down6']
bad = []
n = 0


def ok(name, cond, detail=''):
    global n
    n += 1
    if not cond:
        bad.append((name, detail))


def longest(line):
    m = r = 0
    for v in line:
        r = r + 1 if v > 110 else 0
        m = max(m, r)
    return m


def flat(cell, side):
    a = cell.getchannel('A').rotate({'t': 0, 'r': 90, 'b': 180, 'l': 270}[side])
    w, h = a.size
    px = a.load()
    rows = [y for y in range(h) if any(px[x, y] > 24 for x in range(w))]
    y0 = rows[0]
    return longest([px[x, y0] for x in range(w)])


text = {p: p.read_text(encoding='utf8') for p in SRC.glob('*.js')}


# 게임과 같은 차례(index.html 태그 순서)로 몹 시트 표 파일을 실제로 돌려, 마지막에 남는 경로를 모은다
NODE = """
const fs=require('fs'),vm=require('vm'),dir=process.argv[1],h=fs.readFileSync(process.argv[2],'utf8');
const c=vm.createContext({console:{log(){},warn(){},error(){}},localStorage:{getItem:()=>null}});c.window=c;
for(const m of h.matchAll(/<script src="\\.\\/((?:mob-dir-art-r1377-data|samong-art-r1394-data|mob-2d-r\\d+-data|mob-uniform-r1435-data|cut-sheets-r1556)\\.js)"/g))vm.runInContext(fs.readFileSync(dir+'/'+m[1],'utf8'),c);
const out=[];for(const e of Object.values(c.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies))for(const s of Object.values(e.sheets||{}))out.push(s.path);
process.stdout.write(JSON.stringify(out));
"""
EFFECTIVE = json.loads(subprocess.run(['node', '-e', NODE, str(SRC), str(RT / 'index.html')], capture_output=True, text=True, check=True).stdout)


def used(name):
    """게임 표가 마지막에 가리키는 경로(원본 또는 r1556 새 파일)."""
    return {p for p in EFFECTIVE if p in (f'assets/{name}.webp', f'assets/r1556/{name}.webp')}


for name, cells, sides in SHEETS:
    paths = used(name)
    ok(f'{name}: 표에 있다', paths)
    old = Image.open(RT / f'assets/{name}.webp').convert('RGBA')
    for p in paths:
        im = Image.open(RT / p).convert('RGBA')
        ok(f'{p}: 크기가 원본과 같다', im.size == old.size, im.size)
        for c in range(im.width // S):
            box = (c * S, 0, c * S + S, S)
            a, b = im.crop(box), old.crop(box)
            if c in cells:
                for s in sides:
                    v, o = flat(a, s), flat(b, s)
                    ok(f'{p} 칸{c} {s}: 일자로 끊긴 변이 없다', v <= 26 or v <= o * .34, f'{v}px (원본 {o}px)')
            # 회귀: 몸 넓이가 크게 줄거나 발 줄이 바뀌지 않는다
            sa, sb = (sum(q.getchannel('A').histogram()[110:]) for q in (a, b))
            ok(f'{p} 칸{c}: 몸 넓이 92% 넘게 남음', sa >= sb * .92, f'{sa}/{sb}')
            if 'b' not in sides:
                fa, fb = (q.getchannel('A').point(lambda v: 255 * (v > 110)).getbbox()[3] for q in (a, b))
                ok(f'{p} 칸{c}: 발 줄 그대로', abs(fa - fb) <= 2, f'{fa}/{fb}')
for name in KEEP:
    ok(f'회귀 {name}: 원래 그림을 쓴다', used(name) == {f'assets/{name}.webp'}, used(name))

# 라우렌 붕괴 고리(256칸 6×4)
m = re.search(r"collapse:\{f:(?:DOTS\+)?'([^']+)'", text[SRC / 'lauren-gravity-r561.js'])
p = m.group(1) if m.group(1).startswith('assets/') else 'assets/r561/lauren/' + m.group(1)
im = Image.open(RT / p).convert('RGBA').getchannel('A')
ok('붕괴 고리: 칸 구성 그대로', im.size == (1536, 1024), im.size)
for c in range(24):
    cell = im.crop((c % 6 * 256, c // 6 * 256, c % 6 * 256 + 256, c // 6 * 256 + 256))
    edge = max(cell.crop(b).getextrema()[1] for b in ((0, 0, 256, 21), (0, 235, 256, 256), (0, 0, 21, 256), (235, 0, 256, 256)))
    ok(f'붕괴 고리 칸{c}: 칸 테두리에서 빛이 이미 사라져 있다', edge <= 40, edge)

for name, d in bad:
    print('FAIL', name, d)
print(f'R1556 sheets {n - len(bad)}/{n}')
sys.exit(1 if bad else 0)
