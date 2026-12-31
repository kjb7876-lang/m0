// SW-R1482 – 무한생존 성유물(뽑기·조합·분해) · 장착 오라 · 히든 각성 · 히든 보스 · 최종 결전(재생 오벨리스크 → 안전지대 → 폭딜).
// 혼자 하기 무한생존 본진에서만 돈다(함께 하기·일기토·무한의 탑 안에서는 꺼짐). 화폐는 기존 정화 결정(R720) 하나.
// 판(런) 동안만 남는다: 저장 슬롯·이야기 진행·지역/보스 설정은 쓰지 않는다. 새 지역 이름·보스 설정·대사는 만들지 않는다
//   (히든 보스 = 지금 장의 원래 보스, 최종 결전 보스 = 동쪽 문 마지막 상대(R1430 EAST 끝)의 원래 보스, 이름은 원래 이름 앞에 표시만 붙인다).
// 그림: 오라·장판·오벨리스크는 이미 있는 그린 그림(VFX·PROPS)을 쓴다. 안전지대 테두리 선·연결선만 임시 코드 그림 — Dots 시트가 오면 바꾼다.
// 끄기: localStorage 'storyworld.r1482.relic' = {"on":false}
// R1483 손질: 흡혈 한도가 초당 최대 체력 4%로 실제로 돌게 고침 · 합계 효과를 바뀐 횟수(ver)로 다시 셈 · 짝 없던 '바람결 깃'에 조합 추가 ·
//   2단계 조합이 없는 채로 3번 연속 뽑으면 다음 뽑기는 가진 조각의 짝(짝 보정) · 오라 계획을 매 장면마다 새로 만들지 않음 · 창에 조합표.
//   값(뽑기 25·조합 15/40·분해 12/30/80·각성 60·각성 조건)은 그대로.
(()=>{'use strict';
const KEY='storyworld.r1482.relic',REV='R1486-relic-7';
if(window.__STORYWORLD_SURVIVAL_RELIC_R1482__)return;
const G=(f,d)=>{try{const v=f();return v===undefined||v===null?d:v;}catch(_){return d;}};
const SV=()=>window.__STORYWORLD_SURVIVAL_R600__,HD=()=>window.__STORYWORLD_HERO_DEFENSE_R720__,T1477=()=>window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__,WG=()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__;
const stats={pity:0,auraBuilds:0,draws:0,combines:0,sells:0,wakes:0,hiddenUp:0,hiddenWon:0,finals:0,finalWon:0,finalLost:0,zones:0,zoneHits:0,errors:0};let lastError='';
const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,200);};

// ── 값(밸런스) ──
// 첫 지역 1~7물결에서 모이는 정화 결정은 대략 200(처치 1·정예 3·중간보스 12·둥지 12·사냥터 8·지역 보너스 20).
// 영웅 영입(50~)·R1477 랜덤 소환(45)과 같은 결정을 나눠 쓰므로 뽑기는 그보다 싸게, 조합은 들인 값의 일부만 더 받는다.
const COST=Object.freeze({draw:25,t2:15,t3:40,wake:60});
const REFUND=Object.freeze({1:12,2:30,3:80});
const SLOTS=6;
const REWARD=Object.freeze({hidden:80,final:200});
const WAKE=Object.freeze({lv:10,kills:3});/* 히든 각성: 2단계 이상 성유물 + (생존 Lv.10 또는 보스 처치 3회 — R1477 탑 층 + 동쪽 문 일기토) */
const CAP=Object.freeze({atk:.8,ls:.08,boss:.6,haste:.45,dodge:.2,blink:.45,dr:.35,regen:.015,hp:.4,special:.4,luck:.3});
const WAKE_BONUS=Object.freeze({atk:.2,haste:.1,dr:.08});
const FINAL=Object.freeze({obelisks:3,ringR:5.2,shieldMul:.25,regen:.015,burstSecs:10,burstMul:1.6,respawn:25,zoneEvery:15,zoneWarn:3.2,zoneR:2.3,zoneHurt:.5,hpMul:1.8,obeliskHp:.12,winWait:3.2,firstZone:9});
const HIDDEN_HP=1.5;
const PITY=3;/* 2단계 조합 없이 연속으로 뽑은 횟수가 이만큼이면 다음 한 번은 짝 조각 */
const LS_RATE=.04;/* 흡혈은 초당 최대 체력 4%까지 */

// 성유물 34종(1단계 16 · 2단계 12 · 신화 6). 계열은 오라 모양을 정한다: edge 검기 · shade 잔영 · ward 방벽 · time 시공.
const R=(id,tier,fam,name,s)=>Object.freeze({id,tier,fam,name,s:Object.freeze(s)});
const RELICS=Object.freeze([
 R('edge1',1,'edge','날 선 검기 조각',{atk:.08}),R('edge2',1,'edge','붉은 흡혈 조각',{ls:.02}),R('edge3',1,'edge','깨뜨리는 일격 조각',{boss:.1}),
 R('shade1',1,'shade','잔영의 깃',{haste:.08}),R('shade2',1,'shade','흐린 그림자 조각',{dodge:.05}),R('shade3',1,'shade','바람결 깃',{blink:.12}),
 R('ward1',1,'ward','단단한 방벽 조각',{dr:.06}),R('ward2',1,'ward','맑은 재생 조각',{regen:.004}),R('ward3',1,'ward','두툼한 생명 조각',{hp:.08}),
 R('time1',1,'time','시계바늘 조각',{blink:.08,haste:.04}),R('time2',1,'time','늦춘 초침 조각',{special:.1}),R('time3',1,'time','결정 끌림 조각',{luck:.1}),
 R('edgeA',2,'edge','피를 머금은 검기',{atk:.14,ls:.04}),R('edgeB',2,'edge','부수는 검기',{atk:.12,boss:.2}),
 R('shadeA',2,'shade','겹친 잔영',{haste:.14,dodge:.08}),R('shadeB',2,'shade','빠른 칼날',{atk:.1,haste:.12}),
 R('wardA',2,'ward','되살아나는 방벽',{dr:.1,regen:.007}),R('wardB',2,'ward','두꺼운 방벽',{dr:.08,hp:.15}),
 R('timeA',2,'time','감긴 태엽',{blink:.2,special:.16}),R('timeB',2,'time','결정 순환',{luck:.15,regen:.005}),
 R('edgeM',3,'edge','핏빛 처형의 검기',{atk:.3,ls:.06,boss:.3}),R('shadeM',3,'shade','천 겹 잔영',{haste:.3,dodge:.12,atk:.1}),
 R('wardM',3,'ward','꺼지지 않는 성벽',{dr:.2,regen:.012,hp:.25}),R('timeM',3,'time','멈춘 시계탑',{blink:.35,special:.3,luck:.25,haste:.1}),
 R('edge4',1,'edge','균열 쐐기',{boss:.07,atk:.04}),R('shade4',1,'shade','달그림자 실',{dodge:.03,haste:.04}),
 R('ward4',1,'ward','회복의 밀랍',{hp:.05,regen:.002}),R('time4',1,'time','남은 모래',{special:.07,blink:.05}),
 R('edgeC',2,'edge','균열 추적검',{boss:.16,atk:.08,dodge:.04}),R('shadeC',2,'shade','달실 매듭',{haste:.09,dodge:.07,blink:.10}),
 R('wardC',2,'ward','견딤의 밀랍인장',{hp:.13,regen:.005,dr:.05}),R('timeC',2,'time','모래 전령',{special:.14,blink:.12,haste:.06}),
 R('edgeN',3,'edge','월영 파수검',{boss:.25,atk:.20,haste:.14,dodge:.10}),R('wardN',3,'ward','영원의 밀랍시계',{hp:.22,regen:.009,dr:.09,blink:.22,special:.22})
]);
const BY=Object.freeze(Object.fromEntries(RELICS.map(r=>[r.id,r])));
// 조합 23가지: 같은 두 장이 아니라 정해진 두 장을 합친다(순서 무관).
const RECIPES=Object.freeze([['edge1','edge2','edgeA'],['edge1','edge3','edgeB'],['shade1','shade2','shadeA'],['shade1','edge1','shadeB'],['ward1','ward2','wardA'],['ward1','ward3','wardB'],['time1','time2','timeA'],['time3','ward2','timeB'],['shade3','time1','timeA'],
 ['edgeA','edgeB','edgeM'],['shadeA','shadeB','shadeM'],['wardA','wardB','wardM'],['timeA','timeB','timeM'],
 ['edge4','shade2','edgeC'],['edge4','edge3','edgeC'],['shade4','shade3','shadeC'],['shade4','shade1','shadeC'],
 ['ward4','ward1','wardC'],['ward4','ward2','wardC'],['time4','time1','timeC'],['time4','time2','timeC'],
 ['edgeC','shadeC','edgeN'],['wardC','timeC','wardN']].map(a=>Object.freeze(a)));
const T1=RELICS.filter(r=>r.tier===1).map(r=>r.id);
const STAT_NAME=Object.freeze({atk:'공격력',ls:'흡혈',boss:'보스 피해',haste:'공격 속도',dodge:'회피',blink:'블링크 재사용',dr:'받는 피해 감소',regen:'초당 회복',hp:'최대 체력',special:'특수기 재사용',luck:'처치 시 결정 +1 확률'});
const pct=v=>Math.round(v*1000)/10;
function describe(s){return Object.keys(s).map(k=>STAT_NAME[k]+' '+(k==='regen'?pct(s[k])+'%':(k==='blink'||k==='special'||k==='dr'?'-':'+')+pct(s[k])+'%')).join(' · ');}
function sumStats(ids,awake){const o={};for(const id of ids||[]){const r=BY[id];if(!r)continue;for(const k in r.s)o[k]=(o[k]||0)+r.s[k];}
 if(awake)for(const k in WAKE_BONUS)o[k]=(o[k]||0)+WAKE_BONUS[k];for(const k in o)o[k]=Math.min(CAP[k],o[k]);return o;}
function recipeFor(ids,k){const r=RECIPES[k];if(!r)return null;const a=ids.indexOf(r[0]);if(a<0)return null;const b=ids.findIndex((x,i)=>x===r[1]&&i!==a);if(b<0)return null;return {a,b,out:r[2],cost:BY[r[2]].tier===3?COST.t3:COST.t2};}
function recipesFor(ids){const out=[];for(let k=0;k<RECIPES.length;k++){const f=recipeFor(ids,k);if(f)out.push({k,...f});}return out;}
function topTier(ids){let t=0;for(const id of ids||[])t=Math.max(t,BY[id]?.tier||0);return t;}
function wakeOk(ids,lv,kills){return topTier(ids)>=2&&((+lv||0)>=WAKE.lv||(+kills||0)>=WAKE.kills);}
// 오라: 가장 높은 단계 하나가 큰 오라, 나머지 계열은 작게 2개까지(저사양이면 작은 오라 1개).
function auraPlan(ids,low,awake){const fams=new Map();for(const id of ids||[]){const r=BY[id];if(!r)continue;fams.set(r.fam,Math.max(fams.get(r.fam)||0,r.tier));}
 const list=[...fams].sort((a,b)=>b[1]-a[1]||FAM_ORDER.indexOf(a[0])-FAM_ORDER.indexOf(b[0]));if(!list.length&&!awake)return [];
 const out=list.slice(0,1+(low?1:2)).map(([fam,tier],i)=>({fam,tier,main:i===0}));if(awake)out.push({fam:'awake',tier:4,main:false});return out;}
const FAM_ORDER=['edge','shade','ward','time'];
function hasT2(ids){return recipesFor(ids||[]).some(f=>BY[f.out].tier===2);}
function partners(ids){const own=new Set(ids||[]),out=new Set();for(const [a,b,c] of RECIPES){if(BY[c].tier!==2)continue;if(own.has(a)&&!own.has(b))out.add(b);if(own.has(b)&&!own.has(a))out.add(a);}return T1.filter(id=>out.has(id));}
function drawRoll(rand,ids,miss){const r=typeof rand==='function'?rand():Math.random();
 if(ids&&(+miss||0)>=PITY&&!hasT2(ids)){const p=partners(ids);if(p.length)return {id:p[Math.min(p.length-1,Math.max(0,Math.floor(r*p.length)))],pity:true};}
 const id=T1[Math.min(T1.length-1,Math.max(0,Math.floor(r*T1.length)))];return ids?{id,pity:false}:id;}
function zoneSpots(c,A,rand){const rnd=typeof rand==='function'?rand:Math.random,out=[];const a0=rnd()*Math.PI*2;
 for(let i=0;i<2;i++){const a=a0+i*Math.PI+(rnd()-.5)*.6,d=3+rnd()*2.4;out.push({x:clamp(c.x+Math.cos(a)*d,A.x0+1.4,A.x1-1.4),y:clamp(c.y+Math.sin(a)*d,A.y0+1.4,A.y1-1.4)});}return out;}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function inZone(p,spots,r){return (spots||[]).some(q=>Math.hypot(p.x-q.x,p.y-q.y)<=r);}
function bossMul(e,F,t){if(!F||!e||e!==F.boss)return 1;return F.obAlive>0?FINAL.shieldMul:t<F.burstUntil?FINAL.burstMul:1;}

// ── 상태(판마다) ──
function enabled(){return G(()=>JSON.parse(localStorage.getItem(KEY)||'{}')?.on!==false,true);}
const cur=()=>G(()=>SV().wings.S(),null);
function solo(S){return !!(S&&S.active&&!S.over&&!S.multi&&!S.guest&&!G(()=>SV().coop.multi(),false)&&G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),'off')==='off'&&G(()=>SV().wings.on(),false));}
function base(S){return solo(S)&&S.ready===true&&G(()=>SV().here(),false)&&G(()=>layer,'')==='STORY'&&G(()=>!!room.survivalR600&&!room.survivalR600.duelR1430&&!room.towerR1431,false)&&!G(()=>loading,false);}
const runs=new WeakMap();
function run(S){if(!S)return null;let r=runs.get(S);if(!r){r={ids:[],awake:false,hidden:null,hiddenBeaten:false,finalWon:false,stat:{},statAt:-1,ver:0,miss:0,aura:null,auraAt:''};runs.set(S,r);}return r;}
function live(){const S=cur();if(!enabled()||!solo(S))return null;return run(S);}
let F=null;/* 최종 결전 진행 */
/* R1486 리뷰 P2: 유물 전투 효과는 본진과 최종 결전에서만(동쪽 일기토·북쪽 탑은 따로 잰 균형이라 빼기로 한 곳) */
function arenaOk(){return G(()=>F?room===F.room:SV().here()&&layer==='STORY'&&!!room.survivalR600&&!room.survivalR600.duelR1430&&!room.towerR1431,false);}
function statsNow(){const r=live();if(!r||!arenaOk())return null;if(r.statAt!==r.ver){r.stat=sumStats(r.ids,r.awake);r.statAt=r.ver;}return r.stat;}
const bump=r=>{r.ver=(r.ver|0)+1;};
const crystals=()=>G(()=>HD().state().crystals,0);
function spend(n){if(!(n>0))return true;if(crystals()<n)return false;return G(()=>HD().give(-n)===true,false);}
const ally=()=>G(()=>!!player.r720Ally,false);
const living=e=>!!e&&e.hp>0&&!e.deadRecorded;

// ── 패널 동작 ──
function draw(){const S=cur(),r=live();if(!r||!base(S))return {ok:false,why:'off'};if(r.ids.length>=SLOTS)return {ok:false,why:'full'};if(!spend(COST.draw))return {ok:false,why:'cost'};
 const had=hasT2(r.ids),roll=drawRoll(undefined,r.ids,r.miss),id=roll.id;r.ids.push(id);bump(r);stats.draws++;if(roll.pity)stats.pity++;
 r.miss=had||hasT2(r.ids)?0:(r.miss|0)+1;return {ok:true,id,pity:roll.pity};}
function combine(k){const S=cur(),r=live();if(!r||!base(S))return {ok:false,why:'off'};const f=recipeFor(r.ids,k);if(!f)return {ok:false,why:'recipe'};if(!spend(f.cost))return {ok:false,why:'cost'};
 const keep=r.ids.filter((_,i)=>i!==f.a&&i!==f.b);keep.push(f.out);r.ids=keep;bump(r);stats.combines++;return {ok:true,id:f.out};}
// R2990 보물함: 짝이 맞는 성유물이 있으면 결정 없이 완성하고(높은 단계 먼저), 없으면 큰 함(more)에서 새 성유물 하나. 돌려주는 값 {id,name,made} 또는 null
function gift(more){const S=cur(),r=live();if(!r||!base(S))return null;const f=recipesFor(r.ids).sort((a,b)=>BY[b.out].tier-BY[a.out].tier)[0];
 if(f){r.ids=r.ids.filter((_,i)=>i!==f.a&&i!==f.b);r.ids.push(f.out);bump(r);stats.combines++;return {id:f.out,name:BY[f.out].name,made:true};}
 if(!more||r.ids.length>=SLOTS)return null;const had=hasT2(r.ids),q=drawRoll(undefined,r.ids,r.miss);r.ids.push(q.id);bump(r);stats.draws++;r.miss=had||hasT2(r.ids)?0:(r.miss|0)+1;return {id:q.id,name:BY[q.id].name,made:false};}
function sell(i){const S=cur(),r=live();if(!r||!base(S))return {ok:false,why:'off'};const id=r.ids[i];if(!id)return {ok:false,why:'none'};
 const back=REFUND[BY[id].tier]||0;if(!G(()=>HD().give(back)===true,false))return {ok:false,why:'off'};r.ids.splice(i,1);bump(r);
 if(r.awake&&topTier(r.ids)<2){/* 각성은 한 번 얻으면 판 끝까지 유지(되돌림 없음) */}stats.sells++;return {ok:true,id,back};}
function bossKills(){return G(()=>T1477()?.summary()?.kills,0)||0;}
function wake(){const S=cur(),r=live();if(!r||!base(S))return {ok:false,why:'off'};if(r.awake)return {ok:false,why:'done'};if(!wakeOk(r.ids,S.lv,bossKills()))return {ok:false,why:'cond'};if(!spend(COST.wake))return {ok:false,why:'cost'};
 r.awake=true;bump(r);stats.wakes++;G(()=>{fx('burst',player.x,player.y,{asset:VFX.crown,size:3.2,life:1.1});sound('clear');},0);return {ok:true};}
/* R1486 리뷰 P1: 본진 방이 바뀌면(지역 넘김·문 다녀옴) 히든 보스는 옛 방과 함께 사라진다 → 참조를 지워 다시 부를 수 있게(전에는 부르기가 영영 막혀 최종 결전도 막혔다) */
function hiddenUp(r){if(!r||!r.hidden)return false;if(living(r.hidden)&&G(()=>room.enemies.includes(r.hidden),false))return true;if(base(cur())){r.hidden=null;stats.hiddenLost=(stats.hiddenLost||0)+1;}return living(r.hidden);}
function hiddenReady(){const S=cur(),r=live();return !!(r&&base(S)&&r.awake&&!r.hiddenBeaten&&!hiddenUp(r)&&!G(()=>SV().wings.busy(),false)&&!G(()=>S.over,false)&&G(()=>player.hp>0,false));}
function summonHidden(){const S=cur(),r=live();if(!hiddenReady())return {ok:false,why:'cond'};const b=G(()=>SV().wings,null),x=G(()=>room.survivalR600,null);if(!b||!x)return {ok:false,why:'off'};
 const Ro=G(()=>x.roster,null),src=Ro&&(Ro.boss||Ro.mid);if(!src)return {ok:false,why:'none'};
 const c=x.centre,A=x.arena,q={x:clamp(c.x,A.x0+1.5,A.x1-1.5),y:clamp(c.y-4.2,A.y0+1.5,A.y1-1.5)};
 const e=b.boss(src,q,true);if(!e)return {ok:false,why:'spawn'};
 e.maxHp=Math.round(e.maxHp*HIDDEN_HP);e.hp=e.maxHp;e.r1482Hidden=true;e.r600Core=false;e.name='히든 보스 · '+String(e.name||'');r.hidden=e;stats.hiddenUp++;
 G(()=>{toast('히든 보스 · '+e.name.replace(/^히든 보스 · /,''),3.2);sound('boss');fx('burst',e.x,e.y,{asset:VFX.glitch,size:3.4,life:1});},0);prefetchFinal();return {ok:true,name:e.name};}

// ── 최종 결전(남쪽 문) ──
function finalId(){const E=G(()=>WG().pure.EAST,null);const last=Array.isArray(E)&&E.length?E[E.length-1]:null;/* R1486 리뷰 P2: R1430 EAST 는 {id,name} 이다(예전 코드는 배열만 봐서 늘 null → 최종 보스가 지금 장 보스로 바뀌었다). 배열 모양도 받는다 */return Array.isArray(last)?last[0]:last&&typeof last.id==='string'?last.id:null;}
let finalPick=null;/* 지역 명단 만들기는 무겁다 → 한 번만 */
function finalSrc(){const id=finalId();if(id&&(!finalPick||finalPick.id!==id))finalPick={id,src:G(()=>SV().wings.roster(id).boss,null)};const pick=finalPick&&finalPick.src;if(pick)return {src:pick,id};const R0=G(()=>room.survivalR600.roster,null);return {src:R0&&(R0.boss||R0.mid),id:G(()=>room.id,null)};}
function profilePaths(e){const out=new Set(),d=e&&e.profile;if(!d)return [];if(d.path)out.add(d.path);for(const f of Object.values(d.frames||{}))if(f&&f.path)out.add(f.path);for(const f of Object.values(d.actions||{}))if(f&&f.path)out.add(f.path);if(e.path)out.add(e.path);return [...out];}
let prefetched=null;
function prefetchFinal(){try{if(prefetched||typeof ensureImages!=='function')return prefetched;const {src}=finalSrc();const list=[...profilePaths(src),PROPS.clock,VFX.heal,VFX.clock,VFX.barrier,VFX.cross];
 prefetched=Promise.resolve(ensureImages(list)).catch(()=>0);return prefetched;}catch(e){fail(e);return null;}}
function finalReady(){const S=cur(),r=live();return !!(r&&base(S)&&r.hiddenBeaten&&!r.finalWon&&!F&&!G(()=>S.over,false)&&G(()=>player.hp>0,false));}
async function finalEnter(api){if(!finalReady())return false;const S=cur(),r=run(S);let sus=false;
 try{if(api&&typeof api.suspend==='function'){await api.suspend();sus=true;}
  const wait=prefetchFinal();if(wait)await Promise.race([wait,new Promise(res=>setTimeout(res,6000))]);
  if(!base(S)){if(sus)await api.resume();return false;}
  const x=room.survivalR600,b=SV().wings,c=x.centre,A=x.arena;
  /* 결전 무대: 남아 있던 물결 몹·둥지는 치운다(돌아갈 때 본진은 다시 지어진다) */room.enemies=room.enemies.filter(e=>!living(e)||e.r600Boss);
  G(()=>{player.x=clamp(c.x,A.x0+1,A.x1-1);player.y=clamp(c.y+3.2,A.y0+1,A.y1-1);},0);
  const {src}=finalSrc();const q={x:clamp(c.x,A.x0+1.5,A.x1-1.5),y:clamp(c.y-3.5,A.y0+1.5,A.y1-1.5)};const boss=src&&b.boss(src,q,true);
  if(!boss){if(sus)await api.resume();return false;}
  boss.maxHp=Math.round(boss.maxHp*FINAL.hpMul);boss.hp=boss.maxHp;boss.r1482Final=true;boss.r600Core=false;boss.name='최종 결전 · '+String(boss.name||'');
  F={S,api,room,boss,obs:[],obAlive:0,burstUntil:0,respawnAt:0,zone:null,nextZone:G(()=>time,0)+FINAL.firstZone,wonAt:0,leaving:false,t0:G(()=>time,0)};
  spawnObelisks();stats.finals++;G(()=>{toast('최종 결전 · 재생 오벨리스크를 먼저 부수세요',3.6);sound('boss');},0);return true;
 }catch(e){fail(e);F=null;if(sus)try{await api.resume();}catch(_){}return false;}}
function spawnObelisks(){if(!F)return;const b=SV().wings,x=F.room.survivalR600,c=x.centre,A=x.arena,Ro=x.roster,src=Ro&&Ro.normal&&Ro.normal[0];F.obs=[];if(!src)return;
 for(let i=0;i<FINAL.obelisks;i++){const a=-Math.PI/2+i*2*Math.PI/FINAL.obelisks,q={x:clamp(c.x+Math.cos(a)*FINAL.ringR,A.x0+1.2,A.x1-1.2),y:clamp(c.y+Math.sin(a)*FINAL.ringR*.8,A.y0+1.2,A.y1-1.2)};
  const e=b.spawn(src,q);if(!e)continue;e.r1482Obelisk=true;e.r600Core=false;e.speed=0;e.damage=0;e.cd=9;e.attack=null;e.rangedWindup=0;e.homeX=q.x;e.homeY=q.y;e.name='재생 오벨리스크';
  e.maxHp=e.hp=Math.max(60,Math.round(F.boss.maxHp*FINAL.obeliskHp));b.guard(e,.2);if(e.combatProfile)e.combatProfile={...e.combatProfile,aggro:0};F.obs.push(e);}
 F.obAlive=F.obs.length;}
function finalStep(dt,t){if(!F)return;if(G(()=>room,null)!==F.room||!G(()=>SV().here(),false)){F=null;return;}
 const boss=F.boss;
 if(F.wonAt){if(t-F.wonAt>=FINAL.winWait&&!F.leaving){F.leaving=true;const api=F.api;F=null;Promise.resolve(api&&api.resume&&api.resume()).catch(fail);}return;}
 if(!living(boss)){F.wonAt=t;const r=run(F.S);if(r)r.finalWon=true;stats.finalWon++;G(()=>HD().give(REWARD.final),0);for(const o of F.obs)if(living(o))o.hp=0;
  G(()=>{toast('최종 결전 승리 · 히든 엔딩 · 정화 결정 +'+REWARD.final,4.2);sound('clear');fx('burst',player.x,player.y,{asset:VFX.crown,size:4,life:1.4});},0);return;}
 let n=0;for(const o of F.obs){if(!living(o))continue;n++;o.x=o.homeX;o.y=o.homeY;o.cd=Math.max(o.cd||0,9);o.attack=null;o.rangedWindup=0;o.moving=false;}
 if(F.obAlive>0&&n===0){F.burstUntil=t+FINAL.burstSecs;F.respawnAt=t+FINAL.respawn;G(()=>{toast('오벨리스크 파괴 · '+FINAL.burstSecs+'초 동안 보스가 약해집니다',3);sound('clear');fx('burst',boss.x,boss.y,{asset:VFX.cross,size:3.2,life:.9});},0);}
 F.obAlive=n;
 if(n>0&&living(boss)){const add=boss.maxHp*FINAL.regen*dt;if(boss.hp<boss.maxHp)boss.hp=Math.min(boss.maxHp,boss.hp+add);}
 if(n===0&&F.respawnAt&&t>=F.respawnAt){F.respawnAt=0;spawnObelisks();G(()=>toast('재생 오벨리스크가 다시 솟았습니다',2.6),0);}
 // 안전지대: 경고 후 두 원 밖에 있으면 큰 피해
 if(!F.zone&&t>=F.nextZone){const x=F.room.survivalR600;F.zone={at:t+FINAL.zoneWarn,spots:zoneSpots(x.centre,x.arena)};stats.zones++;G(()=>toast('안전지대로! '+FINAL.zoneWarn.toFixed(1)+'초',FINAL.zoneWarn),0);}
 if(F.zone&&t>=F.zone.at){const safe=inZone(player,F.zone.spots,FINAL.zoneR);if(!safe){stats.zoneHits++;F.zoneHitAt=t;G(()=>hurt(maxHP()*FINAL.zoneHurt,{kind:'r1482-zone',r1482:true}),0);}
  G(()=>{for(const q of F.zone.spots)fx('burst',q.x,q.y,{asset:VFX.heal,size:2,life:.5});fx('burst',boss.x,boss.y,{asset:VFX.burst,size:3,life:.6});},0);F.zone=null;F.nextZone=t+FINAL.zoneEvery;}}
function finalLost(){if(!F)return false;try{player.hp=Math.max(1,maxHP()*.4);player.invincible=Math.max(+player.invincible||0,2.5);player.invReason='귀환';}catch(e){fail(e);}
 stats.finalLost++;const why=lostWhy(F,G(()=>time,0)),api=F.api;F=null;hudOff();G(()=>toast('최종 결전에서 물러났습니다 · '+why+' · 남쪽 문으로 다시 도전할 수 있습니다',4.2),0);Promise.resolve(api&&api.resume&&api.resume()).catch(fail);return true;}

// ── 그리기 ──
let auraMap=null;const AURA=()=>auraMap||(auraMap=typeof VFX==='object'&&VFX?{edge:[VFX.slash,VFX.burst],shade:[VFX.blink,VFX.flare],ward:[VFX.barrier,VFX.heal],time:[VFX.clock,VFX.mark],awake:[VFX.crown,VFX.core]}:{});
function auraFor(r,low){const k=r.ver+(low?'l':'h');if(r.auraAt!==k){r.aura=auraPlan(r.ids,low,r.awake);r.auraAt=k;stats.auraBuilds++;}return r.aura;}
function drawAura(q,h,plan,t,low){const A=AURA();for(const a of plan){const pair=A[a.fam];if(!pair)continue;const big=a.main||a.fam==='awake',k=a.tier>=3?1.25:a.tier>=2?1.08:1;
  if(a.fam==='awake'){texture(pair[1],q.x,q.y+1,h*1.55,h*.78,{alpha:.26+.08*Math.sin(t*3),angle:-t*.45});if(!low)texture(pair[0],q.x,q.y-h*1.02,h*.42,h*.3,{alpha:.55});continue;}
  if(big){texture(pair[0],q.x,q.y+1,h*1.25*k,h*.62*k,{alpha:.2+.06*a.tier+.05*Math.sin(t*2.6),angle:t*(a.fam==='time'?-.6:.35)});
   if(a.tier>=2&&!low)texture(pair[1],q.x,q.y-h*.42,h*.9*k,h*.95*k,{alpha:.1+.04*a.tier});}
  else texture(pair[0],q.x,q.y+2,h*.8,h*.4,{alpha:.16,angle:-t*.5});}}
function drawFinalGround(t){if(!F)return;const tile=G(()=>TILE,64),z=G(()=>zoom,1),low=G(()=>!!settings.lowFx,false);
 if(F.zone){const left=Math.max(0,F.zone.at-t),pulse=.5+.5*Math.sin(t*9);for(const s of F.zone.spots){const q=project(s.x,s.y),rx=FINAL.zoneR*tile*z;
   texture(VFX.heal,q.x,q.y,rx*2,rx,{alpha:.45+.2*pulse,angle:t*.4});
   ctx.save();try{ctx.globalAlpha=.75;ctx.strokeStyle='#9fe8c8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse?.(q.x,q.y,rx,rx*.5,0,0,Math.PI*2);ctx.stroke();/* 임시 코드 테두리 */
    ctx.globalAlpha=.9;ctx.fillStyle='#eafff5';ctx.font='bold '+Math.round(14*Math.max(.8,z))+'px "Nanum Myeongjo","SWFace","Noto Serif KR",Batang,serif';ctx.textAlign='center';ctx.fillText(left.toFixed(1),q.x,q.y-rx*.55);}finally{ctx.restore();}}}
 /* R1486: 저사양에서도 연결선·방패는 남긴다(전에는 통째로 빠져 왜 안 깎이는지 안 보였다) — 저사양은 실선·고정 밝기 */
 if(F.obAlive>0&&living(F.boss)){const qb=project(F.boss.x,F.boss.y);ctx.save();try{ctx.globalAlpha=low?.36:.32+.12*Math.sin(t*5);ctx.strokeStyle='#8fd4ff';ctx.lineWidth=2;if(!low)ctx.setLineDash?.([6,6]);
   for(const o of F.obs){if(!living(o))continue;const q=project(o.x,o.y);ctx.beginPath();ctx.moveTo(q.x,q.y-actorHeight()*.9);ctx.lineTo(qb.x,qb.y-actorHeight());ctx.stroke();}ctx.setLineDash?.([]);}finally{ctx.restore();}/* 임시 코드 연결선 */
  texture(VFX.barrier,qb.x,qb.y-actorHeight()*.9,actorHeight()*2.2,actorHeight()*2.2,{alpha:low?.26:.3});}}
// ── R1486 결전 한 줄 안내: 방패 n/3 · 약화 남은 초 · 다시 솟기까지 · 안전지대 방향 ──
const HUD={el:null,next:0,text:''};
function lostWhy(F,t){if(F.zoneHitAt&&t-F.zoneHitAt<1.6)return '안전지대 밖에서 큰 피해를 받았습니다';
 if(F.obAlive>0)return '오벨리스크 '+F.obAlive+'개가 남아 보스가 방패를 두른 채 회복 중이었습니다(오벨리스크부터 깨세요)';
 if(t<F.burstUntil)return '보스가 약해진 틈에 쓰러졌습니다';return '보스 공격에 쓰러졌습니다';}
function hudOff(){if(HUD.el){HUD.el.style.display='none';HUD.text='';}}
function hudParts(F,t,px,py,dir){const out=[];if(F.obAlive>0)out.push('방패 '+F.obAlive+'/'+FINAL.obelisks+' · 보스 받는 피해 '+Math.round(FINAL.shieldMul*100)+'%');
 else if(t<F.burstUntil)out.push('약화 '+Math.ceil(F.burstUntil-t)+'초 · 보스 받는 피해 '+Math.round(FINAL.burstMul*100)+'%');
 if(!(F.obAlive>0)&&F.respawnAt>t)out.push('오벨리스크 다시 솟기까지 '+Math.ceil(F.respawnAt-t)+'초');
 if(F.zone){const left=Math.max(0,F.zone.at-t).toFixed(1);out.push(inZone({x:px,y:py},F.zone.spots,FINAL.zoneR)?'안전지대 안 · '+left+'초':'안전지대 '+(dir||'')+' '+left+'초');}
 return out;}
function arrowTo(F,px,py){if(!F.zone)return '';let best=null,d=Infinity;for(const s of F.zone.spots){const k=Math.hypot(s.x-px,s.y-py);if(k<d){d=k;best=s;}}if(!best)return '';
 /* 화면 방향: 투영한 두 점의 차이(이동·확대는 지워진다) */const a=G(()=>project(px,py),null),b=G(()=>project(best.x,best.y),null);let ang;
 if(a&&b&&Number.isFinite(a.x+a.y+b.x+b.y)&&Math.hypot(b.x-a.x,b.y-a.y)>1)ang=Math.atan2(b.y-a.y,b.x-a.x);else ang=Math.atan2(best.y-py,best.x-px);
 return ['→','↘','↓','↙','←','↖','↑','↗'][((Math.round(ang/(Math.PI/4))%8)+8)%8];}
function finalHud(t){if(!F||F.wonAt||ally()){hudOff();return;}if(t<HUD.next&&HUD.el&&HUD.el.style.display!=='none')return;HUD.next=t+.2;
 const px=G(()=>player.x,0),py=G(()=>player.y,0),txt=hudParts(F,t,px,py,arrowTo(F,px,py)).join('   ·   ');if(!txt){hudOff();return;}
 if(!HUD.el){const d=G(()=>document.createElement('div'),null);if(!d)return;d.id='r1486FinalHud';d.setAttribute('aria-live','polite');
  Object.assign(d.style,{position:'fixed',left:'50%',bottom:'182px',transform:'translateX(-50%)',zIndex:'40',pointerEvents:'none',padding:'6px 14px',borderRadius:'14px',
   background:'rgba(10,16,28,.78)',border:'1px solid rgba(143,212,255,.55)',color:'#e8f6ff',font:'600 14px/1.25 sans-serif',whiteSpace:'nowrap',textShadow:'0 1px 2px #000',maxWidth:'94vw',overflow:'hidden',textOverflow:'ellipsis'});
  G(()=>document.body.appendChild(d),0);HUD.el=d;}
 HUD.el.style.display='';HUD.el.style.borderColor=F.zone?'rgba(159,232,200,.8)':F.obAlive>0?'rgba(143,212,255,.55)':'rgba(255,196,120,.7)';if(txt!==HUD.text){HUD.el.textContent=txt;HUD.text=txt;}}
function drawObelisk(e){const q=project(e.x,e.y),h=actorHeight()*1.7,dead=e.hp<=0;if(dead)return true;G(()=>shadow(q.x,q.y,h*.3),0);
 if(!sprite(PROPS.clock,q.x,q.y,h,{alpha:1,filter:e.flash>0?'brightness(1.7)':'none'}))texture(VFX.core,q.x,q.y-h*.5,h*.6,h,{alpha:.8});
 texture(VFX.clock,q.x,q.y,h*.9,h*.45,{alpha:.35,angle:G(()=>time,0)*.8});
 ctx.save();try{const w=h*.55,f=clamp(e.hp/Math.max(1,e.maxHp),0,1);ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(q.x-w/2,q.y-h-10,w,5);ctx.fillStyle='#8fd4ff';ctx.fillRect(q.x-w/2,q.y-h-10,w*f,5);}finally{ctx.restore();}return true;}

// ── 엔진 연결 ──
let lastLs=0,lsBudget=0;
function install(){
 if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(e,dmg,...a){try{if(Number.isFinite(dmg)&&dmg>0&&e){const t=G(()=>time,0);let v=dmg;
    if(F)v*=bossMul(e,F,t);
    const s=!ally()&&statsNow();if(s){const proj=!!(a[0]&&typeof a[0]==='object'&&'vx' in a[0]);if(!proj&&s.atk)v*=1+s.atk;if(s.boss&&(e.boss||e.r600Boss))v*=1+s.boss;}
    if(v!==dmg){const hp0=+e.hp;const r=base.call(this,e,v,...a);if(r&&s&&s.ls)leech(Math.max(0,hp0-Math.max(0,+e.hp)),s.ls,t);return r;}
    if(s&&s.ls){const hp0=+e.hp;const r=base.call(this,e,v,...a);if(r)leech(Math.max(0,hp0-Math.max(0,+e.hp)),s.ls,t);return r;}}}catch(err){fail(err);}
   return base.call(this,e,dmg,...a);};}
 if(typeof makeShot==='function'){const base=makeShot;makeShot=function(x,y,ang,spd,dmg,opt,...r){try{if(opt&&opt.friendly&&!ally()&&Number.isFinite(dmg)){const s=statsNow();if(s&&s.atk)dmg*=1+s.atk;}}catch(e){fail(e);}return base.call(this,x,y,ang,spd,dmg,opt,...r);};}
 if(typeof hurt==='function'){const base=hurt;hurt=function(d,src,...r){try{if(Number.isFinite(d)&&d>0&&!ally()){const s=statsNow();if(s){
    if(s.dodge&&!(src&&src.r1482)&&G(()=>player.invincible<=0&&!modal&&!loading&&player.hp>0,false)&&Math.random()<s.dodge){G(()=>floatText('회피',player.x,player.y,'#bfe9ff'),0);return 'invulnerable';}
    if(s.dr)d*=1-s.dr;}}}catch(e){fail(e);}return base.call(this,d,src,...r);};}
 if(typeof maxHP==='function'){const base=maxHP;maxHP=function(...a){const v=base.apply(this,a);try{if(!ally()){const s=statsNow();if(s&&s.hp)return v*(1+s.hp);}}catch(e){fail(e);}return v;};}
 if(typeof tick==='function'){const base=tick;tick=function(dt,...a){const t0=G(()=>time,0),r=base.call(this,dt,...a);try{const adv=G(()=>time,0)-t0;if(adv>0&&adv<=2){const s=statsNow();
    if(s&&G(()=>player.hp>0,false)){if(s.haste&&player.attackCD>0)player.attackCD=Math.max(0,player.attackCD-adv*s.haste/(1-s.haste));if(s.blink&&player.blinkCD>0)player.blinkCD=Math.max(0,player.blinkCD-adv*s.blink/(1-s.blink));
     if(s.special&&player.specialCD>0)player.specialCD=Math.max(0,player.specialCD-adv*s.special/(1-s.special));if(s.regen&&player.hp<maxHP())player.hp=Math.min(maxHP(),player.hp+maxHP()*s.regen*adv);}
    lsBudget=Math.max(0,lsBudget-adv*maxHP()*LS_RATE);if(F)finalStep(adv,G(()=>time,0));}finalHud(G(()=>time,0));}catch(e){fail(e);}return r;};}
 if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){const first=!!e&&!e.deadRecorded;const r=base.call(this,e,...a);try{if(first&&e&&e.deadRecorded){const run0=live();
    if(run0&&e.r1482Hidden&&run0.hidden===e){run0.hidden=null;run0.hiddenBeaten=true;stats.hiddenWon++;G(()=>HD().give(REWARD.hidden),0);G(()=>{toast('히든 보스 처치 · 정화 결정 +'+REWARD.hidden+' · 남쪽 「최종 결전의 문」이 열렸습니다',4.2);sound('clear');},0);}
    const s=statsNow();if(s&&s.luck&&!e.boss&&!e.r600Boss&&!e.r1482Obelisk)for(let k=e.r4250?.n||1;k>0;k--)if(Math.random()<s.luck)G(()=>HD().give(1),0);}}catch(err){fail(err);}return r;};}
 wrapDeath();
 if(typeof drawHero==='function'){const base=drawHero;drawHero=function(...a){try{if(G(()=>SV().here(),false)){const t=G(()=>time,0),low=G(()=>!!settings.lowFx,false);
    if(!ally()){drawFinalGround(t);const r=live();if(r&&(r.ids.length||r.awake)&&G(()=>player.visible!==false,true)){const q=project(player.x,player.y);drawAura(q,actorHeight(),auraFor(r,low),t,low);}}
    else{const r=live();if(r&&r.awake&&!low){const q=project(player.x,player.y),h=actorHeight();texture(VFX.core,q.x,q.y+1,h*1.1,h*.55,{alpha:.2,angle:t*.5});}}}}catch(e){fail(e);}return base.apply(this,a);};}
 if(typeof drawEnemy==='function'){const base=drawEnemy;drawEnemy=function(e,...a){if(e&&e.r1482Obelisk){try{if(drawObelisk(e))return;}catch(err){fail(err);}}return base.call(this,e,...a);};}
 tryWing();}
/* R1486 리뷰 P1: 결전에서 쓰러지면 본진으로 물러나야 하는데, R600(뒤에 읽힘)이 바깥에서 먼저 판을 끝냈다 → 모든 스크립트를 읽은 뒤(load) 바깥에 다시 감는다 */
let deathWrap=null;function wrapDeath(){if(typeof showDeath!=='function'||showDeath===deathWrap)return;const base=showDeath;deathWrap=function(...a){try{if(F&&finalLost())return;}catch(e){fail(e);}return base.apply(this,a);};deathWrap.__r1482=true;showDeath=deathWrap;}
try{if(document.readyState==='complete')setTimeout(wrapDeath,0);else window.addEventListener('load',()=>setTimeout(wrapDeath,0),{once:true});}catch(e){fail(e);}
function leech(dealt,ls,t){if(!(dealt>0))return;const cap=maxHP()*LS_RATE;/* 초당 최대 체력 4%까지만 */if(lsBudget>=cap)return;const v=Math.min(dealt*ls,cap-lsBudget);lsBudget+=v;lastLs=t;player.hp=Math.min(maxHP(),player.hp+v);}
let wingReg=false,wingTries=0;
function tryWing(){if(wingReg)return true;const W=WG();if(!W||typeof W.registerWing!=='function'){if(wingTries++<40)setTimeout(tryWing,500);return false;}
 try{wingReg=W.registerWing('S',{title:'최종 결전의 문',ready:finalReady,enter:finalEnter})!==false;}catch(e){fail(e);}return wingReg;}

// ── 영웅 배치 창(I) 안 성유물 칸 ──
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ── R1486-relic-7 아이콘 시스템: 34종 전체 다크판타지 스프라이트 아틀라스(Sheet 1: 4x4, Sheet 2: 4x4, Sheet 3: 1x2) + 시트별 SVG 폴백 ──
const ICON_VER='R1486-relic-7';
const ATLAS_SHEETS=Object.freeze({
 1:Object.freeze({url:'./assets/relic-icons/relic-sheet-1.png?v='+ICON_VER,cols:4,rows:4,size:'400% 400%'}),
 2:Object.freeze({url:'./assets/relic-icons/relic-sheet-2.png?v='+ICON_VER,cols:4,rows:4,size:'400% 400%'}),
 3:Object.freeze({url:'./assets/relic-icons/relic-sheet-3.png?v='+ICON_VER,cols:2,rows:1,size:'200% 100%'})
});
// 34종 전체 매핑: [시트번호, 행, 열] (0-indexed)
const ATLAS_MAP=Object.freeze({
 // Sheet 1 (16종, 4x4)
 time1:Object.freeze([1,0,0]),shade4:Object.freeze([1,0,1]),edgeB:Object.freeze([1,0,2]),wardM:Object.freeze([1,0,3]),
 edge3:Object.freeze([1,1,0]),time3:Object.freeze([1,1,1]),wardB:Object.freeze([1,1,2]),shadeM:Object.freeze([1,1,3]),
 time4:Object.freeze([1,2,0]),edge2:Object.freeze([1,2,1]),shade3:Object.freeze([1,2,2]),wardC:Object.freeze([1,2,3]),
 time2:Object.freeze([1,3,0]),shadeB:Object.freeze([1,3,1]),ward2:Object.freeze([1,3,2]),timeM:Object.freeze([1,3,3]),
 // Sheet 2 (16종, 4x4)
 edge1:Object.freeze([2,0,0]),shade1:Object.freeze([2,0,1]),shade2:Object.freeze([2,0,2]),ward1:Object.freeze([2,0,3]),
 ward3:Object.freeze([2,1,0]),edge4:Object.freeze([2,1,1]),ward4:Object.freeze([2,1,2]),edgeA:Object.freeze([2,1,3]),
 shadeA:Object.freeze([2,2,0]),wardA:Object.freeze([2,2,1]),timeA:Object.freeze([2,2,2]),timeB:Object.freeze([2,2,3]),
 edgeC:Object.freeze([2,3,0]),shadeC:Object.freeze([2,3,1]),timeC:Object.freeze([2,3,2]),edgeM:Object.freeze([2,3,3]),
 // Sheet 3 (2종, 1x2)
 edgeN:Object.freeze([3,0,0]),wardN:Object.freeze([3,0,1])
});
const atlasOk={1:false,2:false,3:false};
function upgradeOpenIcons(k){try{if(typeof document==='undefined')return;const box=document.getElementById('r1482Box');if(!box)return;for(const el of Array.from(box.querySelectorAll('svg[data-r1482-ico]'))){const id=el.getAttribute('data-r1482-ico'),pos=ATLAS_MAP[id];if(!pos||pos[0]!==k)continue;const sz=+el.getAttribute('data-r1482-sz')||38;el.outerHTML=relicIcon(id,sz);}}catch(_){}}
try{if(typeof Image==='function'){for(const k of [1,2,3]){const _im=new Image();_im.onload=()=>{atlasOk[k]=true;upgradeOpenIcons(k);};_im.onerror=()=>{atlasOk[k]=false;};_im.src=ATLAS_SHEETS[k].url;}}}catch(_){atlasOk[1]=atlasOk[2]=atlasOk[3]=false;}
const FAM_COL=Object.freeze({edge:'#f09a86',shade:'#98e0f0',ward:'#a8e0b8',time:'#f0d48a'});
const TIER_COL=Object.freeze({1:'#8e97a4',2:'#9b72cf',3:'#d8a84a'});
const FAM_NAME=Object.freeze({edge:'검기',shade:'잔영',ward:'방벽',time:'시공'});
function glyphPath(id,fam){
 if(fam==='edge'){
  if(id==='edge1')return '<path d="M9 27L24 9l3 2-12 16z" fill="currentColor" opacity=".92"/><path d="M12 24l4 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>';
  if(id==='edge2')return '<path d="M10 26L25 8c2 4 1 10-4 14l-7 6z" fill="currentColor"/><circle cx="22" cy="24" r="3" fill="#ff5a6e"/>';
  if(id==='edge3')return '<path d="M8 26l10-15 6 1-2 6-11 9z" fill="currentColor"/><path d="M21 8l5 5-3 3-5-5z" fill="#fff" opacity=".8"/>';
  if(id==='edge4')return '<path d="M16 7l4 10-4 12-4-12z" fill="currentColor"/><path d="M16 7v22" stroke="#fff" stroke-width="1.2" opacity=".7"/>';
  if(id==='edgeA')return '<path d="M8 26L23 8c3 2 4 6 2 9l-13 11z" fill="currentColor"/><path d="M11 19l5 5" stroke="#ff5a6e" stroke-width="2.2" stroke-linecap="round"/>';
  if(id==='edgeB')return '<path d="M7 26L21 7l6 3-13 17z" fill="currentColor"/><path d="M9 12l4 2M20 22l4 2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
  if(id==='edgeC')return '<path d="M9 25L24 8l2 5-12 14z" fill="currentColor"/><path d="M11 11a8 8 0 0 1 11 11" fill="none" stroke="#bfe9ff" stroke-width="1.8" stroke-linecap="round"/>';
  if(id==='edgeM')return '<path d="M7 26c6-12 11-18 19-19-2 8-7 13-14 19z" fill="currentColor"/><path d="M10 23l11-11" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="24" cy="10" r="2.5" fill="#ff5a6e"/>';
  if(id==='edgeN')return '<path d="M10 27L23 7l3 4-11 16z" fill="currentColor"/><path d="M22 6a9 9 0 1 0 3 13 7 7 0 0 1-3-13z" fill="#fff" opacity=".82"/>';
 }
 if(fam==='shade'){
  if(id==='shade1')return '<path d="M24 8c-7 2-12 8-14 16l2 2c7-2 12-8 14-16z" fill="currentColor"/><path d="M10 26L24 8" stroke="#fff" stroke-width="1.4" opacity=".8"/>';
  if(id==='shade2')return '<path d="M16 8c-5 4-7 10-5 17 3-2 7-2 10 0 2-7 0-13-5-17z" fill="currentColor" opacity=".88"/><circle cx="16" cy="16" r="2.2" fill="#0d1420"/>';
  if(id==='shade3')return '<path d="M8 22c5-10 11-13 18-12-3 7-8 12-16 14z" fill="currentColor"/><path d="M10 16c4-3 9-4 13-3" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>';
  if(id==='shade4')return '<path d="M10 24c0-9 12-7 12-15M10 12c6 6 12 4 12 13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>';
  if(id==='shadeA')return '<path d="M11 25L20 9c3 3 3 9-1 14z" fill="currentColor" opacity=".6"/><path d="M15 26L25 10c3 3 2 9-2 14z" fill="currentColor"/>';
  if(id==='shadeB')return '<path d="M8 25L22 9l4 3-13 14z" fill="currentColor"/><path d="M7 18l9-9" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>';
  if(id==='shadeC')return '<circle cx="12" cy="16" r="4.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="20" cy="16" r="4.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="16" cy="16" r="2" fill="#fff" opacity=".9"/>';
  if(id==='shadeM')return '<path d="M8 24l8-15 3 2-8 15z" fill="currentColor" opacity=".5"/><path d="M13 25l8-16 3 2-8 16z" fill="currentColor" opacity=".75"/><path d="M18 26l7-14 2 2-7 13z" fill="currentColor"/>';
 }
 if(fam==='ward'){
  if(id==='ward1')return '<path d="M16 7l9 4v7c0 6-4 9-9 11-5-2-9-5-9-11v-7z" fill="currentColor" opacity=".92"/><path d="M16 9v17" stroke="#0d141a" stroke-width="1.6" opacity=".6"/>';
  if(id==='ward2')return '<path d="M16 7c5 7 8 10 8 14a8 8 0 0 1-16 0c0-4 3-7 8-14z" fill="currentColor"/><path d="M16 14v8M12 18h8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>';
  if(id==='ward3')return '<path d="M16 26c-8-5-9-11-6-15 2-2 5-2 6 1 1-3 4-3 6-1 3 4 2 10-6 15z" fill="currentColor"/>';
  if(id==='ward4')return '<rect x="10" y="9" width="12" height="16" rx="3" fill="currentColor"/><path d="M16 6l2 3h-4z" fill="#fff" opacity=".8"/>';
  if(id==='wardA')return '<path d="M16 7l9 4v7c0 6-4 9-9 11-5-2-9-5-9-11v-7z" fill="currentColor"/><path d="M16 12v8M12 16h8" stroke="#0b1512" stroke-width="2.2" stroke-linecap="round"/>';
  if(id==='wardB')return '<path d="M16 6l10 4v8c0 6-4 9-10 11-6-2-10-5-10-11v-8z" fill="currentColor"/><path d="M16 10l6 2.4v5.2c0 3.6-2.4 5.8-6 7.2-3.6-1.4-6-3.6-6-7.2v-5.2z" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>';
  if(id==='wardC')return '<circle cx="16" cy="17" r="8" fill="currentColor"/><circle cx="16" cy="17" r="4.5" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/><path d="M13 8l3-2 3 2" fill="none" stroke="currentColor" stroke-width="2"/>';
  if(id==='wardM')return '<path d="M8 25V12l4-3 4 3 4-3 4 3v13z" fill="currentColor"/><path d="M12 16h8v9h-8z" fill="#0d141a" opacity=".45"/><path d="M16 6v4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
  if(id==='wardN')return '<path d="M16 7l9 4v7c0 6-4 9-9 11-5-2-9-5-9-11v-7z" fill="currentColor"/><circle cx="16" cy="17" r="4.5" fill="none" stroke="#fff" stroke-width="1.7"/><path d="M16 14v3.2l2.2 1.3" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>';
 }
 if(id==='time1')return '<circle cx="16" cy="17" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 12v5l3.5 2.5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>';
 if(id==='time2')return '<path d="M11 8h10l-3 9 3 9H11l3-9z" fill="currentColor" opacity=".88"/><path d="M9 8h14M9 26h14" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>';
 if(id==='time3')return '<path d="M16 6l6 10-6 10-6-10z" fill="currentColor"/><path d="M16 6v20" stroke="#fff" stroke-width="1.2" opacity=".7"/>';
 if(id==='time4')return '<path d="M10 24h12l-2-5H12z" fill="currentColor"/><circle cx="16" cy="14" r="2.2" fill="currentColor"/><circle cx="13" cy="10" r="1.4" fill="#fff" opacity=".8"/><circle cx="19" cy="11" r="1.2" fill="#fff" opacity=".7"/>';
 if(id==='timeA')return '<circle cx="16" cy="17" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 7v4M16 23v4M6 17h4M22 17h4M16 14v3l2 2" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>';
 if(id==='timeB')return '<circle cx="16" cy="17" r="8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 3"/><path d="M16 11l4 6-4 6-4-6z" fill="currentColor"/>';
 if(id==='timeC')return '<path d="M11 8h10l-3 9 3 9H11l3-9z" fill="currentColor"/><path d="M16 10v14" stroke="#fff" stroke-width="1.5" opacity=".75"/>';
 if(id==='timeM')return '<rect x="11" y="10" width="10" height="16" rx="2" fill="currentColor"/><circle cx="16" cy="17" r="4" fill="#0d141a" opacity=".75"/><path d="M16 14.5V17l1.8 1.2M12 10l4-4 4 4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
 return '<path d="M16 7l7 9-7 9-7-9z" fill="currentColor"/>';
}
function svgIcon(id,size){
 const x=BY[id];if(!x)return '';const sz=Math.max(16,Math.min(64,+size||38)),tc=TIER_COL[x.tier]||'#8e97a4',fc=FAM_COL[x.fam]||tc;
 const glow=x.tier===3?'<rect x="2.5" y="2.5" width="27" height="27" rx="5.5" fill="none" stroke="'+tc+'" stroke-width="1.2" opacity=".72"/>':x.tier===2?'<rect x="2.8" y="2.8" width="26.4" height="26.4" rx="5.2" fill="none" stroke="'+tc+'" stroke-width=".9" opacity=".55"/>':'';
 return '<svg class="ri svg t'+x.tier+'" data-r1482-ico="'+esc(id)+'" data-r1482-sz="'+sz+'" width="'+sz+'" height="'+sz+'" viewBox="0 0 32 32" aria-hidden="true" style="color:'+fc+';flex:0 0 auto;display:inline-block;vertical-align:middle">'+
  '<rect x="1" y="1" width="30" height="30" rx="6" fill="#181b21" stroke="'+tc+'" stroke-width="'+(x.tier===3?1.9:1.4)+'"/>'+glow+glyphPath(id,x.fam)+'</svg>';
}
function relicIcon(id,size){
 const x=BY[id];if(!x)return '';const sz=Math.max(16,Math.min(64,+size||38)),pos=ATLAS_MAP[id];
 if(pos&&atlasOk[pos[0]]){
  const sh=ATLAS_SHEETS[pos[0]],bx=sh.cols>1?(pos[2]/(sh.cols-1))*100:0,by=sh.rows>1?(pos[1]/(sh.rows-1))*100:0;
  return '<span class="ri atlas s'+pos[0]+' t'+x.tier+'" role="img" aria-label="'+esc(x.name)+'" style="width:'+sz+'px;height:'+sz+'px;background-image:url(\''+sh.url+'\');background-size:'+sh.size+';background-position:'+bx.toFixed(2)+'% '+by.toFixed(2)+'%"></span>';
 }
 return svgIcon(id,sz);
}

const CSS='#r1482Box{margin:10px 0;padding:10px;border:1px solid rgba(201,184,140,.35);border-radius:8px;background:linear-gradient(180deg,rgba(24,22,30,.92),rgba(12,11,15,.95))}'+
 '#r1482Box .ri.atlas{display:inline-block;flex:0 0 auto;vertical-align:middle;border-radius:6px;background-repeat:no-repeat;background-color:#181b21;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}'+
 '#r1482Box .ri.atlas.t2{box-shadow:0 0 6px rgba(155,114,207,.35)}#r1482Box .ri.atlas.t3{box-shadow:0 0 9px rgba(216,168,74,.45)}'+
 '#r1482Box .rh{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 10px;margin:0 0 6px}#r1482Box h3{margin:0;font-size:13px;color:#c9b88c}#r1482Box .rmeta{font-size:11.5px;color:#b9ad97}'+
 '#r1482Box .rl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}@media (max-width:720px){#r1482Box .rl{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
 '#r1482Box .rc{--c:#c9b88c;display:grid;grid-template-columns:40px minmax(0,1fr);gap:7px;align-items:center;padding:6px 7px;border-radius:7px;border:1px solid color-mix(in srgb,var(--c) 55%,#3a3229);background:#10141a;font-size:11px;color:#d8ccb8}'+
 '#r1482Box .rc.empty{display:flex;align-items:center;justify-content:center;min-height:52px;border-style:dashed;border-color:rgba(201,184,140,.22);color:#7f7565;background:rgba(16,20,26,.55)}'+
 '#r1482Box .rc.comb{border-color:#9fe8c8;box-shadow:0 0 8px rgba(143,212,200,.22)}'+
 '#r1482Box .rc b{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--c);line-height:1.25}#r1482Box .rc .rs{font-size:11px;color:#c9bea8;line-height:1.3;margin-top:1px}#r1482Box .rc.t2{--c:#c9a6f5}#r1482Box .rc.t3{--c:#f0c48c;box-shadow:0 0 10px rgba(240,196,140,.28)}'+
 '#r1482Box .rb{display:inline-block;padding:0 5px;border-radius:9px;font-size:10px;line-height:1.4;font-weight:700;border:1px solid currentColor;opacity:.9}#r1482Box .rb.ok{color:#9fe8c8}'+
 '#r1482Box button{min-height:28px;padding:3px 8px;font-size:11.5px;border-radius:6px;border:1px solid rgba(201,184,140,.45);background:#141a20;color:#efe6d6;cursor:pointer;margin:3px 4px 0 0}#r1482Box button:disabled{opacity:.45;cursor:default}'+
 '#r1482Box .rc button{min-height:24px;padding:2px 6px;font-size:10.5px;margin:3px 0 0}'+
 '#r1482Box .rrec{display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-color:rgba(143,212,200,.6)}'+
 '#r1482Box .row{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:6px}#r1482Box .small{font-size:11.5px;color:#b9ad97}'+
 '#r1482Box .rbook{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 8px;margin:6px 0 0;padding:0;list-style:none}@media (max-width:720px){#r1482Box .rbook{grid-template-columns:1fr}}'+
 '#r1482Box .rbook li{display:flex;align-items:center;flex-wrap:wrap;gap:3px;padding:3px 5px;border-radius:5px;background:rgba(16,20,26,.7);border:1px solid rgba(201,184,140,.14)}#r1482Box .rbook li.ready{border-color:rgba(143,212,200,.65);background:rgba(20,42,40,.55)}'+
 '@media (pointer:coarse){#r1482Box button,#r1482Box .rc button{min-height:44px;padding:6px 10px}}';
function css(){try{if(!document.getElementById('r1482Style')){const s=document.createElement('style');s.id='r1482Style';s.textContent=CSS;document.head.appendChild(s);}}catch(e){fail(e);}}
const TIER=['','1단계','2단계','신화'];
function panelHtml(cry){try{const S=cur(),r=live();if(!r||!base(S))return '';css();const c=Number.isFinite(+cry)?+cry:crystals(),s=statsNow()||{};
 const availRec=recipesFor(r.ids),combIds=new Set();for(const f of availRec){combIds.add(RECIPES[f.k][0]);combIds.add(RECIPES[f.k][1]);}
 const cards=r.ids.map((id,i)=>{const x=BY[id],canC=combIds.has(id);return '<div class="rc t'+x.tier+(canC?' comb':'')+'" data-r1482id="'+esc(id)+'">'+relicIcon(id,40)+'<div><b>'+esc(x.name)+(canC?' <span class="rb ok">조합</span>':'')+'</b><div class="rs">'+TIER[x.tier]+' · '+FAM_NAME[x.fam]+' · '+esc(describe(x.s))+'</div><button type="button" data-r1482sell="'+i+'">분해 +'+REFUND[x.tier]+'</button></div></div>';});
 while(cards.length<SLOTS)cards.push('<div class="rc empty">빈 슬롯 '+(cards.length+1)+'</div>');
 const rec=availRec.map(f=>'<button type="button" class="rrec" data-r1482combine="'+f.k+'"'+(c<f.cost?' disabled':'')+'>'+relicIcon(RECIPES[f.k][0],20)+'+'+relicIcon(RECIPES[f.k][1],20)+'→'+relicIcon(f.out,20)+' <span>'+esc(BY[f.out].name)+' ('+f.cost+')</span></button>').join('');
 const kills=bossKills(),ok=wakeOk(r.ids,S.lv,kills);
 const wakeHtml=r.awake?'<span class="small">히든 각성 완료 · 공격력 +20% · 공격 속도 +10% · 받는 피해 -8% · 배치 영웅 발밑에도 각성 빛</span>':
  '<button type="button" data-r1482wake'+(ok&&c>=COST.wake?'':' disabled')+'>히든 각성 ('+COST.wake+')</button><span class="small">조건: 2단계 이상 성유물 + 생존 Lv.'+WAKE.lv+' 또는 보스 처치 '+WAKE.kills+'회 (지금 Lv.'+(+S.lv||1)+' · 보스 '+kills+'회'+(topTier(r.ids)>=2?'':' · 2단계 성유물 없음')+')</span>';
 const hid=r.finalWon?'<span class="small">최종 결전 승리 · 히든 엔딩을 보았습니다</span>':r.hiddenBeaten?'<span class="small">남쪽 「최종 결전의 문」이 열려 있습니다 · 재생 오벨리스크 → 안전지대 → 폭딜</span>':
  hiddenUp(r)?'<span class="small">히든 보스가 본진에 있습니다</span>':r.awake?'<button type="button" data-r1482hidden'+(hiddenReady()?'':' disabled')+'>히든 보스 부르기</button><span class="small">처치하면 정화 결정 +'+REWARD.hidden+' · 남쪽 최종 결전의 문이 열립니다</span>':'<span class="small">히든 각성 뒤 히든 보스를 부를 수 있습니다</span>';
 const tot=Object.keys(s).length?describe(s):'없음';
 const pityTxt=hasT2(r.ids)?'':' · 짝 보정 '+Math.min(PITY,r.miss|0)+'/'+PITY+(((r.miss|0)>=PITY&&partners(r.ids).length)?' (다음 뽑기는 가진 조각의 짝)':'');
 return '<div id="r1482Box"><div class="rh"><h3>성유물 '+r.ids.length+' / '+SLOTS+'</h3><span class="rmeta">합계: '+esc(tot)+'</span></div><p class="small" style="margin:0 0 6px">뽑기 '+COST.draw+' · 2단계 +'+COST.t2+' · 신화 +'+COST.t3+' · 분해 '+REFUND[1]+'/'+REFUND[2]+'/'+REFUND[3]+esc(pityTxt)+'</p>'+
  '<div class="rl">'+cards.join('')+'</div>'+
  '<div class="row"><button type="button" data-r1482draw'+(r.ids.length>=SLOTS||c<COST.draw?' disabled':'')+'>성유물 뽑기 ('+COST.draw+')</button>'+rec+'</div>'+
  bookHtml(r.ids)+'<div class="row">'+wakeHtml+'</div><div class="row">'+hid+'</div></div>';}catch(e){fail(e);return '';}}
// 조합표(뿔레전쟁식): 아이콘 + 이름, 가진 조각은 밝게, 둘 다 모으면 강조.
function bookHtml(ids){try{const own=new Set(ids||[]);const row=([a,b,c])=>{const ready=own.has(a)&&own.has(b),m=x=>relicIcon(x,18)+(own.has(x)?'<b style="display:inline;color:#f0e0b0">'+esc(BY[x].name)+'</b>':esc(BY[x].name));
  return '<li'+(ready?' class="ready"':'')+'>'+m(a)+' + '+m(b)+' → '+relicIcon(c,18)+esc(BY[c].name)+(ready?' <span class="rb ok">가능</span>':'')+' <span class="small">('+esc(describe(BY[c].s))+')</span></li>';};
 return '<details class="small" style="margin-top:6px"><summary>조합표 (2단계 '+RECIPES.filter(x=>BY[x[2]].tier===2).length+' · 신화 '+RECIPES.filter(x=>BY[x[2]].tier===3).length+')</summary><ul class="rbook">'+RECIPES.map(row).join('')+'</ul></details>';}catch(e){fail(e);return '';}}
const WHY={cost:'정화 결정이 모자랍니다.',full:'성유물 칸이 가득 찼습니다. 분해하거나 조합하세요.',cond:'아직 조건이 맞지 않습니다.',recipe:'조합할 두 성유물이 없습니다.',off:'지금은 할 수 없습니다.',spawn:'지금은 부를 수 없습니다.',none:'이 장에는 부를 보스가 없습니다.',done:'이미 각성했습니다.'};
function bind(rerender){try{const q=s=>document.querySelectorAll(s),re=m=>{try{rerender(m);}catch(e){fail(e);}};
 for(const b of q('[data-r1482draw]'))b.onclick=()=>{const r=draw();re(r.ok?BY[r.id].name+' 획득'+(r.pity?' (짝 보정)':''):WHY[r.why]);};
 for(const b of q('[data-r1482combine]'))b.onclick=()=>{const r=combine(+b.getAttribute('data-r1482combine'));re(r.ok?BY[r.id].name+' 완성':WHY[r.why]);};
 for(const b of q('[data-r1482sell]'))b.onclick=()=>{const r=sell(+b.getAttribute('data-r1482sell'));re(r.ok?BY[r.id].name+' 분해 · 정화 결정 +'+r.back:WHY[r.why]);};
 for(const b of q('[data-r1482wake]'))b.onclick=()=>{const r=wake();re(r.ok?'히든 각성!':WHY[r.why]);};
 for(const b of q('[data-r1482hidden]'))b.onclick=()=>{G(()=>HD().close(),0);const r=summonHidden();if(!r.ok)G(()=>toast(WHY[r.why],2.4),0);};}catch(e){fail(e);}}

window.__STORYWORLD_SURVIVAL_RELIC_R1482__=Object.freeze({revision:REV,enabled,panelHtml,bind,draw,combine,gift,sell,wake,summonHidden,hiddenReady,finalReady,finalEnter,
 state:()=>{const r=live();return r?{ids:[...r.ids],awake:r.awake,hiddenUp:hiddenUp(r),hiddenBeaten:r.hiddenBeaten,finalWon:r.finalWon,stats:{...(statsNow()||{})},final:F?{obAlive:F.obAlive,burst:G(()=>time,0)<F.burstUntil,zone:!!F.zone}:null}:null;},
 inspect:()=>({revision:REV,stats:{...stats},lastError,wing:wingReg,final:!!F,newWebGL:false}),
 pure:Object.freeze({COST,REFUND,SLOTS,REWARD,WAKE,CAP,WAKE_BONUS,FINAL,HIDDEN_HP,PITY,LS_RATE,RELICS,BY,RECIPES,T1,ICON_VER,ATLAS_SHEETS,ATLAS_MAP,FAM_COL,TIER_COL,FAM_NAME,relicIcon,svgIcon,sumStats,recipeFor,recipesFor,topTier,wakeOk,auraPlan,drawRoll,hasT2,partners,bookHtml,zoneSpots,inZone,bossMul,describe})});
try{install();}catch(e){fail(e);}
})();
