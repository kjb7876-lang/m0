#!/usr/bin/env python3
"""R1452 첫 묶음 — Dots SW-2D-R1452 전용 2D 그림(이름과 다른 그림·8.7 미달 몹)을 검사해 webp 로 바꾸고 mob-2d-r1452-data.js 를 만든다(PIL 만).
사용자 2026-12-09 "각 이름과 서사에 맞게 피안도·이토준지·초현실주의 다크판타지풍으로 닷츠나 지피티와 협력해서 2d 모든 모션 완성 개선 적용" + "8.7 미달로 미적용인 부분도 같이".
사용: python3 scripts/r1452-apply.py <원본 폴더(번호/시트이름.png)> [--apply]

- 표 키: 여러 지역·여러 엔진 id 로 나오는 이름 몹은 '@name:<이름 줄기>'(mob-dir-art-r1377.js named1452 — 제 지역 표가 맞으면 그쪽이 먼저),
  사몽 몹은 '@samong:<이름>'. 옛 R1448 손질판(HOLD: 207 검은기둥 주문사·07 사냥개)과는 다른 자산(assets/r1452/)이라 r1448 HOLD 검사는 그대로 둔다.
- 06 검은기둥 주문사: 새 원화 + 9시트(207 미달 재설계). 07 유리 망령·08 태엽 수집자: 새 원화 + 9시트.
- 20 폭격기억 사이보그 사냥개: 옆 시트는 SAMONG9 07 원본(20src, 몸 아래 떨어진 귀 조각 → R1394 tidy), 위·아래 걷기·공격 4장은 R1452 r2.
- 떨어진 조각: 07 walk_up 4칸·20 atk_down 5칸(검사 tools 조각 찾기) → 그 칸만 가장 큰 덩어리.
- 영문 폴더에 R1369 몸 겹침 낱말(guard·halo·aura·shield·veil·cloak)·R1377 FX 낱말(ring·shadow) 금지.
"""
import os, sys, json, hashlib, importlib.util
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'scripts', file)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
A94 = _mod('r1394apply', 'r1394-samong-apply.py'); A95 = _mod('r1395apply', 'r1395-redesign-apply.py')
CELL, FOOT, CX = 512, 488, 256
NEED = {'walk_side': 6, 'atk_side': 6, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6, 'idle_side': 4, 'hit_side': 3}
#  번호: (영문 폴더, 표 키, 이름, {시트: 원본 하위 폴더})
MOBS = {
    '06': ('black-pillar-spellcaster', '@name:검은기둥 주문사', '검은기둥 주문사', {}),
    '07': ('glass-wraith', '@name:유리 망령', '유리 망령', {}),
    '08': ('clockwork-scavenger', '@name:태엽 수집자', '태엽 수집자', {}),
    '20': ('bomb-memory-cyber-hound', '@samong:폭격기억 사이보그 사냥개', '폭격기억 사이보그 사냥개',
           {'walk_side': '20src', 'atk_side': '20src', 'idle_side': '20src', 'hit_side': '20src'}),
    # 둘째 묶음(12-09 08:13Z)
    '01': ('rootbound-retainer-memory', '@name:뿌리에 묶인 근위의 기억', '뿌리에 묶인 근위의 기억', {}),  # dist00 (엔진 a11-c1)
    '02': ('mudback-spider', '@name:진흙등 거미', '진흙등 거미', {}),  # dist01 (엔진 dist01-sp1)
    '15': ('mechanized-prison-knight', '@name:기계화 감옥 공명기사', '기계화 감옥 공명기사', {}),  # kair07 (엔진 kair-guardian-19~22); u202 '감옥 공명기사'는 R1395 제 그림
    # 셋째 묶음(12-09 13:43Z) — 셋 다 부유형
    '09': ('portal-indigo-remnant', '@name:이동문 청람잔영', '이동문 청람잔영', {}),  # hando01 h101-s1·t1·s2, cult03 c103-e1 (R410 m040 임시); u203 은 R1395 096 제 그림이 먼저
    '10': ('insomnia-fog-remnant', '@name:불면귀의 안개 잔영', '불면귀의 안개 잔영', {}),  # last303 l302-e1 (R410 m047 임시)
    '11': ('saebit-hotel-fire-echo', '@name:새빛호텔 화재 기록의 잔향', '새빛호텔 화재 기록의 잔향', {}),  # murder02 murder04-e2 (R290 m051 임시; 같은 id 의 murder03 추락 잔향은 12)
    # 넷째 묶음(Dots 5~7차, 12-09 14:25Z·16:02Z·18:09Z) — 문턱 7.77(사용자 12-10 04:54Z)
    '12': ('repeated-fall-causality-echo', '@name:반복된 추락의 인과 잔향', '반복된 추락의 인과 잔향', {}),  # murder03 murder04-e2 (R290 m055 임시; 같은 id 의 murder02 화재 잔향은 11)
    '13': ('disinfection-lamp-fallen-angel', '@name:소독등 타락천사', '소독등 타락천사', {}),  # ep1a08 a08-c1 (R410 m016 임시; 같은 id 격리실 감염 의료인은 R1395 208)
    '14': ('white-mask-of-pride', '@name:오만의 흰 가면', '오만의 흰 가면', {}),  # ep1a09 a09-o1 (엔진 옛 M012)
    '16': ('mechanized-obedience-seal-orb', '@name:기계화 복종 봉인구', '기계화 복종 봉인구', {}),  # cult01 c101-e1~e3 (R380 기억 구슬); u202 '복종 봉인구'는 R1395 091
    '17': ('mechanized-stage8-mercy-corrector', '@name:기계화 제8단계 자비 교정관', '기계화 제8단계 자비 교정관', {}),  # cult02 c102-e1~e3 (R104 u202-mid 빌림); u202 은 R1395 024
    '18': ('portal-void-remnant', '@name:이동문 공허잔영', '이동문 공허잔영', {}),  # hando02 h102-*·cult03 c103-e2 (R374 u203-e2-mech 빌림); u203 은 R1395 097 이 먼저
    '19': ('final-gate-resonance-knight', '@name:최종문 공명기사', '최종문 공명기사', {}),  # hando03 h103-*·cult03 c103-e1·e3 (R374 u203-e3-mech 빌림); u203 은 R1395 098 이 먼저
    # 다섯째 묶음(Dots 결과 03·04·05 새 그림, 12-10 사용자 문턱 7.77)
    '03': ('memory-carrier-spider', '@name:기억 운반거미', '기억 운반거미', {}),  # dist01 dist01-sp1 (R290 m005 임시; 같은 id 진흙등 거미는 02, ep1a09b dist03-sp1 은 R1395 056 제 그림)
    '04': ('violet-blade-pursuer-angel', '@name:보라검 추격천사', '보라검 추격천사', {}),  # dist03·ep1a09b dist03-c1 (R290 m004 임시; 중간보스 보라검천사 mb-dist01 은 R1395 001)
    '05': ('nameless-comrade', '@name:이름 잃은 전우', '이름 잃은 전우', {}),  # dist04 dist04-s1 (R410 m007 임시)
    # 다섯째 묶음 사몽 3종(Dots 21·22·23 = SAMONG9 2부 후보 연결, 원본 폴더 S2-faceless-student·paper-figure·first-trumpet; 사몽 2D 스레드는 적용 안 함 12-10)
    '21': ('faceless-student', '@samong:얼굴 없는 학생', '얼굴 없는 학생', {}),  # 사몽 S-02 (기증 a08-s1·u204-e2 옛 그림)
    '22': ('paper-figure', '@samong:종이 형상', '종이 형상', {}),  # 사몽역행 RF (기증 b03-g2·murder04-e2, r1029 float 그림)
    '23': ('first-trumpet', '@samong:첫 번째 나팔', '첫 번째 나팔', {}),  # 사몽역행 RD 보스(기증 c102-boss) — 보스 문턱 8.7
}
def biggest(cells):
    def f(im):
        im = im.copy()
        for i in cells:
            c = im.crop((i * CELL, 0, i * CELL + CELL, CELL)); c = A94.tidy(c, keep=1.0, seat=False); im.paste(c, (i * CELL, 0))
        return im
    return f
FIX = {('07', 'walk_up'): biggest([3]), ('20', 'atk_down'): biggest([4])}
FIX.update({('20', k): A94.tidy for k in ('walk_side', 'atk_side', 'idle_side', 'hit_side')})  # SAMONG9 07 옆 시트: 몸 아래 귀 조각·뜬 발
FIX[('20', 'hit_side')] = lambda im: A95.shrink([0, 1], .74)(A94.tidy(im))  # SAMONG9 07 옆 피격 1·2칸이 옆 걷기·대기보다 약 35% 크게 그려짐(몸 키 234·246 대 175, 3칸은 같음) → 그림 자체를 발 줄 기준으로 맞춤
AIR = {('07', 'walk_up'): {3}}  # 유리 망령(떠 있는 망령) 위 걷기 4칸: 발 줄의 떨어진 유리 조각을 지우면 자락 끝이 436 — 그 칸만 떠오르는 출렁임으로 두고 발 줄은 488
VIS = {'20': 260, '21': 260}  # 21 얼굴 없는 학생 대기 몸 키 230 — R1395 vis 하한 250 위로
# QA 7분야(12-09 08:12Z): 07 8.76·08 8.82 통과 / 06 8.60(갈색 몸이 바닥에 묻힘·주문 빛 없음)·20 8.66(옆 시트 은회색 그대로) 미달 → 옛 그림 유지, Dots r2
# 둘째 묶음 QA(08:31Z): 01 8.72 통과 / 02 8.60(등 등불 없음·바닥과 대비 약함)·15 8.64(무기·공명 표시 없음) 미달 → 옛 그림 유지, Dots r2
# 셋째 묶음 QA(14:06Z): 09 8.74·10 8.72 통과 / 11 8.62(화재 흔적 없음·바닥과 명도 비슷) 미달 → 옛 그림 유지, Dots r2
QA_OFF = set()  # R1464(12-10 08:57Z 사용자: 첫 번째 나팔은 기존 전용 원화 + R1452-23 r2 그대로) → 23 은 '23r2'(r1 옆·피격·죽음 + r2 위·아래 4장)로 다시 넣고 보스 8.7 재심사. 이전: 다섯째 묶음 QA(12-10 06:57Z): 23 첫 번째 나팔(보스 8.7) 8.36 미달(위·아래 시트 떨어진 조각, 위 공격에 나팔 안 보임, 갈색 몸이 사몽 바닥에 묻힘) → 옛 그림 유지, Dots 다음 판.  # 17 은 Dots 걷기 3방향 r2(12-10 06:00Z, 17r2 = r1 시트 + 걷기 r2)로 재심사. 넷째 묶음 QA(12-10 05:25Z): 12 8.31·13 8.18·14 8.42·16 8.33·18 8.02·19 8.05 통과(문턱 7.77) / 17 7.62 미달(걷기 칸이 망치 팔 없는 다른 몸) → 옛 그림 유지, Dots r2. 이전: 12-09 14:22Z 사용자 "일반몹은 8.5이상이면 적용해" → 06 8.60·20 8.66·02 8.60·15 8.64·11 8.62 모두 적용(Dots r2 오면 더 나은 판으로 교체)

# 다섯째 묶음 r2(Dots 결과 폴더 02·06·15·20 r2, 12-09 10:0xZ 납품): QA 가 main 의 r1 보다 낫다고 고른 번호만 넣는다 → 모든 시트를 '<번호>r2' 폴더에서
R2 = {'02', '06', '15', '17', '20', '23'}
for _n in R2:
    MOBS[_n] = MOBS[_n][:3] + ({},)
    for _k in [k for k in FIX if k[0] == _n and _n == '20' and k[1] != 'atk_down']: del FIX[_k]  # 20 옆 tidy·피격 축소는 SAMONG9 원본 옆 시트용
FIX[('20', 'hit_side')] = A95.shrink([0, 1], .79)  # 20 r2 옆 피격 1·2칸도 대기(몸 키 206)보다 크게(257·266) 그려짐 → 발 줄 기준으로 맞춤(R1435 sheet scale)
FIX[('21', 'hit_side')] = A95.shrink([0, 1, 2], .94)  # 21 사몽 원본 옆 피격이 옆 걷기·대기보다 약 5% 크게(R1435 sheet scale)
FIX[('22', 'hit_side')] = A95.shrink([0, 1, 2], 1.05)  # 22 사몽 원본 옆 피격이 약 5% 작게 → 발 줄 기준 확대
FIX.update({('23', k): biggest(list(range(n))) for k, n in (('idle_side', 4), ('walk_side', 6), ('atk_side', 6), ('hit_side', 3))})  # R1464 23 옆 시트: 칸 아래 이웃 줄 두건 끝·떨어진 자락 조각(QA 8.36 지적) → 가장 큰 덩어리만
FIX[('23', 'hit_side')] = lambda im: A95.shrink([0, 1, 2], .944)(biggest([0, 1, 2])(im))  # 조각 지운 뒤 옆 피격이 대기보다 약 6% 크게 그려짐(R1435 남은 어긋남 0.944) → 발 줄 기준 축소

def main():
    src = sys.argv[1]; apply = '--apply' in sys.argv; out, report = {}, {}
    only = set(filter(None, os.environ.get('R1452_ONLY', '').split(',')))  # 몇 번호만 다시 만들고 나머지 표는 지금 데이터 파일 그대로(시간 절약)
    if only and apply:
        _s = open(os.path.join(ROOT, 'r96', 'client-source', 'mob-2d-r1452-data.js'), encoding='utf-8').read()
        out.update(json.loads(_s[_s.index('const A=') + 8:_s.index(';for(const k in A)')]))
    for num, (slug, key, name, sub) in MOBS.items():
        if num in QA_OFF: out.pop(key, None); continue
        if only and num not in only: continue
        R = report[num] = {'name': name, 'key': key, 'errors': [], 'sheets': {}}
        M = {'name': name, 'r1452': num, 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': CELL, 'foot': FOOT, 'cx': CX, 'sheets': {}}; stand = []
        if num in R2: M['rev'] = 'r2'
        for sk, n in NEED.items():
            p = os.path.join(src, sub.get(sk, num + ('r2' if num in R2 else '')), f'{sk}{n}.png')
            if not os.path.exists(p): R['errors'].append(f'시트 없음 {p}'); continue
            im = Image.open(p).convert('RGBA')
            if (num, sk) in FIX: im = FIX[(num, sk)](im)
            errs, feet, bodies = A95.check(im, n, False); air = AIR.get((num, sk), set())
            errs = [e for e in errs if not any(e.startswith(f'칸 {j} 발 y=') for j in air)]; feet = [FOOT if j in air else v for j, v in enumerate(feet)]
            R['errors'] += [f'{sk}: {e}' for e in errs]
            R['sheets'][sk] = {'src': os.path.relpath(p, src), 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'feet': feet, 'body': bodies}
            if sk.split('_')[0] in ('idle', 'walk', 'hit'): stand += bodies
            rel = f'assets/r1452/{num}-{slug}/{sk}{n}.webp'; M['sheets'][sk] = {'path': rel, 'n': n, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
        stand = sorted(b for b in stand if b > 0); M['vis'] = VIS.get(num) or (stand[len(stand) // 2] if stand else 340); R['vis'] = M['vis']
        if not R['errors']: out[key] = M
    print(json.dumps(report, ensure_ascii=False, indent=1))
    if apply:
        js = ("// R1452 Dots SW-2D-R1452 전용 2D 그림 표 — scripts/r1452-apply.py 가 만든다(7분야 8.7 심사 통과분).\n"
              "// 사용자 2026-12-09 \"각 이름과 서사에 맞게 … 2d모든모션완성개선적용\" + \"8.7미달로 미적용인부분도 같이\".\n"
              "// '@name:<이름 줄기>' 는 지역·엔진 id 와 상관없이 그 이름 몹(mob-dir-art-r1377.js named1452), '@samong:<이름>' 은 사몽 몹. full=1 → 대기·피격도 새 시트.\n"
              "(function(){'use strict';const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;const A="
              + json.dumps(out, ensure_ascii=False, separators=(',', ':')) +
              ";for(const k in A)T.enemies[k]=A[k];window.__STORYWORLD_MOB_2D_R1452__=Object.freeze({rev:'R1452-batch1',keys:Object.keys(A)});})();\n")
        open(os.path.join(ROOT, 'r96', 'client-source', 'mob-2d-r1452-data.js'), 'w', encoding='utf-8').write(js)
        print('적용', list(out))

if __name__ == '__main__':
    main()
