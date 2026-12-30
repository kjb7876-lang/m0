// R3956 보상의 종소리 — 사용자 2026-12-30 "ai티안나게 이런류 명작 aaa급게임과 비교후 … 명작겜으로남게 개선적용해줘"
//  지역을 마치면 완료음과 자동 강화음이 0.02초 차이로 겹쳐 뭉개졌다(잰 값: clear .002초, upgrade .022·.024초, 레벨음 약 .9초 뒤).
//  · 하는 일: 완료음 하나 → 한 박자 쉬고 → 레벨음이나 강화음 가운데 하나. 레벨이 오르면 레벨음이 자리를 갖고, 아니면 미뤄 둔 강화음이 난다.
//  · 하지 않는 일: 싸움 소리, 창을 열고 직접 살 때의 소리, 음량, 새 음원. 끄기: localStorage storyworld.r3956.bell='off'. 미검증: 실제 귀로 듣기.
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_REWARD_BELL_R3956__||typeof sound!=='function')return;
let on=true;try{on=localStorage.getItem('storyworld.r3956.bell')!=='off';}catch(_){}
const REST=1.15;// 레벨음(완료음 .9초 뒤, 0.1초마다 살핌)이 먼저 날 시간을 준다
const stats={held:0,played:0,yielded:0};let bellAt=-9,timer=0,args=[];
const now=()=>performance.now()/1000,open=()=>{try{return typeof modal!=='undefined'&&!!modal;}catch(_){return false;}};
if(on){const base=sound;sound=function(kind,...a){
  if(kind==='clear'){bellAt=now();if(timer){clearTimeout(timer);arm(this,args);}}
  else if(kind==='r1049LevelUp'){if(timer){clearTimeout(timer);timer=0;stats.yielded++;}}
  else if(kind==='upgrade'&&now()-bellAt<REST&&!open()){stats.held++;if(!timer)arm(this,a);return Promise.resolve();}
  return base.call(this,kind,...a);};
 function arm(self,a){args=a;timer=setTimeout(()=>{timer=0;stats.played++;try{const r=base.call(self,'upgrade',...a);r?.catch?.(()=>{});}catch(_){}},Math.max(0,(bellAt+REST-now())*1000));}}
window.__STORYWORLD_REWARD_BELL_R3956__=Object.freeze({revision:'R3956-reward-bell-1',rest:REST,inspect:()=>({on,...stats})});
})();
