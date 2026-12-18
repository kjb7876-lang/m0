# 스토리월드 보스 뼈대 규격 (R1488, 2026-12-17)

무한의 탑 보스를 지금 모델로 계속 쓰면서, 나중에 고품질 모델로 바꿔 끼워도 코드·동작·판정이 그대로 이어지게 하는 약속이다.
규격은 **사람형 바탕 뼈 + 보스마다 고유한 확장 뼈 + 소켓 + 치수 + 동작 목록 + 파일 형식** 여섯 가지로 이뤄진다.
보스별 현재 상태는 `docs/boss-rig-r1488-table.json`(51종, 정적 대조), 규칙의 코드는 `r96/client-source/boss-rig-r1488.js` 의 `classify`.

## 1. 사람형 바탕 뼈 (모든 두 발·두 팔 보스)
Mixamo / Unity Humanoid 와 같은 이름을 쓴다(앞붙임 `mixamorig:` 없이). 이 이름이면 three.js `SkeletonUtils.retargetClip` 로 다른 보스의 동작을 그대로 옮길 수 있다.

```
Hips ─ Spine ─ Spine1 ─ Spine2 ─ Neck ─ Head (─ Jaw)
            Spine2 ─ LeftShoulder ─ LeftArm ─ LeftForeArm ─ LeftHand   (Right 대칭)
Hips ─ LeftUpLeg ─ LeftLeg ─ LeftFoot ─ LeftToeBase                    (Right 대칭)
```
- 필수: Hips, Spine, Head, 팔 3마디(Arm·ForeArm·Hand), 다리 3마디(UpLeg·Leg·Foot). 선택: Spine1·Spine2·Neck·Shoulder·ToeBase·Jaw.
- 지금 GLB 의 옛 이름(Pelvis·Hip·UpperArm_R·Arm_R·ArmR·Upper.R·Fore_R·Thigh.L·Shin_L·Boot.L…)은 코드가 규격 이름으로 읽어 준다(`stdName`). 새로 만드는 모델은 처음부터 규격 이름.

## 2. 몸 꼴(아키타입)
| 꼴 | 뜻 | 예 |
|---|---|---|
| Humanoid | 두 발로 서는 사람형 | 고블린 추장, 호텔 회장 |
| Floating | 다리 없이 떠 있음(`X_Float` 또는 `Spine_Float`) | 대수문장 01, 연산핵 |
| Construct | 사람 뼈 없는 물체형(코어·기둥) | 중앙이주 코어 |
| +Wings / +Tail / +Cloth / +Orbit / +Arachnid | 아래 확장 뼈가 있음 | 보라검천사 = Humanoid+Arachnid+Wings+Cloth+Orbit |

## 3. 고유 확장 뼈 — `X_<부위>_<L|R|C><번호>`
번호는 뿌리 0 → 끝으로 1, 2… (L 왼쪽·R 오른쪽·C 가운데). 역할에 따라 게임이 보조 움직임을 자동으로 얹는다.

| 역할 | 이름 예 | 게임이 하는 움직임 |
|---|---|---|
| 날개 wing | X_Wing_L0~2 | 퍼덕임, 끝으로 갈수록 크게·늦게(좌우 대칭) |
| 옷자락 cloth | X_Cape_L0~2, X_Hem_C0, X_Robe_C0~7 | 몸을 늦게 따라오는 물결, 걸을 때·공격 때 더 크게 |
| 머리카락 hair | X_Hair_C0~1, X_Plume_C0 | 가벼운 물결 |
| 꼬리 tail | X_Tail_C0~3, X_Vine_L0 | 옆으로 휘는 물결 |
| 매단 것 chain | X_Chain_C0~2, X_Lantern_R1, X_Cable_L0 | 흔들림, 맞으면 크게 출렁 |
| 도는 고리 orbit | X_Halo_C0, X_TimingRing_C0 | 천천히 돎 |

> 12-18 고침: `ring` 은 낱말(앞이 시작·`_`·`.`, 뒤에 소문자 없음)일 때만 고리. `Fringe_L/R`(twB08·twB14 술 장식)은 옷(cloth). R1325 모션 끊기(fps)를 켜면 오버레이가 이미 물은 `hold` 결정(`r1325At===t` 면 새 자세)을 읽고, `hold` 를 다시 부르지 않는다.
| 떠도는 조각 drift | X_Ash_C0~3, X_Wisp_C0~9 | 느리게 떠돎 |
| 떠 있는 몸 float | X_Float_C0 | 기울며 떠 있음 |
| 여러 다리·보조 팔 limb | X_Arachnid_L0~3, X_ArmA_C1 | 작은 흔들림 |
| 턱·입 jaw | Jaw, X_Mouth_L0 | 숨쉬듯 여닫음 |

## 4. 소켓 — `Socket_<이름>` (움직임을 얹지 않음, 손·몸을 그대로 따라감)
`Socket_WeaponR`, `Socket_WeaponL`, `Socket_Head_FX`(머리 위 이펙트), `Socket_Chest_Core`(가슴 빛), `Socket_Cast`(마법 나가는 곳), `Socket_Crown`.
무기·지팡이·방패·책·왕관·뿔·가면처럼 단단한 것은 소켓에 붙인다(흔들리면 안 됨).

## 5. 치수
- 단위 m, +Y 위, 얼굴은 +Z, 원점은 두 발 사이 바닥(떠 있는 보스는 그림자 자리).
- 키 등급: 보통 1.6~2.2 m · 큰 보스 2.5~3.5 m · 거대 4 m 이상. 게임은 2D 보이는 키에 맞춰 자동 축소·확대한다.
- 맞는 판정: 세로 캡슐(반지름 = 어깨너비의 0.45, 높이 = 키의 0.9)을 GLB `extras.hitCapsule` 에 적어 준다.
- 공격 예고: 공격 클립에서 휘두르기 시작 전 준비 동작 0.45초 이상. 맞는 순간은 `extras.strikeTime`(초).

## 6. 동작 목록 (클립 이름은 소문자)
- 필수: `idle`(2~3초 반복, 숨쉬기 + 상체 8~15° 흔들림) · `walk`(제자리 걷기 반복) · `attack` · `hit`(0.25~0.35초) · `death`(1.8~2.2초, 바닥에 누운 채 끝).
- 보스 권장: `attack2` · `cast` 또는 `skill`(보스 고유기) · `turn` · `enrage`(광폭화) · `intro`(등장, 선택).
- 날개·옷자락·꼬리를 클립에 직접 넣어도 되고, 비워 두면 게임이 3절의 보조 움직임을 얹는다(둘 다 있으면 더해진다).

## 7. 파일
- `.glb` 한 파일, 메시옵트 압축 가능(게임이 풀 수 있음), 스킨 1개, 정점당 영향 뼈 4개 이하, 관절 64개 이하.
- 새 파일 이름으로 보낸다(덮어쓰지 않음): `SW-RIG-<배우키>-v<판>.glb`. 함께 SHA-256 을 적는다.

## 게임 쪽 적용 (R1488)
- `boss-rig-r1488.js` 가 R1484 보스 몸짓 뒤에 이어서, 탑 보스방 안에서만 3절 역할별 보조 움직임을 얹는다. 소켓·팔다리 뼈는 건드리지 않는다.
- 클립이 덮어쓰는 뼈든 아니든 쌓이지 않게 매 프레임 바탕 자세에서 다시 계산한다. 죽으면 0.6초에 걸쳐 멈춘다.
- 끄기: `localStorage.setItem('storyworld.r1488.bossRig','0')`.

## 지금 모델의 예외 (제미나이 16번 점검, 12-17)

- 관절 64개 초과: r1410:gate72 (68개). 다시 리깅할 때 64개 이하로.
- 클립 이름에 대문자가 섞인 보스 13종(r1315:glutton, r1322:core 등). 게임은 지금 이름 그대로 읽으므로 동작에는 문제가 없고, 새 파일부터 소문자로.
- 필수 클립 누락: r1322:core 의 walk.
