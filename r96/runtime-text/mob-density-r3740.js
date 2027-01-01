/* R3740 몹은 적게, 하나하나는 또렷하게 — 분대(R373)가 있는 모든 본편 지역
 * 12-30 사용자 "다른 스토리 지역으로 넓혀 너가 추천한방향으로 개선적용"(둘째 무리를 기다리는 빈 시간을 줄이며 넓히기). 시험은 dist04 한 곳에서 했다.
 * 사용자 2026-12-30 "몹들도 체력을 올리고 숫자를 줄이고 퀄리티를 올리는 방향으로 가야하나" → "응 그방식대로".
 *   ① 분대(R373) 여섯을 셋으로: 우두머리와, 종류마다 첫 몹(R78·R86 의 기준)은 반드시 남기고 복제·증원부터 뺀다. 늘 같은 몹이 남는다.
 *   ⑥ 두 번에 나눠 오기(12-30 사용자 "몹수를 반으로 줄이고 두번리젠되게하는 식으로"): 둘레가 트인 큰 싸움터(지역마다 가장 넓은 절반쯤)는 다섯을 남겨 셋이 먼저 맞고, 첫 무리가 체력의 4분의 1을 잃거나 하나가 쓰러지면 나머지 둘(마지막이 우두머리)이 화면 밖에서 한 마리씩 걸어 들어온다.
 *     나올 자리는 미리 한 장면에 한 곳씩만 재 두고(멈칫 없게), 영웅이 멀리 떠났거나 곁에 적이 많으면 기다린다. 끝까지 안 나온 몹은 집결(R78) 때 모두 모이므로 남지 않는다. 좁은 길목은 셋이 한 번. 집결(R78)이 없는 특별한 지역(kair02·kair03·hando03·cult04)은 남는 몹이 생기지 않게 나누지 않고 넷이 한 번.
 *   ② 남은 몹은 받는 피해를 나눠 조금 더 버틴다(R1520 과 같은 길, 체력 숫자·저장은 그대로). 분대 하나를 잡는 데 드는 피해 합계는 예전의 1.2배쯤(12-30 전후 영상을 본 사용자 "남은 몹을 조금 더 버티게 하는 쪽", 첫 시험은 1.35·1.15 로 .89배). 길목 셋은 짧게(.8배) 끝난다.
 *   ③ 보상 합계는 그대로: 빠진 몹의 경험치·공명·스킬포인트 굴림을 우두머리가 물려받는다. 굴림은 빠진 몹의 번호로 하므로 확률도 결과도 예전과 같다.
 *   ④ 휘청: 준비 중에 짧은 사이 크게 맞으면 공격이 끊기고 잠깐 무너진다(R1685·R2130 의 '빈틈'을 그대로 쓴다). 이미 내리친 공격은 끊기지 않고, 한 번 휘청인 뒤에는 한동안 버틴다.
 *   ⑤ 우두머리의 두 박: 길게 벼른 한 방 뒤에 짧게 한 번 더. 보통 몹의 벼름도 조금 길어 읽기 쉽다. 바닥 표시는 없다(몸빛 R3580 과 몸짓 R1685 가 알린다).
 *  본편 혼자 하기만. 보스·중간보스·지역 지킴이·사몽·무한생존·탑·함께하기와 분대가 없는 지역(ep1a08·hando01·hando02 …)은 그대로.
 *  끄기: localStorage storyworld.r3740.density {"on":false} (수는 지역을 새로 만들 때 바뀐다). 검사 qa/r3740. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_DENSITY_R3740__)return;
const REV='R3740-mob-density-1',KEY='storyworld.r3740.density';
/* keep 분대에 남길 수, whole 나누지 않는 지역에서 남길 수, late 둘째 무리의 수, share 한 지역에서 나눠 오는 분대의 몫, open 그 자리의 둘레가 트여야 하는 정도, tough 보통 몹·lead 우두머리가 버티는 배수, wind 보통 몹의 벼름 배수 */
const PLAN=Object.freeze({keep:3,whole:4,late:2,share:.57,open:.5,tough:1.5,lead:1.6,wind:1.15}),
/* 첫 두 지역은 영웅이 아직 약해 지금도 한 분대에 13~24초가 걸린다 → 덜 단단하게(잰 값: 1.5 로는 dist01 에서 받는 피해가 3분의 1 넘게 늘었다) */
 FIRST=Object.freeze({...PLAN,tough:1.2,lead:1.3}),EARLY=new Set(['dist00','dist01']);
/* near 싸우던 자리에서 영웅이 이 안에 있어야, crowd 곁의 적이 이보다 적어야 나온다. lost 첫 무리가 잃은 몫, walk 걸어오는 데 드는 시간. patience 초마다 crowd 를 하나씩 늘려 준다. gap 한 마리씩의 간격, ring 나올 자리의 거리, road 걸어올 길의 한도, haste 멀리서 오는 동안의 걸음(rush 첫 무리가 다 쓰러졌을 때) */
const WAVE=Object.freeze({near:15,crowd:5,lost:.25,walk:5,gap:.45,ring:Object.freeze([13,16,19,22]),road:32,haste:2.4,rush:3,run:3.5,patience:4,again:1.5});
const STAGGER=Object.freeze({share:.22,within:1.3,open:.75,again:3.2,cd:.35}),BEAT=Object.freeze({slow:1.5,quick:.75,gap:.12,forget:4});
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={rooms:0,removed:0,hits:0,staggers:0,slow:0,quick:0,inherited:0,waves:0,came:0,spots:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,T=()=>G(()=>fin(time)?time:0,0);
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off');return !m||m==='off';};
const planOf=r=>prefs.on&&r&&r.layer==='STORY'&&!r.samongR103&&!r.survivalR600&&!r.towerR1431&&solo()&&!window.__STORYWORLD_R81_EGO_BUILD__&&r.squadsR373===true?EARLY.has(r.id)?FIRST:PLAN:null;
const plain=e=>!!e&&!(e.boss||e.midboss||e.wardChampionR81||e.persona||e.trial||e.cosmic||e.r61Summoned||e.r61Clone);
const mine=e=>plain(e)&&!!e.squadR373;

// ① 솎기
const heirsOf=new WeakMap();/* 우두머리 → 물려받을 몹 번호. 몸을 베껴 만든 소환몹(R170·R380)이 함께 물려받지 않도록 몸에 적지 않는다 */
/* 그 자리에서 곧장 닿는 둘레(2.5·5·7칸, 여덟 방향)의 비율 */
function openness(c,r){let n=0;for(const d of [2.5,5,7])for(let i=0;i<8;i++){const a=i*Math.PI/4+d;if(clearLine(c,{x:c.x+Math.cos(a)*d,y:c.y+Math.sin(a)*d},r))n++;}return n/24;}
const gathers=r=>G(()=>window.__STORYWORLD_WORLD_COMBAT_R78__.controlled(r),false)===true;
/* 한 지역에서 나눠 올 분대: 가장 트인 곳부터 절반쯤 */
function broad(r,by,z){const L=[...by].filter(([,l])=>l.length>z.keep).map(([id,l])=>[id,l[0].r373Anchor]).filter(([,c])=>fin(c?.x+c?.y)).map(([id,c])=>[id,openness(c,r)]).filter(v=>v[1]>=z.open).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));return new Set(L.slice(0,Math.max(1,Math.round(by.size*z.share))).map(v=>v[0]));}
function thin(r){const z=planOf(r);if(!z||!Array.isArray(r.enemies)||r.r3740Thinned)return r;r.r3740Thinned=true;
 try{const first=new Set(),seen=new Set(),by=new Map(),out=new Set();
  for(const e of r.enemies)if(plain(e)&&e.nativeId&&!seen.has(e.nativeId)){seen.add(e.nativeId);first.add(e);}
  for(const e of r.enemies)if(mine(e)&&e.hp>0){if(!by.has(e.squadR373))by.set(e.squadR373,[]);by.get(e.squadR373).push(e);}
  const whole=!gathers(r),wide=whole?new Set():broad(r,by,z);
  for(const [id,L] of by){const boss=L.find(e=>e.squadLeaderR373);if(!boss)continue;const two=wide.has(id),keep=whole?z.whole:z.keep+(two?z.late:0);
   const rank=e=>(e.r373Clone?0:/증원|추격대/.test(String(e.r373Name||e.name))?1:2),go=L.filter(e=>e!==boss&&!first.has(e)).sort((a,b)=>rank(a)-rank(b)||(b.r373Slot-a.r373Slot)||(String(a.id)<String(b.id)?-1:1)).slice(0,Math.max(0,L.length-keep));
   if(go.length)heirsOf.set(boss,go.map(e=>e.id));for(const e of go)if(e.r373Clone)out.add(e);else e.r3740Spare=true;
   if(two){const left=L.filter(e=>!out.has(e)&&!e.r3740Spare&&e!==boss).sort((a,b)=>rank(a)-rank(b)||(b.r373Slot-a.r373Slot)||(String(a.id)<String(b.id)?-1:1));for(const e of [...left.slice(0,Math.min(z.late-1,left.length-1)),boss])e.r3740Late=true;}}
  if(out.size){r.enemies=r.enemies.filter(e=>!out.has(e));stats.rooms++;stats.removed+=out.size;}}catch(e){fail(e);}
 return r;}
/* 원본 명단에 있는 몹은 방을 만들 때 지우지 않고 표시만 한다(방 자료는 원본 그대로, 세계 자료 검사 R81). 실제로 들어선 첫 장면 전에 arm 이 뺀다 */
/* 부르는 곳은 mob-squads-r373 의 makeRoom: 분대가 정해진 바로 뒤여야 한다 */

// ⑥ 두 번에 나눠 오기
const rooms=new WeakMap(),waiting=new WeakSet(),hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),hero=()=>G(()=>player,null);
const phaseOf=r=>G(()=>{const W=window.__STORYWORLD_WORLD_COMBAT_R78__;return W?.controlled?.(r)?W.state(r)?.phase||null:null;},null);
const up=e=>e.hp>0&&!e.deadRecorded;
/* 분대를 모으기 전에 다른 것이 이미 옮겨 놓은 몹(R373 이 알려 준다): 눈앞에서 사라지게 하지 않는다(R2324) */
const kept=new WeakSet(),back={on:false,rooms:new WeakSet()}/* 이어하기로 만든 방: 자리가 다른 것은 저장된 자리라서다 */,put=(e,r)=>{const h=hero();return kept.has(e)&&!!h&&hyp(e,h)<9/* 눈앞에 온 것만: 지역이 제 손으로 고쳐 세운 자리는 여기 들지 않는다 */&&!back.on&&!back.rooms.has(r);};
/* 방을 새로 만들거나 저장을 불러온 뒤 첫 장면 전에 한 번: 아직 다치지 않은 둘째 무리를 숨긴다 */
function trim(r){const n=r.enemies.length;r.enemies=r.enemies.filter(e=>!(e.r3740Spare&&mine(e)&&!(e.hp<e.maxHp)&&!put(e,r)));stats.removed+=n-r.enemies.length;}
function arm(r){const by=new Map(),st={squads:[],at:-1};rooms.set(r,st);if(!planOf(r)||(phaseOf(r)||'route')!=='route')return st;
 if(!back.rooms.has(r))trim(r);
 for(const e of r.enemies)if(e.r3740Late&&mine(e)&&up(e)&&!put(e,r)&&(e.spawnState==='active'||e.spawnState==='hidden')&&!(e.hp<e.maxHp)){if(!by.has(e.squadR373))by.set(e.squadR373,[]);by.get(e.squadR373).push(e);}
 for(const [id,late] of by){const first=r.enemies.filter(e=>e.squadR373===id&&!e.r3740Late);late.sort((a,b)=>!!a.squadLeaderR373-!!b.squadLeaderR373);const a=late[0].r373Anchor,c=fin(a?.x+a?.y)?{x:a.x,y:a.y}:{x:late[0].x,y:late[0].y};
  for(const e of late){e.spawnState='hidden';e.attack=null;waiting.add(e);}st.squads.push({id,first,late,size:first.length,c,spot:null,k:0,next:0});}
 return st;}
function free(st){for(const q of st.squads)for(const e of q.late)if(waiting.has(e)){waiting.delete(e);if(up(e)&&e.spawnState==='hidden'&&!window.__STORYWORLD_RALLY_WAVES_R905__?.held?.(e)/* 가운데 방의 차례를 기다리는 몹은 그대로 둔다(R4240) */)e.spawnState='active';}st.squads.length=0;}
/* 화면 밖인가: 몸 높이를 넉넉히 뺀다 */
const outside=p=>{const q=project(p.x,p.y);return q.x<-70||q.x>W+70||q.y<-30||q.y>H+170;};
/* 한 장면에 한 곳만 잰다. 싸우던 자리의 뒤쪽(영웅의 반대편)부터 */
function seek(q,r,h){const n=16,i=q.k++,ring=WAVE.ring[Math.floor(i/n)];if(!ring){q.k=0;q.next=T()+WAVE.again;return;}
 const back=Math.atan2(q.c.y-h.y,q.c.x-h.x),j=i%n,a=back+(j%2?1:-1)*Math.ceil(j/2)*Math.PI*2/n,p={x:h.x+Math.cos(a)*ring,y:h.y+Math.sin(a)*ring};
 if(!outside(p)||blocked(p.x,p.y,.42,r))return;const road=findPath(p,{x:h.x,y:h.y},r,.31);if(!Array.isArray(road)||!road.length)return;
 let d=0,at=p;for(const v of road){d+=hyp(at,v);at=v;}if(d<=WAVE.road&&hyp(at,h)<1.5){q.spot=p;stats.spots++;}}
function come(e,q,r){const p=q.spot;waiting.delete(e);if(!up(e))return;const t=T();e.x=p.x;e.y=p.y;e.homeX=q.c.x;e.homeY=q.c.y;e.nav=[];e.spawnState='active';e.graceUntil=t+.3;e.cd=Math.max(.8,+e.cd||0);e.state='idle';e.attack=null;mem(e).run=q;
 window.__STORYWORLD_MOB_RULES_R2680__?.rouse?.(e,14);stats.came++;}
let spellAt=-9,spell=false;const held3=t=>{if(t-spellAt>=.1||t<spellAt){spellAt=t;spell=G(()=>window.__STORYWORLD_PRESS_R1672__.inspect().spell?.kind==='hold',false);}return spell;};
function waves(){const r=G(()=>room,null);if(!r||!Array.isArray(r.enemies)||G(()=>loading,false))return;const st=rooms.get(r);if(!st||!st.squads.length)return;
 if(!prefs.on||(phaseOf(r)||'route')!=='route'){free(st);return;}
 const h=hero(),t=T();if(!h||!(h.hp>0))return;let sought=false;if(held3(t))return;/* 길 위의 장치(R1681)가 적을 멎게 한 동안에는 새 적이 들어오지 않는다: '지금 치세요' */
 for(const q of st.squads)q.late=q.late.filter(e=>{if(e.spawnState==='hidden'&&up(e))return true;waiting.delete(e);return false;});/* 다른 것이 이미 깨웠거나 쓰러진 몹은 자리를 옮기지 않는다 */
 for(const q of st.squads){if(hyp(h,q.c)>WAVE.near+8)continue;let hp=0,max=0,cx=0,cy=0,k=0;for(const e of q.first){max+=e.maxHp;if(up(e)){hp+=e.hp;cx+=e.x;cy+=e.y;k++;}}q.gone=!k;if(k===q.size&&hp>=max-1e-6)q.c={x:cx/k,y:cy/k};/* 싸우던 자리 */
  if(q.next-t>WAVE.again+1)q.next=t;/* 지역에 들어가면 시간이 0 으로 돌아간다 */
  const gone=1-hp/max;if(!(gone>1e-6))q.from0=t;/* 지금 빠르기로 첫 무리가 걸어올 시간(walk) 안에 끝날 것 같으면 바로 부른다 */const soon=gone>1e-6&&(1-gone)/(gone/Math.max(.25,t-(q.from0??t)))<WAVE.walk;
  if(k===q.size&&gone<WAVE.lost&&!soon||hyp(h,q.c)>WAVE.near){q.spot=null;q.k=0;continue;}if(t<q.next)continue;
  if(q.spot&&!outside(q.spot)){q.spot=null;q.k=0;}
  if(!q.spot){if(!sought){sought=true;seek(q,r,h);}continue;}
  let n=0;const rest=window.__STORYWORLD_MOB_RULES_R2680__?.resting;for(const e of r.enemies)if(up(e)&&e.spawnState==='active'&&hyp(e,h)<10&&!G(()=>rest(e),false))n++;const few=window.__STORYWORLD_SMALL_FIGHTS_R4240__?.planOf(r)?.most;/* R4240 소규모 지역: 들어온 뒤에도 셋까지, 오래 기다려도 봐주지 않는다 */if(n>=(few||WAVE.crowd+Math.floor(Math.max(0,t-(q.from??=t))/WAVE.patience)))continue;/* 오래 기다릴수록 조금씩 봐준다 */q.from=null;
  const e=q.late.shift();if(e){if(q.late.length===0)stats.waves++;come(e,q,r);q.next=t+WAVE.gap;}}
 for(let i=st.squads.length-1;i>=0;i--)if(!st.squads[i].late.length)st.squads.splice(i,1);}
if(typeof tick==='function'){const base=tick;tick=function(...a){try{const r=G(()=>room,null);if(r&&Array.isArray(r.enemies)&&!rooms.has(r)&&!G(()=>loading,false))arm(r);}catch(e){fail(e);}const out=base.apply(this,a);try{waves();}catch(e){fail(e);}return out;};}
/* 이어하기가 끝나는 그 순간의 수는 저장과 같아야 한다: 저장에 없던 원본 몹은 바로 뺀다. 저장에 살아 있던 몹(이 규칙 전의 저장)은 빼지 않는다: 이어한 사람 눈앞에서 몹이 사라지지 않게 그 지역만 예전 수로 끝까지 가고, 다음에 새로 들어설 때부터 솎는다. 숨기는 일도 첫 장면이 한다: 바깥 감싸기가 숨은 몹을 다시 깨운다 */
if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(raw,...a){let out;back.on=true;try{out=await base.call(this,raw,...a);}finally{back.on=false;const r=G(()=>room,null);if(r&&typeof r==='object')back.rooms.add(r);}
 try{const r=G(()=>room,null);if(r&&Array.isArray(r.enemies)&&!rooms.has(r)&&planOf(r)&&['route','rally'].includes(phaseOf(r)||'route')/* 집결 중에 저장했어도 솎은 몹이 되살아나지 않게(R4240) */&&r.enemies.some(e=>e.r3740Spare)){const text=typeof raw==='string'?raw:JSON.stringify(raw??null),n=r.enemies.length;r.enemies=r.enemies.filter(e=>!(e.r3740Spare&&mine(e)&&!(e.hp<e.maxHp)&&!text.includes(JSON.stringify(e.id))));stats.removed+=n-r.enemies.length;}}catch(e){fail(e);}return out;};}
/* 멀리서 오는 동안은 서둘러 걷는다 */
if(typeof moveAI3==='function'){const base=moveAI3;moveAI3=function(e,goal,dt,...a){const m=M.get(e);if(m?.run){const h=hero();if(!prefs.on||!h||hyp(e,h)<WAVE.run)m.run=false;else dt*=m.run.gone?WAVE.rush:WAVE.haste;}return base.call(this,e,goal,dt,...a);};}

// ③ 보상 물려받기
/* 쓰러뜨린 값으로 처음 주는 경험치·공명 한 번에만 곱한다: 같은 순간에 함께 들어오는 구역 돌파 보상까지 불어나지 않게 */
let due=null;const times=(v,k)=>{if(!due||!due[k]||!fin(v)||!(v>0))return v;due[k]=false;return v*due.n;};
if(typeof gainXP==='function'){const base=gainXP;gainXP=function(v,...a){return base.call(this,times(v,'xp'),...a);};}
if(typeof gainResonance==='function'){const base=gainResonance;gainResonance=function(v,...a){return base.call(this,times(v,'res'),...a);};}
if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){const r=G(()=>room,null),heirs=e&&!e.deadRecorded&&heirsOf.has(e)?heirsOf.get(e).filter(id=>!r?.defeatedActorIds?.has?.(id)&&!r?.enemies?.some(o=>o.id===id)):[];if(!heirs.length)return base.apply(this,[e,...a]);
 const keep=due;let out;due={n:1+heirs.length,xp:true,res:true};try{out=base.apply(this,[e,...a]);}finally{due=keep;}
 if(e.deadRecorded&&r)try{const P=window.__STORYWORLD_PROGRESSION_R71__;for(const id of heirs){P?.recordPointDrop?.({id,nativeId:e.nativeId,x:e.x,y:e.y,difficultyMapR63:e.difficultyMapR63},r);r.defeatedActorIds?.add?.(id);stats.inherited++;}if(r===G(()=>room,null))P?.syncPointDrops?.(r);}catch(err){fail(err);}
 return out;};}

// ② 버팀 · ④ 휘청
const KILLS=new Set(G(()=>window.__STORYWORLD_STORY_HALF_DMG_R1225__.INSTAKILL,[])),M=new WeakMap(),mem=e=>{let m=M.get(e);if(!m)M.set(e,m={from:-9,sum:0,last:-99,open:0,n:0,at:-99,atk:null});return m;};
const windOf=a=>fin(a?.castWindup150)?a.castWindup150:+a?.shape154?.windup||0;
function shake(e,lost){const t=T(),m=mem(e);if(t-m.from>STAGGER.within||t<m.from){m.from=t;m.sum=0;}m.sum+=lost;
 const a=e.attack;if(m.sum<e.maxHp*STAGGER.share||!a||a.storyWorldPose5||a.committed||!(a.elapsed<windOf(a))||t-m.last<STAGGER.again&&t>=m.last||window.__STORYWORLD_POISE_R4231__?.holds(e,m,a.elapsed/windOf(a))/* R4231 버티는 힘 */)return;
 m.last=t;m.sum=0;m.open=t+STAGGER.open;m.n=0;m.atk=null;e.attack=null;e.state='idle';e.cd=Math.max(+e.cd||0,STAGGER.open+STAGGER.cd);stats.staggers++;}
/* 지금 들어가는 한 대를 얼마로 나눴는지. 맞은 값으로 화상·쪼개진 화살을 만드는 안쪽 코드(R535)가 나누기 전 값으로 되돌려 쓴다: 안 그러면 그 피해가 닿을 때 또 나뉜다 */
let cut=1;
if(typeof hitEnemy==='function'){const base=hitEnemy;const w=function(e,value,source,...a){const z=mine(e)?planOf(G(()=>room,null)):null,keep=cut;cut=1;try{if(!z)return base.call(this,e,value,source,...a);
  if(fin(value)&&value>0&&!(value>=e.hp&&KILLS.has(String(source?.kind||'')))){cut=e.squadLeaderR373?z.lead:z.tough;value/=cut;}
  const hp=e.hp,out=base.call(this,e,value,source,...a);stats.hits++;if(e.hp>0&&e.hp<hp)try{shake(e,hp-e.hp);}catch(err){fail(err);}return out;}finally{cut=keep;}};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hitEnemy=w;}
/* 무너진 동안은 영웅 쪽 연출이 여는 빈틈과 같은 창구로 알린다: 차례(R1685)가 공격을 막고 무너진 몸짓을 그린다 */
{const A=window.__STORYWORLD_ACTION_R2130__;if(typeof A?.opening==='function')window.__STORYWORLD_ACTION_R2130__=Object.freeze({...A,opening(e){const v=A.opening(e),m=e&&typeof e==='object'?M.get(e):null,l=m&&prefs.on&&e.hp>0?m.open-T():0;return l>0&&l<=STAGGER.open?Math.max(+v||0,l):v;}});}

// ⑤ 박자
function beat(lead,n,z=PLAN){return lead?n%2?BEAT.quick:BEAT.slow:z.wind;}
function rhythm(){const r=G(()=>room,null),z=planOf(r);if(!z)return;const t=T();for(const e of r.enemies){if(!(e.hp>0)||!mine(e))continue;const a=e.attack,m=mem(e);
  if(a){if(m.atk===a||a.storyWorldPose5||a.committed||!(a.shape154?.windup>0)||fin(a.castWindup150))continue;m.atk=a;const chief=!!e.squadLeaderR373;if(t-m.at>BEAT.forget||t<m.at)m.n=0;const k=beat(chief,m.n,z);m.n++;m.at=t;m.slow=chief&&k===BEAT.slow;a.castWindup150=a.shape154.windup*k;if(chief)stats[m.slow?'slow':'quick']++;}
  else if(m.atk){m.atk=null;m.at=t;if(m.slow&&m.open<=t){m.slow=false;e.cd=Math.min(+e.cd||0,BEAT.gap);}}}}
if(typeof tickEnemies==='function'){const base=tickEnemies;const w=function(...a){const out=base.apply(this,a);try{rhythm();}catch(e){fail(e);}return out;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}tickEnemies=w;}

function set(p={}){if(typeof p.on==='boolean')prefs.on=p.on;if(!prefs.on)G(()=>free(rooms.get(room)));try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_MOB_DENSITY_R3740__=Object.freeze({revision:REV,KEY,PLAN,FIRST,WAVE,planOf,set,thin,cut:()=>cut,held:e=>waiting.has(e),keep:e=>{kept.add(e);},heirs:e=>heirsOf.get(e)?.slice()||[],bequeath:(e,ids)=>{heirsOf.set(e,[...new Set([...(heirsOf.get(e)||[]),...ids])]);},walk:Object.freeze({seek,come,outside}),stats:()=>({...stats}),pure:Object.freeze({beat,STAGGER,BEAT}),inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();
