// R1268 이동 중엔 기본 공격을 시작하지 않고, 멈추면 공격이 나간다 — 사용자 2026-11-20 05:21Z
//  "모든 몹과 영웅은 이동중에는 공격 안하고 멈춘상태가 되면 공격이 나가게" + 05:21Z "이미시전된공격은 나감".
//  범위(모든 모드 공유 코드):
//   · 영웅 — 기본 공격(basicAttack: 공격키·버튼·A 자동·반자동·명령 공격·EGO 소환 영웅 몸)이 걷는 틱(player.moving)엔 시작하지 않는다.
//     걷는 중 누른 버튼 한 번은 0.6초 동안 기억했다가 멈추는 틱에 나간다. 공격키를 누르고 있으면 멈추는 틱에 바로 나간다.
//   · 몹·중간보스·보스(지금은 기본 끔 — {"enemy":true} 로 켬) — 근접·원거리 기본 공격 시작(엔진 tickEnemies 가 묻는 R53 canPrepare)을, 걸은 뒤 0.12초 서 있기 전에는 막는다.
//     이미 공격할 자리(쿨다운 끝·사거리 안·원래 관문 허락)에 서 있는데 엔진이 또 걸리면 그 걸음은 되돌려 멈춰 세운다 → 0.12초 서 있다가 공격 시작.
//     원래 관문이 막는 적(패턴 중 보스 등)은 멈춰 세우지 않는다(걸음 끊김 없음).
//   · 이미 시작한 공격(준비·타격·후딜, 원거리 윈드업, 나간 투사체)은 걷기와 상관없이 그대로 끝까지 나간다 — 이 파일은 '시작'만 본다.
//   · 공격 중 고정(기본 켬): 일반 몹·중간보스가 근접 준비~후딜·원거리 윈드업 중일 때 다른 규칙(R425 자리 잡기·R115 간격·몸 겹침)이
//     미는 걸음을 되돌려 제자리에서 공격한다(헤드리스 전수: 시간수문장 원거리 탄 21/35발이 윈드업 중 미끄러지며 나갔음). 영웅 넉백은 그대로.
//   · 스킬(Q·W·E·R·블링크·공명)·보스 고유 패턴·돌진 공격(R52·R286)은 기본 공격이 아니라 그대로 둔다.
//  끄기: localStorage storyworld.r1268.still = {"on":false}
(()=>{'use strict';
const KEY='storyworld.r1268.still',VER='still-attack-r1268';
const cfg={on:true,pin:true,enemy:false,enemyStill:.12,buffer:.6,minSpeed:.6};/* enemy: 몹·보스 규칙은 원인 조사 중이라 기본 끔(사용자 결정 대기, 2026-11-20) */
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&typeof v==='object'){if(v.on===false)cfg.on=false;if(v.enemy===true)cfg.enemy=true;if(v.pin===false)cfg.pin=false;if(Number.isFinite(+v.enemyStill))cfg.enemyStill=Math.max(0,Math.min(1,+v.enemyStill));}}catch(_){}
const stats={heroBlocked:0,heroBuffered:0,heroBufferedFired:0,heroBufferDropped:0,heroPassed:0,pinned:0,stood:0,enemyHeld:0,enemyStopped:0,enemyReleased:0,enemyPassed:0,wraps:{basic:0,tick:0,enemies:0,r53:0,path:0},errors:0,lastError:''};
const fin=v=>Number.isFinite(+v);const now=()=>{try{return fin(time)?+time:0;}catch(_){return 0;}};
function fail(e){stats.errors++;stats.lastError=String(e&&e.message||e).slice(0,160);}
function P(){try{return player;}catch(_){return null;}}
// ── 영웅 ──
let pendingAt=-9,pendingP=null,pendingHero=null;const mine={basic:null,enemies:null,tick:null,r53:null,hit:null,path:null};
// R1818: 길을 따라 걷다가 길 점에 닿은 틱에는 엔진이 player.moving 을 한 번 끈다(몸은 계속 간다). 길이 남아 있고 방금(0.12초 안)까지 걸었으면 걷는 중이다.
let walkAt=-9,walkP=null;
// R1819: 고른 적·길찾기로 쫓을 때(command) 엔진은 사거리의 82% 안에 들면 서고, 그 선을 넘으면 다음 틱에 바로 다시 걷는다. 적이 천천히 물러나거나 그 선에서 어른거리면
//  0.1초에 한 틱(.017초)씩만 걸어, 몸은 미끄러지는데 다리는 움직일 새가 없고 막 시작한 휘두름도 그 한 걸음에 끊겼다(진짜 게임 코드로 1초 넘게 되풀이됨, qa/r1819).
//  스타2(Range Slop)·도타2(Motion Buffer)처럼 서 있는 동안엔 지금 때릴 수 있는 적이면 서서 치고, 벗어나면 그때 예전과 같은 82% 선까지 달려가 붙는다.
//  걷는 중이거나 벽 너머라 칠 수 없으면 예전 그대로. 쏘는 영웅은 날아가는 동안 적이 더 물러나므로 93% 까지만(곧 쏠 참이면 95% — 쏘기 직전 한 틱 차이로 다시 걷느라 한 발을 늦추지 않게).
//  다시 달려가는 중(서서 치다 놓친 적)에는 0.1초 넘게 걸었고 칠 차례가 왔으면 82% 선까지 가지 않고 칠 수 있는 자리에서 바로 선다 → 빠르게 물러나는 적도 예전만큼 자주 때린다.
const CHASE_MIN=.1;
let inTick=false,walked=false,stoodFor=null,chaseFrom=-9;
const cmd=()=>typeof command==='undefined'?null:command;
// 칼 영웅의 사거리는 몸집만큼 늘어난다(R1815 fit). 엔진이 멈추는 선(82%)이 원래 칼 길이 안쪽이면 원래 길이까지만 서 있는다 → 고른 적에게는 붙어서 친다
// R3205: 네온처럼 빨리 휘두르는 영웅은 칠 차례 한두 틱 앞에서 적이 칼끝을 벗어나면 다시 걷느라 다섯에 한 번을 놓쳤다 → 쏘는 영웅의 95% 처럼, 곧 휘두를 참이면 칼이 적의 몸에 닿는 데까지는 서서 친다
function canHit(p,e){const h=HEROES[p.hero],near=h.melee||h.type==='blade'||h.type==='heavy',M=window.__STORYWORLD_MELEE_REACH_R1815__,blade=M?.reach?.(p.hero)??h.range,soon=p.attackCD<.05;
 return (Math.hypot(e.x-p.x,e.y-p.y)<=(!near?h.range*(soon?.95:.93):h.range*.82<=blade?blade:h.range)||soon&&M?.touches?.(e)===true)&&clearLine(p,e);}
function wrapPath(){try{if(typeof findPath!=='function'||findPath===mine.path)return false;const base=findPath;
 const f=function(from,to){try{if(inTick&&!walked&&cfg.on&&from===P()&&to&&to.hp>0&&to.id===cmd()&&canHit(from,to)){stats.stood++;stoodFor=to.id;return[];}}catch(e){fail(e);}return base.apply(this,arguments);};
 for(const k of Object.keys(base))try{f[k]=base[k];}catch(_){}
 mine.path=f;window.findPath=f;try{findPath=f;}catch(_){}stats.wraps.path++;return true;}catch(e){fail(e);return false;}}
function midRoute(p){try{return p===walkP&&Array.isArray(route)&&route.length>0&&now()>=walkAt&&now()-walkAt<.12;}catch(_){return false;}}
function heroMoving(){const p=P();return !!(p&&(p.moving||midRoute(p)));}
// 서서 이미 휘두른 한 방이 닿는 순간(R1552 가 미뤄 부르는 때)은 새 공격이 아니다 — 그 사이 걷기 시작했어도 그대로 맞힌다. 막으면 한 방이 사라지고 쿨다운만 비었다(R1819)
function landing(){try{return window.__STORYWORLD_HIT_SYNC_R1552__?.releasing?.()===true;}catch(_){return false;}}
function wrapBasic(){try{if(typeof basicAttack!=='function'||basicAttack===mine.basic)return false;const base=basicAttack;
 const f=function(force){if(cfg.on&&heroMoving()&&!landing()){stats.heroBlocked++;if(force){pendingAt=now();pendingP=P();pendingHero=pendingP&&pendingP.hero;stats.heroBuffered++;}return;}stats.heroPassed++;return base.apply(this,arguments);};
 f.__r1268=true;f.__r1268Base=base;for(const k of Object.keys(base))if(!(k in f))try{f[k]=base[k];}catch(_){}
 mine.basic=f;window.basicAttack=f;try{basicAttack=f;}catch(_){}stats.wraps.basic++;return true;}catch(e){fail(e);return false;}}
// ── 적 ──
function enemyMovedRecently(e){return !!e&&now()-(fin(e.__r1268MoveAt)?+e.__r1268MoveAt:-9)<cfg.enemyStill;}
let dry=false;
function wrapR53(){try{const M=window.__STORYWORLD_HOSPITAL_MOTION_R53__;if(!M||M===mine.r53||typeof M.canPrepare!=='function')return false;const base=M.canPrepare;
 const W=Object.freeze({...M,__r1268:true,canPrepare(e,kind,...a){
  // 걸은 직후(0.12초 안)엔 공격 시작을 막는다. 이미 공격 중인 적은 묻지 않고 통과(시작한 공격은 그대로).
  if(!dry&&cfg.on&&cfg.enemy&&e&&!e.attack&&!(+e.rangedWindup>0)&&e.hp>0&&enemyMovedRecently(e)){stats.enemyHeld++;return false;}
  const ok=base.call(this,e,kind,...a);if(ok&&!dry)stats.enemyPassed++;return ok;}});
 mine.r53=W;window.__STORYWORLD_HOSPITAL_MOTION_R53__=W;stats.wraps.r53++;return true;}catch(e){fail(e);return false;}}
// 엔진 tickEnemies 가 이번 틱에 공격을 시작했을 자리(쿨다운 끝·사거리 안·시야 트임)인지 + 원래 관문(R53 체인)이 허락하는지 미리 묻는다.
//  묻는 동안 R230·R425 옆자리 블링크는 쉬게 한다(두 파일 모두 e.r230At 이 방금이면 건너뜀) — 블링크는 진짜 공격 시작 때 한 번만.
//  원래 관문이 막는 적(패턴 중 보스 등)은 멈춰 세우지 않는다 → 걸음이 끊기지 않음.
function wouldAttack(e){try{if(!(e.hp>0)||e.attack||+e.rangedWindup>0||e.rest>0||e.spawnState==='hidden'||e.spawnState==='summoning'||now()<(+e.graceUntil||0)||!(e.cd<=0))return null;
 const p=P();if(!p)return null;const d=Math.hypot(p.x-e.x,p.y-e.y),range=+e.combatProfile?.attackShape?.range;if(!fin(range))return null;
 const kind=d<=range+.15?'melee':(d>range+.5&&d<8&&(e.ai==='hybrid'||e.ai==='ranged'))?'ranged':null;if(!kind)return null;
 if(typeof clearLine==='function'&&!clearLine(e,p))return null;
 const M=window.__STORYWORLD_HOSPITAL_MOTION_R53__;if(!M||typeof M.canPrepare!=='function')return kind;
 const pre=e.r230At;let ok=false;dry=true;try{e.r230At=now();ok=M.canPrepare(e,kind);}finally{dry=false;e.r230At=pre;}return ok?kind:null;}catch(err){dry=false;fail(err);return null;}}
function wrapEnemies(){try{if(typeof tickEnemies!=='function'||tickEnemies===mine.enemies)return false;const base=tickEnemies;
 const f=function(){wrapR53();let snap=null;
  if(cfg.on&&cfg.enemy)try{snap=new Map();for(const e of room.enemies||[])if(e&&e.hp>0)snap.set(e,{x:e.x,y:e.y,atk:!!e.attack||+e.rangedWindup>0});}catch(e){fail(e);snap=null;}
  const r=base.apply(this,arguments);
  const dt=Math.max(1e-3,+arguments[0]||1/60);
  if(snap)try{const t=now();for(const [e,s] of snap){if(!(e.hp>0))continue;if(e.attack||+e.rangedWindup>0)e.__r1268StopSince=0;
    const moved=Math.hypot((+e.x||0)-s.x,(+e.y||0)-s.y),spd=moved/dt;if(!(spd>cfg.minSpeed&&(e.moving||!s.atk&&!e.attack&&!(+e.rangedWindup>0))))continue;/* 자리 다툼으로 제자리에서 꼼지락(초당 0.6칸 미만)은 걷기로 안 봄 */
    // 걸었는데 바로 공격할 자리라면 이번 걸음은 되돌려 멈춰 세운다(서 있는 시간이 쌓이다 0.12초 뒤 공격 시작).
    // 안전판: 멈춰 세웠는데 0.45초 안에 공격이 시작되지 않으면(다른 규칙이 공격 조건을 바꾼 적) 1초 동안은 세우지 않는다 → 얼어붙지 않음.
    // 걷기 전 자리에서 이미 공격할 수 있었으면(사거리 안에 와 있었음) 이번 걸음을 되돌린다. 걸어서 막 사거리에 닿은 걸음은 그대로 둔다(도착).
    const nx=e.x,ny=e.y;let ready=false;if(fin(s.x)&&fin(s.y)&&t>=(+e.__r1268FreeUntil||0)){e.x=s.x;e.y=s.y;ready=!!wouldAttack(e);if(!ready){e.x=nx;e.y=ny;}}
    if(ready){if(!(e.__r1268StopSince>0))e.__r1268StopSince=t||1e-6;
     if(t-e.__r1268StopSince<=.45){e.moving=false;e.moveDX=e.moveDY=0;stats.enemyStopped++;continue;}
     e.x=nx;e.y=ny;e.__r1268FreeUntil=t+1;stats.enemyReleased++;}
    e.__r1268StopSince=0;
    // 무리에 밀렸다(틱 밖 몸 겹침 밀기·넉백) 제자리로 걸어 돌아오는 꼼지락은 걷기로 안 본다: 지난 틱 끝 자리에서 실제로 옮겨 간 만큼으로 판정.
    const L=e.__r1268Last;if(!L||Math.hypot(e.x-L.x,e.y-L.y)/dt>cfg.minSpeed)e.__r1268MoveAt=t;}}catch(e){fail(e);}
  if(snap)try{for(const e of snap.keys())if(e.hp>0)e.__r1268Last={x:+e.x,y:+e.y};}catch(e){fail(e);}
  return r;};
 f.__r1268=true;f.__r1268Base=base;for(const k of Object.keys(base))if(!(k in f))try{f[k]=base[k];}catch(_){}
 mine.enemies=f;window.tickEnemies=f;try{tickEnemies=f;}catch(_){}stats.wraps.enemies++;return true;}catch(e){fail(e);return false;}}
// ── 공격 중 고정 대상: 일반 몹·중간보스의 근접 준비~후딜·원거리 윈드업. 보스·페르소나(고유 패턴 이동)·R52 돌진·R286 돌진은 뺀다. ──
function pinnable(e){try{if(!e||!(e.hp>0)||e.boss||e.persona)return false;if(!(e.attack||+e.rangedWindup>0))return false;if(e.r286&&e.r286.mode)return false;
 const C=window.__STORYWORLD_HOSPITAL_CHARGE_R52__;if(C&&typeof C.action==='function'&&C.action(e))return false;if(e.attack&&(e.attack.dash||e.attack.charge))return false;return true;}catch(_){return false;}}
// R3311: 맞아서 벽 여백으로 밀려 들어간 적은 엔진(R54 reconcile)이 바로 안전한 자리로 떼어 놓는다. 그 걸음까지 되돌리면 공격이 끝나는 순간 한꺼번에 튀어 순간이동처럼 보인다 → 그때만 엔진 자리를 받아들인다.
function freed(e,s){const safe=window.__STORYWORLD_HOSPITAL_NAV_R52__?.isSafe;return typeof safe==='function'&&!safe(e,s.x,s.y)&&safe(e,e.x,e.y);}
function wrapHit(){try{if(typeof hitEnemy!=='function'||hitEnemy===mine.hit)return false;const base=hitEnemy;
 const f=function(e){try{if(e&&typeof e==='object')e.__r1268HitAt=now();}catch(_){}return base.apply(this,arguments);};
 f.__r1268=true;f.__r1268Base=base;for(const k of Object.keys(base))if(!(k in f))try{f[k]=base[k];}catch(_){}
 mine.hit=f;window.hitEnemy=f;try{hitEnemy=f;}catch(_){}return true;}catch(e){fail(e);return false;}}
// ── 틱: 버튼 기억 → 멈추면 발사, 감싸기 맨 바깥 유지 ──
function wrapTick(){try{if(typeof tick!=='function'||tick===mine.tick)return false;const base=tick;
 const f=function(){let pins=null;
  if(cfg.on&&cfg.pin)try{for(const e of room.enemies||[])if(pinnable(e))(pins||(pins=new Map())).set(e,{x:e.x,y:e.y});}catch(e){fail(e);pins=null;}
  let end=null;try{const p=P();if(p&&cmd()&&typeof route!=='undefined'&&route?.length===1&&Math.hypot(route[0].x-p.x,route[0].y-p.y)<SPEED*arguments[0]+.04)end={p,x:p.x,y:p.y,q:route[0]};}catch(e){fail(e);}/* 적을 쫓다가 이 틱에 길 끝점에 닿는다(곧 새 길로 이어 달린다). 그냥 간 길의 끝에서는 바로 멈춘다(R1818) */
  try{const p=P(),t=now();if(cmd()!==stoodFor){stoodFor=null;chaseFrom=-9;}/* 처음 다가가는 적은 예전처럼 82% 선까지 */
   else if(stoodFor===null){}else if(!walked)chaseFrom=t;else if(cfg.on&&chaseFrom>=0&&t-chaseFrom>=CHASE_MIN&&!(p.attackCD>arguments[0])){const e=liveEnemies().find(e=>e.id===command);if(e&&canHit(p,e)){walked=false;route=[];}}}catch(e){fail(e);}
  inTick=true;let r;try{r=base.apply(this,arguments);}finally{inTick=false;}
  // 공격 중 고정(워3: 공격 동작 동안 유닛은 제자리): 이 틱 동안 다른 규칙(R425 자리 잡기·R115 간격·몸 겹침 밀기)이 민 걸음은 되돌린다.
  //  영웅 타격 넉백(hitEnemy)은 그대로 두고, 그 자리에서 다시 고정한다. 공격이 이 틱에 끝난(발사) 몹도 이 틱 걸음은 되돌림.
  if(pins)try{const t=now();for(const [e,s] of pins){if(!(e.hp>0)||e.__r1268HitAt===t)continue;if(!fin(s.x)||!fin(s.y))continue;
    if(Math.hypot(e.x-s.x,e.y-s.y)>1e-6){if(freed(e,s))continue;/* R4431: 둘만의 보스 싸움(R4093)이 치기 직전에 내딛는 걸음은 남긴다(다른 규칙이 민 만큼만 되돌림) */const g=e.attack?.step4093,w=g&&g.t===t;e.x=s.x+(w?g.x:0);e.y=s.y+(w?g.y:0);e.moving=false;e.moveDX=e.moveDY=0;stats.pinned++;}}}catch(e){fail(e);}
  try{const p=P();walked=!!(p&&p.moving);if(walked){walkAt=now();walkP=p;}
   else if(p&&(midRoute(p)||end&&end.p===p&&(p.x!==end.x||p.y!==end.y)&&Math.hypot(end.q.x-p.x,end.q.y-p.y)<.1))p.moving=true;}catch(e){fail(e);}/* 그리는 쪽(걷기 동작)이 그 한 틱을 멈춤으로 읽지 않게. 쫓는 길의 끝점에 닿는 틱도 몸은 갔다(R1819) */
  try{if(cfg.on&&pendingAt>-9){const t=now(),p=P(),age=t-pendingAt;
   // 남은 입력은 0.6초 안·시간이 앞으로만 흐름·같은 플레이어 몸·같은 영웅일 때만 쓴다(새 여정·영웅 바꿈에 남은 입력이 새지 않게 — Dots 검수 #914).
   if(age<0||age>cfg.buffer||!p||p!==pendingP||p.hero!==pendingHero||p.hp<=0){pendingAt=-9;pendingP=null;stats.heroBufferDropped++;}
   else if(!p.moving&&!(p.attackCD>0)){pendingAt=-9;pendingP=null;stats.heroBufferedFired++;basicAttack(true);}}}catch(e){fail(e);}
  return r;};
 f.__r1268=true;f.__r1268Base=base;for(const k of Object.keys(base))if(!(k in f))try{f[k]=base[k];}catch(_){}
 mine.tick=f;window.tick=f;try{tick=f;}catch(_){}stats.wraps.tick++;return true;}catch(e){fail(e);return false;}}
function install(){wrapBasic();wrapEnemies();wrapR53();wrapHit();wrapPath();wrapTick();}
window.__STORYWORLD_STILL_ATTACK_R1268__=Object.freeze({
 heroMoving,enemyMovedRecently,install,
 set(o){if(o&&typeof o==='object'){if('on' in o)cfg.on=!!o.on;if('enemy' in o)cfg.enemy=!!o.enemy;if('pin' in o)cfg.pin=!!o.pin;if(fin(o.enemyStill))cfg.enemyStill=Math.max(0,Math.min(1,+o.enemyStill));if(fin(o.buffer))cfg.buffer=Math.max(0,Math.min(2,+o.buffer));}
  try{localStorage.setItem(KEY,JSON.stringify({on:cfg.on,pin:cfg.pin,enemy:cfg.enemy,enemyStill:cfg.enemyStill}));}catch(_){}return {...cfg};},
 inspect:()=>({revision:VER,cfg:{...cfg},stats:JSON.parse(JSON.stringify(stats)),pending:pendingAt>-9})});
install();
if(document.readyState!=='complete')addEventListener('load',install);
// 뒤에 실리는 오버레이가 다시 감싸면 맨 바깥을 되찾는다(몇 번만).
let checks=0;const iv=setInterval(()=>{install();if(++checks>40)clearInterval(iv);},500);
})();
