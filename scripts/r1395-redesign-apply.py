#!/usr/bin/env python3
"""R1395 2D 전면 재설계 몹 적용 — Dots SW-2D-R1395 필수 시트(walk·atk × side·up·down)를 검사해 webp 로 바꾸고 mob-2d-r1395-data.js 를 만든다(PIL 만).
사용: python3 scripts/r1395-redesign-apply.py <Dots 결과 폴더> [--apply]
- MOBS: 번호 → (영문, 엔진 nativeId, 지역, 이름). 표 키는 '<nativeId>@<지역>' 이라 같은 id 를 쓰는 다른 지역·사몽 몹에는 번지지 않는다.
- 7분야 심사(보스·중간보스 9.0) 통과분만 MOBS 에 넣는다. 002·003 은 Dots r2 대기라 아직 넣지 않음. 006 은 QA 8.95(아래 공격) 로 r2 까지 뺌.
- 표 full=1(옛 엔진 원화 대신 새 시트 중립 칸으로 대기·피격), anyRef=1(지금 몸 그림 알파 키·발 줄 기준 — 화면 크기 그대로).
- 영문 이름(폴더)에 R1369 몸 겹침 낱말(guard·halo·aura·shield·veil·cloak 등)을 쓰지 않는다 — atk 시트가 몸 위 이펙트로 잡혀 알파 .3(020 공격 칸 투명의 원인).
- FIX: 022 walk_up 4칸 좌우 뒤집힘 바로잡기. 006 atk_down 3·4칸이 다른 칸보다 약 20% 커 보여(카메라 쪽으로 들이밀며 축척이 커짐) 발 줄 기준으로 0.9배.
"""
import os, re, sys, json, hashlib
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CELL, FOOT, CX = 512, 488, 256
NAME = re.compile(r'SW-2D-R1395_(\d{3})_(atk|walk|idle|hit|death)_(up|down|side)(\d+)_r(\d+)\.png$')
NEED = {'walk_side': 6, 'atk_side': 6, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6}
OPT = {'idle_side': 4, 'hit_side': 3, 'death_side': 6}  # R1460: death_side 가 있으면 R1454 죽음 6칸(deathOf)
# 변경3·4 [부유](11-29): 다리 없이 떠 있는 몹 — 아래 자락이 발 줄(488) 위 30~40px 에서 끝나고 접촉 그림자만 발 줄에.
#  칸 아래 끝을 발로 잡으면 땅에 붙고 위아래 출렁임도 지워지므로 표 발은 발 줄 그대로(feet=488), 떠 있는 높이(hover)는 검사·기록만.
FLOAT = {'002', '003', '008', '026', '030', '032', '038', '039', '121', '122', '123', '124', '125', '126', '127', '128', '129', '130', '131', '132', '133', '134', '135'} | {str(i) for i in range(136, 181)} | {'048', '051', '054', '058', '059', '060', '062', '064', '065', '066', '068', '063', '069', '070', '071', '074', '076', '077', '087', '089', '091', '095', '096', '097', '104', '105', '106', '107', '110', '111', '112', '113', '114', '119', '057', '115', '116', '118', '120'}
MOBS = {
    '001': ('violet-sword-pursuer-angel', 'mb-dist01', 'dist01', '보라검천사'),
    '004': ('echo-of-pride-gate72', 'mb-ep1b01', 'ep1b01', '교만의 잔향 · 제72문'),
    '005': ('man-consumed-by-sloth', 'b02-boss', 'ep1b02', '나태에 잠식된 남자'),
    '010': ('waste-kitchen-overseer', 'mb-ep1b04', 'ep1b04', '폐기주방 감독'),
    '018': ('hotel-flame-knight', 'mb-ep1b07', 'ep1b07', '호텔 화염기사'),
    '022': ('bio-bootloader-core', 'mb-ep1b09', 'ep1b09', '생체부트로더 연산핵'),
    '023': ('stage4-war-manager', 'u201-mid', 'u201', '제4단계 전쟁관리자'),
    '024': ('stage8-mercy-corrector', 'u202-mid', 'u202', '제8단계 자비 교정관'),
    '025': ('stage17-central-migration-core', 'u206-mid', 'u206', '제17단계 중앙이주 코어'),  # QA 8.85(위·아래 공격이 거의 안 읽힘) → Dots r2 까지 끔
    '029': ('fallen-angel-knight', 'l301-boss', 'last301', '타락천사 기사'),  # 옛 R1377 시트(assets/r1377/l301-boss-last301, 9.00)보다 QA 9.10 → 교체. 옛 시트는 되돌리기용으로 그대로 둔다
    '027': ('memory-gate-warden-frame', 'u203-mid', 'u203', '기억의 문 수호 프레임'),
    '028': ('goblin-chieftain', 'l305-boss', 'last305', '고블린 추장'),  # QA 9.00(R1395f)
    '020': ('black-mage-corpse-warden', 'mb-ep1b08', 'ep1b08', '흑마법사의 시체경호체'),
    '031': ('overwork-rest-harvester', 'mb-kair04-v31231', 'kair04', '휴식 수확관 · 과로의 수문장'),
    '033': ('great-gatekeeper-02', 'kair-great-02', 'kair06', '대수문장 02'),
    '034': ('great-gatekeeper-04', 'kair-great-04', 'kair07', '대수문장 04'),
    '035': ('great-gatekeeper-05', 'kair-great-05', 'kair08', '대수문장 05'),
    '036': ('oblivion-gravekeeper', 'mb-kair09-v31231', 'kair09', '망각 묘지기 · 삭제된 선택'),
    '037': ('great-gatekeeper-06', 'kair-great-06', 'kair10', '대수문장 06'),
    '032': ('great-gatekeeper-01', 'kair-great-01', 'kair05', '대수문장 01'),  # r3 QA 9.05 통과(11-29)
    '038': ('arbelia-bound-tampered-command', 'kair-great-03', 'kair02', '아르벨리아를 묶은 변조 명령'),  # r3 QA 9.05 통과(11-29)
    '039': ('siren-mor', 'k103-boss', 'kair03', '세이렌 모르'),  # r3 QA 재확인 8.80 > 옛 R1377 8.75(봉 64px 오르내림, 팔 고정 규칙 지킴) → 교체
    '121': ('kair04-upper-gatekeeper-49', 'kair-elite-49', 'kair04', '상위수문장 49'),  # [부유] kair04 가문
    '122': ('kair04-upper-gatekeeper-50', 'kair-elite-50', 'kair04', '상위수문장 50'),  # [부유]
    '123': ('kair04-time-gatekeeper-01', 'kair-guardian-01', 'kair04', '시간수문장 01'),  # [부유] 스토리 kair04 만(사몽 R1394 13 그대로)
    '124': ('kair04-time-gatekeeper-02', 'kair-guardian-02', 'kair04', '시간수문장 02'),  # [부유]
    '125': ('kair04-time-gatekeeper-03', 'kair-guardian-03', 'kair04', '시간수문장 03'),  # [부유]
    '126': ('kair04-time-gatekeeper-04', 'kair-guardian-04', 'kair04', '시간수문장 04'),  # [부유]
    '127': ('kair04-time-gatekeeper-05', 'kair-guardian-05', 'kair04', '시간수문장 05'),  # [부유]
    '128': ('kair04-time-gatekeeper-06', 'kair-guardian-06', 'kair04', '시간수문장 06'),  # [부유]
    '129': ('kair05-upper-gatekeeper-51', 'kair-elite-51', 'kair05', '상위수문장 51'),  # [부유] kair05 가문
    '130': ('kair05-time-gatekeeper-07', 'kair-guardian-07', 'kair05', '시간수문장 07'),  # [부유]
    '131': ('kair05-time-gatekeeper-08', 'kair-guardian-08', 'kair05', '시간수문장 08'),  # [부유]
    '132': ('kair05-time-gatekeeper-09', 'kair-guardian-09', 'kair05', '시간수문장 09'),  # [부유]
    '133': ('kair05-time-gatekeeper-10', 'kair-guardian-10', 'kair05', '시간수문장 10'),  # [부유]
    '134': ('kair05-time-gatekeeper-11', 'kair-guardian-11', 'kair05', '시간수문장 11'),  # [부유]
    '135': ('kair05-time-gatekeeper-12', 'kair-guardian-12', 'kair05', '시간수문장 12'),  # [부유]
    '136': ('kair06-upper-gatekeeper-52', 'kair-elite-52', 'kair06', '상위수문장 52'),  # [부유]
    '137': ('kair06-time-gatekeeper-13', 'kair-guardian-13', 'kair06', '시간수문장 13'),  # [부유]
    '138': ('kair06-time-gatekeeper-14', 'kair-guardian-14', 'kair06', '시간수문장 14'),  # [부유]
    '139': ('kair06-time-gatekeeper-15', 'kair-guardian-15', 'kair06', '시간수문장 15'),  # [부유]
    '140': ('kair06-time-gatekeeper-16', 'kair-guardian-16', 'kair06', '시간수문장 16'),  # [부유]
    '141': ('kair06-time-gatekeeper-17', 'kair-guardian-17', 'kair06', '시간수문장 17'),  # [부유]
    '142': ('kair06-time-gatekeeper-18', 'kair-guardian-18', 'kair06', '시간수문장 18'),  # [부유]
    '143': ('kair07-upper-gatekeeper-53', 'kair-elite-53', 'kair07', '상위수문장 53'),  # [부유]
    '144': ('kair07-upper-gatekeeper-54', 'kair-elite-54', 'kair07', '상위수문장 54'),  # [부유]
    '145': ('kair07-time-gatekeeper-19', 'kair-guardian-19', 'kair07', '시간수문장 19'),  # [부유]
    '146': ('kair07-time-gatekeeper-20', 'kair-guardian-20', 'kair07', '시간수문장 20'),  # [부유]
    '147': ('kair07-time-gatekeeper-21', 'kair-guardian-21', 'kair07', '시간수문장 21'),  # [부유]
    '148': ('kair07-time-gatekeeper-22', 'kair-guardian-22', 'kair07', '시간수문장 22'),  # [부유]
    '149': ('kair07-time-gatekeeper-23', 'kair-guardian-23', 'kair07', '시간수문장 23'),  # [부유]
    '150': ('kair07-time-gatekeeper-24', 'kair-guardian-24', 'kair07', '시간수문장 24'),  # [부유]
    '151': ('kair08-upper-gatekeeper-55', 'kair-elite-55', 'kair08', '상위수문장 55'),  # [부유]
    '152': ('kair08-time-gatekeeper-25', 'kair-guardian-25', 'kair08', '시간수문장 25'),  # [부유]
    '153': ('kair08-time-gatekeeper-26', 'kair-guardian-26', 'kair08', '시간수문장 26'),  # [부유]
    '154': ('kair08-time-gatekeeper-27', 'kair-guardian-27', 'kair08', '시간수문장 27'),  # [부유]
    '155': ('kair08-time-gatekeeper-28', 'kair-guardian-28', 'kair08', '시간수문장 28'),  # [부유]
    '156': ('kair08-time-gatekeeper-29', 'kair-guardian-29', 'kair08', '시간수문장 29'),  # [부유]
    '157': ('kair08-time-gatekeeper-30', 'kair-guardian-30', 'kair08', '시간수문장 30'),  # [부유]
    '158': ('kair09-upper-gatekeeper-56', 'kair-elite-56', 'kair09', '상위수문장 56'),  # [부유]
    '159': ('kair09-upper-gatekeeper-57', 'kair-elite-57', 'kair09', '상위수문장 57'),  # [부유]
    '160': ('kair09-time-gatekeeper-31', 'kair-guardian-31', 'kair09', '시간수문장 31'),  # [부유]
    '161': ('kair09-time-gatekeeper-32', 'kair-guardian-32', 'kair09', '시간수문장 32'),  # [부유]
    '162': ('kair09-time-gatekeeper-33', 'kair-guardian-33', 'kair09', '시간수문장 33'),  # [부유]
    '163': ('kair09-time-gatekeeper-34', 'kair-guardian-34', 'kair09', '시간수문장 34'),  # [부유]
    '164': ('kair09-time-gatekeeper-35', 'kair-guardian-35', 'kair09', '시간수문장 35'),  # [부유]
    '165': ('kair09-time-gatekeeper-36', 'kair-guardian-36', 'kair09', '시간수문장 36'),  # [부유]
    '166': ('kair10-upper-gatekeeper-58', 'kair-elite-58', 'kair10', '상위수문장 58'),  # [부유]
    '167': ('kair10-time-gatekeeper-37', 'kair-guardian-37', 'kair10', '시간수문장 37'),  # [부유]
    '168': ('kair10-time-gatekeeper-38', 'kair-guardian-38', 'kair10', '시간수문장 38'),  # [부유]
    '169': ('kair10-time-gatekeeper-39', 'kair-guardian-39', 'kair10', '시간수문장 39'),  # [부유]
    '170': ('kair10-time-gatekeeper-40', 'kair-guardian-40', 'kair10', '시간수문장 40'),  # [부유]
    '171': ('kair10-time-gatekeeper-41', 'kair-guardian-41', 'kair10', '시간수문장 41'),  # [부유]
    '172': ('kair10-time-gatekeeper-42', 'kair-guardian-42', 'kair10', '시간수문장 42'),  # [부유]
    '173': ('kair02-upper-gatekeeper-59', 'kair-elite-59', 'kair02', '상위수문장 59'),  # [부유]
    '174': ('kair02-upper-gatekeeper-60', 'kair-elite-60', 'kair02', '상위수문장 60'),  # [부유]
    '175': ('kair02-time-gatekeeper-43', 'kair-guardian-43', 'kair02', '시간수문장 43'),  # [부유]
    '176': ('kair02-time-gatekeeper-44', 'kair-guardian-44', 'kair02', '시간수문장 44'),  # [부유]
    '177': ('kair02-time-gatekeeper-45', 'kair-guardian-45', 'kair02', '시간수문장 45'),  # [부유]
    '178': ('kair02-time-gatekeeper-46', 'kair-guardian-46', 'kair02', '시간수문장 46'),  # [부유]
    '179': ('kair02-time-gatekeeper-47', 'kair-guardian-47', 'kair02', '시간수문장 47'),  # [부유]
    '180': ('kair02-time-gatekeeper-48', 'kair-guardian-48', 'kair02', '시간수문장 48'),  # [부유]
    '048': ('dist01-ash-moth-1', 'dist01-sp1', 'dist01', '재 나방 1'),  # [부유] B
    '051': ('dist02-bog-spellbinder', 'dist02-m1', 'dist02', '수렁 주문사'),  # [부유] B
    '054': ('ep1a09-injection-room-watcher', 'a09-o1', 'ep1a09', '주사실 감시환각'),  # [부유] B
    '058': ('ep1b01-black-thread-signal', 'b01-c1', 'ep1b01', '검은 실의 외부 신호'),  # [부유] B
    '046': ('dist00-demon-tree-erosion-sentry', 'a11-c1', 'dist00', '악마화 나무의 침식 근위 1'),  # [다리] B
    '047': ('dist00-root-tracker', 'dist02-g1', 'dist00', '뿌리 추적자'),  # [다리] B
    '049': ('dist01-violet-eggnest-keeper', 'dist01-sp2', 'dist01', '보랏빛 알집지기'),  # [다리] B
    '059': ('ep1b01-signet-remnant', 'b01-r1', 'ep1b01', '일흔두 번째 인장 잔류체'),  # [부유] B
    '060': ('ep1b01-nameless-dread', 'b01-s1', 'ep1b01', '이름 없던 공포'),  # [부유] B
    '062': ('ep1b02-mold-waste-sack', 'b02-m1', 'ep1b02', '곰팡이와 오물 봉투'),  # [부유] B
    '064': ('ep1b03-envy-wraith', 'b03-g1', 'ep1b03', '질투로 얼룩진 망령'),  # [부유] B
    '065': ('ep1b03-lament-phantom', 'b03-g2', 'ep1b03', '추녀의 한탄'),  # [부유] B
    '066': ('ep1b04-living-stomach', 'b04-b1', 'ep1b04', '살아 있는 거대한 위장'),  # [부유] B
    '068': ('ep1b04-black-digestive-fluid', 'b04-s1', 'ep1b04', '끓어오르는 검은 소화액'),  # [부유] B
    '050': ('dist02-swamp-ram-demon', 'dist02-h1', 'dist02', '늪의 염소머리 악마'),  # [다리] B2
    '052': ('dist03-scent-tracker', 'dist03-s1', 'dist03', '피냄새 추적자'),  # [다리] B2
    '053': ('dist04-stitched-herald', 'dist04-g1', 'dist04', '피로 꿰맨 전령'),  # [다리] B2
    '055': ('ep1a09-vial-core', 'a09-v1', 'ep1a09', '갈망의 약병핵'),  # [다리] B2
    '056': ('ep1a09b-memory-carrier-spider', 'dist03-sp1', 'ep1a09b', '기억 운반거미'),  # [다리] B2
    '061': ('ep1b02-moving-trash', 'b02-b1', 'ep1b02', '살아 움직이는 쓰레기들'),  # [다리] B2
    '063': ('ep1b03-long-snake-shadow', 'b03-c1', 'ep1b03', '긴 뱀의 그림자'),  # [부유] B2
    '067': ('ep1b04-discarded-ingredients', 'b04-g1', 'ep1b04', '버려진 최고급 식재료'),  # [다리] B2
    '069': ('ep1b05-crimson-heel-blades', 'b05-a1', 'ep1b05', '붉은 하이힐 칼날'),  # [부유] B2
    '070': ('ep1b05-faceless-mans-applause', 'b05-p1', 'ep1b05', '얼굴 없는 남자의 박수'),  # [부유] B3
    '071': ('ep1b05-lipstick-bullet', 'b05-p2', 'ep1b05', '공중을 가르는 립스틱 탄환'),  # [부유] B3
    '072': ('ep1b06-stuffed-fox-demon', 'b06-c1', 'ep1b06', '박제된 여우의 악마'),  # [다리] B3
    '073': ('ep1b06-banknote-blade', 'b06-f1', 'ep1b06', '칼날이 된 지폐'),  # [다리] B3
    '074': ('ep1b06-all-backs-coin', 'b06-f2', 'ep1b06', '모든 면이 뒷면인 동전'),  # [부유] B3
    '075': ('ep1b06b-blizzard-fox-demon', 'b06b-f1', 'ep1b06b', '눈보라 속 여우 악마'),  # [다리] B3
    '076': ('ep1b06b-hedgehog-spike-candy', 'b06b-h1', 'ep1b06b', '고슴도치 가시 사탕'),  # [부유] B3
    '077': ('ep1b06b-old-toy-yoyo', 'b06b-v1', 'ep1b06b', '낡은 장난감 요요'),  # [부유] B3
    '078': ('ep1b07-wolf-in-flames', 'b07-f1', 'ep1b07', '불길 속의 늑대'),  # [다리] B3
    '079': ('ep1b07-dog-and-wolf-hour', 'b07-f2', 'ep1b07', '개와 늑대의 시간'),  # [다리] B3
    '080': ('ep1b07-dragon-in-flames', 'b07-s1', 'ep1b07', '불길 속의 용'),  # [다리] B3
    '081': ('ep1b08-electrode-warden-knight', 'b08-c1', 'ep1b08', '전극기계수호기사'),  # [다리] B3
    '082': ('ep1b08-warlock-cursed-spear', 'b08-h1', 'ep1b08', '흑마법사의 저주창'),  # [다리] B4
    '083': ('ep1b08-hexagram-black-magic-subject', 'b08-v1', 'ep1b08', '육망성의 흑마술 실험체'),  # [다리] B4
    '084': ('ep1b09-snowfield-lurking-walker', 'b09-c1', 'ep1b09', '설원 잠복 보행기'),  # [다리] B4
    '085': ('ep1b09-steel-jaw-cyborg-dog', 'b09-h1', 'ep1b09', '강철 턱의 사이보그 개'),  # [다리] B4
    '086': ('ep1b09-walking-small-robot', 'b09-o1', 'ep1b09', '걸어다니는 소형 로봇'),  # [다리] B4
    '087': ('u201-war-memory-scout-drone', 'u201-e1', 'u201', '전쟁기억 정찰드론'),  # [부유] B4
    '088': ('u201-war-machine-hound', 'u201-e2', 'u201', '전쟁기계사냥개'),  # [다리] B4
    '089': ('u201-trench-echo-knight', 'u201-e3', 'u201', '참호 공명기사'),  # [부유] B4
    '090': ('u202-mechanized-oblivion-spider-1', 'u202-e1', 'u202', '기계화 망각거미 1'),  # [다리] B4
    '091': ('u202-obedience-seal-orb', 'u202-e2', 'u202', '복종 봉인구'),  # [부유] B5
    '092': ('u202-prison-echo-knight', 'u202-e3', 'u202', '감옥 공명기사'),  # [다리] B5
    '093': ('u206-memory-migration-linker', 'u206-e1', 'u206', '기계화 기억이주 연결자'),  # [다리] B5
    '094': ('u206-mechanized-tuning-caster', 'u206-e2', 'u206', '기계화 공명술사'),  # [다리] B5
    '095': ('u206-adopted-memory-blue-remnant', 'u206-e3', 'u206', '입양기억 청람잔영'),  # [부유] B5
    '096': ('u203-portal-blue-remnant', 'u203-e1', 'u203', '이동문 청람잔영'),  # [부유] B5
    '097': ('u203-portal-void-remnant', 'u203-e2', 'u203', '이동문 공허잔영'),  # [부유] B6
    '098': ('u203-final-gate-echo-knight', 'u203-e3', 'u203', '최종문 공명기사'),  # [다리] B6
    '099': ('last304-meadow-slime', 'l304-e1', 'last304', '중립초원 슬라임'),  # [다리] B6
    '100': ('last304-meadow-wolf', 'l304-e2', 'last304', '중립초원 늑대'),  # [다리] B6
    '101': ('last304-rose-dew-slime', 'l304-e3', 'last304', '장미이슬 슬라임'),  # [다리] B6
    '102': ('last305-forest-goblin', 'l305-e1', 'last305', '숲 고블린'),  # [다리] B6
    '103': ('last305-flute-goblin', 'l305-e2', 'last305', '피리 고블린'),  # [다리] B6
    '104': ('kair01-first-order-drill-wave', 'kair-academy-wave-1', 'kair01', '최초명령 훈련파동 우두머리'),  # [부유] B6
    '105': ('kair03-timecore-order-wave-1', 'kair-academy-wave-1', 'kair03', '시간핵의 명령 파동 1'),  # [부유] B6
    '106': ('kair03-timecore-order-wave-3', 'kair-academy-wave-2', 'kair03', '시간핵의 명령 파동 3'),  # [부유] B7
    '107': ('kair03-timecore-order-wave-5', 'kair-academy-wave-3', 'kair03', '시간핵의 명령 파동 5'),  # [부유] B7
    '108': ('hando01-wall-erosion-seal-soldier', 'h101-s1', 'hando01', '성벽 침식 봉인병'),  # [다리] B7
    '109': ('hando01-dependence-signal-devourer', 'h101-s2', 'hando01', '의존 신호 포식자'),  # [다리] B7
    '110': ('hando01-nightmare-scout', 'h101-t1', 'hando01', '악몽 정찰체'),  # [부유] B7
    '111': ('hando02-memory-excision-linker', 'h102-c1', 'hando02', '기억절제 연결자'),  # [부유] B7
    '057': ('ep1a10-addiction-ruin-core', 'a10-v1', 'ep1a10', '중독의 폐허핵'),  # [부유] B8
    '115': ('murder01-rain-crosswalk-echo-1', 'murder04-e2', 'murder01', '빗속 횡단보도의 기억 잔향 1'),  # [부유] B8
    '116': ('murder02-erased-cctv-echo-1', 'murder04-e2', 'murder02', '지워진 CCTV 기록의 잔향 1'),  # [부유] B8
    '117': ('murder04-vacancy-mark-remnant', 'murder04-e1', 'murder04', '공실 표기 잔재'),  # [다리] B8
    '118': ('murder04-unsubmitted-sentence', 'murder04-e2', 'murder04', '제출되지 못한 문장'),  # [부유] B8
    '119': ('murder04-concealed-record-link', 'murder04-e3', 'murder04', '은폐기록 연결체'),  # [부유] B8 r2 장부·서류철(11-30, r1 은 다리)
    '120': ('murder03-rooftop-memory-echo-1', 'murder04-e2', 'murder03', '옥상으로 돌아온 기억 잔향 1'),  # [부유] B8
    '041': ('blue-signal-wrong-way-witness', 'mb-murder01', 'murder01', '파란불 역주행 목격자'),
    '042': ('vacancy-ledger-night-auditor', 'mb-murder02', 'murder02', '공실장부 당직감사'),
    '043': ('sealing-testimony-causality-core', 'murder04-mid', 'murder04', '진술 봉쇄 인과핵'),
    '045': ('rooftop-causality-custodian', 'mb-murder03', 'murder03', '옥상 인과보관인'),
    '112': ('hando02-collapse-line-sentry', 'h102-s1', 'hando02', '붕괴선 파수병'),  # [부유] B112 (G107 과 별개)
    '113': ('hando02-nameless-sword-trace', 'h102-t1', 'hando02', '무명 검흔'),  # [부유] B113
    '114': ('hando03-spirit-sword-replica', 'h103-s1', 'hando03', '환수검 모조체'),  # [부유] B114 배경 정리 r2, mb-hando03·G109 에는 안 붙임
    '040': ('ego-stealing-nightmare-king', 'h103-boss', 'hando03', 'EGO 강탈 악몽왕'),  # QA 새 9.10 > 옛 R1377 8.85 → 교체(옛 시트는 그대로 둠)
    '044': ('blue-executor', 'blue-executor', 'murder03', '파란불'),  # QA 새 9.10 > 옛 R1377 8.60 → 교체(옛 시트는 그대로 둠)
    # R1445d(12-08) Dots SW-2D-SAMONG9 2부 S2-*: R1438 무한생존·스토리 공통 옛 그림 1순위 몹. QA 통과 201 8.71·205 8.82·209 8.78·210 8.80
    '201': ('revived-warden-knight', 'dist04-c2', 'dist04', '되살아난 수호기사'),
    '202': ('black-pillar-gargoyle-a', 'dist05-s1', 'dist05', '검은기둥 가고일 수호자'),  # 1차 QA 8.50 미달 → R1448 직접 손질(scripts/r1448-imgfix.py)
    '203': ('black-pillar-gargoyle-b', 'dist05-c1', 'dist05', '검은기둥 가고일 수호자'),  # 1차 QA 8.35 미달 → R1448 직접 손질(scripts/r1448-imgfix.py)
    '204': ('summoning-pilgrim-demon', 'dist05-h1', 'dist05', '소환진 순례악마'),  # 1차 QA 8.40 미달 → R1448 직접 손질(scripts/r1448-imgfix.py)
    '205': ('hellgate-sentry-demon', 'dist06-h1', 'dist06', '지옥문 파수악마'),
    '206': ('summoning-fallen-angel', 'dist06-c1', 'dist06', '소환진 타락천사'),  # R1448 2차 QA 미달 → R1451 재손질(몸통 어둡게·보라 강조 / 회백색 코트·녹슨 얼룩)
    # '207': ('black-pillar-spellcaster', 'dist06-m1', 'dist06', '검은기둥 주문사'),  # R1448 직접 손질판도 2차 QA 미달 → 옛 그림 유지
    '208': ('quarantine-infected-medic', 'a08-c1', 'ep1a08', '격리실 감염 의료인'),  # R1448 2차 QA 미달 → R1451 재손질(몸통 어둡게·보라 강조 / 회백색 코트·녹슨 얼룩)
    '209': ('white-coat-restrainer', 'a08-o1', 'ep1a08', '백의 구속자'),
    '210': ('stabilization-enforcer', 'a08-o2', 'ep1a08', '안정화 집행체'),
    '211': ('fallen-sentinel', 'dist03-s1', 'ep1a09b', '쓰러진 수호병'),  # 1차 QA 8.50 미달 → R1448 직접 손질(scripts/r1448-imgfix.py)
    '212': ('fallen-sentinel-mid', 'dist03-s1-w1-r1', 'ep1a09b', '중간보스 · 쓰러진 수호병'),  # 1차 QA 8.40 미달 → R1448 직접 손질(scripts/r1448-imgfix.py)
    '213': ('denial-remnant', 'a10-s1', 'ep1a10', '부정의 잔영'),  # 1차 QA 8.62 미달 → R1448 직접 손질(scripts/r1448-imgfix.py)
    # R1451 Dots SW-2D-SAMONG9 3부(S3) 전면 시트 5종 — 걷기 한 장 몹(R1439 목록). 같은 엔진 id 를 다른 인물도 써서 GAME 이름 맞춤
    '214': ('corridor-scream', 'a08-s1', 'ep1a08', '복도 비명잔영'),
    '215': ('stabilization-supervisor', 'mb-ep1a08', 'ep1a08', '백의 안정화 감독'),
    '216': ('superego-eroded', 'a11-d1', 'ep1a11', '초자아 잠식체'),
    '217': ('stage14-reversal-admin', 'u205-mid', 'u205', '제14단계 역전 관리자'),
    '218': ('threshold-observer-spider', 'u204-e3', 'u204', '기계화 문턱 관측거미'),
    # R1459(12-10) 소환진 검은기둥(dist06 중간보스): 사용자 Gemini 나노바나나 9장(초록 배경). 공격 정점 연기 기둥 위 끝 잘림은 옅게 페이드, 초록 밴 파편은 갈색 쪽으로. 원본 /mnt/project-files/r1459/src
    '459': ('black-summoning-pillar', 'mb-dist06', 'dist06', '소환진 검은기둥'),
    # R1460(12-10 사용자 Gemini 나노바나나): 460 오만의 폐허핵(ep1a10 중간보스)·461 초천사의 웃는 가면(ep1a11 중간보스, 죽음 6칸)·
    # 462 병원 심부의 집도의(ep1a08 보스 — 엔진 id mb-ep1a08 을 안정화 감독과 같이 써서 'mb-ep1a08s' 키 + GAME 이름으로만 고름)
    '460': ('pride-ruin-core', 'mb-ep1a10', 'ep1a10', '오만의 폐허핵'),
    '461': ('archangel-smiling-mask', 'mb-ep1a11', 'ep1a11', '초천사의 웃는 가면'),
    '462': ('hospital-deep-surgeon', 'mb-ep1a08s', 'ep1a08', '병원 심부의 집도의'),
    # R1461(12-10 사용자 Gemini 나노바나나 NB-09·NB-10): 463 환수검 모조체(hando03 중간보스, 마젠타 배경 — 같은 이름 일반 몹 h103-s1 은 114 그대로)·
    # 464 꼭두각시 실안개(last302 중간보스, R981 이름, 초록 배경, 위 공격은 위 걷기와 조종대 쪽 맞추려 좌우 뒤집음). 둘 다 죽음 6칸(옷자락·연기 끝을 발 줄에 맞춘 땅 몸). 원본 /mnt/project-files/r1461|r1464/src
    '463': ('phantom-blade-replica', 'mb-hando03', 'hando03', '환수검 모조체'),
    '464': ('puppet-mist', 'mb-last302-v31231', 'last302', '꼭두각시 실안개'),
    # R1455b(12-10) 첫 보스 뿌리의 문지기: 사용자 Gemini 나노바나나 9장(초록 배경, 원본 /mnt/project-files/r1455/src). 7분야 8.41 이었으나 사용자 '일관성만 유지되면 됨 이미지는 괜춘·모션도 자연스럽고'로 적용
    '455': ('root-gatekeeper', 'dist00-boss', 'dist00', '뿌리의 문지기'),
    # R1456b(12-10) 늪의 뿔악마 군주(중간보스): 사용자 Gemini 나노바나나 9장(마젠타 배경, 원본 /mnt/project-files/r1456/src). 위 시트 2장 좌우 뒤집어 식칼 오른손. 7분야 8.52 지적(가늘어 위압감 약함·이끼 노란 녹색 사라짐) → 몸통 가운데 가로 1.25배·밝은 초록을 이끼 노란 녹색으로 손질(사용자 '개선해서 그냥 적용')
    '456': ('horned-swamp-lord', 'mb-dist02', 'dist02', '늪의 뿔악마 군주'),
    # R1458(12-09) 핏빛 수호로 추격자(중간보스): 사용자 Gemini 나노바나나 9장(초록 배경, 뒤 걷기는 따로 1장). 원본 /mnt/project-files/r1458/src
    '458': ('crimson-path-pursuer', 'mb-dist03', 'dist03', '핏빛 수호로 추격자'),
    # '181': ('balrog-gatekeeper-of-hell', 'dist06-boss', 'dist06', '발록'),  # QA 새 8.90 < 옛 R1377 9.00 → 옛 유지(칼 불빛 약함, Dots r2)
    '006': ('sloth-shell-warden', 'mb-ep1b02', 'ep1b02', '나태의 껍데기 파수'),  # QA 8.95(아래 공격 약함) → Dots r2 까지 끔
    '002': ('syringe-apparition', 'mb-ep1a10', 'ep1a09', '중독을 부르는 주사기 환영체'),  # r2(12-01 SW-2D-ALL-REMAIN)
    '003': ('lucifer-unmasked-first-angel', 'a11-boss', 'ep1a11', '루시퍼 · 가면 벗은 초천사'),  # R1392k(12-05): 사용자 GPT C1~C15(Claude 조립 r5), 부유
    '012': ('heartlight-stage-director', 'mb-ep1b05', 'ep1b05', '심장빛 무대감독'),  # R1392k(12-05): 사용자 GPT C1~C15(Claude 조립 r5)
    '019': ('white-suit-hotel-chairman', 'b08-boss', 'ep1b08', '백색 정장의 호텔 그룹 회장'),  # R1392p: QA 8.31(문턱 8.7 미만)이나 사용자 12-05 15:05Z '동작 일관성 있으면 개선 적용' 예외 — 발선 488·키 410 일관
    '021': ('cyborg-chairman-bio-bootloader', 'b09-boss', 'ep1b09', '사이보그 회장 · 생체 부트로더'),  # R1392o: 019 와 같은 인물, 등 거미 다리 4
    '014': ('vault-ledger-watcher', 'mb-ep1b06', 'ep1b06', '금고 장부감시자'),  # R1392o: 맘몬 지역(사용자 12-05 GPT 파일 지시)
    '015': ('mammon-boy-general-manager', 'b06b-boss', 'ep1b06b', '소년이 된 총지배인 · 맘몬'),  # R1392o: 맘몬 지역
    '016': ('winter-forest-thorn-warden', 'mb-ep1b06b', 'ep1b06b', '겨울숲 가시파수'),  # R1392o: 맘몬 지역
    '007': ('leviathan-hotel-assistant-manager', 'b03-boss', 'ep1b03', '호텔 부매니저 · 레비아탄'),  # r3
    '008': ('cracked-comparison-afterimage', 'mb-ep1b03', 'ep1b03', '금이 간 비교잔영'),  # r2
    '009': ('beelzebub-head-chef', 'b04-boss', 'ep1b04', '최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑'),  # r2
    '011': ('seoyun-red-heels', 'b05-boss', 'ep1b05', '붉은 하이힐의 서윤'),  # r3
    '013': ('mammon-adult-general-manager', 'b06-boss', 'ep1b06', '회장에게 고용된 총지배인 · 맘몬'),  # 맘몬 지역(사용자 11-30 13:20Z 허락)
    '017': ('wrath-janitor', 'b07-boss', 'ep1b07', '불을 지른 청소부 · 분노의 귀'),  # r2 부분(아래 걷기·아래/옆 공격)
    '026': ('memory-gate-controller', 'u203-boss', 'u203', '컨트롤러 · 기억의 문'),  # r2 부분(아래 걷기·아래 공격)
    '030': ('first-command-core-corruption', 'mb-kair01-v31231', 'kair01', '최초명령 코어 오염체'),  # r2
}

# 같은 그림을 쓰는 다른 배우·지역 키(Dots 구역·배우 검수 11-29 08:29Z). 같은 nativeId 라도 지역이 다르면 다른 그림이다:
# dist03/dist03-sp1 = 052(네발 추적자), ep1a09b/dist03-sp1 = 056(기억 운반거미), dist00/dist03-sp1 은 둘 다 아님.
ALSO = {'052': ['dist03-g1@dist03', 'dist03-sp1@dist03', 'dist03-g1@ep1a09b'], '061': ['b02-o1@ep1b02']}

# 같은 nativeId 를 다른 몹(태엽 수집자·가짜 자비 수집가 등)이 같은 지역에서 같이 쓰는 곳 → 게임 이름 줄기(main R1392 entry() 의 R.game)로만 그린다.
# 11-29 u201·u202 실측: u201-e1/e2/e3·u202-e1 에 '태엽 수집자', u202-e1 에 '가짜 자비 수집가'·'기계화 망각거미 2~4' 가 섞여 있다.
# 이름 맞춤으로 번지지 않는 표(R1392 ③: 6부 h103-c1 '환수검 모조체' 는 그림 없음)
OWN = {'114', '463', '464'}
GAME = {'462': '병원 심부의 집도의', '214': '복도 비명잔영', '215': '백의 안정화 감독', '216': '초자아 잠식체', '217': '제14단계 역전 관리자', '218': '문턱 관측거미', '211': '쓰러진 수호병', '212': '중간보스 · 쓰러진 수호병', '087': '전쟁기억 정찰드론', '088': '전쟁기계사냥개', '089': '참호 공명기사', '090': '기계화 망각거미 1', '104': '최초명령 훈련파동', '057': '중독의 폐허핵'}

def tidy(im, keep=.1, seat=True, lift=0):
    """R1445d SAMONG9 S2: 칸마다 가장 큰 몸 덩어리만 남긴다 — 작은 조각(keep 미만, 공격 칸 발밑 먼지)·칸 좌우 끝에 닿은 이웃 칸 조각을 지우고,
    몸 아래 끝이 발 줄(488)에서 8px 넘게 뜬 칸(부유형 꼬리 끝 468~481)은 발 줄로 내린다(R1394 apply 의 tidy 와 같음)."""
    im = im.copy()
    for f in range(im.width // CELL):
        c = im.crop((f * CELL, 0, f * CELL + CELL, CELL)); a = c.getchannel('A').point(lambda v: 255 if v > 20 else 0)
        m = a.filter(ImageFilter.MaxFilter(9)); comps = []
        for y in range(0, CELL, 2):
            for x in range(0, CELL, 2):
                if m.getpixel((x, y)) != 255: continue
                v = 1 + len(comps) % 250; ImageDraw.floodfill(m, (x, y), v); comps.append(v)
        if comps:
            hist = m.histogram(); big = max(comps, key=lambda v: hist[v]); tot = sum(hist[v] for v in comps)
            def edge(v):
                bb = m.point(lambda q: 255 if q == v else 0).getbbox(); return bb[0] <= 4 or bb[2] >= CELL - 4
            drop = {v for v in comps if v != big and (hist[v] < tot * keep or edge(v))}
            if drop:
                al = ImageChops.subtract(c.getchannel('A'), m.point(lambda q: 255 if q in drop else 0)); c.putalpha(al)
        if seat:
            bb = c.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
            if bb and FOOT - bb[3] > max(8, lift):
                n = Image.new('RGBA', c.size, (0, 0, 0, 0)); n.alpha_composite(c, (0, FOOT + 1 - lift - bb[3])); c = n
        im.paste(c, (f * CELL, 0))
    return im

def shrink(cells, k=.9, ay=None):  # ay: 세로 기준(기본 발 줄). 부유 몹 확대는 몸 아래 끝 근처를 기준으로 해야 떠 있는 높이가 안 커진다
    def f(im):
        out = im.copy()
        for i in cells:
            c = im.crop((i * CELL, 0, i * CELL + CELL, CELL)); w = round(CELL * k)
            s = c.resize((w, w), Image.LANCZOS); n = Image.new('RGBA', (CELL, CELL))
            n.paste(s, (round(CX - CX * k), round((ay or FOOT) - (ay or FOOT) * k)), s); out.paste(n, (i * CELL, 0))
        return out
    return f

def lift(dy):  # R1377 '+36px 호환' 대기 시트(부유 몸 아래 끝 488)를 R1395 부유 시트(아래 끝 ~452)에 맞춰 dy 만큼 올린다
    def f(im):
        out = Image.new('RGBA', im.size); out.paste(im.crop((0, dy, im.width, im.height)), (0, 0)); return out
    return f

def drop(dy):  # 부분 수정 시트를 '부유 452' 로 그려 보냈는데 나머지 r1 칸이 발 줄 488 에 선 몹(025 받침 갈고리·026 하이힐) → dy 만큼 내려 같은 높이로
    def f(im):
        out = Image.new('RGBA', im.size); out.paste(im.crop((0, 0, im.width, im.height - dy)), (0, dy)); return out
    return f

def satboost(h0, h1, k, v=1.0, s0=30):  # 수묵 필터(saturate .5) 뒤에 회색으로 죽는 고유색(002 녹색 약물통·007 청록 뱀)만 채도를 미리 올린다(PIL HSV 색상 0~255)
    def f(im):
        a = im.getchannel('A'); H, S_, V = im.convert('RGB').convert('HSV').split()
        hp, sp, vp = H.load(), S_.load(), V.load()
        for y in range(im.height):
            for x in range(im.width):
                if h0 <= hp[x, y] <= h1 and sp[x, y] > s0: sp[x, y] = min(255, int(sp[x, y] * k)); vp[x, y] = min(255, int(vp[x, y] * v))
        out = Image.merge('HSV', (H, S_, V)).convert('RGB').convert('RGBA'); out.putalpha(a); return out
    return f

def mammon_gold(im):  # 12-01 사용자 "013도 개선해서 8.7넘겨봐": 지폐·금화는 진한 금, 살은 금박이 번진 듯 옅은 금, 양복 줄무늬는 금실, 바탕은 더 검게(수묵 필터 뒤에도 탐욕의 금이 읽히게)
    a = im.getchannel('A'); H, S_, V = im.convert('RGB').convert('HSV').split()
    hp, sp, vp, ap = H.load(), S_.load(), V.load(), a.load()
    for y in range(im.height):
        for x in range(im.width):
            if ap[x, y] < 20: continue
            h, s, v = hp[x, y], sp[x, y], vp[x, y]
            if v > 175 and 12 <= h <= 50 and s > 20: hp[x, y] = 32; sp[x, y] = min(255, int(s * 3.2) + 90); vp[x, y] = min(255, int(v * 1.08))
            elif v > 140 and 12 <= h <= 50 and s > 20: hp[x, y] = 30; sp[x, y] = min(255, int(s * 2.4) + 30); vp[x, y] = int(v * .97)
            elif 90 <= v <= 140 and 10 <= h <= 40 and s > 25: hp[x, y] = 30; sp[x, y] = min(255, int(s * 2.2) + 20); vp[x, y] = min(255, int(v * 1.15))
            elif v < 90: vp[x, y] = int(v * .72)
    out = Image.merge('HSV', (H, S_, V)).convert('RGB').convert('RGBA'); out.putalpha(a); return out

def unmirror(cells):
    def f(im):
        out = im.copy()
        for i in cells:
            c = im.crop((i * CELL, 0, i * CELL + CELL, CELL)).transpose(Image.FLIP_LEFT_RIGHT); out.paste(c, (i * CELL, 0))
        return out
    return f

def grow_fit(k, pad=3):  # 낮고 긴 네발 몹 확대: 칸마다 발 줄(CX, FOOT) 기준 k 배, 칸 밖으로 나가면 그 칸만 배율을 줄이고 좌우로 옮겨 칸 안에 맞춘다
    def f(im):
        out = Image.new('RGBA', im.size)
        for i in range(im.width // CELL):
            c = im.crop((i * CELL, 0, i * CELL + CELL, CELL)); bb = c.getchannel('A').getbbox()
            if not bb: continue
            kk = min(k, (CELL - 2 * pad) / max(1, bb[2] - bb[0]), (FOOT - pad) / max(1, FOOT - bb[1])); w = round(CELL * kk)
            s2 = c.resize((w, w), Image.LANCZOS); x0 = round(CX - CX * kk); y0 = round(FOOT - FOOT * kk)
            l, r = x0 + bb[0] * kk, x0 + bb[2] * kk; dx = round(max(0, pad - l) - max(0, r - (CELL - pad)))
            n = Image.new('RGBA', (CELL, CELL)); n.paste(s2, (x0 + dx, y0), s2); out.paste(n.crop((0, 0, CELL, CELL)), (i * CELL, 0))
        return out
    return f

# 일부러 땅에서 뜬 칸(도약 타격): 발 줄 검사를 빼고 발 기준을 FOOT 로 둔다(엔진이 그 칸을 땅에 끌어내리지 않게)
AIR = {('072', 'atk_side'): {2}, ('072', 'atk_up'): {2, 3}, ('072', 'atk_down'): {2}}

FIX = {('006', 'atk_down'): shrink([3, 4]),
       **{(str(n), k): tidy for n in range(201, 219) for k in {**NEED, **OPT}},  # R1445d S2 · R1451 S3(214~218) 조각·뜬 칸
       **{('002', k): satboost(45, 110, 1.7, 1.08) for k in NEED}, **{('013', k): mammon_gold for k in NEED},
       **{('007', k): satboost(50, 100, 3.2, 1.05, 8) for k in NEED},  # 12-01 QA: 녹색 통·청록 뱀이 필터 뒤 회색
       ('025', 'atk_up'): drop(36), ('025', 'atk_down'): drop(36),  # 12-01 r2 부분 수정만 452 로 옴
       **{('072', k): grow_fit(1.26) for k in NEED},  # r3 박제 여우(다리형·낮고 긺) 걷기 몸 키 209 → 약 262, 옆 도약 칸은 칸 폭에 맞춰 줄임
       ('022', 'walk_up'): unmirror([3]),  # 022 walk_up 4칸만 좌우가 뒤집혀 그려져 초승달 날이 반대쪽으로 튐 → 앞 세 칸과 같은 쪽으로
       ('034', 'walk_up'): shrink([0, 1, 2, 3], 1.08),  # 034 walk_up 키가 옆·아래보다 약 -9%(QA) → 발 기준 1.08배
       **{('123', k): shrink(list(range(n)), 1.15) for k, n in NEED.items()},
       **{('048', k): shrink(list(range(n)), 1.15) for k, n in NEED.items()},  # 재 나방 몸 키 224 → 약 258(작은 날벌레라도 게임 판독 하한 250 위로)
       **{('058', k): shrink(list(range(n)), 1.06) for k, n in NEED.items()},  # 검은 실 신호 250 → 약 265
       # 게임은 몸 키를 vis 로 정규화해 늘 같은 화면 키(약 130px)로 그리므로 시트 안 확대는 화면 화질을 잃지 않는다(원본이 여전히 더 큼) — 표 하한 250 맞춤
       **{('049', k): shrink(list(range(n)), 1.07) for k, n in NEED.items()},  # 알집지기 246 → 약 263
       **{('056', k): shrink(list(range(n)), 1.26) for k, n in NEED.items()},  # 기억 운반거미 몸 키 205 → 약 258(표 하한 250, 발 줄 기준 확대라 다리 닿는 자리 그대로)
       **{('084', k): shrink(list(range(n)), 1.18) for k, n in NEED.items()},  # 설원 잠복 보행기(낮은 여섯 다리) 몸 키 217 → 약 256
       **{('088', k): shrink(list(range(n)), 1.06) for k, n in NEED.items()},  # 전쟁기계사냥개 248 → 약 263
       **{('090', k): shrink(list(range(n)), 1.13) for k, n in NEED.items()},  # 기계화 망각거미 227 → 약 257
       **{('099', k): shrink(list(range(n)), 1.35) for k, n in {**NEED, 'idle_side': 4}.items()},  # r3(11-30) 걷기 몸 키 중앙 ~195 → 약 253(위·아래 공격 4·5칸 물보라 끝 좌우 ~25px 잘림)
       **{('101', k): shrink(list(range(n)), 1.13) for k, n in NEED.items()},  # 장미이슬 슬라임 226 → 약 255
       **{('118', k): shrink(list(range(n)), 1.05, 452) for k, n in NEED.items()},  # 제출되지 못한 문장 247 → 약 259(부유라 몸 아래 끝 근처 기준)
       ('128', 'idle_side'): lift(36), ('138', 'idle_side'): lift(36), ('160', 'idle_side'): lift(36),
       ('126', 'idle_side'): lift(36), ('130', 'idle_side'): lift(36), ('110', 'idle_side'): lift(36), ('123', 'idle_side'): (lambda im: shrink(list(range(4)), 1.15)(lift(36)(im))),  # 123 은 걷기·공격과 같게 1.15배도
        # Dots R1377 B20·B13·B17·B30·B31·B44·B46 옆 대기(부유 +36px 호환판) → R1395 부유 높이
       **{('059', k): shrink(list(range(n)), 1.25, 452) for k, n in NEED.items()},  # 인장 잔류체 207 → 약 259
       ('135', 'idle_side'): lift(36), ('137', 'idle_side'): lift(36), ('152', 'idle_side'): lift(36), ('168', 'idle_side'): lift(36), ('171', 'idle_side'): lift(36),
       ('095', 'idle_side'): lift(36), ('095', 'hit_side'): lift(36), ('059', 'idle_side'): (lambda im: shrink(list(range(4)), 1.25, 452)(lift(36)(im))),
       ('106', 'idle_side'): lift(36), ('129', 'idle_side'): lift(36), ('145', 'idle_side'): lift(36), ('143', 'idle_side'): lift(36), ('158', 'idle_side'): lift(36), ('167', 'idle_side'): lift(36), ('148', 'idle_side'): lift(36), ('120', 'idle_side'): lift(36), ('120', 'hit_side'): lift(36),
       ('165', 'idle_side'): lift(36), ('048', 'idle_side'): (lambda im: shrink(list(range(4)), 1.15)(lift(36)(im))), ('175', 'idle_side'): lift(36), ('178', 'idle_side'): lift(36), ('147', 'idle_side'): lift(36), ('101', 'idle_side'): shrink(list(range(4)), 1.13),
       **{('154', k): shrink(list(range(n)), 1.04, 452) for k, n in NEED.items()},
       **{('069', k): shrink(list(range(n)), 1.10, 452) for k, n in NEED.items()},  # r2 236 → 약 260(부유)
       **{('052', k): shrink(list(range(n)), 1.06) for k, n in NEED.items()},  # r2 땅형 247 → 약 262  # 시간수문장 27 r2 246 → 약 256(부유라 몸 아래 끝 기준)
       ('172', 'idle_side'): lift(36),  # 시간수문장 42 r2 개성판(Y자 등불) 옆 대기 +36px 호환판(11-30)
        # Dots R1377 B89·B90·B91·B93·B94·B97·B98·B100 옆 대기. 부유는 +36px 호환판 → lift, 다리형 101 은 걷기·공격과 같은 배율, 053 그대로, 088 은 옆모습 대기가 낮아 vis 262→212 로 떨어져 보류. B96(084) 새 그림 없음
        # Dots R1377 B69·B71·B73·B74·B75·B77·B79·B87 옆 대기(부유 +36px 호환판). B82(050)·B83(108)은 다리형이라 그대로, B70(107)·B88(150)은 QA 미달 몹이라 안 씀
        # Dots R1377 B51·B52·B55·B59·B60·B64·B66 옆 대기(+36px 호환판). B61(C172)은 r1 원판에서 그려 사용자 선호 r2 와 달라 넣지 않음
       **{('063', k): shrink(list(range(n)), 1.10, 452) for k, n in NEED.items()},  # r3 뱀 238 → 약 262(부유, 아래 끝 기준). 062 r3 자루는 272 라 확대 안 함
       **{('169', k): shrink(list(range(n)), 1.12) for k, n in NEED.items()}}  # 시간수문장 39 r2 234 → 약 262  # 123 몸 키 250 = 같은 가문 121·122·124(287~319)보다 약 -13% → 발 기준 1.15배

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

def check(im, n, fl=False):
    errs, feet, bodies = [], [], []; bots = check.bots = []
    if im.size != (CELL * n, CELL): errs.append(f'크기 {im.size}')
    for i in range(n):
        c = im.crop((i * CELL, 0, i * CELL + CELL, CELL)); a = c.getchannel('A').point(lambda v: 255 if v > 40 else 0); bb = a.getbbox()
        if not bb: errs.append(f'칸 {i} 비었음'); feet.append(FOOT); bodies.append(0); continue
        if any(c.getpixel(p)[3] > 20 for p in ((0, 0), (CELL - 1, 0), (0, CELL - 1), (CELL - 1, CELL - 1))): errs.append(f'칸 {i} 귀퉁이 불투명')
        if fl:
            if not (FOOT - 48 <= bb[3] <= FOOT - 20): errs.append(f'칸 {i} 부유 아래 끝 y={bb[3]}')
            feet.append(FOOT); bodies.append(rows_body(a)); bots.append(bb[3]); continue
        if abs(bb[3] - FOOT) > 18: errs.append(f'칸 {i} 발 y={bb[3]}')
        feet.append(foot_of(a, bb)); bodies.append(rows_body(a))
    return errs, feet, bodies

# 게임 화면 QA(7분야, 일반 몹 8.7 문턱) 미달 → 공개 패치에서 뺀다(Dots r2 가 오면 다시 심사). --qa-passed 로 돌릴 때만 적용.
# 5차(09:30Z) 173 174 176 179 060 062 064 068 · 6차(12:19Z) 052 063 069 070 071 072 073 079 · 7차(13:13Z) 083 085 086 091 092 096
# 8차(14:04Z) 099 100 · 9차(15:03Z) 107 · 10차(16:15Z) 116 119 · 그 전(04:30~06:00Z) 121 124 131 132 139 140 142 144 146 150 154 159 161 162 166 170
# 옆 대기가 낮고 넓은 땅 몹(슬라임·늑대 r2): 대기를 몸 키 기준(vis)에 넣으면 중앙값이 옆모습 키로 떨어져 표가 무너짐(088 보류와 같은 까닭) → 걷기만으로 vis
# R1392m: 보스 단계 1 이상에 쓰는 '흰 날개가 검게 물든' 시트 폴더(scripts/r1392m-lucifer-dark.py 가 R1239 칠하기로 만듦, mob-dir-art-r1377 phaseDark)
PHASE_DARK = {'003': 'assets/r1392m/lucifer-dark/'}
STAND_WALK_ONLY = {'099', '100', '085'}
QA_OFF = set()  # 12-01 13:05Z 사용자 '8.7이상이면 개선적용' → 002 8.95·007 8.90·026 8.90(옛 8.85)·009 8.85·017 8.80(옛과 동점)·008 8.80·030 8.75 적용. 013 8.65 → mammon_gold 이미지 처리 개선 뒤 재심사(011 9.05·025 9.00 은 R1395u)
# 게임 화면에서 몸이 작게 읽히는 몹(QA): 표 vis 를 줄여 화면 크기를 키운다(176 시간수문장 44: QA 11-30 '다른 수문장의 약 2/3' → ×1.18)
VIS_SCALE = {'218': 1.08,  # R1451 문턱 관측거미: 낮고 넓은 거미 몸(칸 키 235)이 표 하한 250 아래 → 254
             '176': 0.85}
# R1460c(12-10 03:18Z 사용자 '웃는가면 집도의 둘다 좋던데 모션만 일관성 있다면'·'발은 너가 그리거나 해서 적용') → QA 미달이어도 적용. 이전: R1460 QA(12-10): 461 웃는 가면 8.56(날개 한 쌍·큰 머리·붉은 깃 없음)·462 집도의 8.66(형광등 무기 없음·수술복이 수묵 뒤 흰색) 미달 → 옛 그림 유지, 재주문판 대기
QA_PENDING = set()  # 아직 게임 화면 QA 전

def main():
    src = sys.argv[1]; apply = '--apply' in sys.argv
    if '--qa-passed' in sys.argv: [MOBS.pop(k, None) for k in QA_OFF | QA_PENDING]
    by = {}
    for f in sorted(os.listdir(src)):
        m = NAME.search(f)
        if not m or m.group(1) not in MOBS: continue
        key = f'{m.group(2)}_{m.group(3)}'; cur = by.setdefault(m.group(1), {}).get(key)
        if not cur or int(m.group(5)) > int(NAME.search(os.path.basename(cur)).group(5)): by[m.group(1)][key] = os.path.join(src, f)
    out, report = {}, {}
    for num, sheets in sorted(by.items()):
        slug, nid, zone, name = MOBS[num]; R = report[num] = {'name': name, 'key': f'{nid}@{zone}', 'errors': [], 'sheets': {}}
        miss = [k for k in NEED if k not in sheets]
        if miss: R['errors'].append('시트 없음 ' + ','.join(miss)); continue
        hov = []
        M = {'name': name, 'r1395': num, 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': CELL, 'foot': FOOT, 'cx': CX, 'sheets': {}}; stand = []
        if num in GAME: M['game'] = GAME[num]
        elif '046' <= num <= '120': M['game'] = re.sub(r'\s*\d+$', '', name)  # B 묶음: 같은 지역 같은 nativeId 에 '유리 망령'·'분노의 사냥개'·'태엽 수집자' 등이 섞여 있음(11-29 census 17곳) → 이름 줄기로만
        if num in PHASE_DARK: M['phaseDark'] = PHASE_DARK[num]
        if num in OWN: M['own'] = 1  # R1408 같은 지역 이름 맞춤으로 다른 엔진 id 에 번지지 않게(제 id 에만)
        for key, n in {**NEED, **{k: int(NAME.search(os.path.basename(sheets[k])).group(4)) for k in OPT if k in sheets}}.items():  # 선택 시트는 파일 이름의 칸 수(R1377 B25 hit_side4)
            p = sheets[key]; im = Image.open(p).convert('RGBA')
            if (num, key) in FIX: im = FIX[(num, key)](im)
            errs, feet, bodies = check(im, n, num in FLOAT); hov += [FOOT - b for b in check.bots]
            air = AIR.get((num, key), set()); errs = [e for e in errs if not any(e.startswith(f'칸 {j} 발 y=') for j in air)]
            feet = [FOOT if j in air else v for j, v in enumerate(feet)]; R['errors'] += [f'{key}: {e}' for e in errs]
            R['sheets'][key] = {'src': os.path.basename(p), 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'feet': feet, 'body': bodies}
            if key.split('_')[0] in (('walk',) if num in STAND_WALK_ONLY else ('idle', 'walk', 'hit')): stand += bodies
            rel = f'assets/r1395/{num}-{slug}/{key}{n}.webp'; M['sheets'][key] = {'path': rel, 'n': n, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
                im.save(dst, 'WEBP', quality=88, method=6)
        stand = sorted(b for b in stand if b > 0); M['vis'] = stand[len(stand) // 2] if stand else 340
        if num in VIS_SCALE: M['vis'] = round(M['vis'] * VIS_SCALE[num])  # 화면 크기는 엔진 옛 그림 키 ÷ vis 로 정해짐 → vis 를 낮추면 화면에서 그만큼 커짐
        R['vis'] = M['vis']
        if num in FLOAT: hov.sort(); M['float'] = 1; M['hover'] = R['hover'] = hov[len(hov) // 2] if hov else 0
        if not R['errors']:
            out[f'{nid}@{zone}'] = M
            for k2 in ALSO.get(num, []): out[k2] = M
    print(json.dumps(report, ensure_ascii=False, indent=1))
    if apply:
        js = ("// R1395 2D 전면 재설계 몹 표 — scripts/r1395-redesign-apply.py 가 Dots SW-2D-R1395 결과(검사·심사 통과분)로 만든다.\n"
              "// 사용자 2026-11-28 \"영웅제외하고 모든몹 2d로 … 원점부터 재설계 … 상하옆 … 공격과이동모션은 필수이고 일관성이 중요\".\n"
              "// R1377 방향 그림 표(enemies)에 '<nativeId>@<지역>' 으로 덧붙인다(그 지역의 그 몹만). full=1 → 대기·피격도 새 시트 중립 칸(mob-dir-art-r1377.js).\n"
              "(function(){'use strict';const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;const A="
              + json.dumps(out, ensure_ascii=False, separators=(',', ':')) +
              ";for(const k in A)T.enemies[k]=A[k];window.__STORYWORLD_MOB_2D_R1395__=Object.freeze({rev:'R1395-redesign-1',keys:Object.keys(A)});})();\n")
        open(os.path.join(ROOT, 'r96', 'client-source', 'mob-2d-r1395-data.js'), 'w', encoding='utf-8').write(js)
        print('적용', list(out))

if __name__ == '__main__':
    main()
