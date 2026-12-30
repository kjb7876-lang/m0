// R620 보스·중간보스 몸 움직임 보간 — 사용자 2026-11-10 "프레임 수가 적어 뚝뚝 끊기는 영웅·보스·중간보스 동작(대기·공격·피격·죽음)".
//  실측(qa/r620/boss-census): 보스·중간보스 대부분이 R104 열쇠 자세 4장(준비·타격·이어짐·회수)뿐이라 대기·걷기는 한 장, 공격은 3장이 툭툭 바뀌었다.
//  그림(Dots 시트)이 오기 전까지, 그리고 온 뒤에도 칸 사이를 잇기 위해 그리기만 손질한다. 판정·피해·시간·세이브는 그대로.
//   · 대기: 발을 붙인 채 숨쉬기(세로 ±1.6%, 가로 반대 ±0.8%)와 아주 느린 상체 흔들림.
//   · 걷기: 발 디딤에 맞춘 위아래 출렁임, 가는 쪽으로 몸 기울기, 디딜 때 살짝 눌림. 걷는 동안 공격 자세 그림이 끼어들면 회수(대기) 그림으로 둔다.
//   · 공격: 열쇠 자세가 바뀔 때 앞 자세를 0.11초 겹쳐 사라지게(교차 보간). 준비 동안 웅크림 → 타격 순간 영웅 쪽으로 내딛기 → 천천히 제자리.
//   · 피격: 맞은 반대쪽으로 밀렸다가(키의 5%) 돌아오기, 살짝 젖힘.
//   · 상태가 바뀔 때 값이 튀지 않게 모두 부드럽게 따라간다(초당 23).
//  몸 그림 명령(드로우 기록 ctx.commands 의 가장 큰 적 몸 이미지)의 네 점만 발밑을 기준으로 옮긴다. 체력바·이름표·이펙트는 건드리지 않는다.
//  R1478(사용자 2026-12-11 "보스들 모션도 코드등으로 개선해서 더 자연스럽게"): 실제 엔진 프레임 기록(docs/enemy-steady-walk-r1478.md)에서 찾은 것을 고친다. 그리기만.
//   · 원거리 준비(rangedWindup)·R61 동작 중 영웅에게 맞아 밀리면 '걷는 중'으로 잘못 보고 준비 자세(p1)를 대기 자세(p4)로 바꿨다가 되돌려 7~19프레임마다 깜빡였다
//     → 준비·시전 중에는 걷기 자세 고정을 하지 않는다. 걷기는 '적이 스스로 걸은 걸음'(R425 ownStep)이 있을 때만(밀려난 것은 걷기가 아님 → 출렁임·기울기도 없음).
//   · 원거리 준비·R61 동작에는 몸짓이 없었다(근접만 있었음) → 준비 동안 몸을 모으고(들숨·살짝 젖힘), 쏘는 순간 영웅 쪽으로 내밀었다가 0.4초에 가라앉는다.
//   · 원거리를 쏜 뒤 타격 자세(p2)가 5프레임(0.08초)만 보이고 걷기 그림으로 툭 바뀌었다 → 쏜 뒤 0.2초까지 타격 자세를 잡아 준다(그 뒤 0.11초 겹쳐 사라짐).
//   · 걷기 출렁임 빠르기·크기를 실제 걷는 빠르기에 맞춘다(느린 보스가 제자리에서 종종거리던 것).
//   R1478 부분만 끄기 '{"nat":false}'.
//  끄기: localStorage['storyworld.r620.bossmotion']='{"on":false}'. 점검: window.__STORYWORLD_BOSS_MOTION_R620__.inspect()
(()=>{'use strict';
if(window.__STORYWORLD_BOSS_MOTION_R620__)return;
const REV='R620-boss-motion-4',KEY='storyworld.r620.bossmotion';
let prefs={on:true,xfade:true,walkHold:true,nat:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')for(const k of Object.keys(prefs))if(typeof s[k]==='boolean')prefs[k]=s[k];}catch(_){}
const stats={draws:0,shaped:0,xfades:0,walkHeld:0,hits:0,errors:0,casts:0,releases:0,strikeHeld:0,pushed:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const T=()=>typeof time==='number'&&Number.isFinite(time)?time:performance.now()/1000;
const FX=/r251\/atlas|pixelfx|\/fx|effect|vfx|ring|circle|sigil|shadow|aura|hexagram|blood|flame|r572|r571|r92\/boss|death|dissol|burn/i;
const srcOf=c=>String(c?.sourcePath||c?.image?.currentSrc||c?.image?.src||'');
const major=e=>!!(e&&(e.boss||e.midboss||e.persona||e.wardChampionR81===true));
function excluded(e){try{if(/mammon/i.test(String(room?.id||''))||e.mammon||e.mammonR||/mammon/i.test(String(e.nativeId||'')))return true;}catch(_){}return !!(e.samongDollR193||e.r193Doll||e.r193Tower||e.r170Tower||e.r75Tower||e.r251Circle||e.prop||e.object||e.stationary);}
// R1349: 제자리 몹 중 Dots 시트 칸만 바꿀 것(맘몬·사몽 인형·탑·조형물 등 나머지 제외는 그대로)
function stillOk(e){try{if(/mammon/i.test(String(room?.id||''))||e.mammon||e.mammonR||/mammon/i.test(String(e.nativeId||'')))return false;}catch(_){}return !(e.samongDollR193||e.r193Doll||e.r193Tower||e.r170Tower||e.r251Circle||e.prop||e.object);}
// R104 열쇠 자세 파일 → 자세 번호(p1 준비 · p2 타격 · p3 이어짐 · p4 회수)
const poseNo=s=>{const m=/-p([1-4])\.(?:webp|png)/i.exec(s);return m?+m[1]:0;};
// Dots CX-0068SM 시트: 보스가 지금 그리는 대기 원본 경로 → 같은 칸 크기·발 줄로 맞춘 가로 한 줄 시트(qa/r620/sheets.md 에 원본·해시·검수값).
const SHEETS={'assets/generated-v31224/actors-normalized/1a8ca2c5759b_ep1b03_envy_sister_phase0.webp':{w:672,h:384,idle:{path:'assets/r620/bosses/b03-idle6.webp',n:6,fps:8},hit:{path:'assets/r620/bosses/b03-hit4.webp',n:4,fps:16}},
 // R1147 Dots CX-0142BI 1차(b07·a11·dist06)·CX-0147BI 2차(u202): 대기 6칸만(피격 4칸은 Dots HOLD). 열쇠 = 대기 때 실제로 그려진 R104 p4(qa/r1147/idle-census.mjs), 자리·색 맞춤 qa/r1147/fitsheet.py.
 'assets/r104/bosses/dist00-boss-p4.webp':{w:421,h:463,idle:{path:'assets/r1147/bosses/dist00-idle6.webp',n:6,fps:8},hit:{path:'assets/r1147/bosses/dist00-hit4.webp',n:4,fps:16}},'assets/r104/bosses/b07-boss-p4.webp':{w:411,h:473,idle:{path:'assets/r1147/bosses/b07-idle6.webp',n:6,fps:8},hit:{path:'assets/r1147/bosses/b07-hit4.webp',n:4,fps:16}},
 'assets/r104/bosses/a11-boss-p4.webp':{w:466,h:432,idle:{path:'assets/r1147/bosses/a11-idle6.webp',n:6,fps:8},hit:{path:'assets/r1147/bosses/a11-hit4.webp',n:4,fps:16}},
 'assets/r104/bosses/dist06-boss-p4.webp':{w:508,h:501,idle:{path:'assets/r1147/bosses/dist06-idle6.webp',n:6,fps:8},hit:{path:'assets/r1147/bosses/dist06-hit4.webp',n:4,fps:16}},/* R1159: Dots r2 HOLD 피격을 Claude 가 크기·색 손질(scripts/r1159-balrog-hit.py) */
 'assets/r104/bosses/b09-boss-p4.webp':{w:464,h:461,idle:{path:'assets/r1161/bosses/b09-idle6.webp',n:6,fps:8},hit:{path:'assets/r1161/bosses/b09-hit4.webp',n:4,fps:16}},/* R1161: b09 Dots r2 HOLD — 기계 다리는 원래 p4, 사람·핵만 Dots(scripts/r1161-b09-boss.py) */
 'assets/r104/bosses/u202-mid-p4.webp':{w:509,h:525,idle:{path:'assets/r1147/bosses/u202-idle6.webp',n:6,fps:8}},
 // R1160: b08 Dots CX-0142BI r2 대기·피격 HOLD 를 Claude 가 손질(qa/r1147/fitsheet.py 로 p4 발 자리·색, 피격 4칸째 = 대기 1칸으로 원래 그림체 튐 없앰).
 'assets/r104/bosses/b08-boss-p4.webp':{w:232,h:423,idle:{path:'assets/r1160/bosses/b08-idle6.webp',n:6,fps:8},hit:{path:'assets/r1160/bosses/b08-hit4.webp',n:4,fps:16}},
 // R1163 Dots CX-0152 r1(게임이 실제로 그리는 칸 시트 기준): b02 나태(R380)·u204 기억 검열기(R380)·u205 역전 관리자(R374). 칸 시트라 대기 때 엔진이 그리는 칸(cells: 0·1번)일 때만 바꾼다(scripts/r1163-cx0152-boss.py).
 'assets/r380/mobs/sloth-burden-man-v1.webp':{w:256,h:256,cells:[0,1],idle:{path:'assets/r1163/bosses/b02-idle6.webp',n:6,fps:8},hit:{path:'assets/r1163/bosses/b02-hit4.webp',n:4,fps:16}},
 'assets/r380/mobs/u204-mech-04-v1.webp':{w:256,h:256,cells:[0,1],idle:{path:'assets/r1163/bosses/u204-idle6.webp',n:6,fps:8},hit:{path:'assets/r1163/bosses/u204-hit4.webp',n:4,fps:16}},
 'assets/r374/mobs/u205-mid-new.webp':{w:256,h:320,cells:[0,1],idle:{path:'assets/r1163/bosses/u205-idle6.webp',n:6,fps:8},hit:{path:'assets/r1163/bosses/u205-hit4.webp',n:4,fps:16}},
// R1164 Dots CX-0152-2 r1: b04 탐식 인간 총주방장(현행 phase0 한 장 그림) 대기 6칸·피격 4칸. 다른 폼·공격 그림은 그대로(scripts/r1164-b04-boss.py).
'assets/generated-v31224/actors-normalized/fbc0132dd447_ep1b04_glutton_head_chef_phase0.webp':{w:672,h:384,idle:{path:'assets/r1164/bosses/b04-idle6.webp',n:6,fps:8},hit:{path:'assets/r1164/bosses/b04-hit4.webp',n:4,fps:16}},
// R1349 Dots SW-2D-R1349(11-27 수령, qa/r1349/dots-spec.json·r1349-dots-check.py): 소환진 검은기둥(dist06 중간보스, R104 p4 한 장이 미끄러지던 것)·최초명령 코어 오염체(kair01 중간보스, 한 장)
//  대기 6·걷기 8·피격 4. walk = 걷는 동안(s.move>.5) 칸. cols = 큰 칸 시트를 격자로 둔 열 수(모바일 텍스처 4096 안). 코어는 원본이 왼쪽을 봐서 시트를 한 번 뒤집어 두었다.
'assets/r104/bosses/mb-dist06-p4.webp':{w:398,h:432,idle:{path:'assets/r1349/dots/pillar-idle6.webp',n:6,fps:8},hit:{path:'assets/r1349/dots/pillar-hit4.webp',n:4,fps:16},walk:{path:'assets/r1349/dots/pillar-walk8.webp',n:8,fps:10}},
'assets/rc140/story-cycle-motions/mb-kair01-v31231.png':{w:726,h:724,cells:[0],idle:{path:'assets/r1349/dots/core-idle6.webp',n:6,fps:8,cols:3},hit:{path:'assets/r1349/dots/core-hit4.webp',n:4,fps:16},walk:{path:'assets/r1349/dots/core-walk8.webp',n:8,fps:9,cols:4}}};
const asked=new Set();function sheetImg(p){try{const r=typeof readyImage==='function'?readyImage(p):null;if(r?.image)return r.image;if(!asked.has(p)&&typeof addImage==='function'){asked.add(p);addImage(p,'R620 Dots boss sheet');}}catch(_){}return null;}
const ST=new WeakMap();
const stOf=e=>{let s=ST.get(e);if(!s)ST.set(e,s={sx:1,sy:1,sh:0,ox:0,oy:0,at:-1,fx:NaN,fy:NaN,vx:0,move:0,hitAt:-9,hitT:0,prev:null,xAt:-9,lastPath:'',stepPh:Math.random()*6.28,seed:Math.random()*6.28,lastT:-1});return s;};
function bodyCmd(cmds,st0){let best=null,bh=0;for(let i=st0;i<cmds.length;i++){const c=cmds[i];if(c?.kind!=='image'||c.owner?.kind!=='enemy'||!Array.isArray(c.points)||c.points.length<4)continue;if(FX.test(srcOf(c)))continue;const h=Math.abs(c.points[3][1]-c.points[0][1]);if(h>bh){bh=h;best=c;}}return best;}
const dirToHero=e=>{try{const d=(player.x-e.x)-(player.y-e.y);return d>=0?1:-1;}catch(_){return 1;}};
function windupOf(A,e){const w=A?.castWindup150??A?.shape154?.windup??e?.combatProfile?.attackShape?.windup;return Number.isFinite(w)&&w>0?w:.35;}
// R1273(사용자 2026-11-20 "7대죄보스들 이미지 갑자기 접히는느낌으로 홀쭉해지는 버그"): 엔진(R463·R425)이 원본에서 몸만 잘라 그린 칸(예 질투 252,72,168,284)을
//  원본 전체 크기 시트 칸(672×384)으로 바꾸면서 네 점(잘린 칸 비율)을 그대로 둬 가로가 34~81% 로 눌려 그려졌다 → 같은 그림 축척으로 네 점을 시트 칸 전체로 넓힌다
//  (잘린 몸이 원래 자리에 그대로 온다). 칸이 이상하면(0·NaN) 바꾸지 않는다. 전체 칸으로 그린 몸은 지금 그대로. 칸 시트(cells)는 칸이 맞을 때만 바꾸므로 대상 아님.
function fitCrop(c,SR,SD){if(!Array.isArray(SR)||SR.length<4)return true;const [x,y,w,h]=SR.map(Number);if(![x,y,w,h].every(Number.isFinite)||!(w>0&&h>0))return false;
 if(Math.abs(x)<1.5&&Math.abs(y)<1.5&&Math.abs(w-SD.w)<1.5&&Math.abs(h-SD.h)<1.5)return true;
 const P=c.points,ux=(P[1][0]-P[0][0])/w,uy=(P[1][1]-P[0][1])/w,vx=(P[3][0]-P[0][0])/h,vy=(P[3][1]-P[0][1])/h;if(![ux,uy,vx,vy].every(Number.isFinite))return false;
 const ox=P[0][0]-ux*x-vx*y,oy=P[0][1]-uy*x-vy*y,q=(a,b)=>[ox+ux*a+vx*b,oy+uy*a+vy*b];
 c.points=[q(0,0),q(SD.w,0),q(SD.w,SD.h),q(0,SD.h)].map((pt,i)=>Array.isArray(P[i])&&P[i].length>2?[...pt,...P[i].slice(2)]:pt);stats.cropFit=(stats.cropFit||0)+1;return true;}
// R1478: 근접(e.attack) 말고도 원거리 준비·R61 동작 중인가 / 적이 스스로 걸었나(R425 가 tickEnemies 동안의 이동만 따로 적어 둔다 — 밀어내기·밀려남 제외)
const r61Of=(e,t)=>{const a=e?.r61Action;return a&&!a.cancelled&&Number.isFinite(a.start)&&Number.isFinite(a.releaseAt)&&Number.isFinite(a.endAt)&&t<a.endAt+.02&&a.releaseAt>a.start?a:null;};
const casting=(e,t)=>e.rangedWindup>0||!!r61Of(e,t);
function ownSpeed(e,t){try{const o=window.__STORYWORLD_COMBAT_FLOW_R425__?.ownStep?.(e);if(o&&Number.isFinite(o.t)&&t-o.t>=0&&t-o.t<.12)return +o.sp||0;}catch(_){}return null;}/* null = 기록 없음(협동·제외 적) → 예전처럼 이동량으로 본다 */
const aimDir=a=>Number.isFinite(a)?(Math.cos(a)-Math.sin(a)>=0?1:-1):0;
const FADE=.11;
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function target(e,s,c,t,dt){
 const P=c.points;
 // 화면 속 발 움직임으로 걷는지 본다(카메라가 영웅을 따라가도 보스 쪽 상대 움직임으로 충분하다).
 let sp=0;try{if(Number.isFinite(s.wx)&&dt>0){sp=Math.hypot(e.x-s.wx,e.y-s.wy)/dt;const sdx=(e.x-s.wx)-(e.y-s.wy);if(Math.abs(sdx)>1e-4)s.vx=sdx>0?1:-1;}}catch(_){}
 const N=prefs.nat;s.wx=e.x;s.wy=e.y;
 // R1478: 걷기 = 적이 스스로 걸은 걸음이 있을 때만(밀려남·준비·시전 중 제외). 걷는 빠르기를 기억해 출렁임 빠르기에 쓴다.
 const braced=N&&window.__STORYWORLD_ENEMY_FACE_R444__?.settled?.(e);
 let walk=!braced&&sp>.18;if(N){const own=ownSpeed(e,t),cast=casting(e,t);if(walk&&(cast||(own!==null&&!(own>.18)))){walk=false;stats.pushed++;}s.spd=(s.spd||0)+((walk?(own!==null?own:sp):0)-(s.spd||0))*Math.min(1,dt*6);}
 // SW-0031. 실제 좌표는 그대로 둔다. 근접 대기에서 잠깐 뗀 발과 추격 중 경로 갱신 공백을 구별한다.
 if(N){
  if(braced||casting(e,t)||e.attack||e.r1462Cast||e.rest>0||e.hitTimer>0||e.frozen>0||e.stunned>0||sp>9){
   s.lastWalk=s.startWalk=undefined;
   walk=false;
  }else if(walk){
   if(s.startWalk===undefined||!(t>=s.lastWalk&&t-s.lastWalk<.15))s.startWalk=t;
   s.lastWalk=t;
   if(s.move<=.5&&e.cd>0&&t-s.startWalk<.055)walk=false;
  }else if(s.move>.5&&sp<.1&&t>=s.lastWalk&&t-s.lastWalk<.145){
   walk=true;
  }else s.startWalk=undefined;
 }
 s.move+=((walk?1:0)-s.move)*Math.min(1,dt*10);
 const H=Math.abs(P[3][1]-P[0][1])||100;
 // R1478: 원거리 준비 길이·쏜 순간을 적어 둔다(남은 시간만 있어 처음 본 값을 전체로 본다)
 /* R620-boss-motion-4(재심사: "마지막으로 그린 프레임에 준비가 0.08초 이하로 남아 있어야만 쏜 것으로 봐서, 초당 그리기가 적으면 내밀기를 건너뛴다"):
    엔진은 준비 시간이 0이 될 때 쏘고(남은 시간이 줄어든다), 끊기면 바로 0으로 만든다 → 볼 때마다 '끝날 시각'(지금+남은 시간)을 적어 두고,
    준비가 사라진 때가 끝날 시각 0.1초 전 이후(0.35초 안)면 쏜 것, 그보다 이르면 끊긴 것으로 본다. 그리기 빈도와 상관없다. */
 if(N){const rw=+e.rangedWindup||0;if(rw>0){if(!(s.rwLast>0)||rw>s.rwLast+.02){s.rwT=rw;stats.casts++;}s.rwLast=rw;s.rwEnd=t+rw;const d=aimDir(e.rangedAim);s.rwDir=d||dirToHero(e);}
  else{if(s.rwLast>0&&Number.isFinite(s.rwEnd)&&t>=s.rwEnd-.1&&t-s.rwEnd<.35){s.relAt=t;s.relDir=s.rwDir||dirToHero(e);stats.releases++;}s.rwLast=0;s.rwEnd=NaN;}}
 const open=e.r1640Open>t;/* R1640: 기믹을 풀어 빈틈이 열린 동안. 멈춰 두려고 hitTimer 가 늘 차 있으므로 실제로 맞은 번쩍임(flash)만 피격으로 본다 */
 if((open?e.flash>0:e.hitTimer>0)&&t-s.hitAt>.25){s.hitAt=t;s.hitDir=dirToHero(e);stats.hits++;}
 let sx=1,sy=1,sh=0,ox=0,oy=0,gest=false;const hitAge=t-s.hitAt;
 if(open){const d=s.hitDir||dirToHero(e),k=hitAge>=0&&hitAge<.2?1-hitAge/.2:0;sy=.925+.012*Math.sin(t*4.2)-.012*k;sx=1.035;sh=-d*(.05+.02*k);}/* 무릎이 꺾인 채 숨을 몰아쉰다. 발은 제자리 */
 else if(hitAge>=0&&hitAge<.24){const k=Math.pow(1-hitAge/.24,2),d=s.hitDir||1;ox=-d*H*.05*k;sh=-d*.07*k;sy=1-.035*k;sx=1+.02*k;}
 else if(e.attack){const A=e.attack,w=windupOf(A,e),el=Number(A.elapsed)||0,d=Number.isFinite(A.angle)?(Math.cos(A.angle)-Math.sin(A.angle)>=0?1:-1):dirToHero(e);
  // 웅크린 끝 자세에서 내딛는다. 닿는 시각에 대기 자세를 한 번 거치지 않는다.
  const a=el-w,brace=a<0?ease(el/w):1-ease(a/.08),strike=a<0?0:a<.08?ease(a/.08):1-ease((a-.08)/.36);
  sy=1-.045*brace+.025*strike;sx=1+.025*brace-.012*strike;
  sh=d*(.05*strike-.035*brace);ox=d*H*(.06*strike-.012*brace);}
 else if(N&&(e.rangedWindup>0||r61Of(e,t)||(t-(s.relAt??-9)>=0&&t-(s.relAt??-9)<.55))){/* R1478 원거리 준비·R61 동작: 모으기 → 내밀기 → 되돌아 가라앉기 */
  /* R620-boss-motion-3(화면 심사: "개선이 숫자로만 보인다"): 원거리 준비는 그림이 한 장이라 몸짓이 동작을 다 실어야 한다 → 근접(모으기 4.5%·내밀기 6%)보다 조금 크게.
     R620-boss-motion-4(재심사: "시전 그림 줄에서 켬·끔이 거의 같아 보인다"): 모으기 7%·젖힘 0.075, 내밀기 젖힘 0.1·키의 7%, R61 동작 0.55배 → 0.8배.
     모으기는 천천히 시작해 끝에서 멎고(들숨·영웅 반대쪽으로 젖힘), 쏘는 순간 0.05초에 영웅 쪽으로 내밀었다가 한 번 되돌아(약 20%) 0.45초에 가라앉는다. R61 동작은 제 그림이 있어 예전 크기(0.55배)로 둔다. */
  const A=r61Of(e,t);let u=-1,a=-1,d=1,m=1;
  if(e.rangedWindup>0){u=1-Math.min(1,e.rangedWindup/Math.max(.05,s.rwT||e.rangedWindup));d=s.rwDir||dirToHero(e);}
  else if(A){m=.8;d=aimDir(A.angle)||dirToHero(e);if(t<A.releaseAt)u=Math.min(1,Math.max(0,(t-A.start)/(A.releaseAt-A.start)));else a=t-A.releaseAt;}
  else{a=t-s.relAt;d=s.relDir||dirToHero(e);}
  if(u>=0){const k=u*u*(3-2*u)*m;sy=1+.07*k;sx=1-.03*k;sh=-d*.075*k;ox=-d*H*.008*k;}/* 발은 제자리(0.8% 이하), 몸만 젖힌다 */
  else{const k=(a<.05?a/.05:Math.exp(-(a-.05)/.13)*Math.cos((a-.05)*2*Math.PI/.44))*m;sy=1-.05*k;sx=1+.03*k;sh=d*.1*k;ox=d*H*.07*k;}
  gest=true;}
 else if(s.move>.5){const v=N?Math.max(.45,Math.min(1.6,s.spd||1)):1,f=N?1.15+.62*v:1.9,am=N?Math.min(1,.55+.4*v):1;
  s.stepPh+=dt*2*Math.PI*f;const b=Math.abs(Math.sin(s.stepPh));oy=-H*.028*b*am;sy=1+(-.022*(1-b)+.01*b)*am;sx=1+.012*(1-b)*am;sh=((s.vx||1)*.045+.014*Math.sin(s.stepPh))*am;}
 else{const ph=t*2*Math.PI/1.9+s.seed,b=Math.sin(ph);sy=1+.016*b;sx=1-.008*b;sh=.011*Math.sin(ph*.5);}
 return {sx,sy,sh,ox,oy,gest};}
// R2360: 큰 기술을 쓰고 멈춰 선 동안(e.r2360Open 까지) 지친 몸 — 영웅 쪽으로 약 7도 숙이고, 숨은 평소의 1.5배로 크고 느리게. 끝나기 0.2초 전부터 몸을 세워 다시 움직인다고 알린다.
//  평소 몸짓 위에 얹는다(맞은 밀림은 그대로 보인다). 공격·준비·걷기·기믹 빈틈(r1640Open)에는 얹지 않는다.
function tired(e,s,t,dt,G,cast){const left=Number(e.r2360Open)-t,on=left>.2&&left<60&&!e.attack&&!cast&&!G.gest&&!(e.r1640Open>t)&&s.move<=.5;
 s.weary=(s.weary||0)+((on?1:0)-(s.weary||0))*(1-Math.exp(-dt*(on?9:16)));if(!(s.weary>.004)){s.weary=0;return;}
 const w=s.weary,b=Math.sin(t*2*Math.PI/2.6),hit=t-s.hitAt>=0&&t-s.hitAt<.24;G.sh=G.sh*(1-.6*w)+dirToHero(e)*.12*w;if(!hit){G.sy+=(.975+.024*b-G.sy)*w;G.sx+=(1.012-.012*b-G.sx)*w;}}
function apply(c,s){
 const P=c.points,fx=(P[2][0]+P[3][0])/2,fy=(P[2][1]+P[3][1])/2;
 c.points=c.points.map(p=>{if(!Array.isArray(p))return p;const dx=p[0]-fx,dy=p[1]-fy;return [fx+dx*s.sx+s.sh*(-dy)+s.ox,fy+dy*s.sy+s.oy,...p.slice(2)];});}
function process(e,cmds,st0,still){
 const c=bodyCmd(cmds,st0);if(!c)return;const t=T();
 const s=stOf(e),first=s.lastT<0||t<s.lastT,dt=first?0:Math.min(.1,t-s.lastT);
 if(t<s.lastT){
  s.prev=s.xFrom=null;s.hitAt=s.relAt=-9;s.move=s.weary=s.spd=s.rwLast=0;
  s.lastWalk=s.startWalk=undefined;
 }
 s.lastT=t;
 const path=srcOf(c),pn=poseNo(path);
 // 걷는 중(공격 아님)에 R104 공격 자세(p1~p3)가 끼어들면 회수 자세(p4)로 둔다 — 걸으며 칼을 휘두르는 것처럼 보이던 깜빡임.
 if(still){s.move=0;if(e.hitTimer>0&&t-s.hitAt>.25)s.hitAt=t;}
 const cast=prefs.nat&&casting(e,t),rel=prefs.nat?t-(s.relAt??-9):-1,relHold=rel>=0&&rel<.2;
 // R1478: 원거리를 쏜 뒤 0.2초까지 타격 자세(p2)를 잡아 준다 — 엔진은 5프레임만 그리고 걷기(p4)로 바꿨다. 네 자세는 한 캔버스 크기라 그림만 바꾼다.
 if(prefs.nat&&pn===2&&!e.attack)s.p2=path;
 if(relHold&&pn===4&&s.p2&&!e.attack&&!cast&&!(e.hitTimer>0)&&s.p2.replace(/-p2\./i,'-p4.')===path){try{if(typeof readyImage==='function'){const im=readyImage(s.p2)?.image;if(im){c.image=im;c.sourcePath=s.p2;stats.strikeHeld++;}}}catch(_){}}
 else if(prefs.walkHold&&pn&&pn!==4&&!e.attack&&!(e.hitTimer>0)&&s.move>.5&&!cast&&!relHold){const p4=path.replace(/-p[1-3]\./i,'-p4.');try{if(typeof readyImage==='function'){const im=readyImage(p4)?.image;if(im){c.image=im;c.sourcePath=p4;stats.walkHeld++;}}}catch(_){}}
 // R1147: 드로우 기록의 sourcePath 는 절대 주소(http://…/m0/assets/…)라 'assets/' 앞을 떼고 찾는다(전엔 b03 시트도 게임에서 안 걸렸다).
 let sheet=null;const path2=srcOf(c)/* R1349: 걷기 자세 고정(p1~p3→p4) 뒤 경로로 찾는다 */,ai=path2.indexOf('assets/'),SD0=SHEETS[ai>0?path2.slice(ai):path2],SR=c.sourceRect;
 // R1163: 칸 시트 열쇠(cells)는 엔진이 그 칸(대기 칸)을 그릴 때만
 const SD=SD0&&SD0.cells?(Array.isArray(SR)&&SR.length>=4&&Math.abs(SR[2]-SD0.w)<1.5&&SD0.cells.includes(Math.round(SR[0]/SD0.w))&&Math.round(SR[1])===0?SD0:null):SD0;
 if(SD&&!e.attack){const hitAge=t-s.hitAt,hitting=e.hitTimer>0||(SD.hit?hitAge>=0&&hitAge<SD.hit.n/SD.hit.fps:hitAge>=0&&hitAge<.24);const use=hitting?(SD.hit||null):(s.move<=.5?SD.idle:(SD.walk||null));
  if(use){const im=sheetImg(use.path);if(im&&(SD0.cells||fitCrop(c,SR,SD))){const i=use===SD.hit?Math.min(use.n-1,Math.max(0,Math.floor((e.hitTimer>0&&!(hitAge>=0&&hitAge<1)?0:hitAge)*use.fps))):Math.floor((t+s.seed)*use.fps)%use.n;const cl=use.cols||use.n;c.image=im;c.sourcePath=use.path;c.sourceRect=[(i%cl)*SD.w,Math.floor(i/cl)*SD.h,SD.w,SD.h];sheet=use===SD.hit?'hit':use===SD.walk?'walk':'idle';stats.sheet=(stats.sheet||0)+1;}}}
 // R1349: 제자리 중간보스(검은기둥 stationary·코어 오염체 r75Tower)는 시트 칸만 바꾸고 몸 흔들기·교차 보간은 하지 않는다(예전처럼 그대로 서 있게).
 if(still){if(sheet)stats.stillSheet=(stats.stillSheet||0)+1;return;}
 // 같은 시각에 여러 번 그려도 자세가 한 번 더 나아가지 않는다.
 if(first||dt>0){
  const G=target(e,s,c,t,dt),k=first?1:-Math.expm1(-23*dt);
  if(sheet==='idle'||sheet==='walk'){const q=G.gest?.8:.3;/* 시트는 제 움직임이 있어 숨·걸음 출렁임은 0.3배만. 원거리 몸짓(모으기·내밀기)은 시트에 없는 동작이라 0.8배 */G.sy=1+(G.sy-1)*q;G.sx=1+(G.sx-1)*q;G.sh*=q;}else if(sheet==='hit'){G.ox*=.5;G.sh*=.4;G.sy=1+(G.sy-1)*.4;}
  tired(e,s,t,dt,G,cast);
  for(const n of ['sx','sy','sh','ox','oy'])s[n]+=(G[n]-s[n])*k;
 }
 const curPath=srcOf(c),rect=String(c.sourceRect||'');
 let ghost=null;
 /* R1418(외부 검수 "뿌리의 문지기는 옛 그림과 새 그림이 겹침"): 새 2D 표(R1377) 보스는 엔진 그림 사이 교차 잔상을 만들지 않는다 — 몸은 R1377 이 새 시트로 바꾸므로 잔상만 옛 그림으로 겹쳤다 */
 let n77=false;try{n77=!!window.__STORYWORLD_MOB_DIR_ART_R1377__?.wants?.(e);}catch(_){}if(n77){s.xFrom=null;stats.noXfade77=(stats.noXfade77||0)+1;}
 if(!n77&&prefs.xfade&&s.prev&&curPath!==s.lastPath&&s.prev.path!==curPath&&s.prev.rect===rect&&t-s.prev.at<.2){s.xFrom=s.prev;s.xAt=t;s.xK=e.hitTimer>0?.24:.85;/* R1564c: 맞은 순간은 두 겹으로 보이지 않게 옅게 */stats.xfades++;}
 if(s.xFrom&&(!prefs.xfade||t-s.xAt>=FADE))s.xFrom=null;
 if(s.xFrom&&s.xFrom.path!==curPath){const u=ease((t-s.xAt)/FADE);ghost={...c,key:String(c.key??'enemy')+':r620g',/* R1564c: 몸과 같은 이름표라 그리기에서 새 몸을 밀어내 잠시 보스가 옅어지며 사라졌다 */image:s.xFrom.image,sourcePath:s.xFrom.path,imageSize:s.xFrom.size||c.imageSize,style:{...(c.style||{}),globalAlpha:(c.style?.globalAlpha??1)*(1-u)*(s.xK??.85)},r620Ghost:true};}
 s.prev={path:curPath,image:c.image,rect,size:c.imageSize,at:t};s.lastPath=curPath;
 apply(c,s);if(ghost){ghost.points=c.points.map(p=>Array.isArray(p)?[...p]:p);const i=cmds.indexOf(c);if(i>=0)cmds.splice(i+1,0,ghost);}
 stats.shaped++;}
// 다른 덧씌우기(R425 크기·좌우, R463 7대죄 그림 등)가 몸을 다 고친 뒤에 움직임을 얹어야 하므로, 모든 스크립트가 실린 다음(setTimeout 0) 한 번 맨 바깥에서 감싼다.
//  R613 은 보스를 건드리지 않으니 그 뒤 R613 이 다시 맨 위로 올라가도 상관없다. 이 파일은 다시 감싸지 않는다(서로 번갈아 감싸며 사슬이 길어지는 일 막기).
let installed=false;function install(){if(installed||typeof drawEnemy!=='function')return;installed=true;const base=drawEnemy;drawEnemy=function(e,...a){
 const still=!!(e&&(e.stationary||e.r75Tower))&&stillOk(e);
 if(!prefs.on||!major(e)||!(e.hp>0)||(!still&&excluded(e)))return base.call(this,e,...a);
 const cm=(typeof ctx!=='undefined'&&Array.isArray(ctx?.commands))?ctx.commands:null,st0=cm?cm.length:-1;
 const r=base.call(this,e,...a);stats.draws++;
 if(cm&&st0>=0)try{process(e,cm,st0,still);}catch(err){fail(err);}
 return r;};}
if(typeof setTimeout==='function')setTimeout(install,0);else install();
window.__STORYWORLD_BOSS_MOTION_R620__=Object.freeze({rev:REV,inspect:()=>({rev:REV,installed,prefs:{...prefs},stats:{...stats},lastError}),set(p={}){for(const k of Object.keys(prefs))if(typeof p[k]==='boolean')prefs[k]=p[k];try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}});
})();
