// R1547 무기가 닿는 자리에 서서 공격하지 않던 몹·보스 — 사용자 2026-12-22 "뿌리추적자등 무한생존모드에서 몹이 공격모션및 공격을 안하는 버그 개선",
//  "스토리리텔러등 보스들도 공격하지 않는 공격모션없는거 찾아서 모두 개선해 몹과 보스 모두다 모든 모드에서 전수조사".
//  원인(헤드리스 실측, qa/r1547): 엔진 R61 은 근접 공격을 영웅 약 0.9칸(보스·중간보스 약 1.09칸) 안에서만 시작하게 한다. 그런데
//   · 몸 반지름 0.28 몹은 그 안에 6마리쯤만 선다 → 둘러싼 무리의 둘째 줄(1.2~1.6칸)은 무기가 닿는데도 끝없이 서 있었다.
//   · 무기가 긴 적(사거리 1.65)은 엔진 걸음이 사거리×0.7(1.16칸)에서 멈춘다 → 시작 거리에 못 들어가고, 원거리는 사거리+0.5칸 밖에서만 시작하므로 스토리텔러 같은 보스가 영웅 앞에 서 있기만 했다.
//  고침: 엔진 근접 조건(쿨다운 끝·사거리+0.15칸 안·시야)은 다 맞는데 R61 거리에만 WAIT 초 넘게 걸려 있으면 선 자리에서 공격을 시작한다.
//   트인 길에서는 예전처럼 바짝 붙은 뒤 친다. 피해·판정·쿨다운·동시 공격 수(생존 attackTokens)는 그대로.
//   맨 바깥에서 허락하므로 옆자리 블링크(R230·R425)는 타지 않는다(무리 속으로 순간이동하지 않게).
//   · 사몽·무한생존처럼 다른 지역 보스를 빌려 온 곳은 그 보스의 원래 자세 그림을 불러오지 않는다 → R53·R54 관문(그림이 준비된 적만 공격)이 끝까지 닫혀
//     스토리텔러가 11초 동안 한 번도 공격하지 않았다. → 자세 그림이 없어 막힌 적은 그 그림을 불러온다(필요한 적만, 관문 자체는 그대로).
//  끄기: localStorage['storyworld.r1547.reach']='{"on":false}'. 점검: window.__STORYWORLD_MOB_REACH_R1547__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_REACH_R1547__)return;
const REV='R1547-mob-reach-1',KEY='storyworld.r1547.reach',WAIT=.35,GAP=.15;
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={denied:0,starts:0,asked:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const waits=new WeakMap();
// 막힌 채 이어진 시간: 지난 물음에서 GAP 넘게 끊기거나 시간이 되돌아가면 새로 센다
function step(w,t){const go=!!w&&t>=w.last&&t-w.last<=GAP,since=go?w.since:t;return {since,last:t,due:t-since>=WAIT};}
// 자세 그림이 없어 공격이 막힌 적: 관문이 보는 바로 그 그림을 청한다. 실패한 줄은 RETRY 초 뒤 다시.
const RETRY=6,askedAt=new Map();
const poses=f=>f?[f.anticipation||f.windup||f.attackA||f.attack||f.strike,f.strike||f.attackA||f.attack||f.attackB]:[];
function fetchPoses(e){const C=window.__STORYWORLD_STORY_COMBAT_R54__;if(!C?.frameSet||!C.validFrame||typeof addImage!=='function')return 0;
 let n=0;for(const f of poses(C.frameSet(e))){const p=f?.path;if(!p||readyImage(p)||C.validFrame(f))continue;
  const t=Date.now()/1000,last=askedAt.get(p);if(last!==undefined&&t-last<RETRY)continue;askedAt.set(p,t);
  if(typeof imageCache!=='undefined'){const row=imageCache.get(p);if(row?.error)imageCache.delete(p);}
  const r=addImage(p,'R1547 공격 자세');r?.promise?.catch?.(()=>{});stats.asked++;n++;}return n;}
function scan(){try{if(!on||typeof room==='undefined'||!room||typeof loading!=='undefined'&&loading)return;for(const e of room.enemies||[])if(e&&e.hp>0&&!e.persona)fetchPoses(e);}catch(err){fail(err);}}
function admit(e,kind,M){if(!on||kind!=='melee'||!e||e.attack||e.persona||!(e.hp>0))return false;
 const t=typeof time==='number'&&Number.isFinite(time)?time:NaN;if(!Number.isFinite(t))return false;
 const w=step(waits.get(e),t);waits.set(e,w);stats.denied++;if(!w.due)return false;
 if(typeof M.canPhysical==='function'&&M.canPhysical(e)===false)return false;/* 공격 그림이 준비된 적만(R53·R54 와 같은 관문) */
 waits.delete(e);stats.starts++;return true;}
let tries=0;
function wrap(){const M=window.__STORYWORLD_HOSPITAL_MOTION_R53__;if(!M||typeof M.canPrepare!=='function')return false;if(M.__r1547)return true;
 if(tries<80&&!M.__r425)return false;/* R230·R425(뒤에 실림)가 감싼 뒤 그 바깥에 선다. 끝내 없으면 20초 뒤 그냥 선다 */
 window.__STORYWORLD_HOSPITAL_MOTION_R53__=Object.freeze({...M,__r1547:true,canPrepare(e,kind,...a){const ok=M.canPrepare.call(this,e,kind,...a);if(ok!==false)return ok;try{return admit(e,kind,M);}catch(err){fail(err);return false;}}});return true;}
if(typeof setInterval==='function')setInterval(scan,1000);
(function arm(){try{if(wrap())return;}catch(err){fail(err);}if(++tries<=81&&typeof setTimeout==='function')setTimeout(arm,250);})();
window.__STORYWORLD_MOB_REACH_R1547__=Object.freeze({revision:REV,WAIT,GAP,RETRY,step,poses,fetchPoses,scan,set:v=>{on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,installed:!!window.__STORYWORLD_HOSPITAL_MOTION_R53__?.__r1547,stats:{...stats},lastError})});
})();
