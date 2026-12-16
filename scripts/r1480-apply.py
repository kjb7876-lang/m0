#!/usr/bin/env python3
"""R1480 Dots 옆 대기 4칸 적용(PIL 만) — R1395 146·142·109(B03), R1392 03 의 표 항목에 sheets.idle_side 를 덧붙인다.
사용: python3 scripts/r1480-apply.py <원본 폴더> [<B40 승인 옆 시트 ZIP 푼 폴더>]   (원본 PNG 이름은 IDLE·NEW 표 참고, 원본은 건드리지 않는다)
- NEW: 표에 없던 몹(B40·B92)을 R1395 표(<id>@<지역>, full=1·anyRef=1·game 이름 맞춤)에 새로 넣는다. vis = 서 있는 시트(걷기·대기) 몸 키(alpha>64) 중앙값(R1395 규약).
  B40 되살아난 방패동료 = v4 걷기6·앞뒤 걷기·앞뒤 공격 + 승인 옆 창 찌르기4(ZIP frames/spear-thrust-01~04, 발 줄 479→487 로 8px 내림). 옆 대기·피격은 만들지 않음(R1349 Dots 대기·피격 그대로).
  B92 기계화 기억 공백 망령(u204-e2, 2D 전용) = 옆 대기4·옆 걷기6·옆 공격6·앞뒤 걷기·앞뒤 공격. hit_side 는 없음(대기 시트로 대신).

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
def shift(im, dy):
    o = Image.new('RGBA', im.size, (0, 0, 0, 0)); o.alpha_composite(im, (0, dy)); return o
def hstack(ims):
    o = Image.new('RGBA', (512 * len(ims), 512), (0, 0, 0, 0))
    for i, c in enumerate(ims): o.paste(c, (512 * i, 0))
    return o
def body_h(im, n):
    a = im.getchannel('A').point(lambda v: 255 if v > 64 else 0); r = []
    for i in range(n):
        b = a.crop((512 * i, 0, 512 * i + 512, 512)).getbbox(); r.append(b[3] - b[1])
    return r
NEW = {  # 표 키: (이름, 폴더, {시트: (원본, 칸 수)})
    'dist04-c1@dist04': ('되살아난 방패동료', 'assets/r1480/b40-reborn-shieldmate', {'walk_side': ('B40_walk_side6.png', 6), 'atk_side': (None, 4), 'walk_up': ('B40_walk_up4.png', 4), 'atk_up': ('B40_atk_up4.png', 4), 'walk_down': ('B40_walk_down4.png', 4), 'atk_down': ('B40_atk_down4.png', 4)}),
    'u204-e2@u204': ('기억 공백 망령', 'assets/r1480/b92-mech-void-wraith', {'idle_side': ('B92_idle_side4.png', 4), 'walk_side': ('B92_walk_side6.png', 6), 'atk_side': ('B92_atk_side6.png', 6), 'walk_up': ('B92_walk_up4.png', 4), 'atk_up': ('B92_atk_up4.png', 4), 'walk_down': ('B92_walk_down4.png', 4), 'atk_down': ('B92_atk_down4.png', 4)})}  # B92 첫 판(옆 시트 없음)은 QA 7.52 보류 → Dots 옆 걷기·공격 6칸(SW-2D-R1480-B92_*)이 오면서 다시 넣음
def add_new(src, zipdir, A, new):
    for key, (game, folder, sh) in NEW.items():
        E = {'name': game, 'r1480': key, 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': 512, 'foot': 488, 'cx': 256, 'sheets': {}, 'game': game}; stand = []
        for sk, (png, n) in sh.items():
            if png is None:  # B40 승인 옆 창 찌르기 4칸
                im = hstack([shift(Image.open(os.path.join(zipdir, 'frames', f'spear-thrust-0{i}.png')).convert('RGBA'), 8) for i in range(1, 5)])
            else: im = Image.open(os.path.join(src, png)).convert('RGBA')
            assert im.size == (512 * n, 512), (sk, im.size)
            rel = f'{folder}/{sk}{n}.webp'; dst = os.path.join(RT, rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=88, method=6); new.append(rel)
            E['sheets'][sk] = {'path': rel, 'n': n, 'feet': [488] * n}
            if sk.split('_')[0] in ('walk', 'idle'): stand += body_h(im, n)
        stand.sort(); E['vis'] = stand[len(stand) // 2]; A[key] = E
def main(src, zipdir=None):
    docs = {}; new = []; newA = {}
    for png, f, key, rel in IDLE:
        if f not in docs:
            s = open(os.path.join(CS, f), encoding='utf-8').read(); head, A, raw, tail = split(s)
            assert json.dumps(A, ensure_ascii=False, separators=(',', ':')) == raw, f + ' JSON 왕복이 원본과 다름 — 손으로 고칠 것'
            docs[f] = [head, A, tail]
        im = Image.open(os.path.join(src, png)).convert('RGBA'); assert im.size == (2048, 512), (png, im.size)
        dst = os.path.join(RT, rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=88, method=6); new.append(rel)
        docs[f][1][key]['sheets']['idle_side'] = {'path': rel, 'n': 4, 'feet': [488, 488, 488, 488]}
    if zipdir: add_new(src, zipdir, newA, new)
    if zipdir:
        js = ("// R1480 Dots 새 2D 몹 표 — scripts/r1480-apply.py 가 만든다. B40 되살아난 방패동료(dist04-c1@dist04)·B40 되살아난 방패동료(dist04-c1@dist04).\n"
              "// R1395 표와 같은 모양(full=1·anyRef=1·game 이름 맞춤)이지만 R1395 검사가 표의 모든 항목에 '필수 6장·assets/r1395/' 를 요구해 별도 파일로 둔다. 옆 시트가 없는 방향은 엔진 옛 그림.\n"
              "(function(){'use strict';const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;const A=" + json.dumps(newA, ensure_ascii=False, separators=(',', ':')) +
              ";for(const k in A)T.enemies[k]=A[k];window.__STORYWORLD_MOB_2D_R1480__=Object.freeze({rev:'R1480-new-1',keys:Object.keys(A)});})();\n")
        open(os.path.join(CS, 'mob-2d-r1480-data.js'), 'w', encoding='utf-8').write(js)
    for f, (head, A, tail) in docs.items():
        open(os.path.join(CS, f), 'w', encoding='utf-8').write(head + json.dumps(A, ensure_ascii=False, separators=(',', ':')) + tail)
    print('새 자산:', *new, sep='\n  ')
if __name__ == '__main__': main(*sys.argv[1:3])
