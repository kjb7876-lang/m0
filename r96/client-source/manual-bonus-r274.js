// R274 손플레이 보상 — 사용자 2026-11-03 "자동모드끄고 실플레이시 많은이점을 얻도록".
// 반자동(SPACE, 엔진 auto)·길잡이(엔진 guide)를 끄고 직접 싸우면 아래 이점을 준다. 우리 쪽 숫자는 7/77/777.
//  1) 반자동 끔 + 전투 중 → 모든 피해 +77%
//  2) 길잡이 끔 + 전투 중 → 추가 피해 +77% (1과 더하기: 둘 다 끄면 +154% = 피해 ×2.54)
//  3) 둘 다 끔 + EGO 발동(player.ego 가 새로 켜짐)마다 → 모든 능력치 +77%, 7초, 중첩(겹마다 따로 7초, 최대 7겹)
//  4) 둘 다 끔 + 전투 중 회피 성공(블링크 무적 중 적 공격이 hurt 로 들어와 '회피' 로 막힘)마다 → 모든 능력치 +7%, 7초, 중첩(최대 7겹, 0.26초에 1번)
//  5) 둘 다 끔 + 전투 중 공명방어(hurt 결과 'parried', 'PARRY · 공명') → 7초 동안 공명 획득 +77%(새 패리마다 7초 갱신)
// '모든 능력치' 배수 S = (1+.77×EGO겹) × (1+.07×회피겹) 이 피해·쿨다운 회복·이동속도·받는 피해에 걸린다.
//  · 피해: 1·2 배수 × S (상한 없음, 겹 상한이 사실상 상한).  · 쿨다운 회복(attackCD·blinkCD·specialCD): ×S, 상한 ×2.5.
//  · 이동속도: 손으로 걸을 때(경로 따라가기 아닐 때)만 ×S, 상한 ×1.35(벽 판정 0.17 칸 쪼개기는 엔진 그대로).
//  · 받는 피해: ÷S, 최소 0.5배(감소 상한 50%).
// '전투 중' = room.engaged 이거나, 살아 있는 적이 영웅 9칸 안에 있음.
// 끄기: localStorage['storyworld.r274.manual']='0' (또는 __STORYWORLD_MANUAL_R274__.set(false)). 777 치트에서도 그대로 적용.
(()=>{'use strict';
if(window.__STORYWORLD_MANUAL_R274__)return;
const REV='R274-manual-1',KEY='storyworld.r274.manual',DMG=.77,EGO=.77,DODGE=.07,PARRY=.77,DUR=7,MAXST=7,RANGE=9,CD_CAP=2.5,MOVE_CAP=1.35,DR_FLOOR=.5;
let on=true;try{if(localStorage.getItem(KEY)==='0')on=false;}catch(_){}
const stats={hits:0,egoStacks:0,dodgeStacks:0,parries:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const G={player:()=>typeof player==='object'?player:null,auto:()=>typeof auto!=='undefined'?!!auto:true,guide:()=>typeof guide!=='undefined'?!!guide:true,
 room:()=>typeof room!=='undefined'?room:null,time:()=>typeof time==='number'?time:0,route:()=>typeof route!=='undefined'&&Array.isArray(route)?route:[]};
const g=n=>{try{return G[n]();}catch(_){return undefined;}};
const st={ego:[],dodge:[],parryUntil:-1,lastDodge:-9,prevEgo:0,prevEgoStack:0};
const now=()=>g('time')||0;
/* R1400: 게임 시간이 되돌아가면(사망 뒤 '저장 지점 불러오기'·슬롯 불러오기·새 여정) 옛 끝 시각이 미래에 남아 겹(EGO +77%·회피 +7%)·공명 획득 +77% 가
 *  7초가 아니라 되돌아간 시간만큼 이어졌다 → 7초보다 먼 끝 시각은 버린다(겹 하나의 수명은 늘 7초라 정상 진행에선 그대로).
 *  협동 손님 화면은 방장 장면마다 시간이 0.2초 안쪽으로 뒤로 흔들리므로 .5초 여유를 둔다. */
const REWIND_EPS=.5;
function prune(){const t=now(),far=t+DUR+REWIND_EPS;st.ego=st.ego.filter(u=>u>t&&u<=far);st.dodge=st.dodge.filter(u=>u>t&&u<=far);if(st.parryUntil>far)st.parryUntil=-1;if(st.lastDodge>t+REWIND_EPS)st.lastDodge=-9;}
function inCombat(){const p=g('player'),r=g('room');if(!p||!r)return false;if(r.engaged)return true;
 for(const e of r.enemies||[])if(e&&e.hp>0&&(!e.boss||r.engaged)&&Math.hypot(e.x-p.x,e.y-p.y)<=RANGE)return true;return false;}
const autoOff=()=>g('auto')===false,guideOff=()=>g('guide')===false,manual=()=>on&&autoOff()&&guideOff();
/* R4230: 겹이 한 번에 뛰지 않게 흐름이 소수 겹으로 돌려주고, 속도·피해 몫도 그쪽이 나눈다. 없거나 꺼져 있으면 예전 그대로 */
const flow=()=>window.__STORYWORLD_POWER_FLOW_R4230__,egoNow=()=>flow()?.stacks(st.ego.length)??st.ego.length;
function statMult(){if(!on)return 1;prune();return(1+EGO*egoNow())*(1+DODGE*st.dodge.length);}
const hasteMult=()=>{const s=statMult();return flow()?.haste(s)??s;},powerMult=()=>{const s=statMult();return flow()?.power(s)??s;};
function damageMult(){if(!on)return 1;const c=inCombat();const k=(1+(c&&autoOff()?DMG:0)+(c&&guideOff()?DMG:0))*powerMult();return flow()?.temper(k)??k;}
const parryActive=()=>{if(!on)return false;const t=now();if(st.parryUntil>t+DUR+REWIND_EPS)st.parryUntil=-1;/* R1400 시간 되감기 */return st.parryUntil>t;};
function push(list){list.push(now()+DUR);list.sort((a,b)=>b-a);if(list.length>MAXST)list.length=MAXST;}
// 피해: 모든 영웅·스킬이 지나가는 hitEnemy 바깥에서 곱한다.
if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(e,value,...a){try{if(on&&Number.isFinite(value)&&value>0&&e&&e.hp>0){const k=damageMult();if(k!==1){value*=k;stats.hits++;}}}catch(err){fail(err);}return base.call(this,e,value,...a);};}
// 받는 피해 감소 + 회피·공명방어 감지.
if(typeof hurt==='function'){const base=hurt;hurt=function(damage,...a){let d=damage;try{if(on&&Number.isFinite(d)&&d>0){const s=statMult();if(s>1)d*=Math.max(DR_FLOOR,1/s);}}catch(err){fail(err);}
 const r=base.call(this,d,...a);
 try{const p=g('player');if(on&&manual()&&inCombat()&&p){const t=now();
  if(r==='invulnerable'&&String(p.invReason||'').includes('회피')&&t-st.lastDodge>=.26){st.lastDodge=t;push(st.dodge);stats.dodgeStacks++;}
  else if(r==='parried'){st.parryUntil=t+DUR;stats.parries++;}}}catch(err){fail(err);}
 return r;};}
// 공명 획득 가속.
if(typeof gainResonance==='function'){const base=gainResonance;gainResonance=function(v,...a){try{if(parryActive()&&manual()&&Number.isFinite(v)&&v>0)v*=1+PARRY;}catch(err){fail(err);}return base.call(this,v,...a);};}
// 이동속도: 손으로 걸을 때만.
if(typeof moveActor==='function'){const base=moveActor;moveActor=function(actor,dx,dy,...a){try{const p=g('player');if(on&&actor&&actor===p&&inTick&&!g('route').length){const k=Math.min(MOVE_CAP,statMult());if(k>1){dx*=k;dy*=k;}}}catch(err){fail(err);}return base.call(this,actor,dx,dy,...a);};}
// EGO 발동 감지 + 쿨다운 회복 가속.
let inTick=false;
if(typeof tick==='function'){const base=tick;tick=function(dt,...a){inTick=true;let r;try{r=base.call(this,dt,...a);}finally{inTick=false;}
 try{const p=g('player');if(p&&on){const e=Number(p.ego)||0,es=Number(p.egoStackR169)||0;
  if(manual()&&e>0&&(st.prevEgo<=0||e>st.prevEgo+.5||es>st.prevEgoStack)){push(st.ego);stats.egoStacks++;}
  st.prevEgo=e;st.prevEgoStack=es;prune();flow()?.step(now(),st.ego.length);
  const k=Math.min(CD_CAP,hasteMult());if(k>1&&Number.isFinite(dt)&&dt>0)for(const key of ['attackCD','blinkCD','specialCD'])if(p[key]>0)p[key]=Math.max(0,p[key]-dt*(k-1));}
  hud();flow()?.hud(flow().temper(powerMult()),hasteMult());}catch(err){fail(err);}return r;};}
// HUD 칩.
let el=null,lastText='';
function hud(){if(typeof document==='undefined')return;const lines=[];if(on){prune();const c=inCombat(),k=1+(c&&autoOff()?DMG:0)+(c&&guideOff()?DMG:0),d=flow()?.shown(k)??Math.round((k-1)*100);
 if(d>0)lines.push('손전투 +'+d+'%');if(st.ego.length)lines.push('EGO×'+st.ego.length);if(st.dodge.length)lines.push('회피×'+st.dodge.length);if(parryActive())lines.push('공명 '+Math.ceil(st.parryUntil-now())+'초');}
 const text=lines.join(' · ');/* R288: 사용자 2026-11-04 "길잡이끈버프 반자동끈버프등은 빈칸에 아주작게 표시해줘 전투방해 안되게" — 전투 화면 위(top:84 금테 상자) 대신 아래 HUD 막대 맨 윗줄 빈칸(영웅 이름과 EGO 준비 사이)에 테두리 없는 10px 반투명 글씨로. 짧은 문구. */if(text===lastText)return;lastText=text;
 if(!el){el=document.createElement('div');el.id='manualBonusR274';el.setAttribute('aria-live','polite');el.style.cssText='position:absolute;left:50%;top:2px;transform:translateX(-50%);z-index:3;pointer-events:none;padding:0 4px;background:none;border:0;color:#e9d3a6;opacity:.62;font:500 10px/1.25 serif;letter-spacing:.02em;text-shadow:0 1px 2px #000;white-space:nowrap;max-width:44%;overflow:hidden;text-overflow:ellipsis';
  const host=document.querySelector('footer')||document.body;try{if(host!==document.body&&getComputedStyle(host).position==='static')host.style.position='relative';}catch(_){}if(host===document.body){el.style.position='fixed';el.style.top='auto';el.style.bottom='2px';}host&&host.appendChild(el);}
 el.textContent=text;el.style.display=text?'block':'none';}
function set(v){on=!!v;try{localStorage.setItem(KEY,on?'1':'0');}catch(_){}if(!on){st.ego=[];st.dodge=[];st.parryUntil=-1;flow()?.reset();}hud();return on;}
window.__STORYWORLD_MANUAL_R274__=Object.freeze({revision:REV,set,enabled:()=>on,inCombat,damageMult,statMult,hasteMult,parryActive,
 state:()=>({on,manual:manual(),autoOff:autoOff(),guideOff:guideOff(),inCombat:inCombat(),ego:st.ego.length,dodge:st.dodge.length,parry:parryActive(),damageMult:damageMult(),statMult:statMult()}),
 stats:()=>({...stats,lastError}),constants:{DMG,EGO,DODGE,PARRY,DUR,MAXST,RANGE,CD_CAP,MOVE_CAP,DR_FLOOR}});
})();
