/* R1424 추격 몹 끼임 풀기 — 사용자 2026-12-02 "참고해서 오류없이 이식개선가능한거 골라봐" → "안전하게 다 개선적용".
 *  참고: awesome-gamedev-agent-skills(Apache-2.0) game-ai "다음 지점으로 2초쯤 못 나아가면 다시 길 찾기, 두 번 실패하면 다른 수". 코드는 이 게임에 맞게 새로 씀.
 *  엔진 moveAI3 는 못 움직인 시간(e.stuck)이 .4초 넘으면 .55초마다 길을 다시 찾는다. 그래도 전수(qa/r1424/stuck-census.mjs, 헤드리스)에서
 *  영웅까지 길이 있는데 2~9초 제자리에 멈춘 쫓는 몹이 나왔다(몸이 벽 모서리에 걸림 — 길 찾기는 칸 가운데만 봄).
 *  → 쫓는(R390 engaged) 몹이 1.5초 넘게 못 움직였고 공격·원거리 준비·쉼이 아니면, 영웅까지 길의 다음 지점 쪽으로 .6칸 이하 한 걸음 옮긴다.
 *    곧장 막혔으면(벽 모서리) 옆으로 .4칸 비켜서는 자리 중 다음 지점에 가장 가까운 곳. 자리·가는 선 모두 몸 반지름으로 막히지 않아야 한다.
 *    (첫 판은 '1.5칸 이내 다음 칸 가운데'로 옮겼으나 실제 엔진 길 지점이 6~18칸으로 성겨서 거의 안 옮겼다 — qa/r1424/probe.mjs.)
 *    같은 몹은 2초(게임 시간)에 한 번(길이 비면 .5초 뒤 다시). 보스는 건드리지 않음(크기·연출). 피해·속도·공격 거리·판정은 그대로. 돌진 아님.
 *  끄기: localStorage storyworld.r1424.unstick=off.
 */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_UNSTICK_R1424__)return;
const REV='R1424-unstick-3',KEY='storyworld.r1424.unstick',STUCK=1.5,STEP=.6,SIDE=.4,EVERY=2,RETRY=.5,MINSPD=.3;/* 묶임(speed 0)·크게 느려진 몹은 엔진이 못 움직인 것을 stuck 으로 세므로 건드리지 않음 */
const stats={checked:0,hops:0,sidesteps:0,fromNav:0,noPath:0,blocked:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const last=new WeakMap();
const slides=new Map(),PACE=2.4;/* 초당 칸 */
function slide(){if(!slides.size)return;const rm=G(()=>room,null),t=G(()=>time,NaN);for(const [e,s] of slides){const d=Math.hypot(s.tx-s.fx,s.ty-s.fy),u=Math.min(1,(t-s.t)*PACE/(d||1)),x=s.fx+(s.tx-s.fx)*u,y=s.fy+(s.ty-s.fy)*u;
  if(s.room!==rm||!(e.hp>0)||!(t>=s.t)||e.hitTimer>0||e.attack||Math.hypot(e.x-x,e.y-y)>.5){slides.delete(e);continue;}e.x=x;e.y=y;if(u>=1)slides.delete(e);}}
function unstick(){if(!on)return;if(!G(()=>!!started&&!modal&&!loading,false))return;const rm=G(()=>room,null),pl=G(()=>player,null),t=G(()=>time,null);if(!rm||!pl||!Number.isFinite(t))return;
 const A=window.__STORYWORLD_AGGRO_CHASE_R390__;
 for(const e of rm.enemies||[]){if(!e||!(e.hp>0)||!(+e.stuck>=STUCK)||!(Number(e.speed)>=MINSPD)||e.boss||e.attack||e.rangedWindup>0||e.rest>0)continue;
  if(['hidden','inactive','disabled','despawned','dead','summoning'].includes(e.spawnState))continue;
  if(!G(()=>!!A?.engaged?.(e),false))continue;const lt=last.get(e);if(lt!==undefined&&t-lt<EVERY)continue;
  stats.checked++;const r=window.__STORYWORLD_NAV_R3300__?.radius(e)||Number(e.combatProfile?.bodyBlock?.r)||.28;/* R3300 걸음이 실제로 쓰는 반지름 */
  /* 몹이 이미 가진 엔진 길(e.nav, moveAI3 가 .55초마다 다시 찾음)을 먼저 쓴다 — 새로 물으면 perf-r272·r360·r979·r1301 의 '실패한 길 기억'이 목적지 기준이라 빈 길이 나오기 쉬움(실제 엔진 전수: 질의 98% 빈 길) */
  const pick=a=>Array.isArray(a)?a.find(q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&Math.hypot(q.x-e.x,q.y-e.y)>.05):null;
  let n=pick(e.nav);if(n)stats.fromNav++;
  else{let p=[];try{p=findPath(e,{x:pl.x,y:pl.y},rm,r)||[];}catch(x){fail(x);continue;}n=pick(p);}
  if(!n){last.set(e,t-EVERY+RETRY);stats.noPath++;continue;}
  last.set(e,t);
  const d=Math.hypot(n.x-e.x,n.y-e.y),ux=(n.x-e.x)/d,uy=(n.y-e.y)/d,cand=[];
  for(const s of [STEP,STEP/2]){const k=Math.min(s,d);cand.push({x:e.x+ux*k,y:e.y+uy*k,side:false});}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;cand.push({x:e.x+Math.cos(a)*SIDE,y:e.y+Math.sin(a)*SIDE,side:true});}
  let best=null,bd=Infinity;
  for(const c of cand){if(!free(e,c,r,rm))continue;const cd=Math.hypot(n.x-c.x,n.y-c.y)+(c.side?.05:0);if(cd<bd){bd=cd;best=c;}}
  if(!best){stats.blocked++;continue;}
  if(window.__STORYWORLD_MOB_RULES_R2680__?.noBlink?.(e))slides.set(e,{fx:e.x,fy:e.y,tx:best.x,ty:best.y,t,room:rm});/* R2680 순간이동 없음: 같은 자리까지 걸음 빠르기로 비켜선다 */else{e.x=best.x;e.y=best.y;}
  e.stuck=0;e.nav=[];e.navAt=-Infinity;stats.hops++;if(best.side)stats.sidesteps++;}}
// 새 자리와 가는 선(.1칸마다)이 몸 반지름으로 막히지 않아야 함
function free(e,c,r,rm){if(!Number.isFinite(c.x)||!Number.isFinite(c.y))return false;const d=Math.hypot(c.x-e.x,c.y-e.y),k=Math.max(1,Math.ceil(d/.1));
 for(let i=1;i<=k;i++)if(G(()=>blocked(e.x+(c.x-e.x)*i/k,e.y+(c.y-e.y)*i/k,r,rm),true))return false;return true;}
if(typeof tickEnemies==='function'){const base=tickEnemies;tickEnemies=function(...a){const res=base.apply(this,a);try{slide();unstick();}catch(e){fail(e);}return res;};}
window.__STORYWORLD_MOB_UNSTICK_R1424__=Object.freeze({revision:REV,set(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},inspect:()=>({revision:REV,on,stats:{...stats},lastError})});
})();
