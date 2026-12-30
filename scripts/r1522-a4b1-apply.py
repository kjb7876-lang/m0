#!/usr/bin/env python3
"""R1522 A4 스토리텔러(보스)·B1 녹슨 개찰구 수집체(사몽역행 RA 몹) — Dots SW-2D-R1522 몸 시트 9장씩을 검사해 webp 로 바꾸고
r96/client-source/samong-r1522-a4b1-data.js 를 만든다. 검사·흰 테 지우기는 scripts/r1522-bosses-apply.py 와 같다(A4 뒤 공격 시트에 바탕 흰 테).
사용: python3 scripts/r1522-a4b1-apply.py <A4 PNG 폴더> <B1 PNG 폴더>   (파일 이름 SW-2D-R1522_<A4|B1>_<동작>.png)
원본 PNG 는 저장소에 넣지 않는다(드라이브 '결과'/SW-2D-R1522/A4·B1). B2 세 번째 잔의 강요체는 심사 미달(8.31)이라 넣지 않는다."""
import importlib.util, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('r1522b', os.path.join(ROOT, 'scripts', 'r1522-bosses-apply.py')); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
A4 = ('스토리텔러', 'A4', 'a4-storyteller', 397, ('atk_up6',), {  # 397 = R1464 S16 시전 시트 서 있는 칸 키
 'atk_down6': '79e66dee1c46c370b8cce0444b3a8790d0a2514454fc4981142e932d38a53ebb', 'atk_side6': 'e2910ebf6eea32cad3aa955867aae81197a937021c90e27f64c7798ea19ebde1',
 'atk_up6': '490ea80424db0ea00c3c3069a2b45c15fef8859487eeafc7ef2b415e4cc6a11b', 'death_side6': '5c1c7f4019780ce008bdccfb986b39f7297215dcf9d83c514e6ca481f5ab7da7',
 'hit_side3': '1d3c6d4f4a3f4e86e3377c09ade8647ff3136dea2a320cba6bdb4821aa238463', 'idle_side4': '1ba1a47390bd056ce03e9782cc51c644674760c0628dc00f57319739694b68c4',
 'walk_down4': 'ab0a59f516b484f74112e7954be2d0f3280849fd3337a4a2d7f3f6c351845c3c', 'walk_side6': '765a952858affa9f7521ae70d514a09116eb63980a873b21e783b504a3aff087',
 'walk_up4': '1a0e9963c5e6a16806fefc113d78b222827668292954f3034b4e1d6a2967d782'})
B1 = ('녹슨 개찰구 수집체', 'B1', 'b1-turnstile', 0, (), {
 'atk_down6': '6f44c4d05939cc2b7df0b5d16a579da5734d940b02a9731d4443505df9f1b09d', 'atk_side6': 'e0fb48b66ce0f11dbc2c1c742b9d975582134c4c4fcdae93576c18af9244237e',
 'atk_up6': '8e88c23e2335ef65d6e59245e810010c3637975180787b5ed498a4c8804598df', 'death_side6': '55327ac7f36d26ac7f3fb59c0fefd43cc14cbf405f69beae6effd62487854d4a',
 'hit_side3': '10e459423674b07c8b6c50f432e7c3a0f134806c7a238c34eec928e75f922052', 'idle_side4': 'f86126125510ddbfa3ba2dfd253d3d21272e4fab1147fc8d89fa8623e8b5f408',
 'walk_down4': '1090ae97ca52f1b1a8565278a4d8843b7e73a40fb9d43ef7637c56eb240869c5', 'walk_side6': '50081dafea323cf960e35d58669b42c5e843b15c49c2c877d53896065e5d8678',
 'walk_up4': '25c6bad175de0a63360f7dad3d89a08be1b7ecbabea3f8226ff1417068ed823a'})
def main(a4, b1):
    S, cv = M.one(a4, *A4); m, _ = M.one(b1, *B1); m['own'] = 1
    for key in A4[4]:  # 흰 테를 지운 시트는 q95 로 다시 굽는다(q90 은 경계 밝은 결이 번져 흰 테처럼 보임: 경계 순백 1.15% → 0.85%)
        im = M.defringe(M.Image.open(os.path.join(a4, f'SW-2D-R1522_A4_{key}.png')).convert('RGBA'))
        im.save(os.path.join(ROOT, 'r96', 'runtime-text', 'assets', 'r1522', A4[2], key + '.webp'), 'WEBP', quality=95, method=6)
    js = ("// R1522 A4 스토리텔러(RF-1·RG-3 대면방 보스)·B1 녹슨 개찰구 수집체(RA R-00 몹) 전용 몸 — Dots SW-2D-R1522(12-30, 7분야 A4 8.67·B1 8.53 ≥ 2D 문턱 8.5). scripts/r1522-a4b1-apply.py 가 만든다.\n"
          "// 스토리텔러는 R1377 표 '@samongboss:스토리텔러' + R1464 S16 시전 시트를 cast_side 로 잇고 키(vis)만 새 몸 배율에. 뒤 공격 시트는 바탕 흰 테를 지운 판.\n"
          "// 개찰구는 '@samong:녹슨 개찰구 수집체'(R3450 이 사몽역행에서 제 이름으로 세우는 몹). 원본 R380 samong-rf-storyteller-v1·reverse-ra-new-v1 은 시트를 읽기 전 그림으로 남는다.\n"
          "(function(){'use strict';const S=" + json.dumps(S, ensure_ascii=False, separators=(',', ':')) + ",M=" + json.dumps(m, ensure_ascii=False, separators=(',', ':')) + ";"
          "const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;const X=window.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__;"
          "const E={...S,sheets:{...S.sheets}};const C=X&&X.cast&&X.cast['스토리텔러'];if(C&&C.path)E.sheets.cast_side={...C,vis:" + str(cv) + "};"
          "T.enemies['@samongboss:스토리텔러']=E;T.enemies['@samong:녹슨 개찰구 수집체']={...M,sheets:{...M.sheets}};"
          "window.__STORYWORLD_SAMONG_R1522_A4B1__=Object.freeze({rev:'R1522-a4b1-1',names:['스토리텔러','녹슨 개찰구 수집체']});})();\n")
    open(os.path.join(ROOT, 'r96', 'client-source', 'samong-r1522-a4b1-data.js'), 'w').write(js)
    print('A4', S['vis'], {k: v['feet'] for k, v in S['sheets'].items()}); print('B1', m['vis'], {k: v['feet'] for k, v in m['sheets'].items()})
if __name__ == '__main__':
    main(*sys.argv[1:3])
