#!/usr/bin/env python3
"""R2185 Dots SW-2D-R1516C 사몽 보스 새 몸 적용 — 코어 아래의 검은 뿌리(01)·순찰자(03).
사용: python3 scripts/r2185-dots-apply.py <원본 폴더(01/ 03/ 안에 idle_side4.png … death_side6.png)> [--apply]
- 9시트(8방향 모션 + 죽음 6칸, 512칸·발 줄 488) 를 검사해 webp 로 바꾸고 r96/client-source·runtime-text 의 samong-boss-dots-r2185-data.js 를 만든다(PIL 만).
- 표 키 '@samongboss:<이름>' — R1464 와 같은 키라 시전 자세(cast_side)·고유 fx 는 R1464 표가 그대로 붙인다(index.html 에서 이 표가 먼저).
- 폴더 이름에 R1369 몸 겹침 낱말(guard·halo·aura·shield·veil·cloak·hurt)·R1377 FX 낱말(ring·shadow) 금지.
"""
import os, sys, json, hashlib, importlib.util
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('r1394apply', os.path.join(ROOT, 'scripts', 'r1394-samong-apply.py')); A94 = importlib.util.module_from_spec(spec); spec.loader.exec_module(A94)
CELL, FOOT, CX = 512, 488, 256
NEED = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6, 'death_side': 6}
BODY = {'01': ('black-root', '코어 아래의 검은 뿌리'), '03': ('patroller', '순찰자')}

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def main():
    src = sys.argv[1]; apply = '--apply' in sys.argv
    out = {}; bad = 0
    for num, (slug, name) in BODY.items():
        M = {'name': name, 'r2185': num, 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': CELL, 'foot': FOOT, 'cx': CX, 'sheets': {}}; stand = []
        for key, n in NEED.items():
            p = os.path.join(src, num, f'{key}{n}.png')
            if not os.path.exists(p): print('없음', p); bad += 1; continue
            im = Image.open(p).convert('RGBA')
            errs, feet, bodies = A94.check(im, n, False)
            if key == 'death_side': errs = [e for e in errs if '발 y=' not in e and '비었음' not in e]  # 흩어져 사라지는 끝 칸은 발 줄·빈 칸 허용
            for e in errs: print(num, key, e); bad += 1
            print(num, key, 'sha', sha(p)[:12], 'feet', feet)
            if key.split('_')[0] in ('idle', 'walk', 'hit'): stand += bodies
            rel = f'assets/r2185/{slug}/{key}{n}.webp'
            if key == 'death_side': feet = [f if 470 <= f <= 500 else FOOT for f in feet]  # 사라지는 칸은 기준 발 줄
            M['sheets'][key] = {'path': rel, 'n': n, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
        stand = sorted(x for x in stand if x > 0); M['vis'] = max(250, stand[len(stand) // 2]) if stand else 340
        print(num, name, 'vis', M['vis']); out['@samongboss:' + name] = M
    if bad: print('오류', bad); sys.exit(1)
    if apply:
        js = ("// R2185 Dots SW-2D-R1516C 사몽 보스 새 몸(코어 아래의 검은 뿌리·순찰자) 표 — scripts/r2185-dots-apply.py 가 만든다.\n"
              "// R1464 표('@samongboss:')와 같은 키. index.html 에서 samong-boss-dots-r1464-data.js 보다 먼저 불러야 R1464 가 시전 자세를 이 표에 붙인다.\n"
              "(function(){'use strict';const D=" + json.dumps(out, ensure_ascii=False, separators=(',', ':')) +
              ";const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(T&&T.enemies){for(const k in D)T.enemies[k]=D[k];}"
              "window.__STORYWORLD_SAMONG_BOSS_R2185__=Object.freeze({rev:'R2185-dots-1',names:Object.keys(D).map(k=>k.slice(13))});})();\n")
        for d in ('client-source', 'runtime-text'):
            open(os.path.join(ROOT, 'r96', d, 'samong-boss-dots-r2185-data.js'), 'w', encoding='utf-8').write(js)
        print('적용', list(out))

if __name__ == '__main__':
    main()
