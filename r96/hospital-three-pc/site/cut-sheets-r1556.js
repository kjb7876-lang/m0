// R1556 일자로 잘린 몹 시트 바꿔 끼우기 — 사용자 2026-12-22 "특히이미지관련버그없게끔 시각적버그위주로 전수조사및 개선".
//  512칸 몹 시트 전수(5,586장)에서 공격·걷기 칸의 몸이나 옷자락이 칸 테두리에 일자로 잘린 18장을 찾아 scripts/r1556-soften-cuts.py 로 끝을 다듬은 새 그림을 만들었다.
//  표(R1377 enemies)의 원래 경로는 그대로 두고(기존 표·검사 유지), 표가 다 채워진 뒤 그 경로만 assets/r1556/ 새 그림으로 바꾼다. 칸 수·발 줄·크기·판정은 같다.
(()=>{'use strict';if(window.__STORYWORLD_CUT_SHEETS_R1556__)return;
const SHEETS=Object.freeze(['r1395/059-ep1b01-signet-remnant/atk_down6',
 'r1395/082-ep1b08-warlock-cursed-spear/atk_side6',
 'r1395/097-u203-portal-void-remnant/atk_down6',
 'r1395/097-u203-portal-void-remnant/atk_up6',
 'r1395/099-last304-meadow-slime/atk_down6',
 'r1395/099-last304-meadow-slime/atk_side6',
 'r1395/099-last304-meadow-slime/atk_up6',
 'r1395/101-last304-rose-dew-slime/atk_down6',
 'r1395/101-last304-rose-dew-slime/atk_side6',
 'r1395/121-kair04-upper-gatekeeper-49/atk_side6',
 'r1395/124-kair04-time-gatekeeper-02/atk_side6',
 'r1395/456-horned-swamp-lord/death_side6',
 'r1395/463-phantom-blade-replica/atk_up6',
 'r1395/464-puppet-mist/atk_down6',
 'r1452/23-first-trumpet/atk_down6',
 'r1452/23-first-trumpet/walk_down4',
 'r1452/23-first-trumpet/walk_up4',
 'r1454/balrog/atk_up6']);
const MAP=new Map(SHEETS.map(s=>['assets/'+s+'.webp','assets/r1556/'+s+'.webp']));let swapped=0;
for(const e of Object.values(window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies||{}))for(const s of Object.values(e?.sheets||{})){const to=MAP.get(s?.path);if(to){s.path=to;swapped++;}}
window.__STORYWORLD_CUT_SHEETS_R1556__=Object.freeze({revision:'R1556-cut-sheets-1',sheets:SHEETS,swapped});
})();
