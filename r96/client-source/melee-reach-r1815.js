// R1815 환도(EGO 포함)·슬레이어, R3205 네온·라우렌의 기본 공격은 무기가 닿는 적만 맞는다.
//  · 사용자 12-24 08:48Z "환도랑 슬레이어 적이 멀리있는데 공격적중하는 버그 수정해 근거리영웅인데 스킬만 원거리이고".
//  · 원인: 엔진 사거리(환도 3.15·슬레이어 3.3칸 + 적 반지름)가 화면의 칼보다 두 배쯤 길다. 게다가 환도 3타 강타는 둘레 3.5칸,
//    슬레이어 4타 강타는 맞은 적 둘레 1.8칸을 때려, 가까운 적을 쳐도 먼 적이 함께 맞았다.
//    헤드리스 실측(내딛기 포함, 영웅 자리 → 칼끝, 바닥 칸): 환도 여덟 동작 1.47~2.14(새 몸 R1583, 평균 1.86. 옛 몸은 1.46~2.03), 슬레이어 최대 1.9~2.0.
//  · 고침: ① 두 영웅의 사거리를 REACH 로. 표적 고르기·걸어 붙기·타격 순간(R1552)·자세가 모두 같은 값을 읽으므로 함께 맞는다.
//             사거리는 적의 한가운데까지 재므로, 몸 앞면이 칼에 닿는 적(가운데까지 REACH + 몸 반지름)이 있을 때만 그만큼 늘린다(fit).
//             안 그러면 반자동(스스로 걷지 않음, R705)일 때 1.9~2.2칸에서 때리는 적 앞에 치지도 않고 서 있는다.
//          ② 기본 공격이 부른 강타(blast)는 칼이 닿는 적에게만. 피해량·박자·그림은 그대로.
//          ③ '영웅 공격·스킬 기본 광역'(combat-r118.js, 맞은 적 둘레로 피해 일부가 번짐)도 칼로 때린 피해는 칼이 닿는 적까지만(outOfBlade).
//             많이 키우면 반경이 2칸을 넘어, 붙은 적을 쳐도 3.2칸 적이 맞았다. 스킬 피해가 번지는 것은 그대로.
//  · 그대로: 스킬(Q·W·E·R, 기본 공격에 얹혀 나가는 확률 패시브·검기 포함)의 거리, 다른 영웅, 무한생존 배치 영웅(자리 고정 원거리, R720 이 tower() 를 읽음).
//  · 자동 E(돌진)는 '사거리 × .7 보다 먼 적'에게만 쓰는데, 사거리가 줄면 붙은 적에게도 쓰게 된다 → 예전 거리를 지킨다.
//  · R3205(사용자 12-26 23:48Z "네온과라우렌도 기본공격은 근접으로 하게해줘"): 네온·라우렌도 같은 규칙으로. 새 몸(R1600) 창끝을 재면 네온 1.69~2.00, 라우렌 1.73~2.02 라 REACH 를 함께 쓴다.
//    네 번째·세 번째 타에 옆 적에게 튀던 연쇄 피해도 창이 닿는 적에게만. 페르소나(라우렌 위 형상)는 손에서 쏘는 영웅이라 예전 거리 그대로.
//  · 끄기: localStorage storyworld.r1815.meleeReach=off
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MELEE_REACH_R1815__||typeof HEROES!=='object'||typeof basicAttack!=='function'||typeof hitEnemy!=='function')return;
const REV='R1815-melee-reach-4-r3205',KEY='storyworld.r1815.meleeReach',REACH=1.9,IDS=['hwando','slayer','neon','lauren'],E_NEAR=.7;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const native=Object.freeze(Object.fromEntries(IDS.map(id=>[id,HEROES[id]?.range]))),stats={revision:REV,kept:0,cut:0};
const caster=()=>typeof player==='object'&&!!player&&player.hero==='lauren'&&player.personaHeroR1113===true;/* 페르소나 */
const mine=()=>on&&typeof player==='object'&&!!player&&IDS.includes(player.hero)&&player.r720Ally!==true&&!caster();
if(on)for(const id of IDS)if(HEROES[id])HEROES[id].range=REACH;
const wrap=(base,w)=>{for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}return w;};
const gap=e=>Math.hypot(e.x-player.x,e.y-player.y),far=e=>gap(e)>REACH+(+e.radius||0);
// 지금 사거리: 평소 REACH. 칼끝이 몸에만 닿는 적이 있으면 그 적이 표적으로 잡힐 만큼.
// 큰 적(몸 반지름 .55) 때문에 늘어난 사거리에 칼이 안 닿는 작은 적이 들어오면 그 앞까지만(작은 적에게 헛칼질하지 않게)
function fit(){const all=liveEnemies();let r=REACH;
 for(const e of all)if(gap(e)>REACH&&!far(e)&&clearLine(player,e))r=Math.max(r,REACH+e.radius);
 if(r>REACH)for(const e of all)if(far(e)&&gap(e)<=r&&clearLine(player,e))r=gap(e)-1e-6;
 return r;}
if(typeof tick==='function'){const base=tick;tick=wrap(base,function(...a){if(on)for(const id of IDS)if(HEROES[id])HEROES[id].range=player?.hero!==id?REACH:mine()?fit():caster()?native[id]:REACH;return base.apply(this,a);});}
// 기본 공격 안에서 엔진이 준 피해만 거른다. 다른 스킬이 같은 때 주는 피해는 건드리지 않는다(출처가 달려 오거나, 강타 그림이 다르다)
let swing=0,cut=false;
const outOfBlade=e=>swing>0&&mine()&&far(e);
{const base=basicAttack;basicAttack=wrap(base,function(...a){if(!mine())return base.apply(this,a);
  const h=HEROES[player.hero],was=h.range;h.range=fit();swing++;try{return base.apply(this,a);}finally{swing--;h.range=was;}});}
if(typeof blast==='function'){const base=blast;blast=wrap(base,function(x,y,r,v,asset,...a){
  const heavy=swing>0&&mine()&&asset===(player.hero==='hwando'?VFX.flare:player.hero==='slayer'?VFX.burst:NaN);if(!heavy)return base.call(this,x,y,r,v,asset,...a);
  const prior=cut;cut=true;try{return base.call(this,x,y,r,v,asset,...a);}finally{cut=prior;}});}
{const base=hitEnemy;hitEnemy=wrap(base,function(e,v,src){
  // 엔진 부채꼴은 '늘린 사거리 + 몸 반지름'까지 때린다 → 늘린 만큼(칼이 안 닿는 테두리)은 뺀다
  if(e&&outOfBlade(e)&&(cut||src==null&&gap(e)<=HEROES[player.hero].range+(+e.radius||0))){stats.cut++;return false;}
  if(!cut)return base.apply(this,arguments);
  stats.kept++;cut=false;try{return base.apply(this,arguments);}finally{cut=true;}/* 맞은 뒤 이어지는 스킬 피해(혈침 등)는 거르지 않는다 */});}
{const A=window.__STORYWORLD_HANDO_FINAL_R49__;if(on&&A?.autoTarget)window.__STORYWORLD_HANDO_FINAL_R49__=Object.freeze({...A,autoTarget(slot){if(mine())HEROES[player.hero].range=fit();/* 표적 표시(R90)는 틱 밖에서도 묻는다 → 묻는 순간의 자리로 */const e=A.autoTarget(slot);
  return slot==='e'&&e&&mine()&&Math.hypot(e.x-player.x,e.y-player.y)<native[player.hero]*E_NEAR?null:e;}});}
window.__STORYWORLD_MELEE_REACH_R1815__=Object.freeze({revision:REV,on:()=>on,outOfBlade,touches:e=>!!e&&mine()&&!far(e),reach:id=>on&&IDS.includes(id)&&!(id==='lauren'&&caster())?REACH:HEROES[id]?.range,tower:id=>native[id]??HEROES[id]?.range,inspect:()=>({on,native:{...native},reach:REACH,...stats})});
})();
