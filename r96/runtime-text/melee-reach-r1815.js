// R1815 환도(EGO 포함)·슬레이어의 기본 공격은 칼이 닿는 적만 맞는다.
//  · 사용자 12-24 08:48Z "환도랑 슬레이어 적이 멀리있는데 공격적중하는 버그 수정해 근거리영웅인데 스킬만 원거리이고".
//  · 원인: 엔진 사거리(환도 3.15·슬레이어 3.3칸 + 적 반지름)가 화면의 칼보다 두 배쯤 길다. 게다가 환도 3타 강타는 둘레 3.5칸,
//    슬레이어 4타 강타는 맞은 적 둘레 1.8칸을 때려, 가까운 적을 쳐도 먼 적이 함께 맞았다.
//    헤드리스 실측(내딛기 포함, 영웅 자리 → 칼끝, 바닥 칸): 환도 여덟 동작 1.46~2.03, 슬레이어 최대 1.90.
//  · 고침: ① 두 영웅의 사거리를 REACH 로. 표적 고르기·걸어 붙기·타격 순간(R1552)·자세가 모두 같은 값을 읽으므로 함께 맞는다.
//          ② 기본 공격이 부른 강타(blast)는 칼이 닿는 적에게만. 피해량·박자·그림은 그대로.
//  · 그대로: 스킬(Q·W·E·R, 기본 공격에 얹혀 나가는 확률 패시브·검기 포함)의 거리, 다른 영웅, 무한생존 배치 영웅(자리 고정 원거리, R720 이 tower() 를 읽음).
//  · 자동 E(돌진)는 '사거리 × .7 보다 먼 적'에게만 쓰는데, 사거리가 줄면 붙은 적에게도 쓰게 된다 → 예전 거리를 지킨다.
//  · 끄기: localStorage storyworld.r1815.meleeReach=off
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MELEE_REACH_R1815__||typeof HEROES!=='object'||typeof basicAttack!=='function'||typeof hitEnemy!=='function')return;
const REV='R1815-melee-reach-1',KEY='storyworld.r1815.meleeReach',REACH=1.9,IDS=['hwando','slayer'],E_NEAR=.7;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const native=Object.freeze(Object.fromEntries(IDS.map(id=>[id,HEROES[id]?.range]))),stats={revision:REV,kept:0,cut:0};
const mine=()=>on&&typeof player==='object'&&!!player&&IDS.includes(player.hero)&&player.r720Ally!==true;
if(on)for(const id of IDS)if(HEROES[id])HEROES[id].range=REACH;
const wrap=(base,w)=>{for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}return w;};
// 기본 공격 안에서 엔진이 부르는 강타만 거른다: 그림(환도 flare·슬레이어 burst)으로 알아보고, 다른 스킬이 같은 때 주는 피해는 건드리지 않는다
let swing=0,cut=false;
{const base=basicAttack;basicAttack=wrap(base,function(...a){swing++;try{return base.apply(this,a);}finally{swing--;}});}
if(typeof blast==='function'){const base=blast;blast=wrap(base,function(x,y,r,v,asset,...a){
  const heavy=swing>0&&mine()&&asset===(player.hero==='hwando'?VFX.flare:VFX.burst);if(!heavy)return base.call(this,x,y,r,v,asset,...a);
  const prior=cut;cut=true;try{return base.call(this,x,y,r,v,asset,...a);}finally{cut=prior;}});}
{const base=hitEnemy;hitEnemy=wrap(base,function(e,...a){
  if(cut&&e){if(Math.hypot(e.x-player.x,e.y-player.y)>REACH+(+e.radius||0)){stats.cut++;return false;}stats.kept++;
   cut=false;try{return base.call(this,e,...a);}finally{cut=true;}/* 맞은 뒤 이어지는 스킬 피해(혈침 등)는 거르지 않는다 */}
  return base.call(this,e,...a);});}
{const A=window.__STORYWORLD_HANDO_FINAL_R49__;if(on&&A?.autoTarget)window.__STORYWORLD_HANDO_FINAL_R49__=Object.freeze({...A,autoTarget(slot){const e=A.autoTarget(slot);
  return slot==='e'&&e&&IDS.includes(player.hero)&&Math.hypot(e.x-player.x,e.y-player.y)<native[player.hero]*E_NEAR?null:e;}});}
window.__STORYWORLD_MELEE_REACH_R1815__=Object.freeze({revision:REV,on:()=>on,reach:id=>on&&IDS.includes(id)?REACH:HEROES[id]?.range,tower:id=>native[id]??HEROES[id]?.range,inspect:()=>({on,native:{...native},reach:REACH,...stats})});
})();
