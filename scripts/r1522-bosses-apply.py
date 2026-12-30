#!/usr/bin/env python3
"""R1522 A2 백색 사수·A3 백색 손님 — Dots SW-2D-R1522 몸 시트 9장씩을 검사해 webp 로 바꾸고 r96/client-source/samong-bosses-r1522-data.js 를 만든다.
사용: python3 scripts/r1522-bosses-apply.py <A2 PNG 폴더> <A3 PNG 폴더>
검사: Dots DONE/SHA256 목록의 SHA-256, 512 칸, 바깥 3px 투명, 발 줄 484~492. A3 대기·피격은 바탕 흰 테(투명 경계에 붙은 순백 띠·다리 사이 순백 구멍)를 지운다.
원본 PNG 는 저장소에 넣지 않는다(드라이브 '결과'/SW-2D-R1522/A2·A3)."""
import hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOSSES = [
 ('백색 사수', 'A2', 'a2-white-shooter', 401, (), {  # cast_vis = R1464 S15 시전 시트 서 있는 칸 키
  'hit_side3': 'c3ef718fbe556958f62c931f785612e54fac66154c0a93c7de05c6916976a0db', 'walk_down4': '269afa2881a1a1c93ef8aad8bb7caa6091f86bfece7035d5347006f19d943bae',
  'walk_up4': '843442fc62c09548eff6d598364b17e90aa6e37f57e787adc5c32664b4bbe9e4', 'atk_down6': '3d217604c715079ccb1bd2f5f338c0cd0fced7ca08717f0373965f7579fb0039',
  'atk_up6': '77054174df4a4557775ac99b39d143370c66bf3806f6ba3b6bd6eea0c2db17a9', 'atk_side6': 'a6cf936ac9433c01c90894e115daf70be054f0251c8491d115060db98e6c7fae',
  'idle_side4': '38a96b0a182802d07052b39f4b043ccf11aa9a963a40a113ef56d2c24a4ff6f3', 'walk_side6': 'c8312c4f18921a3fbadab46f323bf07927397fc4f6e4af65e83edbf57046f9a1',
  'death_side6': '745a6c2ebade61aaab5c7faa30966e0800c7b831d1bd491b1e1daaf2cad3337b'}),
 ('백색 손님', 'A3', 'a3-white-guest', 400, ('idle_side4', 'hit_side3'), {
  'atk_down6': 'ba9fccc4b2755ffea27e99b2822d6d5ce9163d272d3d9067456c749a0d62ed9e', 'atk_side6': '4251d788968cf65491573009fb673f9bf8cf4ec767182f401c3256183ca6339e',
  'atk_up6': '96166d08281826d4e61b7c293f9264c1d196cf782aa6d6d204c17190cd03edcc', 'death_side6': '2e530f1bd92447e2d20da8a0396044bbac381e34cb6eacb5783ae9b6000da828',
  'hit_side3': 'eb7a712de63c6337579648c6250c6fc3272bdbe544b362a383775be18ea6fb16', 'idle_side4': 'e37e1dc8e2bf4c0942a90c9a6d0e9fa1221aea997cde273d8818ff79a41650a8',
  'walk_down4': 'c2efdc09a6e6c282c8df89b23ff8db679df5495734cef7700a5bf9d3d08b1986', 'walk_side6': 'babc8346dbf45501983cf59ba21cefd22227dec96256fc4b27ae4b9f709cea11',
  'walk_up4': '1ec10f807033889f76239d2925de18678c84beb5418eea2d2978311c74785ab7'})]
def dil(m): return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
def soften(A, kill):
    na = A[..., 3].astype(np.uint8); inner = np.array(Image.fromarray(na).filter(ImageFilter.MinFilter(3)))
    e = (na > 0) & (inner == 0) & dil(kill); A[e, 3] = (A[e, 3] * 0.6).astype(int)
def defringe(im):
    A = np.array(im).astype(int); a = A[..., 3]; rgb = A[..., :3]
    cand = (rgb.min(-1) > 188) & ((rgb.max(-1) - rgb.min(-1)) < 14) & (a > 0)  # 바탕 띠: 밝고 채도 거의 0(옷은 크림색, 채도 16~32)
    gone = a < 10; kill = np.zeros_like(gone)
    for _ in range(40):
        k = cand & dil(gone | kill) & ~kill
        if not k.any(): break
        kill |= k
    m = (rgb.min(-1) > 215) & ((rgb.max(-1) - rgb.min(-1)) < 10) & (a > 0)  # 다리·팔 사이에 갇힌 순백 구멍(5px 넘게 두꺼운 것만, 옷 하이라이트 점은 남김)
    core = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))) > 0
    for _ in range(6): core |= cand & dil(core)
    kill |= core; A[kill, 3] = 0; soften(A, kill)
    return Image.fromarray(A.astype(np.uint8), 'RGBA')
def one(src, name, tag, slug, cast_vis, clean, shas):
    sheets, vis = {}, []
    for key, sha in shas.items():
        p = os.path.join(src, f'SW-2D-R1522_{tag}_{key}.png')
        h = hashlib.sha256(open(p, 'rb').read()).hexdigest(); assert h == sha, (tag, key, h)
        im = Image.open(p).convert('RGBA'); n = int(key[-1]); c = 512; assert im.size == (n * c, c), (key, im.size)
        if key in clean: im = defringe(im)
        feet = []
        for k in range(n):
            a = im.crop((k * c, 0, k * c + c, c)).getchannel('A')
            assert max(a.crop(b).getextrema()[1] for b in ((0, 0, c, 3), (0, c - 3, c, c), (0, 0, 3, c), (c - 3, 0, c, c))) == 0, (tag, key, k, 'edge')
            b = a.point(lambda v: 255 if v > 24 else 0).getbbox(); feet.append(b[3])
            if key in ('idle_side4', 'walk_side6'): vis.append(b[3] - b[1])
        assert all(484 <= f <= 492 for f in feet), (key, feet)
        rel = f'assets/r1522/{slug}/{key}.webp'; dst = os.path.join(ROOT, 'r96', 'runtime-text', rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
        sheets[key[:-1]] = {'path': rel, 'n': n, 'feet': feet}
    vis.sort()
    return {'name': name, 'r1522': tag, 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': 512, 'foot': 488, 'cx': 256, 'sheets': sheets, 'vis': vis[len(vis) // 2]}, cast_vis
def main(srcs):
    B, CV = {}, {}
    for src, (name, tag, slug, cv, clean, shas) in zip(srcs, BOSSES):
        B[name], CV[name] = one(src, name, tag, slug, cv, clean, shas)
    js = ("// R1522 A2 백색 사수(RE-3 R-10)·A3 백색 손님(RB-6 R-04) 전용 몸 — Dots SW-2D-R1522(12-29, 7분야 A2 8.56·A3 8.61 ≥ 2D 문턱 8.5). scripts/r1522-bosses-apply.py 가 만든다.\n"
          "// R1377 방향 그림 표에 '@samongboss:<이름>'. 고유 스킬 시전 자세는 R1464 S15·S11 cast 시트를 cast_side 로 잇고 키(vis)만 새 몸 배율에 맞춘다(R1464 표 값은 옛 R380 몸 기준).\n"
          "// 원본 R380 reverse-m093·m086 은 시트를 읽기 전 대기 그림으로 남는다. A3 대기·피격 시트는 바탕 흰 테를 지운 판.\n"
          "(function(){'use strict';const B=" + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ",CV=" + json.dumps(CV, ensure_ascii=False, separators=(',', ':')) + ";"
          "const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;const X=window.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__;"
          "for(const n in B){const E={...B[n],sheets:{...B[n].sheets}};const C=X&&X.cast&&X.cast[n];if(C&&C.path)E.sheets.cast_side={...C,vis:CV[n]};T.enemies['@samongboss:'+n]=E;}"
          "window.__STORYWORLD_SAMONG_BOSSES_R1522__=Object.freeze({rev:'R1522-bosses-1',names:Object.keys(B)});})();\n")
    open(os.path.join(ROOT, 'r96', 'client-source', 'samong-bosses-r1522-data.js'), 'w').write(js)
    print({n: (b['vis'], {k: s['feet'] for k, s in b['sheets'].items()}) for n, b in B.items()})
if __name__ == '__main__':
    main(sys.argv[1:3])
