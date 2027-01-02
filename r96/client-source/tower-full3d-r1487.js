// R1487 무한의 탑 '완전 3D' 시험판 — 사용자 2026-12-17 05:29Z "오버워치처럼 무한의탑은 완전 3d로 체험하고 싶긴한데 전환도 가능하지?",
//  05:30Z "기획부터해서 들어갈때 고르는걸로 해줘 그리고 일단은 완전 3d는 한공간과 한보스정도만 테스트로 구현해주고 상호작용및 최적화 및 버그없게".
//  기획서: /mnt/project-files/plans/tower-full3d-r1487-plan.md
//
//  · 고르기: 탑 층 싸움이 시작될 때(입장·층 넘김) 고르기 창 — [쿼터뷰] [완전 3D(시험판)] + '다음부터 묻지 않기'. 시험판 범위는 방 R1(Dots SW-TOWER01) + 발록 v4 한 종 —
//    발록이 아닌 층·저사양(탑이 2D 로 떨어진 층)·GPU 문맥 잃음이면 완전 3D 단추가 꺼진 채 이유를 보여 준다. 쿼터뷰로 싸우는 중에도 오른쪽 위 '완전 3D로' 단추, 완전 3D 에서는 V·일시정지 메뉴로 언제든 전환.
//    전환할 때 영웅·보스 자리(같은 방 좌표)와 체력 비율을 그대로 넘긴다.
//  · 끄기: localStorage storyworld.r1487.full3d=off (창도 단추도 없음). 기억한 선택 storyworld.r1487.towerView=ask|quarter|full3d. 주소 ?tower3d87=1 시험 입구(발록 층에서 바로 완전 3D), =0 끔.
//  · 화면: 엔진과 같은 three 렌더러·같은 WebGL 문맥에 따로 만든 장면과 원근 카메라를 그린다(새 문맥·새 렌더러 없음). 완전 3D 동안 엔진 tick·cameraTick·draw 를 건너뛰어
//    엔진은 멈추고(이중 렌더 없음) 엔진 화면 요소(HUD 캔버스·글자)는 감춘다. 나오면 모두 되돌린다.
//  · 카메라: 3인칭 어깨 시점(머리 뒤 4.2 m·오른쪽 0.55 m·시야 70°·위아래 −40°~+25°), 영웅→카메라 선분이 벽·기둥에 걸리면 그 앞으로 당기고 천장 5.6 m·방 경계 안에 둔다.
//  · 충돌: 쿼터뷰 탑과 같은 자료(Dots layout.json 충돌 상자 + R1 구조 표 기둥, tower-3d-r1431 의 순수 함수) → 전환해도 자리가 어긋나지 않는다. 원-상자 밀어내기(벽 따라 미끄러짐, 0.2 m 씩 나눠 터널 없음).
//  · 전투(시험판 수치): 영웅은 지금 영웅의 3D 모델(R1302/R1305 GLB, Idle·Walk·Attack). 근접은 조준 방향 부채꼴, 원거리는 조준점으로 날아가는 판. Q 스킬·Space 회피(무적 0.35초).
//    발록: 휘두르기·내려찍기·운석(바닥 원 = 발록 운석 예외)·뿌리 가시 일제 + 광폭화(30%: 크기 1.06·능력 1.66·초당 0.6% 재생). 보스 패턴 예고는 보스 발밑 E03(보스 예고 예외)만.
//    피해는 한 번에 최대체력 30% 상한. 이펙트는 아스트라 SW-ASTRA4 E 시트(프레임 애니메이션, 탑 오버레이 표 재사용) — 불투명도 최대 .666(R1475)·배경 ≤.35·캐릭터 40% 넘게 가리면 ≤.3·카메라 1.5 m 안 숨김.
//    영웅 공격 그림은 엔진과 같은 영웅 이펙트 그림(assets/vfx/heroes/<영웅>-a·q, 한 장 그림 — 프레임 시트 아님, 임시)을 크기·알파로 움직인다.
//  · 결과: 발록 처치 → 쿼터뷰로 돌아가 엔진 보스도 처치 처리(탑이 봉인문을 연다). 쓰러지면 탑을 나간다(쿼터뷰와 같음). 탑 안 저장·보상 규칙은 탑 오버레이 그대로.
//  · GPU 문맥 잃음·렌더러 교체·탑 밖으로 나감 → 즉시 쿼터뷰로 되돌리고 장면 자원을 모두 푼다. 층이 바뀌거나 탑을 나가면 GLB·텍스처·재질 해제.
//  · 미검증: 실제 GPU 화질·실기기 모바일·자연 플레이 체감(헤드리스 소프트웨어 렌더 검사만).
//  R1487k(사용자 2026-12-18 08:12Z "완전 3d에서 키보드만으로 플레이가능하게 숫자키이용해서 화면이나 시야 마우스사용안하고도 조절가능하게"):
//    숫자키 시점 — 5·6 좌우 돌리기 · 7·8 위·아래 보기 · 9·0 가까이·멀리(누르는 동안) · 3 보스 고정 시점 켜기/끄기(이 기기에 기억).
//    1·2·4(공격·블링크·고유기)는 R1487e 배치 그대로. 일시정지 메뉴는 1 계속·2 쿼터뷰·3 탑 나가기(Enter=계속), 고르기 창은 3 시험 층·0 '다음부터 묻지 않기'.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_FULL3D_R1487__)return;
const REV='R1487k-tower-full3d-keys-5-r1494b-r1505';
const fin=Number.isFinite,D2R=Math.PI/180,clamp=(v,a,b)=>v<a?a:v>b?b:v,fz=o=>Object.freeze(o);
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const SLR=()=>G(()=>{const S=window.__STORYWORLD_TOWER_SLAYER_R1813__;return S&&S.on()?S:null;},null);/* R1813 슬레이어 R 사방 검기·W 7초 검기(tower-slayer-r1813.js) */
const HFX=()=>G(()=>{const H=window.__STORYWORLD_TOWER_HEROFX_R1511__;return H&&H.on()?H:null;},null);/* R1511 영웅 이펙트 시트 표(tower-herofx-r1511.js) */
const stats={offers:0,enters:0,leaves:0,wins:0,losses:0,switches:0,glLost:0,disposed:0,errors:0,frames:0,loads:0,loadFails:0,heroHits:0,bossHits:0,fx:{}};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,400);};

// ───────── 순수 계산(r96/qa/r1487 CPU 검사가 직접 부른다) ─────────
const KEYS=fz({flag:'storyworld.r1487.full3d',view:'storyworld.r1487.towerView'});
function settings({flag,saved,url}={}){
 if(url==='0')return {enabled:false,remembered:'ask',test:false};
 if(url==='1')return {enabled:true,remembered:'full3d',test:true};
 return {enabled:flag!=='off',remembered:saved==='quarter'||saved==='full3d'?saved:'ask',test:false};}
// R3080(사용자 2026-12-26 '무한의탑쿼터뷰랑 3d 포탈 나눠서'): 들어온 입구가 정한 시점이 먼저, 도중에 단추로 바꿨으면 그것이 먼저. 입구를 거치지 않았으면(null) 예전처럼 기억한 선택·물어보기
const viewOf=({view,remembered,swapped}={})=>{const v=x=>x==='quarter'||x==='full3d'?x:null;return v(view)?v(swapped)||v(view):v(remembered)||'ask';};
const isTrialBoss=k=>/balrog/i.test(String(k||''));
// R1487d(사용자 12-17 14:16Z '시험 주소에서만 발록 직행'): 시험판 층 = 탑 명단에서 발록 차례+1(명단은 3D 표에서 만들어져 바뀔 수 있다)
function trialFloor(list){if(!Array.isArray(list))return 0;const i=list.findIndex(x=>x&&isTrialBoss(x.key));return i>=0?i+1:0;}
// 바로 가기 단추: 시험 주소(?tower3d87=1)일 때, 발록 아닌 층에서만(저사양·GPU 이유면 가도 못 켜니 없음)
// R1487e: 장면 재사용은 같은 렌더러·방·영웅일 때만(영웅을 바꾼 뒤 예전 영웅 모델이 남던 문제)
const sceneReuse=(a,b)=>!!(a&&b&&a.r===b.r&&a.room===b.room&&a.hero===b.hero&&a.boss===b.boss);
// 바닥 높이: 위에서 아래로 쏜 광선이 맞은 면(가까운 순) 중 위를 향하고(ny>.7) 발 닿는 높이(-.05~1.5 m)인 첫 면. 없으면 0.
const GROUND_MAX=1.5;
function groundPick(hits){if(!Array.isArray(hits))return 0;for(const h of hits){if(!h||!Number.isFinite(h.y)||!(h.ny>.7))continue;if(h.y>GROUND_MAX)continue;if(h.y<-.05)return 0;return Math.round(h.y*1000)/1000;}return 0;}
const easeGround=(cur,tgt,dt)=>dt>=.5||!Number.isFinite(cur)?tgt:cur+(tgt-cur)*(1-Math.exp(-dt*14));
// R1487e 키 통일: 쿼터뷰(R291) 배치와 같은 뜻 — 방향키 이동·A/J/1 공격·S/2 블링크(회피)·Q/4 고유기·V 시점·Esc 메뉴.
//  Space(쿼터뷰 반자동)·W/E/R(본편 기술)·D(공명방어)·F(EGO)는 완전 3D 에 같은 기능이 없어 아무 일도 하지 않는다.
// R1496(사용자 12-18): 조작 방식 두 가지.
//  kb(키보드만, 기본) = 쿼터뷰 R291 과 같은 글자 — 방향키 이동·A 공격·S 블링크·D 공명 방어(누르기)·Q 고유기·W/E/R(6/7/8) 기술·F EGO·V 시점·Esc 메뉴,
//     숫자키 시점 1 좌·2 우·3 위·4 아래·5 보스 고정 켜고 끄기·9·0 거리. 기본 보스 고정 켬.
//  mouse(마우스, 오버워치식) = WASD 이동·마우스 시점·좌클릭 공격·우클릭 공명 방어(누르기)·Shift 블링크·E 고유기·R·F·C 기술·Q 궁극(EGO)·V 시점·Esc. 5 보스 고정(기본 끔).
const CAM_NUM=Object.freeze({Digit1:'camL',Numpad1:'camL',Digit2:'camR',Numpad2:'camR',Digit3:'camU',Numpad3:'camU',Digit4:'camD',Numpad4:'camD',Digit5:'lock',Numpad5:'lock',Digit9:'zoomIn',Numpad9:'zoomIn',Digit0:'zoomOut',Numpad0:'zoomOut'});
const KEYMAPS=Object.freeze({
 kb:Object.freeze({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyA:'atk',KeyJ:'atk',KeyS:'dodge',KeyD:'guard',KeyQ:'skill',KeyW:'w',KeyE:'e',KeyR:'r',Digit6:'w',Numpad6:'w',Digit7:'e',Numpad7:'e',Digit8:'r',Numpad8:'r',KeyF:'ego',KeyV:'view',Escape:'pause',...CAM_NUM}),
 mouse:Object.freeze({KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',ShiftLeft:'dodge',ShiftRight:'dodge',KeyE:'skill',KeyR:'w',KeyF:'e',KeyC:'r',KeyQ:'ego',KeyV:'view',Escape:'pause',Digit5:'lock',Numpad5:'lock'})});
const PRESETS=Object.freeze(['kb','mouse']),CTRL_KEY='storyworld.r1496.ctrl';
const presetOf=v=>v==='mouse'?'mouse':'kb';
const KEYMAP=KEYMAPS.kb;
const KEY_BY_CHAR=Object.freeze({arrowup:'ArrowUp',arrowdown:'ArrowDown',arrowleft:'ArrowLeft',arrowright:'ArrowRight',a:'KeyA',j:'KeyJ',s:'KeyS',d:'KeyD',q:'KeyQ',w:'KeyW',e:'KeyE',r:'KeyR',f:'KeyF',c:'KeyC',v:'KeyV',shift:'ShiftLeft',escape:'Escape','1':'Digit1','2':'Digit2','3':'Digit3','4':'Digit4','5':'Digit5','6':'Digit6','7':'Digit7','8':'Digit8','9':'Digit9','0':'Digit0','ㅁ':'KeyA','ㄴ':'KeyS','ㅇ':'KeyD','ㅂ':'KeyQ','ㅈ':'KeyW','ㄷ':'KeyE','ㄱ':'KeyR','ㄹ':'KeyF','ㅊ':'KeyC','ㅍ':'KeyV','ㅓ':'KeyJ'});
const keyAction=(code,preset)=>{const m=KEYMAPS[presetOf(preset)];return Object.prototype.hasOwnProperty.call(m,code)?m[code]:null;};
const mouseAction=(button,preset)=>button===0?'atk':button===2?(presetOf(preset)==='mouse'?'guard':'skill'):null;
const lockDefault=(stored,preset)=>stored==='on'?true:stored==='off'?false:presetOf(preset)==='kb';
// R1496 난이도(무한생존 R1477 와 같은 이름): 보스가 주는 피해 배율·영웅이 주는 피해 배율
const DIFF3D=fz({easy:fz({boss:.75,hero:1.25}),normal:fz({boss:1,hero:1}),hard:fz({boss:1.25,hero:.85}),nightmare:fz({boss:1.5,hero:.7})});
const diff3d=n=>Object.prototype.hasOwnProperty.call(DIFF3D,n)?DIFF3D[n]:DIFF3D.normal;
// 방어율: 원거리 영웅은 더 맞고(1.25배), 근거리 영웅은 덜 맞음(0.8배). 근거리는 짧게(2.7 m) 붙어 싸움
const DEF=fz({melee:.8,ranged:1.25}),MELEE_REACH=2.7;
// 공명 방어(D 누르기 / 마우스 우클릭): 첫 0.2초 완벽 방어(피해 0·보스 움찔), 그 뒤 피해 30%, 최대 1.2초, 놓은 뒤 0.8초 대기, 지키는 동안 초당 최대체력 4% 회복
const GUARD=fz({perfect:.2,mul:.3,max:1.2,cd:.8,heal:.04,slow:.35});
const guardMul=t=>!fin(t)||t<0?1:t<GUARD.perfect?0:GUARD.mul;
// W·E·R·F 기술(쿼터뷰 글자와 같음). fx = 쓰는 그림(서로 다르게), range m, dmg = 보스 최대체력 비율
const SKILLS=fz({
 melee:fz({w:fz({name:'돌진 베기',cd:4,dmg:.03,range:2.6,fx:'E03',dash:4.2}),e:fz({name:'회전 베기',cd:7,dmg:.035,range:3,fx:'E11',spin:true}),r:fz({name:'지면 파동',cd:12,dmg:.05,range:6,fx:'E05',cone:50})}),
 ranged:fz({w:fz({name:'관통탄',cd:4,dmg:.03,range:30,fx:'hq',pierce:true}),e:fz({name:'부채꼴 연사',cd:7,dmg:.035,range:24,fx:'hs',fan:5}),r:fz({name:'낙하 폭격',cd:12,dmg:.05,range:20,fx:'E08',rain:true})}),
 ego:fz({name:'EGO 해방',cd:30,dmg:.08,range:5,fx:'E08'})});
// 걷기 동작 빠르기: 이동 속도에 맞춤(보폭 약 1.9 m/주기 기준), 1~2.4배
// R1496 기술 이펙트: nightglass-afterstrike(MIT, 사용자 12-18 참고 저장소) 절차적 3D 공격. 효과 +X 가 앞, 길이 5초 → rate 배 빠르게.
const NG_FX=fz({melee:fz({w:fz({id:'silk-reaver',set:'ii',scale:.5,rate:2.2,at:1.4}),e:fz({id:'split-second',set:'iii',scale:.45,rate:2.4,at:0}),r:fz({id:'fault-engine',set:'ii',scale:.5,rate:2,at:2.6})}),
 ranged:fz({w:fz({id:'choir-rail',set:'ii',scale:.7,rate:2.4,at:.6}),e:fz({id:'paper-tempest',set:'ii',scale:.55,rate:2.2,at:3}),r:fz({id:'crownfall',set:'iii',scale:.5,rate:2,aim:true})}),
 ego:fz({id:'thorn-rush',set:'ii',scale:.6,rate:2,at:.8})});
const ngYaw=yaw=>yaw+Math.PI/2,NG_MAX=4;
const walkRate=sp=>!(sp>0)?1:clamp(sp/2.1,1,2.4);
// 공격 중 이동 배율: 원거리는 쏘는 자세라 더 느리게(발 미끄러짐 줄임)
const moveSlow=k=>k==='ranged'?.25:.45;
const evCode=ev=>{const c=String(ev&&ev.code||'');if(c&&c!=='Unidentified')return c;return KEY_BY_CHAR[String(ev&&ev.key||'').toLowerCase()]||'';};
// R1487k 숫자키 시점(마우스 없이): 누르는 동안 초당 회전·기울기·거리. 부호는 마우스와 같음(오른쪽으로 돌리면 yaw 감소, 위로 보면 pitch 증가). 거리 2.4~6 m(휠과 같음)
const CAM_ACTS=fz(new Set(['camL','camR','camU','camD','zoomIn','zoomOut']));
const CAM_RATE=fz({yaw:2.2,pitch:1.1,zoom:3.2,dmin:2.4,dmax:6});
function camKeyStep(look,keys,dt){const L={yaw:look.yaw,pitch:look.pitch,dist:look.dist};if(!keys||!(dt>0))return L;dt=Math.min(dt,.1);const h=k=>keys.has?keys.has(k):!!keys[k];
 const sy=(h('camL')?1:0)-(h('camR')?1:0),sp=(h('camU')?1:0)-(h('camD')?1:0),sz=(h('zoomOut')?1:0)-(h('zoomIn')?1:0);
 if(sy)L.yaw=wrapAng(L.yaw+sy*CAM_RATE.yaw*dt);if(sp)L.pitch=clampPitch(L.pitch+sp*CAM_RATE.pitch*dt);if(sz)L.dist=clamp(L.dist+sz*CAM_RATE.zoom*dt,CAM_RATE.dmin,CAM_RATE.dmax);return L;}
// 보스 고정 시점: 영웅→보스 방향을 보고, 카메라 눈높이에서 보스 몸 가운데를 조준(원거리 영웅 탄이 보스로 감). 위아래는 −0.5~+0.12 rad 안.
// 보스와 0.35칸 안으로 겹치면 좌우는 그대로 둠(스쳐 지날 때 180° 홱 도는 것 막기)
const LOCK_NEAR=.35;
const CLOSE_MIN=1.2,closeShot=d=>fin(d)&&d<CAM_RATE.dmin?clamp((CAM_RATE.dmin-d)/(CAM_RATE.dmin-CLOSE_MIN),0,1):0;
// 벽에 막히면(free 0) 초근접을 풀고 예전 가장 가까운 거리로: 좁은 시야각인 채 카메라가 위로 들려 영웅이 화면 밖으로 나가던 것
const closeDist=(d,free)=>d<CAM_RATE.dmin?CAM_RATE.dmin+(d-CAM_RATE.dmin)*free:d;
function lockLook({hx,hz,bx,bz,eye,bmid,dist}){const dx=bx-hx,dz=bz-hz,d=Math.hypot(dx,dz);if(!fin(d))return null;const yaw=facingYaw(dx,dz);
 const p=Math.atan2((fin(bmid)?bmid:1.5)-(fin(eye)?eye:2.6),d+(fin(dist)?dist:4.2));return {yaw:d<LOCK_NEAR?null:yaw,pitch:clamp(p,-.5,.12)};}
function lockStep(look,tgt,dt){if(!tgt)return look;const k=1-Math.exp(-Math.max(0,dt)*6);const L={...look};if(tgt.yaw!=null)L.yaw=wrapAng(L.yaw+wrapAng(tgt.yaw-L.yaw)*k);L.pitch=clampPitch(L.pitch+(tgt.pitch-L.pitch)*k);return L;}
// 일시정지 메뉴 숫자키
const PAUSE_KEYS=fz({Digit1:'resume',Numpad1:'resume',Enter:'resume',NumpadEnter:'resume',Digit2:'quarter',Numpad2:'quarter',Digit3:'exit',Numpad3:'exit',Digit4:'ctrl',Numpad4:'ctrl'});
const pauseKey=code=>Object.prototype.hasOwnProperty.call(PAUSE_KEYS,code)?PAUSE_KEYS[code]:null;
const KEY_HINTS=fz({kb:'방향키 이동 · A 공격 · S 블링크 · D 공명<br>Q 고유기 · W·E·R 기술 · F EGO · V 쿼터뷰<br>시점 1좌 2우 3위 4아래 · 5 보스 고정 · Esc 메뉴',
 mouse:'WASD 이동 · 좌클릭 공격 · 우클릭 공명<br>Shift 블링크 · E 고유기 · R·F·C 기술 · Q EGO<br>5 보스 고정 · V 쿼터뷰 · Esc 메뉴(4 조작 바꾸기)'});
const KEY_HINT=KEY_HINTS.kb;
// R1500(실플레이 12-19): 고르기 창 안내가 R1487k 옛 숫자키(5·6 좌우…)로 남아 있었다 → 지금 조작 방식의 안내 그대로
const cardKeysHtml=()=>{const pr=preset();return '<p>완전 3D('+(pr==='mouse'?'마우스 방식':'키보드 방식')+'): '+KEY_HINTS[pr].replace(/<br>/g,' · ')+(pr==='mouse'?'':' (Esc 메뉴 4 = 마우스 방식)')+'</p>';};
const LOCK_KEY='storyworld.r1496.lock';
const EXIT_CONFIRM_S=2.5;
const canJump=(c,o,n)=>!!(c&&c.test&&o&&o.reason==='boss'&&n>0);
const trialHint=n=>n>0?'완전 3D 시험판은 '+n+'층 발록 방에서 켜집니다(그 층에서 고르기 창·「완전 3D로」 단추)':'';
// R1492(사용자 12-17 14:37Z "무한의탑 모든보스 쿼터뷰&완3D로 차근차근"): 보스를 묶음(10층씩)으로 켠다. 묶음 밖 층은 쿼터뷰.
const BATCHES=fz([fz(['r1410:violetAngel','r1410:firstComradeShade','r1410:twB08','r1410:blackPillar','r1338:balrog','r1410:twB11','r1382:lucifer','r1410:gate72','r1330:slothSentinel','r1330:crackedEcho']),
 /* R1492b 11~20층 */fz(['r1343:leviathan','r1330:kitchenOverseer','r1315:glutton','r1330:stageDirector','r1322c:seoyun','r1330:ledgerWatcher','r1330:mammon','r1410:twB12','r1410:twB06','r1410:flameKnight']),
 /* R1492c 21~30층 */fz(['r1322c:hotelChairman', 'r1410:computeCore', 'r1410:twB13', 'r1410:twB14', 'r1322:core', 'r1322:gateFrame', 'r1410:twB01', 'r1410:fallenKnight', 'r1410:twB15', 'r1410:restHarvester']),
 /* R1492d 31~40층 */fz(['r1410:twB02', 'r1410:greatGatekeeper02', 'r1410:greatGatekeeper04', 'r1410:greatGatekeeper05', 'r1410:oblivionGravekeeper', 'r1410:twB03', 'r1410:twB04', 'r1410:twB17', 'r1410:twB05', 'r1410:twB19']),
 /* R1492e 41~50층 */fz(['r1410:ledgerAuditor', 'r1410:twB20', 'r1410:twB21', 'r1410:blueExecutor', 'r1410:networkChorus', 'r1322c:cultivationManager', 'r1410:execCore', 'r1410:hanLian', 'r1410:baekion', 'r1410:cultLeader']),
 /* R4607 뒤에 더해진 층: 명단에는 있는데 묶음에 없어 쿼터뷰로만 열리던 셋(심사 2027-01-01) */fz(['r1330:corpseBodyguard','r1410:handoDevourer','r1410:handoReplica'])]);
const BATCH_SET=new Set(BATCHES.flat());
const inBatch=k=>BATCH_SET.has(String(k||''));
// 보스 GLB: 몹/보스 3D 오버레이가 내보내는 kinds 표(키 'rNNNN:종류' → window.__STORYWORLD_MOB3D_RNNNN__ 또는 __STORYWORLD_BOSS3D_RNNNN__). 발록은 v4 고정.
function bossGlbOf(key,W){const m=/^(r\d+[a-z]?):([A-Za-z0-9_]+)$/.exec(String(key||''));if(!m)return null;if(m[1]==='r1338'&&m[2]==='balrog')return BOSS_GLB;
 for(const pre of ['__STORYWORLD_MOB3D_','__STORYWORLD_BOSS3D_']){const A=W&&W[pre+m[1].toUpperCase()+'__'];const g=A&&A.kinds&&A.kinds[m[2]];if(typeof g==='string'&&/\.glb(\?|$)/.test(g))return g;}return null;}
// 동작 이름 짝짓기(보스마다 이름이 조금씩 다름): 없으면 비슷한 동작으로 대신
function clipMap(names){const L=Array.isArray(names)?names.filter(n=>typeof n==='string'):[];const f=re=>L.find(n=>re.test(n));const m={};
 const idle=f(/^idle$/i),walk=f(/^(walk|move|float)$/i),atk=f(/^attack$/i)||f(/^attack/i),a2=f(/^attack[ _]?(2|special)$/i)||f(/^special/i),cast=f(/^(cast|skill)$/i)||f(/^special/i)||f(/^attack[ _]?special$/i),hit=f(/^hit$/i),death=f(/^(death|die)$/i);
 if(idle)m.idle=idle;if(walk||idle)m.walk=walk||idle;if(atk)m.attack=atk;if(a2||atk)m.attack2=a2||atk;if(cast||atk)m.cast=cast||atk;if(hit)m.hit=hit;if(death)m.death=death;return m;}
const bossHeight=spec=>spec&&spec.mid?2.6:SIZE.boss;
function offer({enabled,towerActive,phase,bossKey,lowTier,glLost,hasGlb}={}){
 if(!enabled||!towerActive||phase!=='fight')return {show:false,full3d:false,reason:null};
 const reason=!inBatch(bossKey)||hasGlb===false?'boss':lowTier?'tier':glLost?'gpu':null;return {show:true,full3d:reason===null,reason};}
const REASON=fz({boss:'이 층 보스는 아직 완전 3D 모델이 없습니다 · 탑 명단 1~50층 보스는 모두 완전 3D 입니다',tier:'저사양 그래픽 단계라 쿼터뷰로만 그립니다 · 설정의 그래픽 단계를 \'높음\' 이상으로 바꾸면 완전 3D 를 고를 수 있습니다',gpu:'GPU 연결이 불안정해 쿼터뷰로만 그립니다'});
const PITCH=fz({min:-40*D2R,max:25*D2R});
const clampPitch=p=>fin(p)?clamp(p,PITCH.min,PITCH.max):0;
// yaw 0 = 북(−Z)을 봄, yaw 가 늘면 왼쪽(서)으로 돈다. pitch 음수 = 내려다봄
const forward=(yaw,pitch)=>{const cp=Math.cos(pitch);return {x:-Math.sin(yaw)*cp,y:Math.sin(pitch),z:-Math.cos(yaw)*cp};};
const rightOf=yaw=>({x:Math.cos(yaw),z:-Math.sin(yaw)});
function orbit(t,yaw,pitch,dist,shoulder){const d=forward(yaw,pitch),r=rightOf(yaw),s=fin(shoulder)?shoulder:0;return {x:t.x-d.x*dist+r.x*s,y:t.y-d.y*dist,z:t.z-d.z*dist+r.z*s};}
const facingYaw=(dx,dz)=>Math.atan2(-dx,-dz);
// R1492f(7분야 심사 #1433·#1434): 보스가 영웅 바로 뒤 일직선에 서서 가려짐 → 첫 시작 때 영웅→보스 줄에서 옆(카메라 어깨 쪽=화면 오른쪽)으로 1.3 m 비킴.
//  거리는 그대로(줄을 돌려 비킴), 벽에 걸리면 반대쪽, 방 안(±half-1.6)으로.
const START_SIDE=1.3;
function bossStart(h,b){const dx=b.x-h.x,dz=b.z-h.z,l=Math.hypot(dx,dz),lim=ROOM.half-1.6,cl=v=>clamp(v,-lim,lim);
 if(!(l>1e-6))return {x:cl(b.x),z:cl(b.z)};const th=Math.asin(Math.min(1,START_SIDE/l)),base=facingYaw(dx,dz);let best=null;
 for(const sg of [-1,1]){const f=forward(base+sg*th,0),c={x:cl(h.x+f.x*l),z:cl(h.z+f.z*l)};const side=Math.abs((c.x-h.x)*dz-(c.z-h.z)*dx)/l,fit=Math.hypot(c.x-(h.x+f.x*l),c.z-(h.z+f.z*l));
  if(!best||fit<best.fit-.05||(Math.abs(fit-best.fit)<=.05&&side>best.side+.3))best={...c,fit,side};}
 return {x:best.x,z:best.z};}
// R1543 보스 GLB 의 빛 메시(fx-*: 빛 후광·찌르기 궤적)는 몸이 아니라 빛이다. 쿼터뷰(R1410 FX_ALPHA)와 같은 옅은 더하기 빛으로 그리고 테두리광·그림자에서 뺀다
//  (그대로 두면 가슴 앞의 새하얀 공·보라 쐐기 같은 불투명 도형이 된다).
const BOSS_FX=fz({test:/^fx-/i,alpha:.3});
function applyBossFx(T,obj){let n=0;if(!T||!obj)return 0;
 obj.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||!BOSS_FX.test.test(m.name||''))continue;
  m.transparent=true;m.opacity=BOSS_FX.alpha;m.blending=T.AdditiveBlending;m.depthWrite=false;m.alphaTest=0;m.userData.r1492Rim=true;m.needsUpdate=true;o.castShadow=o.receiveShadow=false;n++;}});return n;
}
// 보스 전용 테두리광: 방 조명은 그대로, 보스 재질에만 시선 가장자리 차가운 빛(어두운 보스가 어두운 방에 묻히지 않게).
const RIM=fz({color:0xb8c4ff,k:.62,pow:2.4});
function rimShader(frag){const inc='#include <emissivemap_fragment>';if(typeof frag!=='string'||frag.indexOf(inc)<0||/uR1492Rim/.test(frag))return frag;
 return frag.replace('void main()','uniform vec3 uR1492Rim;uniform float uR1492RimPow;\nvoid main()').replace(inc,inc+'\n{float rr=1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);totalEmissiveRadiance+=uR1492Rim*pow(rr,uR1492RimPow);}');}
// R1556: 방 한가운데 빛(pool)과 테두리광이 밝은 살결 보스(보라검천사 등)에 겹치면 1 을 넘겨 결이 다 사라진 흰 덩어리가 됐다 → 보스 재질만 밝은 쪽을 부드럽게 누른다(.45 아래는 그대로, 색조 유지)
function bossSoftClip(frag){const at='#include <tonemapping_fragment>';if(typeof frag!=='string'||frag.indexOf(at)<0||frag.indexOf('r1556 soft')>=0)return frag;
 return frag.replace(at,'/* r1556 soft */{float m=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));if(m>0.4)gl_FragColor.rgb*=(0.4+0.37*(1.0-exp((0.4-m)/1.5)))/m;}\n'+at);
}
function applyRim(T,obj){let n=0;if(!T||!obj)return 0;const col=new T.Color(RIM.color).multiplyScalar(RIM.k);if(obj.userData)obj.userData.r1558Rim={col,base:col.clone&&col.clone()};
 obj.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||m.userData.r1492Rim||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial))continue;
  m.userData.r1492Rim=true;const prev=m.onBeforeCompile;m.onBeforeCompile=function(sh,rd){if(prev)prev.call(this,sh,rd);sh.uniforms.uR1492Rim={value:col};sh.uniforms.uR1492RimPow={value:RIM.pow};sh.fragmentShader=bossSoftClip(rimShader(sh.fragmentShader));};
  const pk=m.customProgramCacheKey;m.customProgramCacheKey=function(){return (pk?pk.call(this):'')+'|r1492rim|r1556soft';};m.needsUpdate=true;n++;}});return n;}
const wrapAng=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI;};
const ROOM=fz({half:12,ceil:5.6,floor:.35,camBound:11.65,camMargin:.25,camMin:.6});
// 선분(a→b)이 상자(바닥 0 ~ 높이 h)에 처음 닿는 t(0~1), 안 닿으면 Infinity. a 가 상자 안이면 그 상자는 무시
function segBox(a,b,bx){const lo=[bx.min[0],0,bx.min[1]],hi=[bx.max[0],fin(bx.h)?bx.h:ROOM.ceil,bx.max[1]],A=[a.x,a.y,a.z],B=[b.x,b.y,b.z];let t0=0,t1=1;
 if(A[0]>lo[0]&&A[0]<hi[0]&&A[1]>lo[1]&&A[1]<hi[1]&&A[2]>lo[2]&&A[2]<hi[2])return Infinity;
 for(let i=0;i<3;i++){const d=B[i]-A[i];if(Math.abs(d)<1e-12){if(A[i]<lo[i]||A[i]>hi[i])return Infinity;continue;}let u=(lo[i]-A[i])/d,v=(hi[i]-A[i])/d;if(u>v){const s=u;u=v;v=s;}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return Infinity;}
 return t0;}
function camCollide(target,desired,boxes,opt={}){const margin=fin(opt.margin)?opt.margin:ROOM.camMargin,bound=fin(opt.bound)?opt.bound:ROOM.camBound,ceil=fin(opt.ceil)?opt.ceil:ROOM.ceil,min=fin(opt.min)?opt.min:ROOM.camMin;
 const dx=desired.x-target.x,dy=desired.y-target.y,dz=desired.z-target.z,len=Math.hypot(dx,dy,dz);if(!(len>1e-9))return {pos:{...desired},t:1};
 let t=1;for(const b of boxes||[]){const h=segBox(target,desired,b);if(h<t)t=h;}
 for(const [p,d] of [[target.x,dx],[target.z,dz]]){if(Math.abs(d)<1e-12)continue;const lim=d>0?bound:-bound;const u=(lim-p)/d;if(u>=0&&u<t)t=u;}
 if(t<1)t=Math.max(Math.min(t,1)-margin/len,Math.min(t,min/len),0);
 /* 올려다보면(pitch +) 궤도가 바닥 밑으로 내려가 화면이 까매졌다 → 바닥 0.35 m 에서 영웅 쪽으로 당긴다(벽 여유 계산 뒤, 최소 거리보다 우선) */
 const floor=fin(opt.floor)?opt.floor:ROOM.floor;if(dy<0&&target.y+dy*t<floor){t=Math.max(0,(floor-target.y)/dy);}
 const pos={x:target.x+dx*t,y:Math.min(target.y+dy*t,ceil),z:target.z+dz*t};return {pos,t};}
// 벽에 몰려 카메라가 영웅에 붙을 때(심사): 거리 d(영웅 눈높이 기준 수평)가 2.2 m 아래로 줄면 카메라를 위로 올리고(최대 1.2 m, 0.6 m 에서) 시야를 넓혀(최대 +10°) 영웅이 화면을 덮지 않게
function closeLift(d){if(!fin(d)||d>=2.2)return {up:0,fov:0};const k=clamp((2.2-d)/1.6,0,1);return {up:1.2*k,fov:10*k};}
// R1556: 그때 영웅 발 앞을 내려다보는 시선(R1500) 때문에 보스 머리와 상체가 화면 위로 잘렸다 → 영웅 가슴이 화면 아래 끝(NDC −.92)에 걸릴 때까지만 고개를 들어 보스 꼭대기를 체력바 아래(NDC .6)로 들인다.
//  near = 내려다보는 시선 각(rad), 결과는 near 보다 더 숙이지 않는다
function wallPitch({near,camY,chestY,heroD,topY,bossD,fov}){if(![near,camY,chestY,heroD,topY,bossD,fov].every(fin)||!(bossD>.05))return near;const h=Math.tan(fov/2);
 const forBoss=Math.atan2(topY-camY,bossD)-Math.atan(.6*h),forHero=Math.atan2(chestY-camY,Math.max(.05,heroD))+Math.atan(.92*h);return Math.max(near,Math.min(forBoss,forHero,.3));
}
// R1556: 뒷벽에 몰리면 카메라가 뒷문(D01, 두께 약 .4 m) 속에 들어가 문 안쪽 면이 검은 띠로 화면을 가리고 영웅까지 지웠다 → 올라간 만큼 가까운 자르기 면을 .5 m 로 늘려 문을 지나쳐 본다
const camNear=lift=>.08+.42*clamp((fin(lift)?lift:0)/.4,0,1);
// 자르기만으로는 문 아래쪽이 영웅을 계속 가린다 → 카메라가 뒷문 속·뒤에 있는 동안만 뒷문을 감춘다(시선은 방 안쪽이라 빈자리는 안 보임)
const doorBlocks=c=>c.z>11.3&&Math.abs(c.x)<2.4;
// R1556(2차 심사 '뒷벽에서 영웅이 화면 아래에 반쯤 잘린다'): 벽 앞에서 카메라를 당기고 위에서 내려다보는 대신, 카메라가 넘어간 쪽 벽만 걷고(무대 단면) 벽 밖으로 물러난다.
//  한계 14.2 m = 바닥 끝(12 m)이 아직 화면 아래로 빠지는 자리. 방 안쪽 기둥은 예전처럼 카메라를 막는다. 이동 충돌은 R.boxes 그대로.
const CAM_OUT=14.2;
// 구석에서는 두 쪽으로 함께 물러나 바닥 모서리 밖 빈 어둠이 넓게 보였다 → 두 축이 다 바깥(10 m~12 m)일수록 한계를 12.7 m 까지 줄인다(이어지게)
const outBound=p=>CAM_OUT-1.5*clamp((Math.min(Math.abs(p.x),Math.abs(p.z))-10)/2,0,1);
const cutSides=c=>({N:c.z<-10.3,S:c.z>11.2,E:c.x>11.2,W:c.x<-11.2});
const openBoxes=L=>(L||[]).filter(b=>!(b.min[1]>=11||b.max[1]<=-10.3||b.min[0]>=11||b.max[0]<=-11));
function wallSide(name){const n=String(name||'');let m=/^([NSEW])_/.exec(n);if(m)return m[1];if(/^D01/.test(n))return 'S';if(/^(?:D02|NorthLintel)/.test(n))return 'N';
 m=/^corner_(-?)\d+_(-?)\d+/.exec(n);return m?(m[2]?'N':'S')+(m[1]?'W':'E'):'';
}
// R1558(3차 심사 '구석에서 안쪽 기둥이 보스를 거의 다 가린다'): 카메라 c 와 보스 b 를 잇는 선에서 w 안에 서 있는 기둥·사슬 p 만 비쳐 보이게 한다. 이동 충돌·카메라 충돌은 그대로.
const SEE_A=.16;
function between(c,b,p,w){if(!c||!b||!p||![c.x,c.z,b.x,b.z,p.x,p.z].every(Number.isFinite))return false;const dx=b.x-c.x,dz=b.z-c.z,L=dx*dx+dz*dz;if(!(L>1e-6))return false;
 const t=((p.x-c.x)*dx+(p.z-c.z)*dz)/L;if(!(t>0&&t<1))return false;return Math.hypot(p.x-c.x-dx*t,p.z-c.z-dz*t)<=w;
}
// 물러난 카메라에서는 영웅이 보스와 한 줄로 겹친다 → 물러난 만큼 어깨 너머로 비켜 선다(.55 → 최대 1.5 m)
const shoulder=c=>.55+.95*clamp((Math.max(Math.abs(c.x),Math.abs(c.z))-10.3)/2.4,0,1);
// 비켜 선 만큼 시선을 보스 쪽으로 조금 돌린다: 보스 자리(영웅 앞 D)에서 조준선이 방 안과 똑같이 .55 m 옆을 지난다(쏘기 판정이 달라지지 않게)
function turnIn(f,r,sho,D,back){const h=Math.hypot(f.x,f.z)||1,a=Math.atan2(sho-.55,D+back),c=Math.cos(a),s=Math.sin(a);return {x:f.x*c-r.x*h*s,y:f.y,z:f.z*c-r.z*h*s};
}
// 벽등 같은 벽 꾸밈은 붙어 있는 벽과 함께 걷는다(벽만 걷으면 불꽃이 허공에 떠 보였다)
const dressSide=p=>p.z<-10.6?'N':p.z>10.6?'S':p.x<-10.6?'W':p.x>10.6?'E':'';
// 화로 불꽃·불무리·불빛 밝기(보스보다 먼저 눈에 띄지 않게)
const FIRE_DIM=.85;
// 빛나는 유리 판(45층 등)은 불꽃보다 넓고 불무리와 겹쳐 새하얘지므로 둘 다 더 낮춘다. 바닥 문양·돌은 그대로
const dressDim=(m,name,add)=>!m||!m.color||/floor_|pool/.test(name)?1:m.isMeshBasicMaterial&&m.transparent&&m.blending!==add&&m.opacity<.6?.62:m.blending===add&&!/brazier|lamp|sconce|door/.test(name)?.5:m.blending===add||/flame|core/.test(name)?FIRE_DIM:1;
// 물러난 카메라(어깨 너머 거리 sho)에서는 보스가 멀고 어둡다 → 보스 테두리빛만 최대 1.8배
const rimBoost=sho=>1+.8*clamp(((sho||.55)-.55)/.95,0,1);
// 그때 영웅 몸 알파: 1.1 m 안이면 0.2(R1369 몸 위 겹침 ≤0.3 보다 낮게)
const heroAlpha=d=>fin(d)&&d<1.1?.2:1;
// 방 꾸밈: 쿼터뷰 탑 꾸밈(r1431-tower-extra) 가운데 바닥 밑 층·사슬은 뺀다(1인칭 높이에선 안 보이거나 그리기 호출만 늘림)
const dressKeep=n=>/^r1431:/.test(String(n||''))&&!/^r1431:(lower_|chain)/.test(String(n));
// 타격 이펙트(심사): 시트 키 — 영웅 적중 파열 E05, 발록 휘두름 호 E01, 내려찍기 착지 E02(+파열 E05)
const HIT_FX=fz({heroHit:'E05',swing:'E01',slamLand:'E02',slamBurst:'E05',flash:'flare'});
// 사용자 12-17 07:37Z '적중 이펙트 개선': 먹색 E05 는 발록 검붉은 몸 위에서 약하다 → 영웅 적중에만 밝은 가산 섬광(기존 자산 slash-flare)을 0.14초 겹친다.
//  알파 = R1369 적중 규칙: 첫 0.1초 0.6 → 0.25, 그 뒤 0 까지
const FLARE_URL='assets/vfx/slash-flare.webp',FLASH=fz({dur:.14,peak:.6});
function flashAlpha(age){if(!fin(age)||age<0||age>=FLASH.dur)return 0;if(age<.1)return FLASH.peak-(FLASH.peak-.25)*(age/.1);return .25*(1-(age-.1)/(FLASH.dur-.1));}
// 이동 방향: 키(f·b·l·r 0/1) 또는 모바일 스틱(jx 오른쪽+, jy 화면 아래+). 카메라 yaw 기준 월드 방향. 키는 길이 1, 스틱은 크기 유지(최대 1)
function moveDir(inp,yaw){let fw,st;if(inp&&(fin(inp.jx)||fin(inp.jy))){st=fin(inp.jx)?inp.jx:0;fw=fin(inp.jy)?-inp.jy:0;const m=Math.hypot(st,fw);if(m>1){st/=m;fw/=m;}}
 else{fw=((inp&&inp.f)?1:0)-((inp&&inp.b)?1:0);st=((inp&&inp.r)?1:0)-((inp&&inp.l)?1:0);const m=Math.hypot(st,fw);if(m>0){st/=m;fw/=m;}}
 if(!fw&&!st)return {x:0,z:0};const f={x:-Math.sin(yaw),z:-Math.cos(yaw)},r=rightOf(yaw);return {x:r.x*st+f.x*fw,z:r.z*st+f.z*fw};}
// 원(반지름 r)을 상자·다른 원에서 밀어낸다. 이동은 0.2 m 씩 나눠(빠른 이동도 벽을 건너뛰지 않음) 매번 밀어냄. 마지막에 방 경계 안
function pushOut(p,r,boxes,circles){for(let it=0;it<3;it++){let moved=false;
  for(const b of boxes){const cx=clamp(p.x,b.min[0],b.max[0]),cz=clamp(p.z,b.min[1],b.max[1]),dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;
   if(d2>=r*r)continue;moved=true;if(d2>1e-12){const d=Math.sqrt(d2),k=(r-d)/d;p.x+=dx*k;p.z+=dz*k;}
   else{const l=p.x-b.min[0],R=b.max[0]-p.x,u=p.z-b.min[1],D=b.max[1]-p.z,m=Math.min(l,R,u,D);if(m===l)p.x=b.min[0]-r;else if(m===R)p.x=b.max[0]+r;else if(m===u)p.z=b.min[1]-r;else p.z=b.max[1]+r;}}
  for(const c of circles||[]){if(!c||!fin(c.x)||!fin(c.z))continue;const dx=p.x-c.x,dz=p.z-c.z,rr=r+(c.r||0),d2=dx*dx+dz*dz;if(d2>=rr*rr)continue;moved=true;const d=Math.sqrt(d2)||1e-6,k=(rr-d)/d;if(d2>1e-12){p.x+=dx*k;p.z+=dz*k;}else p.x+=rr;}
  if(!moved)break;}
 const lim=ROOM.half-r;p.x=clamp(p.x,-lim,lim);p.z=clamp(p.z,-lim,lim);return p;}
function slide(pos,delta,r,boxes,circles){const p={x:pos.x,z:pos.z};if(!delta||!fin(delta.x)||!fin(delta.z)||!fin(p.x)||!fin(p.z))return p;
 const len=Math.hypot(delta.x,delta.z),n=Math.max(1,Math.ceil(len/.2));for(let i=0;i<n;i++){p.x+=delta.x/n;p.z+=delta.z/n;pushOut(p,r,boxes||[],circles);}return p;}
function inArc(ax,az,yaw,range,arcDeg,tx,tz,tr){const dx=tx-ax,dz=tz-az,d=Math.hypot(dx,dz);if(!fin(d)||d-(tr||0)>range)return false;if(d<1e-6)return true;return Math.abs(wrapAng(facingYaw(dx,dz)-yaw))<=arcDeg*D2R/2;}
// 발록 행동 고르기: rnd 는 0~1 난수(검사에서 고정)
function bossPick({dist,ready,rnd}){const R=ready||{},u=fin(rnd)?rnd:.5;if(!fin(dist))return 'chase';
 if(dist<=3.4&&R.slam&&u<.35)return 'slam';if(dist<=4.2&&R.swing)return 'swing';if(dist<=4.2&&R.slam)return 'slam';
 if(dist>5&&R.meteor&&u<.5)return 'meteor';if(dist>5&&R.volley)return 'volley';if(dist>5&&R.meteor)return 'meteor';return 'chase';}
const ENRAGE=fz({at:.3,size:1.06,mul:1.66,regen:.006});
const enraged=(ratio,was)=>!!was||(fin(ratio)&&ratio<ENRAGE.at);
const HIT_CAP=.3,capHit=(dmg,max)=>!fin(dmg)||dmg<=0||!fin(max)?0:Math.min(dmg,HIT_CAP*max);
// 피해(시험판): 보스 → 영웅 최대체력 비율, 영웅 → 보스 최대체력 비율
const BOSS_DMG=fz({swing:.14,slam:.17,meteor:.11,thorn:.06});
const HERO_DMG=fz({melee:.012,shot:.009,skill:.05});
const BOSS_PAT=fz({swing:fz({wind:.55,rec:.6,cd:2.2,range:4.6,arc:120}),slam:fz({wind:.8,rec:.8,cd:6,r:3.6}),meteor:fz({wind:.45,rec:.6,cd:9,n:3,delay:1.1,r:2}),volley:fz({wind:.6,rec:.5,cd:7,n:5,spread:24,speed:9,life:2.4})});
const toEngine=(p,c)=>({x:c.x+p.x,y:c.y+p.z});
const fromEngine=(e,c)=>({x:e.x-c.x,z:e.y-c.y});
const hpSync=(ratio,max)=>!fin(ratio)?max:clamp(ratio,0,1)*max;
// 보스 받는 피해 초당 상한(무한생존·탑과 같은 6%/1초 미끄럼 창). hits 배열에 {t,d} 를 쌓고 이번에 실제로 깎을 비율을 돌려준다.
const BOSS_DPS={cap:.06,win:1};
// R1501(사용자 12-19 "쉽게"): 완전 3D 전용 쉽게 배율. 원래 표·난이도 배율(보통 1)·초당 상한은 그대로 두고 실제 피해에만 곱한다.
//  보통 근거리: 보스 휘두르기 14% → 7%(15타), 영웅 근접 1.2% → 3%(약 34타). 난이도·광폭화·방어율 차이는 그대로.
/* R3020: 기술 단계(R663) — 단계마다 피해·범위 +8%, 1단계는 예전 값 그대로 */
const Q3D=fz({dmg:HERO_DMG.skill,range:4.2}),rankSkill=(S,r)=>{r=Math.min(7,Math.floor(+r)||1);if(!(r>1))return S;const m=1+.08*(r-1);return {...S,dmg:S.dmg*m,range:S.range*m};};
const EASE3D=fz({boss:.5,hero:2.5});
const heroTake=(frac,o)=>{const q=o||{},df=q.diff||{boss:1},mul=(q.enr?ENRAGE.mul:1)*df.boss*(DEF[q.kind]||1)*(q.gm==null?1:q.gm);return !fin(frac)||frac<=0?0:capHit(frac*EASE3D.boss*mul,1);};
const bossTake=(frac,df)=>!fin(frac)||frac<=0?0:frac*EASE3D.hero*((df&&df.hero)||1);
function dpsTake(hits,now,want,k=selfCap()){if(!(want>0)||!fin(now))return 0;while(hits.length&&hits[0].t<=now-BOSS_DPS.win)hits.shift();let used=0;for(const h of hits)used+=h.d;const d=Math.min(want,Math.max(0,BOSS_DPS.cap*k-used));if(d>1e-9)hits.push({t:now,d});return d>1e-9?d:0;}
/* R2100: 여러 번 나눠 맞는 기술(R1813 슬레이어 R)은 고정 6% 가 아니라 지금 회복도로 좁아진 상한에 맞춰 나눈다. 안 그러면 뒤 파동이 0 이 된다 */
BOSS_DPS.now=()=>BOSS_DPS.cap*selfCap();
const FX_MAX=.666;
function fxAlpha(role,age,overlap,base){let a;if(role==='hazard')a=FX_MAX;else if(role==='hit')a=age<.1?.6:.25;else if(role==='bg')a=Math.min(.35,fin(base)?base:.35);else a=Math.min(FX_MAX,fin(base)?base:.9);
 if((role==='air'||role==='hit'&&age>=.1)&&overlap>.4)a=Math.min(a,.3);return a;}
const nearFade=d=>!fin(d)?1:d<1.5?0:d<3.5?(d-1.5)/2:1;
const HEROES3D=fz(['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner','persona','ego']);
const MELEE=new Set(['hwando','slayer','lauren','ego','persona','neon']);
function heroKind(id,def){if(def&&typeof def==='object'){if(def.melee)return 'melee';if(fin(def.range))return def.range<=4?'melee':'ranged';}return MELEE.has(id)||!HEROES3D.includes(id)?'melee':'ranged';}
const heroGlb=id=>id==='hwando'||!HEROES3D.includes(id)?'assets/r1302/hwando-3d.glb':'assets/r1305/'+id+'-3d.glb';
// R1494(사용자 12-18 08:12Z "완전 3d에서 페르소나영웅으로 플레이했는데 라우렌이 나오는문제,모든영웅버그 조사개선"):
//  페르소나·EGO 는 player.hero 값이 아니라 '형상'이다(쿼터뷰 3D R1302 heroKey 와 같은 규칙) — 페르소나 = lauren + personaHeroR1113, EGO = hwando + egoSovereignR1046(R1046 formActive).
//  예전엔 player.hero 만 봐서 페르소나 → 라우렌 모델·이름, EGO → 환도 모델·이름으로 나왔다. 판정·수치는 형상의 바탕 영웅(라우렌·환도) 그대로.
const FORM_BASE=fz({persona:'lauren',ego:'hwando'}),FORM_NAME=fz({persona:'페르소나',ego:'EGO'});
function heroForm(p,W){if(!p||typeof p!=='object')return 'hwando';const h=typeof p.hero==='string'&&p.hero?p.hero:'hwando';
 if(h==='lauren'&&p.personaHeroR1113===true)return 'persona';
 if(h==='hwando'&&p.egoSovereignR1046===true&&G(()=>W.__STORYWORLD_EGO_SOVEREIGN_R1046__.formActive(),true)!==false)return 'ego';return h;}
const heroBase=id=>FORM_BASE[id]||id;
// 영웅 공격 그림: 영웅마다 제 그림(윤서하도 제 것 — 예전엔 환도 흰 베기로 나감). EGO 는 환도 그림, 페르소나는 라우렌 그림을 R1113 과 같은 언주 붉은빛으로 돌려 쓴다.
const FX_HEROES=fz(['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner']);
const FX_TINT=fz({persona:'hue-rotate(100deg) saturate(1.5) brightness(.78) contrast(1.15)'});
function heroFxUrls(id){const b=heroBase(id),n=FX_HEROES.includes(b)?b:'hwando';return {flare:FLARE_URL,ha:'assets/vfx/heroes/'+n+'-a.webp',hq:'assets/vfx/heroes/'+n+'-q.webp',hs:n==='gunner'?'assets/vfx/heroes/gunner-laser-bullet.webp':'assets/vfx/heroes/'+n+'-a.webp'};}
const heroFxTint=(id,key)=>key!=='flare'&&FX_TINT[id]||'';
const BOSS_GLB='assets/r1338/SW-R1338_balrog_v4.glb',ROOM_GLB='assets/r1431/SW-TOWER01_room_assembled.glb',LAYOUT_URL='assets/r1431/SW-TOWER01_layout.json';
const SIZE=fz({hero:1.75,boss:3.1,heroR:.4,bossR:1.15});
// 충돌 상자: 탑 오버레이의 해석(layout.json → 상자, R1 구조 표 기둥)을 그대로. layout 이 없으면 임시판 모듈 상자, 탑 오버레이도 없으면 네 벽
function arenaBoxes(TW,layout){let out=[];
 try{if(TW&&layout&&typeof TW.collisionFromLayout==='function'){out=TW.collisionFromLayout(layout);if(typeof TW.structBoxes==='function')out=TW.structBoxes('R1',out);}
  else if(TW&&typeof TW.modules==='function'&&typeof TW.collisionOf==='function'){out=TW.collisionOf(TW.modules({low:[],room:'R1'}));}}catch(_){out=[];}
 out=(out||[]).filter(b=>b&&Array.isArray(b.min)&&Array.isArray(b.max)&&[b.min[0],b.min[1],b.max[0],b.max[1]].every(fin)&&!(fin(b.h)&&b.h<.05));
 if(!out.length){const H=ROOM.half,T=.4;out=[{name:'N',min:[-H,-H],max:[H,-H+T],h:6},{name:'S',min:[-H,H-T],max:[H,H],h:6},{name:'W',min:[-H,-H],max:[-H+T,H],h:6},{name:'E',min:[H-T,-H],max:[H,H],h:6}];}
 return out.map(b=>({name:String(b.name||''),min:[b.min[0],b.min[1]],max:[b.max[0],b.max[1]],h:fin(b.h)?b.h:6,seal:!!b.seal}));}

// R1738 터치 단추(휴대폰 가로): 예전엔 스킬 하나·공격·회피뿐이라 공명·기술1~3·EGO 를 쓸 수 없었고, 화면을 한 번 끌면 풀리는 보스 고정도 되돌릴 단추가 없었다.
//  [입력, 글, 오른쪽에서, 아래에서(단추 가운데), 지름] — 엄지가 닿는 공격 단추를 가운데 두고 안쪽 고리(반지름 92) 셋, 바깥 고리(156) 넷.
const PAD=fz([['atk','공격',42,42,84],['dodge','회피',134,50,56],['skill','고유기술',107,107,56],['guard','공명',50,134,56],['w','기술1',197,64,56],['e','기술2',176,122,56],['r','기술3',134,168,56],['ego','EGO',77,194,56]].map(fz));
const PAD_ICON=fz({atk:'#attackIcon',dodge:'#blinkIcon',guard:'#guardIcon',skill:'#specialIcon',w:'#story-wer-w img',e:'#story-wer-e img',r:'#story-wer-r img',ego:'#egoIcon'});/* 본편 아래 칸의 스킬 그림(영웅마다 다름) */
// 재사용 대기 칸: 덮개 높이와 남은 초(1초 이하는 숫자 없이 덮개만 — 회피처럼 짧은 것에 숫자가 깜박이지 않게)
function cdView(v,full){if(!(v>0)||!(full>0))return{h:'0',n:''};return{h:Math.round(clamp(v/full,0,1)*100)+'%',n:v>1?String(Math.ceil(v)):''};}
const PAD_MIN=.06;/* 짧게 톡 누른 공격·공명이 한 장면 사이에 사라지지 않게 이만큼은 누른 것으로 본다(초) */
// 손가락마다 따로 기억한다: 예전엔 어느 손가락이든 떼면(스틱을 놓아도) 공격이 멎었다.
function padDown(I,k,id){if(!PAD.some(q=>q[0]===k))return false;(I.pad=I.pad||new Map()).set(id,k);if(k==='atk'||k==='guard'){I[k]=true;if(I.padOff)delete I.padOff[k];}else I[k]=true;return true;}
function padUp(I,id,t){const M=I.pad,k=M&&M.get(id);if(!k)return null;M.delete(id);if((k==='atk'||k==='guard')&&![...M.values()].includes(k))(I.padOff=I.padOff||{})[k]=t+PAD_MIN;return k;}
function padTick(I,t){const o=I.padOff;if(!o)return;for(const k of ['atk','guard'])if(o[k]!=null&&t>=o[k]){delete o[k];I[k]=k==='atk'?!!I.katk:!!I.mguard;}}
// R3375 키보드·마우스: 전투 계산은 장면마다 '지금 눌려 있나'만 읽는다 → 장면 사이에 눌렀다 떼면 사라졌다(초당 23장에서 0.02초 톡이 20번 중 9번만 나감).
//  누른 뒤 게임 시간이 아직 흐르지 않았으면(한 번도 안 읽혔으면) 다음 한 장면까지만 누른 것으로 둔다. 이미 읽힌 누름은 떼는 즉시 멈춘다. keep = 다른 쪽(A 키·클릭)이 아직 누르고 있음
function tapDown(I,k,t){if(!I[k])(I.tap=I.tap||{})[k]=t;I[k]=true;if(I.padOff)delete I.padOff[k];}
function tapUp(I,k,t,keep){if(!keep&&I[k]&&I.tap&&I.tap[k]===t)(I.padOff=I.padOff||{})[k]=t+1e-6;else I[k]=!!keep;}
const pure=fz({PAD,PAD_ICON,cdView,PAD_MIN,padDown,padUp,padTick,tapDown,tapUp,ngCap,KEYS,settings,viewOf,isTrialBoss,offer,REASON,PITCH,clampPitch,forward,rightOf,orbit,facingYaw,wrapAng,ROOM,segBox,camCollide,moveDir,pushOut,slide,inArc,bossPick,ENRAGE,enraged,HIT_CAP,capHit,BOSS_DMG,HERO_DMG,rankSkill,BOSS_PAT,
 trialFloor,canJump,trialHint,bossStart,RIM,rimShader,pickTowerBoss,sceneReuse,clipMap,bossGlbOf,BATCHES,inBatch,bossHeight,keyAction,KEYMAP,KEYMAPS,PRESETS,CTRL_KEY,presetOf,mouseAction,lockDefault,DIFF3D,diff3d,EASE3D,heroTake,bossTake,DEF,MELEE_REACH,GUARD,guardMul,SKILLS,walkRate,moveSlow,NG_FX,ngYaw,KEY_HINTS,LOCK_NEAR,cardKey,CAM_ACTS,CAM_RATE,camKeyStep,lockLook,lockStep,PAUSE_KEYS,pauseKey,EXIT_CONFIRM_S,KEY_HINT,LOCK_KEY,groundPick,easeGround,closeLift,closeShot,heroAlpha,dressKeep,HIT_FX,FLARE_URL,FLASH,flashAlpha,toEngine,fromEngine,hpSync,BOSS_DPS,dpsTake,FX_MAX,fxAlpha,nearFade,HEROES3D,heroKind,heroGlb,heroForm,heroBase,heroFxUrls,heroFxTint,FORM_NAME,BOSS_GLB,ROOM_GLB,LAYOUT_URL,SIZE,arenaBoxes});
// ───────── 실행 ─────────
const doc=typeof document!=='undefined'?document:null;
const LS={get:k=>G(()=>window.localStorage.getItem(k),null),set:(k,v)=>{try{window.localStorage.setItem(k,v);}catch(_){}}};
const urlFlag=(()=>{const m=/[?&]tower3d87=([01])\b/.exec(G(()=>location.search,'')||'');return m?m[1]:null;})();
const conf=()=>settings({flag:LS.get(KEYS.flag),saved:LS.get(KEYS.view),url:urlFlag});
const TWR=()=>window.__STORYWORLD_TOWER_R1431__||null;
// R1503 겹침 모션(tower-motion-r1503.js) — 없으면 아무것도 안 하는 빈 함수
const HM=()=>{const h=window.__STORYWORLD_TOWER_HERO_R1509__;return h&&!h.off()?h:null;};/* R1509 본편 최신 영웅 모델(새 공격 클립·옛 무기 숨김·한지 톤·먹 테두리·드라이브 무기) */
const BD=()=>{const b=window.__STORYWORLD_TOWER_BOSS3D_R2490__;return b&&b.on()?b:null;};/* R2490 개선된 3D 보스(R1590)를 완전 3D 에도: 없거나 못 받으면 옛 모델 */
const MO0=Object.freeze({prep(){return null;},ev(){},strike(){return null;},walk(){return null;},atk(){return null;},post(){},place(){}}),MO=()=>window.__STORYWORLD_TOWER_MOTION_R1503__||MO0;
const host=()=>{const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);return r&&r.renderer&&r.T&&r.renderer.domElement?r:null;};
const clock=()=>(typeof performance!=='undefined'&&performance.now?performance.now():Date.now())/1000;
const isTouch=()=>G(()=>(navigator.maxTouchPoints||0)>0&&matchMedia('(pointer: coarse)').matches,false);
// 탑 보스 = 탑이 만든 적(id 'r1431:…'). 같은 방에 다른 오버레이가 넣은 중간보스(사념체·소환 몹)가 있어도 탑 보스를 집는다(R1492).
const TOWER_ID=/^r1431:[^:]+:\d+$/;
function pickTowerBoss(L,name){L=(L||[]).filter(e=>e&&(e.boss||e.midboss)&&e.hp>0);return L.find(e=>TOWER_ID.test(String(e.id||''))&&(!name||e.name===name))||L.find(e=>TOWER_ID.test(String(e.id||'')))||(name&&L.find(e=>e.name===name))||L.find(e=>e.boss)||L[0]||null;}
const engineBoss=()=>G(()=>pickTowerBoss(room.enemies,G(()=>TWR().roster().find(x=>x&&x.key===TWR().state().bossKey).name,null)),null);
const centre=()=>G(()=>room.exploration.towerR1431.centre,null);
const heroDef=id=>{const d=G(()=>HEROES[heroBase(id)],null);return d&&FORM_NAME[id]?Object.assign({},d,{name:FORM_NAME[id]}):d;};
const R={phase:'off',active:false,pauseEngine:false,paused:false,card:null,cardOffer:null,run:false,seenRoom:null,cacheRoom:null,r:null,T:null,scene:null,cam:null,boxes:null,loading:null,
 heroId:null,H:null,B:null,look:{yaw:0,pitch:-.32,dist:4.2},input:{keys:new Set(),cam:new Set(),atk:false,joy:null,look:null},lockOn:null,fx:[],shots:[],meteors:[],t:0,last:0,hitstop:0,shake:0,hidden:[],introDone:false,
 tex:new Map(),perf:{ms:0,calls:0,tris:0,frames:0,worst:0},hud:null,btn:null,locked:false,leaving:false,endAt:0,msgUntil:0,lastHud:0,firstFight:true};
const HK={draw:null,n:0,c:{draw:0}};

// ── 엔진 멈춤: 엔진 자체의 멈춤 표시 modal 을 켠다(tick·cameraTick·엔진·오버레이 입력이 모두 이것을 보고 쉰다). tick 은 오버레이 140여 개가 감싸고
//    일부는 바뀌면 다시 감싸므로(핑퐁) tick 을 감싸지 않는다. 그리기만 draw 를 한 번 감싸 완전 3D 장면으로 바꾼다. 패널(메뉴)이 실제로 열려 있으면 그대로 둔다 ──
const panelOpen=()=>G(()=>!doc.getElementById('modal').classList.contains('hidden'),false);
function holdEngine(){const want=R.pauseEngine||R.active||R.phase==='loading';
 try{if(want){if(!modal){modal=true;R.heldModal=true;}}else if(R.heldModal){R.heldModal=false;if(!panelOpen())modal=false;}}catch(e){fail(e);}}
function hookEngine(){if(HK.n>=4)return;
 try{if(typeof draw==='function'&&draw!==HK.draw){const b=draw;const w=function(){if(R.active){try{render3d();}catch(e){fail(e);try{leave3d('abort','error');}catch(_){}}return;}return b.apply(this,arguments);};Object.assign(w,b);HK.draw=w;draw=w;HK.n++;HK.c.draw++;}}catch(e){fail(e);}}

// ── 글꼴·화면 요소 ──
const CSS=`body.r87-on #r1477Return,body.r87-on #r1477Return *{visibility:hidden!important;pointer-events:none!important}
#r1487Hud{position:absolute;inset:0;z-index:70;pointer-events:none;display:none;color:#e8e1d0;font-family:inherit;user-select:none}
#r1487Hud .r87-boss{position:absolute;top:10px;left:50%;transform:translateX(-50%);width:min(620px,70%);text-align:center;font-size:13px;letter-spacing:.06em;text-shadow:0 1px 3px #000}
#r1487Hud .bar{height:10px;margin-top:4px;background:rgba(10,8,10,.8);border:1px solid rgba(201,179,122,.55);position:relative;overflow:hidden}
#r1487Hud .bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#c24a3c,#7d1f1f);transition:width .12s linear}
#r1487Hud .r87-boss .enr{color:#ff8a5c;margin-left:8px}
#r1487Hud .r87-hero{position:absolute;left:16px;bottom:16px;width:260px;font-size:13px;text-shadow:0 1px 3px #000}
#r1487Hud .r87-hero .bar i{background:linear-gradient(#b8424f,#6c1d29)}
#r1487Hud .r87-hero .slots{width:min(430px,calc(100vw - 40px));gap:4px}#r1487Hud .r87-hero .slots span{min-width:0;white-space:nowrap;font-size:10.5px;padding:3px 1px}
#r1487Hud .slots{display:flex;gap:6px;margin-top:8px}
#r1487Hud .slots span{position:relative;flex:1;padding:4px 2px;text-align:center;font-size:11px;line-height:1.25;background:rgba(8,10,16,.78);border:1px solid rgba(201,179,122,.45);overflow:hidden}
#r1487Hud .slots span.on{border-color:#e8c870;color:#fff2c4;background:rgba(60,48,20,.85)}
#r1487Hud .slots em{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.62);font-style:normal}
#r1487Hud .r87-cross{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border:1px solid rgba(232,225,208,.75);border-radius:50%;box-shadow:0 0 2px #000}
#r1487Hud .r87-cross:after{content:'';position:absolute;left:7px;top:7px;width:2px;height:2px;background:#e8e1d0}
#r1487Hud .r87-hint{position:absolute;right:14px;bottom:14px;font-size:11px;opacity:.78;text-align:right;text-shadow:0 1px 3px #000;max-width:46%}
#r1487Hud .r87-flash{position:absolute;inset:0;box-shadow:inset 0 0 120px rgba(170,20,20,.0);transition:box-shadow .25s}
#r1487Hud .r87-msg{position:absolute;left:50%;top:13%;transform:translateX(-50%);font-size:20px;letter-spacing:.12em;text-shadow:0 2px 6px #000;opacity:0;transition:opacity .3s;white-space:nowrap}
#r1487Hud .r87-panel{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);min-width:280px;padding:18px 20px;background:rgba(8,10,16,.92);border:1px solid rgba(201,179,122,.6);text-align:center;pointer-events:auto;display:none}
#r1487Hud .r87-panel button,#r1487Card button,#r1487Btn,#r1487Trial{display:block;width:100%;margin:8px 0 0;padding:9px 12px;background:rgba(30,26,22,.92);color:#efe6cf;border:1px solid rgba(201,179,122,.6);font:inherit;cursor:pointer}
#r1487Hud .r87-panel button:hover,#r1487Card button:hover:not([disabled]),#r1487Btn:hover{background:rgba(70,56,36,.95)}
#r1487Hud .r87-touch{display:none;pointer-events:auto}
#r1487Hud.r87-tm .slots [data-s="lock"]{display:none}
#r1487Hud.r87-tm .r87-hero .slots{display:none}
#r1487Hud .r87-touch .stick{position:absolute;left:28px;bottom:120px;width:110px;height:110px;border-radius:50%;border:1px solid rgba(201,179,122,.5);background:rgba(8,10,16,.35)}
#r1487Hud .r87-touch .stick i{position:absolute;left:35px;top:35px;width:40px;height:40px;border-radius:50%;background:rgba(232,225,208,.4)}
#r1487Hud .r87-touch .btns{position:absolute;right:14px;bottom:14px;width:0;height:0}
#r1487Hud .r87-touch button{position:absolute;padding:0;overflow:hidden;background:rgba(46,40,36,.78);color:#efe6cf;text-shadow:0 1px 2px #000,0 0 3px #000;border:1px solid rgba(201,179,122,.6);font-size:12px;touch-action:none;-webkit-user-select:none;user-select:none}
#r1487Hud .r87-touch .btns button{border-radius:50%}
#r1487Hud .r87-touch .btns button[data-r87="atk"]{font-size:15px;border-width:2px;background:rgba(46,34,24,.8)}
#r1487Hud .r87-touch button.on{border-color:#e8c870;color:#fff2c4;background:rgba(60,48,20,.85)}
#r1487Hud .r87-touch button img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;opacity:.58;pointer-events:none}
#r1487Hud .r87-touch button b{position:relative;font-weight:400;pointer-events:none}
#r1487Hud .r87-touch button em{position:absolute;left:0;right:0;bottom:0;height:0;box-sizing:border-box;background:rgba(4,4,8,.74);font-style:normal;pointer-events:none}
#r1487Hud .r87-touch button u{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);font-size:20px;line-height:1;text-decoration:none;color:#ffe7a6;pointer-events:none}
#r1487Hud .r87-touch button.cd em{border-top:2px solid rgba(240,206,120,.95)}#r1487Hud .r87-touch button.cd{border-color:rgba(201,179,122,.28)}
#r1487Hud .r87-touch button.lk u{font-size:14px}#r1487Hud .r87-touch button.cd img{opacity:.2}#r1487Hud .r87-touch button.cd b{opacity:.5}#r1487Hud .r87-touch button.cdn b{opacity:0}
#r1487Hud .r87-touch .tops button{right:14px;top:10px;width:48px;height:44px;border-radius:6px}
#r1487Hud .r87-touch .tops button+button{top:60px}
#r1487Hud.r87-tm .r87-hint{left:16px;right:auto;top:70px;bottom:auto;text-align:left}
@media(max-height:365px){#r1487Hud.r87-tm .r87-hint{top:48px}}@media(max-height:340px){#r1487Hud.r87-tm .r87-hint{display:none}}@media(max-height:340px){#r1487Hud .r87-touch .tops button{top:6px;height:40px}#r1487Hud .r87-touch .tops button+button{top:50px}}
@media(orientation:portrait){#r1487Hud .r87-touch .btns{bottom:84px}#r1487Hud .r87-touch .tops{position:absolute;right:0;top:52px}#r1487Hud.r87-tm .r87-hint{top:128px}}
@media(max-width:930px){body:has(#r1487Card) #r1477Return{visibility:hidden}}/* R1738: 좁은 화면에서 고르기 창 단추를 '본진으로 귀환' 이 덮던 것 */
#r1487Card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:80;width:min(440px,90%);padding:20px 22px;background:rgba(8,10,16,.94);border:1px solid rgba(201,179,122,.65);color:#e8e1d0;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.6)}
body:has(#r1487Card) #toast{visibility:hidden}/* R1529: 고르기 창 글 위에 알림 글이 겹쳐 둘 다 안 읽히던 것 */
#r1487Card h3{margin:0 0 6px;font-size:17px;letter-spacing:.08em;font-weight:600}#r1487Card p{margin:4px 0;font-size:12px;opacity:.85}
#r1487Card button[disabled]{opacity:.45;cursor:not-allowed}#r1487Card label{display:block;margin-top:10px;font-size:12px;opacity:.85}#r1487Card .why{color:#d9a46b}
#r1487Btn,#r1487Trial{position:absolute;right:12px;top:74px;width:auto;z-index:65;font-size:12px;padding:6px 10px;margin:0;display:none}`;
function el(tag,attrs,html){const e=doc.createElement(tag);if(attrs)for(const k of Object.keys(attrs))e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e;}
function stage(){return doc&&doc.getElementById('stage');}
function ensureStyle(){if(!doc||doc.getElementById('r1487Css'))return;const s=el('style',{id:'r1487Css'});s.textContent=CSS;(doc.head||doc.documentElement).appendChild(s);}
function ensureHud(){if(R.hud&&R.hud.isConnected)return R.hud;const st=stage();if(!st)return null;ensureStyle();
 const h=el('div',{id:'r1487Hud'},`<div class="r87-boss"><div><span class="nm">발록 · 지옥의 문지기</span><span class="enr"></span></div><div class="bar"><i style="width:100%"></i></div></div>
<div class="r87-cross"></div><div class="r87-flash"></div><div class="r87-msg"></div>
<div class="r87-hero"><div class="nm"></div><div class="bar"><i style="width:100%"></i></div><div class="slots"></div></div>
<div class="r87-hint">${KEY_HINT}</div>
<div class="r87-panel r87-pause"><div>일시정지</div><button data-r87="resume">1 · 계속</button><button data-r87="quarter">2 · 쿼터뷰로 전환</button><button data-r87="exit">3 · 탑에서 나가기</button><button data-r87="ctrl">4 · 조작 방식 바꾸기</button></div>
<div class="r87-panel r87-load"><div>완전 3D 준비 중…</div><p class="r87-loadstep" style="font-size:12px;opacity:.75;margin:8px 0 0">방·영웅·보스 모델을 읽는 중입니다</p><div class="r87-loadbar" style="margin:10px auto 0;width:200px;height:3px;background:rgba(255,255,255,.12)"><i style="display:block;height:100%;width:0;background:#c9b37a;transition:width .2s"></i></div></div>
<div class="r87-touch"><div class="stick"><i></i></div><div class="btns">${PAD.map(([k,lab,x,y,d])=>`<button data-r87="${k}" data-s="${k}" style="right:${x-d/2}px;bottom:${y-d/2}px;width:${d}px;height:${d}px"><img alt="" hidden><b>${lab}</b>${k==='atk'?'':'<em></em><u></u>'}</button>`).join('')}</div><div class="tops"><button data-r87="pause">메뉴</button><button data-r87="lock" data-s="lock">고정</button></div></div>`);
 st.appendChild(h);R.hud=h;paintControls();
 h.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-r87]');if(!b)return;ev.stopPropagation();const k=b.getAttribute('data-r87');
  if(k==='resume')setPause(false);else if(k==='ctrl'){setPreset(preset()==='mouse'?'kb':'mouse');}else if(k==='quarter')toQuarter();else if(k==='exit')exitTower();else if(k==='pause')setPause(true);else if(k==='lock'){setLock(!lockOn());hudMsg(lockOn()?'보스 고정 시점 켬':'보스 고정 시점 끔',1.4);}});
 h.addEventListener('pointerdown',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('.r87-touch [data-r87]');if(!b)return;ev.stopPropagation();ev.preventDefault();
  if(!R.active||R.paused||!padDown(R.input,b.getAttribute('data-r87'),ev.pointerId))return;try{b.setPointerCapture(ev.pointerId);}catch(_){}});
 for(const t of ['pointerup','pointercancel','lostpointercapture'])h.addEventListener(t,ev=>{padUp(R.input,ev.pointerId,R.t);});
 return h;}
const q=s=>R.hud&&R.hud.querySelector(s);
// R1496 조작 방식별 칸·안내(키보드만 / 마우스 오버워치식)
const SLOTS=fz({kb:[['atk','A','공격'],['dodge','S','블링크'],['guard','D','공명'],['skill','Q','고유기'],['w','W','기술1'],['e','E','기술2'],['r','R','기술3'],['ego','F','EGO'],['lock','5','고정']],
 mouse:[['atk','좌클릭','공격'],['guard','우클릭','공명'],['dodge','Shift','블링크'],['skill','E','고유기'],['w','R','기술1'],['e','F','기술2'],['r','C','기술3'],['ego','Q','EGO'],['lock','5','고정']]});
function paintControls(){if(!R.hud)return;const pr=preset(),sl=q('.slots');if(sl)sl.innerHTML=SLOTS[pr].map(([k,key,lab])=>'<span data-s="'+k+'"'+(k==='lock'&&lockOn()?' class="on"':'')+'>'+key+'<br>'+lab+(k!=='atk'&&k!=='lock'?'<em></em>':'')+'</span>').join('');
 const hi=q('.r87-hint');if(hi&&!isTouch())hi.innerHTML=KEY_HINTS[pr];const cb=q('[data-r87="ctrl"]');if(cb)cb.textContent='4 · 조작 방식 바꾸기 (지금: '+(pr==='mouse'?'마우스·오버워치식':'키보드만')+')';}
function hudMsg(text,sec){const m=q('.r87-msg');if(!m)return;m.textContent=text;m.style.opacity='1';R.msgUntil=R.t+(sec||1.8);}
/* R1505: 창 벗어남·일시정지·잠금 풀림·퇴장·재입장 때 '누른 채' 상태를 모두 비움(가드·우클릭 가드·키보드 공격 기억 포함; 예전엔 키·공격만 비워 가드·katk 가 남았음, Dots 148 SWB-004) */
function padIcons(){if(R.hud)for(const [k,sel] of Object.entries(PAD_ICON)){const i=R.hud.querySelector('.r87-touch [data-r87="'+k+'"] img'),u=G(()=>doc.querySelector(sel).src,'');if(!i)continue;i.hidden=!u;if(u&&i.src!==u)i.src=u;}}
function slotOn(k,v){if(R.hud)for(const e of R.hud.querySelectorAll('[data-s="'+k+'"]'))e.classList.toggle('on',!!v);}
function dropHeld(){const I=R.input;if(I.pad)I.pad.clear();I.padOff=null;I.keys.clear();I.cam.clear();I.atk=false;I.katk=false;I.guard=false;I.mguard=false;}
function setPause(v){R.paused=!!v;disarmExit();const p=q('.r87-pause');if(p)p.style.display=R.paused?'block':'none';if(R.paused){dropHeld();if(G(()=>doc.pointerLockElement,null))G(()=>doc.exitPointerLock(),null);}}

// ── 엔진 화면 요소 감추기(되돌릴 값 기억) ──
function hideEngineUI(r){const st=stage();if(!st)return;R.hidden=[];try{doc.body.classList.add('r87-on');}catch(_){}const keep=new Set([R.hud,r.renderer.domElement,R.card,R.btn,doc.getElementById('spirit-beast-cutin')/* R3280: 영물 소환 카드. 첫 판에는 아직 없던 것이라 둘째 판부터만 가려졌다 */]);
 for(const c of st.children){if(keep.has(c)||c.contains(r.renderer.domElement))continue;R.hidden.push([c,c.style.visibility]);c.style.visibility='hidden';}
 for(const e of doc.querySelectorAll('body > footer')){R.hidden.push([e,e.style.visibility]);e.style.visibility='hidden';}
 /* R1500: 무한생존 윗줄(#r600Hud)·자막이 완전 3D 보스 체력바 위에 겹쳤다 */for(const id of ['bossbar','narrativeR1141','toast','r600Hud','r600Subs']){const e=doc.getElementById(id);if(e&&!st.contains(e)){R.hidden.push([e,e.style.visibility]);e.style.visibility='hidden';}}}
function restoreEngineUI(){try{doc.body.classList.remove('r87-on');}catch(_){}for(const [e,v] of R.hidden)try{e.style.visibility=v||'';}catch(_){}R.hidden=[];}

// ── 고르기 창 ──
function showCard(o,st){if(!doc||R.card)return;const s=stage();if(!s)return;ensureStyle();R.cardOffer=o;R.pauseEngine=true;hookEngine();holdEngine();
 const c=el('div',{id:'r1487Card',role:'dialog','aria-label':'무한의 탑 시점 고르기'},`<h3>무한의 탑 · ${st.floor|0}층</h3><p>${String(st.boss||'').replace(/[<>&]/g,'')}</p>
<button data-c="quarter">1 · 쿼터뷰로 싸우기</button><button data-c="full3d" ${o.full3d?'':'disabled'}>2 · 완전 3D(시험판) — 3인칭 시점(${isTouch()?'화면 단추':'숫자키·마우스'})</button>
${o.full3d?(isTouch()?'<p>왼쪽을 끌어 이동 · 오른쪽을 끌어 시점<br>공격·회피·공명·고유기술·기술1~3·EGO 단추<br>고정은 보스 고정 시점 · 메뉴에서 쿼터뷰로</p>':cardKeysHtml()):'<p class="why">'+(REASON[o.reason]||'')+'</p>'}
${R.cardJump?'<button data-c="jump">3 · 발록 층('+R.cardJump+'층) 바로 체험 — 시험 주소 전용</button>':''}
<label><input type="checkbox" data-c="remember"> 0 · 다음부터 묻지 않기(설정은 이 기기에 저장)</label>`);
 c.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('button[data-c]');if(!b||b.disabled)return;ev.stopPropagation();choose(b.getAttribute('data-c'));});
 for(const t of ['keydown','keyup','pointerdown','mousedown'])c.addEventListener(t,e=>e.stopPropagation());
 s.appendChild(c);R.card=c;stats.offers++;}
// 시험 주소 전용: 발록 층으로 바로. 무한생존 북쪽 포탈 길(층 순서·레벨 조건)은 enter 가 거절하므로 탑을 나간 뒤 따로 들어간다(시험판 체험만, 보통 진행은 그대로)
async function jumpToTrial(n){const T=TWR();if(!T||!(n>0))return false;stats.jumps=(stats.jumps||0)+1;try{toast('시험 입구 · '+n+'층 발록 방으로 갑니다',2.4);}catch(_){}
 let ok=false;try{ok=!!(await T.enter({floor:n}));}catch(e){fail(e);}
 if(!ok){stats.jumpFails=(stats.jumpFails||0)+1;try{toast(G(()=>T.state().active,false)?'무한생존 북쪽 포탈로 들어온 탑은 층 순서·레벨대로만 갑니다 · 탑을 나와 스토리 화면 오른쪽 위 「발록 완전 3D 시험」 단추를 쓰세요':'발록 층으로 바로 가지 못했습니다',4);}catch(_){}}return ok;}
// 시험 주소 전용 바깥 입구: 탑 밖·무한생존 밖(스토리)에서 오른쪽 위 단추 → 탑 발록 층으로 따로 들어감(무한생존 탑 진행·보상과 무관, 나가면 들어오기 전 자리)
function trialEntryOk(st){return !st.active&&G(()=>started,false)&&!G(()=>loading,false)&&!G(()=>storyScene,null)&&!G(()=>modal,false)&&!G(()=>room&&room.survivalR600,null)&&G(()=>layer,'STORY')==='STORY';}
function ensureTrialBtn(){if(R.tbtn&&R.tbtn.isConnected)return R.tbtn;const s=stage();if(!s)return null;ensureStyle();const b=el('button',{id:'r1487Trial',type:'button',title:'시험 주소 전용 · 무한의 탑 발록 층으로 바로 들어가 완전 3D 체험'},'발록 완전 3D 시험');
 b.addEventListener('click',ev=>{ev.stopPropagation();const T=TWR();jumpToTrial(trialFloor(G(()=>T.roster(),null)));});for(const t of ['pointerdown','mousedown'])b.addEventListener(t,e=>e.stopPropagation());s.appendChild(b);R.tbtn=b;return b;}
function closeCard(){if(R.card){try{R.card.remove();}catch(_){}R.card=null;}if(!R.active&&R.phase!=='loading')R.pauseEngine=false;holdEngine();}
function choose(kind){const o=R.cardOffer;if(kind==='jump'){const n=R.cardJump;closeCard();return jumpToTrial(n);}if(kind!=='quarter'&&kind!=='full3d')return false;
 const rem=R.card&&R.card.querySelector('input[data-c="remember"]');if(rem&&rem.checked)LS.set(KEYS.view,kind);
 closeCard();if(kind==='full3d'&&(!o||o.full3d))return enter3d();return Promise.resolve(false);}

// ── 쿼터뷰 위 '완전 3D로' 단추 ──
function ensureBtn(){if(R.btn&&R.btn.isConnected)return R.btn;const s=stage();if(!s)return null;ensureStyle();const b=el('button',{id:'r1487Btn',type:'button',title:'무한의 탑 완전 3D로 전환'},'완전 3D로');
 b.addEventListener('click',ev=>{ev.stopPropagation();R.swapped='full3d';enter3d();});for(const t of ['pointerdown','mousedown'])b.addEventListener(t,e=>e.stopPropagation());s.appendChild(b);R.btn=b;return b;}

// ── 자산 ──
let LDR=null;
function loader(){if(!LDR)LDR=Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js')]).then(async([{GLTFLoader},{MeshoptDecoder}])=>{await MeshoptDecoder.ready;return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);});return LDR.catch(e=>{LDR=null;throw e;});}
async function glb(url){const l=await loader();const res=await fetch(url,{credentials:'same-origin'});if(!res.ok)throw Error('GLB HTTP '+res.status+' '+url);const data=await res.arrayBuffer();return l.parseAsync(data,new URL('.',new URL(url,doc.baseURI)).href);}
async function texture(T,url,tint){const res=await fetch(url,{credentials:'same-origin'});if(!res.ok)throw Error('IMG HTTP '+res.status+' '+url);const blob=await res.blob();
 // R1494: 색 돌리기는 오프스크린 캔버스에서만(게임 ctx.filter 아님). 색 돌리기가 안 되는 브라우저(비트맵·2d 없음)는 아래 원래 경로로 떨어져 원래 색 그대로(R1494b).
 if(tint&&typeof createImageBitmap==='function')try{const bm=await createImageBitmap(blob),c=doc.createElement('canvas');c.width=bm.width;c.height=bm.height;const g=c.getContext('2d');if(!g){if(bm.close)bm.close();throw Error('no 2d');}g.filter=tint;g.drawImage(bm,0,0);if(bm.close)bm.close();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;}catch(_){R.tintFail=(R.tintFail|0)+1;}
 const u=URL.createObjectURL(blob);try{const t=await new T.TextureLoader().loadAsync(u);t.colorSpace=T.SRGBColorSpace;return t;}finally{URL.revokeObjectURL(u);}}
// 방 꾸밈(심사 3): 쿼터뷰 탑이 이미 만든 꾸밈(r1431-tower-extra: 화로·벽등·석상·문장·바닥 먹문양)을 재질별로 합쳐 들여온다 → 그리기 호출 수십 개 대신 재질 수만큼.
//  재질·텍스처는 탑 것을 같이 쓰므로(userData.r87Shared) 우리 쪽에서 버리지 않고, 합친 기하만 우리 것이라 버린다.
let BGU=null;const bgu=()=>BGU||(BGU=import('./vendor/three/examples/jsm/utils/BufferGeometryUtils.js').catch(e=>{BGU=null;throw e;}));
// R1580: 쿼터뷰용 바닥 무늬(먹 번짐·금)는 깊이 검사 없이 발판(.15)보다 높이 떠 있어 3인칭에서 영웅·보스 다리 위로 비쳤다 → 완전 3D 판만 새 재질로 바닥 바로 위에 눕힌다
const FLOOR_OVER={'r1431:floor_ink':.010,'r1431:floor_lines':.014};
function floorOver(name,mat){const y=Object.prototype.hasOwnProperty.call(FLOOR_OVER,String(name))?FLOOR_OVER[name]:null;if(y===null)return null;const m=mat.clone();m.depthTest=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;return {m,y};}
// R1601: 가운데 빛·화로 빛 웅덩이(곱해 더하는 그림)도 깊이 검사가 없어, 바닥이 뒤에 깔리는 영웅·보스의 아랫몸만 환하게 떴다(외투가 허리띠 위아래로 두 벌처럼 보임) → 깊이만 재게 한다. 가운데 발판(.15)과 바닥을 함께 비춰야 하므로 원래 높이(발판 바로 위)는 그대로 둔다
const POOL_OVER=/^r1431:(?:light|[a-z]+)_pool$/;
function poolOver(name,mat){if(!POOL_OVER.test(String(name)))return null;const m=mat.clone();m.depthTest=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;return {m,y:null};}
async function dressRoom(T,scene){const host3=host();let ex=null;G(()=>host3.scene.traverse(o=>{if(!ex&&o.name==='r1431-tower-extra')ex=o;}),null);if(!ex)return {n:0,src:0};
 const U=await bgu();ex.updateMatrixWorld(true);const inv=new T.Matrix4().copy(ex.matrixWorld).invert(),groups=new Map(),flames=[],lays=[];let src=0;
 ex.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.geometry||!dressKeep(o.name)||!o.visible)return;src++;
  const at=dressSide(o.getWorldPosition(new T.Vector3()).applyMatrix4(inv)),fire=dressDim(o.material,o.name,T.AdditiveBlending);
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));const lay=floorOver(o.name,o.material)||poolOver(o.name,o.material);if(lay){if(lay.y!==null){g.computeBoundingBox();g.translate(0,lay.y-g.boundingBox.min.y,0);}lays.push(lay.m);}
  const mat=lay?lay.m:o.material,key=mat.uuid+at+fire;if(!groups.has(key))groups.set(key,{m:mat,g:[],ro:o.renderOrder,at,fire});groups.get(key).g.push(g);
  if(/brazier_flame/.test(o.name)){const w=new T.Vector3();o.getWorldPosition(w).applyMatrix4(inv);flames.push(w);}});
 const root=new T.Group();root.name='r1487-dress';let n=0;
 const dim=new Map();R.dressMats=lays;for(const {m:m0,g,ro,at,fire} of groups.values()){let m=m0;if(fire<1){m=dim.get(m0);if(!m){m=m0.clone();m.color.multiplyScalar(fire);dim.set(m0,m);R.dressMats.push(m);}}let geo=null;try{geo=g.length>1?U.mergeGeometries(g,false):g[0];}catch(_){geo=null;}if(g.length>1)for(const x of g)if(x!==geo)x.dispose();if(!geo)continue;
  const mesh=new T.Mesh(geo,m);mesh.userData.r87Shared=true;if(at){mesh.name=at+'_dress';mesh.userData.r1487=true;}mesh.renderOrder=ro;mesh.frustumCulled=true;root.add(mesh);n++;}
 // 화로 불빛 2개(가장 멀리 떨어진 둘) — 빛 수는 늘리지 않게 둘만
 if(flames.length){flames.sort((a,b)=>a.z-b.z);for(const w of [flames[0],flames[flames.length-1]].filter((v,i,a)=>a.indexOf(v)===i)){const L=new T.PointLight(0xff9a4a,9*FIRE_DIM,8,1.8);L.position.set(w.x,w.y+.3,w.z);root.add(L);}}
 scene.add(root);return {n,src,flames:flames.length};}
const SFX_KEYS=['E01','E02','E03','E05','E08','E10','E11','E13'];
function fitHeight(T,obj,h){obj.updateMatrixWorld(true);const b=new T.Box3().setFromObject(obj),sz=b.getSize(new T.Vector3());const k=sz.y>1e-6?h/sz.y:1;obj.scale.multiplyScalar(k);obj.updateMatrixWorld(true);const b2=new T.Box3().setFromObject(obj),c=b2.getCenter(new T.Vector3());obj.position.x-=c.x;obj.position.z-=c.z;obj.position.y-=b2.min.y;return k;}
// R1556: fitHeight 는 상자 가운데를 제자리로 삼아, 긴 칼을 앞으로 든 환도는 몸이 41cm 뒤로 밀려 뒷벽에 박히고 카메라 밑으로 사라졌다 → 영웅은 골반(없으면 뿌리) 뼈를 제자리에 맞춘다
function bodyShift(bones){const at=re=>(bones||[]).find(b=>re.test(String(b.name).replace(/^mixamorig:?/i,'')));const b=at(/^(?:pelvis|hips?)$/i)||at(/^root$/i);
 return b&&fin(b.x)&&fin(b.z)&&Math.hypot(b.x,b.z)<1.2?{x:-b.x,z:-b.z}:null;
}
function centreBody(T,a){const v=new T.Vector3(),L=[];a.obj.updateMatrixWorld(true);a.inner.traverse(o=>{if(o.isBone){o.getWorldPosition(v);L.push({name:o.name,x:v.x,z:v.z});}});const s=bodyShift(L);if(s){a.inner.position.x+=s.x;a.inner.position.z+=s.z;a.obj.updateMatrixWorld(true);}return s;}
function actor(T,gltf,h,names){if(gltf.r2490===true)return gltf.actor({h,boss:()=>R.B,hero:()=>R.H});/* 새 3D 보스(R2490)는 제 몸을 스스로 세운다 */const wrap=new T.Group(),inner=gltf.scene;wrap.add(inner);fitHeight(T,inner,h);inner.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.userData.r1487=true;}});
 const mixer=new T.AnimationMixer(inner),acts={};for(const c of gltf.animations||[]){acts[c.name]=mixer.clipAction(c);}
 const pick=re=>Object.keys(acts).find(k=>re.test(k));const map={};for(const [k,re] of Object.entries(names)){const n=typeof re==='string'?(acts[re]?re:null):pick(re);if(n)map[k]=acts[n];}return {obj:wrap,inner,mixer,acts:map,cur:null};}
function play(a,name,opt={}){if(!a||!a.acts[name])return 0;const act=a.acts[name];if(a.cur===act&&!opt.restart)return act.getClip().duration;
 act.reset();act.setLoop(opt.once?a.T.LoopOnce:a.T.LoopRepeat,Infinity);act.clampWhenFinished=!!opt.once;act.timeScale=opt.speed||1;act.enabled=true;act.setEffectiveWeight(1);
 if(a.cur&&a.cur!==act)act.crossFadeFrom(a.cur,opt.fade==null?.15:opt.fade,false);act.play();a.cur=act;return act.getClip().duration/(opt.speed||1);}
function buildLights(T,scene){const hemi=new T.HemisphereLight(0x9aa0b8,0x261c16,1.35);scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff0dc,1.9);sun.position.set(-9,15,-7);scene.add(sun);scene.add(sun.target);/* 빛은 좌상단 고정 */
 const pool=new T.PointLight(0xffc68a,40,15,1.6);pool.position.set(0,5.2,0);scene.add(pool);
 const fill=new T.PointLight(0x8c7aa8,14,14,1.6);fill.position.set(0,3.2,9);scene.add(fill);
 /* 서쪽 벽 안쪽 면은 좌상단 해를 등져 까맸다 → 동쪽에서 약한 차가운 반사광(그림자 없음, 좌상단 주광 느낌은 유지) */
 const bounce=new T.DirectionalLight(0x7f8db0,.55);bounce.position.set(10,6,3);scene.add(bounce);scene.add(bounce.target);
 /* 발록 뒤 역광(심사 3): 북쪽 문 쪽에서 붉은 테두리 빛 — 결투단 너머 실루엣 */
 const rim=new T.DirectionalLight(0xff5a2a,1.1);rim.position.set(0,7,-14);rim.target.position.set(0,1.5,2);scene.add(rim);scene.add(rim.target);}
function tempRoom(T,scene){const TW=G(()=>TWR().pure,null),mods=G(()=>TW.modules({low:[],room:'R1'}),[])||[];const mat=new T.MeshStandardMaterial({color:0x3a3b46,roughness:.9}),fl=new T.MeshStandardMaterial({color:0x2c2a30,roughness:.95});
 for(const m of mods){if(!m||m.type==='leaf'||m.type==='stair')continue;const h=fin(m.drawH)?m.drawH:m.h;const g=m.shape==='cyl'?new T.CylinderGeometry(m.r||m.w/2,m.r||m.w/2,h,24):new T.BoxGeometry(m.w,h,m.d);const me=new T.Mesh(g,m.type==='floor'||m.type==='dais'?fl:mat);me.position.set(m.x,(m.y||0)+h/2,m.z);scene.add(me);}}
async function ensureScene(r){const want={r,room:G(()=>room,null),hero:G(()=>heroForm(player,window),'hwando'),boss:G(()=>TWR().state().bossKey,null)};if(R.scene&&sceneReuse({r:R.r,room:R.cacheRoom,hero:R.heroId,boss:R.bossKey},want))return true;disposeScene();const T=r.T;R.r=r;R.T=T;loadNg(T);R.cacheRoom=want.room;stats.loads++;
 const scene=new T.Scene();scene.background=new T.Color(0x07080c);scene.fog=new T.Fog(0x07080c,20,46);buildLights(T,scene);
 const cam=new T.PerspectiveCamera(70,1,.08,90);R.scene=scene;R.cam=cam;
 const id=want.hero;R.heroId=id;R.bossKey=want.boss;R.spec=bossSpec(want.boss);R.bst=mountBeast(T,scene);const TW=G(()=>TWR().pure,null);
 const pLayout=fetch(LAYOUT_URL,{credentials:'same-origin'}).then(q=>q.ok?q.json():null).catch(()=>null);
 const pRoom=glb(ROOM_GLB).catch(e=>{fail(e);return null;}),heroLoad=h=>HM()?HM().heroGltf(loader,h,heroGlb(h)):glb(heroGlb(h)),pHero=heroLoad(id).catch(e=>{fail(e);if(id==='hwando')return null;R.heroFallback=id;G(()=>toast('영웅 모델을 읽지 못해 이번 판만 환도 모델로 대신합니다(다시 들어가면 다시 읽음)'));return heroLoad('hwando').catch(()=>null);}),pBoss=(BD()?BD().load(T,r,R.spec).catch(e=>{fail(e);return null;}):Promise.resolve(null)).then(b=>b||glb(R.spec.glb||BOSS_GLB));
 const fxu=heroFxUrls(id),HF=HFX();R.hfPure=HF?HF.pure:null;R.hfKey=null;R.hfPlan=null;/* R1511: 영웅 동작별 프레임 시트(끄면 옛 한 장 그림·nightglass) */const hfS=HF?HF.pure.sheetsFor(id):[],slS=id==='slayer'&&SLR()?SLR().urls:[];
 const pTex=Promise.all([...SFX_KEYS.map(k=>texture(T,TW.SFX_URL(k)).then(t=>[k,t]).catch(()=>[k,null])),...hfS.map(k=>texture(T,HF.pure.SHEETS[k].url).then(t=>['x:'+k,t]).catch(()=>['x:'+k,null])),...slS.map(u=>texture(T,u).then(t=>['s:'+u,t]).catch(()=>['s:'+u,null])),...Object.entries(fxu).map(([k,u])=>texture(T,u,heroFxTint(id,k)).then(t=>[k,t]).catch(()=>[k,null]))]);
 loadStep('방·영웅·보스 모델을 읽는 중입니다',.15);let done=0;const tick=pr=>pr.then(v=>{done++;loadStep('모델·이펙트 읽는 중 '+done+'/5',.15+done*.13);return v;});
 const [layout,roomG,heroG,bossG,texs]=await Promise.all([pLayout,pRoom,pHero,pBoss,pTex].map(tick));loadStep('방 꾸밈·충돌 맞추는 중',.8);
 if(R.scene!==scene){if(bossG&&bossG.r2490)bossG.dispose();for(const g of [roomG,heroG,bossG])if(g)disposeTree(g.scene);for(const [,t] of texs)if(t)t.dispose();return false;}
 R.boxes=arenaBoxes(TW,layout);R.camBoxes=openBoxes(R.boxes);
 if(roomG){roomG.scene.traverse(o=>{if(o.isMesh)o.userData.r1487=true;});scene.add(roomG.scene);}else tempRoom(T,scene);
 groundSetup(T,roomG?roomG.scene:null);
 try{R.dress=await dressRoom(T,scene);}catch(e){fail(e);R.dress={n:0,err:String(e&&e.message||e)};}
 if(R.scene!==scene)return false;
 if(!heroG)throw Error('영웅 모델을 읽지 못함');
 const hid=R.heroFallback===id?'hwando':id,hm=HM(),an=hm?hm.pure.ATTACK[hid]:null;if(hm)hm.dress(T,heroG.scene,hid);const hero=actor(T,heroG,SIZE.hero,{idle:/^idle$/i,walk:/^walk/i,attack:an&&(heroG.animations||[]).some(c=>c.name===an)?an:/^attack/i});hero.T=T;hero.shift=centreBody(T,hero);scene.add(hero.obj);if(hm)hm.arm(T,heroG.scene,hid);
 const nb=bossG.r2490===true;const boss=actor(T,bossG,bossHeight(R.spec),clipMap((bossG.animations||[]).map(c=>c.name)));boss.T=T;if(nb)scene.add(bossG.scene);else{boss.fx=applyBossFx(T,boss.obj);boss.rim=applyRim(T,boss.obj);}scene.add(boss.obj);
 try{MO().prep(T,hero,'hero',{h:SIZE.hero});if(!nb)MO().prep(T,boss,'boss',{h:bossHeight(R.spec)});/* 새 보스는 걸음·예고 맞춤·피격 반동을 제 동작(R1590)이 한다 */}catch(e){fail(e);}
 // 보스 그림자 대신 발밑 어둠(코드 원판 — 접촉 그림자 대용, 바닥 위 아주 옅게)
 for(const [k,t] of texs){if(!t)continue;const def=/^x:/.test(k)&&R.hfPure?Object.assign({r1511:true,role:'air',base:.95,size:2,add:true},R.hfPure.SHEETS[k.slice(2)]):TW.SFX_DEF[k]||null;R.tex.set(k,{tex:t,def});}
 R.hero3d=hero;R.boss3d=boss;R.fxGeo=new T.PlaneGeometry(1,1);R.sl=null;if(slS.length)R.sl=mountSlayer(T,scene);R.td=mountDuel(T,scene);
 if(R.bst){await Promise.race([R.bst.wait,new Promise(z=>setTimeout(z,8000))]);if(R.scene!==scene)return false;}/* R3280: 영물의 몸도 싸움 전에 받아 셰이더까지 짓는다(늦으면 싸움부터 시작하고 받는 대로 나온다) */
 // 첫 몇 프레임 끊김(심사 5): 셰이더를 미리 만들고 이펙트 재질(보통·가산)과 텍스처를 미리 올린다
 loadStep('그림자·셰이더 데우는 중',.9);try{const warm=[];for(const [k,v] of R.tex){if(!v.tex)continue;for(const add of [false,true]){const m=new T.Mesh(R.fxGeo,new T.MeshBasicMaterial({map:v.tex,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,blending:add?T.AdditiveBlending:T.NormalBlending}));m.position.set(0,-50,0);scene.add(m);warm.push(m);}try{r.renderer.initTexture(v.tex);}catch(_){}}
  cam.position.set(0,3,8);cam.lookAt(0,1,0);cam.updateMatrixWorld();const c=r.renderer.compileAsync?r.renderer.compileAsync(scene,cam):Promise.resolve(r.renderer.compile(scene,cam));await Promise.race([c,new Promise(z=>setTimeout(z,8000))]);
  for(const m of warm){scene.remove(m);m.material.dispose();}}catch(e){fail(e);}
 if(R.scene!==scene)return false;loadStep('준비 끝',1);return true;}
// R1813: 슬레이어 R·W 에 탑의 자리·판정·피해를 넘긴다. 피해는 늘 hurtBoss(난이도·쉽게 배율·초당 상한)를 거친다
/* R4607: 보스의 새 싸움. 자리·판정·피해·그림을 넘긴다. 피해는 늘 hurtHero·hurtBoss 를 거친다 */
const DU=()=>window.__STORYWORLD_TOWER_DUEL_R4607__;
function mountDuel(T,scene){return G(()=>DU().mount({T,scene,key:R.bossKey,boss:()=>R.B,hero:()=>R.H,aim:turn,hurt:f=>hurtHero(f),hurtBoss:f=>hurtBoss(f,.08,true,null),
 posts:(R.boxes||[]).filter(b=>/^P01/.test(b.name)).map(b=>({x:(b.min[0]+b.max[0])/2,z:(b.min[1]+b.max[1])/2,y:4.3,r:Math.min(b.max[0]-b.min[0],b.max[1]-b.min[1])/2})),
 move:(x,z)=>{const B=R.B,p=slide(B,{x,z},SIZE.bossR*B.scale,R.boxes,[{x:R.H.x,z:R.H.z,r:SIZE.heroR}]);B.x=p.x;B.z=p.z;},drag:(x,z)=>{const p=slide(R.H,{x,z},SIZE.heroR,R.boxes,[]);R.H.x=p.x;R.H.z=p.z;},
 seen:p=>{const c=R.cam&&R.cam.position;if(!c)return true;const fx=-Math.sin(R.look.yaw),fz2=-Math.cos(R.look.yaw),dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz)||1;return (dx*fx+dz*fz2)/d>.62&&d>4;},
 act:(c,s,k,m)=>{/* R4620: 몸이 본편의 네 공격을 알면 그것으로, 아니면 옛 동작 */if(!R.boss3d?.four?.(k,s,m))play(R.boss3d,c,{once:true,restart:true,speed:MO().strike(R.boss3d,c,s)||1});MO().ev(R.boss3d,c==='attack2'?'slam':'swing',{t:R.t,wind:s});},
 ring:q=>{const B=R.B;if(q.follow)B.ring=spawnFx('E03',{use:'ground',x:B.x,z:B.z,follow:B,size:q.size,until:R.t+q.t+.05});else spawnFx('E03',{use:'ground',x:q.x,z:q.z,size:q.size,until:R.t+q.t});},
 land:(k,second,at)=>{const B=at||R.B,s=R.B.scale,fx=-Math.sin(B.yaw),fz2=-Math.cos(B.yaw),a=at?.5:1;if(k==='x'){spawnFx(HIT_FX.slamLand,{use:'ground',x:B.x,z:B.z,size:MOVE_R*2*s,alphaMul:a});spawnFx(HIT_FX.slamBurst,{use:'air',role:'hit',x:B.x+fx,y:.6,z:B.z+fz2,size:2.8,alphaMul:a});R.shake=Math.max(R.shake,.22);}
  else{spawnFx(HIT_FX.swing,{use:'shot',x:B.x+fx*1.9,y:1.4*s,z:B.z+fz2*1.9,size:(k==='c'?2.9:3.5)*s,vx:-Math.cos(B.yaw)*(second?-1:1),vz:Math.sin(B.yaw)*(second?-1:1),alphaMul:a});if(k==='c'){spawnFx(HIT_FX.slamLand,{use:'ground',x:B.x+fx*3,z:B.z+fz2*3,size:1.9,alphaMul:a});R.shake=Math.max(R.shake,.12);}}},
 boom:(x,z)=>{spawnFx(HIT_FX.slamLand,{use:'ground',x,z,size:2.1});R.shake=Math.max(R.shake,.1);},
 open:sec=>{const B=R.B;if(!R.boss3d?.big?.('stagger',sec))play(R.boss3d,'hit',{once:true,restart:true});spawnFx('E11',{use:'ground',x:B.x,z:B.z,follow:B,color:0xffcf6a,add:true,size:4.2,until:R.t+sec,loop:true});},
 turn:sec=>{const B=R.B;if(!R.boss3d?.big?.('roar',sec))play(R.boss3d,'cast',{once:true,restart:true});spawnFx('E11',{use:'ground',x:B.x,z:B.z,follow:B});R.shake=Math.max(R.shake,.24);R.hitstop=Math.max(R.hitstop,.08);},
 spark:n=>{const B=R.B,H=R.H,g=n!=='bind';spawnFx(HIT_FX.flash,{use:'air',add:true,flash:true,x:g?B.x:H.x,y:g?1.7:1,z:g?B.z:H.z,size:g?3:1.8,dur:FLASH.dur,grow:.35,color:n==='gold'?0xffcf6a:n==='heal'?0xff5040:undefined});}}),null)||null;}
const MOVE_R=2;
function mountSlayer(T,scene){const S0=SKILLS.melee.r,M=SLR();return G(()=>M.mount({T,scene,tex:u=>{const e=R.tex.get('s:'+u);return e&&e.tex||null;},low:()=>!!G(()=>settings.lowFx,false),calm:()=>!!G(()=>settings.reducedMotion,false),
 hero:()=>R.H,boss:()=>R.B?{x:R.B.x,z:R.B.z,dead:R.B.dead,r:SIZE.bossR*R.B.scale}:null,ray:(x,z,a,len)=>camCollide({x,y:1,z},{x:x-Math.sin(a)*len,y:1,z:z-Math.cos(a)*len},R.boxes,{margin:0,min:0,ceil:9,bound:11.9}).t*len,shake:v=>{R.shake=Math.max(R.shake,v);},
 hurt:(kind,i,last,arg)=>{if(kind==='r')hurtBoss(M.pure.share(rankSkill(S0,rank3d('r')).dmg,bossTake(1,diffNow()),BOSS_DPS.now()),last?.09:.05,last);else hurtBoss(arg,.02,false,null);/* W 의 검기는 딸려 나가는 피해라 영물을 뽑지 않는다(본편과 같음) */}}),null);}
/* R3280: 영물(동물 소환수). 탑의 자리·판정·피해를 넘긴다. 피해는 hurtBoss 의 난이도 배율·초당 상한을 거치고, 영물이 준 피해로는 다시 뽑지 않는다(BEAST) */
const BEAST='r3280',BST=()=>window.__STORYWORLD_TOWER_BEAST_R3280__;
function mountBeast(T,scene){return G(()=>BST().mount({T,scene,texture:u=>texture(T,G(()=>urlFor(u),u)),init:t=>R.r.renderer.initTexture(t),calm:()=>!!G(()=>settings.reducedMotion,false),heroId:()=>R.heroId,eligible:()=>!!window.SpiritBeastPassive.eligibleId(),rnd:()=>Math.random(),base:()=>HERO_DMG[R.H.kind==='melee'?'melee':'shot'],
 hero:()=>R.H,boss:()=>R.B?{x:R.B.x,z:R.B.z,dead:R.B.dead||R.phase!=='fight',r:SIZE.bossR*R.B.scale,h:bossHeight(R.spec)*R.B.scale}:null,ground:groundAt,ray:(x,z,a,len)=>camCollide({x,y:.8,z},{x:x-Math.sin(a)*len,y:.8,z:z-Math.cos(a)*len},R.boxes||[],{margin:0,min:0,ceil:9,bound:11.6}).t*len,
 hurt:(v,big)=>hurtBoss(v,big?.05:.02,false,BEAST),slow:t=>{if(R.B)R.B.slow=Math.max(R.B.slow||0,t);},cue:(h,k)=>window.SpiritBeastPassive.cue(h,k),
 heal:s=>{const H=R.H,m=G(()=>maxHP(),0),p=G(()=>attackPower()*window.SpiritBeastPassive.catalog.michaela.power,0);if(H&&!H.dead&&H.hp<1&&m>0)H.hp=Math.min(1,H.hp+Math.min(.025*s,p*s*.16/m));}}),null);}
function loadStep(t,k){try{const a=q('.r87-loadstep'),b=q('.r87-loadbar i');if(a)a.textContent=t;if(b)b.style.width=Math.round(clamp(k,0,1)*100)+'%';}catch(_){}}
function disposeTree(o){if(!o)return;o.traverse(n=>{if(n.geometry)n.geometry.dispose();/* R1510d: 스킨 메시 뼈 텍스처(드나들 때마다 2개씩 쌓이던 것) — three 가 다음 그릴 때 다시 만든다 */if(n.isSkinnedMesh&&n.skeleton&&n.skeleton.dispose)n.skeleton.dispose();if(n.userData&&n.userData.r87Shared)return;const ms=n.material?(Array.isArray(n.material)?n.material:[n.material]):[];for(const m of ms){for(const k of Object.keys(m)){const v=m[k];if(v&&v.isTexture)v.dispose();}m.dispose();}});}
function disposeScene(){if(!R.scene)return;try{ngDispose();if(R.sl){R.sl.dispose();R.sl=null;}if(R.bst){R.bst.dispose();R.bst=null;}if(R.td){R.td.dispose();R.td=null;}for(const f of R.fx)releaseFx(f,true);R.fx=[];R.shots=[];R.meteors=[];for(const a of [R.hero3d,R.boss3d])if(a)try{a.mixer.stopAllAction();a.mixer.uncacheRoot(a.inner);}catch(_){}
  for(const q of R.posts||[]){q.o.material=q.m;if(q.c)q.c.dispose();}for(const m of R.dressMats||[])m.dispose();R.posts=null;R.dressMats=null;
  disposeTree(R.scene);for(const v of R.tex.values())if(v.tex)v.tex.dispose();R.tex.clear();if(R.fxGeo)R.fxGeo.dispose();}catch(e){fail(e);}
 R.scene=null;R.doorOf=null;R.doorS=null;R.bossKey=null;R.ground=null;R.cam=null;R.hero3d=null;R.boss3d=null;R.fxGeo=null;R.cacheRoom=null;stats.disposed++;}

// ── 이펙트 판(프레임 시트·한 장 그림) ──
const FX_CAP=60;
function spawnFx(key,opt){const e=R.tex.get(key);if(!e||!e.tex||!R.scene)return null;const T=R.T;if(R.fx.length>=FX_CAP)releaseFx(R.fx.shift());
 const tex=e.tex.clone();tex.needsUpdate=true;const def=e.def;if(def){const rows=Math.ceil(def.n/def.cols);tex.repeat.set(1/def.cols,1/rows);}
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,blending:(opt.add!=null?opt.add:def&&def.add)?T.AdditiveBlending:T.NormalBlending});
 if(opt.color!=null)mat.color.setHex(opt.color);if(def&&def.r1511&&opt.use!=='ground'&&!opt.depth){mat.depthTest=false;}/* R1511: 영웅 앞 휘두름·뻗는 띠는 3인칭 뒤 시점에서 영웅 몸 뒤에 있어 몸에 가려졌음 → 깊이 검사 끔(짧게 사는 판만, 바닥 판은 그대로) */stats.fx[key]=(stats.fx[key]||0)+1;const m=new T.Mesh(R.fxGeo,mat);m.renderOrder=opt.use==='ground'?1:3;m.frustumCulled=false;R.scene.add(m);
 const f=Object.assign({key,def,mesh:m,tex,t0:R.t,use:'air',role:def?def.role:'air',size:def?def.size:1.5,dur:def?(def.dur||0):.3,x:0,y:1,z:0,yaw:0,grow:0,base:def?def.base:.9,id:R.fxN=(R.fxN|0)+1},opt);if(f.use!=='ground'&&f.use!=='shot')f.y+=groundAt(f.x,f.z);R.fx.push(f);return f;}
function releaseFx(f,all){if(!f||f.dead)return;f.dead=true;try{R.scene&&R.scene.remove(f.mesh);f.mesh.material.dispose();f.tex.dispose();}catch(e){fail(e);}if(!all){const i=R.fx.indexOf(f);if(i>=0)R.fx.splice(i,1);}}
// R1511: 영웅 동작(a·q·w·e·r·ego·hit·rainHit) → 표의 프레임 시트 판들. 하나라도 나오면 그 수(0 이면 부른 쪽이 옛 그림으로).
function hfPlanNow(){const P=R.hfPure,H=R.H;if(!P||!H)return null;const k=R.heroId+'|'+H.kind;if(R.hfKey!==k){R.hfKey=k;R.hfPlan=G(()=>P.plan(R.heroId,H.kind),null);}return R.hfPlan;}
// R1609: 새 몸이 든 총의 총구(높이는 발바닥에서). 총이 없거나 예전 몸이면 null
function muzzle(){return G(()=>HM().muzzle(R.hero3d),null);}
function hfx(act,o){const P=hfPlanNow(),L=P&&P[act];if(!L)return 0;o=o||{};const H=R.H,yaw=fin(o.yaw)?o.yaw:H.yaw,fx=-Math.sin(yaw),fz2=-Math.cos(yaw),mz=L.some(p=>p.muz)?muzzle():null;let n=0;
 for(const p of L){const key='x:'+p.sheet,e=R.tex.get(key);if(!e||!e.tex)continue;const d=e.def,sz=p.size*(o.k||1),ax=d.ax||1;let x=fin(o.x)?o.x:H.x,z=fin(o.z)?o.z:H.z;let y=fin(o.y)?o.y:p.y;const ya=yaw+(p.yawOff||0)*D2R,dx=-Math.sin(ya),dz=-Math.cos(ya);
  if(p.tgt&&!fin(o.x)){const B=R.B;if(B&&!B.dead&&Math.hypot(B.x-H.x,B.z-H.z)<14){const k=Math.max(0,Math.hypot(B.x-H.x,B.z-H.z)-SIZE.bossR*B.scale*.6),L2=Math.hypot(B.x-H.x,B.z-H.z)||1;x=H.x+(B.x-H.x)/L2*k;z=H.z+(B.z-H.z)/L2*k;}else{x+=fx*2.6;z+=fz2*2.6;}/* 목표 자리 = 보스 몸 앞(영웅 쪽) */}else 
  if(p.aim&&!fin(o.x)){const t=aimPoint();x=t.x;z=t.z;}else if(p.use==='axial'){const m=p.muz?mz:null,c=R.hfPure.lay(p,sz,ax,{x,z},dx,dz,m);x=c.x;z=c.z;if(m)y=m.y+groundAt(H.x,H.z)-groundAt(x,z);/* R1609: 총에서 뻗는 띠는 총구 높이에서 */}else if(p.muz&&mz){x=mz.x;z=mz.z;y=mz.y+groundAt(H.x,H.z)-groundAt(x,z);}else if(p.at){x+=dx*p.at;z+=dz*p.at;}
  const q={use:p.use,depth:!!p.depth,role:p.role,base:p.base,size:sz,ax,x,y,z,dur:d.dur,grow:p.grow||0,color:p.color,add:p.add,dx,dz,mirror:!!o.mirror,tilt:o.tilt||0,roll:o.roll||0,loop:!!p.loop,st:p.start,spin:p.use==='ground'?-yaw:0,alphaMul:o.alphaMul};
  /* 먹 그림자: 같은 칸을 먹색·일반 합성으로 조금 크게 밑에 — 밝은 바닥·가산 합성에서도 흰 획이 읽히게(환도 먹+흰) */if(p.ink){const g=spawnFx(key,Object.assign({},q,{color:0x15111c,add:false,base:p.base*.55,size:sz*1.05}));if(g)g.mesh.renderOrder=p.use==='ground'?1:4;}
  const f=spawnFx(key,q);if(f){n++;if(p.use!=='ground')f.mesh.renderOrder=5;}}
 if(n){stats.hfx=stats.hfx||{};stats.hfx[act]=(stats.hfx[act]||0)+1;}return n;}
const _v={};
function updateFx(){const cam=R.cam,T=R.T,TW=G(()=>TWR().pure,null);if(!cam||!TW)return;const cp=cam.position;
 const hs=project(R.H.x,1,R.H.z),hTop=project(R.H.x,SIZE.hero,R.H.z),hh=Math.abs(hs.y-hTop.y)||1;
 for(let i=R.fx.length-1;i>=0;i--){const f=R.fx[i];const age=R.t-f.t0;
  if(f.until!=null?R.t>f.until:(!(f.def&&f.def.loop)&&f.dur>0&&age>f.dur)){releaseFx(f);continue;}
  if(f.follow){f.x=f.follow.x;f.z=f.follow.z;}
  const m=f.mesh;let s=f.size*(1+(f.grow||0)*Math.min(1,age/(f.dur||.3)));
  if(f.def){const fr=f.def.r1511&&R.hfPure?R.hfPure.frame(f.def,age,f.loop,f.st):TW.sfxFrame(f.def,age,f.p),rows=Math.ceil(f.def.n/f.def.cols),c=fr%f.def.cols,rr=Math.floor(fr/f.def.cols);f.fr=fr;f.tex.offset.set(c/f.def.cols,1-(rr+1)/rows);}
  m.position.set(f.x,f.use==='ground'?groundAt(f.x,f.z)+.05+(f.lift||0):f.y,f.z);
  let flip=1;if(f.use==='ground'){m.quaternion.setFromEuler(new T.Euler(-Math.PI/2,0,f.spin||0));}
  else if(f.use==='axial'||f.use==='shot'&&f.def&&f.def.r1511){/* R1511 axial: 띠 가로축 = 세계 진행 방향, 면은 그 축을 돌려 카메라 쪽(원근으로 앞쪽이 줄어듦 — 3인칭 뒤 시점에서 앞으로 뻗는 것이 막대로 서지 않게) */
   let ux=f.use==='shot'?f.vx||0:f.dx||0,uy=f.use==='shot'?f.vy||0:0,uz=f.use==='shot'?f.vz||0:f.dz||0;const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
   let nx=cp.x-f.x,ny=cp.y-f.y,nz=cp.z-f.z;const dp=nx*ux+ny*uy+nz*uz;nx-=ux*dp;ny-=uy*dp;nz-=uz*dp;let nl=Math.hypot(nx,ny,nz);if(nl<1e-5){nx=0;ny=1;nz=0;nl=1;}nx/=nl;ny/=nl;nz/=nl;
   const V=T.Vector3;(_v.m||(_v.m=new T.Matrix4())).makeBasis(new V(ux,uy,uz),new V(ny*uz-nz*uy,nz*ux-nx*uz,nx*uy-ny*ux),new V(nx,ny,nz));m.quaternion.setFromRotationMatrix(_v.m);if(f.mirror)flip=-1;}
  else{m.quaternion.copy(cam.quaternion);
   if(f.use==='swing'){/* R1511 swing: 영웅 앞을 옆으로 가로지르는 호 — 화면에서 영웅 오른쪽 방향 각(+연타 기울기), 늘 왼→오로 읽히게 */const a=project(f.x,f.y,f.z),b=project(f.x-(f.dz||0)*.5,f.y,f.z+(f.dx||0)*.5);let ang=Math.atan2(-(b.y-a.y),b.x-a.x);if(Math.cos(ang)<0)ang+=Math.PI;m.rotateZ(ang+(f.tilt||0));if(f.mirror)flip=-1;}
   else if(f.use==='shot'&&(f.vx||f.vz||f.vy)){const a=project(f.x,f.y,f.z),b=project(f.x+(f.vx||0)*.1,f.y+(f.vy||0)*.1,f.z+(f.vz||0)*.1);const ang=Math.atan2(-(b.y-a.y),b.x-a.x);m.rotateZ(ang);}
   else if(f.roll)m.rotateZ(f.roll);}
  m.scale.set(s*(f.ax||1),s*flip,1);
  const d=Math.hypot(f.x-cp.x,(f.use==='ground'?0:f.y)-cp.y,f.z-cp.z);
  let ov=0;if(f.use!=='ground'){const p=project(f.x,f.y,f.z),rad=s*(hh/SIZE.hero)/2;const dd=Math.hypot(p.x-hs.x,p.y-hs.y);const fxNear=d<Math.hypot(R.H.x-cp.x,1-cp.y,R.H.z-cp.z);if(fxNear&&dd<rad)ov=clamp(1-dd/Math.max(rad,1e-6),0,1)*.9+.1;}
  let a=(f.flash?flashAlpha(age):fxAlpha(f.role,age,ov,f.base))*nearFade(d)*(f.fade?Math.max(0,1-age/f.dur):1);if(f.alphaMul!=null)a*=f.alphaMul;
  m.material.opacity=a;m.visible=a>.01;}}
// R1492f 검사용: 화면에서 보스 상자 중 영웅 상자에 가려진 비율(0~1)·보스 상자 넓이(화면 비율)·보스 테두리광 재질 수
function screenRect(obj){if(!obj||!R.T||!R.cam)return null;obj.updateMatrixWorld(true);const b=new R.T.Box3().setFromObject(obj);if(b.isEmpty())return null;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 for(let i=0;i<8;i++){const v=new R.T.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(R.cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);}
 return {x0:clamp(x0,-1,1),x1:clamp(x1,-1,1),y0:clamp(y0,-1,1),y1:clamp(y1,-1,1)};}
// R1500 검사용: 영웅 머리·가슴·발 점이 화면 안(NDC −1~1, 카메라 앞)에 있는지
function heroScreen(){const H=R.H,cam=R.cam;if(!H||!cam||!R.T)return null;cam.updateMatrixWorld();const g=H.gy||0,out={};
 for(const [k,y] of [['head',1.7],['chest',1.15],['feet',.1]]){const w=new R.T.Vector3(H.x,g+y,H.z),c=w.clone().applyMatrix4(cam.matrixWorldInverse),v=w.project(cam);out[k]={x:+v.x.toFixed(3),y:+v.y.toFixed(3),front:c.z<-.05};}
 return out;}
function coverProbe(){const h=screenRect(R.hero3d&&R.hero3d.obj),b=screenRect(R.boss3d&&R.boss3d.obj);if(!h||!b)return null;const a=r=>Math.max(0,r.x1-r.x0)*Math.max(0,r.y1-r.y0);
 const ix=Math.max(0,Math.min(h.x1,b.x1)-Math.max(h.x0,b.x0)),iy=Math.max(0,Math.min(h.y1,b.y1)-Math.max(h.y0,b.y0)),ba=a(b);
 return {cover:ba>0?+(ix*iy/ba).toFixed(3):1,bossArea:+(ba/4).toFixed(3),rim:R.boss3d.rim||0,hero:h,boss:b};}
function project(x,y,z){const v=_v.p||(_v.p=new R.T.Vector3());v.set(x,y,z).project(R.cam);return {x:v.x,y:v.y};}

// ── 상태 넘김 ──
function syncFromEngine(){const c=centre(),e=engineBoss(),max=G(()=>maxHP(),100);const ph=fromEngine({x:G(()=>player.x,c.x),y:G(()=>player.y,c.y+7)},c);
 R.H={x:ph.x,z:ph.z,yaw:0,hp:clamp(G(()=>player.hp,max)/max,0,1),max,iframe:0,cd:{atk:0,skill:0,dodge:0,guard:0,w:0,e:0,r:0,ego:0},guardT:-1,atkT:-1,combo:0,dash:null,moving:false,dead:false,kind:heroKind(R.heroId,heroDef(R.heroId))};
 let pb=e?fromEngine(e,c):{x:0,z:-.5};const pb0=pb,fresh=R.firstFight;if(fresh)pb=bossStart(R.H,pb);
 R.B={x:pb.x,z:pb.z,yaw:0,hp:e?clamp(e.hp/e.maxHp,0,1):1,enr:false,st:R.firstFight?'intro':'chase',t:0,pat:null,cd:{swing:.8,slam:3,meteor:4,volley:5},think:0,scale:1,dead:false,deadT:0,flinch:0};
 R.B.enr=enraged(R.B.hp,false);if(R.B.enr){R.B.scale=ENRAGE.size;}
 R.look.yaw=fresh?facingYaw(pb0.x-R.H.x,pb0.z-R.H.z):facingYaw(R.B.x-R.H.x,R.B.z-R.H.z);R.look.pitch=-.28;/* R1492f: 첫 시작은 원래 줄을 보게 → 비킨 보스가 영웅 옆으로 보임 */R.H.yaw=R.look.yaw;R.B.yaw=facingYaw(R.H.x-R.B.x,R.H.z-R.B.z);R.firstFight=false;}
function syncToEngine(won){const c=centre(),e=engineBoss();if(!c||!R.H||!R.B)return;const max=G(()=>maxHP(),R.H.max);
 try{const p=toEngine(R.H,c);player.x=p.x;player.y=p.y;player.hp=Math.max(1,Math.round(hpSync(R.H.hp,max)));}catch(err){fail(err);}
 try{command=null;}catch(_){}try{target=null;}catch(_){}try{route=[];}catch(_){}try{keys.clear();}catch(_){}
 if(e){try{const b=toEngine(R.B,c);e.x=b.x;e.y=b.y;
  /* 탑 보스 hp 는 무한생존 초당 6% 지킴이(getter/setter, 엔진 시간 창)로 감싸여 있다. 완전 3D 동안 엔진 시간이 멈춰 창이 안 비므로 그냥 넣으면 6% 만 깎인다
     → 완전 3D 안에서 같은 초당 상한(BOSS_DPS)을 이미 지켰으니 값을 바로 넣고 지킴이를 새로 건다(탑이 보스를 만들 때와 같은 함수). */
  const v=won?0:Math.max(1,hpSync(R.B.hp,e.maxHp));Object.defineProperty(e,'hp',{configurable:true,enumerable:true,writable:true,value:v});
  if(won){if(typeof killEnemy==='function')killEnemy(e);}
  else{const g=G(()=>window.__STORYWORLD_SURVIVAL_R600__.pure.guardBossHp,null);if(typeof g==='function')g(e,()=>G(()=>time,0));}}catch(err){fail(err);}}}

// ── 들어가기·나오기 ──
async function enter3d(){if(R.active||R.phase==='loading')return false;const T0=TWR();if(!T0||!doc)return false;const st=T0.state(),r=host();
 const o=offer({enabled:conf().enabled,towerActive:st.active&&G(()=>T0.here(),false),phase:st.phase,bossKey:st.bossKey,hasGlb:!!bossGlbOf(st.bossKey,window),lowTier:st.mode!=='3d',glLost:!r||G(()=>r.renderer.getContext().isContextLost(),true)});
 if(!o.full3d){try{toast(REASON[o.reason]||'완전 3D 를 쓸 수 없습니다',2.6);}catch(_){}return false;}
 if(!engineBoss()||!centre())return false;
 R.phase='loading';R.pauseEngine=true;hookEngine();holdEngine();const h=ensureHud();if(h){h.style.display='block';setPanels('load');}
 let ok=false;try{ok=await Promise.race([ensureScene(r),new Promise((_,rej)=>setTimeout(()=>rej(Error('완전 3D 불러오기 30초 넘음')),30000))]);}catch(e){fail(e);ok=false;}
 const st2=TWR().state();if(!ok||R.phase!=='loading'||!st2.active||st2.phase!=='fight'||host()!==r||!engineBoss()){
  stats.loadFails+=ok?0:1;if(R.phase==='loading'){R.phase='off';R.pauseEngine=false;holdEngine();if(h)h.style.display='none';}if(!ok)try{toast('완전 3D 를 불러오지 못해 쿼터뷰로 계속합니다',3);}catch(_){}return false;}
 syncFromEngine();R.fx.length&&R.fx.splice(0).forEach(f=>releaseFx(f,true));R.shots=[];R.meteors=[];R.dps=[];R.sl&&R.sl.clear();R.td&&R.td.clear();R.t=0;R.last=clock();R.hitstop=0;R.shake=0;R.paused=false;dropHeld();R.endAt=0;
 hideEngineUI(r);setPanels(null);const tc=q('.r87-touch'),tm=isTouch();if(tc)tc.style.display=tm?'block':'none';R.hud.classList.toggle('r87-tm',tm);if(tm)padIcons();{const hi=q('.r87-hint');if(hi)hi.innerHTML=tm?'왼쪽을 끌어 이동 · 오른쪽 화면을 끌어 시점<br>공명은 누르고 있기 · 고정은 보스 고정 시점':KEY_HINTS[preset()];}paintControls();{const bn=q('.r87-boss .nm');if(bn)bn.textContent=bossName();}slotOn('lock',lockOn());q('.r87-hero .nm').textContent=(G(()=>heroDef(R.heroId).name,'영웅'))+' · 완전 3D';
 R.active=true;R.phase='fight';stats.enters++;stats.switches++;if(R.btn)R.btn.style.display='none';
 R.r.renderer.domElement.addEventListener('webglcontextlost',onLost,false);
 q('.r87-hero .nm').textContent+=G(()=>window.__STORYWORLD_SELF_RECOVERY_R2100__.label(selfFloor()),'');/* R2100 자아 회복도와 이 층 권장치 */placeActors();if(R.B.st==='intro'){R.B.t=1.1;play(R.boss3d,'cast',{once:true});hudMsg(bossName(),1.6);}else play(R.boss3d,'idle');play(R.hero3d,'idle');return true;}
function setPanels(which){for(const k of ['pause','load']){const p=q('.r87-'+k);if(p)p.style.display=which===k?'block':'none';}}
function onLost(){if(!R.active)return;stats.glLost++;leave3d('abort','gpu');try{toast('GPU 연결이 끊겨 쿼터뷰로 돌아갑니다',3);}catch(_){}}
function leave3d(why,reason){if(!R.active&&R.phase!=='loading')return false;const was=R.active;R.leaving=true;
 try{if(R.r)R.r.renderer.domElement.removeEventListener('webglcontextlost',onLost,false);}catch(_){}
 if(G(()=>doc.pointerLockElement,null))G(()=>doc.exitPointerLock(),null);
 R.active=false;R.paused=false;setPanels(null);if(R.hud)R.hud.style.display='none';restoreEngineUI();dropHeld();if(R.H)R.H.dashHit=null;R.sl&&R.sl.clear();R.bst&&R.bst.clear();R.input.joy=null;R.input.look=null;
 if(was&&why!=='abort'||why==='abort'&&reason==='gpu'&&was)syncToEngine(why==='won');
 R.phase='off';R.pauseEngine=false;holdEngine();R.leaving=false;stats.leaves++;if(why==='quarter')stats.switches++;
 if(reason==='gpu'||reason==='error'){disposeScene();}
 return true;}
/* 3D 도중 쿼터뷰로 바꾸면 이번 탑이 끝날 때까지 쿼터뷰 */function toQuarter(){R.swapped='quarter';return leave3d('quarter');}
async function exitTower(){leave3d('quarter');try{await TWR().exit();}catch(e){fail(e);}}

// ── 한 프레임 ──
const _cam={};
function render3d(){const r=host();if(!r||r!==R.r||!R.scene){leave3d('abort','gpu');return;}const gl=r.renderer;
 if(G(()=>gl.getContext().isContextLost(),false)){onLost();return;}
 const t0=clock();let dt=Math.min(.05,Math.max(0,t0-R.last));R.last=t0;R.dtLast=dt;
 if(!R.paused&&!R.qaHold&&!panelOpen()&&!G(()=>loading,false))step(dt);
 if(!R.paused&&!panelOpen()&&!G(()=>loading,false))camKeys(dt);
 placeActors();placeCamera(dt);updateFx();R.sl&&R.sl.draw(slayerCam());R.td&&R.td.draw(R.cam);R.bst&&R.bst.draw({x:R.cam.position.x,y:R.cam.position.y,z:R.cam.position.z,q:R.cam.quaternion});
 const cv=gl.domElement,w=Math.max(1,cv.clientWidth|0),h=Math.max(1,cv.clientHeight|0),pr=gl.getPixelRatio();
 if(Math.abs(cv.width-Math.round(w*pr))>1||Math.abs(cv.height-Math.round(h*pr))>1)gl.setSize(w,h,false);
 if(Math.abs(R.cam.aspect-w/h)>1e-4){R.cam.aspect=w/h;R.cam.updateProjectionMatrix();}
 if(R.boss3d.draw)try{R.boss3d.draw(R.cam,h);}catch(e){fail(e);}
 gl.setRenderTarget(null);gl.setScissorTest(false);gl.setViewport(0,0,w,h);gl.clear(true,true,true);const ar=gl.info.autoReset;gl.info.autoReset=true;gl.render(R.scene,R.cam);
 const pf=R.perf,ms=(clock()-t0)*1000;pf.frames++;pf.ms=pf.ms*.95+ms*.05;pf.worst=Math.max(pf.worst*.995,ms);pf.calls=gl.info.render.calls;pf.tris=gl.info.render.triangles;gl.info.autoReset=ar;stats.frames++;
 if(t0-R.lastHud>.08){R.lastHud=t0;hudTick();}}
function slayerCam(){const c=R.cam,e=c.matrixWorld.elements;return {x:c.position.x,y:c.position.y,z:c.position.z,yaw:facingYaw(-e[8],-e[10])};}
// 발 높이 재기(검사·발 맞춤 공용): 지금 자세의 스킨 메시 맨 아래 y 와 그 자리 방 바닥 y(위에서 아래로 광선).
function feetProbe(){const h=R.hero3d,T=R.T;if(!h||!T||!R.scene)return null;h.obj.updateMatrixWorld(true);let lo=Infinity;
 h.inner.traverse(o=>{if(!o.isMesh||!o.visible)return;try{if(o.isSkinnedMesh&&o.computeBoundingBox)o.computeBoundingBox();else if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=(o.isSkinnedMesh?o.boundingBox:o.geometry.boundingBox).clone().applyMatrix4(o.matrixWorld);if(bb.min.y<lo)lo=bb.min.y;}catch(_){}});
 const ray=new T.Raycaster(new T.Vector3(R.H.x,4,R.H.z),new T.Vector3(0,-1,0),0,8),skip=new Set();h.obj.traverse(o=>skip.add(o));if(R.boss3d)R.boss3d.obj.traverse(o=>skip.add(o));
 const tg=[];R.scene.traverse(o=>{if(o.isMesh&&!skip.has(o)&&o.visible&&!(o.material&&o.material.transparent))tg.push(o);});const hit=ray.intersectObjects(tg,false).find(x=>x.face&&x.face.normal&&x.object.matrixWorld&&Math.abs(new T.Vector3().copy(x.face.normal).transformDirection(x.object.matrixWorld).y)>.7);
 return {feet:fin(lo)?+lo.toFixed(4):null,floor:hit?+hit.point.y.toFixed(4):null,obj:+h.obj.position.y.toFixed(4),boss:R.boss3d&&R.B?{y:+R.boss3d.obj.position.y.toFixed(4),g:groundAt(R.B.x,R.B.z)}:null};}
// 결투단·계단 위에 서기(R1487e): 방 메시 중 낮은 것(바닥·단·계단)만 광선 대상, 0.25 m 칸마다 한 번 재고 기억.
function groundSetup(T,root){R.ground={T,targets:[],cache:new Map(),ray:null};if(!root)return;root.updateMatrixWorld(true);const bb=new T.Box3();
 root.traverse(o=>{if(!o.isMesh||(o.material&&o.material.transparent))return;bb.setFromObject(o);if(bb.min.y<GROUND_MAX-.05)R.ground.targets.push(o);});R.ground.ray=new T.Raycaster();R.ground.ray.far=6;}
function groundAt(x,z){const g=R.ground;if(!g||!g.ray||!g.targets.length||!fin(x)||!fin(z))return 0;const k=Math.round(x*4)+':'+Math.round(z*4);let v=g.cache.get(k);if(v!=null)return v;
 const T=g.T,qx=Math.round(x*4)/4,qz=Math.round(z*4)/4;g.ray.set(new T.Vector3(qx,GROUND_MAX+1.2,qz),new T.Vector3(0,-1,0));
 const n=new T.Vector3(),hits=g.ray.intersectObjects(g.targets,false).map(h=>{let ny=0;if(h.face){n.copy(h.face.normal).transformDirection(h.object.matrixWorld);ny=n.y;}return {y:h.point.y,ny};});
 v=groundPick(hits);if(g.cache.size>6000)g.cache.clear();g.cache.set(k,v);return v;}
function bossSpec(key){const e=G(()=>TWR().roster().find(x=>x&&x.key===key),null);return {key,name:G(()=>e.name,null)||G(()=>engineBoss().name,null)||'탑 보스',mid:!!(e&&e.mid),zone:G(()=>e.zone,null),glb:bossGlbOf(key,window)};}
const bossName=()=>R.spec&&R.spec.name||'탑 보스';const shortName=()=>bossName().split(' · ')[0];
function placeActors(){const H=R.H,B=R.B,h=R.hero3d,b=R.boss3d;if(!H||!h||!b)return;
 H.gy=easeGround(H.gy,groundAt(H.x,H.z),R.dtLast||1/60);h.obj.position.set(H.x,H.gy,H.z);h.obj.rotation.set(H.dead?-Math.PI/2*Math.min(1,H.deadT*2):0,H.yaw+Math.PI,0);
 B.gy=easeGround(B.gy,groundAt(B.x,B.z),R.dtLast||1/60);b.obj.position.set(B.x,B.gy,B.z);b.obj.rotation.y=B.yaw+Math.PI;const s=B.scale;b.obj.scale.set(s,s,s);
 MO().place(h,{dead:H.dead,deadT:H.deadT,guard:H.guardT>=0,moving:H.moving&&!H.dash,speed:H.speed,kind:H.kind},R.t);if(HM())HM().frame(h,{attacking:H.atkT>=0,atkT:H.atkT});MO().place(b,{moving:b.cur===b.acts.walk,scale:B.scale},R.t);}
// 일시정지 3(탑 나가기)은 두 번 눌러야 함 — 3 은 싸울 때 '보스 고정'이라 습관처럼 눌러 탑을 날리지 않게(R1487k 자체 리뷰)
function exitArmed(now){return !!R.exitArm&&now-R.exitArm<EXIT_CONFIRM_S;}
function armExit(){R.exitArm=clock();const b=q('.r87-pause [data-r87="exit"]');if(b)b.textContent='3 · 한 번 더 누르면 탑에서 나감';}
function disarmExit(){R.exitArm=0;const b=q('.r87-pause [data-r87="exit"]');if(b)b.textContent='3 · 탑에서 나가기';}
function preset(){if(!R.ctrl)R.ctrl=presetOf(LS.get(CTRL_KEY));return R.ctrl;}
function setPreset(v){R.ctrl=presetOf(v);LS.set(CTRL_KEY,R.ctrl);R.lockOn=lockDefault(LS.get(lockKey()),R.ctrl);R.input.keys.clear();R.input.cam.clear();R.input.guard=false;paintControls();}
function lockKey(){return LOCK_KEY+(preset()==='mouse'?'.mouse':'');}/* 보스 고정 기억은 조작 방식마다 따로 */
// R1550c 초근접(사용자 2026-12-22 "초근접샷하면 지금처럼 얼굴보이게"): 바퀴로 2.4 m 보다 더 당기면(1.2 m 까지) 어깨 너머 자리가 가운데로, 높이가 얼굴로 옮겨 간다. 0 = 예전 시점, 1 = 얼굴 앞. 키(확대)는 2.4 m 그대로.
function lockOn(){if(R.lockOn==null)R.lockOn=lockDefault(LS.get(lockKey()),preset());return R.lockOn;}
function setLock(v){R.lockOn=!!v;LS.set(lockKey(),R.lockOn?'on':'off');slotOn('lock',R.lockOn);}
// 숫자키 시점 + 보스 고정(실제 시간 dt — 타격 멈춤과 무관)
function camKeys(dt){const L=R.look;if(R.input.cam.size){const n=camKeyStep(L,R.input.cam,dt);L.yaw=n.yaw;L.pitch=n.pitch;L.dist=n.dist;}
 const H=R.H,B=R.B;if(lockOn()&&H&&B&&!B.dead&&!H.dead&&!R.input.cam.has('camL')&&!R.input.cam.has('camR')&&!R.input.cam.has('camU')&&!R.input.cam.has('camD')){
  const t=lockLook({hx:H.x,hz:H.z,bx:B.x,bz:B.z,eye:(H.gy||0)+2.6,bmid:(B.gy||0)+bossHeight(R.spec)*.5*(B.scale||1),dist:L.dist});const n=lockStep(L,t,dt);L.yaw=n.yaw;L.pitch=n.pitch;}}
const aimBoxes=()=>{const c=R.cam&&cutSides(R.cam.position);return c&&(c.N||c.S||c.E||c.W)?R.camBoxes:R.boxes;};
// 안쪽 기둥(P01)·비석(P02)·사슬(P03): 보스를 가리는 동안만 재질을 복제해 옅게, 비키면 원래 재질로
function postsOf(scene){const L=[];if(scene)scene.traverse(o=>{if(!o.isMesh||!o.userData.r1487||Array.isArray(o.material)||!/^P0[123]/.test(/^P0/.test(o.name)?o.name:o.parent&&o.parent.name||''))return;const p=o.getWorldPosition(new R.T.Vector3());L.push({o,x:p.x,z:p.z,m:o.material,c:null,a:1});});return L;}
function seeThrough(k){const Bo=R.B,rl=R.boss3d&&R.boss3d.obj.userData.r1558Rim;if(rl&&rl.base)rl.col.copy(rl.base).multiplyScalar(rimBoost(R.sho));for(const q of R.posts||[]){const hid=Bo&&!Bo.dead&&between(R.cam.position,Bo,q,.45+bossHeight(R.spec)*(Bo.scale||1)*.42);q.a+=((hid?SEE_A:1)-q.a)*k;
 if(q.a>.985){if(q.o.material!==q.m)q.o.material=q.m;if(!hid)q.a=1;continue;}
 if(!q.c){q.c=q.m.clone();q.c.onBeforeCompile=q.m.onBeforeCompile;q.c.transparent=true;}q.c.opacity=q.a;q.o.material=q.c;}}
function placeCamera(dt){const H=R.H,L=R.look,cam=R.cam;if(!H||!cam)return;const tgt=_cam.t||(_cam.t={x:0,y:0,z:0});tgt.x=H.x;tgt.z=H.z;
 const k=1-Math.exp(-(dt>0?dt:.016)*10);let free=0;if(L.dist<CAM_RATE.dmin){tgt.y=1.62+(H.gy||0);free=camCollide(tgt,orbit(tgt,L.yaw,L.pitch,L.dist,.08),R.boxes,{}).t>.98?1:0;}R.closeFree=(R.closeFree||0)+(free-(R.closeFree||0))*k;
 const dist=closeDist(L.dist,R.closeFree),cs=closeShot(dist),sho=(R.sho=(R.sho||.55)+(shoulder(cam.position)-(R.sho||.55))*k*.5)*(1-.85*cs);tgt.y=1.45+.17*cs+(H.gy||0);
 const want=orbit(tgt,L.yaw,L.pitch,dist,sho),cc=camCollide(tgt,want,R.camBoxes,{bound:outBound(camCollide(tgt,want,R.camBoxes,{bound:CAM_OUT}).pos)});let p=cc.pos;
 // 벽에 몰려 가까워지면 위로 올리고 시야를 넓힘(부드럽게)
 const hd=Math.hypot(p.x-H.x,p.z-H.z),lf=closeLift(cs>0?2.2-Math.max(0,Math.hypot(want.x-H.x,want.z-H.z)-hd):hd)/* 스스로 당긴 만큼은 벽에 몰린 것으로 치지 않음 */;R.lift=(R.lift||0)+(lf.up-(R.lift||0))*k;R.fovAdd=(R.fovAdd||0)+(lf.fov-(R.fovAdd||0))*k;
 if(R.lift>.01)p={x:p.x,y:Math.min(p.y+R.lift,ROOM.ceil-.15),z:p.z};const fov=70+R.fovAdd-30*cs,near=camNear(R.lift);if(Math.abs(cam.fov-fov)>.05||Math.abs(cam.near-near)>.005){cam.fov=fov;cam.near=near;cam.updateProjectionMatrix();}
 const sh=R.shake>0&&!G(()=>settings.reducedMotion,false)?R.shake:0;cam.position.set(p.x+(sh?Math.sin(R.t*91)*sh:0),p.y+(sh?Math.cos(R.t*83)*sh*.6:0),p.z);
 const f=forward(L.yaw,L.pitch),r=rightOf(L.yaw);
 // R1500(실플레이 12-19): 벽·구석에 몰려 카메라가 영웅 바로 뒤 위로 당겨지면 8 m 앞을 보던 시선 때문에 영웅이 화면 아래로 빠졌다 →
 //  당겨진 만큼(lift 0~1.2 → 0~1) 영웅 발 앞 1 m·허리 높이를 내려다보게 섞는다(벌어지면 예전 시선 그대로)
 const nk=clamp((R.lift||0)/1.2,0,1),fh=Math.hypot(f.x,f.z)||1,g=(R.camD=dist,R.shoNow=sho,aimDir()),ax=tgt.x+r.x*sho-f.x*dist+g.x*(dist+8),ay=tgt.y+f.y*8-(R.lift||0)*.35,az=tgt.z+r.z*sho-f.z*dist+g.z*(dist+8),nx=H.x+f.x/fh,ny=(H.gy||0)+.8,nz=H.z+f.z/fh;
 let lx=ax+(nx-ax)*nk,ly=ay+(ny-ay)*nk,lz=az+(nz-az)*nk;const Bo=R.B;
 if(nk>0&&Bo&&!Bo.dead&&lockOn()){const cp=cam.position,near=Math.atan2(ly-cp.y,Math.hypot(lx-cp.x,lz-cp.z)),want2=wallPitch({near,camY:cp.y,chestY:(H.gy||0)+1.15,heroD:Math.hypot(H.x-cp.x,H.z-cp.z),topY:(Bo.gy||0)+bossHeight(R.spec)*(Bo.scale||1),bossD:Math.hypot(Bo.x-cp.x,Bo.z-cp.z),fov:cam.fov*Math.PI/180}),pt=near+(want2-near)*Math.min(1,nk*3);
  ly=cp.y+Math.tan(pt)*Math.hypot(lx-cp.x,lz-cp.z);}
 cam.lookAt(lx,ly,lz);cam.updateMatrixWorld();
 if(R.doorOf!==R.scene){R.doorOf=R.scene;R.doorS=[];R.wallS=[];R.posts=postsOf(R.scene);if(R.scene)R.scene.traverse(o=>{if(!o.isMesh||!o.userData.r1487)return;const nm=wallSide(o.name)?o.name:o.parent&&o.parent.name||'',side=wallSide(nm);if(/^D01/.test(nm))R.doorS.push(o);else if(side)R.wallS.push([o,side]);});}
 {const cut=cutSides(cam.position),hide=cut.S||doorBlocks(cam.position);for(const o of R.doorS)o.visible=!hide;for(const [o,side] of R.wallS)o.visible=!(cut[side[0]]||side[1]&&cut[side[1]]);}
 seeThrough(k);
 // 카메라가 영웅에 너무 붙으면 몸을 반투명(벽에 몰린 때)
 const d=Math.hypot(cam.position.x-H.x,cam.position.y-1,cam.position.z-H.z),ha=heroAlpha(d),fade=ha<1;if(fade!==R.heroFaded){R.heroFaded=fade;R.hero3d.inner.traverse(o=>{if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material]){m.transparent=fade;m.opacity=ha;m.depthWrite=!fade;m.needsUpdate=true;}}});}
 R.heroA=ha;
 const cr=cs>.5?'0':'';if(cr!==R.crossOp){const c=q('.r87-cross');if(c){c.style.opacity=cr;R.crossOp=cr;}}// 초근접에서는 조준점이 얼굴을 가려 숨김
 R.camT=cc.t;}

// ── 게임 진행(시험판) ──
const rnd=()=>Math.random();
function step(dt){R.t+=dt;if(R.hitstop>0){R.hitstop-=dt;dt*=.08;}R.shake=Math.max(0,R.shake-dt*1.6);const H=R.H,B=R.B;
 if(R.msgUntil&&R.t>R.msgUntil){R.msgUntil=0;const m=q('.r87-msg');if(m)m.style.opacity='0';}
 heroStep(dt);bossStep(dt);shotsStep(dt);meteorStep(dt);ngUpdate(dt);R.sl&&R.sl.step(dt);R.bst&&R.bst.step(dt);
 R.hero3d.mixer.update(dt);R.boss3d.mixer.update(dt);
 MO().post(R.hero3d,dt,{moving:H.moving&&!H.dash,attacking:H.atkT>=0});MO().post(R.boss3d,dt,{});
 if(B.dead){B.deadT+=dt;if(B.deadT>1.4&&!B.pillar){B.pillar=true;spawnFx('E10',{use:'air',x:0,y:2.1,z:0,size:4.2});}if(B.deadT>(R.boss3d.endAt||3.2)&&R.phase==='won'){stats.wins++;leave3d('won');try{toast('무한의 탑 · '+shortName()+' 처치 — 봉인문이 열렸습니다',3);}catch(_){}}}
 if(H.dead){H.deadT+=dt;if(H.deadT>1.6&&R.phase==='lost')lose();}}
function heroStep(dt){const H=R.H,B=R.B,I=R.input,L=R.look;if(H.dead)return;for(const k of Object.keys(H.cd))H.cd[k]=Math.max(0,H.cd[k]-dt);H.iframe=Math.max(0,H.iframe-dt);guardStep(dt);
 const K=I.keys,dir=I.joy?moveDir({jx:I.joy.x,jy:I.joy.y},L.yaw):moveDir({f:K.has('up'),b:K.has('down'),l:K.has('left'),r:K.has('right')},L.yaw);
 const busy=H.atkT>=0&&H.atkT<.22,mag=Math.hypot(dir.x,dir.z),gd=H.guardT>=0;
 if(I.dodge){I.dodge=false;if(H.cd.dodge<=0){const back=!(mag>.1),d=back?{x:Math.sin(L.yaw),z:Math.cos(L.yaw)}:{x:dir.x/mag,z:dir.z/mag};H.dash={t:.28,dx:d.x,dz:d.z,k:back?.6:1};H.cd.dodge=1.1;H.iframe=Math.max(H.iframe,.35);
  /* R1511b: 멈춘 채 회피 = 보스(시선 앞)를 바라본 채 뒤로 물러나는 백스텝(전에는 뒤쪽으로 돌아 보스를 등지고 구름), 움직이며 회피는 진행 방향으로 구름 */H.yaw=back?L.yaw:facingYaw(d.x,d.z);MO().ev(R.hero3d,back?'backstep':'dodge',{t:R.t});}}
 let mv={x:0,z:0};if(H.dash){const bk=H.dash.k<1,t1=H.dash.t,t0=Math.max(0,t1-dt),uc=.15*.28/2,dist=(6.5/.28)*(H.dash.k||1)*(bk?.15*(Math.min(t1,uc)-Math.min(t0,uc))+(Math.max(t1,uc)**2-Math.max(t0,uc)**2)/.28:(t1-t0));/* R1519: 백스텝은 처음 빠르고 착지 쪽 감속 — [t0,t1] 조각 정확 적분(프레임률·렉 무관) */mv={x:H.dash.dx*dist,z:H.dash.dz*dist};H.dash.t=t0;if(H.dash.t<=0){H.dash=null;if(bk)R.shake=Math.max(R.shake||0,.05);/* 착지 작은 흔들림 */}}
 else if(mag>.01){const sp=5*(busy?moveSlow(H.kind):1)*(gd?GUARD.slow:1);H.speed=sp;mv={x:dir.x*sp*dt,z:dir.z*sp*dt};if(!busy)H.yaw=turn(H.yaw,facingYaw(dir.x,dir.z),14*dt);}
 const circles=B.dead?[]:[{x:B.x,z:B.z,r:SIZE.bossR*B.scale}];const np=slide(H,mv,SIZE.heroR,R.boxes,circles);H.x=np.x;H.z=np.z;H.moving=mag>.01||!!H.dash;
 if(H.dashHit){H.dashHit.t-=dt;if(H.dashHit.t<=0){const d=H.dashHit;H.dashHit=null;if(!B.dead&&inArc(H.x,H.z,d.yaw!=null?d.yaw:H.yaw,d.range,d.arc,B.x,B.z,SIZE.bossR*B.scale))hurtBoss(d.dmg,d.hs,false,d.act);}}
 // 공격(조준 = 카메라 방향)
 const interval=clamp(G(()=>heroDef(R.heroId).interval,.48),.35,.7);
 if(I.atk&&H.cd.atk<=0&&!gd){H.cd.atk=interval;H.atkT=0;H.combo=(H.combo%3)+1;H.yaw=L.yaw;H.hitDone=false;MO().ev(R.hero3d,'combo'+H.combo,{t:R.t,kind:H.kind});play(R.hero3d,'attack',{once:true,restart:true,speed:MO().atk(R.hero3d,H.kind==='melee'?.16:.1)||Math.max(1,(R.hero3d.acts.attack?R.hero3d.acts.attack.getClip().duration:.5)/(interval*1.15))});}
 if(I.skill){I.skill=false;if(lock3d('q'))lockMsg('q');else if(H.cd.skill<=0&&!gd){H.cd.skill=6;H.yaw=L.yaw;heroSkill();}}
 for(const k of ['w','e','r','ego']){if(!I[k])continue;I[k]=false;if(k!=='ego'&&lock3d(k)){lockMsg(k);continue;}if(H.cd[k]<=0&&!gd&&!H.dash){const S=k==='ego'?SKILLS.ego:rankSkill(SKILLS[H.kind][k],rank3d(k));H.cd[k]=S.cd;H.yaw=L.yaw;castSkill(k,S);}}
 if(H.atkT>=0){H.atkT+=dt;if(!H.hitDone&&H.atkT>=(H.kind==='melee'?.16:.1)){H.hitDone=true;heroStrike();}if(H.atkT>interval*1.1){H.atkT=-1;}}
 const want=H.atkT>=0?'attack':H.moving?'walk':'idle';if(want!=='attack'&&(R.hero3d.cur!==R.hero3d.acts[want]))play(R.hero3d,want);
 if(want==='walk'&&R.hero3d.acts.walk){const sp=H.dash?0:(H.speed||5)*(mag>.01?1:0);R.hero3d.acts.walk.timeScale=MO().walk(R.hero3d,sp,SIZE.hero)||walkRate(sp);}}
const newAct=()=>{R.act=(R.act|0)+1;};/* R3280: 공격 한 번의 번호. 여러 발·늦게 닿는 판정도 누른 그 번호로 영물을 한 번만 뽑는다 */
const turn=(a,b,k)=>{const d=wrapAng(b-a);return a+clamp(d,-k,k);};
function aimDir(){const f=forward(R.look.yaw,R.look.pitch),B=R.B,H=R.H;/* 어깨 너머로 비킨 카메라와 같은 조준선 */return R.aimF=R.shoNow>.56&&lockOn()&&B&&H&&!B.dead?turnIn(f,rightOf(R.look.yaw),R.shoNow,Math.max(2,Math.hypot(B.x-H.x,B.z-H.z)),R.camD||4.2):f;}
function heroStrike(){newAct();const H=R.H,B=R.B,fx=Math.sin(H.yaw),fz2=Math.cos(H.yaw);
 if(H.kind==='melee'){const cut=G(()=>HM().cut(R.hero3d),null);/* R1600: 새 몸이면 실제 칼끝이 지나는 길의 각도, 아니면 예전 세 각도 */if(!hfx('a',{mirror:H.combo===2,tilt:H.combo===1?.38:H.combo===2?-.38:.08,...cut,k:H.combo===3?1.2:1,alphaMul:R.sl&&R.sl.left()>0?.5:null/* R1814: W 의 검기가 나가는 동안은 제 궤적을 옅게(둘이 겹쳐 읽히지 않게) */}))spawnFx('ha',{use:'air',role:'air',x:H.x-fx*1.3,y:1.15,z:H.z-fz2*1.3,size:2.3,dur:.32,grow:.25,fade:true,roll:H.combo===2?Math.PI:0,base:.9});
  const dmg=HERO_DMG.melee*(H.combo===3?1.6:1);if(!B.dead&&inArc(H.x,H.z,H.yaw,2.7,110,B.x,B.z,SIZE.bossR*B.scale))hurtBoss(dmg,.045);
  R.sl&&R.sl.swing({yaw:H.yaw,...(cut||{tilt:H.combo===1?.38:H.combo===2?Math.PI-.38:.08}),arg:dmg*R.sl.mult});}
 else{shoot(HERO_DMG.shot,0);hfx('a',{mirror:H.combo===2});}}
function shoot(dmg,spread,o){o=o||{};const H=R.H,cam=R.cam,f=aimDir();const ox=H.x+Math.cos(H.yaw)*.25-Math.sin(H.yaw)*.4,oz=H.z-Math.sin(H.yaw)*.25-Math.cos(H.yaw)*.4,oy=1.3;
 // 조준점: 카메라 앞 방향으로 30 m(벽·보스에서 멈춤) → 영웅 손에서 그 점으로
 const cp=cam.position,far={x:cp.x+f.x*30,y:cp.y+f.y*30,z:cp.z+f.z*30},hit=camCollide({x:cp.x,y:cp.y,z:cp.z},far,aimBoxes(),{margin:0,min:0,ceil:9});const tp=hit.pos;
 let dx=tp.x-ox,dy=tp.y-oy,dz=tp.z-oz;const yaw0=Math.atan2(dx,dz)+(spread||0)*D2R;const hl=Math.hypot(dx,dz);dx=Math.sin(yaw0)*hl;dz=Math.cos(yaw0)*hl;const L=Math.hypot(dx,dy,dz)||1,sp=o.speed||24;
 const s={hero:true,act:R.act,x:ox,y:oy,z:oz,vx:dx/L*sp,vy:dy/L*sp,vz:dz/L*sp,life:1.4,dmg,r:.25};const sp0=G(()=>hfPlanNow().shot[0],null),sk=sp0&&R.tex.get('x:'+sp0.sheet)?'x:'+sp0.sheet:null;/* R1511: 탄 = 영웅 궤적 시트 반복(진행 방향 판) */
 s.fx=sk?spawnFx(sk,{use:'shot',role:'air',x:ox,y:oy,z:oz,size:sp0.size*(o.size?o.size/.9:1),ax:R.tex.get(sk).def.ax||1,until:Infinity,base:sp0.base,loop:true,color:sp0.color,vx:s.vx,vy:s.vy,vz:s.vz}):spawnFx(o.key||'hs',{use:'shot',role:'air',x:ox,y:oy,z:oz,size:o.size||.9,ax:1.6,until:Infinity,base:.95,vx:s.vx,vy:s.vy,vz:s.vz});
 const mz=s.fx&&muzzle();if(mz){const l=s.fx.size*(s.fx.ax||1)*.36/sp;/* R1609: 판정이 쓰는 탄의 자리는 그대로, 그림만 총구에서 시작해 .14초 동안 제자리로 모인다 */s.off=[mz.x+s.vx*l-ox,mz.y+groundAt(H.x,H.z)+s.vy*l-oy,mz.z+s.vz*l-oz];showShot(s);}R.shots.push(s);}
function showShot(s){const k=s.off?clamp(1-(1.4-s.life)/.14,0,1):0,o=s.off,f=s.fx;f.x=s.x+(k?o[0]*k:0);f.y=s.y+(k?o[1]*k:0);f.z=s.z+(k?o[2]*k:0);}
function heroSkill(){newAct();const H=R.H,B=R.B,Q=rankSkill(Q3D,rank3d('q'));play(R.hero3d,'attack',{once:true,restart:true,speed:1.3});MO().ev(R.hero3d,H.kind==='melee'?'q':'fan',{t:R.t,kind:H.kind});H.atkT=0;H.hitDone=true;
 if(H.kind==='melee'){if(!hfx('q'))spawnFx('hq',{use:'air',role:'air',x:H.x-Math.sin(H.yaw)*1.8,y:1.3,z:H.z-Math.cos(H.yaw)*1.8,size:3.2,dur:.45,grow:.3,fade:true,base:.95});R.shake=.12;
  if(!B.dead&&inArc(H.x,H.z,H.yaw,Q.range,150,B.x,B.z,SIZE.bossR*B.scale))hurtBoss(Q.dmg,.08);}
 else{for(const a of [-6,0,6])shoot(Q.dmg/3,a);hfx('flash');if(!hfx('q'))spawnFx('hq',{use:'air',role:'air',x:H.x-Math.sin(H.yaw)*.8,y:1.3,z:H.z-Math.cos(H.yaw)*.8,size:1.8,dur:.3,fade:true});}}
// ── R1496 공명 방어·W/E/R/F 기술·난이도 ──
/* R1505 SWB-001: 끝난(비활성) 무한생존 세션 난이도가 스토리 탑에 새지 않게 — 생존 중일 때만 생존 난이도 */
function diffName(){return G(()=>{const ss=window.__STORYWORLD_SURVIVAL_R600__.wings.S();return ss&&ss.active?ss.diff:null;},null)||G(()=>room.difficultyR63==='hell'?'hard':room.difficultyR63,null)||'normal';}/* R3400: 이야기의 헬은 탑에 없는 이름 → 하드로 본다 */
/* R2100 자아 회복도: 영웅이 주는 피해와 보스 초당 상한을 층 권장치에 맞춰 함께 바꾼다. r2100 이 없으면 1 */
const selfFloor=()=>G(()=>TWR().state().floor,1),selfHit=()=>G(()=>window.__STORYWORLD_SELF_RECOVERY_R2100__.tower3d(selfFloor()),1),selfCap=()=>G(()=>window.__STORYWORLD_SELF_RECOVERY_R2100__.cap3d(selfFloor()),1);
function diffNow(){const d=diff3d(diffName()),g=G(()=>SV3().towerGrowth(selfFloor()),null)||{hit:1,vital:1};return{...d,hero:d.hero*selfHit()*g.hit/(G(()=>SV3().towerTough(selfFloor(),'full3d'),1)||1),boss:d.boss/g.vital};}
/* R3020: 무한생존과 같은 레벨 잠금·기술 단계. 무한생존 판 밖에서 연 탑(시험용)은 예전 그대로 */
const SV3=()=>window.__STORYWORLD_SURVIVAL_R600__,G663=()=>window.__STORYWORLD_SKILL_GROWTH_R663__,inRun3=()=>G(()=>SV3().inRun(),false);
const lock3d=k=>inRun3()&&G(()=>G663().locked(k),false),rank3d=k=>inRun3()?G(()=>G663().rank(k),1):1;
const lockLv=k=>G(()=>window.__STORYWORLD_SKILL_UNLOCK_R1275__.at(k),0);
function lockMsg(k){hudMsg((k==='q'?'Q':k.toUpperCase())+' 스킬은 레벨 '+lockLv(k)+'에 열립니다',1.6);}
function guardStep(dt){const H=R.H,I=R.input;if(!H)return;const want=!!I.guard&&R.phase==='fight'&&!H.dead;
 if(H.guardT>=0){if(!want||H.guardT>=GUARD.max){H.guardT=-1;H.cd.guard=GUARD.cd;if(R.guardFx){R.guardFx.until=R.t;R.guardFx=null;}return;}H.guardT+=dt;H.hp=Math.min(1,H.hp+GUARD.heal*dt);return;}
 if(want&&H.cd.guard<=0&&!H.dash){H.guardT=0;stats.guards=(stats.guards||0)+1;R.guardFx=spawnFx('E11',{use:'ground',x:H.x,z:H.z,follow:H,size:2.2,until:R.t+GUARD.max});play(R.hero3d,'idle',{fade:.08});}}
function parry(){const B=R.B,H=R.H;MO().ev(R.hero3d,'parry',{t:R.t});stats.parries=(stats.parries||0)+1;H.iframe=Math.max(H.iframe,.25);R.hitstop=Math.max(R.hitstop,.06);R.shake=Math.max(R.shake,.1);
 if(B&&!B.dead){if(R.td)R.td.parried();else{B.flinch=Math.max(B.flinch,.5);play(R.boss3d,'hit',{once:true,restart:true});}}spawnFx(HIT_FX.flash,{use:'air',add:true,flash:true,x:H.x-Math.sin(H.yaw)*.6,y:1.3,z:H.z-Math.cos(H.yaw)*.6,size:1.8,dur:FLASH.dur,grow:.35});hudMsg('완벽 공명 방어',1);}
function castSkill(k,S){newAct();const H=R.H,B=R.B,fx=Math.sin(H.yaw),fz2=Math.cos(H.yaw);stats.skills=stats.skills||{};stats.skills[k]=(stats.skills[k]||0)+1;
 /* R1813: 슬레이어 R = 제자리 세 바퀴 + 사방 검기 3연속(피해·때는 검기가 닿을 때). 그림을 못 받았거나 끄면 아래 옛 길로 */
 if(k==='r'&&R.sl&&R.sl.cast()){play(R.hero3d,'attack',{once:true,restart:true,speed:1.25});MO().ev(R.hero3d,'whirl',{t:R.t,kind:H.kind});H.atkT=0;H.hitDone=true;H.cd.atk=Math.max(H.cd.atk,R.sl.busy);R.shake=Math.max(R.shake,.08);return;}
 play(R.hero3d,'attack',{once:true,restart:true,speed:1.25});H.atkT=0;H.hitDone=true;const big=k==='r'||k==='ego';
 MO().ev(R.hero3d,k==='ego'?'ego':H.kind==='melee'?(S.dash?'dash':S.spin?'spin':'wave'):(S.pierce?'pierce':S.rain?'rain':'fan'),{t:R.t,kind:H.kind});R.shake=Math.max(R.shake,big?.16:.08);
 const hitArc=(range,arc)=>{if(!B.dead&&inArc(H.x,H.z,H.yaw,range,arc,B.x,B.z,SIZE.bossR*B.scale))hurtBoss(S.dmg,big?.09:.06);};
 strikeFx(k,S);
 if(k==='ego'){if(!B.dead&&Math.hypot(B.x-H.x,B.z-H.z)<=S.range+SIZE.bossR*B.scale)hurtBoss(S.dmg,.12);H.iframe=Math.max(H.iframe,.6);return;}
 if(H.kind==='melee'){
  if(S.dash){R.sl&&R.sl.dash();H.dash={t:.22,dx:-fx,dz:-fz2};H.iframe=Math.max(H.iframe,.3);/* R1505 SWB-002: 벽시계 타이머(일시정지·퇴장 뒤에도 피해) → 게임 시간 예약, heroStep 이 이동 뒤 판정 */H.dashHit={t:.18,yaw:H.yaw,range:S.range+1,arc:120,dmg:S.dmg,hs:big?.09:.06,act:R.act};return;}
  if(S.spin){if(!B.dead&&Math.hypot(B.x-H.x,B.z-H.z)<=S.range+SIZE.bossR*B.scale)hurtBoss(S.dmg,.06);return;}
  hitArc(S.range,S.cone*2);return;}
 if(S.pierce){shoot(S.dmg,0,{size:1.6,speed:34,key:S.fx});return;}
 if(S.fan){for(let i=0;i<S.fan;i++)shoot(S.dmg/S.fan,(i-(S.fan-1)/2)*7);return;}
 if(S.rain){const t=aimPoint();for(let i=0;i<5;i++){const a=i*1.2566,rr=i?1.4:0;R.meteors.push({hero:true,act:R.act,x:t.x+Math.cos(a)*rr,z:t.z+Math.sin(a)*rr,r:1.6,t:.45+i*.12,dmg:S.dmg/5});}}}
function strikeFx(k,S){const H=R.H,def=k==='ego'?NG_FX.ego:NG_FX[H.kind][k];if(k==='w'||k==='e')hfx('flash');if(hfx(k))return;/* R1511: 프레임 시트가 있으면 nightglass 절차 이펙트 대신 */if(def&&ngCast(def,k))return;
 const f={x:-Math.sin(H.yaw),z:-Math.cos(H.yaw)};spawnFx(S.fx,{use:k==='r'?'ground':'air',role:'air',x:H.x+f.x*1.6,y:1.2,z:H.z+f.z*1.6,size:k==='ego'?4:3,dur:.5,grow:.3,fade:true,base:.9});}
function loadNg(T){if(window.__NIGHTGLASS_AFTERSTRIKE__||R.ngLoading||!doc||!T)return;R.ngLoading=true;try{window.__R1496_THREE__=T;const sc=doc.createElement('script');sc.src='nightglass-afterstrike-r1496.js';sc.async=true;
 sc.onload=()=>{stats.ng=window.__NIGHTGLASS_AFTERSTRIKE__?'ready':'empty';};sc.onerror=()=>{stats.ng='fail';};(doc.head||doc.documentElement).appendChild(sc);}catch(e){fail(e);stats.ng='fail';}}
function ngCast(def,k){const NG=window.__NIGHTGLASS_AFTERSTRIKE__,H=R.H;if(!NG||!R.scene||!NG[def.set])return false;try{if((R.ng||(R.ng=[])).length>=NG_MAX){const o=R.ng.shift();o.fx.dispose();}
 const fx=NG[def.set].createAttack(def.id,{scale:def.scale,intensity:.85});let x=H.x,z=H.z;if(def.aim){const t=aimPoint();x=t.x;z=t.z;}else{x+=-Math.sin(H.yaw)*def.at;z+=-Math.cos(H.yaw)*def.at;}
 fx.root.position.set(x,(H.gy||0)+.02,z);fx.root.rotation.y=ngYaw(H.yaw);fx.root.traverse(o=>{o.frustumCulled=false;o.userData.r1055Skip=true;o.userData.r1487=true;});R.scene.add(fx.root);fx.update(.001);
 {const o={fx,rate:def.rate,end:fx.spec&&fx.spec.duration||5,id:def.id};R.ng.push(o);ngScale(o);}stats.ngCasts=stats.ngCasts||{};stats.ngCasts[def.id]=(stats.ngCasts[def.id]||0)+1;return true;}catch(e){fail(e);return false;}}
// R1496b: 이펙트 불투명도 상한 — R1369 적중 첫 0.1초 ≤.6, R1475 기본 .666. 라이브러리 값(raw)을 매 프레임 되돌린 뒤 update, 다시 배율.
function ngCap(t){return t<.1?.6:.666;}
function ngMats(root){const L=[];root.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms)if(m&&L.indexOf(m)<0)L.push(m);});return L;}
function ngOp(m,v){const u=m.uniforms&&m.uniforms.opacity;if(v===undefined)return u?u.value:m.opacity;if(u)u.value=v;else m.opacity=v;}
function ngRestore(o){for(const m of o.mats||[])if(m.__r96raw!=null)ngOp(m,m.__r96raw);}
function ngScale(o){const k=ngCap(o.fx.time||0);for(const m of o.mats||(o.mats=ngMats(o.fx.root))){const raw=ngOp(m);if(typeof raw!=='number')continue;m.__r96raw=raw;ngOp(m,raw*k);if(!m.transparent&&m.uniforms===undefined)m.transparent=true;}stats.ngCapMax=Math.max(stats.ngCapMax||0,k);}
function ngUpdate(dt){const L=R.ng;if(!L||!L.length)return;for(let i=L.length-1;i>=0;i--){const o=L[i];try{ngRestore(o);o.fx.update(dt*o.rate);ngScale(o);if(o.fx.time>=o.end-1e-3){o.fx.dispose();L.splice(i,1);}}catch(e){fail(e);L.splice(i,1);}}}
function ngDispose(){for(const o of R.ng||[])try{o.fx.dispose();}catch(_){}R.ng=[];}
function aimPoint(){const cam=R.cam,f=aimDir(),cp=cam.position,far={x:cp.x+f.x*30,y:cp.y+f.y*30,z:cp.z+f.z*30},hit=camCollide({x:cp.x,y:cp.y,z:cp.z},far,aimBoxes(),{margin:0,min:0,ceil:9});const B=R.B;
 if(B&&!B.dead){const d=Math.hypot(B.x-R.H.x,B.z-R.H.z);if(d<SKILLS.ranged.r.range)return {x:B.x,z:B.z};}return {x:clamp(hit.pos.x,-10,10),z:clamp(hit.pos.z,-10,10)};}
function hurtBoss(frac,stop,heavy,act=R.act){const B=R.B;if(B.dead)return;const td=R.td;frac=bossTake(frac,diffNow())*(td?td.take():1);/* R4607: 빈틈에 크게 */frac=dpsTake(R.dps||(R.dps=[]),R.t,frac,selfCap()*(td&&td.soft()?1.6:1));if(!(frac>0))return;B.hp=Math.max(0,B.hp-frac);stats.heroHits++;R.hitstop=Math.max(R.hitstop,stop||.04);
 if(act!==BEAST){/* 영물의 적중 그림은 영물 쪽에서 제 시트로 그린다 */const dx=R.H.x-B.x,dz=R.H.z-B.z,dl=Math.hypot(dx,dz)||1,o=SIZE.bossR*B.scale*.8,hx=B.x+dx/dl*o,hz=B.z+dz/dl*o,big=!!heavy||frac>=HERO_DMG.skill*.8;
  // 적중 파열(E05 시트, 가산) — 보스 몸 앞(영웅 쪽) 가슴 높이. R1369 hit 규칙: 첫 0.1초 0.6 → 0.25
  spawnFx(HIT_FX.heroHit,{use:'air',role:'hit',x:hx,y:1.55*B.scale,z:hz,size:big?2.6:1.8});
  spawnFx(HIT_FX.flash,{use:'air',add:true,flash:true,x:hx,y:1.5*B.scale,z:hz,size:big?2.9:2.1,dur:FLASH.dur,grow:.35,roll:rnd()*Math.PI*2});
  if(!hfx('hit',{x:hx,y:1.6*B.scale,z:hz,k:big?1.3:1,roll:rnd()*Math.PI*2}))spawnFx('ha',{use:'air',role:'hit',x:hx,y:1.6*B.scale,z:hz,size:big?2:1.4,dur:.22,grow:.4,roll:rnd()*Math.PI});}
 MO().ev(R.boss3d,'hit',{t:R.t,big:frac>=HERO_DMG.skill*.8});
 if((heavy||frac>=HERO_DMG.skill)&&B.st==='chase'&&!B.flinch){B.flinch=.35;play(R.boss3d,'hit',{once:true,restart:true});}
 if(!B.enr&&enraged(B.hp,false)){B.enr=true;B.scale=ENRAGE.size;spawnFx('E11',{use:'ground',x:B.x,z:B.z,follow:B});hudMsg(shortName()+' 광폭화',1.6);R.shake=.18;}
 if(B.hp<=0){B.dead=true;B.st='dead';R.phase='won';play(R.boss3d,'death',{once:true,restart:true,fade:.1});spawnFx('E08',{use:'air',x:B.x,y:1.6,z:B.z,size:3.4*B.scale});for(const s of R.shots)if(!s.hero)s.life=0;for(const m of R.meteors)m.gone=true;hudMsg(shortName()+' 처치',2.4);}
 if(act!==BEAST&&R.bst)R.bst.hit(act);}
function hurtHero(frac){const H=R.H;if(H.dead||H.iframe>0||R.phase!=='fight')return false;const gm=guardMul(H.guardT);if(gm===0){parry();return false;}const mul=(R.B.enr?ENRAGE.mul:1)*diffNow().boss*(DEF[H.kind]||1)*gm,max=H.max||1;stats.lastHurtMul=+mul.toFixed(3);const d=heroTake(frac,{enr:R.B.enr,diff:diffNow(),kind:H.kind,gm});H.hp=Math.max(0,H.hp-d);MO().ev(R.hero3d,'hurt',{t:R.t});H.iframe=.5;stats.bossHits++;R.shake=Math.max(R.shake,.16);
 const fl=q('.r87-flash');if(fl){fl.style.boxShadow='inset 0 0 120px rgba(170,20,20,.55)';setTimeout(()=>{try{fl.style.boxShadow='inset 0 0 120px rgba(170,20,20,0)';}catch(_){}},180);}
 if(H.hp<=0){H.dead=true;H.deadT=0;H.dash=null;H.dashHit=null;H.guardT=-1;if(R.guardFx){R.guardFx.until=R.t;R.guardFx=null;}R.phase='lost';hudMsg('쓰러졌습니다',2);}return true;}
function lose(){stats.losses++;R.phase='off';const f=G(()=>TWR().state().floor,0);leave3d('lost');try{player.hp=Math.max(1,G(()=>maxHP(),1));}catch(_){}TWR().exit().then(()=>{try{toast('무한의 탑 · '+f+'층에서 쓰러졌습니다(완전 3D)',3.2);}catch(_){}}).catch(fail);}
function bossStep(dt){const B=R.B,H=R.H;if(B.dead||R.qaFreeze)return;const mul=B.enr?ENRAGE.mul:1;for(const k of Object.keys(B.cd))B.cd[k]=Math.max(0,B.cd[k]-dt*mul);B.flinch=Math.max(0,B.flinch-dt);B.slow=Math.max(0,(B.slow||0)-dt);
 if(B.enr)B.hp=Math.min(1,B.hp+ENRAGE.regen*dt);
 const dx=H.x-B.x,dz=H.z-B.z,dist=Math.hypot(dx,dz),toH=facingYaw(dx,dz);
 if(R.td&&R.td.step(dt))return;/* R4607 보스마다 제 차례로 싸운다 */
 if(B.st==='intro'){B.t-=dt;B.yaw=turn(B.yaw,toH,3*dt);if(B.t<=0){B.st='chase';play(R.boss3d,'idle');}return;}
 if(B.st==='chase'){B.yaw=turn(B.yaw,toH,3.2*dt);B.think-=dt;
  if(B.think<=0&&!H.dead&&B.flinch<=0){B.think=.25;const ready={};for(const k of Object.keys(B.cd))ready[k]=B.cd[k]<=0;const p=bossPick({dist,ready,rnd:rnd()});if(p!=='chase'){startPattern(p);return;}}
  const sp=Math.min(4.6,2.5*mul)*(B.slow>0?.75:1);/* R3280: 시곗바늘 토끼의 둔화(본편과 같은 25%) */let moving=false;if(dist>3.1&&B.flinch<=0){const k=Math.min(sp*dt,dist-3.1);const np=slide(B,{x:dx/dist*k,z:dz/dist*k},SIZE.bossR*B.scale,R.boxes,[{x:H.x,z:H.z,r:SIZE.heroR}]);B.x=np.x;B.z=np.z;moving=true;}
  if(B.flinch<=0)play(R.boss3d,moving?'walk':'idle');MO().walk(R.boss3d,moving?sp:0,bossHeight(R.spec)*B.scale);return;}
 if(B.st==='wind'){B.t-=dt;if(B.pat!=='slam')B.yaw=turn(B.yaw,toH,(B.pat==='swing'?2.4:1.6)*dt);if(B.t<=0){act(B.pat);B.st='rec';B.t=BOSS_PAT[B.pat].rec/mul;}return;}
 if(B.st==='rec'){B.t-=dt;if(B.t<=0){B.st='chase';B.think=.3;if(B.ring){B.ring.until=R.t;B.ring=null;}}}}
function startPattern(p){const B=R.B,P=BOSS_PAT[p],mul=B.enr?ENRAGE.mul:1;B.st='wind';B.pat=p;B.t=P.wind/Math.sqrt(mul);B.cd[p]=P.cd;
 {const ck=p==='swing'?'attack':p==='slam'?'attack2':'cast';/* R1503: 클립 타격 순간이 예고 끝(B.t)에 오게 배속 */play(R.boss3d,ck,{once:true,restart:true,speed:MO().strike(R.boss3d,ck,B.t)||(p==='swing'?1.15:1)});MO().ev(R.boss3d,p==='swing'?'swing':p==='slam'?'slam':'cast',{t:R.t,wind:B.t});}
 // 보스 패턴 예고 = 보스 발밑 E03(보스 예고 예외). 운석은 떨어질 자리에 따로(발록 운석 원 예외)
 if(p==='swing'||p==='slam')B.ring=spawnFx('E03',{use:'ground',x:B.x,z:B.z,follow:B,size:p==='slam'?P.r*2:3.4*B.scale,until:R.t+B.t+.05,p:undefined});}
function act(p){const B=R.B,H=R.H,P=BOSS_PAT[p];if(B.ring){B.ring.until=R.t;B.ring=null;}
 if(p==='swing'){spawnFx(HIT_FX.swing,{use:'shot',x:B.x-Math.sin(B.yaw)*1.9,y:1.4*B.scale,z:B.z-Math.cos(B.yaw)*1.9,size:3.4*B.scale,vx:-Math.cos(B.yaw),vz:Math.sin(B.yaw)});if(inArc(B.x,B.z,B.yaw,P.range*B.scale,P.arc,H.x,H.z,SIZE.heroR))hurtHero(BOSS_DMG.swing);}
 else if(p==='slam'){const lx=B.x-Math.sin(B.yaw)*1.6*B.scale,lz=B.z-Math.cos(B.yaw)*1.6*B.scale;spawnFx(HIT_FX.slamLand,{use:'ground',x:B.x,z:B.z,size:P.r*2});spawnFx(HIT_FX.slamBurst,{use:'air',role:'hit',x:lx,y:.6,z:lz,size:2.8});R.shake=Math.max(R.shake,.22);if(Math.hypot(H.x-B.x,H.z-B.z)<=P.r+SIZE.heroR)hurtHero(BOSS_DMG.slam);}
 else if(p==='meteor'){const lead={x:H.x+(R.input.keys.size?Math.sin(H.yaw)*-1.2:0),z:H.z+(R.input.keys.size?Math.cos(H.yaw)*-1.2:0)};
  for(let i=0;i<P.n;i++){const a=i===0?0:rnd()*Math.PI*2,r=i===0?0:1.8+rnd()*1.4;const m={x:clamp(lead.x+Math.cos(a)*r,-10.5,10.5),z:clamp(lead.z+Math.sin(a)*r,-10.5,10.5),t:P.delay+i*.18,r:P.r};m.ring=spawnFx('E03',{use:'ground',x:m.x,z:m.z,size:P.r*2,until:R.t+m.t});R.meteors.push(m);}}
 else if(p==='volley'){const base=facingYaw(H.x-B.x,H.z-B.z);for(let i=0;i<P.n;i++){const a=base+(i-(P.n-1)/2)*(P.spread/(P.n-1))*D2R;const vx=-Math.sin(a)*P.speed,vz=-Math.cos(a)*P.speed;const s={hero:false,x:B.x-Math.sin(a)*1.2,y:1.5,z:B.z-Math.cos(a)*1.2,vx,vy:0,vz,life:P.life,r:.55};
  s.fx=spawnFx('E13',{use:'shot',x:s.x,y:s.y,z:s.z,vx,vy:0,vz,until:Infinity});R.shots.push(s);}}}
function shotsStep(dt){const H=R.H,B=R.B;for(let i=R.shots.length-1;i>=0;i--){const s=R.shots[i];s.life-=dt;const nx=s.x+s.vx*dt,ny=s.y+s.vy*dt,nz=s.z+s.vz*dt;let end=s.life<=0;
  const wall=camCollide({x:s.x,y:s.y,z:s.z},{x:nx,y:ny,z:nz},R.boxes,{margin:0,min:0,bound:11.9,ceil:8});if(wall.t<1||ny<0){end=true;}
  s.x=wall.pos.x;s.y=Math.max(0,wall.pos.y);s.z=wall.pos.z;
  if(!end&&s.hero&&!B.dead){if(Math.hypot(s.x-B.x,s.z-B.z)<SIZE.bossR*B.scale+s.r&&s.y<SIZE.boss*B.scale){hurtBoss(s.dmg,.03,false,s.act);end=true;}}
  if(!end&&!s.hero&&!H.dead){if(Math.hypot(s.x-H.x,s.z-H.z)<SIZE.heroR+s.r*.5&&s.y<SIZE.hero+.2){if(hurtHero(BOSS_DMG.thorn)||H.iframe>0){end=true;}}}
  if(s.fx)showShot(s);
  if(end){if(s.fx){s.fx.until=R.t;}if(!s.hero&&R.tex.get('E05'))spawnFx('E05',{use:'air',role:'hit',x:s.x,y:Math.max(.4,s.y),z:s.z,size:2.2});R.shots.splice(i,1);}}}
function meteorStep(dt){const H=R.H;for(let i=R.meteors.length-1;i>=0;i--){const m=R.meteors[i];if(m.gone){if(m.ring)m.ring.until=R.t;R.meteors.splice(i,1);continue;}m.t-=dt;if(m.t>0)continue;
  if(m.hero){const B=R.B;if(!hfx('rainHit',{x:m.x,z:m.z}))spawnFx('E05',{use:'ground',x:m.x,z:m.z,size:m.r*2});R.shake=Math.max(R.shake,.08);if(!B.dead&&Math.hypot(B.x-m.x,B.z-m.z)<=m.r+SIZE.bossR*B.scale)hurtBoss(m.dmg,.04,false,m.act);R.meteors.splice(i,1);continue;}
  spawnFx('E02',{use:'ground',x:m.x,z:m.z,size:m.r*2.2});R.shake=Math.max(R.shake,.14);if(Math.hypot(H.x-m.x,H.z-m.z)<=m.r+SIZE.heroR*.5)hurtHero(BOSS_DMG.meteor);R.meteors.splice(i,1);}}
function hudTick(){const H=R.H,B=R.B;if(!H||!R.hud)return;const hb=q('.r87-hero .bar i'),bb=q('.r87-boss .bar i');if(hb)hb.style.width=(H.hp*100).toFixed(1)+'%';if(bb)bb.style.width=(B.hp*100).toFixed(1)+'%';
 const en=q('.r87-boss .enr');if(en)en.textContent=B.enr?'광폭화':'';for(const k of ['skill','dodge','guard','w','e','r','ego']){const L=R.hud.querySelectorAll('[data-s="'+k+'"] em');if(L.length){const v=H.cd[k],full=k==='skill'?6:k==='dodge'?1.1:k==='guard'?GUARD.cd:k==='ego'?SKILLS.ego.cd:SKILLS[H.kind][k].cd;const lk=(k==='skill'||SKILLS.melee[k])&&lock3d(k==='skill'?'q':k),c=lk?{h:'100%',n:'Lv'+lockLv(k==='skill'?'q':k)}:cdView(v,full);for(const e of L){e.style.height=c.h;const b=e.nextElementSibling;if(b&&b.tagName==='U'){if(b.textContent!==c.n)b.textContent=c.n;const p=e.parentNode;p.classList.toggle('cd',v>0||!!lk);p.classList.toggle('cdn',!!c.n);p.classList.toggle('lk',!!lk);}}}}slotOn('guard',H.guardT>=0);
 const hint=q('.r87-hint');if(hint)hint.style.opacity=isTouch()?(R.t<12?'.7':'0'):R.locked?'.45':'.85';/* 터치: 12초 뒤 걷는다(단추 글로 충분) */padTick(R.input,R.t);}

// ── 입력(완전 3D 동안 엔진 입력을 가로챈다) ──
const MOVE_ACTS=new Set(['up','down','left','right']);
function inStage(t){const s=stage();return !!(s&&t&&(t===s||s.contains(t)));}
// 고르기 창: 숫자패드(NumLock 꺼짐 포함)도 같은 숫자로 읽음
function cardKey(ev){const c=evCode(ev),m=/^(?:Digit|Numpad)([0-9])$/.exec(c);if(m)return m[1];if(c==='Escape')return 'Escape';return String(ev&&ev.key||'');}
function onKey(ev){stats.keys=(stats.keys||0)+1;if(R.card&&ev.type==='keydown'){const k=cardKey(ev);if(k==='1'||k==='2'||k==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();choose(k==='2'&&R.cardOffer&&R.cardOffer.full3d?'full3d':'quarter');}
  else if(k==='3'&&R.cardJump){ev.preventDefault();ev.stopImmediatePropagation();choose('jump');}
  else if(k==='0'){const rem=R.card.querySelector('input[data-c="remember"]');if(rem){rem.checked=!rem.checked;ev.preventDefault();ev.stopImmediatePropagation();}}return;}
 if(!R.active){onQuarterKey(ev);return;}if(['INPUT','TEXTAREA','SELECT'].includes(ev.target&&ev.target.tagName))return;const code=evCode(ev),act=keyAction(code,preset());
 if(ev.ctrlKey||ev.metaKey||ev.altKey||code==='F5'||code==='F12')return;
 if(R.paused&&ev.type==='keydown'&&act!=='pause'){const m=ev.repeat?null:pauseKey(code);if(m==='resume')setPause(false);else if(m==='quarter')setTimeout(()=>toQuarter(),0);else if(m==='ctrl'){setPreset(preset()==='mouse'?'kb':'mouse');hudMsg(preset()==='mouse'?'조작: 마우스 조준식':'조작: 키보드만',1.6);}else if(m==='exit'){if(exitArmed(clock())){R.exitArm=0;setTimeout(()=>exitTower(),0);}else armExit();}ev.preventDefault();ev.stopImmediatePropagation();return;}
 if(CAM_ACTS.has(act)){if(ev.type==='keydown'){R.input.cam.add(act);if(lockOn()&&act!=='zoomIn'&&act!=='zoomOut'){setLock(false);hudMsg('보스 고정 시점 끔 · 5 로 다시 켭니다',1.6);}}else R.input.cam.delete(act);ev.preventDefault();ev.stopImmediatePropagation();return;}
 if(act==='lock'){if(ev.type==='keydown'&&!ev.repeat){setLock(!lockOn());hudMsg(lockOn()?'보스 고정 시점 켬 · 5 로 끕니다':'보스 고정 시점 끔 · 5 로 켭니다',1.6);}ev.preventDefault();ev.stopImmediatePropagation();return;}
 if(ev.type==='keydown'){if(MOVE_ACTS.has(act))R.input.keys.add(act);else if(act==='atk'){R.input.katk=true;tapDown(R.input,'atk',R.t);}else if(act==='skill'&&!ev.repeat)R.input.skill=true;else if(act==='dodge'&&!ev.repeat)R.input.dodge=true;else if(act==='guard')tapDown(R.input,'guard',R.t);else if((act==='w'||act==='e'||act==='r'||act==='ego')&&!ev.repeat)R.input[act]=true;else if(act==='view'&&!ev.repeat){setTimeout(()=>toQuarter(),0);}
  else if(act==='pause'&&!ev.repeat)setPause(!R.paused);}
 else{if(MOVE_ACTS.has(act))R.input.keys.delete(act);else if(act==='atk'){R.input.katk=false;tapUp(R.input,'atk',R.t);}else if(act==='guard')tapUp(R.input,'guard',R.t,!!R.input.mguard);}
 ev.preventDefault();ev.stopImmediatePropagation();}
// 쿼터뷰(엔진)에서 V: 「완전 3D로」 단추가 보이면 같은 일(시점 전환 키 하나로 오감)
function onQuarterKey(ev){if(ev.type!=='keydown'||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return;if(['INPUT','TEXTAREA','SELECT'].includes(ev.target&&ev.target.tagName))return;if(keyAction(evCode(ev))!=='view')return;
 const b=R.btn;if(!b||!b.isConnected||getComputedStyle(b).display==='none'||G(()=>modal,false))return;ev.preventDefault();ev.stopImmediatePropagation();b.click();}

function onPointer(ev){if(!R.active||!inStage(ev.target))return;if(ev.target.closest&&ev.target.closest('[data-r87],#r1487Card'))return;
 const ty=ev.type;
 if(ty==='mousedown'||ty==='pointerdown'&&ev.pointerType!=='mouse'){if(R.paused){ev.preventDefault();ev.stopImmediatePropagation();return;}
  if(ty==='mousedown'){const ma=mouseAction(ev.button,preset());if(ma==='guard'){tapDown(R.input,'guard',R.t);R.input.mguard=true;}else if(ev.button===0){if(!R.locked&&!isTouch()){const cv=R.r.renderer.domElement;try{const pr=cv.requestPointerLock&&cv.requestPointerLock();if(pr&&pr.catch)pr.catch(()=>{});}catch(_){}}tapDown(R.input,'atk',R.t);}
   else if(ev.button===2){R.input.skill=true;R.input.drag={x:ev.clientX,y:ev.clientY};}}
  else touchDown(ev);}
 else if(ty==='mouseup'){if(ev.button===0)tapUp(R.input,'atk',R.t,!!R.input.katk);if(ev.button===2){R.input.drag=null;if(R.input.mguard){R.input.mguard=false;tapUp(R.input,'guard',R.t);}}}
 else if(ty==='pointerup'||ty==='pointercancel'){if(ev.pointerType!=='mouse')touchUp(ev);}
 else if(ty==='pointermove'&&ev.pointerType!=='mouse')touchMove(ev);
 // 마우스 pointerdown 에 preventDefault 하면 브라우저가 뒤따르는 mousedown 을 보내지 않는다(좌클릭 공격이 안 먹던 원인) → 마우스 포인터 사건은 막기만 한다.
 if(!(ty.startsWith('pointer')&&ev.pointerType==='mouse'))ev.preventDefault&&ev.cancelable&&ev.preventDefault();ev.stopImmediatePropagation();}
const SENS=.0026;
function onMove(ev){if(!R.active||R.paused)return;if(R.locked){if(R.skipMove>0){R.skipMove--;return;}look(ev.movementX||0,ev.movementY||0);}else if(R.input.drag&&(ev.buttons&2)){look(ev.clientX-R.input.drag.x,ev.clientY-R.input.drag.y);R.input.drag={x:ev.clientX,y:ev.clientY};}}
function look(dx,dy){if(!fin(dx)||!fin(dy))return;if(R.lockOn&&Math.abs(dx)+Math.abs(dy)>6){setLock(false);hudMsg('보스 고정 시점 끔 · '+(isTouch()?'고정 단추로':'5 로')+' 다시 켭니다',1.4);}dx=clamp(dx,-120,120);dy=clamp(dy,-120,120);R.look.yaw=wrapAng(R.look.yaw-dx*SENS);R.look.pitch=clampPitch(R.look.pitch-dy*SENS);}
function onWheel(ev){if(!R.active||!inStage(ev.target))return;R.look.dist=clamp(R.look.dist+(ev.deltaY>0?.35:-.35),CLOSE_MIN,CAM_RATE.dmax);ev.preventDefault();ev.stopImmediatePropagation();}
function onLock(){const was=R.locked;R.locked=!!(R.r&&doc.pointerLockElement===R.r.renderer.domElement);if(R.locked&&!was)R.skipMove=2;/* 잠긴 직후 첫 movementX 는 크롬에서 크게 튄다 → 두 번 버림 */if(was&&!R.locked&&R.active&&!R.leaving&&R.phase==='fight'&&!R.paused){dropHeld();setPause(true);}}
function touchDown(ev){const w=G(()=>stage().clientWidth,800);const left=ev.clientX<w*.42;if(left&&!R.input.joyId){R.input.joyId=ev.pointerId;R.input.j0={x:ev.clientX,y:ev.clientY};R.input.joy={x:0,y:0};}else if(!R.input.lookId){R.input.lookId=ev.pointerId;R.input.l0={x:ev.clientX,y:ev.clientY};}}
function touchMove(ev){if(ev.pointerId===R.input.joyId){const dx=(ev.clientX-R.input.j0.x)/55,dy=(ev.clientY-R.input.j0.y)/55,m=Math.hypot(dx,dy);R.input.joy=m>1?{x:dx/m,y:dy/m}:{x:dx,y:dy};const k=q('.r87-touch .stick i');if(k)k.style.transform=`translate(${R.input.joy.x*35}px,${R.input.joy.y*35}px)`;}
 else if(ev.pointerId===R.input.lookId){look((ev.clientX-R.input.l0.x)*1.6,(ev.clientY-R.input.l0.y)*1.6);R.input.l0={x:ev.clientX,y:ev.clientY};}}
function touchUp(ev){if(ev.pointerId===R.input.joyId){R.input.joyId=null;R.input.joy=null;const k=q('.r87-touch .stick i');if(k)k.style.transform='';}if(ev.pointerId===R.input.lookId)R.input.lookId=null;}
if(doc){for(const t of ['keydown','keyup'])window.addEventListener(t,e=>{try{onKey(e);}catch(err){fail(err);}},true);
 for(const t of ['mousedown','mouseup','click','dblclick','contextmenu','pointerdown','pointerup','pointercancel','pointermove','touchstart','touchmove','touchend'])window.addEventListener(t,e=>{try{if(t==='click'||t==='dblclick'||t==='contextmenu'||t.startsWith('touch')){if(R.active&&inStage(e.target)&&!(e.target.closest&&e.target.closest('[data-r87],#r1487Card'))){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();}return;}onPointer(e);}catch(err){fail(err);}},{capture:true,passive:false});
 window.addEventListener('mousemove',e=>{try{onMove(e);}catch(err){fail(err);}},true);window.addEventListener('wheel',e=>{try{onWheel(e);}catch(err){fail(err);}},{capture:true,passive:false});
 doc.addEventListener('pointerlockchange',()=>{try{onLock();}catch(e){fail(e);}});window.addEventListener('blur',()=>{dropHeld();});}

// ── 지켜보기(매 프레임, 가벼운 확인만) ──
/* R3080: 북쪽에 완전 3D 입구를 하나 더 놓는다. 여는 조건·층 기록은 쿼터뷰 입구와 같다 */
let twinReg=false;function tryTwin(){if(twinReg)return true;const W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__,T=TWR();if(!W||typeof W.registerWing!=='function'||!T||typeof T.enterWing!=='function')return false;
 twinReg=W.registerWing('N2',{title:'무한의 탑 · 완전 3D',ready:()=>conf().enabled&&G(()=>TWR().northReady(),false)===true,enter:api=>TWR().enterWing(api,'full3d')})!==false;return twinReg;}
function watch(){if(!twinReg)tryTwin();const T0=TWR();if(!T0)return;const st=G(()=>T0.state(),null);if(!st)return;{const c0=conf();const show=c0.enabled&&c0.test&&!R.active&&R.phase==='off'&&trialEntryOk(st);const tb=show?ensureTrialBtn():R.tbtn;if(tb)tb.style.display=show?'block':'none';}const here=st.active&&G(()=>T0.here(),false),rm=G(()=>room,null);
 if(R.active||R.pauseEngine)hookEngine();holdEngine();
 if(R.active){const r=host();if(!here||st.phase!=='fight'&&R.phase==='fight'||r!==R.r){leave3d('abort',r!==R.r?'gpu':'gone');if(r!==R.r)disposeScene();}}
 if(!st.active){if(R.run){R.run=false;R.firstFight=true;R.hinted=false;R.swapped=null;}if(R.card)closeCard();if(R.scene&&!R.active&&R.phase!=='loading')disposeScene();if(R.btn)R.btn.style.display='none';return;}
 if(R.scene&&!R.active&&R.phase!=='loading'&&R.cacheRoom&&rm!==R.cacheRoom)disposeScene();
 const c=conf();const o=offer({enabled:c.enabled,towerActive:here,phase:st.phase,bossKey:st.bossKey,hasGlb:!!bossGlbOf(st.bossKey,window),lowTier:st.mode!=='3d',glLost:!host()});
 if(here&&st.phase==='fight'&&rm&&rm!==R.seenRoom&&!G(()=>loading,false)&&!G(()=>storyScene,null)){R.seenRoom=rm;R.firstFight=true;const first=!R.run;R.run=true;
  const n=trialFloor(G(()=>T0.roster(),null));R.cardJump=canJump(c,o,n)?n:0;
  const want=viewOf({view:st.view,remembered:c.remembered,swapped:R.swapped});if(o.show&&!R.active&&R.phase==='off'){if(want==='full3d'&&o.full3d)enter3d();else if(!st.view&&R.cardJump||want==='ask'&&(first||o.full3d))showCard(o,st);
   else if(o.reason==='boss'&&n>0&&!R.hinted){R.hinted=true;try{toast(trialHint(n),3.4);}catch(_){}}}}
 if(R.card&&(!here||st.phase!=='fight'))closeCard();
 const b=c.enabled?ensureBtn():R.btn;if(b)b.style.display=here&&o.full3d&&!R.active&&R.phase==='off'&&!R.card?'block':'none';}
try{tryTwin();}catch(e){fail(e);}
try{if(doc)requestAnimationFrame(function loop(){try{watch();}catch(e){fail(e);}requestAnimationFrame(loop);});}catch(e){fail(e);}

function state(){return {t:+R.t.toFixed(3),active:R.active,phase:R.phase,paused:R.paused,card:!!R.card,locked:R.locked,hero:R.H?{x:+R.H.x.toFixed(3),z:+R.H.z.toFixed(3),hp:+R.H.hp.toFixed(4),yaw:+R.H.yaw.toFixed(3),dead:R.H.dead,kind:R.H.kind,iframe:R.H.iframe}:null,
 boss:R.B?{x:+R.B.x.toFixed(3),z:+R.B.z.toFixed(3),hp:+R.B.hp.toFixed(4),st:R.B.st,pat:R.B.pat,enr:R.B.enr,dead:R.B.dead,scale:R.B.scale}:null,look:{...R.look},camT:R.camT,cam:R.cam?{x:R.cam.position.x,y:R.cam.position.y,z:R.cam.position.z}:null,
 keys:[...R.input.keys],camHeld:[...R.input.cam],lockOn:!!R.lockOn,ctrl:preset(),guardT:R.H?+R.H.guardT.toFixed(3):-1,kind:R.H?R.H.kind:null,cd:R.H?{...R.H.cd}:null,walkTS:R.hero3d&&R.hero3d.acts.walk?+R.hero3d.acts.walk.timeScale.toFixed(3):null,bossWalkTS:R.boss3d&&R.boss3d.acts.walk?+R.boss3d.acts.walk.timeScale.toFixed(3):null,diff:diffName(),ngN:(R.ng||[]).length,atk:R.input.atk,held:{guard:!!R.input.guard,mguard:!!R.input.mguard,katk:!!R.input.katk},heroA:R.heroA==null?1:R.heroA,lift:+(R.lift||0).toFixed(3),fov:R.cam?+R.cam.fov.toFixed(2):null,dress:R.dress||null,fx:R.fx.length,shots:R.shots.length,meteors:R.meteors.length,perf:{...R.perf},settings:conf(),scene:!!R.scene,heroId:R.heroId,boxes:R.boxes?R.boxes.length:0};}
function inspect(){return {revision:REV,stats:{...stats},lastError,state:state(),hooks:HK.n,hookCount:{...HK.c},hidden:R.hidden.length,tex:[...R.tex.entries()].filter(([,v])=>v.tex).map(([k])=>k).sort(),
 objects:R.scene?(()=>{let n=0;R.scene.traverse(()=>n++);return n;})():0,
 hero:R.heroId?{id:R.heroId,glb:R.heroFallback===R.heroId?heroGlb('hwando'):heroGlb(R.heroId),name:G(()=>heroDef(R.heroId).name,null),fx:heroFxUrls(R.heroId).ha,tint:!!heroFxTint(R.heroId,'ha'),mats:R.hero3d?(()=>{const m=new Set();R.hero3d.inner.traverse(o=>{if(o.isMesh)for(const x of Array.isArray(o.material)?o.material:[o.material])m.add(x.name);});return [...m].sort();})():[]}:null,clips:{hero:R.hero3d?Object.keys(R.hero3d.acts):[],boss:R.boss3d?Object.keys(R.boss3d.acts):[]},bossModel:R.boss3d?{r1590:!!R.boss3d.r2490,glb:R.boss3d.glb||R.spec&&R.spec.glb||BOSS_GLB}:null};}
window.__STORYWORLD_TOWER_FULL3D_R1487__=Object.freeze({revision:REV,pure,state,inspect,choose,enter3d,leave3d:w=>leave3d(w==='won'||w==='lost'?w:'quarter'),setPause,
 qa:Object.freeze({cover:()=>coverProbe(),heroScreen:()=>heroScreen(),preset:v=>{if(v)setPreset(v);return preset();},guard:v=>{R.input.guard=!!v;return R.H&&R.H.guardT;},hurt:v=>{if(!R.H)return null;const was=R.H.iframe;R.H.iframe=0;const inv=R.qaInvuln;R.qaInvuln=false;const r=hurtHero(fin(v)?v:.1);R.qaInvuln=inv;if(!r)R.H.iframe=Math.max(R.H.iframe,was);return r;},look:(yaw,pitch)=>{R.lockOn=false;/* R1496: 검사가 시점을 정하면 보스 고정(기본 켬)을 이 판만 끔(저장 안 함) */if(fin(yaw))R.look.yaw=wrapAng(yaw);if(fin(pitch))R.look.pitch=clampPitch(pitch);return {...R.look};},bossHp:v=>{if(R.B&&fin(v))R.B.hp=clamp(v,0,1);return R.B&&R.B.hp;},heroHp:v=>{if(R.H&&fin(v))R.H.hp=clamp(v,0,1);return R.H&&R.H.hp;},
  bossAct:p=>{if(!R.B||!BOSS_PAT[p]||R.B.dead)return false;if(R.td)R.td.clear();startPattern(p);return true;},hurtBoss:v=>{if(R.B&&fin(v))hurtBoss(v,0);return R.B&&R.B.hp;},freezeBoss:v=>{R.qaFreeze=!!v;return R.qaFreeze;},/* 검사 장면 찍기용: 게임 시간만 멈춤(그리기는 계속) */holdTime:v=>{R.qaHold=!!v;return R.qaHold;},hitShot:v=>{if(!R.B||!fin(v))return false;hurtBoss(v,0);R.qaHold=true;return true;},
  heroAt:(x,z)=>{if(R.H&&fin(x)&&fin(z)){R.H.x=x;R.H.z=z;}return R.H&&{x:R.H.x,z:R.H.z};},bossAt:(x,z)=>{if(R.B&&fin(x)&&fin(z)){R.B.x=x;R.B.z=z;}return R.B&&{x:R.B.x,z:R.B.z};},glLost:()=>{onLost();return !R.active;},
  heroInvuln:v=>{if(R.H)R.H.iframe=v?1e9:0;return !!v;},feet:()=>feetProbe(),fxList:()=>R.fx.map(f=>({key:f.key,use:f.use,y:+f.mesh.position.y.toFixed(3),g:groundAt(f.x,f.z),id:f.id,t0:+(R.t-f.t0).toFixed(3),fr:f.fr==null?null:f.fr,vis:!!f.mesh.visible,op:+(+f.mesh.material.opacity||0).toFixed(3),role:f.role,color:f.color==null?null:f.color.toString(16).padStart(6,'0')}))})});
})();
