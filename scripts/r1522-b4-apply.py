#!/usr/bin/env python3
"""R1522 B4 재주문 도장체(사몽역행 RC 몹) — Dots SW-2D-R1522 몸 시트 9장을 검사해 webp 로 바꾸고 r96/client-source/samong-r1522-b4-data.js 를 만든다.
사용: python3 scripts/r1522-b4-apply.py <B4 PNG 폴더>   (파일 이름 SW-2D-R1522_B4_<동작>.png)
검사: DONE 목록 SHA-256, 512 칸, 바깥 3px 투명. 공격 셋째 칸은 일부러 뛰어오른 그림(몸 아래 끝 y432)이라 발 줄 표에는 바닥 줄 488 을 넣는다
(R1377 은 칸마다 feet 를 땅에 맞추므로 실제 끝을 넣으면 뛰어오름이 사라진다). 원본 PNG 는 저장소에 넣지 않는다.
B3 금박 유리관 수확기·B5 허위 승전 훈장막은 지금 게임에서 R2291 색 변형이 서는 자리라 넣지 않는다(드라이브에 보관)."""
import hashlib, json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHA = {'atk_down6': 'abeb176ad3b39ce76a9578d41c2b19f0e30453057f43d853429320493b248b1a', 'atk_side6': 'b0710c1e0352d89ce48eff5389cc96e8e0527b8d094f25e9dbb1b0b31492a987',
       'atk_up6': '851e6ad830c5c86cce8fbb348e0ab045794f8d374ce183e080232600bc7398cc', 'death_side6': '5c36c4ad01d78c5fafadbbb43f6c64068e6194598ea20d7f8d728fc76b016fa6',
       'hit_side3': 'cca96a74329a5cec1c150826e104689547430204a9028e39303645d547c91edf', 'idle_side4': '8091dc742269e738aab3c2827e4c4366e7bb643a774c20453b605e520058be44',
       'walk_down4': '0428cf9e28a41cea794de6ad3e988ebc0449a971e674495f03757f9fa93b52d2', 'walk_side6': '9e3c4a75b3d1526ce9dc69365299bf65f91cac111b04f4845481a9c8a7e5f6b4',
       'walk_up4': '85ae03e7fac7affcabf8992d154766e06a121ec9b450cf83cd72a0a9a3eccb3c'}
def main(src):
    sheets, vis = {}, []
    for key, sha in SHA.items():
        p = os.path.join(src, f'SW-2D-R1522_B4_{key}.png'); assert hashlib.sha256(open(p, 'rb').read()).hexdigest() == sha, key
        im = Image.open(p).convert('RGBA'); n = int(key[-1]); c = 512; assert im.size == (n * c, c), (key, im.size)
        feet = []
        for k in range(n):
            a = im.crop((k * c, 0, k * c + c, c)).getchannel('A')
            assert max(a.crop(b).getextrema()[1] for b in ((0, 0, c, 3), (0, c - 3, c, c), (0, 0, 3, c), (c - 3, 0, c, c))) == 0, (key, k, 'edge')
            b = a.point(lambda v: 255 if v > 24 else 0).getbbox()
            if key.startswith('atk') and k == 2: assert 420 <= b[3] < 480, (key, b); feet.append(488)  # 뛰어오른 칸
            else: assert 484 <= b[3] <= 492, (key, k, b); feet.append(b[3])
            if key in ('idle_side4', 'walk_side6'): vis.append(b[3] - b[1])
        rel = f'assets/r1522/b4-stamp/{key}.webp'; dst = os.path.join(ROOT, 'r96', 'runtime-text', rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
        sheets[key[:-1]] = {'path': rel, 'n': n, 'feet': feet}
    vis.sort()
    E = {'name': '재주문 도장체', 'r1522': 'B4', 'full': 1, 'anyRef': 1, 'own': 1, 'idle': [], 'block': [], 'cell': 512, 'foot': 488, 'cx': 256, 'sheets': sheets, 'vis': vis[len(vis) // 2]}
    js = ("// R1522 B4 재주문 도장체(RC 사몽역행 몹, R3450 이 제 이름으로 세움) 전용 몸 — Dots SW-2D-R1522(12-30, 7분야 8.60 ≥ 2D 문턱 8.5). scripts/r1522-b4-apply.py 가 만든다.\n"
          "// R1377 '@samong:재주문 도장체'. 공격은 뛰어올라 내리찍는 도장(셋째 칸 공중 → 발 줄 표 488). 원본 R380 reverse-rc-stamp-v1 은 시트를 읽기 전 그림으로 남는다.\n"
          "(function(){'use strict';const M=" + json.dumps(E, ensure_ascii=False, separators=(',', ':')) + ";"
          "const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;T.enemies['@samong:재주문 도장체']={...M,sheets:{...M.sheets}};"
          "window.__STORYWORLD_SAMONG_R1522_B4__=Object.freeze({rev:'R1522-b4-1',names:['재주문 도장체']});})();\n")
    open(os.path.join(ROOT, 'r96', 'client-source', 'samong-r1522-b4-data.js'), 'w').write(js)
    print(E['vis'], {k: v['feet'] for k, v in sheets.items()})
if __name__ == '__main__':
    main(sys.argv[1])
