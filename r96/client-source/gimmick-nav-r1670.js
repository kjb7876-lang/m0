/* R1670 장치 화살표 — 맵의 장치(map-node-r1674)와 보스 기믹이 길찾기 화살표와 길잡이를 함께 쓰는 창구.
 * 사용자 2026-12-23 "기믹등은길찾기 화살표로방향성은알수있고 단순하게".
 *  · 화살표 = R100 나침반(#navCompassR100). 바닥 화살표는 사용자 요청으로 R1103 이 지웠으므로 되살리지 않는다.
 *    나침반은 window.__STORYWORLD_NAV_GOAL_R103__ 를 먼저 읽는다 → 그 함수 하나만 감싼다. polish-r100·guide-r272 는 고치지 않는다.
 *  · set(주인, {x, y, label, reach=1.2, prio=10, use, onGiveUp, yield=0, useFor=12}) → 받았으면 true.
 *      같은 이름으로 다시 부르면 자리와 값만 바뀐다(6초 시계는 이어 잰다). prio 가 큰 것이 먼저(보스 20, 맵 10), 같으면 가까운 것.
 *      use: 길잡이가 닿은 뒤 clear 할 때까지 매 틱 불린다. 그동안 원래 길잡이(보스 쫓기·문 가기)는 쉰다. 손으로 하는 플레이에서는 불리지 않는다.
 *      yield: 이 칸 안에 적이 있으면 원래 길잡이(싸움)에 양보한다. 0 이면 양보하지 않는다.
 *      onGiveUp(까닭): 6초 동안 가까워지지 못하거나('stall') useFor 초를 써도 끝나지 않으면('use') 한 번 불리고 목표에서 빠진다 → 길잡이가 갇히지 않는다.
 *    clear(주인). 지역이 바뀌거나 게임 시간이 되돌아가면(불러오기) 스스로 지운다. 쓰러져 있는 동안은 가리키지 않는다.
 *  · 영화 모드는 나침반을 숨기지만 길잡이는 돌므로 그대로 걸어가 쓴다. 협동 손님은 화살표만 본다.
 *  · 목표가 하나도 없으면 아무것도 바꾸지 않는다. 판정·피해·저장은 건드리지 않는다. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_GIMMICK_NAV_R1670__)return;
const REV='R1670-gimmick-nav-1',STALL=6,PLAN=.5,GAIN=.3,DEF=Object.freeze({reach:1.2,prio:10,yield:0,useFor:12});
const stats={sets:0,walks:0,uses:0,gaveUp:0,yields:0,errors:0},goals=new Map();let lastError=null,enabled=true,installed=false,inBase=0,lastT=-1;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);},num=Number.isFinite,T=()=>typeof time==='number'?time:0;
const here=()=>typeof room!=='undefined'&&room?room:null,hero=()=>typeof player!=='undefined'&&player?player:null;
const playing=()=>{try{return !!(started&&!modal&&!loading&&!(typeof storyScene!=='undefined'&&storyScene)&&here()&&hero()?.hp>0);}catch(_){return false;}};
const guest=()=>{try{return window.__STORYWORLD_COOP_SIM_R62__?.mode?.()==='guest';}catch(_){return false;}};
function set(owner,s){try{const r=here();if(!enabled||typeof owner!=='string'||!owner||!r||!s||!num(s.x)||!num(s.y))return false;
 let g=goals.get(owner);if(!g||g.room!==r)goals.set(owner,g={owner,room:r,label:'장치',...DEF,use:null,onGiveUp:null,best:Infinity,bestAt:null,used:0,route:null,to:null,planAt:-9});
 g.x=s.x;g.y=s.y;if(s.label!=null)g.label=String(s.label);for(const k of Object.keys(DEF))if(num(s[k]))g[k]=s[k];for(const k of ['use','onGiveUp'])if(typeof s[k]==='function')g[k]=s[k];
 stats.sets++;return true;}catch(e){fail(e);return false;}}
function drop(g){goals.delete(g.owner);try{if(g.route&&route===g.route)route=[];}catch(_){}}
function clear(owner){const g=goals.get(owner);if(!g)return false;drop(g);return true;}
function pick(){const r=here(),p=hero();if(!r||!p)return null;let best=null,bd=0;for(const g of goals.values()){if(g.room!==r)continue;const d=Math.hypot(g.x-p.x,g.y-p.y);if(!best||g.prio>best.prio||g.prio===best.prio&&d<bd){best=g;bd=d;}}return best;}
/* 나침반이 읽는 값. 원래 길잡이가 도는 동안(inBase)에는 숨긴다 — 싸움에 양보한 틈에 R101 구역 길잡이가 적 대신 장치로 걷지 않게. */
function goal(){if(!enabled||inBase||!goals.size||!(hero()?.hp>0))return null;const g=pick();return g?{x:g.x,y:g.y,label:g.label,kind:'objective',owner:g.owner}:null;}
function giveUp(g,why){drop(g);stats.gaveUp++;if(g.onGiveUp)try{g.onGiveUp(why);}catch(e){fail(e);}}
function pathTo(g){const p=hero();let q=null;try{q=window.__STORYWORLD_POLISH_R100__?.navPath?.(p,g);if(q?.length>1)return q.slice(1).map(v=>({x:v.x,y:v.y}));}catch(e){fail(e);}
 try{q=typeof findPath==='function'?findPath(p,{x:g.x,y:g.y},here(),.31):null;}catch(e){fail(e);}return q?.length?q.map(v=>({x:v.x,y:v.y})):null;}
function left(p){let n=0,a=p;for(const b of route){n+=Math.hypot(b.x-a.x,b.y-a.y);a=b;}return n;}/* 남은 길 길이: 벽을 돌아가는 동안 직선 거리가 늘어도 나아가는 것으로 본다 */
function step(dt){if(!enabled||!goals.size||!guide||guest()||!playing())return false;const g=pick();if(!g)return false;const p=hero(),t=T();if(g.bestAt==null||g.bestAt>t)g.bestAt=t;if(g.planAt>t)g.planAt=-9;
 if(g.yield>0&&typeof nearestEnemy==='function'&&nearestEnemy(g.yield)){if(g.route&&route===g.route)route=[];g.best=Infinity;g.bestAt=t;stats.yields++;return false;}
 const d=Math.hypot(g.x-p.x,g.y-p.y),own=!!g.route&&route===g.route;
 if(d<=g.reach||own&&!route.length&&d<=g.reach+.9){/* 닿음(단단한 조형물은 옆 칸까지만 갈 수 있다) */
  route=[];command=null;g.route=route;g.bestAt=t;g.used+=num(dt)&&dt>0?dt:0;if(g.used>g.useFor){giveUp(g,'use');return true;}
  if(g.use){stats.uses++;try{g.use({x:g.x,y:g.y,distance:d,seconds:g.used});}catch(e){fail(e);}}return true;}
 command=null;
 if((!own||!route.length||Math.hypot(g.to.x-g.x,g.to.y-g.y)>.8)&&t>=g.planAt){g.planAt=t+PLAN;const q=pathTo(g);if(q){route=q;g.route=q;g.to={x:g.x,y:g.y};stats.walks++;}}
 if(g.route&&route===g.route&&route.length){const m=left(p);if(m<g.best-GAIN){g.best=m;g.bestAt=t;}}
 if(t-g.bestAt>=STALL){giveUp(g,'stall');return true;}
 return true;}
function install(){if(installed)return;installed=true;
 try{const prev=window.__STORYWORLD_NAV_GOAL_R103__;window.__STORYWORLD_NAV_GOAL_R103__=function(...a){let g=null;try{g=goal();}catch(e){fail(e);}return g||(typeof prev==='function'?prev.apply(this,a):null);};}catch(e){fail(e);}
 if(typeof guideStep==='function'){const base=guideStep;guideStep=function(...a){let own=false;try{own=step(a[0]);}catch(e){fail(e);}if(own)return;inBase++;try{return base.apply(this,a);}finally{inBase--;}};}}
/* 첫 tick 뒤(모든 스크립트가 실린 뒤)에 얹어 다른 길잡이 덧씌우기(R272·R426·R840·R1093)보다 바깥에서 먼저 본다 */
if(typeof tick==='function'){const base=tick;tick=function(...a){const out=base.apply(this,a);try{install();const t=T();if(t<lastT-.001)goals.clear();lastT=t;if(goals.size){const r=here();for(const g of [...goals.values()])if(g.room!==r)drop(g);}}catch(e){fail(e);}return out;};}
window.__STORYWORLD_GIMMICK_NAV_R1670__=Object.freeze({revision:REV,set,clear,goal,enable(v){enabled=!!v;if(!enabled)goals.clear();return enabled;},
 inspect:()=>({revision:REV,enabled,installed,goals:[...goals.values()].map(g=>({owner:g.owner,x:g.x,y:g.y,label:g.label,prio:g.prio,used:g.used})),stats:{...stats},lastError})});
})();
