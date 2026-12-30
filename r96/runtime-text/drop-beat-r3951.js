/* R3951 — 떨어진 보상의 박자. 사용자 2026-12-30 "ai티안나게 이런류 명작 aaa급게임과 비교후 … 개선적용해줘".
 *  적이 떨군 포인트 구슬은 쓰러진 자리에 소리 없이 생겼고, 곁에서 벤 영웅은 같은 순간에 주워 버려 무엇이 나왔는지 볼 틈이 없었다.
 *  → 튀어 올랐다가(.45초) 땅에 닿으며 소리를 내고, 한 박자(HOLD) 뒤에야 줍는다. 줍는 거리·확률·점수·저장은 그대로다.
 *  엔진 collectPointDrops 가 HOLD 를 묻고, 떠 있는 동안(r3951Air) 엔진은 숫자를 그리지 않는다. 상자 구슬은 R1237 이 이미 튄다.
 *  끄기: localStorage storyworld.r3951.beat = 'off'. Canonical source; copied by scripts/sync-r99.py. */
(()=>{'use strict';
 if(window.__STORYWORLD_DROP_BEAT_R3951__)return;
 let on=true;try{on=localStorage.getItem('storyworld.r3951.beat')!=='off';}catch(_){}
 const AIR=.45,HOP=.32,HIGH=20,LOW=6,HOLD=on?.85:0,stats={dropped:0,landed:0,errors:0};let lastError=null;
 const lift=a=>a<HOP?HIGH*Math.sin(Math.PI*a/HOP):LOW*Math.sin(Math.PI*(a-HOP)/(AIR-HOP));
 function beat(){const r=room;if(!r?.passivePointDropsR64?.length||!r.props)return;let ring=false;
  for(const p of r.props){if(!p?.passivePointDropR64)continue;const d=r.passivePointDropsR64.find(d=>d?.id===p.pointDropIdR64),a=time-d?.createdAt;
   if(a>=0&&a<AIR){if(!p.r3951Air){p.r3951Air=true;stats.dropped++;}p.visualLiftPx=Math.max(0,lift(a));}
   else if(p.r3951Air){p.r3951Air=false;p.visualLiftPx=0;stats.landed++;ring=true;}}
  if(ring&&typeof sound==='function')sound('pickup');}
 if(on&&typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);try{beat();}catch(e){stats.errors++;lastError=String(e?.message||e).slice(0,160);}return r;};}
 window.__STORYWORLD_DROP_BEAT_R3951__=Object.freeze({revision:'R3951-drop-beat-1',HOLD,AIR,inspect:()=>({on,errors:stats.errors,stats:{...stats},lastError})});
})();
