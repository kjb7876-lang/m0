/* R3740 몹은 적게, 하나하나는 또렷하게 — 시험 지역 하나(dist04 '시체들이 되살아난 밤')
 * 사용자 2026-12-30 "몹들도 체력을 올리고 숫자를 줄이고 퀄리티를 올리는 방향으로 가야하나" → "응 그방식대로".
 *   ① 분대(R373)를 여섯에서 넷으로: 우두머리와, 종류마다 첫 몹(R78·R86 의 기준)은 반드시 남기고 복제·증원부터 뺀다. 늘 같은 몹이 남는다.
 *   ② 남은 몹은 받는 피해를 나눠 조금 더 버틴다(R1520 과 같은 길, 체력 숫자·저장은 그대로). 분대 하나를 잡는 데 드는 피해 합계는 예전보다 조금 적다.
 *   ③ 보상 합계는 그대로: 빠진 몹의 경험치·공명·스킬포인트 굴림을 우두머리가 물려받는다. 굴림은 빠진 몹의 번호로 하므로 확률도 결과도 예전과 같다.
 *   ④ 휘청: 준비 중에 짧은 사이 크게 맞으면 공격이 끊기고 잠깐 무너진다(R1685·R2130 의 '빈틈'을 그대로 쓴다). 이미 내리친 공격은 끊기지 않고, 한 번 휘청인 뒤에는 한동안 버틴다.
 *   ⑤ 우두머리의 두 박: 길게 벼른 한 방 뒤에 짧게 한 번 더. 보통 몹의 벼름도 조금 길어 읽기 쉽다. 바닥 표시는 없다(몸빛 R3580 과 몸짓 R1685 가 알린다).
 *  본편 혼자 하기만. 보스·중간보스·지역 지킴이·사몽·무한생존·탑·함께하기는 그대로. 다른 지역으로 넓힐 때는 ZONES 에 한 줄.
 *  끄기: localStorage storyworld.r3740.density {"on":false} (수는 지역을 새로 만들 때 바뀐다). 검사 qa/r3740. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_DENSITY_R3740__)return;
const REV='R3740-mob-density-1',KEY='storyworld.r3740.density';
/* keep 분대에 남길 수, tough 보통 몹·lead 우두머리가 버티는 배수, wind 보통 몹의 벼름 배수 */
const ZONES=Object.freeze({dist04:Object.freeze({keep:4,tough:1.35,lead:1.15,wind:1.15})});
const STAGGER=Object.freeze({share:.22,within:1.3,open:.75,again:3.2,cd:.35}),BEAT=Object.freeze({slow:1.5,quick:.75,gap:.12,forget:4});
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={rooms:0,removed:0,hits:0,staggers:0,slow:0,quick:0,inherited:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,T=()=>G(()=>fin(time)?time:0,0);
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off');return !m||m==='off';};
const planOf=r=>prefs.on&&r&&r.layer==='STORY'&&!r.samongR103&&!r.survivalR600&&!r.towerR1431&&solo()&&!window.__STORYWORLD_R81_EGO_BUILD__?ZONES[r.id]||null:null;
const plain=e=>!!e&&!(e.boss||e.midboss||e.wardChampionR81||e.persona||e.trial||e.cosmic||e.r61Summoned||e.r61Clone);
const mine=e=>plain(e)&&!!e.squadR373;

// ① 솎기
function thin(r){const z=planOf(r);if(!z||!Array.isArray(r.enemies)||r.r3740Thinned)return r;r.r3740Thinned=true;
 try{const first=new Set(),seen=new Set(),by=new Map(),out=new Set();
  for(const e of r.enemies)if(plain(e)&&e.nativeId&&!seen.has(e.nativeId)){seen.add(e.nativeId);first.add(e);}
  for(const e of r.enemies)if(mine(e)&&e.hp>0){if(!by.has(e.squadR373))by.set(e.squadR373,[]);by.get(e.squadR373).push(e);}
  for(const L of by.values()){const boss=L.find(e=>e.squadLeaderR373);if(!boss||L.length<=z.keep)continue;
   const rank=e=>(e.r373Clone?0:/증원|추격대/.test(String(e.r373Name||e.name))?1:2),go=L.filter(e=>e!==boss&&!first.has(e)).sort((a,b)=>rank(a)-rank(b)||(b.r373Slot-a.r373Slot)||(String(a.id)<String(b.id)?-1:1)).slice(0,L.length-z.keep);
   if(!go.length)continue;boss.r3740Heirs=go.map(e=>e.id);for(const e of go)out.add(e);}
  if(out.size){r.enemies=r.enemies.filter(e=>!out.has(e));stats.rooms++;stats.removed+=out.size;}}catch(e){fail(e);}
 return r;}
/* 부르는 곳은 mob-squads-r373 의 makeRoom: 분대가 정해진 바로 뒤여야 한다 */

// ③ 보상 물려받기
/* 쓰러뜨린 값으로 처음 주는 경험치·공명 한 번에만 곱한다: 같은 순간에 함께 들어오는 구역 돌파 보상까지 불어나지 않게 */
let due=null;const times=(v,k)=>{if(!due||!due[k]||!fin(v)||!(v>0))return v;due[k]=false;return v*due.n;};
if(typeof gainXP==='function'){const base=gainXP;gainXP=function(v,...a){return base.call(this,times(v,'xp'),...a);};}
if(typeof gainResonance==='function'){const base=gainResonance;gainResonance=function(v,...a){return base.call(this,times(v,'res'),...a);};}
if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){const r=G(()=>room,null),heirs=e&&!e.deadRecorded&&Array.isArray(e.r3740Heirs)?e.r3740Heirs.filter(id=>!r?.defeatedActorIds?.has?.(id)):[];if(!heirs.length)return base.apply(this,[e,...a]);
 const keep=due;let out;due={n:1+heirs.length,xp:true,res:true};try{out=base.apply(this,[e,...a]);}finally{due=keep;}
 if(e.deadRecorded&&r)try{const P=window.__STORYWORLD_PROGRESSION_R71__;for(const id of heirs){P?.recordPointDrop?.({id,nativeId:e.nativeId,x:e.x,y:e.y,difficultyMapR63:e.difficultyMapR63},r);r.defeatedActorIds?.add?.(id);stats.inherited++;}if(r===G(()=>room,null))P?.syncPointDrops?.(r);}catch(err){fail(err);}
 return out;};}

// ② 버팀 · ④ 휘청
const KILLS=new Set(G(()=>window.__STORYWORLD_STORY_HALF_DMG_R1225__.INSTAKILL,[])),M=new WeakMap(),mem=e=>{let m=M.get(e);if(!m)M.set(e,m={from:-9,sum:0,last:-99,open:0,n:0,at:-99,atk:null});return m;};
const windOf=a=>fin(a?.castWindup150)?a.castWindup150:+a?.shape154?.windup||0;
function shake(e,lost){const t=T(),m=mem(e);if(t-m.from>STAGGER.within||t<m.from){m.from=t;m.sum=0;}m.sum+=lost;
 const a=e.attack;if(m.sum<e.maxHp*STAGGER.share||!a||a.storyWorldPose5||a.committed||!(a.elapsed<windOf(a))||t-m.last<STAGGER.again&&t>=m.last)return;
 m.last=t;m.sum=0;m.open=t+STAGGER.open;m.n=0;m.atk=null;e.attack=null;e.state='idle';e.cd=Math.max(+e.cd||0,STAGGER.open+STAGGER.cd);stats.staggers++;}
if(typeof hitEnemy==='function'){const base=hitEnemy;const w=function(e,value,source,...a){const z=mine(e)?planOf(G(()=>room,null)):null;if(!z)return base.call(this,e,value,source,...a);
  if(fin(value)&&value>0&&!(value>=e.hp&&KILLS.has(String(source?.kind||''))))value/=e.squadLeaderR373?z.lead:z.tough;
  const hp=e.hp,out=base.call(this,e,value,source,...a);stats.hits++;if(e.hp>0&&e.hp<hp)try{shake(e,hp-e.hp);}catch(err){fail(err);}return out;};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hitEnemy=w;}
/* 무너진 동안은 영웅 쪽 연출이 여는 빈틈과 같은 창구로 알린다: 차례(R1685)가 공격을 막고 무너진 몸짓을 그린다 */
{const A=window.__STORYWORLD_ACTION_R2130__;if(typeof A?.opening==='function')window.__STORYWORLD_ACTION_R2130__=Object.freeze({...A,opening(e){const v=A.opening(e),m=e&&typeof e==='object'?M.get(e):null,l=m&&prefs.on&&e.hp>0?m.open-T():0;return l>0&&l<=STAGGER.open?Math.max(+v||0,l):v;}});}

// ⑤ 박자
function beat(lead,n,z=ZONES.dist04){return lead?n%2?BEAT.quick:BEAT.slow:z.wind;}
function rhythm(){const r=G(()=>room,null),z=planOf(r);if(!z)return;const t=T();for(const e of r.enemies){if(!(e.hp>0)||!mine(e))continue;const a=e.attack,m=mem(e);
  if(a){if(m.atk===a||a.storyWorldPose5||a.committed||!(a.shape154?.windup>0)||fin(a.castWindup150))continue;m.atk=a;const chief=!!e.squadLeaderR373;if(t-m.at>BEAT.forget||t<m.at)m.n=0;const k=beat(chief,m.n,z);m.n++;m.at=t;m.slow=chief&&k===BEAT.slow;a.castWindup150=a.shape154.windup*k;if(chief)stats[m.slow?'slow':'quick']++;}
  else if(m.atk){m.atk=null;m.at=t;if(m.slow&&m.open<=t){m.slow=false;e.cd=Math.min(+e.cd||0,BEAT.gap);}}}}
if(typeof tickEnemies==='function'){const base=tickEnemies;const w=function(...a){const out=base.apply(this,a);try{rhythm();}catch(e){fail(e);}return out;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}tickEnemies=w;}

function set(p={}){if(typeof p.on==='boolean')prefs.on=p.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_MOB_DENSITY_R3740__=Object.freeze({revision:REV,KEY,ZONES,set,thin,stats:()=>({...stats}),pure:Object.freeze({beat,STAGGER,BEAT}),inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();
