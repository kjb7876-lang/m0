// R3400 — 스토리 모드 '헬'(사용자 2026-12-28 "스토리모드 난이도 헬모드도 만들어줘 하드 난이도 3배 보상도 3배 비례하도록",
//  이어서 "훨씬어렵게해 거의 자아정화도90프로넘어야 해볼만하게 엔드컨텐츠임").
//  ① 숫자의 바탕은 하드의 3배: 적 체력·받는 피해·포인트(R63 표 TIERS.hell), 보스 체력(R170 HELL_BOSS), 다시 깨기 보상(R3355), 상자·조각(R103·R511).
//  ② 권장 자아 회복도 90%(R2100 REC.hell). 레벨이 높으면 회복도가 낮아도 밀어붙일 수 있으므로 여기서 회복도를 벽으로 세운다:
//     · 모자란 만큼 주는 피해가 줄고 받는 피해가 는다(short). 90% 부터는 줄지 않는다.
//     · 보스·중간보스는 1초에 깎이는 양에 끝이 있고(CAP), 그 끝도 회복도를 따라 움직인다. 무한생존 보스(R960·R2100)와 같은 생각이다.
//       광폭화한 보스는 초당 0.3% 아문다(R205) → 회복도가 많이 모자라면 아무는 것을 거의 이기지 못한다.
//     · 들어가는 것은 막지 않는다.
//  ③ 난이도는 적을 한 번이라도 친 것 가운데 가장 낮은 것으로 친다: 쉽게 싸우다 마지막에 헬로 바꾸면 헬 보상이 아니다(첫 클리어. 다시 깨기는 R3356 이 이미 그렇게 한다).
//  ④ 헬로 진짜 깬 순간은 여기 한 곳에서 한 번만 알린다: onClear(fn) 또는 창 이벤트 'r3400:hell-clear'.
//     detail {id, layer, replay, cheat, bosses:[{id,name,boss}], recovery, hero, level}. 져야 끝나는 싸움(last301·hando01)·EGO 방문·무한생존·탑에서는 알리지 않는다.
//  끄기는 없다(난이도이므로). 점검 window.__STORYWORLD_STORY_HELL_R3400__.
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_STORY_HELL_R3400__)return;
const REV='R3400-story-hell-1',NEED=90,POWER=3,HARM=12,CAP=.011,STEEP=35,BITE=12,RANK=Object.freeze(['easy','normal','hard','hell']);
const LOST=new Set(['last301','hando01']);
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={hits:0,capped:0,hurts:0,clears:0,lowered:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const SR=()=>window.__STORYWORLD_SELF_RECOVERY_R2100__;

// ── 규칙(순수 함수) ── p = 자아 회복도(0~100)
const pct=p=>typeof p==='number'&&p>0?Math.min(100,p):0,ratio=p=>(1+pct(p)/100)/(1+NEED/100);
const short=p=>Math.pow(Math.min(1,ratio(p)),POWER);          /* 주는 피해에 곱한다: 90% 부터 1 */
const harm=p=>1/Math.pow(ratio(p),ratio(p)>=1?4:HARM);         /* 받는 피해에 곱한다: 90% 에서 1, 85% 1.4, 75% 2.7, 100% 면 0.81 */
const bite=(p,big)=>harm(p)*(big?BITE:1);                       /* 보스·중간보스가 치는 것은 거기에 BITE 를 더 곱한다. 일반 몹은 무리라서 3배 그대로 */
const capOf=(p,n=1)=>CAP*Math.pow(ratio(p),ratio(p)>=1?3:STEEP)*Math.max(1,n);/* 보스 하나가 1초에 잃을 수 있는 최대 체력의 몫. n = 함께 나와 있는 보스 수 */
const rankOf=t=>RANK.indexOf(t),lower=(a,b)=>rankOf(b)<0?a:rankOf(a)<0||rankOf(b)<rankOf(a)?b:a;

// ── 여기가 헬인가 ──
const major=e=>!!(e&&(e.boss||e.midboss||e.persona||e.cosmic||e.trial||e.wardChampionR81));
const story=r=>!!r&&!r.survivalR600&&!r.towerR1431&&!r.egoVisitId151&&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active()===true,false)&&!G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const hell=(r=G(()=>room,null))=>!!r&&r.difficultyR63==='hell'&&story(r);
/* 회복도를 끈 사람에게는 벽도 없다 */let on={at:NaN,v:true};const wall=()=>{const t=G(()=>time,0);if(on.at!==t)on={at:t,v:G(()=>SR().inspect().prefs.on,true)!==false};return on.v;};
const rec=src=>wall()?G(()=>SR().of(src),0):NEED;

// ── 이 맵에서 적을 친 난이도 가운데 가장 낮은 것 ──
const lows=new WeakMap();
function touch(r){if(!r||!story(r))return;const t=r.difficultyR63,l=lows.get(r);if(rankOf(t)<0)return;const v=l?lower(l,t):t;if(v!==l){if(l)stats.lowered++;lows.set(r,v);}}
const lowOf=r=>lows.get(r)||r?.difficultyR63||'normal';
/* 첫 클리어 포인트(R71)가 묻는다: 이 맵의 난이도가 헬이면 정말로 헬로 싸웠는지 */
const paid=(id,l)=>{const r=G(()=>world[layerKey(id,l)],null)||G(()=>room,null);return r&&r.id===id?lower(r.difficultyR63,lowOf(r)):null;};

// ── 보스가 1초에 잃는 양 ── 때리는 동안만 체력을 지켜본다(저장·정규화·되돌리기가 체력을 다시 쓰는 길은 건드리지 않는다)
const spent=new WeakMap();let watching=null;
function capped(e,fn,src){if(watching===e)return fn();
 const n=G(()=>room.enemies.reduce((k,o)=>k+(major(o)&&o.hp>0&&o.spawnState!=='hidden'?1:0),0),1),t=G(()=>time,0),list=(spent.get(e)||[]).filter(x=>x.t>t-1&&x.t<=t);
 let v=+e.hp,left=Math.max(0,capOf(G(()=>wall()?SR().party():NEED,NEED),n)*(e.maxHp>0?e.maxHp:v)-list.reduce((s,x)=>s+x.d,0)),used=0;const prev=watching;watching=e;
 Object.defineProperty(e,'hp',{configurable:true,enumerable:true,get(){return v;},set(x){x=+x;if(!Number.isFinite(x))return;if(x>=v||v-x<=1e-6){v=x;return;}const want=v-x,d=Math.min(want,left);if(d<want)stats.capped++;left-=d;used+=d;v=want-d<1e-6?x:v-d;}});
 try{return fn();}finally{watching=prev;if(e.deadRecorded)v=0;Object.defineProperty(e,'hp',{configurable:true,enumerable:true,writable:true,value:v});if(used>0)list.push({t,d:used});spent.set(e,list);}}

/* 나를 친 것이 누구인가: 적 자신, 또는 탄·장판의 주인 */
function biter(src){const L=G(()=>room.enemies,[])||[];if(!src)return null;if(L.includes(src))return src;const o=src.owner??src.attacker??src.enemy;if(o&&typeof o==='object')return o;const id=typeof o==='string'?o:src.ownerId??src.enemyId??src.id;return L.find(e=>e.id===id)||null;}
const KILLS=new Set(window.__STORYWORLD_STORY_HALF_DMG_R1225__?.INSTAKILL||[]);
if(typeof hitEnemy==='function'){const base=hitEnemy,w=function(e,v,src,...a){const r=G(()=>room,null);
  try{if(e&&e.hp>0&&Number.isFinite(v)&&v>0&&r){if(r.difficultyR63!==lows.get(r))touch(r);
   if(hell(r)){stats.hits++;const m=major(e);if(!(!m&&v>=e.hp&&KILLS.has(String(src?.kind||''))))v*=short(rec(src));
    if(m)return capped(e,()=>base.call(this,e,v,src,...a),src);}}}catch(err){fail(err);}
  return base.call(this,e,v,src,...a);};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hitEnemy=w;}
if(typeof hurt==='function'){const base=hurt;hurt=function(v,src,...a){
  try{if(Number.isFinite(v)&&v>0&&hell()&&G(()=>window.__STORYWORLD_CAMPAIGN_R63R1__.incomingDamageFactor(src,'hell'),1)!==1){stats.hurts++;v*=bite(rec(),major(biter(src)));}}catch(err){fail(err);}
  return base.call(this,v,src,...a);};}

// ── 헬로 깬 순간 ──
const listeners=new Set();
function announce(d){stats.clears++;for(const f of listeners)try{f(d);}catch(err){fail(err);}G(()=>window.dispatchEvent(new CustomEvent('r3400:hell-clear',{detail:d})));}
if(typeof completeRegion==='function'){const base=completeRegion;completeRegion=function(id,...a){
  const r=G(()=>room,null),l=G(()=>layer,'STORY'),was=G(()=>progress[l][id]===true,true),replay=G(()=>window.__STORYWORLD_MEMORY_REPLAY_R3355__.inspect().live===id,false),tier=replay?lower(G(()=>window.__STORYWORLD_MEMORY_REPLAY_R3355__.inspect().tier,'hell'),lowOf(r)):lowOf(r);
  const out=base.call(this,id,...a);
  try{if(!was&&r&&r.id===id&&story(r)&&r.difficultyR63==='hell'&&tier==='hell'&&!LOST.has(id)&&progress[l][id]===true)
   announce(Object.freeze({id,layer:l,replay,cheat:G(()=>window.__STORYWORLD_CHEAT777__.active()===true,false),bosses:Object.freeze((r.enemies||[]).filter(e=>(e.boss||e.midboss)&&(e.deadRecorded||!(e.hp>0))).map(e=>Object.freeze({id:e.nativeId||e.id,name:e.name||'',boss:!!e.boss}))),recovery:G(()=>SR().value(),0),hero:G(()=>player.hero,''),level:G(()=>player.level,1)}));}catch(err){fail(err);}
  return out;};}

// ── 저장 ── 하던 맵의 가장 낮은 난이도(헬로 바꿔 둔 맵만)
if(typeof serializeSave==='function'){const base=serializeSave;serializeSave=function(...a){const d=base.apply(this,a);
  try{const m={};for(const [k,r] of Object.entries(G(()=>world,{})||{}))if(r?.difficultyR63==='hell'&&rankOf(lows.get(r))>=0&&lows.get(r)!=='hell')m[k]=lows.get(r);if(d&&Object.keys(m).length)d.storyHellR3400={version:1,low:m};}catch(err){fail(err);}return d;};}
if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(raw,...a){const out=await base.apply(this,[raw,...a]);
  try{const s=raw?.storyHellR3400;if(out!==false&&s?.version===1&&s.low&&typeof s.low==='object')for(const [k,t] of Object.entries(s.low).slice(0,200)){const r=G(()=>world[k],null);if(r&&rankOf(t)>=0)lows.set(r,t);}}catch(err){fail(err);}return out;};}

// ── 들어설 때 한 번 ──
let told=null;
if(typeof tick==='function'){const base=tick;tick=function(...a){const out=base.apply(this,a);
  try{const r=room;if(r&&r!==told&&r.difficultyR63==='hell'&&!loading&&!modal&&!storyScene&&hell(r)&&r.enemies?.length){told=r;const v=wall()?SR().value():NEED;if(v<NEED&&!progress[layer]?.[r.id])toast('헬 · 권장 자아 회복도 '+NEED+'% (지금 '+SR().pure.show(v)+'%)\n모자란 만큼 적이 더 단단하고 더 아프게 칩니다.',4);}}catch(err){fail(err);}return out;};}

window.__STORYWORLD_STORY_HELL_R3400__=Object.freeze({revision:REV,active:()=>hell(),paid,onClear(f){if(typeof f!=='function')return()=>{};listeners.add(f);return()=>listeners.delete(f);},
 pure:Object.freeze({NEED,CAP,BITE,short,harm,bite,capOf,lower}),inspect:()=>({revision:REV,hell:hell(),low:G(()=>lowOf(room),null),stats:{...stats},lastError})});
})();
