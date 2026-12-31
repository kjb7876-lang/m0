// R1430 — 무한 생존 '본진 방어전' 첫 묶음(사용자 2026-12-07 05:52Z "페이블로 구현시작 버그랑 렉없게", 기획서 plans/survival-4wing-boss-plan.md v3).
//  사용자 결정(12-07): 뿔레전쟁식 구조(본진 지키기 + 둥지 부수기 + 사냥터, 랜덤 합성 없음) · 나가 있는 동안 본진은 수치 간이 계산 · 맘몬 2종은 서윤 다음·분노의 귀 앞.
//  · 본진: 지금 생존 경기장(정화 코어·배치 영웅) 그대로. 몹은 네 방향 '출현 둥지'에서 나와 코어로 행진한다(영웅이 4칸 안이면 영웅을 쫓음 — R600 코어 걸음 그대로).
//    둥지를 지키는 형상을 쓰러뜨리면 그 방향은 3물결 동안 멈추고 정화 결정을 받는다. 대각선 네 귀퉁이 사냥터의 무리는 90초마다 다시 생긴다.
//  · 물결: 몰려옴 → 남은 적 → 쉬는 20초. 7물결마다 정예·중간보스 물결이고, 끝나면 바탕 지역이 다음 장으로 바뀐다(지금 지역 순서 그대로). 큰 보스는 본진에 나오지 않는다.
//  · 동 포탈 '이야기의 문': 7물결을 버티면 열리고 2물결 동안 열려 있다. 걸어 들어가면 그 보스의 지역 테마로 만든 작은 방에서 조종 영웅 혼자 보스 한 명과 싸운다(일기토).
//    그동안 본진은 1초마다 수식으로 굴린다(막기 비율 상한 0.95). '돌아가기'를 누르면 보스는 체력을 유지한 채 기다린다. 쓰러지면 판이 끝나지 않고 본진으로 돌아온다.
//  · 보스 명단은 스토리 지역 명단에서 boss 로 표시된 29명(서사 순서). 맘몬 지도 파일은 건드리지 않고 그 지역 보스만 불러온다.
//  · 사용자 2026-12-07 07:57Z "본진 방어전은 기본 무한생존모드인거고 어느정도 플레이어진영이 메인영웅없어도 막을만해지면 맵돌아다니면서 성장하다가 포탈보스전들어가서 추가성장하고 이래야지 멀티도되고"
//    → 따로 켜는 칸 없이 무한 생존의 기본 방식. 멀티(R1149, 최대 4명)는 방장이 본진·일기토를 돌리고 손님은 스냅샷(sv1149.w1430)으로 둥지·문·물결을 받아 그린다.
//      일기토는 한 사람이 문에 들어서면 모두 함께 들어간다(보스 체력은 인원수 배수 — R1149 규칙). 손님의 '돌아가기'는 패시브 명령 칸('sv1149-w-back')으로 방장에게 간다.
//  · 사몽 단계(R1006)는 7번째 물결에 그 장의 보스가 본진으로 온다. 미카엘라 장(M)은 7물결 뒤 R1010 결전·엔딩이 이어 간다(예전 그대로).
//  · 새 키 없음. 일반 몹 바닥 예고 없음. 새 WebGL 문맥·캔버스를 만들지 않는다.
//  끄기(예전 방식으로): localStorage storyworld.r1430.wings {"on":false}.
//  북 포탈(무한의 탑 R1431)용 고리: registerWing('N',{title,ready,enter}).
(()=>{'use strict';
if(window.__STORYWORLD_SURVIVAL_WINGS_R1430__)return;
const REV='R1430-wings-2',KEY='storyworld.r1430.wings';
const C=Object.freeze({WAVES_PER_REGION:7,REGION_MOBS:666,NEST_WANDER:3.5,PORTAL_EVERY:7,PORTAL_OPEN:2,NEST_DOWN:3,REST:20,FIGHT_MAX:90,HUNT_RESPAWN:90,NEST_R:22,NEST_SHIFT:6,HUNT_R:15,PORTAL_R:30,ENTER_R:1.5,BLOCK_MAX:.95,HOLD:8,SIM_RATE:2,DUEL_W:26,DUEL_H:20,RETURN_WARN:.4,LOSE_HP:.4,WIN_WAIT:2.2,NEST_REWARD:12,NEST_DPS_CAP:.12,HUNT_REWARD:8,BOSS_REWARD:40});
const NEST_IMG='assets/r1177/rift-blood.webp',PORTAL_IMG='assets/r1430/portal-gold.webp',SHEET=Object.freeze({w:256,h:256,n:7,py:215,fps:10});
const SIDES=Object.freeze(['E','S','W','N']),SIDE_NAME=Object.freeze({E:'동쪽',S:'남쪽',W:'서쪽',N:'북쪽'});
// 동 · 이야기의 문 — 스토리 지역 명단에서 boss 인 29명(서사 순서, 2026-12-07 main cb9cd99f 실행 중 명단에서 뽑음. 이름은 안내용이고 실제 보스는 그 지역 명단을 그대로 부른다).
const EAST=Object.freeze([['dist00','뿌리의 문지기'],['dist06','발록 · 지옥의 문지기'],['ep1a08','병원 심부의 집도의'],['ep1a11','루시퍼 · 가면 벗은 초천사'],['ep1b02','나태에 잠식된 남자'],['ep1b03','호텔 부매니저 · 레비아탄'],['ep1b04','최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑'],['ep1b05','붉은 하이힐의 서윤'],['ep1b06','회장에게 고용된 총지배인 · 맘몬'],['ep1b06b','소년이 된 총지배인 · 맘몬'],['ep1b07','불을 지른 청소부 · 분노의 귀'],['ep1b08','백색 정장의 호텔 그룹 회장'],['ep1b09','사이보그 회장 · 생체 부트로더'],['u203','컨트롤러 · 기억의 문'],['last305','고블린 추장'],['last301','타락천사 기사'],['last303','불면귀'],['kair05','대수문장 01'],['kair06','대수문장 02'],['kair07','대수문장 04'],['kair09','망각 묘지기 · 삭제된 선택'],['kair10','대수문장 06'],['kair02','아르벨리아를 묶은 변조 명령'],['kair03','세이렌 모르'],['hando03','EGO 강탈 악몽왕'],['murder03','파란불'],['cult02','네트워크 합창체'],['cult03','이단의목사 한리안'],['cult04','교만의 사이보그 교주']].map(r=>Object.freeze({id:r[0],name:r[1]})));
const stats={runs:0,waves:0,regions:0,nestsDown:0,nestsUp:0,hunts:0,huntClears:0,duels:0,wins:0,leaves:0,losses:0,simSteps:0,returns:0,forced:0,backFail:0,draws:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fin=(v,d)=>Number.isFinite(+v)?+v:d;

// ── 켜고 끄기 ──
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');prefs.on=!(s&&typeof s==='object'&&!Array.isArray(s)&&s.on===false);}catch(_){prefs.on=true;}/* 기본 켜짐. 정확히 {"on":false} 일 때만 예전 방식 */
const enabled=()=>prefs.on===true;
function setEnabled(v){prefs.on=v===true;try{localStorage.setItem(KEY,JSON.stringify({on:prefs.on}));}catch(_){}return prefs.on;}

// ── 순수 함수(QA 가 CPU 에서 부른다) ──
// R600 arena 와 같은 규칙(지도 크기 그대로의 직사각형, 테두리 한 칸은 벽).
function arenaOf(bounds){const b=Array.isArray(bounds)&&bounds.length===4&&bounds.every(Number.isFinite)?bounds:[0,0,60,60];
 const x0=Math.floor(b[0])+1,y0=Math.floor(b[1])+1,x1=Math.max(x0+8,Math.ceil(b[2])-1),y1=Math.max(y0+8,Math.ceil(b[3])-1);return {x0,y0,x1,y1,w:x1-x0,h:y1-y0,cx:(x0+x1)/2,cy:(y0+y1)/2};}
// 코어에서 want 칸 떨어진 고리. 작은 지도에서는 벽 안쪽으로 당긴다(최소 3.2칸).
const TWIN=3.6;/* 두 북쪽 입구 사이: 화면에서 옆으로 나란히(왼쪽 아래 칸 방향) */
const ringR=(A,want)=>Math.max(3.2,Math.min(want,Math.min(A.w,A.h)/2-1.2));
function sidePos(A,side,r,shift=0){const s=Math.min(shift,Math.min(A.w,A.h)/2-1.2);
 if(side==='E')return {side,x:A.cx+r,y:A.cy+s};if(side==='S')return {side,x:A.cx-s,y:A.cy+r};if(side==='W')return {side,x:A.cx-r,y:A.cy-s};return {side:'N',x:A.cx+s,y:A.cy-r};}
// 출현 둥지 넷(동·남·서·북). 포탈 자리(변의 정가운데)와 겹치지 않게 변을 따라 조금 비켜 둔다.
function nestSpots(A){const r=ringR(A,C.NEST_R);return SIDES.map(s=>sidePos(A,s,r,C.NEST_SHIFT));}
// 사냥터 넷(대각선 네 귀퉁이).
function huntSpots(A){const d=ringR(A,C.HUNT_R)/Math.SQRT2+.01;return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([sx,sy])=>({x:A.cx+sx*d,y:A.cy+sy*d}));}
function portalSpot(A,side){if(side==='N2'){/* R3080: 북쪽 문 옆의 둘째 입구(완전 3D 탑). 둥지가 비켜 선 쪽의 반대편 */const q=portalSpot(A,'N');return {side,x:q.x-TWIN,y:q.y+TWIN};}return sidePos(A,SIDES.includes(side)?side:'E',ringR(A,C.PORTAL_R),0);}
// 물결 크기: 물결 번호로 늘다가 상한(PC 60·저사양 36), 난이도 몹 수 배율을 곱한다.
/* R1507(사용자 12-20 "단계당 적 666마리"): 한 지역(물결 7개) 합이 언제나 666 — 예전 (8+1.5k)·상한 60 은 첫 지역 약 100마리였다. 동시에 화면에 있는 수는 step 의 cap 이 그대로 막는다(렉 그대로). 난이도·저사양은 동시 수·몹 세기로만 다르다 */
const WAVE_666=Object.freeze([65,75,85,95,105,115,126]);
/* R1507: 물결 몹 동시 수 상한 — R600 cap(PC 16→48·저사양 10→30, 시간·난이도 따라 늚)을 PC 1.5배(30~60, 72 는 헤드리스 렉 2배라 60 으로 멈춤)·저사양 +6(20~28, 36 은 헤드리스 저사양 tick 이 옛 빌드의 4배라 낮춤)으로. 예전 cap-12(PC 10~36)에서 올림, 렉은 qa/r1507 브라우저 검사로 잼 */
const waveCap=(cap,low)=>{const c=Math.max(1,fin(cap,16));return low?Math.round(clamp(c+6,20,28)):Math.round(clamp(c*1.5,30,60));};
function waveSize(n,diffCap,low){const k=Math.max(1,Math.floor(fin(n,1)));return WAVE_666[(k-1)%C.WAVES_PER_REGION];}
const waveKind=n=>{const k=Math.floor(fin(n,0));return k>0&&k%C.WAVES_PER_REGION===0?'mid':'normal';};
const waveNew=size=>({n:1,phase:'spawn',left:Math.max(0,Math.floor(fin(size,0))),rest:0,done:0,fight:0});
function waveClean(w){const n=Math.max(1,Math.floor(fin(w&&w.n,1))),phase=w&&(w.phase==='spawn'||w.phase==='fight'||w.phase==='rest')?w.phase:'spawn';
 return {n,phase,left:Math.max(0,fin(w&&w.left,0)),rest:Math.max(0,fin(w&&w.rest,C.REST)),done:clamp(Math.floor(fin(w&&w.done,n-1)),0,n),fight:Math.max(0,fin(w&&w.fight,0))};}
// 물결 한 걸음. ev: 'start'(다음 물결 시작 — 부르는 쪽이 left 를 채운다) · 'done'(물결 끝) · null. region: 이 물결로 7물결이 차서 바탕 지역을 넘길 차례.
function waveStep(w0,dt0,alive0){const w=waveClean(w0),dt=clamp(fin(dt0,0),0,60),alive=Math.max(0,fin(alive0,0));let ev=null,region=false;
 if(w.phase==='spawn'){if(w.left<=0){if(w.n%C.WAVES_PER_REGION===0){w.phase='fight';w.fight=0;}else{w.done=w.n;w.phase='rest';w.rest=0;ev='done';}}}/* R1507(사용자 12-20 "뱀서류마냥 쏟아지도록"): 지역 안 물결은 다 나오면 쉬지 않고 바로 다음 물결 — 남은 적 정리·숨 고르기는 지역 끝(7번째) 물결 뒤에만 */
 else if(w.phase==='fight'){w.fight+=dt;if(alive<=0||w.fight>=C.FIGHT_MAX){w.done=w.n;w.phase='rest';w.rest=C.REST;w.fight=0;ev='done';region=w.done%C.WAVES_PER_REGION===0;}}
 else{w.rest-=dt;if(w.rest<=0){w.rest=0;w.n++;w.phase='spawn';w.left=0;ev='start';}}
 return {w,ev,region};}
// 동 포탈: 버틴 물결(done)이 7의 배수가 되면 열려 2물결 동안. 그 창(key)에서 이겼으면 닫힌다. 명단을 다 깨면 열리지 않는다.
function portalInfo(done,wonKey,idx,total){const d=Math.max(0,Math.floor(fin(done,0))),key=Math.floor(d/C.PORTAL_EVERY),i=Math.floor(fin(idx,-1));
 return {open:key>=1&&d-key*C.PORTAL_EVERY<C.PORTAL_OPEN&&key!==wonKey&&i>=0&&i<fin(total,0),key,closesAt:key*C.PORTAL_EVERY+C.PORTAL_OPEN};}
const eastAt=i=>Number.isInteger(i)&&i>=0&&i<EAST.length?EAST[i]:null;
// R1508 — 남 · 사몽의 문(P·S-01~S-07 보스 8)·서 · 역행의 문(RA~RG 7 + 미카엘라 결전). 사용자 2026-12-20 "남서포탈은 왜 안만들었어", 기획서 4.1·4.3.
//  이름은 samong-r103 EP.boss.name 원본 그대로(안내용), 실제 보스는 R1006 사몽 장 명단(그 장 바탕 지역·기증 배우·사몽 전용 그림)을 그대로 부른다.
//  동을 다 깨면 남, 남을 다 깨면 서가 같은 7물결 주기로 열린다. 서 끝은 미카엘라 결전(처치 없음, 매듭 4개) — R1010 begin 을 일기토 방에서 그대로 부른다.
const SM_IDS=k=>'sm1006:'+k;
// R1508b(사용자 12-20 11:16Z "조금더 일찍 열리게 하지만 스토리상으로는 문제없게"): 남·서 보스마다 need = 그 사몽 장이 꿈꾸는 원래 이야기(장 바탕 지역 host·보스 기증 지역 donor)의
//  동쪽 보스를 이미 깬 수. samong-r103 원본에서 1+max(동 순번(host),동 순번(donor)) 를 명단 순서로 누적 최대(단조)한 값. 미카엘라(엔딩)는 동쪽 29명 뒤. 서는 남을 다 깬 뒤.
const SOUTH_NEED=[1,8,8,8,12,12,14,28],WEST_NEED=[0,9,9,27,27,28,29,29];
const SOUTH=Object.freeze([['P','코어 아래의 검은 뿌리'],['S-01','봉합부인'],['S-02','순찰자'],['S-03','검은 고리'],['S-04','강재헌'],['S-05','교주의 인장'],['S-06','상대 초인'],['S-07','페르소나']].map((r,i)=>Object.freeze({id:SM_IDS(r[0]),key:r[0],name:r[1],need:SOUTH_NEED[i]})));
const WEST=Object.freeze([['RA','순찰자'],['RB','총지배인'],['RC','재판관'],['RD','첫 번째 나팔'],['RE','백색 사수'],['RF','스토리텔러'],['RG','일곱 번째 나팔'],['M','미카엘라',true]].map((r,i)=>Object.freeze(r[2]?{id:SM_IDS(r[0]),key:r[0],name:r[1],need:WEST_NEED[i],finale:true}:{id:SM_IDS(r[0]),key:r[0],name:r[1],need:WEST_NEED[i]})));
const LISTS=Object.freeze({E:EAST,S:SOUTH,W:WEST});
// 문 생김새: 같은 문 그림(portal-gold)에 엔진 기록기가 받는 필터만 — 동 먹+금, 남 사몽 보라, 서 역행 청회색(기획서 3.1). drop-shadow·blur 는 쓰지 않는다(Three.js Legacy).
const PORTAL_LOOK=Object.freeze({E:Object.freeze({title:'이야기의 문',side:'동쪽',filter:'none',ink:'#f0dca0'}),S:Object.freeze({title:'사몽의 문',side:'남쪽',filter:'hue-rotate(225deg) saturate(1.25)',ink:'#e2c8ff'}),W:Object.freeze({title:'역행의 문',side:'서쪽',filter:'hue-rotate(195deg) saturate(.6) brightness(1.08)',ink:'#b8c8dc'})});
const cnt=(v,max)=>clamp(Math.floor(Number.isFinite(+v)?+v:0),0,max);
// 지금 차례 보스(동 → 남 → 서). 다 끝나면 null.
function chainAt(ei,si,wi){const e=cnt(ei,EAST.length),s=cnt(si,SOUTH.length),w=cnt(wi,WEST.length);
 const mk=(side,i)=>{const L=LISTS[side],r=L[i];return {side,i,total:L.length,id:r.id,name:r.name,finale:!!r.finale};};
 if(e<EAST.length)return mk('E',e);if(s<SOUTH.length)return mk('S',s);if(w<WEST.length)return mk('W',w);return null;}
// R1508b: 이긴 창 키 — 숫자 하나(예전 꼴)면 세 쪽 모두, {E,S,W} 면 쪽마다.
const wonOf=(wk,side)=>{const v=wk&&typeof wk==='object'?wk[side]:wk;return Number.isFinite(+v)&&v!==null&&v!==''?Math.floor(+v):-1;};
// R1508b: 그 쪽 문을 지금 쓸 수 있나(차례 보스가 남았고, 그 보스가 꿈꾸는 동쪽 이야기를 이미 지났나). 동은 늘, 남은 need, 서는 남을 다 깬 뒤 need.
function sideAt(side,ei,si,wi){const e=cnt(ei,EAST.length),s=cnt(si,SOUTH.length),w=cnt(wi,WEST.length),L=LISTS[side];if(!L)return null;const i=side==='E'?e:side==='S'?s:w;if(i>=L.length)return null;
 const r=L[i],avail=side==='E'||(side==='S'?e>=r.need:s>=SOUTH.length&&e>=r.need);return {side,i,total:L.length,id:r.id,name:r.name,finale:!!r.finale,need:side==='E'?0:r.need,avail};}
// R1508b: 동·남·서 각 쪽 — 쓸 수 있는 쪽은 같은 7물결 창에 함께 열린다(이긴 창은 쪽마다 따로).
function sidesOpen(done,wonKeys,ei,si,wi){return ['E','S','W'].map(side=>{const c=sideAt(side,ei,si,wi);if(!c)return {side,open:false,avail:false,i:-1,total:LISTS[side].length,id:null,name:null};
 const p=portalInfo(done,wonOf(wonKeys,side),c.i,c.total);return {...p,...c,open:!!(c.avail&&p.open)};});}
// 문 정보(대표 문: 안내·방향): 차례가 남은 첫 쪽(동 → 남 → 서). 열림은 그 쪽 이긴 창 기준.
function portalFor(done,wonKey,ei,si,wi){const c=chainAt(ei,si,wi);if(!c){const p=portalInfo(done,wonOf(wonKey,'E'),-1,0);return {...p,open:false,side:null,name:null,id:null,i:-1,total:0};}
 return {...portalInfo(done,wonOf(wonKey,c.side),c.i,c.total),side:c.side,name:c.name,id:c.id,i:c.i,total:c.total,finale:c.finale};}
// R1508b: 서쪽 결전 '역행판' — 매듭 자리를 미카엘라 세로축(cx)으로 뒤집어 반대 방향으로 감긴 것처럼 놓는다. 엉뚱한 자리는 그대로.
function mirrorKnots(pts,cx){if(!Array.isArray(pts)||!Number.isFinite(+cx))return pts;for(const p of pts)if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))p.x=2*cx-p.x;return pts;}
// 역행판 장막: 청회색 옅은 막(누르기를 막지 않는다, blur·drop-shadow 없음).
// 역행판은 7분야 심사 문턱(7.77)을 아직 못 넘어(5회 7.66~7.70) 꺼 둔다(코디네이터 12-20 '나눠서 먼저 병합'). 켜는 판은 R1508c(Dots 청회색 실 시트 뒤).
const REV_ON=false;
const REV_VEIL='position:fixed;inset:0;pointer-events:none;z-index:8970;background:radial-gradient(ellipse at 50% 48%,transparent 34%,rgba(111,143,176,.24) 78%,rgba(70,92,124,.24) 100%)';
const atSide=(side,i)=>{const L=LISTS[side]||EAST;return Number.isInteger(i)&&i>=0&&i<L.length?L[i]:null;};
const SMZ=()=>G(()=>window.__STORYWORLD_SURVIVAL_SAMONG_R1006__,null),FINALE=()=>G(()=>window.__STORYWORLD_SURVIVAL_FINALE_R1010__,null);
const hostOf=id=>String(id||'').startsWith('sm1006:')?G(()=>SMZ().stage(id).host,null):id;
// 둥지
const nestsNew=()=>SIDES.map(side=>({side,downUntil:0}));
const nestUp=(n,done)=>!(fin(done,0)<fin(n&&n.downUntil,0));
function nestBreak(n,done){n.downUntil=Math.max(0,Math.floor(fin(done,0)))+C.NEST_DOWN;return n.downUntil;}
const activeSides=(ns,done)=>(ns||[]).filter(n=>nestUp(n,done)).map(n=>n.side);
const nestHp=(base,done)=>Math.max(1,Math.round(Math.max(1,fin(base,1))*(4+.5*clamp(fin(done,0),0,40))));
// 본진 간이 계산(나가 있는 동안 1초마다). 막기 비율 = 배치 영웅·코어 화력 × 도착까지 시간 ÷ 물결 체력 합, 상한 0.95.
function blockRatio(dps,mobs,mobHp){if(!(mobs>0))return C.BLOCK_MAX;const hp=mobHp>0?+mobHp:1;return clamp(fin(Math.max(0,fin(dps,0))*C.HOLD/(mobs*hp),0),0,C.BLOCK_MAX);}
function baseSim(st,dt0,p0){const p=p0||{},dt=clamp(fin(dt0,0),0,5),dps=Math.max(0,fin(p.dps,0)),mobHp=Math.max(1,fin(p.mobHp,1)),mobDmg=Math.max(0,fin(p.mobDmg,8)),coreMax=fin(p.coreMax,0)>0?+p.coreMax:900,regen=Math.max(0,fin(p.regen,0)),heal=Math.max(0,fin(p.heal,0)),cap=fin(p.cap,0)>0?+p.cap:40;
 const size=typeof p.size==='function'?p.size:k=>waveSize(k,1,false);
 let core=clamp(fin(st&&st.core,coreMax),0,coreMax),mobs=clamp(fin(st&&st.mobs,0),0,cap),w=st&&st.w?waveClean(st.w):waveNew(size(1));
 if(st&&(st.over===true||Number.isFinite(+st.core)&&+st.core<=0))return {core:0,mobs,w,over:true};/* 부서진 코어는 재생·처치 회복으로 되살아나지 않는다 */
 if(w.phase==='spawn'&&w.left>0){const a=Math.max(0,Math.min(w.left,C.SIM_RATE*dt,cap-mobs));w.left-=a;mobs+=a;if(w.left<1e-6)w.left=0;}
 const kills=Math.min(mobs,dps*dt/mobHp),incoming=mobs*(1-blockRatio(dps,mobs,mobHp))*mobDmg*1.1*dt;mobs=Math.max(0,mobs-kills);
 core=clamp(core+regen*dt+kills*heal-incoming,0,coreMax);
 const hold=w.phase==='rest'&&w.done>0&&w.done%C.WAVES_PER_REGION===0;/* 지역 경계: 나가 있는 동안 바탕 지역은 바뀌지 않는다 */
 if(!hold){const r=waveStep(w,dt,mobs<.5?0:mobs);w=r.w;if(r.ev==='start')w.left=Math.max(0,Math.floor(fin(size(w.n),0)));}
 return {core,mobs,w,over:core<=0};}
const returnMobs=(m,cap)=>clamp(Math.round(fin(m,0)),0,Math.max(0,Math.floor(fin(cap,0))));
// R1499: 돌아올 때 몹 자리 — 들어갈 때 적어 둔 자리(pos)를 경기장 안으로 당겨 그대로 쓴다. 자리 기록이 없거나 모자라면(일기토 간이 계산은 수만 바뀜) 남는 몹만 예전처럼 코어 7~11칸 둘레.
//  R1485 는 수만 적고 모두 둘레에 뿌려, 둥지 근처(코어에서 약 22칸)에 있던 몹이 코어 곁 — 돌아온 영웅 바로 옆 — 에 되살아나 귀환하자마자 싸움이 붙었다.
function backSpots(pos,n,A,c,rnd){const R=typeof rnd==='function'?rnd:Math.random,L=Array.isArray(pos)?pos:[],out=[],cx=x=>clamp(x,A.x0+.8,A.x1-.8),cy=y=>clamp(y,A.y0+.8,A.y1-.8);n=Math.max(0,Math.floor(fin(n,0)));
 for(let k=0;k<n;k++){const q=L[k];if(q&&typeof q.x==='number'&&typeof q.y==='number'&&Number.isFinite(q.x)&&Number.isFinite(q.y)){out.push({x:cx(q.x),y:cy(q.y)});continue;}
  const a=R()*Math.PI*2,d=7+R()*4;out.push({x:cx(c.x+Math.cos(a)*d),y:cy(c.y+Math.sin(a)*d)});}
 return out;}
// 일기토 방: 그 지역 지도 한가운데의 작은 직사각형(R600 arena 에 넘길 bounds).
function duelBox(bounds){const A=arenaOf(bounds),w=Math.min(C.DUEL_W,A.w),h=Math.min(C.DUEL_H,A.h),x0=clamp(Math.floor(A.cx-w/2),A.x0,A.x1-w),y0=clamp(Math.floor(A.cy-h/2),A.y0,A.y1-h);return [x0-1,y0-1,x0+w+1,y0+h+1];}

// ── 다른 구역 고리(남·서·북은 다음 묶음, 북은 무한의 탑 R1431) ──
const wings={};
function registerWing(side,h){if(side!=='N'&&side!=='N2')return false;/* R1508: 남·서는 이 파일이 연다(사몽·역행). 북 = 무한의 탑 */if(!h||typeof h.title!=='string'||typeof h.ready!=='function'||typeof h.enter!=='function')return false;wings[side]={title:h.title,ready:h.ready,enter:h.enter};return true;}

// ── 멀티: 방장 → 손님 본진 상태 꾸러미(스냅샷 sv1149.w1430, 작게) ──
const PHASES=['spawn','fight','rest'],DSTATES=['enter','in','won','leave','lost','abort','final'];/* R1508 final = 미카엘라 엔딩(뒤에 붙여 옛 번호 유지) */
const r1=v=>Math.round(v*10)/10;
function mpPack(x){if(!x||!x.w)return null;const w=waveClean(x.w),D=x.duel;
 return {v:1,w:[w.n,Math.max(0,PHASES.indexOf(w.phase)),r1(w.rest),w.done,Math.ceil(w.left)],nd:SIDES.map(sd=>{const n=(x.nests||[]).find(q=>q.side===sd);return Math.max(0,Math.floor(fin(n&&n.downUntil,0)));}),ix:Math.max(0,Math.floor(fin(x.idx,0))),sx:Math.max(0,Math.floor(fin(x.sIdx,0))),wx:Math.max(0,Math.floor(fin(x.wIdx,0))),ds:D&&(D.side==='S'||D.side==='W')?D.side:'E',wk:Math.floor(fin(x.wonKey,-1)),wks:[Math.floor(fin(x.wonS,-1)),Math.floor(fin(x.wonW,-1))],ra:Number.isFinite(x.regionAt)?1:0,
  d:D?[Math.max(0,Math.floor(fin(D.idx,0))),Math.max(0,DSTATES.indexOf(D.state)),Math.round(1000*clamp(fin(x.sim&&x.sim.core,0)/Math.max(1,fin(x.simP&&x.simP.coreMax,1)),0,1)),Math.round(Math.max(0,fin(x.sim&&x.sim.mobs,0))),Math.max(1,Math.floor(fin(x.sim&&x.sim.w&&x.sim.w.n,1)))]:null};}
function mpUnpack(st){if(!st||typeof st!=='object'||st.v!==1||!Array.isArray(st.w)||st.w.length!==5||!Array.isArray(st.nd)||st.nd.length!==4)return null;
 const BIG=1e6,int=(v,a,b)=>clamp(Math.floor(fin(v,a)),a,b);if(!st.w.every(v=>typeof v==='number')||!Number.isFinite(st.w[0])||!PHASES[st.w[1]])return null;
 const w={n:int(st.w[0],1,BIG),phase:PHASES[st.w[1]],rest:clamp(fin(st.w[2],0),0,600),done:int(st.w[3],0,BIG),left:int(st.w[4],0,BIG),fight:0};
 let duel=null;if(Array.isArray(st.d)&&st.d.length===5&&DSTATES[st.d[1]]&&st.d.every(v=>typeof v==='number'))duel={idx:int(st.d[0],0,EAST.length),side:st.ds==='S'||st.ds==='W'?st.ds:'E',state:DSTATES[st.d[1]],core:clamp(fin(st.d[2],0)/1000,0,1),mobs:int(st.d[3],0,BIG),n:int(st.d[4],1,BIG)};
 return {w,nests:SIDES.map((side,i)=>({side,downUntil:int(st.nd[i],0,BIG)})),idx:int(st.ix,0,EAST.length),sIdx:int(st.sx,0,SOUTH.length),wIdx:int(st.wx,0,WEST.length),wonKey:int(st.wk,-1,BIG),wonS:Array.isArray(st.wks)?int(st.wks[0],-1,BIG):-1,wonW:Array.isArray(st.wks)?int(st.wks[1],-1,BIG):-1,region:st.ra===1,duel};}

// ── 실행 ──
const SV=()=>G(()=>window.__STORYWORLD_SURVIVAL_R600__,null),B=()=>G(()=>SV().wings,null),RP=()=>G(()=>SV().pure,null),HD=()=>G(()=>window.__STORYWORLD_HERO_DEFENSE_R720__,null);
const now=()=>G(()=>time,0);
const SG=()=>G(()=>{const g=window.__STORYWORLD_SURVIVAL_SURGE_R2990__;return g.on()?g:null;},null);/* R2990(사용자 12-26 "단순4방향웨이브로만하지말고"·"몹수고정안해도됨"): 물결마다 다른 모양·박자·마릿수. 끄거나 없으면 아래 예전 물결(지역 666) 그대로 */
const diffCap=S=>G(()=>RP().diffOf(S.diff).cap,1);
let X=null;
function ensureRun(){const b=B(),S=b&&b.S();if(!S||!b.on())return null;
 if(!X||X.S!==S||X.guest){X={S,w:waveNew(waveSize(1,diffCap(S),b.low())),nests:nestsNew().map(n=>({...n,e:null,x:0,y:0})),hunts:[],portal:null,room:null,idx:0,sIdx:0,wIdx:0,wonKey:-1,wonS:-1,wonW:-1,keep:{},duel:null,sim:null,simP:null,simAcc:0,back:null,busy:false,retryAt:0,regionAt:NaN,spawnAt:0,side:0,mobDmg:8,wasOpen:false,upkeepAt:0,uiAt:0,suspended:false,midFor:0};X.w.left=SG()?.size(1)||X.w.left;stats.runs++;uiHide();}
 return X;}
const arena=()=>G(()=>room.survivalR600.arena,null),centre=()=>G(()=>room.survivalR600.centre,null),rosterNow=()=>G(()=>room.survivalR600.roster,null);
const free=q=>!G(()=>blocked(q.x,q.y,.45,room),false);
function near(pos,r,A){for(let t=0;t<12;t++){const a=Math.random()*Math.PI*2,d=Math.random()*r,q={x:clamp(pos.x+Math.cos(a)*d,A.x0+.8,A.x1-.8),y:clamp(pos.y+Math.sin(a)*d,A.y0+.8,A.y1-.8)};if(free(q))return q;}return {x:clamp(pos.x,A.x0+.8,A.x1-.8),y:clamp(pos.y,A.y0+.8,A.y1-.8)};}
const prop=(kind,side,q,label)=>({id:'r1430:'+kind+':'+side,r1430:kind,r1430Side:side,x:q.x,y:q.y,solid:false,visible:true,autoTargetEligible6:false,label,height:70});
const give=n=>{try{HD()?.give?.(n);}catch(e){fail(e);}};
// 문에 들어설 수 있는 사람들: 혼자면 조종 영웅, 멀티 방장이면 살아 있는 모든 동행.
const walkers=()=>{const b=B();if(b&&G(()=>b.multi(),false)){const a=G(()=>b.alive(),[]);return Array.isArray(a)?a.filter(p=>p&&p.hp>0):[];}const p=G(()=>player,null);return p&&p.hp>0?[p]:[];};
const say=(t,s)=>{try{toast(t,s||2.6);}catch(_){}};
const snd=k=>{try{if(typeof sound==='function')sound(k);}catch(_){}};

// 본진 소품(둥지 넷·동쪽 문) — 방장·혼자는 entered 가, 멀티 손님은 guestSync 가 놓는다(자리는 경기장에서 정해져 양쪽이 같다).
function placeBase(x,r){const A=r.survivalR600.arena,ns=nestSpots(A);for(let i=0;i<x.nests.length;i++){const n=x.nests[i];n.x=ns[i].x;n.y=ns[i].y;n.e=null;r.props.push(prop('nest',n.side,n,'출현 둥지'));}
 r.props.push(prop('portal','E',portalSpot(A,'E'),PORTAL_LOOK.E.title));
 setPortal(x,A);gates(x,r);}
// R1508: 남·서 문은 차례가 온 뒤부터 놓는다. R1508b: 남은 그 보스가 꿈꾸는 동쪽 이야기를 지나면(need), 서는 남을 다 깬 뒤 need. 한 번 놓인 문은 그 본진에 남는다.
function gates(x,r){const so=sidesNow(x),av=sd=>{const q=so.find(k=>k.side===sd);return !q||!q.name||q.avail;}/* 다 깬 쪽 또는 쓸 수 있는 쪽 */,want=['S','W'].filter(sd=>sd==='S'?x.sIdx>0||av('S'):x.wIdx>0||x.sIdx>=SOUTH.length&&av('W'));if(!r||!Array.isArray(r.props)||!r.survivalR600)return;
 for(const sd of want)if(!r.props.some(p=>p&&p.r1430==='gate'&&p.r1430Side===sd))r.props.push(prop('gate',sd,portalSpot(r.survivalR600.arena,sd),PORTAL_LOOK[sd].title));}
// 지금 차례 쪽 문 자리(동을 다 깨면 남, 남을 다 깨면 서).
function setPortal(x,A){const c=chainAt(x.idx,x.sIdx,x.wIdx),ps=portalSpot(A,c?c.side:'E');x.portal={x:ps.x,y:ps.y,side:c?c.side:'E'};}
// 방에 들어온 직후(R600 go 가 부른다): 본진이면 둥지·사냥터·포탈 자리를 잡고, 일기토 방이면 보스를 세운다.
/* R3660: 무한생존은 몹 이름 끝의 번호를 떼고 내지만(R600), 대수문장 01·02·04·06 은 번호로만 갈린다 → 일기토 보스는 이야기 모드와 같은 온이름으로(이름 카드·3D 모델·타격 재질이 모두 이름을 본다) */
const duelName=(from,name)=>{const a=String(from||''),b=String(name||'');return b&&a.replace(/\s+\d+$/,'')===b?a:b;};
function entered(kind,r){const x=ensureRun();if(!x||!r)return;const b=B(),S=x.S,A=r.survivalR600.arena;x.room=r;x.regionAt=NaN;x.spawnAt=0;x.upkeepAt=0;
 if(kind==='duel'){const D=x.duel;uiHide();if(!D){return;}const R=r.survivalR600.roster,c=r.survivalR600.centre,src=R&&R.boss;
  if(D.finale){/* R1508: 서 끝 — 미카엘라 결전(R1010 그대로: 처치 없음, 매듭 4개, 엔딩·결과 창). 그 장 몹 물결은 R1010 이 이 방에서 낸다 */
   let ok=false;try{ok=typeof FINALE()?.begin==='function'&&FINALE().begin({stageId:D.id,key:'M',loop:S.loop,kills:S.kills,i:S.i})===true;}catch(err){fail(err);}
   const m=ok?G(()=>r.enemies.find(q=>q&&q.r1010Michaela),null):null;if(!m){D.state='abort';stats.finaleFail=(stats.finaleFail||0)+1;return;}
   m.r1430Duel=true;D.boss=m;D.state='in';D.t0=now();S.bossUp=true;stats.duels++;stats.finales=(stats.finales||0)+1;
   /* R1508b 역행판(사용자 12-20 "두갈래 그대로인데 조금 다르게 연출 살짝 각색"): 본진 M 장 결전(R1010)은 그대로 두고, 서쪽 문으로 온 결전만 매듭을 미카엘라 세로축으로 뒤집어
      반대 방향으로 감긴 것처럼 놓고, 청회색 옅은 장막을 씌운다. 매듭 수·차례·대사·처치 없음 규칙은 R1010 그대로. */
   if(REV_ON){const ks=r.props.filter(q=>q&&q.r1010Knot!=null);mirrorKnots(ks,Number.isFinite(m.homeX)?m.homeX:m.x);D.rev=true;stats.revKnots=ks.length;veil(true);revRim();}/* 매듭 실 색은 R1010 그대로 붉게 둔다(결전 안내 '붉은 매듭에서'와 정본 표현) — 둘레에만 청회색 테두리 빛 */
   say(REV_ON?'역행의 끝 · 미카엘라 — 이번에는 매듭이 반대 방향으로 감겨 있습니다 · 본진은 배치 영웅과 정화 코어가 지킵니다':'역행의 끝 · 미카엘라 — 본진은 배치 영웅과 정화 코어가 지킵니다',4.2);return;}
  const e=src?b.boss(src,{x:c.x,y:c.y-Math.min(4,A.h/2-1.5)},true,x.keep[keepKey(D)]):null;
  if(!e){D.state='abort';return;}e.name=duelName(src.name,e.name);e.r1430Duel=true;D.boss=e;D.state='in';D.t0=now();S.bossUp=true;stats.duels++;
  try{const sm=String(D.id).startsWith('sm1006:')?G(()=>SMZ().stage(D.id).post,[]):null;b.narrate(sm||b.scenes(D.id,'post'));}catch(err){fail(err);}/* 사몽·역행 보스는 그 장 등장 원문(R1006 post) */
  say('일기토 · '+e.name+' — 본진은 배치 영웅과 정화 코어가 지킵니다',3.6);snd('boss');return;}
 // 본진
 placeBase(x,r);
 if(!G(()=>b.multi(),false))for(const k of ['S','W','N','N2'])if(wings[k]){const q=portalSpot(A,k);r.props.push(prop('wing',k,q,wings[k].title));}/* 다른 방향 문(무한의 탑 등)은 아직 혼자 하기에서만 */
 const lowFx=b.low();x.hunts=huntSpots(A).map(q=>({x:q.x,y:q.y,mobs:[],respawnAt:0,want:lowFx?2:3,cleared:false}));
 if(x.back){const bk=x.back;x.back=null;stats.returns++;
  if(bk.sim){S.core.hp=clamp(fin(bk.sim.core,S.core.hp),1,b.coreStats().max);x.w=waveClean(bk.sim.w);const n=returnMobs(bk.sim.mobs,waveCap(b.cap(),b.low())),/* R1508e: 간이 계산은 R1507 물결 상한(waveCap)까지 몹을 쌓는데, 돌아올 때 옛 상한(b.cap)으로 잘라 남은 적이 사라졌다(23→13) */c=r.survivalR600.centre;{let left=n;for(const q of backSpots(bk.sim.pos,n,A,c)){if(!(left>0))break;const F=FEW(),e=waveMob(q,F?F.wantsElite():false);left-=F?F.take(e,left):1;}}}
  if(bk.won&&(bk.side==='S'||bk.side==='W')){give(C.BOSS_REWARD);const L=LISTS[bk.side],k=bk.side==='S'?x.sIdx:x.wIdx;say('보스 처치 · 정화 결정 +'+C.BOSS_REWARD+' · '+PORTAL_LOOK[bk.side].side.slice(0,1)+' 구역 '+k+' / '+L.length,3.4);}/* R1508 남·서 */
  else if(bk.won){give(C.BOSS_REWARD);window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__?.eastClear(S,x.idx-1);say('보스 처치 · 정화 결정 +'+C.BOSS_REWARD+' · 동 구역 '+x.idx+' / '+EAST.length,3.4);}
  else if(bk.lost)say('일기토에서 쓰러져 본진으로 돌아왔습니다 · 문이 열려 있는 동안 다시 도전할 수 있습니다',3.6);
  else if(bk.left)say('본진으로 돌아왔습니다 · 보스는 남은 체력 그대로 기다립니다',3.2);
  if(bk.won){const was=bk.side||'E',nx=chainAt(x.idx,x.sIdx,x.wIdx);if(nx&&nx.side!==was){stats.sideOpen=(stats.sideOpen||0)+1;setTimeout(()=>say(PORTAL_LOOK[was].title+'을 모두 지났습니다 · 다음은 '+PORTAL_LOOK[nx.side].side+' 「'+PORTAL_LOOK[nx.side].title+'」 · 7물결마다 열립니다',4.2),3600);}}/* R1508: 동 → 남 → 서 */}
 x.wasOpen=portalNow().open;x.wasSides=openMap(sidesNow(x));}
// 물결 몹 하나(그 지역 일반 몹, 13번째마다 정예). 모두 코어로 행진한다.
const FEW=()=>{const F=G(()=>window.__STORYWORLD_SURVIVAL_FEW_R4250__,null);return F&&F.on()?F:null;};/* R4250 시험판: 몸 하나가 예전 여러 마리 몫을 한다 */
const bodiesCap=(c,low)=>FEW()?.cap(c,low)??c,waveShare=()=>{let n=0;for(const e of room.enemies)if(e.r1430Wave&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead')n+=e.r4250?.n||1;return n;};
function waveMob(at,elite){const x=X,b=B(),R=rosterNow();if(!R||!R.normal.length)return null;const src=R.normal[(x.S.serial||0)%R.normal.length],e=b.spawn(src,at);if(!e)return null;
 b.swarm(e,!!elite);e.r600Core=true;e.r1430Wave=true;if(e.damage>0)x.mobDmg=e.damage;return e;}
function nestGuard(n){const x=X,b=B(),R=rosterNow(),A=arena();if(!R||!R.normal.length||!A)return null;const i=SIDES.indexOf(n.side),src=R.normal[i%R.normal.length],e=b.spawn(src,near(n,1.2,A),{major:true,mid:true});if(!e)return null;/* R1507(사용자 12-20 "중간보스급으로 키워"): 중간보스로 낳는다(e.midboss → R1435 1.3배 그림) */
 b.swarm(e,true);e.r600Core=false;e.r1430Nest=n.side;{const P=RP(),S=x.S,M=G(()=>P.bossStats(S.i,S.loop,S.diff,b.baseAtk(),false,e.damage,b.baseAtk()),null);e.maxHp=e.hp=Math.max(nestHp(G(()=>P.mobHp(S.i,S.loop,S.diff,b.baseAtk(),true),e.maxHp),x.w.done),M&&M.hp>0?M.hp:1);if(e.r1149Scale>1)e.maxHp=e.hp=Math.round(e.maxHp*e.r1149Scale);/* R1569: 멀티 인원수 배수(mpScale 이 준 값)를 덮어쓴 뒤 다시 곱한다 */if(M&&M.dmg>0)e.damage=M.dmg;e.midboss=true;e.boss=false;}/* 정예 체력의 4배에서 시작해 물결마다 +0.5배(상한 24배) */b.guard(e,C.NEST_DPS_CAP);/* 영웅 화력이 아무리 높아도 한순간에 터지지 않는다(초당 최대 체력 12% → 7초 남짓) */e.speed=(e.speed>0?e.speed:1)*.6;e.homeX=e.x;e.homeY=e.y;e.r1507NestX=n.x;e.r1507NestY=n.y;e.r1507WanderAt=0;/* R1507(사용자 12-20 "주변을 배회하도록"): 둥지 둘레 NEST_WANDER 칸 안을 천천히 돈다 — 밖으로 끌려 나오면 경계로 되돌린다(코어 옆에서 죽지 않게) */e.name='출현 둥지 · '+String(e.name||'').replace(/ · 짙은 형상$/,'');
 if(e.combatProfile)e.combatProfile={...e.combatProfile,aggro:9};stats.nestsUp++;return e;}
function nestWander(e,t){const cx=fin(e.r1507NestX,e.homeX),cy=fin(e.r1507NestY,e.homeY),R=C.NEST_WANDER;if(!(t<e.r1507WanderAt&&t>e.r1507WanderAt-9)){e.r1507WanderAt=t+2.5+Math.random()*2.5;const a=Math.random()*Math.PI*2,d=R*(.35+.6*Math.random());e.homeX=cx+Math.cos(a)*d;e.homeY=cy+Math.sin(a)*d;}
 const d=Math.hypot(e.x-cx,e.y-cy);if(d>R){e.x=cx+(e.x-cx)*R/d;e.y=cy+(e.y-cy)*R/d;}}
function huntMob(h,k){const b=B(),R=rosterNow(),A=arena();if(!R||!R.normal.length||!A)return null;const src=R.normal[(k+1)%R.normal.length],e=b.spawn(src,near(h,1.6,A));if(!e)return null;
 b.swarm(e,false);e.r600Core=false;e.r1430Hunt=true;e.maxHp=e.hp=Math.max(1,Math.round(e.maxHp*2));e.speed=(e.speed||1)*.75;e.homeX=h.x;e.homeY=h.y;if(e.combatProfile)e.combatProfile={...e.combatProfile,aggro:6.5};stats.hunts++;return e;}
// 둥지·사냥터 돌보기(0.5초마다).
function upkeep(t){const x=X,b=B(),done=x.w.done;
 for(const n of x.nests){const up=nestUp(n,done);
  if(n.e&&!b.living(n.e)){n.e=null;if(up){nestBreak(n,done);stats.nestsDown++;give(C.NEST_REWARD);say(SIDE_NAME[n.side]+' 출현 둥지가 무너졌습니다 · '+C.NEST_DOWN+'물결 동안 잠잠 · 정화 결정 +'+C.NEST_REWARD,3.2);snd('clear');}}
  else if(!n.e&&up){n.e=nestGuard(n);}}
 x.hunts.forEach((h,k)=>{h.mobs=h.mobs.filter(e=>b.living(e));
  if(!h.mobs.length){if(!h.cleared&&h.spawned){h.cleared=true;h.respawnAt=t+C.HUNT_RESPAWN;stats.huntClears++;give(C.HUNT_REWARD);say('사냥터 정리 · 정화 결정 +'+C.HUNT_REWARD,2);}
   if(!h.spawned||h.cleared&&t>=h.respawnAt){for(let i=0;i<h.want;i++){const e=huntMob(h,k+i);if(e)h.mobs.push(e);}h.spawned=true;h.cleared=false;}}});}
const wonKeys=x=>({E:x.wonKey,S:fin(x.wonS,-1),W:fin(x.wonW,-1)});
const portalNow=()=>X?portalFor(X.w.done,wonKeys(X),X.idx,X.sIdx,X.wIdx):{open:false,key:0,side:null};
const openMap=so=>{const m={};for(const k of so)m[k.side]=!!k.open;return m;};
// 처음 열리는 남·서 문 한 줄(새 설정 없이 기획서 4.1·4.3 의 문 뜻만).
const FIRST_LINE=Object.freeze({S:'지나온 이야기가 꿈이 되어 돌아옵니다',W:'꿈을 거슬러 처음으로 돌아갑니다'});
function sidesNow(x){x=x||X;return x?sidesOpen(x.w.done,wonKeys(x),x.idx,x.sIdx,x.wIdx):[];}
const keepKey=D=>D.side&&D.side!=='E'?D.side+D.idx:D.idx;/* 동은 예전처럼 번호만(저장·검사 호환) */
const waveAlive=()=>{let n=0;for(const e of room.enemies)if(e.r1430Wave&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead')n++;return n;};
const waveSpots=()=>{const out=[];for(const e of room.enemies)if(e.r1430Wave&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead'&&Number.isFinite(e.x)&&Number.isFinite(e.y))out.push({x:e.x,y:e.y});return out;};/* R1499: 탑에 들어갈 때 물결 몹 자리 */
function simParams(){const b=B(),S=X.S,atk=b.baseAtk(),cs=b.coreStats(),P=RP(),lowFx=b.low(),dc=diffCap(S);
 return {dps:atk*fin(G(()=>HD().dpsMul(),0),0)+atk*1.1*cs.dmg*cs.shots/Math.max(.2,cs.rate),mobHp:P.mobHp(S.i,S.loop,S.diff,atk,false),mobDmg:X.mobDmg,coreMax:cs.max,regen:cs.regen,heal:cs.heal,cap:waveCap(b.cap(),lowFx),size:k=>SG()?.size(k)||waveSize(k,dc,lowFx)};}

// 중간보스가 없는 지역: 정예 셋, 그중 첫째가 보물함을 맡는다(R2991)
function midFallback(spawn){let made=null;for(let k=0;k<3;k++){const e=spawn(k);made=made||e||null;}return made;}
// 지역 끝 물결의 정예(중간보스, 사몽 장은 그 장의 보스). 돌려주는 값 = 그 몹(R2990 이 보물함을 맡긴다)
function midIn(x,b,S,sides,A){x.midFor=0;let made=null;const R=rosterNow(),sd=sides[x.side%sides.length],nest=x.nests.find(q=>q.side===sd),q=near(nest,1.5,A);
    const ext=G(()=>b.ext(),null);/* 사몽 장(R1006)은 그 장의 보스가 본진으로 온다(스토리 큰 보스는 동쪽 문에서 만난다) */
    if(ext&&R&&R.boss){const e=b.boss(R.boss,q,true);if(e){made=e;e.r600Core=true;e.r1430Wave=true;S.bossUp=true;try{if(ext.post&&ext.post.length)b.narrate(ext.post);}catch(err){fail(err);}say('사몽의 주인 · '+e.name,3.4);snd('boss');}}
    else if(R&&R.mid){const e=b.boss(R.mid,q,false);if(e){made=e;e.r600Core=true;e.r1430Wave=true;say('정예 물결 · '+e.name,3);snd('boss');}}
    else made=midFallback(()=>waveMob(near(nest,1.5,A),true));
   return made;}
// R2990: 모양 물결의 우두머리(보물함을 진 정예). 정예 체력의 3배, 걸음은 무리와 같다
function leaderMob(at){const x=X,b=B(),R=rosterNow();if(!R||!R.normal.length)return null;const e=b.spawn(R.normal[(x.S.serial||0)%R.normal.length],at,{major:true,mid:true});if(!e)return null;b.swarm(e,true);e.r600Core=true;e.r1430Wave=true;e.midboss=true;e.boss=false;e.maxHp=e.hp=Math.max(1,Math.round(e.maxHp*3));e.name='보물을 진 '+String(e.name||'').replace(/ · 짙은 형상$/,'');return e;}
// 한 프레임(R600 step 이 부른다). 참 = 이 프레임은 여기서 돌렸다.
function step(dt){const x=ensureRun();if(!x)return false;const b=B(),S=x.S,t=now();if(x.busy||x.suspended)return true;
 if(G(()=>room.survivalR600.duelR1430===true,false))return duelStep(dt,t);
 if(x.room!==room)entered('base',room);
 b.tokens();b.coreTick(dt);if(S.over)return true;
 if(Number.isFinite(x.regionAt)){SG()?.step(x,dt,t);b.gemTick(dt,true);if(t>=x.regionAt&&!b.gemCount()&&!b.busy()&&!G(()=>modal,false)){x.regionAt=NaN;x.busy=true;stats.regions++;Promise.resolve(b.next()).catch(fail).finally(()=>{x.busy=false;});}ui(t);return true;}
 b.gemTick(dt,!!SG()?.vacuum());/* R2990: 정화 폭주 동안 조각이 모두 끌려온다 */
 for(const n of x.nests){const e=n.e;if(e&&b.living(e))nestWander(e,t);}/* R1507: 둥지 둘레 배회(예전: 자리에 못 박음) */
 if(t>=x.upkeepAt||t<x.upkeepAt-1){x.upkeepAt=t+.5;upkeep(t);}
 const alive=waveAlive(),A=arena(),surge=SG();
 if(x.w.phase==='spawn'&&x.w.left>0&&(t>=x.spawnAt||t<x.spawnAt-1)){x.spawnAt=t+.35;const sides=activeSides(x.nests,x.w.done);
  if(!sides.length)x.w.left=0;/* 둥지를 넷 다 부쉈으면 이 물결은 오지 않는다 */
  else if(surge){const cap=bodiesCap(waveCap(b.cap(),b.low()),b.low());if(x.midFor===x.w.n&&cap>alive){const e=midIn(x,b,S,sides,A);if(e)e.r2990Chest=true;}
   SG()?.spawn(x,t,{alive:waveAlive(),cap,low:b.low(),sides,A,c:centre(),mob:waveMob,leader:leaderMob,nest:q=>{let best=null,bd=1e9;for(const k of x.nests)if(sides.includes(k.side)){const d=Math.hypot(k.x-q.x,k.y-q.y);if(d<bd){bd=d;best=k;}}return near(best||q,1.5,A);}});x.side++;}
  else{const cap=waveCap(b.cap(),b.low()),n=Math.min(b.low()?4:6,x.w.left,cap-alive);
   if(x.midFor===x.w.n&&n>0)midIn(x,b,S,sides,A);
   for(let k=0;k<n;k++){const sd=sides[(x.side++)%sides.length],nest=x.nests.find(q=>q.side===sd);if(waveMob(near(nest,1.5,A),(S.serial%13)===12))x.w.left--;else break;}}}
 surge?.step(x,dt,t);
 const r=waveStep(x.w,dt,waveAlive());x.w=r.w;
 if(r.ev==='start'){x.w.left=waveSize(x.w.n,diffCap(S),b.low());if(surge)x.w.left=surge.size(x.w.n);x.midFor=waveKind(x.w.n)==='mid'?x.w.n:0;S.phase='pre';if(!surge)say('물결 '+x.w.n+(x.midFor?' · 정예 물결':''),2);}
 else if(r.ev==='done'){stats.waves++;if(r.region&&waveAlive()>0)stats.forced++;/* R1508e: R1507 부터 1~6물결은 적이 남은 채 다음 물결로 이어지는 게 정상 — '90초 넘게 못 잡아 넘긴' 건 정리 단계(7번째) 시간 초과뿐 *//* 남은 적이 90초 넘게 안 죽어 넘긴 물결 */if(r.region&&G(()=>b.handoff(),false)===true){uiHide();say('마지막 대면',3);return true;/* R1006·R1010: 미카엘라 장은 7물결 뒤 결전·엔딩이 이어 간다 — 본진 물결은 여기서 멈춘다 */}
  if(r.region){x.regionAt=t+C.WIN_WAIT;S.phase='clear';S.bossUp=false;/* 배치 영웅 정화 보너스(R720)는 이 단계 표시를 본다 */try{b.prefetch();}catch(e){fail(e);}say('물결 '+x.w.done+' 정화 완료 · 다음 장으로 넘어갑니다',2.6);snd('clear');}}
 // 포탈
 const pi=portalNow(),so=sidesNow(x),sig=so.map(k=>k.avail?1:0).join('');if(x.portal&&pi.side&&x.portal.side!==pi.side&&A){setPortal(x,A);gates(x,room);}/* R1508: 동을 다 깨면 문 자리가 남으로(서로) */
 if(A&&sig!==x.gateSig){x.gateSig=sig;gates(x,room);}/* R1508b: 남·서 문은 쓸 수 있게 되는 순간 놓는다 */
 {const was=x.wasSides||{},nw=so.filter(k=>k.open&&!was[k.side]);/* R1508b: 같은 때 열린 문은 한 줄에 함께 알린다(남이 동 뒤에 묻히지 않게) */
  if(nw.length){const Lk=k=>PORTAL_LOOK[k.side]||PORTAL_LOOK.E,fk=nw.find(k=>k.side!=='E'&&k.i===0),tail=(fk?' · '+FIRST_LINE[fk.side]:'')+' · '+C.PORTAL_OPEN+'물결 동안';
   if(nw.length===1)say(Lk(nw[0]).side+' 「'+Lk(nw[0]).title+'」이 열렸습니다 · '+(nw[0].name||'')+tail,fk?5.2:4);
   else{say(nw.map(k=>Lk(k).side).join('·')+' 문이 함께 열렸습니다 · '+C.PORTAL_OPEN+'물결 동안',3);/* 심사(R1508b): 한 줄이 길어 음악 상자에 잘림 → 둘로 나눔 */const k2=fk||nw[nw.length-1];setTimeout(()=>{try{say('「'+Lk(k2).title+'」 '+(k2.name||'')+(fk?' · '+FIRST_LINE[fk.side]:''),3.6);}catch(_){}},3100);}snd('boss');stats.openToasts=(stats.openToasts||0)+1;}
  for(const k of nw)G(()=>window.__STORYWORLD_MOB_DIR_ART_R1377__.warmDuel(k.id,k.name,hostOf(k.id)),0);/* R1504d 문이 열릴 때 보스 시트 미리 받기(열린 쪽마다) */
  x.wasSides=openMap(so);}x.wasOpen=pi.open;
 const ps=walkers(),mp=G(()=>b.multi(),false),on=q=>ps.some(p=>Math.hypot(p.x-q.x,p.y-q.y)<C.ENTER_R);
 if(ps.length&&!b.busy()&&(mp||!G(()=>modal,false))){/* 멀티는 강화 창을 열어 둔 채로도 전투가 흐른다 → 창 때문에 문이 막히지 않는다 */
  for(const k of so){if(!k.open)continue;const spot=x.portal&&x.portal.side===k.side?x.portal:portalSpot(A,k.side);if(spot&&on(spot)){enterDuel(k.key,k.side);return true;}}/* R1508b: 열린 쪽 어느 문이든 */
  if(!mp&&!(wallR1513()<(x.wingRest||0)))for(const k of ['S','W','N','N2']){const h=wings[k];if(!h||!G(()=>h.ready()===true,false))continue;const q=portalSpot(A,k);if(on(q)){enterWing(k,h);return true;}}}
 ui(t);return true;}
function enterDuel(key,side){const x=X,b=B(),S=x.S,ent=side?sideAt(side,x.idx,x.sIdx,x.wIdx):chainAt(x.idx,x.sIdx,x.wIdx);if(!ent||x.busy||side&&!ent.avail)return false;const host=hostOf(ent.id);if(!host){say('문이 열리지 않았습니다 · 사몽 장을 찾지 못했습니다',3);return false;}x.busy=true;G(()=>window.__STORYWORLD_MOB_DIR_ART_R1377__.warmDuel(ent.id,ent.name,host),0);/* R1504d */
 x.simP=simParams();x.sim={core:S.core.hp,mobs:waveShare(),w:waveClean(x.w),over:false};x.simAcc=0;b.creditGems();x.duel={idx:ent.i,side:ent.side,finale:ent.finale,id:ent.id,name:ent.name,key,boss:null,state:'enter',leave:false,t0:now()};
 const box=duelBox(G(()=>window.__STORYWORLD_EXPLORATION__.layout(host).bounds,null));/* R1508: 사몽·역행 장은 그 장의 바탕 지역(host) 지도 */
 Promise.resolve(b.go(S.i,{duel:{id:ent.id,box}})).then(ok=>{x.busy=false;if(!ok||!G(()=>room.survivalR600.duelR1430===true,false)){x.duel=null;stats.backFail++;say('문이 열리지 않았습니다 · 잠시 뒤 다시 들어가 보세요',3);if(!SV().here())goBack({});else S.ready=true;/* R600 go 는 실패하면 ready 를 되돌리지 않는다 */}}).catch(e=>{x.busy=false;x.duel=null;fail(e);});return true;}
function goBack(bk){const x=X,b=B();if(x.busy)return;const t=performance.now();if(t<x.retryAt)return;veil(false);x.busy=true;x.back=bk;x.duel=null;uiHide();
 Promise.resolve(b.go(x.S.i,{back:true})).then(ok=>{x.busy=false;if(!ok){stats.backFail++;x.retryAt=performance.now()+2000;x.back=bk;x.S.ready=true;/* 다음 프레임에 다시 시도 */}}).catch(e=>{x.busy=false;x.retryAt=performance.now()+2000;fail(e);});}
// R1508: 매듭을 다 끊어 엔딩이 시작되면(엔딩·진료기록·결과 창은 창이 떠 있어 엔진 tick 이 돌지 않는다) 서 8/8 로 적고 일기토를 끝 상태로. duelStep 과 0.5초 감시가 함께 부른다.
// R1508b 역행판 매듭 둘레 빛(사용자 카드 추천안 '조금 더 진하게'): 붉은 매듭 실 뒤에 같은 실 그림을 조금 크게 청회색(기록기가 받는 hue-rotate·saturate·brightness 만)으로
//  더하기 합성 .32 로 한 번 깔고, 그 위에 R1010 이 붉은 실을 그대로 그린다. 불러올 때 건 감싸기는 뒤 오버레이가 매듭을 먼저 가져가 닿지 않아(헤드리스 실측 0회) 결전에 들어갈 때 맨 바깥에 한 번 건다.
const KNOT_IMG='assets/r105/drive/fx-thread.webp';let rimWrapped=false;
function revRim(){if(rimWrapped)return;try{if(typeof drawProp!=='function')return;const base=drawProp;
 drawProp=function(p,...a){if(p&&p.r1010Knot!=null&&!p.r1010Cut&&X&&X.duel&&X.duel.rev&&ctx){try{const im=img(KNOT_IMG),q=project(p.x,p.y),z=G(()=>zoom,1),tl=G(()=>TILE,64),w=clamp(tl*z*1.5,24,220)*1.45,h=w*600/640;
   if(im&&q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&Number.isFinite(w)){ctx.save();try{if('filter' in ctx)ctx.filter='hue-rotate(195deg) saturate(.7) brightness(1.25)';ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35;ctx.translate(q.x,0);ctx.scale(-1,1);ctx.drawImage(im,-w/2,q.y-h*.8,w,h);/* 실 그림을 좌우로 뒤집어 깐다 — 반대로 감긴 매듭 */stats.revRim=(stats.revRim||0)+1;}finally{ctx.restore();}}}catch(e){fail(e);}}
  return base.apply(this,[p,...a]);};rimWrapped=true;}catch(e){fail(e);}}
// R1508b 역행판 장막(서쪽 결전 동안만). 엔딩이 시작되거나 결전을 떠나면 걷는다.
let veilEl=null;function veil(on){try{if(on){if(!veilEl||!veilEl.isConnected){veilEl=document.createElement('div');veilEl.id='r1508Veil';veilEl.setAttribute('style',REV_VEIL+';transition:opacity 1.2s ease-out;opacity:1');const pulse=document.createElement('div');pulse.setAttribute('style','position:fixed;inset:0;pointer-events:none;z-index:8971;background:rgba(111,143,176,.3);transition:opacity 1.1s ease-out;opacity:1');document.body.appendChild(pulse);requestAnimationFrame(()=>requestAnimationFrame(()=>{try{pulse.style.opacity='0';}catch(_){}}));setTimeout(()=>{try{pulse.remove();}catch(_){}},1600);/* 들어가는 순간 한 번 스치는 청회색 빛(배경 ≤.35) */const t=document.createElement('div');t.textContent='역행의 끝 · 이번에는 매듭이 반대 방향으로 감겨 있습니다';t.id='r1508Banner';t.setAttribute('style','position:fixed;z-index:8990;pointer-events:none;left:50%;top:22%;transform:translateX(-50%);padding:5px 14px;border-radius:6px;background:rgba(8,10,16,.6);color:#d6e0ee;font:600 16px "Malgun Gothic",sans-serif;letter-spacing:.04em;white-space:nowrap;transition:opacity 1s;opacity:0;border-bottom:2px solid #6f8fb0');requestAnimationFrame(()=>{try{t.style.opacity='1';}catch(_){}});setTimeout(()=>{try{t.style.opacity='0';}catch(_){}},3500);setTimeout(()=>{try{t.remove();}catch(_){}},5000);document.body.appendChild(veilEl);document.body.appendChild(t);}/* 심사(R1508b): 아래 알림이 묻혀 위 가운데에 3.5초 띄움 */stats.veil=(stats.veil||0)+1;}else if(veilEl){veilEl.remove?.();veilEl=null;}}catch(e){fail(e);}}
const veilOn=()=>!!(veilEl&&veilEl.isConnected);
function finaleDone(){const x=X,D=x&&x.duel;if(!D||!D.finale||D.state!=='in'||x.guest)return false;const fs=G(()=>FINALE().state(),null);if(!(fs&&fs.released))return false;veil(false);D.state='final';x.wIdx=WEST.length;stats.wins++;stats.finaleDone=(stats.finaleDone||0)+1;uiHide();return true;}
function duelStep(dt,t){const x=X,b=B(),S=x.S,D=x.duel;
 if(!D){goBack(x.back||{sim:x.sim});return true;}
 if(D.finale&&(D.state==='in'||D.state==='final')){/* R1508: 미카엘라 결전 — 매듭을 다 끊어 엔딩이 시작되면 본진 계산을 멈추고 R1010 엔딩·결과 창에 맡긴다 */
  const F=FINALE(),fs=G(()=>F.state(),null);if(D.state==='final'){ui(t);return true;}
  if(finaleDone())return true;
  if(!fs||!fs.active){if(!D.leave)D.state='abort';}}
 b.tokens();if(b.gemCount())b.creditGems();
 if(D.state!=='won')x.simAcc+=dt;/* R3080: 이긴 뒤 처치 장면을 기다리는 동안 본진 계산을 멈춘다 — 승리 장면 도중 코어가 무너져 판이 끝나지 않게 */let guard=0;while(D.state!=='won'&&x.simAcc>=1&&guard++<5){x.simAcc-=1;x.sim=baseSim(x.sim,1,x.simP);stats.simSteps++;}if(x.simAcc>5)x.simAcc=0;
 S.core.hp=x.sim.core;if(x.sim.over){S.core.hp=0;uiHide();b.over('core');return true;}
 if(D.state==='in'){const e=D.boss,alive=e&&b.living(e);
  if(!alive){if(!room.enemies.some(q=>b.living(q))){D.state='won';D.wonAt=t;if(D.side==='S'){x.sIdx++;x.wonS=D.key;}else if(D.side==='W'){x.wIdx++;x.wonW=D.key;}else{x.idx++;x.wonKey=D.key;}delete x.keep[keepKey(D)];stats.wins++;say('일기토 승리 · '+D.name,3);snd('clear');}}
  else if(D.leave){D.state='leave';x.keep[keepKey(D)]=clamp(e.hp/Math.max(1,e.maxHp),.01,1);stats.leaves++;}}
 if(D.state==='won'){if(t-D.wonAt>=C.WIN_WAIT&&!G(()=>window.__STORYWORLD_BOSS_ROOMS_R3080__.wait(D.wonAt),false)/* R3080: 처치 장면이 끝난 뒤에 */)goBack({sim:x.sim,won:true,side:D.side||'E'});}
 else if(D.state==='leave')goBack({sim:x.sim,left:true});
 else if(D.state==='lost')goBack({sim:x.sim,lost:true});
 else if(D.state==='abort')goBack({sim:x.sim});
 ui(t);return true;}
// 일기토에서 쓰러짐(R600 showDeath 감싸기가 묻는다): 판을 끝내지 않고 체력 40% 로 본진에. 보스는 체력을 되찾는다.
function duelLost(){const x=X,D=x&&x.duel;if(!D||!G(()=>room.survivalR600.duelR1430===true,false))return false;
 if(G(()=>B().multi(),false)){/* 멀티: 모두 쓰러졌을 때만 불린다. 일으켜 세우는 것은 협동 부활(8초)이 한다 */if(D.state==='in'||D.state==='enter'){D.state='lost';delete x.keep[keepKey(D)];stats.losses++;}return true;}
 try{player.hp=Math.max(1,maxHP()*C.LOSE_HP);player.invincible=Math.max(+player.invincible||0,2.5);player.invReason='귀환';}catch(e){fail(e);return false;}
 if(D.state==='in'||D.state==='enter'){D.state='lost';delete x.keep[keepKey(D)];stats.losses++;}return true;}
function enterWing(k,h){const x=X,b=B();if(x.busy)return;x.busy=true;/* R1485: 들어갈 때 본진 물결(살아 있는 몹·코어·물결 단계)을 적어 두고 돌아오면 그대로 되살린다 — 전에는 탑에 들어갔다 나오면 남은 물결이 통째로 사라졌다 */const snap=G(()=>room&&room.survivalR600?{core:x.S.core.hp,mobs:G(()=>waveShare(),0)||waveAlive()/* 이 함수만 떼어 도는 곳에서는 마릿수 그대로 */,pos:G(()=>waveSpots(),[]),w:waveClean(x.w)}:null,null);
 const home=G(()=>room,null);/* R1513(12-21, 죠죠 "무한의탑에 안 들어가지고 본부로 강제귀환"): 탑 층을 못 불러와 본진 방이 그대로면 본진을 다시 짓지 않는다
   — 전에는 resume 이 늘 b.go(back) 로 본진을 새로 지어 영웅을 시작 자리로 순간이동시켰다(물결 그림도 한 번 지워졌다 되살아남). */
 const api={/* R3080: 고른 입구의 시점. 완전 3D 입구가 없으면 예전처럼 들어가서 묻는다 */view:k==='N2'?'full3d':k==='N'&&G(()=>wings.N2.ready()===true,false)?'quarter':null,suspend:()=>{x.suspended=true;},resume:()=>{x.suspended=false;
  if(home&&G(()=>room,null)===home&&home.survivalR600&&!home.towerR1431&&!home.survivalR600.duelR1430&&G(()=>SV().here(),false)){stats.resumeKept=(stats.resumeKept||0)+1;
   /* 엔진 enterRegion 이 그림 읽기에 실패하면 '필수 그림을 읽지 못했습니다' 창(modal)을 띄운 채 돌아온다 — 다시 짓지 않으므로 그 창도 여기서 닫아 본진이 멈추지 않게 */
   try{if(typeof document!=='undefined'&&document.getElementById&&(document.getElementById('retryRegion')||document.getElementById('regionBack'))&&typeof closePanel==='function')closePanel(true);}catch(e){fail(e);}return true;}
  x.back=snap?{sim:snap}:{};return b.go(x.S.i,{back:true});}};
 Promise.resolve().then(()=>h.enter(api)).then(ok=>{if(ok!==true&&G(()=>room,null)===home)x.wingRest=wallR1513()+WING_REST;/* R1513: 못 들어갔으면 포탈 위에 서 있어도 4초 쉰 뒤 다시 */},fail).finally(()=>{x.busy=false;});}
const WING_REST=4000,wallR1513=()=>typeof performance!=='undefined'&&performance&&typeof performance.now==='function'?performance.now():Date.now();

// ── 멀티 ──
const MPX=()=>G(()=>window.__STORYWORLD_SURVIVAL_COOP_R1149__,null);
// 방장: 스냅샷에 실을 본진 상태.
function mpPublic(){const x=X,b=B();if(!x||x.guest||!b||!b.on())return null;return mpPack(x);}
// 손님: 방장이 보낸 본진 상태를 받아 둥지·문·물결·일기토 막대를 맞춘다(단계는 돌리지 않는다). st 가 없으면 방장이 예전 방식 → 치운다.
function guestSync(st,S,stage){if(!st){if(X&&X.guest){X=null;uiHide();}return false;}const u=mpUnpack(st);if(!u||!S||!S.guest)return false;
 if(!X||X.S!==S||!X.guest){X={S,guest:true,w:u.w,nests:nestsNew().map(n=>({...n,e:null,x:0,y:0})),hunts:[],portal:null,room:null,idx:0,sIdx:0,wIdx:0,wonKey:-1,wonS:-1,wonW:-1,keep:{},duel:null,sim:null,simP:null,back:null,busy:false,regionAt:NaN,wasOpen:false,uiAt:0,suspended:false};uiHide();}
 const x=X;x.w=u.w;x.idx=u.idx;x.sIdx=u.sIdx;x.wIdx=u.wIdx;x.wonKey=u.wonKey;x.wonS=u.wonS;x.wonW=u.wonW;x.regionAt=u.region?0:NaN;for(const n of x.nests){const q=u.nests.find(k=>k.side===n.side);n.downUntil=q?q.downUntil:0;}
 const r=G(()=>room,null),mine=!!(r&&r===stage&&r.survivalR600&&Array.isArray(r.props)),duelRoom=mine&&r.survivalR600.duelR1430===true;
 if(u.duel&&duelRoom){const ent=atSide(u.duel.side,u.duel.idx);x.duel={idx:u.duel.idx,side:u.duel.side,finale:!!(ent&&ent.finale),id:ent?ent.id:'',name:ent?ent.name:'',key:-1,boss:null,state:u.duel.state,leave:false};x.sim={core:u.duel.core,mobs:u.duel.mobs,w:{n:u.duel.n},over:false};x.simP={coreMax:1};}else x.duel=null;
 if(mine&&!duelRoom){if(!r.props.some(q=>q&&q.r1430)){placeBase(x,r);stats.guestPlaced=(stats.guestPlaced||0)+1;}else if(!x.portal||x.portal.side!==(chainAt(x.idx,x.sIdx,x.wIdx)?.side||'E')){setPortal(x,r.survivalR600.arena);gates(x,r);const ns=nestSpots(r.survivalR600.arena);x.nests.forEach((n,i)=>{n.x=ns[i].x;n.y=ns[i].y;});}
  {const sig=sidesNow(x).map(k=>k.avail?1:0).join('');if(sig!==x.gateSig){x.gateSig=sig;gates(x,r);}}/* R1508b: 손님도 남·서 문이 쓸 수 있게 되면 놓는다 */}
 x.room=mine?r:null;stats.guestSyncs=(stats.guestSyncs||0)+1;if(mine)ui(now());else uiHide();return true;}
// 방장: 손님이 보낸 명령('돌아가기').
function mpCommand(playerId,cmd){const x=X;if(!x||x.guest||cmd!=='back')return false;const D=x.duel;if(!D||D.state!=='in'||!G(()=>B().multi(),false))return false;D.leave=true;stats.guestBacks=(stats.guestBacks||0)+1;return true;}

// ── 그리기(둥지·포탈은 그 방 소품 차례에 그린다 — 엔진 그리기 순서 안, 새 캔버스 없음) ──
/* R3080: 완전 3D 입구는 같은 소용돌이를 푸른빛으로(기록기가 받는 색 바꾸기만) */
const LOOK_3D=Object.freeze({filter:'hue-rotate(165deg) saturate(1.15) brightness(1.1)',ink:'#bfe0f2'}),twin=()=>!!wings.N2&&G(()=>wings.N2.ready()===true,false);
const img=p=>{const im=G(()=>readyImage(p),null)?.image;return im&&(im.naturalWidth||im.width)>0?im:null;};
function drawWing(p){const x=X;if(!x||x.room!==G(()=>room,null))return;const t=now(),q=project(p.x,p.y),ah=Math.max(64,typeof actorHeight==='function'?actorHeight():70);
 let look=null,im=null,s=0,a=1,f=Math.floor(Math.max(0,t)*SHEET.fps)%SHEET.n,label='';
 if(p.r1430==='nest'){const n=x.nests.find(k=>k.side===p.r1430Side);if(!n||!nestUp(n,x.w.done))return;im=img(NEST_IMG);s=ah*1.9;a=.9;}
 else if(p.r1430==='portal'||p.r1430==='gate'){const sd=p.r1430Side||'E',L=PORTAL_LOOK[sd]||PORTAL_LOOK.E,k=sidesNow(x).find(q=>q.side===sd);im=img(PORTAL_IMG);look=L;/* R1508b: 쪽마다 따로 열린다 */
  if(k&&k.open){s=ah*(sd==='E'?2.6:3.2);/* 심사 1차(R1508): 남·서 문은 1.25배 */label=L.title+(k.name?' · '+k.name:'');}else{s=ah*1.5;a=k&&k.avail?.32:.16;f=0;}/* R1508: 차례가 아닌 문은 더 옅게 닫혀 있다 */}
 else{const h=wings[p.r1430Side];if(!h||x.guest||G(()=>B().multi(),false)||!G(()=>h.ready()===true,false))return;im=img(PORTAL_IMG);s=ah*2.4;label=h.title;if(p.r1430Side==='N2')look=LOOK_3D;else if(twin())label+=' · 쿼터뷰';}
 if(!im||!(s>0)||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;
 ctx.save();try{ctx.globalAlpha=a;if(look&&look.filter!=='none'&&'filter' in ctx)ctx.filter=look.filter;if(look&&label){/* 심사 2차(R1508): 열린 문 아래 같은 색 바닥 빛 — 같은 소용돌이 칸을 납작하게 더하기 합성(새 그림·blur 없음, 배경 ≤.35) */const gw=s*1.5,gh=s*.42,gy=q.y-gh*.5;if(Number.isFinite(gw)&&Number.isFinite(gy)){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3;ctx.drawImage(im,f*SHEET.w,0,SHEET.w,SHEET.h,q.x-gw/2,gy,gw,gh);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=a;}}ctx.drawImage(im,f*SHEET.w,0,SHEET.w,SHEET.h,q.x-s/2,q.y-s*SHEET.py/SHEET.h,s,s);stats.draws++;
  if(label&&typeof ctx.fillText==='function')labelScope(p,()=>{if('filter' in ctx)ctx.filter='none';ctx.globalAlpha=1;ctx.font='700 13px "Nanum Myeongjo","SWFace","Noto Serif KR",Batang,serif';ctx.textAlign='center';ctx.textBaseline='bottom';const ty=q.y-s*.86,tw0=typeof ctx.measureText==='function'?ctx.measureText(label).width:0,lx=q.x;if(typeof ctx.fillRect==='function'&&Number.isFinite(tw0)){ctx.fillStyle='rgba(8,6,10,.78)';ctx.fillRect(lx-tw0/2-7,ty-16,tw0+14,20);}/* 심사 2차: 몹 그림 위에서도 읽히게 어두운 띠 */ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillText(label,lx+1,ty+1);ctx.fillStyle=look?look.ink:'#f0dca0';ctx.fillText(label,lx,ty);});
 }catch(e){fail(e);}finally{ctx.restore();}}
/* R1508d: 이름표(띠·글)는 조형물 주인 밖 — 조형물 주인 안의 채운 사각형은 엔진이 바닥 쪽으로 옮겨 그려 문 발치에 검은 띠가 생겼다. 따로 주인을 두어 맨 위 층(넓은 창과 같은 자리)에 */
function labelScope(p,fn){const c=G(()=>ctx,null);if(c&&typeof c.scope==='function')return c.scope({id:'r1430-label:'+p.r1430+':'+(p.r1430Side||''),kind:'r1430label',x:p.x,y:p.y,groundAligned:false,alive:false},fn);return fn();}

// ── 안내(HUD 글·본진 상태 막대·포탈 방향) ──
const titleNow=()=>{const S=X&&X.S;if(!S)return '';const sid=S.ids[S.i];return String(G(()=>window.__STORYWORLD_SURVIVAL_SAMONG_R1006__.stage(sid).title,null)||G(()=>regionById[sid].title,'')||'');};
function hudText(){const x=X;if(!x)return '';if(x.duel){const sd=x.duel.side||'E';return '일기토 · '+x.duel.name+' · '+PORTAL_LOOK[sd].side.slice(0,1)+' 구역 '+(x.duel.idx+1)+' / '+(LISTS[sd]||EAST).length;}
 const w=x.w,up=x.nests.filter(n=>nestUp(n,w.done)).length,ph=Number.isFinite(x.regionAt)?'정화 완료':w.phase==='spawn'?'몰려오는 적':w.phase==='fight'?'남은 적 정리':'숨 고르기 '+Math.max(0,Math.ceil(w.rest))+'초';
 return '본진 방어 · '+titleNow()+' · 물결 '+w.n+(SG()?' '+SG().label(w.n):'')+' · '+ph+' · 둥지 '+up+'/4'+((()=>{const op=sidesNow(x).filter(k=>k.open);return op.length?' · '+(op.length>1?op.map(k=>(PORTAL_LOOK[k.side]||PORTAL_LOOK.E).side.slice(0,1)).join('·')+' 문 열림(~'+op[0].closesAt+')':(PORTAL_LOOK[op[0].side]||PORTAL_LOOK.E).side+' 문 열림(물결 '+op[0].closesAt+'까지)'):'';})());}/* R1508b: 열린 쪽을 모두 */
function resultHtml(){const x=X;if(!x)return '';return '<p class="small">본진 방어전 · 물결 '+x.w.n+'까지 · 동 구역 보스 '+x.idx+' / '+EAST.length+' 처치'+(x.sIdx||x.wIdx?' · 남 '+x.sIdx+' / '+SOUTH.length+' · 서 '+x.wIdx+' / '+WEST.length:'')+'</p>';}
const CSS=/* 심사 1차: 화면 가운데(보스 몸 위)를 가리던 막대 → 보스 체력 띠 바로 아래 왼쪽에 작게. 자리는 ui() 가 header·#bossbar 아래로 맞춘다 */'#r1430Base{position:fixed;left:calc(8px + env(safe-area-inset-left,0px));top:calc(72px + env(safe-area-inset-top,0px));z-index:8981;display:none;flex-direction:column;align-items:stretch;gap:2px;padding:3px 7px 4px;max-width:min(240px,calc(30vw - 10px));overflow:hidden;border-radius:8px;background:rgba(10,7,9,.62);box-shadow:0 0 0 1px rgba(143,212,200,.3) inset;font:11px "Malgun Gothic",sans-serif;color:#e8e1d2;text-shadow:0 1px 2px #000;pointer-events:none}'+
 '#r1430Base.on{display:flex}#r1430Base .t{font-size:10.5px;line-height:1.2;white-space:normal;word-break:keep-all}#r1430Base .r{display:flex;align-items:center;gap:6px}#r1430Base .k{font-size:10px;color:#c9b88c;flex:0 0 auto}#r1430Base .bar{flex:1 1 40px;min-width:30px;height:6px;border-radius:4px;background:rgba(0,0,0,.6);overflow:hidden}#r1430Base .bar i{display:block;height:100%;background:linear-gradient(90deg,#3fa59a,#a8f0e4)}#r1430Base.warn .bar i{background:linear-gradient(90deg,#c2452f,#ff9a7a)}#r1430Base.warn{box-shadow:0 0 0 1px rgba(255,122,90,.7) inset}'+
 '#r1430Base button{pointer-events:auto;flex:0 0 auto;min-height:26px;padding:1px 10px;white-space:nowrap;border-radius:6px;border:1px solid rgba(201,184,140,.55);background:#1d2a2f;color:#f1e7cf;font:12px "Malgun Gothic",sans-serif;cursor:pointer}#r1430Base.warn button{border-color:#ff9a7a;color:#fff}'+
 /* 심사 1차: 안내 줄 아래 가운데에 쌓이던 방향 안내 → 문 쪽 화면 가장자리의 작은 화살표 */'#r1430Dir{position:fixed;left:auto;right:8px;top:50%;z-index:8981;display:none;gap:5px;align-items:center;padding:3px 8px;white-space:nowrap;max-width:min(150px,40vw);overflow:hidden;border-radius:8px;background:rgba(10,7,9,.55);box-shadow:0 0 0 1px rgba(230,194,122,.4) inset;font:11px "Malgun Gothic",sans-serif;color:#f0dca0;text-shadow:0 1px 2px #000;pointer-events:none}#r1430Dir.on{display:flex}#r1430Dir b{display:inline-block;font-size:14px}'+
 'body.r600Modal #r1430Base,body.r600Modal #r1430Dir{display:none!important}body.r1430Duel #r600Hud{display:none!important}'+
 '.r1430Opt{display:flex;gap:10px;align-items:flex-start;margin-top:12px;padding:10px 12px;border-radius:8px;border:1px solid rgba(230,194,122,.4);background:linear-gradient(180deg,rgba(32,26,30,.92),rgba(16,13,16,.95));color:#efe6d6;text-align:left;cursor:pointer}.r1430Opt input{width:20px;height:20px;margin-top:2px;flex:0 0 auto}.r1430Opt b{display:block;font-size:14px;color:#f0dca0}.r1430Opt span{display:block;font-size:12px;line-height:1.45;opacity:.88}';
let baseEl=null,dirEl=null;
function css(){try{if(!document.getElementById('r1430Style')){const st=document.createElement('style');st.id='r1430Style';st.textContent=CSS;document.head.appendChild(st);}}catch(e){fail(e);}}
const duelMark=v=>{try{document.body?.classList?.toggle('r1430Duel',!!v);}catch(_){}};
function uiHide(){try{baseEl?.classList?.remove('on');dirEl?.classList?.remove('on');duelMark(false);}catch(_){}}
// 화면(CSS 픽셀) 자리: 게임 캔버스 좌표 → 창 좌표. 못 구하면 null.
function screenOf(wx,wy){try{const cv=ctx&&ctx.canvas||document.getElementById('game'),r=cv.getBoundingClientRect(),q=project(wx,wy);if(!(r.width>0&&r.height>0&&cv.width>0&&cv.height>0)||!Number.isFinite(q.x)||!Number.isFinite(q.y))return null;return {x:r.left+q.x*r.width/cv.width,y:r.top+q.y*r.height/cv.height,r};}catch(_){return null;}}
const rectOf=el=>{try{if(!el)return null;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return null;const r=el.getBoundingClientRect();return r.width>0&&r.height>0?r:null;}catch(_){return null;}};
function ui(t){const x=X;if(!x||t<x.uiAt&&t>x.uiAt-1)return;x.uiAt=t+.25;try{css();
 if(x.duel){if(!baseEl||!baseEl.isConnected){baseEl=document.createElement('div');baseEl.id='r1430Base';baseEl.innerHTML='<span class="t"></span><span class="r"><span class="bar"><i></i></span><span class="k"></span><button type="button" id="r1430Return">돌아가기</button></span>';document.body.appendChild(baseEl);
   baseEl.querySelector('button').onclick=()=>{try{const D=X&&X.duel;if(!D||D.state!=='in')return;if(X.guest){if(G(()=>MPX().sendWing('back'),false)===true)say('방장에게 돌아가기를 알렸습니다',2);else say('돌아가기를 보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.',2.6);}else D.leave=true;}catch(e){fail(e);}};}
  const mx=Math.max(1,x.simP?.coreMax||1),r=clamp(x.sim.core/mx,0,1),won=x.duel.state==='won';baseEl.querySelector('.t').textContent=won?'보스 처치 · 본진으로 돌아갑니다':'본진 · 코어 '+Math.round(r*100)+'% · 남은 적 '+Math.round(x.sim.mobs)+' · 물결 '+x.sim.w.n;
  baseEl.querySelector('.bar i').style.width=(r*100).toFixed(1)+'%';baseEl.querySelector('.k').textContent=(PORTAL_LOOK[x.duel.side||'E']||PORTAL_LOOK.E).side.slice(0,1)+' '+(x.duel.idx+1)+'/'+(LISTS[x.duel.side||'E']||EAST).length;duelMark(true);
  {const hb=rectOf(document.querySelector('header')),bb=rectOf(document.getElementById('bossbar')),top=Math.max(hb?hb.bottom:0,bb?bb.bottom:0)+4;if(Number.isFinite(top))baseEl.style.top=Math.round(clamp(top,4,Math.max(4,innerHeight*.3)))+'px';}
  baseEl.classList.toggle('warn',r<C.RETURN_WARN);baseEl.querySelector('button').style.display=won?'none':'';baseEl.classList.add('on');dirEl?.classList?.remove('on');return;}
 baseEl?.classList?.remove('on');duelMark(false);const p=G(()=>player,null),A0=arena(),spotOf=k=>x.portal&&k.side===x.portal.side?x.portal:A0?portalSpot(A0,k.side):null;let pi={open:false},tgt=null,bd=1e9;
 if(p&&x.portal){const onScr=q=>{const v=screenOf(q.x,q.y);return !!v&&v.x>v.r.left+24&&v.x<v.r.right-24&&v.y>v.r.top+70&&v.y<v.r.bottom-v.r.height*.3;};
  for(const k of sidesNow(x)){if(!k.open)continue;const q=spotOf(k);if(!q||onScr(q))continue;const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<bd){bd=d;pi=k;tgt=q;}}}/* R1508b 심사: 화면 밖에 있는 열린 문 중 가장 가까운 문을 가리킨다(보이는 문은 이름표가 대신) */
 if(pi.open&&tgt&&p){if(!dirEl||!dirEl.isConnected){dirEl=document.createElement('div');dirEl.id='r1430Dir';dirEl.innerHTML='<b>➤</b><span></span>';document.body.appendChild(dirEl);}
  const a=screenOf(p.x,p.y),q=screenOf(tgt.x,tgt.y),d=Math.hypot(p.x-tgt.x,p.y-tgt.y),vw=innerWidth,vh=innerHeight;
  /* 문이 화면에 보이면 문 이름표가 대신한다. 안 보일 때만 문 쪽 옆 가장자리에 작게(가운데·안내 줄을 가리지 않는다) */
  if(!a||!q||q.x>q.r.left+24&&q.x<q.r.right-24&&q.y>q.r.top+70&&q.y<q.r.bottom-q.r.height*.3){dirEl.classList.remove('on');}
  else{const ang=Math.atan2(q.y-a.y,q.x-a.x),right=q.x>=a.x,y=clamp(q.y,Math.min(vh*.5,q.r.top+126),Math.max(vh*.5,vh*.6))-11;
   dirEl.style.top=Math.round(y)+'px';dirEl.style.left=right?'auto':'8px';dirEl.style.right=right?'8px':'auto';
   dirEl.querySelector('b').style.transform='rotate('+(Number.isFinite(ang)?ang:0).toFixed(2)+'rad)';dirEl.querySelector('span').textContent=(PORTAL_LOOK[pi.side]||PORTAL_LOOK.E).title+' '+Math.round(d)+'칸';dirEl.classList.add('on');}}
 else dirEl?.classList?.remove('on');}catch(e){fail(e);}}
// 난이도 창의 켜기 칸(R600 difficultyPicker 가 부른다).
function optionHtml(){return '';}/* 사용자 12-07 07:57Z: 본진 방어전은 켜는 칸이 아니라 기본 방식 */
function optionBind(){try{const el=document.getElementById('r1430Wings');if(el)el.onchange=()=>{setEnabled(!!el.checked);};}catch(e){fail(e);}}

// ── 엔진 연결: 소품 그리기만 감싼다 ──
try{if(typeof drawProp==='function'){const base=drawProp;/* R266 '배우 먼저'가 소품을 미리 그리는 단계에서 그린다(문·둥지는 몹·영웅 아래). 이 감싸기는 R266 안쪽이라 원래 차례에는 불리지 않는다 — 예전에는 미리 그리기를 건너뛰어 한 번도 안 그려졌다(심사 1차 지적 3).
   감싸는 순서가 바뀌어 두 차례 다 불려도 한 프레임에 한 번만 그리게 미리 그린 시각을 적어 둔다 */
 drawProp=function(p,...a){if(p&&p.r1430){const pre=G(()=>B().prePass(),false),t=now();if(pre)p.r1430PreAt=t;else if(p.r1430PreAt===t){p.r1430PreAt=NaN;return;}try{const c=G(()=>ctx,null);/* R1508d: 엔진 CommandScene 은 주인 없는('scene') 명령이 그 프레임 첫 몸 그림보다 앞서면 배경 층(바닥 밑)에 넣는다 → 좁은 창에서 화면 안에 앞선 나무·몹이 없으면 문·둥지가 바닥에 덮여 안 보였다. 조형물 주인으로 묶어 늘 넓은 창과 같은 맨 위 층에 둔다 */if(c&&typeof c.scope==='function')c.scope({id:'r1430:'+p.r1430+':'+(p.r1430Side||p.id||''),kind:'prop',x:p.x,y:p.y,groundAligned:false,alive:false},()=>drawWing(p));else drawWing(p);stats.scoped=(stats.scoped||0)+(c&&typeof c.scope==='function'?1:0);}catch(e){fail(e);}return;}
  return base.apply(this,[p,...a]);};}}catch(e){fail(e);}
// 판이 끝나거나 생존 밖으로 나가면 안내를 감춘다.
try{const iv=setInterval(()=>{try{finaleDone();}catch(e){fail(e);}try{if(veilEl&&!(X&&X.duel&&X.duel.rev&&X.duel.state==='in'))veil(false);}catch(_){}try{if((baseEl||dirEl)&&!(G(()=>B().show(),false)&&G(()=>SV().here(),false)&&X&&!X.S.over))uiHide();}catch(_){}},500);iv?.unref?.();}catch(_){}

const state=()=>{const x=X,b=B();if(x&&x.guest)return {on:enabled(),run:false,guest:true,w:{...x.w},idx:x.idx,wonKey:x.wonKey,region:Number.isFinite(x.regionAt),nests:x.nests.map(n=>({side:n.side,x:n.x,y:n.y,up:nestUp(n,x.w.done),downUntil:n.downUntil})),portal:{...portalNow(),x:x.portal?.x,y:x.portal?.y},sIdx:x.sIdx,wIdx:x.wIdx,duel:x.duel?{idx:x.duel.idx,side:x.duel.side||'E',id:x.duel.id,name:x.duel.name,state:x.duel.state}:null,sim:x.sim?{core:x.sim.core,mobs:x.sim.mobs,w:{...x.sim.w}}:null,hud:hudText()};
 if(!x||!b||!b.on())return {on:enabled(),run:false};const t=now();return {on:enabled(),run:true,busy:x.busy,w:{...x.w},regionAt:x.regionAt,idx:x.idx,wonKey:x.wonKey,keep:{...x.keep},
 nests:x.nests.map(n=>({side:n.side,x:n.x,y:n.y,up:nestUp(n,x.w.done),downUntil:n.downUntil,alive:!!(n.e&&b.living(n.e)),hp:n.e?n.e.hp:0,maxHp:n.e?n.e.maxHp:0})),
 hunts:x.hunts.map(h=>({x:h.x,y:h.y,alive:h.mobs.filter(e=>b.living(e)).length,cleared:!!h.cleared,respawnIn:h.cleared?Math.max(0,h.respawnAt-t):0})),
 portal:{...portalNow(),x:x.portal?.x,y:x.portal?.y},sIdx:x.sIdx,wIdx:x.wIdx,
 veil:veilOn(),sides:sidesNow(x).map(k=>({side:k.side,open:k.open,avail:k.avail,i:k.i,need:k.need,name:k.name,key:k.key})),wonS:x.wonS,wonW:x.wonW,
 duel:x.duel?{idx:x.duel.idx,side:x.duel.side||'E',finale:!!x.duel.finale,rev:!!x.duel.rev,id:x.duel.id,name:x.duel.name,state:x.duel.state,bossHp:x.duel.boss?x.duel.boss.hp:null,bossMax:x.duel.boss?x.duel.boss.maxHp:null}:null,sim:x.sim?{core:x.sim.core,mobs:x.sim.mobs,w:{...x.sim.w},over:!!x.sim.over}:null,hud:hudText()};};
window.__STORYWORLD_SURVIVAL_WINGS_R1430__=Object.freeze({revision:REV,enabled,setEnabled,registerWing,entered,step,duelLost,mpPublic,guestSync,mpCommand,hudText,resultHtml,optionHtml,optionBind,paths:()=>[NEST_IMG,PORTAL_IMG],state,duelSide:()=>X&&X.duel?X.duel.side||'E':null,
 /* 검사·스크린샷용 */qa:Object.freeze({done:n=>{const x=ensureRun();if(!x)return false;const d=Math.max(0,Math.floor(+n)||0);x.w={n:Math.max(1,d),phase:'rest',left:0,rest:C.REST,done:d,fight:0};return true;},rest:v=>{if(!X)return false;X.w.rest=Math.max(0,+v||0);return true;},idx:i=>{const x=ensureRun();if(!x||!eastAt(Math.floor(+i)))return false;x.idx=Math.floor(+i);return true;},chain:(e,s2,w)=>{const x=ensureRun();if(!x)return false;x.idx=cnt(e,EAST.length);x.sIdx=cnt(s2,SOUTH.length);x.wIdx=cnt(w,WEST.length);const A=arena();if(A&&x.portal){setPortal(x,A);gates(x,room);}return true;},leave:()=>{const D=X&&X.duel;if(!D||D.state!=='in')return false;D.leave=true;return true;},simCore:v=>{if(!X||!X.sim)return false;X.sim.core=Math.max(0,+v||0);return true;},huntRespawn:()=>{if(!X)return false;for(const h of X.hunts)if(h.cleared)h.respawnAt=0;return true;}}),
 pure:Object.freeze({midFallback,C,waveCap,nestWander,EAST,SOUTH,WEST,PORTAL_LOOK,chainAt,portalFor,sidesOpen,sideAt,mirrorKnots,REV_VEIL,REV_ON,backSpots,SIDES,mpPack,mpUnpack,arenaOf,ringR,sidePos,nestSpots,huntSpots,portalSpot,waveSize,waveKind,waveNew,waveStep,portalInfo,eastAt,nestsNew,nestUp,nestBreak,activeSides,nestHp,blockRatio,baseSim,returnMobs,duelBox}),
 inspect:()=>({revision:REV,on:enabled(),stats:{...stats},lastError,wings:Object.keys(wings)})});
})();
