/* R4240 이야기는 작은 싸움으로 — 늪지대(dist02) 시험판을 R4241 이 모든 이야기 지역으로 넓혔다(사용자 2026-12-31 "넓혀")
 * 사용자 2026-12-31 "몹이 일정수이상 늘어나면 심해지는거같아 렉이 확실히 1대1일기토가 스무스하게 연출되네", "1대 1 등 소규모 전투로 플레이하려면 …".
 *  재 보니 길 위의 싸움은 이미 두세 마리인데(R3740), 보스 앞 가운데 방(R78 집결)만 서른셋을 한꺼번에 모아 열두 마리 넘게 함께 섰다(R905 는 네 묶음).
 *   ① 가운데 방: 동시에 셋까지. 둘이 먼저 나서고, 하나 남거나 둘 다 지치면 그 판의 중간보스가 화면 밖에서 걸어 들어온다. 중간보스가 쓰러지거나 지치면 다음 판의 둘이 들어온다.
 *   ② 나서지 않는 몹은 지우지 않고 숨겨 두었다가, 이어받은 몹이 쓰러지는 순간 함께 빠진다. 경험치·공명·포인트 굴림은 그 몹이 물려받아(R3740) 합계가 같고, 중간에 저장해도 줄지 않는다.
 *   ③ 길 위의 둘째 무리도 모두 합쳐 셋을 넘지 않게 들어온다(R3740 이 most 를 읽는다). 한 분대가 싸우는 동안 옆 분대는 지켜보다가 이어서 온다(R1672 가 읽는다, 맞으면 곧장). ④ 보스가 부르는 졸개는 둘까지(R61 이 summons 를 읽는다).
 *  이야기 모드 혼자 하기만. 무한생존·사몽·탑·함께하기와 분대가 없는 지역(R3740 의 표에 없는 ep1a08·hando01·hando02)은 그대로. 적이 줄어 덜 맞는 몫은 brisk·bite 로만 채우고, 몹의 체력과 난이도 배율은 건드리지 않는다.
 *  걸어 들어오는 적은 곁에 닿을 때까지 몸이 조금 밝다(R3580 이 entering 을 읽는다).
 *  끄기: localStorage storyworld.r4240.fights {"on":false}. 검사 qa/r4240. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SMALL_FIGHTS_R4240__)return;
const REV='R4241-small-fights-2',KEY='storyworld.r4240.fights';
/* most 동시에 서는 수, keep 보통 몹 가운데 나서는 몫, tired 앞선 적의 체력이 이만큼 남으면 다음 적을 부른다(걸어오는 동안 빈 시간이 생기지 않게), summons 보스 곁 졸개의 수, brisk 여럿이 번갈아 치던 몫을 적은 수가 채우게 공격 사이의 쉼이 줄어드는 빠르기, bite 같은 까닭으로 가운데 방의 적과 보스 곁 졸개의 한 대가 매서운 정도(끝 보스는 그대로), hard 같은 값의 하드·헬 몫(R4232 의 하드 배수와 함께 재서 맞춤: 가장 큰 한 대가 체력의 열에 하나쯤) */
const BASE=Object.freeze({most:3,keep:.2,tired:.8,summons:2,brisk:1.6,bite:1.6,hard:2}),
/* 지역마다 다르게 둘 값만. 쉰여섯 지역을 끈 판과 견주어 재니(qa/r4240/census.cjs) keep 은 하나로도 가운데 방의 시간이 비슷했다 */
 ZONES=Object.freeze({dist00:{bite:1.3,hard:1.6},dist01:{bite:1.3,hard:1.6}/* 처음 두 지역은 덜 매섭게(R3740 과 같은 까닭) */}),GAP=.9,SIDE=2.1,WAIT=3.5,YIELD=2.8,
/* 들어오는 걸음: 영웅 곁 near 칸까지 초마다 speed 칸. 대열(R1685·R1672)이 멀찍이 세워 두는 동안에도 멈추지 않고 온다 */STRIDE=Object.freeze({speed:3.4,near:4.5,look:.4});
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={plans:0,resumed:0,came:0,placed:0,heirs:0,bites:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},T=()=>G(()=>Number.isFinite(time)?time:0,0);
const D=()=>window.__STORYWORLD_MOB_DENSITY_R3740__,made=new Map(),zoneOf=id=>{let z=made.get(id);if(!z)made.set(id,z=Object.freeze({...BASE,...(ZONES[id]||{})}));return z;},planOf=r=>on&&r&&D()?.planOf(r)?zoneOf(r.id):null;
const phaseOf=r=>G(()=>window.__STORYWORLD_WORLD_COMBAT_R78__.state(r).phase,null);
/* 끝 보스는 boss 가 아니라 midboss 로 적힌 지역이 많다. 문지기(wardChampionR81)만 가운데 방의 중간보스다 */const lord=e=>!!e.boss||!!e.midboss&&!e.wardChampionR81;
const up=e=>!!e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead',hurtOf=e=>e.hp<e.maxHp,sid=(a,b)=>String(a.id)<String(b.id)?-1:1;
const plans=new WeakMap(),waiting=new WeakSet(),spare=new WeakMap(),shine=new WeakMap();/* spare: 나서지 않는 몹 → 물려받을 몹 */
/* 막 걸어 들어오는 적인가 0~1: 몸빛(R3580)이 읽어 어두운 바닥에서도 보이게 밝힌다. 곁에 닿으면 1초에 걸쳐 꺼진다 */
function entering(e){const w=shine.get(e);if(!w||!on)return 0;const t=T(),r=G(()=>room,null);if(t<w.t||!r||!plans.has(r)){shine.delete(e);return 0;}if(w.off==null&&!plans.get(r).walk.has(e))w.off=t;const v=Math.min(1,(t-w.t)/.4)*(w.off==null?1:1-(t-w.off));if(v<=0&&w.off!=null)shine.delete(e);return Math.max(0,v);}

/* 누가 나서나: 다친 몹과 분대 우두머리를 앞세우고 종류를 번갈아 고른다. 늘 같은 답이 나온다 */
function pick(rows,z){const champs=rows.filter(e=>e.wardChampionR81).sort(sid),plain=rows.filter(e=>!e.wardChampionR81),kinds=new Map();
 plain.sort((a,b)=>hurtOf(b)-hurtOf(a)||!!b.squadLeaderR373-!!a.squadLeaderR373||sid(a,b)).forEach(e=>{const k=String(e.nativeId);if(!kinds.has(k))kinds.set(k,[]);kinds.get(k).push(e);});
 const turn=[],L=[...kinds.values()];for(let i=0;turn.length<plain.length;i++)for(const l of L)if(l[i])turn.push(l[i]);
 /* 한 판의 둘은 우두머리 하나와 다른 종류의 보통 몹: 똑같은 이름표와 몸이 포개지지 않게 */{const a=turn.filter(e=>e.squadLeaderR373),b=turn.filter(e=>!e.squadLeaderR373),m=[];while(a.length&&b.length){const x=a.shift(),i=b.findIndex(e=>e.nativeId!==x.nativeId);m.push(x,...b.splice(Math.max(0,i),1));}turn.splice(0,turn.length,...m,...a,...b);}
 const n=Math.min(plain.length,Math.max(2,Math.round(plain.length*z.keep))),kept=turn.slice(0,n),rest=turn.slice(n),bouts=[],m=Math.max(champs.length,Math.ceil(n/2)),lead=m-champs.length;/* 중간보스가 판보다 적으면 뒤의 판부터 하나씩 */
 for(let i=0,at=0;i<m;i++){const c=Math.min(2,Math.ceil((kept.length-at)/(m-i))),b=kept.slice(at,at+c);at+=c;if(champs[i-lead])b.push(champs[i-lead]);if(b.length)bouts.push(b);}
 return{bouts,kept,rest,champs};}
function begin(r,rows,z,lead){const {bouts,kept,rest,champs}=pick(rows.filter(e=>!lead.includes(e)),z),heirs=kept.length?kept:[...champs,...lead],q=[];
 if(!lead.length&&bouts.length){lead=bouts[0].filter(e=>!e.wardChampionR81);bouts[0]=bouts[0].filter(e=>!lead.includes(e));if(!lead.length)lead=[bouts[0].shift()];}
 bouts.forEach((b,i)=>b.forEach((e,j)=>q.push({e,bout:i,opens:j===0&&i>0})));
 for(const v of q){v.e.spawnState='hidden';v.e.attack=null;waiting.add(v.e);}
 rest.forEach((e,i)=>{const h=heirs[i%heirs.length];if(!h)return;e.spawnState='hidden';e.attack=null;waiting.add(e);spare.set(e,h);});
 const g=r.exploration?.worldWardR81?.gatherAnchor||r.enemies[0];plans.set(r,{z,q,bouts:bouts.length,c:{x:g.x,y:g.y},spot:null,k:0,next:0,asked:null,pair:0,walk:new Map(),from:null,turn:1,known:new WeakSet(r.enemies)});stats.plans++;}
const ranks=r=>r.enemies.filter(e=>up(e)&&!waiting.has(e)&&e.spawnState==='active'&&!lord(e)&&!e.r61Summoned&&!e.r61Clone);
function onRally(r,rows){const z=planOf(r);if(!z)return false;try{begin(r,rows,z,rows.length<=z.most?rows:[]);return true;}catch(e){fail(e);free(r);return false;}}
/* 이어하기: 다친 적과 곁의 적 셋까지는 그대로 서 있고 나머지로 다시 판을 짠다 */
function resume(r,rows){const z=planOf(r);if(!z)return false;try{const h=player,d=e=>Math.hypot(e.x-h.x,e.y-h.y),near=rows.filter(e=>e.spawnState==='active'&&(hurtOf(e)||d(e)<=9)).sort((a,b)=>hurtOf(b)-hurtOf(a)||d(a)-d(b)).slice(0,z.most);
 begin(r,rows,z,rows.length<=z.most?rows:near);stats.resumed++;return true;}catch(e){fail(e);free(r);return false;}}
function free(r){plans.delete(r);for(const e of r?.enemies||[])if(waiting.has(e)){waiting.delete(e);spare.delete(e);if(up(e)&&e.spawnState==='hidden')e.spawnState='active';}}
/* 이어받을 몹이 다른 까닭으로 사라졌으면 남은 몹에게 넘긴다 */
function relink(r){for(const e of r.enemies)if(spare.has(e)&&!up(spare.get(e))){const h=r.enemies.find(o=>up(o)&&!spare.has(o)&&!lord(o)&&o!==e);if(h)spare.set(e,h);else{spare.delete(e);waiting.delete(e);if(e.spawnState==='hidden')e.spawnState='active';}}}
function lively(r,dt){const z=planOf(r);if(!z||!(dt>0)||dt>1||G(()=>loading||modal,false))return;const ph=phaseOf(r);if(!(ph==='rally'&&plans.has(r)||ph==='boss'))return;
 for(const e of r.enemies)if(up(e)&&e.spawnState==='active'&&!lord(e)&&!e.r61Clone&&!(e.attack)&&e.cd>.25)e.cd=Math.max(.25,e.cd-dt*(z.brisk-1));}
const biteOf=(r,z)=>(r.difficultyR63==='hard'||r.difficultyR63==='hell')?z.hard:z.bite;
function biter(r,src){if(!src||typeof src!=='object')return null;if(r.enemies.includes(src))return src;const o=src.owner??src.attacker??src.enemy;if(o&&typeof o==='object')return o;const id=typeof o==='string'?o:src.ownerId??src.enemyId??src.id;return r.enemies.find(e=>e.id===id)||null;}
if(typeof hurt==='function'){const base=hurt;hurt=function(v,src,...a){try{const r=G(()=>room,null),z=planOf(r);if(z&&Number.isFinite(v)&&v>0){const ph=phaseOf(r),e=ph==='rally'&&plans.has(r)||ph==='boss'?biter(r,src):null;if(e&&!lord(e)&&!e.r61Clone/* 분신은 수를 줄이지 않았으니 세기도 그대로(R4241) */){v*=biteOf(r,z);stats.bites++;}}}catch(err){fail(err);}return base.call(this,v,src,...a);};}
/* 멈춰 주문을 외는 앞선 몹을 뚫고 지나가지 않게 옆으로 비켜 걷는다. 돌려주는 값은 옆걸음의 세기(부호는 비키는 쪽) */
function around(e,r,ux,uy,w){let k=0;for(const o of r.enemies){if(o===e||!up(o)||o.spawnState!=='active')continue;const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy);if(d>YIELD||d<1e-6||dx*ux+dy*uy<-.5*d)continue;const s=dy*ux-dx*uy;/* 앞선 몹이 왼쪽이면 오른쪽으로 */w.side??=s>0?-1:1;k=Math.max(k,2.2*(1-d/YIELD)+.5);}if(!k)w.side=undefined;return k*(w.side||0);}
function stride(r,dt){const p=plans.get(r);if(!p||!p.walk.size||!(dt>0)||dt>1||G(()=>loading||modal,false))return;const t=T(),h=player;
 for(const [e,w] of p.walk){const d=Math.hypot(e.x-h.x,e.y-h.y);if(!up(e)||e.attack||d<=STRIDE.near||!(h.hp>0)){p.walk.delete(e);continue;}
  if(!w.road||t-w.at>STRIDE.look||t<w.at){w.at=t;w.road=clearLine(e,h,r)?[{x:h.x,y:h.y}]:findPath({x:e.x,y:e.y},{x:h.x,y:h.y},r,.31);if(!Array.isArray(w.road)||!w.road.length){p.walk.delete(e);continue;}w.road=w.road.slice();}
  let left=STRIDE.speed*dt-Math.hypot(e.x-w.x,e.y-w.y);while(left>1e-4&&w.road.length){const q=w.road[0],a=Math.hypot(q.x-e.x,q.y-e.y);if(a<.12){w.road.shift();continue;}const m=Math.min(left,a),ux=(q.x-e.x)/a,uy=(q.y-e.y)/a,k=around(e,r,ux,uy,w);let x=e.x+ux*m,y=e.y+uy*m;if(k){const n=Math.hypot(1,k),X=e.x+(ux-uy*k)/n*m,Y=e.y+(uy+ux*k)/n*m;if(!blocked(X,Y,.28,r)){x=X;y=Y;}else w.side=-w.side;}if(blocked(x,y,.28,r)){w.at=-9;break;}e.x=x;e.y=y;left-=m;}
  w.x=e.x;w.y=e.y;}}
/* 중간보스(R1685 의 차례에 들지 않는다)는 영웅의 앞을 가리지 않는 옆이나 뒤로, 다른 적과 떨어진 쪽으로 다가선다. 한 번 고른 쪽은 잠시 지킨다 */
const post=new WeakMap();
/* 걸어 들어오는 몹의 AI 걸음도 앞선 몹을 비켜 간다 */
function passing(e,goal){const r=G(()=>room,null),w=r&&plans.get(r)?.walk.get(e);if(!w||!goal)return null;const q=w.road?.[0]||goal,a=Math.hypot(q.x-e.x,q.y-e.y);if(a<.3)return null;const ux=(q.x-e.x)/a,uy=(q.y-e.y)/a,k=around(e,r,ux,uy,w);if(!k)return null;const n=Math.hypot(1,k),g={x:e.x+(ux-uy*k)/n*1.2,y:e.y+(uy+ux*k)/n*1.2};if(blocked(g.x,g.y,.34,r)){w.side=-w.side;return null;}return g;}
function besides(e,goal){const r=G(()=>room,null),p=r&&plans.get(r);if(!p||!e?.wardChampionR81||e.attack||!goal)return null;const h=player,d=Math.hypot(e.x-h.x,e.y-h.y);if(d>4||Math.hypot(goal.x-h.x,goal.y-h.y)>.3)return null;
 const t=T(),R=Math.max(.8,(+e.combatProfile?.attackShape?.range||1)*.75),a0=Math.atan2(e.y-h.y,e.x-h.x),at=a=>({x:h.x+Math.cos(a)*R,y:h.y+Math.sin(a)*R});let w=post.get(e);
 if(!w||t-w.t>1.6||t<w.t){let best=null,v=1e9;for(let k=-6;k<=6;k++){const a=a0+k*.5,q=at(a);if(blocked(q.x,q.y,.34,r))continue;const sx=(q.x-q.y)-(h.x-h.y),sy=(q.x+q.y)-(h.x+h.y);let c=Math.abs(k)*.12+(sy>-.05?Math.max(0,1.1-Math.abs(sx))*3:0);
   for(const o of r.enemies)if(o!==e&&up(o)&&o.spawnState==='active'&&Math.hypot(o.x-h.x,o.y-h.y)<4){const ox=(o.x-o.y)-(q.x-q.y),oy=((o.x+o.y)-(q.x+q.y))/2;c+=Math.max(0,1.5-Math.abs(ox))*Math.max(0,1-Math.abs(oy)/2.2)*1.6;}
   if(c<v){v=c;best=a;}}if(best===null)return null;w={t,a:best};post.set(e,w);}
 const q=at(w.a);return Math.hypot(q.x-e.x,q.y-e.y)<.15?null:q;}
if(typeof moveAI3==='function'){const base=moveAI3;moveAI3=function(e,goal,...a){let q=null;try{q=passing(e,goal)||besides(e,goal);}catch(err){fail(err);}return base.call(this,e,q||goal,...a);};}
/* 모인 뒤에 새로 선 몹(R1206 의 홑몹)도 셋을 넘으면 그 장면 안에 숨겨 물려준다 */
function late(r,p){let L=null;for(const e of r.enemies){if(p.known.has(e))continue;p.known.add(e);L??=ranks(r);if(L.length<=p.z.most||!L.includes(e)||e.hp<e.maxHp)continue;const h=L.find(o=>o!==e&&!o.wardChampionR81)||L[0];e.spawnState='hidden';e.attack=null;waiting.add(e);spare.set(e,h);L=L.filter(o=>o!==e);}}
function step(){const r=G(()=>room,null),p=r&&plans.get(r);if(!p||G(()=>loading||modal,false))return;const t=T();
 if(!planOf(r)||phaseOf(r)!=='rally'){free(r);return;}
 if(p.next-t>5)p.next=t;late(r,p);relink(r);while(p.q.length&&!up(p.q[0].e))p.q.shift();const v=p.q[0];if(!v)return;
 const L=ranks(r),champ=L.find(e=>e.wardChampionR81),e=v.e;p.gone=!L.length;
 if(p.pair>0&&!e.wardChampionR81&&!v.opens);else{p.pair=0;let hp=0,max=0;for(const o of L){hp+=o.hp;max+=o.maxHp;}/* 중간보스 둘이 함께 서지는 않는다 */if(champ&&(e.wardChampionR81||L.length>1)||L.length>=p.z.most||hp>max*p.z.tired&&(L.length>1||champ)){p.asked=null;p.spot=null;p.k=0;return;}}
 if(L.length>=p.z.most||t<p.next)return;p.asked??=t;if(t<p.asked)p.asked=t;
 const W=D().walk,h=player;if(!(h.hp>0))return;if(p.spot&&!W.outside(p.spot)){p.spot=null;p.k=0;}
 if(!p.spot){if(t-p.asked<WAIT){/* 앞서 들어온 적의 반대쪽 옆부터 찾는다: 같은 길로 줄지어 와 한 덩어리가 되지 않게 */const a=p.from==null?Math.atan2(p.c.y-h.y,p.c.x-h.x):p.from,q={c:{x:h.x+Math.cos(a+(p.from==null?0:p.turn*SIDE))*4,y:h.y+Math.sin(a+(p.from==null?0:p.turn*SIDE))*4},spot:null,k:p.k,next:p.next};W.seek(q,r,h);/* 짝의 둘째는 첫째와 같은 쪽이면 잠깐 더 찾아본다 */if(q.spot&&p.pair>0&&p.from!=null&&t-p.asked<1.2&&Math.cos(Math.atan2(q.spot.y-h.y,q.spot.x-h.x)-p.from)>.5)q.spot=null;p.spot=q.spot;p.k=q.k;if(q.next>p.next)p.next=q.next;return;}/* 걸어올 길이 없으면 모일 자리에 그대로 선다 */const s=G(()=>window.__STORYWORLD_RALLY_WAVES_R905__.spot(e,r),null);waiting.delete(e);if(s){e.x=e.homeX=s.x;e.y=e.homeY=s.y;}e.nav=[];e.spawnState='active';e.graceUntil=t+.9;e.cd=Math.max(.8,+e.cd||0);e.state='idle';e.attack=null;stats.placed++;}
 else{p.from=Math.atan2(p.spot.y-h.y,p.spot.x-h.x);p.turn=-p.turn;waiting.delete(e);W.come(e,p,r);p.walk.set(e,{x:e.x,y:e.y,road:null,at:-9});shine.set(e,{t,off:null});stats.came++;}
 p.q.shift();p.spot=null;p.k=0;p.asked=null;p.next=t+GAP;p.pair=1;
 if(v.opens)G(()=>toast('다음 상대가 들어옵니다 · '+(v.bout+1)+'/'+p.bouts,2.2));}
if(typeof tick==='function'){const base=tick;tick=function(...a){const out=base.apply(this,a);try{step();stride(G(()=>room,null),+a[0]||0);lively(G(()=>room,null),+a[0]||0);}catch(e){fail(e);}return out;};}
if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){try{const r=G(()=>room,null);if(e&&!e.deadRecorded&&r&&plans.has(r)){const mine=r.enemies.filter(o=>spare.get(o)===e&&up(o));if(mine.length){D().bequeath(e,mine.flatMap(o=>[o.id,...D().heirs(o)]));r.enemies=r.enemies.filter(o=>!mine.includes(o));stats.heirs+=mine.length;}}}catch(err){fail(err);}return base.apply(this,[e,...a]);};}
function set(p={}){if(typeof p.on==='boolean')on=p.on;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}if(!on)G(()=>free(room));return{on};}
/* 가운데 방에서 한꺼번에 나서는 보통 몹의 수(R1685 가 읽는다). 중간보스는 따로 친다 */
const leads=r=>planOf(r)&&plans.has(r)?(r.difficultyR63==='hard'||r.difficultyR63==='hell'?2:1):0;
window.__STORYWORLD_SMALL_FIGHTS_R4240__=Object.freeze({revision:REV,KEY,BASE,ZONES,planOf,leads,entering,settle:r=>{const p=plans.get(r);if(p&&planOf(r))late(r,p);},set,pick,onRally,resume,held:e=>waiting.has(e),spares:r=>G(()=>plans.has(r)?r.enemies.reduce((n,e)=>n+(spare.has(e)&&up(e)?1:0),0):0,0),
 inspect:()=>({revision:REV,on,stats:{...stats},lastError,plan:G(()=>{const p=plans.get(room);return p?{left:p.q.length,bouts:p.bouts}:null;},null)})});
})();
