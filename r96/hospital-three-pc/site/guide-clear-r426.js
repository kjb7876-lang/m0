// R426 — 길잡이(자동 진행) 중 적이 보이면 확실히 처리하고 다음으로 이동(사용자 2026-11-08 "모든 길잡이 진행중에 적이보이면 적을확실하게 처리하고 다음 이동을하도록").
//  원인: 엔진 R75 길잡이(guideStep)는 지역 단계가 '집결/보스(room.engaged)'이거나 선행 조건이 남았을 때만 적을 목표로 삼고,
//   그 밖에는 눈앞에 적이 있어도 제단·포탈·문(R272·R222·R365·R261 등 덧붙인 목표)으로 걸어간다. R390 으로 적은 끝까지 쫓아오지만
//   영웅은 공격 명령(command/target)을 받지 못해 적을 끌고 다니거나 다음 지역으로 넘어갔다.
//  고침: 길잡이가 켜져 있으면 차례마다 '보이는 적'을 먼저 고른다 —
//   ① 이미 잡고 있던 적(살아 있으면 끝까지), ② 10칸 안·시야가 트인 적, ③ R390 이 '영웅을 발견했다'고 표시한 16칸 안의 적.
//   고른 적이 있으면 엔진과 같은 방식(command=target=적 id)으로 공격 명령만 주고 원래 길잡이 목표(이동)는 이번 차례 건너뛴다.
//   적이 없으면 원래 길잡이가 그대로 움직인다. 엔진 liveEnemies()(보스는 room.engaged 때만)와 숨은(hidden) 몹 규칙은 그대로 따른다.
//  막힘 방지: 같은 적을 8초 동안 다가가지도 깎지도 못하면 그 적은 15초 쉬고(벽 너머·닿을 수 없는 자리) 길잡이를 이어 간다.
//  끄기: localStorage storyworld.r426.clear = {"on":false}. 손으로 움직이면 엔진이 길잡이를 끄므로 이 오버레이도 쉰다.
(()=>{'use strict';
if(window.__STORYWORLD_GUIDE_CLEAR_R426__)return;
const REV='R426-clear-4',KEY='storyworld.r426.clear',SIGHT=10,CHASE=16,STALL=8,REST=15,EVERY=.25,CALM=2.5;
const stats={picks:0,kept:0,gaveUp:0,passes:0,yields:0,menuToggles:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')prefs={...prefs,...s};}catch(_){}
function set(p){prefs={...prefs,...(p||{})};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}
const visible=e=>!!e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='hidden'&&e.spawnState!=='dead'&&!e.ally&&!e.friendly;
// 순수 판단(QA 가 CPU 에서 부른다). rows=후보 적, me=영웅 위치, o={focusId,banned(Set),los(e),engaged(e),dist(a,b)}
function pick(rows,me,o={}){const dist=o.dist||((a,b)=>Math.hypot(a.x-b.x,a.y-b.y)),banned=o.banned||new Set(),max=o.max||Infinity;
 const ok=(rows||[]).filter(e=>visible(e)&&!banned.has(e.id)&&dist(me,e)<=max);
 const kept=o.focusId!=null&&ok.find(e=>e.id===o.focusId);if(kept)return{enemy:kept,why:'kept'};
 let best=null,bd=Infinity,why=null;
 for(const e of ok){const d=dist(me,e);let w=null;
  if(d<=SIGHT&&(o.los?o.los(e):true))w='sight';else if(d<=CHASE&&o.engaged&&o.engaged(e))w='engaged';
  if(w&&d<bd){best=e;bd=d;why=w;}}
 return best?{enemy:best,why}:null;}
// R801(사몽·사몽역행 헤드리스 실플레이 순회): 구역 안에서 몹이 영웅 둘레 8~14칸에 계속 생겨, 처치 수를 채운 뒤 단서만 남은 구역·탐색·미로·문이 열린 구역에서도
//  길잡이가 10칸 시야의 몹만 쫓느라 단서·문에 가지 못했다(RA-3·RB-2 처치 66/66 단서 0, P-3·P-4·S01-3 문 열린 채 30초+).
//  그런 '목표만 남은' 순간에는 붙어 싸우는 2.5칸(CALM) 안의 적만 먼저 처리하고 나머지는 길잡이 이동에 맡긴다.
//  처치 수가 남은 구역·광장(B)·코어(D)·호위(G)·물결(H)·탑(F)·버티기·이끄는 적이 산 구역·사몽 밖은 예전 그대로.
function calm(){const x=G(()=>room?.samongR103,null);if(!x||!x.zone)return false;if(x.portal)return true;
 const z=G(()=>window.__STORYWORLD_SAMONG_ZONES_R115__?.zone?.(x.zone),null);if(!z)return false;
 if(z.kind==='maze'||z.kind==='explore')return true;
 // R803: 처치 수를 채운 탑(F)·이끄는 적 구역도 CALM — 남은 목표인 조각 탑·이끄는 적은 goal() 로 거리와 상관없이 고른다
 //  (S-03~S-07 순회: F 구역이 '조각 3/6'·이끄는 적 구역(S06-18, 적 지휘 기체 40칸 밖)이 '단서 1/2'에서 몇 분씩 멈췄다).
 if(z.kind!=='combat'||(z.mode&&z.mode!=='F'))return false;const g=z.goal||{};if(g.hold||!g.kills)return false;
 return G(()=>window.__STORYWORLD_SAMONG_R103__?.state?.()?.kills,0)>=g.kills;}
function goal(e){const x=G(()=>room?.samongR103,null);if(!e||!x||!x.zone||x.portal)return false;if(x.leadId&&e.id===x.leadId)return true;
 if(!e.r170Tower)return false;const z=G(()=>window.__STORYWORLD_SAMONG_ZONES_R115__?.zone?.(x.zone),null);return z?.mode==='F';}
// R1132d(2026-11-18 이어 하기 재검증 cult04 3/4판): 닫힌 문(door-2) 너머에서 영웅을 본(R390 engaged) 몹이 셋 넘으면, 시야 없는 'engaged' 몹을
//  8초 쫓다 15초 쉬게 해도 셋이 번갈아 뽑혀(8×3>15) 영웅이 문 앞에 서서 끝없이 멈췄다(제단 준비·bossReady 인데 보스를 못 부름).
//  시야가 없는 'engaged' 몹은 길(findPath)이 닿을 때만 고른다. 길 검사는 몹마다 2초에 한 번(실패 길찾기 비용). 시야가 트인 몹·원래 규칙은 그대로.
const reachAt=new Map();
function reach(e){const t=now(),c=reachAt.get(e.id);if(c&&t-c.at>=0&&t-c.at<2)return c.ok;let ok=true;
 try{ok=distance(player,e)<1.2||typeof findPath!=='function'||!!findPath(player,e,room,.31)?.length;}catch(_){ok=true;}
 if(!ok)stats.unreachable=(stats.unreachable||0)+1;reachAt.set(e.id,{at:t,ok});return ok;}
// R1565(2026-12-22 실플레이, 사몽 P-2): 광장(B)·정화의 코어(D)는 몹이 끝없이 생긴다. 처치 수를 채워도 이끄는 적·보스격이 살아 있으면 문이 안 열리는데
//  영웅 둘레의 몹만 쫓아 끝나지 않았다 → 그때는 문을 막는 그 적을 거리와 상관없이 먼저 고른다(닿지 못하면 아래 STALL 규칙대로 잠시 쉰다).
function holder(){const x=G(()=>room?.samongR103,null);if(!x||!x.zone||x.portal)return null;const z=G(()=>window.__STORYWORLD_SAMONG_ZONES_R115__?.zone?.(x.zone),null);
 if(!z||z.kind!=='combat'||(z.mode!=='B'&&z.mode!=='D')||!z.goal?.kills||G(()=>window.__STORYWORLD_SAMONG_R103__?.state?.()?.kills,0)<z.goal.kills)return null;
 return e=>x.leadId!=null&&e.id===x.leadId||x.r170Boss!=null&&e.id===x.r170Boss;}
let setAt=-1e9,focus=null,focusSince=0,bestD=Infinity,bestHp=Infinity,nextAt=0,lastRoom=null;const banned=new Map();
const now=()=>G(()=>time,0);
function bannedSet(t){for(const [id,until] of banned)if(until<=t)banned.delete(id);return new Set(banned.keys());}
function choose(){const t=now();if(G(()=>room,null)!==lastRoom){lastRoom=G(()=>room,null);focus=null;banned.clear();reachAt.clear();}
 const rows=G(()=>liveEnemies(),[])||[],chase=window.__STORYWORLD_AGGRO_CHASE_R390__;
 const max=calm()?CALM:Infinity;stats.calm=max<Infinity;
 const bs=bannedSet(t);let r=pick(rows,player,{max,focusId:focus?.id,banned:bs,dist:(a,b)=>distance(a,b),los:e=>G(()=>clearLine(player,e),false),engaged:e=>G(()=>chase?.engaged?.(e)===true,false)&&reach(e)});
 const hold=holder();if(hold){let bd=Infinity;for(const e of rows)if(visible(e)&&!bs.has(e.id)&&hold(e)){const d=distance(player,e);if(d<bd){bd=d;r={enemy:e,why:'door'};}}if(bd<Infinity)stats.doors=(stats.doors||0)+1;}
 if(!r&&stats.calm){let bd=Infinity;for(const e of rows)if(visible(e)&&!bs.has(e.id)&&goal(e)){const d=distance(player,e);if(d<bd){bd=d;r={enemy:e,why:'goal'};}}if(r)stats.goals=(stats.goals||0)+1;}
 if(!r){focus=null;return null;}
 const e=r.enemy,d=distance(player,e);
 if(focus!==e){focus=e;focusSince=t;bestD=d;bestHp=e.hp;stats.picks++;}
 else{stats.kept++;if(d<bestD-.3||e.hp<bestHp-1e-6){bestD=Math.min(bestD,d);bestHp=Math.min(bestHp,e.hp);focusSince=t;}
  else if(t-focusSince>STALL){banned.set(e.id,t+REST);stats.gaveUp++;focus=null;return choose();}}
 return e;}
try{if(typeof guideStep==='function'){const base=guideStep;guideStep=function(dt,...a){
  try{if(prefs.on&&guide&&!modal&&!loading&&player&&player.hp>0&&window.__STORYWORLD_COOP_SIM_R62__?.mode?.()!=='guest'){
   const t=now();
   // R115 반자동 비켜서기(예고 장판 피하기·원거리 물러서기)는 command 를 비우고 한 걸음 길만 둔다 — 그 걸음은 끝까지 걷게 둔다.
   if(focus&&command!==focus.id&&Array.isArray(route)&&route.length===1&&t-setAt<1.2){stats.yields++;return;}
   if(focus&&t<nextAt&&visible(focus)&&G(()=>liveEnemies().includes(focus),false)&&(!stats.calm||distance(player,focus)<=CALM||goal(focus))){command=focus.id;target=focus.id;setAt=t;return;}
   nextAt=t+EVERY;const e=choose();if(e){command=e.id;target=e.id;setAt=t;return;}stats.passes++;}}catch(err){fail(err);}
  return base.call(this,dt,...a);};}}catch(e){fail(e);}
// ── 기본 메뉴에 '영화 길잡이 모드' 단추(사용자 2026-11-08 "기본메뉴에 영화길잡이모드ui도 나오게") ──
//  메뉴 '진행' 묶음의 길잡이 단추 바로 뒤에 둔다(R339 묶음 메뉴가 다시 짜도 묶음 안에 있으면 그대로 둔다). 설정 창의 영화 모드 줄과 같은 스위치(R370 set).
const cine=()=>window.__STORYWORLD_CINEMA_MODE_R370__||null,cineOn=()=>G(()=>cine()?.prefs?.().on===true,false);
function menuButton(){try{const C=cine();if(!C||typeof document==='undefined')return null;const panel=document.getElementById('panel');if(!panel||!panel.querySelector('#menuClose'))return null;
 let b=document.getElementById('menuCinemaR426');
 if(!b){b=document.createElement('button');b.id='menuCinemaR426';b.type='button';b.addEventListener('click',()=>{try{const on=!cineOn();C.set({on});stats.menuToggles++;
   try{if(typeof closePanel==='function')closePanel();}catch(_){}try{if(typeof toast==='function')toast('영화 길잡이 모드 '+(on?'켬 · 길잡이가 서사를 들려주며 진행합니다':'끔'),2.2);}catch(_){}}catch(e){fail(e);}});}
 b.textContent='영화 길잡이 모드 '+(cineOn()?'끄기':'켜기');
 const g=document.getElementById('menuGuide');if(g&&g.nextElementSibling!==b)g.insertAdjacentElement('afterend',b);else if(!g&&!b.isConnected)panel.querySelector('.actions')?.appendChild(b);
 return b;}catch(e){fail(e);return null;}}
try{if(typeof showMenu==='function'){const base=showMenu;showMenu=function(...a){const r=base.apply(this,a);menuButton();try{setTimeout(menuButton,80);setTimeout(menuButton,400);}catch(_){}return r;};}}catch(e){fail(e);}
window.__STORYWORLD_GUIDE_CLEAR_R426__=Object.freeze({menuButton,revision:REV,SIGHT,CHASE,STALL,REST,CALM,calm,goal,set,pick,visible,
 inspect:()=>({revision:REV,prefs:{...prefs},focus:focus?.id??null,banned:[...banned.keys()],stats:{...stats},lastError})});
})();
