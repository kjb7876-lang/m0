/* R1686 길을 못 받은 적부터 길을 준다.
 * 실측(진짜 엔진, dist01 소리로 꾀는 장치): 꾀인 여섯 가운데 셋이 벽 모서리에 5초 넘게 붙어 섰다. 돌아가는 길이 있는데도 벽으로 곧장 밀었다.
 * 까닭: 엔진(R74)은 길 찾기를 0.25초에 둘까지만 하고, 몫이 다하면 있던 길을 그대로 돌려준다. 길이 없던 적은 빈 길을 받은 채 0.55초를 기다렸다 다시 묻는데,
 *   이미 길을 걷는 적들이 0.55초마다 새 길을 물어 그 몫을 먼저 써 버리면 거듭 빈손이 된다.
 * 고침: 빈손인 적은 다음 장면에 바로 다시 묻고, 빈손인 적이 있는 동안 이미 길이 있는 적은 새로 묻는 것을 미룬다(길 하나를 2.5초까지 쓴다).
 *   엔진이 정한 몫(0.25초에 둘)·걸음·판정은 그대로이고, 몫이 모자란 적이 없으면 예전과 똑같다.
 *   끄기: localStorage 'storyworld.r1686.pathfair' {"on":false}. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_PATH_FAIR_R1686__||typeof moveAI3!=='function')return;
const KEY='storyworld.r1686.pathfair',prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={hungry:0,yields:0,errors:0},REC=new WeakMap(),EVERY=.55,KEEP=2.5,WAIT=.3,TRIES=60;let last=-9;/* 빈손인 적이 마지막으로 있던 때 */
const base=moveAI3;moveAI3=function(e,...a){if(!prefs.on||!e||typeof time!=='number')return base.apply(this,arguments);let r=null,nav=null;
 try{if(last>time)last=-9;nav=e.nav;r=REC.get(e);if(!r||r.at>time)REC.set(e,r={at:-9,n:0});
  if(time-last<WAIT&&Array.isArray(nav)&&nav.length&&time-e.navAt>EVERY&&time-r.at<KEEP){e.navAt=time-EVERY+.2;stats.yields++;}}catch(_){stats.errors++;r=null;}
 const out=base.apply(this,arguments);
 try{if(r&&e.navAt===time){/* 방금 길을 물었다 */
   if(e.nav===nav&&!(nav&&nav.length)){if(r.n++<TRIES){e.navAt=-9;last=time;stats.hungry++;}else if(r.n>TRIES+3)r.n=0;}/* 있던 빈 길을 그대로 돌려받았다 = 몫이 없었다 */
   else if(e.nav!==nav){r.at=time;r.n=0;}else if(time-r.at>=KEEP){e.navAt=-9;last=time;}/* 오래 묵은 길: 이번엔 제 차례 */}}catch(_){stats.errors++;}
 return out;};
window.__STORYWORLD_PATH_FAIR_R1686__=Object.freeze({KEY,set:o=>{if(typeof o?.on==='boolean')prefs.on=o.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};},inspect:()=>({on:prefs.on,stats:{...stats}})});
})();
