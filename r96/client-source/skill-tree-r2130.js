/* R2130 검의 길 — 환도 스킬트리 시험판(사용자 2026-12-24 "핵 앤 슬래쉬 … 스킬트리 … 모든걸 반영해서, 자가개선루프").
 *  · 숫자를 올리는 나무가 아니라 '싸우는 모양'을 바꾸는 나무다. 최종 피해 성장은 자아 회복도(R2100)가 맡는다. 새 키 없음(A·Q·W·E·R 그대로, 창은 원래 K).
 *  · 스물네 자리, 점수는 레벨을 따라 열두 점까지(원래 스킬 점수와 따로). 가운데 줄기에서 발도·검풍·묵영 세 가지가 뻗고, 붉은 실로 묶인 이음 자리가 두 가지를 섞는다.
 *    가지 끝 자리(2점)는 큰 이득과 대가가 함께 온다. 서로 막는 자리(이어 거두기/깊은 칼집 …)는 하나만.
 *  · 추천 길 셋을 스스로 따라 찍는다(기본). 손으로 찍거나 되돌리면 그때부터 손에 맡긴다. 되돌리기는 공짜(보스와 싸우는 동안만 못 함).
 *  · 무한생존은 그 판의 레벨로 따로 찍는다(이야기 저장은 건드리지 않음). 이야기 쪽은 R62 가 지켜 주는 칸(pointDropClaimsR64)에 표식으로 적어 저장 모양을 바꾸지 않는다.
 *  · 조종 중인 환도에게만 붙는다. 배치·소환 몸, EGO 형상, 함께 하기에는 붙지 않는다.
 *  · 발검·검풍·종섬의 모양은 hwando-chain-r590.js 가 mod(이름,원래값)을 물어 바꾼다. 여기서는 먹 자국·먹 터짐·고인 먹·꿰뚫기·묶기·숨을 맡는다.
 *  · 그림은 이미 심사를 지난 시트를 다시 쓴다(R984 먹 튐). 렉: 터짐 그림 10장·자국 14개·고인 먹 6개, 한 틱에 터짐 6번, 엔진 이펙트 줄에는 표지 하나만.
 *  끄기: localStorage['storyworld.r2130.tree']='off'
 */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SKILL_TREE_R2130__)return;
const REV='R2130-skill-tree-1',KEY='storyworld.r2130.tree',RUNKEY='storyworld.r2130.run',F=Object.freeze;
// ── 규칙(순수) ───────────────────────────────────────────────────────────────────────────────────────────────
const LEVELS=F([2,3,5,7,9,12,15,19,24,30,37,45]);// 이 레벨에 닿을 때마다 1점
const BRANCH=F({iai:'발도',wind:'검풍',ink:'묵영',link:'이음',root:'뿌리'});
const N=(name,branch,x,y,from,text,mod,o={})=>F({name,branch,x,y,cost:o.cost||1,from:F(from||[]),all:o.all?F(o.all):undefined,not:o.not?F(o.not):undefined,text,mod:F(mod)});
const NODES=F({
 d1:N('스며드는 숨','root',404,566,['root'],'적을 쓰러뜨릴 때마다 체력이 1% 돌아옵니다. 1초에 3%까지입니다.',{killHeal:.01}),
 d2:N('먹빛 옷자락','root',300,584,['d1'],'셋 넘게 한꺼번에 쓰러뜨리면 1.2초 동안 받는 피해가 30% 줄어듭니다.',{multiGuard:.3}),
 i1:N('고른 숨','iai',395,472,['root'],'칼을 거두고 발검을 준비하는 시간이 2초에서 1.4초로 짧아집니다.',{sheathIdle:1.4,drawMult:1.55}),
 i2:N('긴 칼끝','iai',290,412,['i1'],'발검이 칼끝보다 한 칸 반쯤 더 곧게 뻗어 줄 위의 적을 모두 꿰뚫습니다.',{pierce:1.6}),
 i3a:N('이어 거두기','iai',172,366,['i2'],'발검으로 쓰러뜨리면 다음 베기도 발검이 됩니다. 체력이 거의 다한 적은 발검 한 번에 끊어집니다.',{drawChain:true,drawCut:.2},{not:['i3b']}),
 i3b:N('깊은 칼집','iai',236,304,['i2'],'발검에 맞은 적이 0.5초 동안 그 자리에 묶입니다. 보스는 묶이지 않습니다.',{drawHold:.5},{not:['i3a']}),
 i4:N('지나온 길','iai',268,506,['i1'],'유영보로 적을 쓰러뜨릴 때마다 유영보가 0.7초 빨리 돌아옵니다. 한 번 쓸 때 세 번까지입니다.',{dashRefund:.7}),
 i5:N('세 갈래 종섬','iai',122,254,['i3a','i3b'],'환수검의 마지막 일격이 부채처럼 세 줄로 갈라집니다.',{finaleFan:.62}),
 i6:N('한 칼','iai',86,134,['i5'],'모든 기본 공격이 발검이 됩니다. 대신 칼이 느려져 한 번 한 번이 무거워집니다.',{alwaysDraw:true,drawMult:2.1,drawInterval:1.7},{cost:2}),
 w1:N('바람 한 장 더','wind',605,472,['root'],'정화 연참 뒤에 날아가는 칼바람이 두 장에서 세 장이 됩니다.',{windCount:3,windMult:.36,windSpread:.17,maxBlades:10}),
 w2:N('멀리 가는 바람','wind',710,412,['w1'],'칼바람이 여섯 칸 대신 여덟 칸 반을 날아갑니다.',{windRange:8.5}),
 w3a:N('되돌아오는 바람','wind',828,366,['w2'],'칼바람이 끝에 닿으면 돌아오면서 한 번 더 벱니다. 몸을 두르는 바람이라면 더 오래 남습니다.',{windReturn:.6},{not:['w3b']}),
 w3b:N('갈라지는 바람','wind',764,304,['w2'],'칼바람이 처음 벤 적에게서 둘로 갈라집니다. 몸을 두르는 바람이라면 걷힐 때 밖으로 흩어집니다.',{windSplit:.55},{not:['w3a']}),
 w4:N('걸음 바람','wind',732,506,['w1'],'기본 공격을 네 번 할 때마다 칼바람 한 장이 함께 나갑니다.',{stepWind:4}),
 w5:N('두르는 바람','wind',890,200,['w3a','w3b'],'칼바람이 3초 넘게 몸 둘레를 돌며 다가오는 적을 거듭 벱니다. 대신 멀리 날아가지 않습니다.',{windOrbit:3.2,orbitMult:.9},{cost:2}),
 k1:N('먹 자국','ink',500,392,['root'],'기본 공격에 맞은 적에게 먹 자국이 남습니다. 자국이 있는 적이 쓰러지면 먹이 터져 둘레를 벱니다.',{inkMark:6,inkRadius:1.7}),
 k2:N('번지는 먹','ink',500,290,['k1'],'먹 터짐에 맞은 적에게도 자국이 옮아 터짐이 꼬리를 뭅니다.',{inkSpread:4}),
 k3a:N('고인 먹','ink',428,204,['k2'],'먹이 터진 자리에 먹물이 고여, 밟은 적의 걸음을 2.5초 동안 늦춥니다.',{inkPool:2.5},{not:['k3b']}),
 k3b:N('튀는 먹','ink',572,204,['k2'],'먹이 훨씬 넓게 튑니다. 하나하나의 아픔은 조금 옅어집니다.',{inkRadius:2.4,inkMult:.82},{not:['k3a']}),
 k4:N('그림자 붓','ink',608,312,['k1'],'월섬 회천의 분신이 벤 적에게도 먹 자국이 남습니다.',{cloneMark:true}),
 k5:N('산 먹','ink',500,96,['k3a','k3b'],'같은 적에게 자국을 세 번 남기면 산 채로 터집니다. 보스에게도 통합니다. 대신 칼 자체의 아픔은 줄어듭니다.',{inkAlive:3,basicMult:.8},{cost:2}),
 x1:N('칼바람 발검','link',500,484,[],'발검할 때마다 칼바람 한 장이 따라 나갑니다.',{drawWind:true},{all:['i2','w1']}),
 x2:N('먹 묻은 바람','link',632,392,[],'칼바람에 맞은 적에게도 먹 자국이 남습니다.',{windMark:true},{all:['w2','k1']}),
 x3:N('끊어 베기','link',384,378,[],'먹 자국이 있는 적을 발검으로 베면 자국이 곧바로 터집니다.',{drawPop:true},{all:['i2','k1']})});
const IDS=F(Object.keys(NODES));
const PLANS=F({
 iai:F({name:'한칼',branch:'iai',line:'느리고 무거운 발검 한 번에 줄지어 벱니다.',order:F(['i1','i2','i4','i3a','i5','i6','w1','x1','k1','x3','d1'])}),
 wind:F({name:'칼바람',branch:'wind',line:'몸을 두르는 바람으로 무리 속을 걸어 다닙니다.',order:F(['w1','w2','w4','w3b','w5','k1','x2','i1','i2','x1','d1'])}),
 ink:F({name:'먹그림자',branch:'ink',line:'쓰러진 적이 터지고 그 먹이 또 번집니다.',order:F(['k1','k2','k4','k3b','k5','w1','w2','x2','i1','i2','x3'])})});
const has=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(NODES,id),arr=v=>Array.isArray(v)?v:[];
function pointsAt(level){const l=typeof level==='number'?level:NaN;if(!(l>=1))return 0;let n=0;for(const q of LEVELS)if(l>=q)n++;return n;}
const spent=ids=>arr(ids).reduce((s,i)=>s+(has(i)?NODES[i].cost:0),0);
const linked=(own,id)=>{const n=NODES[id];return n.all?n.all.every(q=>own.includes(q)):n.from.some(q=>q==='root'||own.includes(q));};
function canLearn(owned,id,total){const own=arr(owned);if(!has(id))return {ok:false,why:'unknown'};if(own.includes(id))return {ok:false,why:'owned'};if(!linked(own,id))return {ok:false,why:'path'};
 if(NODES[id].not?.some(q=>own.includes(q)))return {ok:false,why:'not'};if(!(total-spent(own)>=NODES[id].cost))return {ok:false,why:'points'};return {ok:true};}
function canForget(owned,id){const own=arr(owned);if(!has(id)||!own.includes(id))return {ok:false,why:'owned'};const rest=own.filter(q=>q!==id),keep=[];
 for(let go=true;go;){go=false;for(const q of rest)if(!keep.includes(q)&&linked(keep,q)){keep.push(q);go=true;}}return keep.length===rest.length?{ok:true}:{ok:false,why:'path'};}
function clean(ids,level){const L=arr(ids),out=[],pts=pointsAt(level);for(let go=true;go;){go=false;for(const id of L)if(has(id)&&canLearn(out,id,pts).ok){out.push(id);go=true;}}return out;}
function follow(owned,plan,level){const out=clean(owned,level),pl=typeof plan==='string'&&Object.prototype.hasOwnProperty.call(PLANS,plan)?PLANS[plan]:null,pts=pointsAt(level);if(!pl)return out;
 for(let go=true;go;){go=false;for(const id of pl.order){const c=canLearn(out,id,pts);if(c.ok){out.push(id);go=true;}else if(c.why==='points')return out;}}return out;}
// 뒤에 적힌 자리(가지 끝에 가까운 자리)가 같은 이름의 값을 덮는다
function modsOf(ids){const m={};for(const id of IDS)if(arr(ids).includes(id))Object.assign(m,NODES[id].mod);return m;}
function burstDamage(o){const ap=o?.ap,hp=o?.maxHp;if(!Number.isFinite(ap)||!(ap>0)||typeof hp!=='number'||!(hp>0))return 0;const v=Math.max(ap*.6,Math.min(ap*5,hp*.25));return o.boss?Math.min(v,ap*.8):v;}
const keyOf=(hero,id)=>'r64:r2130.'+hero+'.'+id;
function fromKeys(claims,hero){return claims&&typeof claims==='object'?IDS.filter(id=>claims[keyOf(hero,id)]===true):[];}
const pure=F({LEVELS,BRANCH,NODES,PLANS,pointsAt,spent,canLearn,canForget,clean,follow,modsOf,burstDamage,keyOf,fromKeys});
// ── 게임 읽기 ────────────────────────────────────────────────────────────────────────────────────────────────
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const HERO='hwando',BURST_MAX=10,MARK_MAX=60,MARK_DRAW=14,POOL_MAX=6,QUEUE_MAX=40,PER_TICK=6,STEP=.075,POP_GAP=.6;
const stats={draws:0,pierce:0,cuts:0,holds:0,marks:0,bursts:0,burstHits:0,chainMax:0,pools:0,refunds:0,heal:0,guards:0,winds:0,learned:0,forgot:0,autos:0,dropped:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const T=()=>{const t=G(()=>time,0);return fin(t)?t:0;},P=()=>G(()=>player,null);
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),null);return !m||m==='off';};
const survival=()=>G(()=>!!window.__STORYWORLD_SURVIVAL_R600__.here(),false);
const isBody=p=>!!(p&&(p.r720Ally||p.r952Ally||p.r949Ally||p.r949Summon||p.r1157Summon||p.bodyOf));
const egoForm=()=>G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.formActive()===true,false);
const mine=p=>!!p&&p===P()&&p.hero===HERO&&!isBody(p)&&!egoForm();// 조종 중인 환도(EGO 형상 아님)
const active=p=>on&&mine(p)&&solo();
const isBoss=e=>!!(e&&(e.boss||e.midboss||e.miniBoss||e.samongBoss||e.sinBoss||e.majorBoss||e.bossR104||e.r600Boss));
const foes=()=>G(()=>liveEnemies(),[])||[],power=()=>{const v=G(()=>attackPower(),0);return fin(v)&&v>0?v:0;};
const line=(a,b)=>G(()=>clearLine(a,b,room),true)!==false;
// ── 배운 자리 ────────────────────────────────────────────────────────────────────────────────────────────────
//  이야기: R62 상태의 pointDropClaimsR64 에 true 로. 무한생존: 그 판 동안만(run). qaBuild 는 검사·재기용으로 둘 다 덮는다
let force=null,run=null,cache=null,cacheKey='';
const claims=()=>G(()=>window.__STORYWORLD_PROGRESSION_R62__.state(player).pointDropClaimsR64,null);
const flag=(c,k)=>!!c&&c[keyOf(HERO,k)]===true,setFlag=(c,k,v)=>{if(!c)return;if(v)c[keyOf(HERO,k)]=true;else delete c[keyOf(HERO,k)];};
const planOfRun=()=>{const s=G(()=>JSON.parse(localStorage.getItem(RUNKEY)||'null'),null);return s&&PLANS[s.plan]?s.plan:'iai';};
function runState(){const s=G(()=>window.__STORYWORLD_SURVIVAL_R600__.state(),null),lv=fin(+s?.lv)?+s.lv:1;
 if(!run||lv<run.lv||run.body!==P())run={ids:[],plan:planOfRun(),auto:true,lv,body:P()};run.lv=lv;return run;}
function book(){if(survival()){const r=runState();return {ctx:'survival',level:r.lv,ids:r.ids,plan:r.plan,auto:r.auto};}
 const c=claims(),plan=Object.keys(PLANS).find(k=>flag(c,'plan-'+k))||'iai';return {ctx:'story',level:+P()?.level||1,ids:fromKeys(c,HERO),plan,auto:!flag(c,'hand')};}
function write(b,ids){if(b.ctx==='survival')run.ids=ids.slice();else{const c=claims();if(!c)return;for(const id of IDS)setFlag(c,id,ids.includes(id));}cache=null;}
function owned(){if(force)return force;const b=book(),k=b.ctx+b.level+b.ids.join();if(cache&&cacheKey===k)return cache.ids;const ids=clean(b.ids,b.level);cache={ids,mods:modsOf(ids)};cacheKey=k;return ids;}
let mods=F({}),modsAt=-1,modsFor=null;
function refresh(){modsAt=T();modsFor=P();mods=force?modsOf(force):(owned(),cache?.mods||modsOf([]));}
function mod(k,d,body=P()){if(!active(body))return d;if(modsFor!==body||!(Math.abs(T()-modsAt)<.5))refresh();return Object.prototype.hasOwnProperty.call(mods,k)?mods[k]:d;}
const M=(k,d)=>mod(k,d);
function sync(say=true){if(force||!mine(P())||!solo()||!on)return;const b=book();if(!b.auto)return;const now=clean(b.ids,b.level),next=follow(now,b.plan,b.level);if(next.length<=now.length)return;
 const fresh=next.filter(i=>!now.includes(i));write(b,next);refresh();stats.autos+=fresh.length;
 if(say)G(()=>toast(now.length||fresh.length===1?'검의 길 「'+NODES[fresh.at(-1)].name+'」 · K 창에서 볼 수 있습니다':'검의 길이 열렸습니다 · K 창에서 볼 수 있습니다',2.6));}
const bossFight=()=>G(()=>!!room.engaged&&room.enemies.some(e=>e.boss&&e.hp>0),false);
function learn(id){const b=book(),ids=clean(b.ids,b.level),c=canLearn(ids,id,pointsAt(b.level));if(!mine(P()))return {ok:false,why:'hero'};if(!c.ok)return c;if(bossFight())return {ok:false,why:'boss'};write(b,[...ids,id]);hand(true);refresh();stats.learned++;return {ok:true};}
function forget(id){const b=book(),ids=clean(b.ids,b.level),c=canForget(ids,id);if(!mine(P()))return {ok:false,why:'hero'};if(!c.ok)return c;if(bossFight())return {ok:false,why:'boss'};write(b,ids.filter(q=>q!==id));hand(true);refresh();stats.forgot++;return {ok:true};}
function hand(v){if(survival())runState().auto=!v;else setFlag(claims(),'hand',v);}
function clear(){if(bossFight())return {ok:false,why:'boss'};write(book(),[]);hand(true);refresh();return {ok:true};}
function choose(plan){if(!Object.prototype.hasOwnProperty.call(PLANS,plan))return {ok:false,why:'unknown'};if(!mine(P()))return {ok:false,why:'hero'};if(bossFight())return {ok:false,why:'boss'};
 if(survival()){runState().plan=plan;G(()=>localStorage.setItem(RUNKEY,JSON.stringify({plan})));}else{const c=claims();for(const k of Object.keys(PLANS))setFlag(c,'plan-'+k,k===plan);}
 write(book(),[]);hand(false);sync(false);refresh();return {ok:true};}
function setAuto(v){hand(!v);if(v)sync(false);refresh();return !!v;}
// ── 싸움 ────────────────────────────────────────────────────────────────────────────────────────────────────
const marks=new Map(),holds=new Map(),pools=[],queue=[],vis=[],kills=[];let inBasic=null,ready=false,step=0,serial=0,src=null,healLeft=1,guardUntil=-1e9,dash={at:-1,n:0},lastT=null;
function wipe(){marks.clear();holds.clear();pools.length=0;queue.length=0;vis.length=0;kills.length=0;ready=false;inBasic=null;guardUntil=-1e9;disarm();}
const drawReady=()=>ready&&!!M('drawChain',false);
function basicStart(draw){if(!active(P()))return;inBasic={draw,hit:new Set(),killed:false};if(draw)ready=false;}
function basicEnd(){if(inBasic)inBasic.done=true;}
// 휘두름이 끝난 뒤: 발검이면 꿰뚫기·따라가는 바람, 네 번째마다 걸음 바람(한 번에 한 장만)
function basicDone(o){const b=inBasic;inBasic=null;if(!b||!active(P()))return;let wind=false;const p=P();
 if(o.sheathed){stats.draws++;const R=M('pierce',0);if(R>0){const e=rayEnd(p,o.a,R+(+G(()=>HEROES[HERO].range,1.9)||1.9)),q={draw:true,hit:b.hit,killed:b.killed};inBasic=q;try{along(p,e,.55,o.pw*.7,'pierce',b.hit);}finally{inBasic=null;}b.killed=q.killed;}
  if(b.killed&&M('drawChain',false))ready=true;if(M('drawWind',false))wind=true;}
 const n=M('stepWind',0);if(n>0&&++step%n===0)wind=true;if(wind){stats.winds++;G(()=>window.__STORYWORLD_HWANDO_CHAIN_R590__.wind(o.a));}}
function rayEnd(o,a,R){const ux=Math.cos(a),uy=Math.sin(a);let x=o.x,y=o.y;for(let d=.2;d<=R+1e-9;d+=.2){const nx=o.x+ux*d,ny=o.y+uy*d;if(G(()=>blocked(nx,ny,.2,room),false))break;x=nx;y=ny;}return {x,y};}
function source(tag){return {kind:'story-hwando-tree-r2130',attackKind9:'skill',friendly:true,owner:'hero',sourceHero:HERO,sourceSlot:'a',attackId9:'r2130:'+tag+(++serial),r2130:tag};}
function strike(e,v,o){if(!(v>0)||!fin(v)||!(e?.hp>0)||G(()=>damageable3(e),true)===false)return 0;const h=e.hp;if(!hitEnemy(e,v,o))return 0;return Math.max(0,h-Math.max(0,e.hp));}
const say=(e,v)=>G(()=>floatText(Math.round(v),e.x,e.y));
function along(a,b,r,v,tag,skip){const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;if(!(L>.01))return;const o=source(tag);for(const e of foes()){if(skip.has(e)||!fin(e.x)||!fin(e.y))continue;const t=clamp(((e.x-a.x)*dx+(e.y-a.y)*dy)/L,0,1),c={x:a.x+dx*t,y:a.y+dy*t};
  if(Math.hypot(e.x-c.x,e.y-c.y)>=r+(e.radius||0)||!line(c,e))continue;skip.add(e);const d=strike(e,v,o);if(d>0){stats.pierce++;say(e,d);}}}
// 먹 자국: 바로 벤 자국은 깊이 0, 번진 자국은 터질 때마다 한 층씩 깊어져 네 층에서 멈춘다
function mark(e,depth=0){const life=M('inkMark',0);if(!(life>0)||!e||!(e.hp>0))return null;const m=marks.get(e),t=T();if(!m&&marks.size>=MARK_MAX){const k=marks.keys().next().value;marks.delete(k);}
 const q={until:t+life,t0:m?.t0??t,n:(m?.n||0)+1,depth:depth?Math.max(m?.depth||0,depth):0,pop:m?.pop??-1e9};marks.set(e,q);stats.marks++;arm();return m||null;}
function pop(e,depth,alive){if(queue.length>=QUEUE_MAX){stats.dropped++;return;}queue.push({at:T()+(depth?STEP:0),x:e.x,y:e.y,hp:alive?1:e.maxHp,depth,alive,foe:e});arm();}
function burst(q){const p=P(),R=M('inkRadius',0);if(!(R>0)||!active(p))return;const ap=power()*M('inkMult',1),o=source('burst'),chain=M('inkSpread',0),t=T();stats.bursts++;stats.chainMax=Math.max(stats.chainMax,q.depth);
 vis.push({x:q.x,y:q.y,t0:t,r:R,flip:serial&1});while(vis.length>BURST_MAX)vis.shift();const pl=M('inkPool',0);if(pl>0){pools.push({x:q.x,y:q.y,t0:t,until:t+pl,r:1.35});while(pools.length>POOL_MAX)pools.shift();stats.pools++;}
 let n=0;const fx0=G(()=>effects.length,0);for(const e of foes()){if(!fin(e.x)||!fin(e.y)||Math.hypot(e.x-q.x,e.y-q.y)>R+(e.radius||0)*.5||!line(q,e))continue;
  let v=burstDamage({maxHp:q.hp,ap,boss:isBoss(e)});if(q.alive&&!isBoss(e))v=ap*1.2;if(chain>0&&q.depth<chain&&!(q.alive&&e===q.foe))mark(e,q.depth+1);const d=strike(e,v,o);if(d>0){n++;stats.burstHits++;if(n<=3)say(e,d);}}
 if(n>2)hush(fx0);G(()=>sound('enemyHit'));}
// 한 번에 여럿이 맞을 때 엔진이 하나하나 남기는 섬광은 둘만 두고 걷는다(먹 그림이 보이고 가벼워진다)
function hush(n0){let k=0;for(let i=n0;i<effects.length;){const f=effects[i];if(f&&(f.type==='burst'||f.type==='e568HeroImpact'||f.type==='pxfSprite')&&++k>2)effects.splice(i,1);else i++;}}
function hold(e,sec){if(isBoss(e)||!(sec>0))return;holds.set(e,T()+sec);if(!e.attack&&fin(e.cd))e.cd=Math.max(e.cd,sec);stats.holds++;}
function onHit(base,self,e,v,rest){const o=rest[0],p=P();if(!e||!(e.hp>0)||!active(p))return base.apply(self,[e,v,...rest]);
 const tag=o?.r2130,basic=inBasic&&!inBasic.done&&!o?.sourceSlot,draw=inBasic?.draw&&(basic||tag==='pierce'),was=marks.get(e)||null,old=src;src=o||null;let set=false,r;
 try{if(basic){inBasic.hit.add(e);const k=M('basicMult',1);if(k!==1&&fin(v))v*=k;}
  if(basic||(o?.r348Clone&&M('cloneMark',false))||((o?.r590==='wind'||o?.r590==='orbit')&&M('windMark',false))){mark(e);set=true;}
  r=base.apply(self,[e,v,...rest]);
  if(!r&&set){if(was)marks.set(e,was);else marks.delete(e);}
  if(r&&e.hp>0){
   if(draw){const cut=M('drawCut',0),h=M('drawHold',0);if(cut>0&&!isBoss(e)&&e.hp<=e.maxHp*cut){stats.cuts++;base.apply(self,[e,e.hp*6+1,...rest]);}else if(h>0)hold(e,h);}
   const m=marks.get(e),al=M('inkAlive',0);
   if(m&&e.hp>0&&T()-m.pop>=POP_GAP&&tag!=='burst'&&((al>0&&m.n>=al)||(draw&&was&&M('drawPop',false)))){m.n=0;m.pop=T();pop(e,m.depth,true);}}
 }finally{src=old;}return r;}
function onKill(e){const p=P();if(!active(p)||isBody(p))return;const t=T(),m=marks.get(e);if(m){marks.delete(e);pop(e,m.depth,false);}holds.delete(e);if(inBasic)inBasic.killed=true;
 const h=M('killHeal',0),mx=G(()=>maxHP(),0);if(h>0&&mx>0&&p.hp>0&&healLeft>0){const v=Math.min(h,healLeft)*mx,n=Math.min(mx,p.hp+v);healLeft-=Math.min(h,healLeft);stats.heal+=n-p.hp;p.hp=n;}
 const g=M('multiGuard',0);if(g>0){kills.push(t);while(kills.length&&t-kills[0]>.35)kills.shift();if(kills.length>=3){guardUntil=t+1.2;kills.length=0;stats.guards++;}}
 const f=M('dashRefund',0);if(f>0&&src?.sourceSlot==='e'){const rd=p.storyWER?.ready,k=HERO+':e',v=+rd?.[k];if(v>t){if(Math.abs(v-dash.at)>.001)dash={at:v,n:0};if(dash.n<3){dash.n++;rd[k]=Math.max(t,v-f);dash.at=rd[k];stats.refunds++;}}}}
function slowOf(a){if(!pools.length)return 1;for(const q of pools)if(Math.hypot(a.x-q.x,a.y-q.y)<=q.r)return .65;return 1;}
function onTick(){const t=T(),dt=lastT==null?0:clamp(t-lastT,0,.5);if(lastT!=null&&t<lastT-1)wipe();lastT=t;healLeft=Math.min(.03,healLeft+.03*dt);
 if(!queue.length&&!marks.size&&!pools.length&&!vis.length&&!holds.size)return;
 if(!active(P())){wipe();return;}
 let n=0;for(let i=0;i<queue.length&&n<PER_TICK;){if(t>=queue[i].at-1e-9){const q=queue.splice(i,1)[0];n++;burst(q);}else i++;}
 for(const [e,m] of marks)if(t>=m.until||!(e.hp>0)||e.deadRecorded)marks.delete(e);for(const [e,u] of holds)if(t>=u||!(e.hp>0))holds.delete(e);
 for(let i=pools.length-1;i>=0;i--)if(t>=pools[i].until)pools.splice(i,1);for(let i=vis.length-1;i>=0;i--)if(t-vis[i].t0>=LIFE)vis.splice(i,1);
 if(marks.size||pools.length||vis.length||queue.length)arm();else disarm();}
// ── 그림(R984 먹 튐 시트) ────────────────────────────────────────────────────────────────────────────────────
const SHEET=F({path:'assets/r945/hwando-ink-burst.webp',c:256,cols:6,frames:12,span:180}),LIFE=.5;
const SENT={type:'r2130-skill-tree',x:0,y:0,age:0,life:Infinity,r2130Sentinel:true};
function arm(){try{if(Array.isArray(effects)&&!effects.includes(SENT)){SENT.age=0;effects.push(SENT);}}catch(_){}}
function disarm(){try{const i=effects.indexOf(SENT);if(i>=0)effects.splice(i,1);}catch(_){}}
let asked=0;function sheet(){const im=G(()=>readyImage(SHEET.path)?.image,null);if(im)return im;const t=Date.now();if(t-asked>1500){asked=t;G(()=>{Promise.resolve(ensureImages([SHEET.path])).catch(()=>{});});}return null;}
function cell(im,fr,x,y,s,sy,a,flip){ctx.save();try{ctx.globalCompositeOperation='source-over';ctx.globalAlpha*=clamp(a,0,1);ctx.translate(x,y);ctx.scale(flip?-s:s,s*sy);const f=clamp(Math.floor(fr),0,SHEET.frames-1);
  ctx.drawImage(im,(f%SHEET.cols)*SHEET.c,Math.floor(f/SHEET.cols)*SHEET.c,SHEET.c,SHEET.c,-SHEET.c/2,-SHEET.c/2,SHEET.c,SHEET.c);}catch(e){fail(e);}finally{ctx.restore();}}
function drawAll(){const im=sheet();if(!im)return;const t=T(),u=G(()=>TILE*zoom,32),h=G(()=>actorHeight(),60),ease=k=>1-(1-k)*(1-k);
 for(const q of pools){const k=(t-q.t0)/(q.until-q.t0),g=project(q.x,q.y);cell(im,5,g.x,g.y,u*q.r*2.3/SHEET.span*(.7+.3*ease(clamp(k*5,0,1))),.5,.5*(1-clamp((k-.7)/.3,0,1)),(q.t0*7&1)===1);}
 let n=0;for(const [e,m] of marks){if(n>=MARK_DRAW)break;if(!(e.hp>0))continue;n++;const g=project(e.x,e.y),a=clamp((t-m.t0)/.15,0,1)*clamp((m.until-t)/.6,0,1),z=.62+.16*Math.min(3,m.n);cell(im,2,g.x,g.y,u*z/SHEET.span*1.5,.5,.62*a,(m.t0*9&1)===1);}
 for(const v of vis){const k=clamp((t-v.t0)/LIFE,0,1),g=project(v.x,v.y);cell(im,1+k*(SHEET.frames-1),g.x,g.y-h*.3,u*v.r*2*(.75+.25*ease(k))/SHEET.span,.8,.66*(1-clamp((k-.8)/.2,0,1)),!!v.flip);}}
// ── 엔진에 잇기 ─────────────────────────────────────────────────────────────────────────────────────────────
function guard(f){try{f();}catch(e){fail(e);}}
if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){if(e===SENT){guard(()=>{if(on)drawAll();});return;}return base.apply(this,[e,...a]);};}
if(typeof enterRegion==='function'){const base=enterRegion;enterRegion=async function(...a){wipe();const r=await base.apply(this,a);guard(sheet);return r;};}
let installed=false,every=0;
function install(){if(installed)return;installed=true;
 if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(e,v,...rest){return onHit(base,this,e,v,rest);};}
 if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){const first=!!e&&!e.deadRecorded,r=base.apply(this,[e,...a]);if(first&&e.deadRecorded)guard(()=>onKill(e));return r;};}
 if(typeof hurt==='function'){const base=hurt;hurt=function(d,...a){try{if(fin(d)&&d>0&&T()<guardUntil&&active(P()))d*=1-M('multiGuard',0);}catch(e){fail(e);}return base.apply(this,[d,...a]);};}
 if(typeof moveActor==='function'){const base=moveActor;moveActor=function(a,dx,dy,...r){if((holds.size||pools.length)&&a&&a!==P()&&fin(a.maxHp)&&!a.hero){const u=holds.get(a);if(u>T())return;if(!isBoss(a)){const k=slowOf(a);dx*=k;dy*=k;}}return base.apply(this,[a,dx,dy,...r]);};}
 if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);guard(()=>{onTick();if(++every%20===0&&!G(()=>modal||loading,false))sync();});return r;};}}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',install);
function set(v){on=v!==false;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)wipe();refresh();return on;}
function inspect(){const b=book(),ids=force||clean(b.ids,b.level),pts=pointsAt(b.level);return {revision:REV,on,ctx:b.ctx,level:b.level,plan:b.plan,auto:b.auto,owned:[...ids],points:pts,spent:spent(ids),left:pts-spent(ids),mods:modsOf(ids),marks:marks.size,pools:pools.length,vis:vis.length,queue:queue.length,holds:holds.size,forced:!!force,stats:{...stats},lastError};}
//UI//
window.__STORYWORLD_SKILL_TREE_R2130__=F({revision:REV,pure,install,on:()=>on,set,mod,owned:()=>[...owned()],learn,forget,clear,choose,setAuto,sync,inspect,
 reset:()=>{const b=book();write(b,[]);hand(false);sync(false);refresh();return inspect();},drawReady,basicStart,basicEnd,basicDone,
 qaBuild:v=>{force=v==null?null:typeof v==='string'?(PLANS[v]?[...PLANS[v].order]:[]):arr(v).filter(has);step=0;wipe();refresh();return force;},qaMark:e=>mark(e)});
})();
