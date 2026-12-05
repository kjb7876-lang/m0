#!/usr/bin/env python3
"""R1392 교단 25종 2D 재설계 적용 — Dots SW-2D-R1392 필수 시트(walk·atk × side·up·down)를 검사해 webp 로 바꾸고 mob-2d-r1392-data.js 를 만든다(PIL 만).
사용: python3 scripts/r1392-cult-apply.py <Dots 결과 폴더> [--apply]
- R1395 적용 스크립트(scripts/r1395-redesign-apply.py)와 같은 틀: 표 키 '<nativeId>@<지역>', full=1·anyRef=1, 발 줄 검사.
- 7분야 심사(11-29 03:08Z): 01 8.95·02 8.9·03 8.8·05 8.85·07 8.75·09 8.8·11 8.75·12 8.9·16 8.9·19 8.8 통과. 끈 것(# 줄): 04 8.6·06 8.4·10 8.5·13 8.5·17 8.55·20 8.6·21 8.5 = 부유형 r2, 08 8.75·14 8.8·18 8.95(9.0 필요)·15 8.5 = 그림 다듬기 r2.
- R1392b(11-29): 04·06·10·13·17·20·21 은 Dots 부유형 r2(파일 이름 _float_r2, 몸 아래 끝이 발 줄 위 약 36px) → FLOAT: 발 줄 검사 대신 표 feet 를 488(피벗)로 둬서 떠 있게.
- MOBS: 번호 → (영문, 엔진 nativeId, 지역, Dots 이름, 게임 이름 줄기). 같은 id 를 다른 몹(봉인구·교정관·태엽 수집자 등)이 같이 쓰므로 표 game 이 이름에 있을 때만 그린다. 7분야 심사 통과분만 넣는다.
- 슬러그에 R1369 몸 겹침 이펙트 낱말(guard·halo·aura·shield·veil·cloak·hurt 등)을 쓰지 않는다(몸 그림이 이펙트로 읽혀 옅어짐) — 12 는 keeper.
"""
import os, re, sys, json, hashlib
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CELL, FOOT, CX = 512, 488, 256
NAME = re.compile(r'SW-2D-R1392_(\d{2})_(atk|walk|idle|hit)_(up|down|side)(\d+)_(?:float_)?r(\d+)\.png$')
NEED = {'walk_side': 6, 'atk_side': 6, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
OPT = {'idle_side': 4, 'hit_side': 3}  # 칸 수는 파일 이름의 숫자를 따른다(R1377 B01·B02 hit_side4)
MOBS = {
    '01': ('blindfold-cultist', 'c101-e1', 'cult01', '눈가린 신도', '흑장미 눈가린 신도'),
    '02': ('earcovered-cultist', 'c101-e2', 'cult01', '귀막은 신도', '흑장미 귀막은 신도'),
    '03': ('brainwash-signal-slime', 'c101-e3', 'cult01', '세뇌 신호 점액체', '세뇌 신호 점액체'),
    '04': ('chip-altar-firewall', 'c101-mid', 'cult01', '칩 제단 방화벽', '칩 제단 방화벽'),
    '05': ('nerve-cable-devourer', 'c102-e1', 'cult02', '신경선 포식체', '신경 케이블 포식체'),
    '06': ('union-frequency-crystal', 'c102-e2', 'cult02', '합일 주파수 결정', '합일 주파수 결정'),
    '07': ('overheated-synapse-slime', 'c102-e3', 'cult02', '과열 시냅스 점액체', '과열 시냅스 점액체'),
    '08': ('network-chorus', 'c102-boss', 'cult02', '네트워크 합창체', '네트워크 합창체'),  # R1392g(12-01): Dots r3, QA 08 8.95(+이미지 손질 chorus08-atk.py)·14 8.90·18 8.85 — 사용자 12-01 13:04Z '8.8 이상이면 적용', r4 로 계속 개선
    '09': ('ego-binding-connector', 'c103-e1', 'cult03', 'EGO 구속 연결자', 'EGO 구속 연결자'),
    '10': ('superego-incision-crystal', 'c103-e2', 'cult03', 'SUPER EGO 절개결정', 'SUPER EGO 절개결정'),
    '11': ('id-residue-slime', 'c103-e3', 'cult03', 'ID 잔류 점액체', 'ID 잔류 점액체'),
    '12': ('summoning-seat-chip-keeper', 'c104-e1', 'cult04', '소환좌 칩 수호체', '소환좌 칩 수호체'),
    '13': ('armageddon-calc-crystal', 'c104-e2', 'cult04', '아마겟돈 계산결정', '아마겟돈 계산결정'),
    '14': ('antichrist-incubation-seat', 'c104-mid', 'cult04', '적그리스도 배양좌', '적그리스도 배양좌'),  # R1392g(12-01): Dots r3, QA 08 8.95(+이미지 손질 chorus08-atk.py)·14 8.90·18 8.85 — 사용자 12-01 13:04Z '8.8 이상이면 적용', r4 로 계속 개선
    '15': ('id-culture-slime', 'c105-e1', 'cult05', 'ID 배양 점액체', 'ID 배양 점액체'),  # R1392g(12-01): Dots r3 + 보라·유리 광택 이미지 손질(scripts/r1392g-imgfix/slime15-gloss.py), QA 8.75 통과
    '16': ('biomech-nightmare', 'c105-e2', 'cult05', '생체기계 악몽', '생체기계 악몽'),
    '17': ('instinct-extraction-crystal', 'c105-e3', 'cult05', '본능 추출 결정', '본능 추출 결정'),
    '18': ('id-bioculture-manager', 'c105-mid', 'cult05', 'ID 생체조 관리자', 'ID 생체조 관리자'),  # R1392g(12-01): Dots r3, QA 08 8.95(+이미지 손질 chorus08-atk.py)·14 8.90·18 8.85 — 사용자 12-01 13:04Z '8.8 이상이면 적용', r4 로 계속 개선
    '19': ('superego-verdict-seal', 'c106-e1', 'cult06', 'SUPER EGO 판결인장', 'SUPER EGO 판결인장'),
    '20': ('machine-trial-connector', 'c106-e2', 'cult06', '기계재판 연결자', '기계재판 연결자'),
    '21': ('guilt-compression-crystal', 'c106-e3', 'cult06', '죄책감 압축결정', '죄책감 압축결정'),
    '23': ('heretic-pastor-rian', 'c103-mid', 'cult03', '이단의목사 한리안', '이단의목사 한리안'),  # R1392l(12-05): 사용자 GPT C1~C15(공격 4~6칸 십자가 뺀 재주문판, Claude 조립 r5)
    '24': ('heretic-pastor-baekion', 'c103-boss', 'cult03', '이단의목사 백이온', '이단의목사 백이온'),  # R1392i(12-03): Dots r2(정면 12-03·옆뒤 12-01), QA 8.76 — 문턱 8.7(사용자 12-01)
    '22': ('machine-trial-executor-core', 'c106-mid', 'cult06', '기계재판 집행핵', '기계재판 집행핵'),  # R1392k(12-05): 사용자 GPT 4종 C1~C15(Claude 조립 r5), 부유 바닥 452
    '25': ('pride-cyborg-hierarch', 'c104-boss', 'cult04', '교만의 사이보그 교주', '교만의 사이보그 교주'),  # R1392j(12-05): Dots 대신 사용자 GPT 이미지 C1~C15(Claude 조립 r3), R1376 한 인물·색만 짙어짐
}

def shrink(cells, k=.9):
    def f(im):
        out = im.copy()
        for i in cells:
            c = im.crop((i * CELL, 0, i * CELL + CELL, CELL)); w = round(CELL * k)
            s = c.resize((w, w), Image.LANCZOS); n = Image.new('RGBA', (CELL, CELL))
            n.paste(s, (round(CX - CX * k), round(FOOT - FOOT * k)), s); out.paste(n, (i * CELL, 0))
        return out
    return f

def rescale(cells, ks):
    """칸마다 발 줄(488)·가운데(256) 기준으로 k 배(1 보다 크면 키움 — 칸 밖은 잘림)."""
    def f(im):
        out = im.copy()
        for i, k in zip(cells, ks):
            if abs(k - 1) < 1e-3: continue
            c = im.crop((i * CELL, 0, i * CELL + CELL, CELL)); w = round(CELL * k)
            s = c.resize((w, w), Image.LANCZOS); n = Image.new('RGBA', (CELL, CELL))
            n.paste(s, (round(CX - CX * k), round(FOOT - FOOT * k)), s); out.paste(n, (i * CELL, 0))
        return out
    return f

def norm_walk(im, tol=.05):
    """QA(11-29): 걷기 칸마다 몸 키가 ±5% 를 넘게 튀면(무릎 드는 칸 등) 그 시트 중앙값으로 맞춘다(0.85~1.15 배)."""
    n = im.size[0] // CELL; bs = [rows_body(im.crop((i * CELL, 0, i * CELL + CELL, CELL)).getchannel('A').point(lambda v: 255 if v > 40 else 0)) for i in range(n)]
    med = sorted(bs)[n // 2]; ks = [1 if not b or abs(b / med - 1) <= tol else max(.85, min(1.15, med / b)) for b in bs]
    return rescale(range(n), ks)(im)

# R1392j: 교주 25 는 R1376(끝까지 한 인물·체력 따라 색만 짙어짐) — 형태 경계(bosses-r104 cultLeader 76/50/25%)마다 같은 시트를 한 단계씩 어둡게(mob-dir-art-r1377 darkBy)
EXTRA = {'R139225': {'darkBy': [.76, .5, .25]}}
FLOAT = {'04', '06', '08', '10', '13', '17', '20', '21', '22'}  # R1392g: 08 Dots r3 부유 하단 452
FIX = {}
for _n in ('01', '02', '12', '16'):
    for _k in ('walk_side', 'walk_up', 'walk_down'): FIX[(_n, _k)] = norm_walk
for _k in ('walk_up', 'walk_down', 'atk_up', 'atk_down'): FIX[('05', _k)] = rescale(range(6), [1.05] * 6)  # 05 위·아래가 옆보다 좁고 작아 보임(원근)

def rows_span(a):
    w, h = a.size; px = a.load(); rows = [sum(1 for x in range(0, w, 2) if px[x, y]) for y in range(h)]
    m = max(rows) or 1; ys = [y for y, n in enumerate(rows) if n >= m * .12]
    return (ys[0], ys[-1] + 1) if ys else None

def rows_body(a):
    r = rows_span(a); return (r[1] - r[0]) if r else 0

# 알파가 발 줄(488) 아래로 내려간 칸만, 발 줄은 알파 상자 아래 끝이 아니라 폭 24px 이상인 마지막 줄 — 칼끝·꼬리 끝처럼 가는 것이 발 줄 아래로 내려가도
#  그 칸 전체가 위로 들리지 않게(가는 것 = 폭 24px 미만 줄, 발 하나는 그보다 넓다)(Dots 001 발피벗 검수 2026-11-29: atk_down 3·4칸 feet 504 = 검끝, 실제 발 ~485)
def foot_of(a, bb):
    if bb[3] <= FOOT + 4: return min(CELL, bb[3])  # 발 줄 아래로 내려간 것이 없으면 지금처럼 알파 아래 끝
    w, h = a.size; px = a.load()
    for y in range(min(h, bb[3]) - 1, bb[1], -1):
        if sum(1 for x in range(0, w, 2) if px[x, y]) >= 12: return min(CELL, y + 1)
    return bb[3]

def check(im, n, flt=False):
    errs, feet, bodies = [], [], []
    if im.size != (CELL * n, CELL): errs.append(f'크기 {im.size}')
    for i in range(n):
        c = im.crop((i * CELL, 0, i * CELL + CELL, CELL)); a = c.getchannel('A').point(lambda v: 255 if v > 40 else 0); bb = a.getbbox()
        if not bb: errs.append(f'칸 {i} 비었음'); feet.append(FOOT); bodies.append(0); continue
        if any(c.getpixel(p)[3] > 20 for p in ((0, 0), (CELL - 1, 0), (0, CELL - 1), (CELL - 1, CELL - 1))): errs.append(f'칸 {i} 귀퉁이 불투명')
        if flt:
            if not (FOOT - 60 <= bb[3] <= FOOT - 20): errs.append(f'칸 {i} 부유 아래 끝 y={bb[3]}')
            feet.append(FOOT); bodies.append(rows_body(a)); continue
        if abs(bb[3] - FOOT) > 18: errs.append(f'칸 {i} 발 y={bb[3]}')
        feet.append(foot_of(a, bb)); bodies.append(rows_body(a))
    return errs, feet, bodies

# R1390 6부 「두 사람의 성」 3종(Dots SW-2D-R1390 필수 6장 + R1377 B01·B02 대기·피격) — 같은 틀, 같은 표 파일. 정확한 지역+엔진 id+이름 줄기로만
#  (mb-hando02·mb-hando03 같은 다른 배우에는 안 번짐 — Dots 묶음 29 점검 메모).
NAME90 = re.compile(r'SW-2D-R1390_(\d{2})_(atk|walk|idle|hit)_(up|down|side)(\d+)_r(\d+)\.png$')
MOBS90 = {
    '01': ('core-carrier-executor', 'h102-s2', 'hando02', '코어 운반 집행자', '코어 운반 집행자'),
    '02': ('ego-seizing-connector', 'h103-c1', 'hando03', 'EGO 탈취 연결자', 'EGO 탈취 연결자'),
    '03': ('shadow-without-white', 'h103-t1', 'hando03', '백은 없는 그림자', '백은 없는 그림자'),
}
FLOAT90 = set()

def collect(src, pat, mobs):
    by = {}
    for f in sorted(os.listdir(src)):
        m = pat.search(f)
        if not m or m.group(1) not in mobs: continue
        key = f'{m.group(2)}_{m.group(3)}'; cur = by.setdefault(m.group(1), {}).get(key)
        if not cur or int(m.group(5)) > int(pat.search(os.path.basename(cur[0])).group(5)): by[m.group(1)][key] = (os.path.join(src, f), int(m.group(4)))
    return by

def build(by, mobs, tag, adir, flt, fix, apply, out, report):
    for num, sheets in sorted(by.items()):
        slug, nid, zone, name, game = mobs[num]; R = report[tag + num] = {'name': name, 'key': f'{nid}@{zone}', 'errors': [], 'sheets': {}}
        miss = [k for k in NEED if k not in sheets]
        if miss: R['errors'].append('시트 없음 ' + ','.join(miss)); continue
        M = {'name': name, 'game': game, tag.lower(): num, **({'float': 1} if num in flt else {}), **EXTRA.get(tag + num, {}), 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': CELL, 'foot': FOOT, 'cx': CX, 'sheets': {}}; stand = []
        for key in [*NEED, *[k for k in OPT if k in sheets]]:
            p, n = sheets[key]; im = Image.open(p).convert('RGBA')
            if (num, key) in fix: im = fix[(num, key)](im)
            errs, feet, bodies = check(im, n, num in flt); R['errors'] += [f'{key}: {e}' for e in errs]
            R['sheets'][key] = {'src': os.path.basename(p), 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'feet': feet, 'body': bodies}
            if key.split('_')[0] in ('idle', 'walk', 'hit'): stand += bodies
            rel = f'assets/{adir}/{num}-{slug}/{key}{n}.webp'; M['sheets'][key] = {'path': rel, 'n': n, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
                im.save(dst, 'WEBP', quality=88, method=6)
        stand = sorted(b for b in stand if b > 0); M['vis'] = stand[len(stand) // 2] if stand else 340
        R['vis'] = M['vis']
        if not R['errors']: out[f'{nid}@{zone}'] = M

def main():
    src = sys.argv[1]; apply = '--apply' in sys.argv
    src90 = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--r1390=')), None)
    out, report = {}, {}
    build(collect(src, NAME, MOBS), MOBS, 'R1392', 'r1392', FLOAT, FIX, apply, out, report)
    if src90: build(collect(src90, NAME90, MOBS90), MOBS90, 'R1390', 'r1390', FLOAT90, {}, apply, out, report)
    print(json.dumps(report, ensure_ascii=False, indent=1))
    if apply:
        js = ("// R1392 교단 25종(+ R1390 6부 3종) 2D 재설계 몹 표 — scripts/r1392-cult-apply.py 가 Dots SW-2D-R1392·R1390 결과(검사·심사 통과분)로 만든다.\n"
              "// 사용자 2026-11-28 교단 몹 원화부터 독창적으로 재설계 + \"영웅제외하고 모든몹 2d로 … 공격과이동모션은 필수이고 일관성이 중요\".\n"
              "// R1377 방향 그림 표(enemies)에 '<nativeId>@<지역>' 으로 덧붙인다(그 지역의 그 몹만, 표 game 이름 줄기가 이름에 있을 때만). full=1 → 대기·피격도 새 시트 중립 칸(mob-dir-art-r1377.js).\n"
              "(function(){'use strict';const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;const A="
              + json.dumps(out, ensure_ascii=False, separators=(',', ':')) +
              ";for(const k in A)T.enemies[k]=A[k];window.__STORYWORLD_MOB_2D_R1392__=Object.freeze({rev:'R1392-cult-2',keys:Object.keys(A)});})();\n")
        open(os.path.join(ROOT, 'r96', 'client-source', 'mob-2d-r1392-data.js'), 'w', encoding='utf-8').write(js)
        print('적용', list(out))

if __name__ == '__main__':
    main()
