#!/usr/bin/env python3
"""R1522 A1 재판관 — Dots SW-2D-R1522 A1 몸 시트 9장을 검사해 webp 로 바꾸고 r96/client-source/samong-judge-r1522-data.js 를 만든다.
사용: python3 scripts/r1522-judge-apply.py <Dots 결과 PNG 폴더>
검사: DONE.txt 의 SHA-256·크기, 512 칸, 바깥 3px 투명, 발 줄 484~492. 원본 PNG 는 저장소에 넣지 않는다(드라이브 '결과'/SW-2D-R1522/A1)."""
import hashlib, json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHA = {  # Dots SW-2D-R1522_A1_DONE.txt
 'hit_side3': '7b90eb97cda9083db6c7928ffbca1ca558be6173d578f0e452c2f1e99dc86021',
 'idle_side4': '95f9847370416f6de674b26f15bb656a50c95817810a6f50001a7b5274ab1486',
 'death_side6': '632b3c29281daae0bcd9196e314e6b34efec95c92757f8165e5e446e8c7ef63a',
 'walk_down4': '743f513d092dc07d54fe5b37d9cdd39cc52c9f5c6a4f0499d22a314db805ca28',
 'walk_up4': '66d5bc744e4735c54f381e7d2d970d5e99a5758192c9526693b569032d8e2b8e',
 'walk_side6': 'a48e68c1889f868a1cea1ee81d6a17dca68c6b4e9113c6bb6b9bae9101c424a5',
 'atk_down6': '2e7ded83b05e544f7b20772bdb8dcb67ec566152c3d61864c4894b4186d97fca',
 'atk_up6': 'f43e7f3cfac039a90eb600087302bf9be52c0353c7223e93dd720c7c3acd073b',
 'atk_side6': 'f1b14cff0658add79ab92b6f05db3d27849c058b28aa564655b1dae0fb98e71d'}
REL = 'assets/r1522/a1-judge'
CAST_VIS = 346  # R1464 S12 시전 시트 첫 칸(서 있는 자세, 거울 살 포함) 키 — 새 몸 키(vis)와 같은 배율이 되게
def main(src):
    sheets, vis = {}, []
    for key, sha in SHA.items():
        p = os.path.join(src, f'SW-2D-R1522_A1_{key}.png')
        h = hashlib.sha256(open(p, 'rb').read()).hexdigest()
        assert h == sha, (key, h)
        im = Image.open(p).convert('RGBA'); n = int(key[-1]); c = 512
        assert im.size == (n * c, c), (key, im.size)
        feet = []
        for k in range(n):
            cell = im.crop((k * c, 0, k * c + c, c)); a = cell.getchannel('A')
            assert max(a.crop((0, 0, c, 3)).getextrema()[1], a.crop((0, c - 3, c, c)).getextrema()[1], a.crop((0, 0, 3, c)).getextrema()[1], a.crop((c - 3, 0, c, c)).getextrema()[1]) == 0, (key, k, 'edge')
            b = a.point(lambda v: 255 if v > 24 else 0).getbbox(); feet.append(b[3])
            if key in ('idle_side4', 'walk_side6'): vis.append(b[3] - b[1])
        assert all(484 <= f <= 492 for f in feet), (key, feet)
        name = key[:-1]; rel = f'{REL}/{key}.webp'
        dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
        im.save(dst, 'WEBP', quality=90, method=6)
        sheets[name] = {'path': rel, 'n': n, 'feet': feet}
    vis.sort(); v = vis[len(vis) // 2]
    body = {'name': '재판관', 'r1522': 'A1', 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': 512, 'foot': 488, 'cx': 256, 'sheets': sheets, 'vis': v}
    js = ("// R1522 A1 재판관(RC-3 R-05 흑백의 청색재판) 전용 몸 — Dots SW-2D-R1522 A1(12-29, 7분야 8.59 ≥ 2D 문턱 8.5). scripts/r1522-judge-apply.py 가 만든다.\n"
          "// R1377 방향 그림 표에 '@samongboss:재판관'(사몽 보스 전용, 같은 이름 일반 몹과 따로). 고유 스킬 시전 자세는 R1464 S12 cast 시트를 그대로 cast_side 로 잇고\n"
          "// 키(vis)만 새 몸 배율에 맞춘다(R1464 표의 430.2 는 옛 R380 몸 기준이라 그대로 두면 시전 때 몸이 작아짐). 원본 R380 reverse-m089 는 시트를 읽기 전 대기 그림으로 남는다.\n"
          "(function(){'use strict';const B=" + json.dumps(body, ensure_ascii=False, separators=(',', ':')) + f",CV={CAST_VIS};"
          "const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;"
          "const E={...B,sheets:{...B.sheets}};const C=window.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__?.cast?.['재판관'];if(C&&C.path)E.sheets.cast_side={...C,vis:CV};"
          "T.enemies['@samongboss:재판관']=E;window.__STORYWORLD_SAMONG_JUDGE_R1522__=Object.freeze({rev:'R1522-judge-1',vis:B.vis,castVis:CV});})();\n")
    open(os.path.join(ROOT, 'r96', 'client-source', 'samong-judge-r1522-data.js'), 'w').write(js)
    print('vis', v, {k: s['feet'] for k, s in sheets.items()})
if __name__ == '__main__':
    main(sys.argv[1])
