// R1065 Dots 몹 공격 시트 적용 — 사용자 2026-11-15 14:55Z 밤샘 지시 "몹들 모션 … 닷츠랑 협업", 22:47Z "부족한 그림은 Dots 에".
//  Dots CX-0112MA r1(11-16 00:10Z 수령) 7종: MA-02 붉은 하이힐 칼날 · MA-03 공중을 가르는 립스틱 탄환 · MA-04 불길 속의 용 · MA-06 강철 턱의 사이보그 개 ·
//  MA-07 시간수문장 28 · MA-08 끊어진 통화의 인과 잔향 · MA-10 태엽 수집자. 원화(3×2 512칸·조립본)를 발 기준으로 맞춰 6칸 가로 시트로 다시 짜 둠(assets/r1065/mobs).
//  ① 엔진 frameFor 사슬 맨 바깥에서, 바탕 프레임(걷기 시트) 경로가 표에 있는 몹이 공격하는 동안 이 시트의 칸(진행도×6)으로 바꾼다. 원거리 조준(rangedWindup) 동안은 준비 2칸째(조준 자세, RA-08~17).
//  ② 크기·발 줄: 바탕 프레임의 visibleHeight·pivot 을 몸 키 비율(새 시트 몸 키 / 그 걷기 시트 몸 키)로 옮긴다 → 걷기 때와 같은 키·같은 발 자리.
//  ③ 좌우는 R444 한 곳(시트는 오른쪽을 봄). 판정·피해·시간·세이브는 그대로. 공격 그림이 생기므로 R1064 는 저절로 'art', R286 은 covers() 로 'full'.
//  태엽 수집자는 공격 줄(y640)을 이미 쓰는 구역에서는 손대지 않는다. 그림이 안 읽혔거나 바탕 pivot 이 없으면 바탕 그대로.
//  R1065c(11-16 06:45Z 수령분): CX-0117MA AT-03 생체기계 악몽 공격 6칸(cult05) + CX-0116RA 조준 4칸 RA-01 흑장미 눈가린 신도 · RA-03 설원 아래의 기계 다리.
//   조준 시트(kind:'aim')는 rangedWindup 동안만 쓰고(손 올림 2칸 → 유지 2칸 반복), 공격 그림이 아니므로 covers()·R286 'full' 판정에는 넣지 않는다.
//  끄기: localStorage['storyworld.r1065.mobatk']='{"on":false}'. 점검: window.__STORYWORLD_MOB_ATTACK_DOTS_R1065__.inspect()
(()=>{'use strict';
if(window.__STORYWORLD_MOB_ATTACK_DOTS_R1065__)return;
const REV='R1065-mob-attack-dots-6',KEY='storyworld.r1065.mobatk';
const SHEETS={"MA-02":{"path":"assets/r1065/mobs/ma-02-red-heel-blade-attack.webp","cell":[226,259],"cells":6,"anchor":[76,216],"bodyH":208,"bases":{"r380/mobs/ep1b-red-heel-blade-walk-d1.webp":{"bodyH":208,"bottom":320,"footX":149.0}}},"MA-03":{"path":"assets/r1065/mobs/ma-03-lipstick-bullet-attack.webp","cell":[192,188],"cells":6,"anchor":[82,157],"bodyH":151,"bases":{"r92/mobs/M027-move.png":{"bodyH":151,"bottom":156,"footX":92.5}}},"MA-04":{"path":"assets/r1065/mobs/ma-04-wrath-dragon-attack.webp","cell":[282,340],"cells":6,"anchor":[104,283],"bodyH":277,"bases":{"episode1b/generated-v394/wrath_satan.webp":{"bodyH":277,"bottom":418,"footX":195.0},"r1029/float/wrath-satan.webp":{"bodyH":155,"bottom":244,"footX":141.5}}},"MA-06":{"path":"assets/r1065/mobs/ma-06-steel-jaw-hound-attack.webp","cell":[327,390],"cells":6,"anchor":[160,325],"bodyH":319,"bases":{"r380/mobs/ep1b-steel-jaw-hound-walk-d1.webp":{"bodyH":187,"bottom":288,"footX":159.0},"r1019/move/steel-jaw-hound-down.webp":{"bodyH":319,"bottom":344,"footX":186.0}}},"MA-07":{"path":"assets/r1065/mobs/ma-07-time-guardian-28-attack.webp","cell":[174,192],"cells":6,"anchor":[68,160],"bodyH":154,"bases":{"r92/mobs/M088-move.png":{"bodyH":149,"bottom":161,"footX":89.0},"generated-v3125/kair-guardians/guardian_28.webp":{"bodyH":154,"bottom":173,"footX":101.5}}},"MA-08":{"path":"assets/r1065/mobs/ma-08-rooftop-echo-attack.webp","cell":[298,362],"cells":6,"anchor":[109,302],"bodyH":296,"bases":{"r380/mobs/murder-rooftop-echo-float-d1.webp":{"bodyH":296,"bottom":312,"footX":113.0}}},"MA-10":{"path":"assets/r1065/mobs/ma-10-clockwork-collector-attack.webp","cell":[173,268],"cells":6,"anchor":[58,223],"bodyH":217,"bases":{"r410/mobs/m033.webp":{"bodyH":217,"bottom":300,"footX":133.0,"rows":[0,320]}}},"AT-03":{"path":"assets/r1065/mobs/at-03-biomech-nightmare-attack.webp","cell":[197,223],"cells":6,"anchor":[84,186],"bodyH":180,"bases":{"r380/mobs/legacy-m134-nightmare-v4-walk-d1.webp":{"bodyH":180,"bottom":214,"footX":94.5}}},"RA-01":{"path":"assets/r1065/mobs/ra-01-black-rose-blindfold-aim.webp","cell":[178,319],"cells":4,"anchor":[73,266],"bodyH":260,"bases":{"r363/mobs/L128.webp":{"bodyH":260,"bottom":298,"footX":121.8}},"kind":"aim"},"RA-03":{"path":"assets/r1065/mobs/ra-03-cult-mech-legs-aim.webp","cell":[167,268],"cells":4,"anchor":[71,223],"bodyH":216,"bases":{"r380/mobs/cult-mech-legs-walk-d1.webp":{"bodyH":216,"bottom":319,"footX":151.0}},"kind":"aim"},"MD-21":{"path":"assets/r1065/mobs/md-21-wrath-satan-float-death.webp","cell":[145,193],"cells":6,"anchor":[90,161],"bodyH":155,"kind":"death","bases":{"r1029/float/wrath-satan.webp":{"bodyH":155,"bottom":244,"footX":141.5}}},"MD-34":{"path":"assets/r1065/mobs/md-34-gate-void-afterimage-death.webp","cell":[197,244],"cells":6,"anchor":[82,203],"bodyH":197,"kind":"death","bases":{"r374/mobs/u203-e2-mech.webp":{"bodyH":198,"bottom":235,"footX":119.0}}},"MD-37":{"path":"assets/r1065/mobs/md-37-nameless-scar-death.webp","cell":[143,235],"cells":6,"anchor":[74,196],"bodyH":190,"kind":"death","bases":{"r380/mobs/legacy-m119-nameless-scar-v4-walk-d1.webp":{"bodyH":192,"bottom":220,"footX":84.8}}},"MD-41":{"path":"assets/r1065/mobs/md-41-signal-slime-death.webp","cell":[132,112],"cells":6,"anchor":[64,93],"bodyH":87,"kind":"death","bases":{"r380/mobs/legacy-m130-slime-cult01-v2.webp":{"bodyH":118,"bottom":238,"footX":93.5}}},"MD-66":{"path":"assets/r1065/mobs/md-66-repeated-fall-echo-death.webp","cell":[147,238],"cells":6,"anchor":[78,198],"bodyH":192,"kind":"death","bases":{"r290/mobs/m055.webp":{"bodyH":193,"bottom":292,"footX":130.2}}},"MD-75":{"path":"assets/r1065/mobs/md-75-memory-carrier-spider-death.webp","cell":[221,182],"cells":6,"anchor":[135,152],"bodyH":138,"kind":"death","bases":{"r290/mobs/m005.webp":{"bodyH":138,"bottom":302,"footX":137.2}}},"MD-46":{"path":"assets/r1065/mobs/md-46-guardian-09-death.webp","cell":[123,181],"cells":6,"anchor":[63,151],"bodyH":145,"kind":"death","bases":{"r1029/float/guardian-09.webp":{"bodyH":145,"bottom":187,"footX":125.0},"generated-v3125/kair-guardians/guardian_09.webp":{"bodyH":133,"bottom":162,"footX":98.0}}},"MD-52":{"path":"assets/r1065/mobs/md-52-guardian-08-death.webp","cell":[134,179],"cells":6,"anchor":[64,149],"bodyH":143,"kind":"death","bases":{"r1029/float/guardian-08.webp":{"bodyH":144,"bottom":186,"footX":125.8},"generated-v3125/kair-guardians/guardian_08.webp":{"bodyH":132,"bottom":161,"footX":96.0}}},"MD-53":{"path":"assets/r1065/mobs/md-53-guardian-10-death.webp","cell":[129,180],"cells":6,"anchor":[55,150],"bodyH":144,"kind":"death","bases":{"r1029/float/guardian-10.webp":{"bodyH":144,"bottom":186,"footX":124.0},"generated-v3125/kair-guardians/guardian_10.webp":{"bodyH":132,"bottom":161,"footX":95.5}}},"MD-57":{"path":"assets/r1065/mobs/md-57-guardian-28-death.webp","cell":[178,187],"cells":6,"anchor":[89,156],"bodyH":150,"kind":"death","bases":{"generated-v3125/kair-guardians/guardian_28.webp":{"bodyH":154,"bottom":173,"footX":101.5},"r92/mobs/M088-move.png":{"bodyH":149,"bottom":161,"footX":88.2}}},"MD-85":{"path":"assets/r1065/mobs/md-85-sobok-death.webp","cell":[168,238],"cells":6,"anchor":[98,198],"bodyH":192,"kind":"death","bases":{"r770/villagers/sobok-idle.webp":{"bodyH":193,"bottom":235,"footX":131.5},"r770/villagers/sobok-float.webp":{"bodyH":192,"bottom":219,"footX":130.2}}},"MD-05":{"path":"assets/r1111/mobs/md-05-disinfection-lamp-fallen-angel-death.webp","cell":[256,320],"cells":6,"anchor":[132,298],"bodyH":203,"kind":"death","bases":{"r410/mobs/m016.webp":{"bodyH":207,"bottom":301,"footX":125.1}}},"MD-27":{"path":"assets/r1111/mobs/md-27-steel-jaw-hound-death.webp","cell":[320,320],"cells":6,"anchor":[165,287],"bodyH":184,"kind":"death","bases":{"r380/mobs/ep1b-steel-jaw-hound-walk-d1.webp":{"bodyH":219,"bottom":320,"footX":145.5}}},"MD-29":{"path":"assets/r1111/mobs/md-29-polar-cyborg-hound-death.webp","cell":[418,418],"cells":6,"anchor":[225,376],"bodyH":240,"kind":"death","bases":{"episode1b/generated-v394/polar_cyborg_hound.webp":{"bodyH":240,"bottom":376,"footX":225}}},"MD-44":{"path":"assets/r1111/mobs/md-44-resonance-slave-death.webp","cell":[362,362],"cells":4,"anchor":[160,333],"bodyH":249,"kind":"death","bases":{"kair/enemies/resonance-slave.png":{"bodyH":249,"bottom":333,"footX":160},"r1029/float/resonance-slave.webp":{"bodyH":249,"bottom":333,"footX":160}}},"MD-72":{"path":"assets/r1111/mobs/md-72-ash-moth-death.webp","cell":[192,240],"cells":6,"anchor":[96,225],"bodyH":136,"kind":"death","bases":{"r380/mobs/ash-moth-v2.webp":{"bodyH":133,"bottom":223,"footX":97.2}}},"MD-07":{"path":"assets/r1111/mobs/md-07-denial-specter-death.webp","cell":[192,192],"cells":4,"anchor":[98,174],"bodyH":146,"kind":"death","bases":{"r92/mobs/M016-move.png":{"bodyH":146,"bottom":167,"footX":81.0}}},"MD-12":{"path":"assets/r1111/mobs/md-12-mold-refuse-bag-death.webp","cell":[342,162],"cells":6,"anchor":[137,152],"bodyH":144,"kind":"death","bases":{"r198/mobs/M022-move.png":{"bodyH":153,"bottom":156,"footX":136.4}}},"MD-16":{"path":"assets/r1111/mobs/md-16-red-heel-blade-death.webp","cell":[320,328],"cells":6,"anchor":[148,318],"bodyH":201,"kind":"death","bases":{"r380/mobs/ep1b-red-heel-blade-walk-d1.webp":{"bodyH":205,"bottom":320,"footX":146.9}}},"MD-22":{"path":"assets/r1111/mobs/md-22-wrath-hound-death.webp","cell":[256,256],"cells":6,"anchor":[164,197],"bodyH":126,"kind":"death","bases":{"r380/mobs/wrath-hound-v1.webp":{"bodyH":131,"bottom":196,"footX":151.5}}},"MD-26":{"path":"assets/r1111/mobs/md-26-small-walking-robot-death.webp","cell":[256,320],"cells":6,"anchor":[113,301],"bodyH":203,"kind":"death","bases":{"r380/mobs/small-walking-robot-v1.webp":{"bodyH":204,"bottom":301,"footX":137.7}}},"MD-30":{"path":"assets/r1111/mobs/md-30-ash-mason-death.webp","cell":[95,189],"cells":6,"anchor":[43,179],"bodyH":150,"kind":"death","bases":{"r275/mobs/ash-mason.webp":{"bodyH":151,"bottom":179,"footX":26.4}}},"MD-43":{"path":"assets/r1111/mobs/md-43-connector-death.webp","cell":[362,362],"cells":4,"anchor":[154,347],"bodyH":311,"kind":"death","bases":{"kair/enemies/connector.png":{"bodyH":325,"bottom":350,"footX":185.4}}},"MD-08":{"path":"assets/r1158/mobs/md-08-blackmarket-suspect-death.webp","cell":[256,320],"cells":6,"anchor":[121.1,302],"bodyH":241,"kind":"death","bases":{"r380/mobs/blackmarket-suspect-v1.webp":{"bodyH":237,"bottom":300,"footX":103.7}}},"MD-09":{"path":"assets/r1158/mobs/md-09-drug-craver-death.webp","cell":[256,320],"cells":6,"anchor":[134.5,302],"bodyH":247,"kind":"death","bases":{"r380/mobs/drug-craver-v1.webp":{"bodyH":241,"bottom":300,"footX":157.3}}},"MD-79":{"path":"assets/r1111/mobs/md-79-black-pillar-caster-death.webp","cell":[256,320],"cells":4,"anchor":[90,301],"bodyH":232,"kind":"death","bases":{"r410/mobs/m009.webp":{"bodyH":232,"bottom":299,"footX":112.6}}},"MD-15":{"path":"assets/r1165/mobs/md-15-curtain-mannequin-death.webp","cell":[87,166],"cells":6,"anchor":[45.4,152],"bodyH":136,"kind":"death","liveH":141,"liveRed":0.0,"bases":{"r275/mobs/curtain-mannequin.webp":{"bodyH":150,"bottom":153,"footX":37.99}}},"MD-17":{"path":"assets/r1165/mobs/md-17-red-wing-figure-death.webp","cell":[186,166],"cells":6,"anchor":[92.5,154],"bodyH":146,"kind":"death","liveH":150,"liveRed":0.0976,"bases":{"r92/mobs/M027-move.png":{"bodyH":151,"bottom":156,"footX":92.5}}},"MD-25":{"path":"assets/r1165/mobs/md-25-clockwork-collector-death.webp","cell":[256,320],"cells":6,"anchor":[138.6,299],"bodyH":215,"kind":"death","liveH":218,"liveRed":0.0031,"bases":{"r410/mobs/m033.webp":{"bodyH":217,"bottom":300,"footX":133.0}}},"MD-01":{"path":"assets/r1166/mobs/md-01-ghost-patient-death.webp","cell":[313,368],"cells":6,"anchor":[169.6,342],"bodyH":330,"kind":"death","liveH":339,"liveRed":0.0,"bases":{"visual-test/hospital-ranged-motion-r52.png":{"bodyH":340,"bottom":343,"footX":167.7,"rows":[718]}}},"MD-03":{"path":"assets/r1166/mobs/md-03-masked-orderly-death.webp","cell":[444,444],"cells":6,"anchor":[238.5,412],"bodyH":327,"kind":"death","liveH":317,"liveRed":0.0,"bases":{"visual-test/hospital-orderly-motion-r51-v2.png":{"bodyH":322,"bottom":412,"footX":237.5,"rows":[0]}}},"DY-01":{"path":"assets/r1169/dys-scythe-death6.webp","cell":[240,224],"cells":6,"anchor":[116.0,196],"bodyH":189,"kind":"death","liveH":179,"liveRed":0,"bases":{"r380/mobs/dys-scythe-v1.webp":{"bodyH":211.3,"bottom":196,"footX":118.6}}},"DY-02":{"path":"assets/r1169/dys-sacshell-death6.webp","cell":[240,224],"cells":6,"anchor":[120.4,196],"bodyH":204,"kind":"death","liveH":170,"liveRed":0,"bases":{"r380/mobs/dys-sacshell-v1.webp":{"bodyH":200.5,"bottom":197,"footX":119.4}}},"DY-03":{"path":"assets/r1169/dys-membrane-death6.webp","cell":[240,224],"cells":6,"anchor":[118.4,200],"bodyH":212,"kind":"death","liveH":177,"liveRed":0,"bases":{"r380/mobs/dys-membrane-v1.webp":{"bodyH":208.9,"bottom":197,"footX":120.4}}},"DY-04":{"path":"assets/r1169/dys-bulwark-death6.webp","cell":[256,320],"cells":6,"anchor":[119.3,300],"bodyH":195,"kind":"death","liveH":120,"liveRed":0,"bases":{"r380/mobs/dys-bulwark-v2.webp":{"bodyH":201.7,"bottom":300,"footX":129}}},"DY-05":{"path":"assets/r1169/dys-disc-death6.webp","cell":[256,320],"cells":6,"anchor":[133.6,287],"bodyH":291,"kind":"death","liveH":126,"liveRed":0,"bases":{"r380/mobs/dys-disc-v2.webp":{"bodyH":249.1,"bottom":276,"footX":130}}},"DY-06":{"path":"assets/r1169/dys-engineer-death6.webp","cell":[256,320],"cells":6,"anchor":[160.9,301],"bodyH":221,"kind":"death","liveH":177,"liveRed":0,"bases":{"r380/mobs/dys-engineer-v2.webp":{"bodyH":223.8,"bottom":301,"footX":161}}},"DY-07":{"path":"assets/r1169/dys-pulse-raider-death6.webp","cell":[256,320],"cells":6,"anchor":[149.3,300],"bodyH":261,"kind":"death","liveH":239,"liveRed":0,"bases":{"r380/mobs/dys-pulse-raider-v2-walk-d1.webp":{"bodyH":265.0,"bottom":300,"footX":148.75}}},"DY-08":{"path":"assets/r1169/dys-prism-stalker-death6.webp","cell":[256,320],"cells":6,"anchor":[129.5,300],"bodyH":292,"kind":"death","liveH":270,"liveRed":0,"bases":{"r380/mobs/dys-prism-stalker-v2-walk-d1.webp":{"bodyH":300.0,"bottom":300,"footX":128}}},"DY-09":{"path":"assets/r1169/dys-siege-gunner-death6.webp","cell":[256,320],"cells":6,"anchor":[129.1,300],"bodyH":245,"kind":"death","liveH":200,"liveRed":0,"bases":{"r380/mobs/dys-siege-gunner-v2-walk-d1.webp":{"bodyH":251.2,"bottom":300,"footX":129.75}}},"MM-01":{"path":"assets/r1170/mm-mech01-death6.webp","cell":[256,256],"cells":6,"anchor":[134.3,220],"bodyH":172,"kind":"death","liveH":154,"liveRed":0,"bases":{"r380/mobs/u204-mech-01-v1.webp":{"bodyH":169.5,"bottom":212,"footX":133.75}}},"MM-02":{"path":"assets/r1170/mm-mech02-death6.webp","cell":[256,256],"cells":6,"anchor":[131.7,213],"bodyH":137,"kind":"death","liveH":145,"liveRed":0,"bases":{"r380/mobs/u204-mech-02-v1.webp":{"bodyH":149.5,"bottom":204,"footX":132.25}}},"MM-03":{"path":"assets/r1170/mm-mech03-death6.webp","cell":[256,256],"cells":6,"anchor":[131.0,204],"bodyH":189,"kind":"death","liveH":125,"liveRed":0,"bases":{"r380/mobs/u204-mech-03-v1.webp":{"bodyH":188.6,"bottom":189,"footX":131.0}}},"MM-04":{"path":"assets/r1170/mm-mech04-death6.webp","cell":[256,256],"cells":6,"anchor":[139.9,220],"bodyH":144,"kind":"death","liveH":172,"liveRed":0,"bases":{"r380/mobs/u204-mech-04-v1.webp":{"bodyH":155.8,"bottom":220,"footX":139.75}}},"MM-05":{"path":"assets/r1170/mm-u206a-death6.webp","cell":[256,320],"cells":6,"anchor":[126.1,291],"bodyH":209,"kind":"death","liveH":207,"liveRed":0,"bases":{"r380/mobs/u206-mech-01-v1.webp":{"bodyH":207.0,"bottom":291,"footX":126.0}}},"MM-06":{"path":"assets/r1170/mm-u206b-death6.webp","cell":[256,320],"cells":6,"anchor":[154.7,292],"bodyH":203,"kind":"death","liveH":205,"liveRed":0,"bases":{"r380/mobs/u206-mech-02-v1.webp":{"bodyH":206.0,"bottom":292,"footX":158.5}}},"MM-07":{"path":"assets/r1170/mm-hound-death6.webp","cell":[256,320],"cells":6,"anchor":[128.8,301],"bodyH":181,"kind":"death","liveH":154,"liveRed":0,"bases":{"r380/mobs/war-machine-hound-v1.webp":{"bodyH":206.7,"bottom":301,"footX":129.5}}},"MM-08":{"path":"assets/r1170/mm-knight-death6.webp","cell":[256,256],"cells":6,"anchor":[141.5,241],"bodyH":187,"kind":"death","liveH":205,"liveRed":0,"bases":{"r380/mobs/electrode-machine-knight-v1.webp":{"bodyH":196.0,"bottom":241,"footX":142.25}}},"IV-01":{"path":"assets/r1184/iv-m077-death6.webp","cell":[256,320],"cells":6,"anchor":[128.0,299],"bodyH":211,"kind":"death","liveH":211,"liveRed":0,"bases":{"r1179/mobs/m077.webp":{"bodyH":211,"bottom":299,"footX":128}}},"MD-31":{"path":"assets/r1184/md-31-timeless-silver-scout-death6.webp","cell":[320,320],"cells":6,"anchor":[185.6,304],"bodyH":286,"kind":"death","liveH":280,"liveRed":0,"bases":{"r380/mobs/hando-timeless-silver-scout-walk-d1.webp":{"bodyH":283.25,"bottom":300,"footX":159.62}}}};
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={clamped:0,frames:0,attackFrames:0,aimFrames:0,waiting:0,installs:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
// R1065e(Dots r2, 11-16 08:20Z): RA-05 옥상 기억 잔향·RA-07 이동문 청람잔영 조준(R248 직접 그리기) + AT-07 중간보스 극지 사이보그 개 공격(이름 제한: 같은 그림을 쓰는 태엽 수집자 등에는 안 씀).
Object.assign(SHEETS,{"AT-07":{"path":"assets/r1065/mobs/at-07-polar-cyborg-hound-attack-r2.webp","cell":[286,314],"cells":6,"anchor":[143,262],"bodyH":230,"bases":{"episode1b/generated-v394/polar_cyborg_hound.webp":{"bodyH":241,"bottom":376,"footX":206.0}},"names":"^중간보스 · 강철 턱의 사이보그 개"},"RA-05":{"path":"assets/r1065/mobs/ra-05-rooftop-memory-echo-aim-r2.webp","cell":[215,259],"cells":4,"anchor":[86,216],"bodyH":210,"bases":{"r410/mobs/m054.webp":{"bodyH":218,"bottom":306,"footX":131.2}},"kind":"aim"},"RA-07":{"path":"assets/r1065/mobs/ra-07-gate-azure-afterimage-aim-r2.webp","cell":[198,250],"cells":4,"anchor":[100,208],"bodyH":202,"bases":{"r410/mobs/m040.webp":{"bodyH":208,"bottom":300,"footX":127.8}},"kind":"aim"}});
const BASE=new Map(),DEATH=new Map();for(const [id,s] of Object.entries(SHEETS))for(const [p,b] of Object.entries(s.bases))(s.kind==='death'?DEATH:BASE).set(p,{id,s,b});
const NORM_R2088=new Map();const norm=p=>{let s=NORM_R2088.get(p);if(s!==undefined)return s;s=String(p||'').split('?')[0].replace(/^.*?assets\//,'').replace(/^\.\//,'');if(typeof p==='string'){if(NORM_R2088.size>=4096)NORM_R2088.clear();NORM_R2088.set(p,s);}return s;};
const ready=p=>{try{return typeof readyImage==='function'&&readyImage(p)?.image?.naturalWidth>0;}catch(_){return false;}};
// R1283: 받는 중인 부탁만 겹치지 않게 막는다(끝나면 잊음) — 영웅 교체 뒤 R1281 이 시트를 놓으면 다음 공격·사망 때 다시 부탁할 수 있게(예전: 한 번 부탁하면 영영 다시 안 받음)
const asked=new Set();function want(p){if(asked.has(p))return;asked.add(p);const done=()=>asked.delete(p);try{if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).then(done,done);else done();}catch(_){done();}}
const covered=new WeakMap();const now=()=>{try{return typeof time==='number'?time:0;}catch(_){return 0;}};
const legacyRequests=new Map();
let legacy=null;
if(typeof fetch==='function')fetch('assets/sw0014/legacy-attack/index.json')
 .then(r=>r.ok?r.json():null).then(index=>{
  if(index?.frames===4&&index.actors)legacy=index;
 }).catch(fail);

// R109 draws walk/idle art throughout combat when an attack strip is missing.
// Use the actor's own contact drawing and R1226's phase captured before the draw wrappers.
function legacyFrame(e,base){
 if(!prefs.on||!(e?.hp>0)||!base||base.r1065Sheet)return base;
 const sheet=legacy?.actors[e.nativeId];
 if(!sheet)return base;
 const source=norm(base.path);
 const rect=base.assetFrame?.sourceRect;
 const own=sheet.basePaths.some(path=>norm(path)===source)||
  source===norm(sheet.contact.path)&&sheet.contact.rect.every((v,i)=>v===rect?.[i]);
 if(!own)return base;
 const im=typeof readyImage==='function'?readyImage(sheet.path)?.image:null;
 if(!im){
  const t=now(),last=legacyRequests.get(sheet.path);
  if(typeof ensureImages==='function'&&(last===undefined||t<last||t-last>=1.5)){
   legacyRequests.set(sheet.path,t);
   void Promise.resolve(ensureImages([sheet.path])).catch(fail);
  }
  return base;
 }
 const phase=window.__STORYWORLD_MOB_MOTION_R1226__?.attackPhase?.(e);
 if(!phase)return base;
 const [w,h]=legacy.cell,[x,y]=legacy.pivot,k=phase.cell;
 if(!Number.isInteger(k)||k<0||k>=legacy.frames||!(sheet.height>0)||
    im.naturalWidth!==w*legacy.frames||im.naturalHeight!==h)return base;
 const sourceRect=[k*w,0,w,h],vh=sheet.height;
 const flip=Number.isFinite(phase.angle)?Math.cos(phase.angle)-Math.sin(phase.angle)<0:!!base.flip;
 stats.legacyAttackFrames=(stats.legacyAttackFrames||0)+1;
 return {...base,path:sheet.path,flip,
  assetFrame:{sourceRect,pivot:[x,y],visibleHeight:vh,bakedFacing:'right'},
  sourceAlphaCore:sourceRect.slice(),normalizedFullRectangleExtents:[-x/vh,-y/vh,(w-x)/vh,(h-y)/vh],
  r1065LegacyAttack:true};
}
const realAtk=e=>!!(e&&e.attack&&!e.attack.r286Fake&&Number.isFinite(e.attack.elapsed));
function progress(e){const sh=e.attack.shape154||e.combatProfile?.attackShape||{},tot=Math.max(.2,(e.attack.castWindup150??sh.windup??.45)+(sh.active??.15)+(sh.recovery??.35));return Math.min(.999,Math.max(0,e.attack.elapsed/tot));}
function pick(e,base){const af=base&&base.assetFrame;if(!af)return null;const hit=BASE.get(norm(base.path));if(!hit)return null;if(hit.s.names&&!new RegExp(hit.s.names).test(String(e&&e.name||'')))return null;
 const sr=af.sourceRect;if(hit.b.rows&&Array.isArray(sr)&&!hit.b.rows.includes(Math.round(+sr[1]||0)))return null;return hit;}
const aimT=new WeakMap();
// 조준 시트(RA, 4칸): 손 올림 2칸을 한 번 → 유지 2칸 반복(Dots 제안 150/150/250/250ms, 게임 시간).
function aimK(e,n){const t=now();let t0=aimT.get(e);if(t0===undefined||t<t0){t0=t;aimT.set(e,t0);}const d=t-t0;return d<.15?0:d<.30?1:Math.min(n-1,2+(Math.floor((d-.30)/.25)%2));}
// 죽음 시트(CX-0115MD, kind:'death'): R462 15세 '어둠·재로 소멸' 동안 몸 그림 대신 이 6칸(휘청 2 → 무너짐 2 → 흩어짐 2).
//  사용자 2026-11-16 07:22Z "15세이용가선에서 너가최선으로적용" → 피·시체 없이(R1054), 그 몹 자기 그림으로 쓰러져 재·빛 조각으로 흩어진다. R462 의 어두운 연기·재 조각은 그대로 위에.
const DEATH_T=[0,.1,.22,.38,.58,.8];
// 바탕 경로로 먼저, 없으면 이름으로 찾는다 — R248·R290 이 ctx.drawImage 로 직접 그리는 몹은 R462 가 기억한 그림(엔진 원래 그림)과 살아 있을 때 화면 그림이 다르다.
//  크기는 R462 가 넘기는 몸 키(hPx)에 시트 첫 칸 몸 키를 맞춘다(visibleHeight = 시트 몸 키, pivot = 시트 발) → 바탕 그림 치수가 없어도 같은 키·같은 발 자리.
const DEATH_NAME=[[/^불길 속의 용/,'MD-21'],[/^이동문 공허잔영/,'MD-34'],[/^무명 검흔/,'MD-37'],[/^세뇌 신호 점액체/,'MD-41'],[/^반복된 추락의 인과 잔향/,'MD-66'],[/^기억 운반거미/,'MD-75'],
 [/^시간수문장 09/,'MD-46'],[/^시간수문장 08/,'MD-52'],[/^시간수문장 10/,'MD-53'],[/^시간수문장 28/,'MD-57'],[/^잠식된 소복 처녀/,'MD-85'],
 [/^소독등 타락천사/,'MD-05'],[/^강철 턱의 사이보그 개/,'MD-27'],[/^시간핵의 명령 파동/,'MD-44'],[/^재 나방/,'MD-72'],[/^암시장의 수상한 자/,'MD-08'],[/^약을 갈망하는 자/,'MD-09'],[/^부정의 잔영/,'MD-07'],[/^곰팡이와 오물 봉투/,'MD-12'],[/^붉은 하이힐 칼날/,'MD-16'],[/^분노의 사냥개/,'MD-22'],[/^걸어다니는 소형 로봇/,'MD-26'],[/^성벽 침식 봉인병/,'MD-30'],[/^검은기둥 주문사/,'MD-79'],[/^태엽 수집자/,'MD-25'],[/^외계 침공군/,'IV-01']];/* R1184: S-06 외계 침공군은 R248 이 직접 그려 경로가 안 잡힐 수 있어 이름으로도 */
// R1158(11-18 Dots 매시간 루프): CX-0115MD r1 MD-08 암시장의 수상한 자·MD-09 약을 갈망하는 자 사망 6칸(Dots REVIEW, 픽셀 수정 없음). 발은 r380 pivot 과 같은 자리.
// R1165(11-18 Dots 매시간 루프): CX-0115MD r1 ROUGH MD-15 붉은 커튼 마네킹·MD-17 붉은 날개 인물(M027 둘째 칸, 이름이 아니라 그림 경로로만)·MD-25 태엽 수집자 사망 6칸(scripts/r1165-md-deaths.py).
// R1166(11-18 Dots 매시간 루프): CX-0115MD r1 ROUGH MD-01 유령 환자(병원 원거리 R52 셋째 줄)·MD-03 가면 잡역부(병원 R51 앞모습 줄) 사망 6칸(scripts/r1166-md-deaths.py). 줄로만 고른다.
// R1111: 중간보스 강철 턱 개(극지 사이보그 개 그림)는 일반 강철 턱 개와 다른 시트(MD-29). 이름을 다듬기 전 원래 이름으로 먼저 본다.
const DEATH_NAME_RAW=[[/^중간보스 · 강철 턱의 사이보그 개/,'MD-29']];
// R1166: 아틀라스 한 장에 여러 인물·뒷모습 줄이 있는 그림(병원 R51·R52)은 bases.rows(살아 있는 칸 sourceRect y)로 그 줄일 때만 고른다. 칸을 모르면 고르지 않는다.
function deathRowOk(h,look){if(!h.b||!Array.isArray(h.b.rows))return true;const f=look&&look.frame,sr=f&&(f.assetFrame&&f.assetFrame.sourceRect||f.sourceRect);return Array.isArray(sr)&&sr.length>=4&&h.b.rows.includes(Math.round(+sr[1]||0));}
// R1182: 피격 4칸(R1156 표) 도중에 죽으면 R462 가 마지막으로 그린 피격 시트 경로를 넘긴다 → 그 시트의 own(살아 있는 원본) 경로로 다시 찾는다.
function hitOwn(p){try{const H=window.__STORYWORLD_MOB_HIT_R1156__&&window.__STORYWORLD_MOB_HIT_R1156__.sheets;if(!H)return null;const n=norm(p);for(const k in H){const h=H[k];if(h&&h.own&&norm(h.path)===n)return norm(h.own);}}catch(_){}return null;}
function deathHit(look){let h=DEATH.get(norm(look.path));if(!h){const o=hitOwn(look.path);if(o)h=DEATH.get(o);}if(h&&deathRowOk(h,look))return h;const raw=String(look.name||'').trim();for(const [re,id] of DEATH_NAME_RAW)if(re.test(raw)){const s=SHEETS[id];if(s)return {id,s,b:null};}const n=raw.replace(/^중간보스 · /,'').trim();for(const [re,id] of DEATH_NAME)if(re.test(n)){const s=SHEETS[id];if(s)return {id,s,b:null};}return null;}
function deathFrame(look,age){if(!prefs.on||!look||!Number.isFinite(+age)||age<0)return null;const hit=deathHit(look);if(!hit)return null;
 if(!ready(hit.s.path)){want(hit.s.path);stats.waiting++;return null;}
 let k=0;for(let i=0;i<DEATH_T.length;i++)if(age>=DEATH_T[i])k=i;if(hit.s.cells<6)k=Math.round(k*(hit.s.cells-1)/5);k=Math.min(hit.s.cells-1,k);
 const [W,H]=hit.s.cell,[PX,PY]=hit.s.anchor,vh=hit.s.bodyH,rect=[k*W,0,W,H],flip=!!(look.frame?look.frame.flip:look.flip);
 const f={path:hit.s.path,assetFrame:{sourceRect:rect,pivot:[PX,PY],visibleHeight:vh},sourceAlphaCore:rect.slice(),normalizedFullRectangleExtents:[-PX/vh,-PY/vh,(W-PX)/vh,(H-PY)/vh],flip,sourcePixelsEdited:false,r1065Sheet:hit.id};
 stats.deathFrames=(stats.deathFrames||0)+1;return {path:hit.s.path,frame:f,id:hit.id,cell:k};}
function deathWant(look){try{const hit=look&&deathHit(look);if(hit&&!ready(hit.s.path))want(hit.s.path);return !!hit;}catch(_){return false;}}
function geo(hit,base,k,flip){const af=base.assetFrame,bp=af.pivot,vh=+af.visibleHeight;if(!Array.isArray(bp)||!Number.isFinite(+bp[0])||!Number.isFinite(+bp[1])||!(vh>0))return null;
 const [W,H]=hit.s.cell,[PX,PY]=hit.s.anchor,r=hit.s.bodyH/hit.b.bodyH;if(!(r>0)||!Number.isFinite(r))return null;
 let px=PX+(bp[0]-hit.b.footX)*r,py=PY+(bp[1]-hit.b.bottom)*r;const nv=vh*r;if(![px,py,nv].every(Number.isFinite))return null;
 if(px<0||px>W||py<0||py>H){stats.clamped++;px=Math.min(W,Math.max(0,px));py=Math.min(H,Math.max(0,py));}
 const rect=[k*W,0,W,H];return {...base,path:hit.s.path,assetFrame:{...af,sourceRect:rect,pivot:[px,py],visibleHeight:nv},sourceAlphaCore:rect.slice(),
  normalizedFullRectangleExtents:[-px/nv,-py/nv,(W-px)/nv,(H-py)/nv],flip,sourcePixelsEdited:false,r1065Sheet:hit.id};}
const dseen=new WeakSet();
function frame(e,base){if(e&&typeof e==='object'&&!dseen.has(e)){dseen.add(e);try{const d=DEATH.get(norm(base?.path))||deathHit({path:base?.path,name:e.name});if(d&&!ready(d.s.path))want(d.s.path);}catch(_){}}/* 죽음 시트 미리 읽기(R1166: 줄 거르기 전 경로만으로 — 처음 본 칸이 다른 줄이어도 읽어 둠) */const hit=pick(e,base);if(!hit)return base;const aim=hit.s.kind==='aim';if(!aim&&!covered.has(e)){covered.set(e,hit.id);if(!ready(hit.s.path))want(hit.s.path);}/* 처음 볼 때 미리 읽기 — 첫 공격이 옛 걷기 칸으로 나가지 않게 */if(!prefs.on||!(e.hp>0))return base;
 let k=-1;if(aim){if(!realAtk(e)&&e.rangedWindup>0&&!e.attack){if(!ready(hit.s.path))want(hit.s.path);k=aimK(e,hit.s.cells);stats.aimFrames++;}else aimT.delete(e);}
 else if(realAtk(e)){k=Math.floor(progress(e)*hit.s.cells);stats.attackFrames++;}else if(e.rangedWindup>0&&!e.attack){k=1;stats.aimFrames++;}if(k<0)return base;
 const af=base.assetFrame,bp=af.pivot,vh=+af.visibleHeight;if(!Array.isArray(bp)||!Number.isFinite(+bp[0])||!Number.isFinite(+bp[1])||!(vh>0))return base;
 if(!ready(hit.s.path)){want(hit.s.path);stats.waiting++;return base;}
 const [W,H]=hit.s.cell,[PX,PY]=hit.s.anchor,r=hit.s.bodyH/hit.b.bodyH;if(!(r>0)||!Number.isFinite(r))return base;
 let px=PX+(bp[0]-hit.b.footX)*r,py=PY+(bp[1]-hit.b.bottom)*r;const nv=vh*r;if(![px,py,nv].every(Number.isFinite))return base;
 // 엔진 drawAssetFrame3 는 pivot 이 칸 밖이면 그리기를 거절하고 시트 전체를 그린다 → 칸 안으로(아래 여백 20% 를 두고 짜서 보통은 안 걸림)
 if(px<0||px>W||py<0||py>H){stats.clamped++;px=Math.min(W,Math.max(0,px));py=Math.min(H,Math.max(0,py));}
 let flip=!!base.flip;try{const L=window.__STORYWORLD_ENEMY_FACE_R444__?.left?.(e);if(typeof L==='boolean')flip=L;}catch(_){}
 const rect=[k*W,0,W,H];stats.frames++;
 return {...base,path:hit.s.path,assetFrame:{...af,sourceRect:rect,pivot:[px,py],visibleHeight:nv},sourceAlphaCore:rect.slice(),
  normalizedFullRectangleExtents:[-px/nv,-py/nv,(W-px)/nv,(H-py)/nv],flip,sourcePixelsEdited:false,r1065Sheet:hit.id};}
let mine=null;
function install(){const S=window.__STORYWORLD_STORY_COMBAT_R54__;if(!S||typeof S.frameFor!=='function')return false;if(mine&&(S.frameFor===mine||window.__STORYWORLD_WRAP_OVER_R2089__?.get(S.frameFor)===mine/* R2089: R1464 가 바로 바깥에 선 것은 제자리다 */))return true;if(stats.installs>60)return false;
 const inner=S.frameFor;mine=function(e,f){const b=inner.call(this,e,f);try{const authored=frame(e,b);return authored!==b?authored:legacyFrame(e,b);}catch(err){fail(err);return b;}};
 window.__STORYWORLD_STORY_COMBAT_R54__=Object.freeze({...S,__r1065:true,frameFor:mine});stats.installs++;return true;}
install();try{setInterval(install,700);}catch(_){}
// R286 kindOf 는 그리기(frameFor) 전에 불려 3초 캐시된다 → 처음 보는 몹은 여기서 바탕 프레임을 한 번 물어 본다(몹마다 한 번).
// 지역을 막 만들 때(그림 공급자가 아직 목록을 못 읽음)는 바탕 경로가 달라 보일 수 있어 1초(게임 시간)마다 다시 물어 본다.
const probed=new WeakMap();
function covers(e){if(!prefs.on||!e)return false;if(covered.has(e))return true;const t=probed.get(e);if(t===undefined||Math.abs(now()-t)>=1){probed.set(e,now());try{const S=window.__STORYWORLD_STORY_COMBAT_R54__;if(S?.frameFor)S.frameFor(e,e.profile?.frames?.idle||null);}catch(err){fail(err);}}return covered.has(e);}
// R248(몹 고유 시트, r363·r248 그림)는 frameFor 를 거치지 않고 자기 시트(256×320, 발 128,300)를 직접 그린다 → 조준 시트가 있으면 그 한 번만 이 칸으로.
function r248Cell(hit,img,k){
 const [w,h]=hit.s.cell,[ax,ay]=hit.s.anchor,r=hit.b.bodyH/hit.s.bodyH;
 if(!(r>0)||!Number.isFinite(r))return null;
 return {img,sx:k*w,sy:0,w,h,dx:-ax+(hit.b.footX-128)/r,dy:-ay+(hit.b.bottom-300)/r,r,id:hit.id,cell:k};
}
function aimR248(e,p){if(!prefs.on||!e||!(e.hp>0)||realAtk(e)||!(e.rangedWindup>0)||e.attack)return null;const hit=BASE.get(norm(p));if(!hit||hit.s.kind!=='aim')return null;if(hit.s.names&&!new RegExp(hit.s.names).test(String(e.name||'')))return null;
 if(!ready(hit.s.path)){want(hit.s.path);stats.waiting++;return null;}let img=null;try{img=readyImage(hit.s.path).image;}catch(_){}if(!img)return null;
 const cell=r248Cell(hit,img,aimK(e,hit.s.cells));if(cell){stats.aimFrames++;stats.frames++;}
 return cell;}
// SW-0014: 걷기 줄이 원거리 시전 때 쓰이던 R248 몹은 등록된 공격 시트를 우선한다.
// 시트 준비 전에는 R1226이 같은 본체의 공격 줄을 쓴다.
const rangedRequests=new Map();
function rangedR248(e,p,sourceY,stage){
 if(!prefs.on||!(e?.hp>0)||!Number.isInteger(stage)||stage<0||stage>3)return null;
 const hit=pick(e,{path:p,assetFrame:{sourceRect:[0,sourceY,256,320]}});
 if(!hit||hit.s.kind==='aim')return null;
 const asset=hit.s.path,img=typeof readyImage==='function'?readyImage(asset)?.image:null;
 if(!img){
  const t=now(),last=rangedRequests.get(asset);
  if(last===undefined||t<last||t-last>=1.5){
   rangedRequests.set(asset,t);
   if(typeof ensureImages==='function')void Promise.resolve(ensureImages([asset])).catch(fail);
  }
  return null;
 }
 if(img.naturalWidth<hit.s.cell[0]*hit.s.cells||img.naturalHeight<hit.s.cell[1])return null;
 const cell=r248Cell(hit,img,Math.round(stage*(hit.s.cells-1)/3));
 if(cell){stats.attackFrames++;stats.frames++;}
 return cell;
}
function set(v){prefs={...prefs,...(v&&typeof v==='object'?v:{on:v!==false})};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}
window.__STORYWORLD_MOB_ATTACK_DOTS_R1065__=Object.freeze({revision:REV,set,install,covers,aimR248,rangedR248,deathFrame,deathWant,
 inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},sheets:JSON.parse(JSON.stringify(SHEETS)),lastError})});
})();
