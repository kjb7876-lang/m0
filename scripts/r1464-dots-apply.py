#!/usr/bin/env python3
"""R1464 Dots SW-R1464 적용 — 사몽 보스 전용 몸(B)·전용 스킬 fx24(S)·시전 자세 cast_side6(S)을 검사해 webp 로 바꾸고
r96/client-source/samong-boss-dots-r1464-data.js 를 만든다(PIL 만).
사용: python3 scripts/r1464-dots-apply.py <원본 폴더(B1/ B3/ B4/ S4/ S7/ S14/ S17/ F1/)> [--apply]

- 몸: R1377 규격(512칸, 발 줄 488) 8시트 → 표 키 '@samongboss:<이름>'. 같은 이름 일반 몹(검은 고리 = R1394 19)의 '@samong:' 표와 따로
  (mob-dir-art-r1377.js entry 가 사몽 보스면 @samongboss 를 먼저 본다).
- 스킬 fx24: 256칸 6×4, 16fps. Dots 는 최고 알파 102/255(.4)로 구웠는데, 게임은 R1369 규칙(보스 고유 스킬 범위 ≤.7, 몸 자리 ≤.3)이
  그릴 때 다시 깎는다 → 두 번 깎이면 바닥에 묻혀 안 보임. 알파를 ×2(최대 204)로 펴서 R1369 이 최종 투명도를 정하게 한다.
- 시전 자세 cast_side6: 512칸 6장, 보스가 고유 스킬을 쓰는 동안 몸 그림(samong-boss-own-r1464.js castFrame).
- 영문 폴더에 R1369 몸 겹침 낱말(guard·halo·aura·shield·veil·cloak·hurt)·R1377 FX 낱말(ring·shadow) 금지.
"""
import os, sys, json, hashlib, importlib.util
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'scripts', file)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
A94 = _mod('r1394apply', 'r1394-samong-apply.py')
CELL, FOOT, CX = 512, 488, 256
NEED = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
BODY = {'B1': ('b1-rival-superhuman', '상대 초인', False), 'B3': ('b3-seventh-trumpet', '일곱 번째 나팔', True), 'B4': ('b4-black-loop-boss', '검은 고리', True)}  # (폴더, 이름, 부유형)
SKILL = {'S4': ('s4-black-loop', '검은 고리'), 'S7': ('s7-rival-vibro', '상대 초인'), 'S14': ('s14-first-trumpet', '첫 번째 나팔'), 'S17': ('s17-seventh-trumpet', '일곱 번째 나팔')}
ALPHA_K = 2.0
FIX = {}  # (B번호, 시트) → 손질

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def main():
    src = sys.argv[1]; apply = '--apply' in sys.argv
    out = {'bodies': {}, 'fx': {}, 'cast': {}}; report = {}
    for b, (slug, name, fl) in BODY.items():
        R = report[b] = {'name': name, 'errors': [], 'sheets': {}}
        M = {'name': name, 'r1464': b, 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': CELL, 'foot': FOOT, 'cx': CX, 'sheets': {}}; stand = []
        for key, n in NEED.items():
            p = os.path.join(src, b, f'{key}{n}.png')
            if not os.path.exists(p): R['errors'].append('없음 ' + key); continue
            im = Image.open(p).convert('RGBA')
            if (b, key) in FIX: im = FIX[(b, key)](im)
            errs, feet, bodies = A94.check(im, n, fl); R['errors'] += [f'{key}: {e}' for e in errs]
            R['sheets'][key] = {'sha256': sha(p), 'feet': feet, 'body': bodies}
            if key.split('_')[0] in ('idle', 'walk', 'hit'): stand += bodies
            rel = f'assets/r1464/{slug}/{key}{n}.webp'; M['sheets'][key] = {'path': rel, 'n': n, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
        stand = sorted(x for x in stand if x > 0); M['vis'] = max(250, stand[len(stand) // 2]) if stand else 340; R['vis'] = M['vis']
        if not R['errors']: out['bodies']['@samongboss:' + name] = M
    for s, (slug, name) in SKILL.items():
        R = report[s] = {'name': name, 'errors': []}
        fx = os.path.join(src, s, 'fx24.png'); cs = os.path.join(src, s, 'cast_side6.png')
        for p, size in ((fx, (1536, 1024)), (cs, (3072, 512))):
            if not os.path.exists(p): R['errors'].append('없음 ' + os.path.basename(p)); continue
            im = Image.open(p).convert('RGBA')
            if im.size != size: R['errors'].append(f'{os.path.basename(p)} 크기 {im.size}'); continue
            R[os.path.basename(p)] = sha(p)
            if p == fx:
                r, g, bb, a = im.split(); R['alphaMax'] = a.getextrema()[1]; im = Image.merge('RGBA', (r, g, bb, a.point(lambda v: min(255, int(v * ALPHA_K)))))
                rel = f'assets/r1464/fx/{slug}-fx24.webp'; out['fx'][name] = {'path': rel, 'cell': 256, 'n': 24, 'cols': 6, 'fps': 16, 'py': 128}
            else:
                errs, feet, _ = A94.check(im, 6, True); R['castFeet'] = feet; R['errors'] += ['cast: ' + e for e in errs if '발' not in e]
                # R1369 이 몸 그림으로 알아보게 '/atk_side6' (cast_side6 이면 이펙트로 옅어짐)
                rel = f'assets/r1464/{slug}/cast/atk_side6.webp'; out['cast'][name] = {'path': rel, 'cell': 512, 'n': 6, 'fps': 10, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
    fin = os.path.join(src, 'F1', 'finisher12.png')
    if os.path.exists(fin):
        im = Image.open(fin).convert('RGBA'); report['F1'] = {'size': im.size, 'sha256': sha(fin)}
        if im.size == (6144, 512):
            # F1 은 이펙트가 아니라 상대 초인 몸이 동력관에서 무너지는 12칸(영웅 없음) → 보스 전용 표의 죽음 시트(R1377 deathOf)로. '/death_side' 이름이라 R1369 이 몸 그림으로 봄
            _, feet, _ = A94.check(im, 12, True); report['F1']['feet'] = feet
            rel = 'assets/r1464/b1-rival-superhuman/death_side12.webp'; out['finisher'] = {'path': rel, 'cell': 512, 'n': 12, 'fps': 18}
            if '@samongboss:상대 초인' in out['bodies']: out['bodies']['@samongboss:상대 초인']['sheets']['death_side'] = {'path': rel, 'n': 12, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
        else: report['F1']['error'] = '크기'
    print(json.dumps(report, ensure_ascii=False, indent=1))
    if apply:
        js = ("// R1464 Dots SW-R1464 사몽 보스 전용 그림 표 — scripts/r1464-dots-apply.py 가 만든다.\n"
              "// 몸: R1377 방향 그림 표(enemies)에 '@samongboss:<이름>'(mob-dir-art-r1377.js entry 가 사몽 보스만 먼저 봄; 같은 이름 일반 몹 '@samong:' 과 따로).\n"
              "// fx·cast·finisher: samong-boss-own-r1464.js 가 고유 스킬 시트·시전 자세·동력관 마무리로 쓴다.\n"
              "(function(){'use strict';const D=" + json.dumps(out, ensure_ascii=False, separators=(',', ':')) +
              ";const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(T&&T.enemies){for(const k in D.bodies)T.enemies[k]=D.bodies[k];"
              "/* 시전 자세: 보스 전용 표(없으면 같은 이름 사몽 표를 얕게 베낀 보스 표)에 cast_side — 같은 이름 일반 몹 표는 건드리지 않음 */"
              "for(const n in D.cast){const kb='@samongboss:'+n,base=T.enemies[kb]||T.enemies['@samong:'+n];if(!base)continue;const E=T.enemies[kb]===base?base:{...base,sheets:{...base.sheets}};E.sheets.cast_side=D.cast[n];T.enemies[kb]=E;}}"
              "window.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__=Object.freeze({rev:'R1464-dots-1',fx:Object.freeze(D.fx),cast:Object.freeze(D.cast),finisher:D.finisher||null,names:Object.keys(D.bodies).map(k=>k.slice(13))});})();\n")
        for d in ('client-source', 'runtime-text'):
            open(os.path.join(ROOT, 'r96', d, 'samong-boss-dots-r1464-data.js'), 'w', encoding='utf-8').write(js)
        print('적용', list(out['bodies']), list(out['fx']))

if __name__ == '__main__':
    main()
