#!/usr/bin/env python3
"""R2186 — Dots SW-2D-R1516C 07 사몽 일반 몹 '찢긴 호외의 잔향' 몸 9시트를 검사해 webp 로 바꾸고 mob-2d-r2186-data.js 를 만든다(PIL 만, 오프라인 도구).
사용: python3 scripts/r2186-dots-apply.py <원본 폴더(07/<시트>.png)> [--apply]
표 키 '@samong:찢긴 호외의 잔향' (mob-dir-art-r1377.js: 사몽 몹은 nativeId 보다 이 표를 먼저 쓴다. 이야기 몹 틀 b07-f1·murder04-e2 를 같은 이름으로 쓴다).
"""
import os, sys, json, hashlib, importlib.util
from PIL import Image
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'scripts', file)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
A95 = _mod('r1395apply', 'r1395-redesign-apply.py')
CELL, FOOT, CX = 512, 488, 256
NEED = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6, 'death_side': 6}
NUM, SLUG, NAME = '07', 'torn-extra-echo', '찢긴 호외의 잔향'; KEY = '@samong:' + NAME

REF = ('idle_side', 'walk_side', 'hit_side')  # QA 1차(8.40): 시트마다 평균 밝기·청록 정도가 달라(73~79 vs 83~100) 공격·돌아설 때 몸이 약 20% 밝아짐 → 이 셋의 색을 기준으로 맞춘다
def mean_rgb(im):
    a = np.asarray(im); m = a[..., 3] > 128
    return a[..., :3][m].astype(np.float64).mean(axis=0)
def match(im, ref):
    a = np.asarray(im).astype(np.float64); g = ref / mean_rgb(im)
    a[..., :3] = np.clip(a[..., :3] * g, 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA'), g

def main():
    src = sys.argv[1]; apply = '--apply' in sys.argv
    R = {'errors': [], 'sheets': {}}; M = {'name': NAME, 'r2186': NUM, 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': CELL, 'foot': FOOT, 'cx': CX, 'sheets': {}}; stand = []
    refs = [mean_rgb(Image.open(os.path.join(src, NUM, f'{k}{NEED[k]}.png')).convert('RGBA')) for k in REF]; ref = np.mean(refs, axis=0)
    R['ref'] = [round(float(x), 1) for x in ref]
    for sk, n in NEED.items():
        p = os.path.join(src, NUM, f'{sk}{n}.png')
        if not os.path.exists(p): R['errors'].append(f'시트 없음 {p}'); continue
        im = Image.open(p).convert('RGBA'); im, gain = match(im, ref); R.setdefault('gain', {})[sk] = [round(float(x), 3) for x in gain]
        errs, feet, bodies = A95.check(im, n, False)
        R['errors'] += [f'{sk}: {e}' for e in errs]
        R['sheets'][sk] = {'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest()[:12], 'feet': feet, 'body': bodies}
        if sk.split('_')[0] in ('idle', 'walk', 'hit'): stand += bodies
        rel = f'assets/r2186/{SLUG}/{sk}{n}.webp'; M['sheets'][sk] = {'path': rel, 'n': n, 'feet': feet}
        if apply:
            dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
    stand = sorted(b for b in stand if b > 0); M['vis'] = max(250, stand[len(stand) // 2]) if stand else 340; R['vis'] = M['vis']
    print(json.dumps(R, ensure_ascii=False, indent=1))
    if R['errors']: print('오류 있음 — 표를 만들지 않음'); sys.exit(1)
    if apply:
        js = ("// R2186 Dots SW-2D-R1516C 07 '찢긴 호외의 잔향' 전용 2D 몸 표 — scripts/r2186-dots-apply.py 가 만든다.\n"
              "(function(){'use strict';const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;const A="
              + json.dumps({KEY: M}, ensure_ascii=False, separators=(',', ':')) +
              ";for(const k in A)T.enemies[k]=A[k];window.__STORYWORLD_MOB_2D_R2186__=Object.freeze({rev:'R2186',keys:Object.keys(A)});})();\n")
        for d in ('client-source', 'runtime-text'): open(os.path.join(ROOT, 'r96', d, 'mob-2d-r2186-data.js'), 'w', encoding='utf-8').write(js)
        print('적용', KEY)
if __name__ == '__main__': main()
