// R3490 몹·보스는 3D 로만(사용자 2026-12-30 "모든몹은 고품질 3d화해서 나와야해 작업완료되면 2d몹나오는설정등은 제거하거나 숨겨나" · "모두 고품질 3d몹만 나오게 할건데").
//  · 화면의 2D|3D 버튼과 말풍선(R1780), 설정 줄(R1396)을 숨기고, 예전에 2D 를 골라 저장한 사람도 3D 로 본다. 지우지 않고 덧씌우므로 스위치(R1396)와 2D 그림은 그대로 남는다.
//  · 되돌리기: localStorage storyworld.r3490.pick2d = "on". 골라 두었던 값(storyworld.r3490.was)도 함께 돌아온다.
//  · 3D 를 못 쓰는 기기(그래픽 연결이 끊김·모델을 못 받음)와 3D 모델이 없는 몹은 예전처럼 2D 로 보인다(빈자리가 되지 않게).
//  · 자동 검사 브라우저와 주소 ?mob3d96= 은 건드리지 않는다.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB3D_ONLY_R3490__)return;
const KEY='storyworld.r1396.mob3d',BACK='storyworld.r3490.pick2d',WAS='storyworld.r3490.was';
const read=k=>{try{return localStorage.getItem(k);}catch(_){return null;}};
let auto=false,url=false;try{auto=!!navigator.webdriver;}catch(_){}try{url=/[?&]mob3d96=[01]\b/.test(location.search);}catch(_){}
const on=!auto&&!url&&read(BACK)!=='on';
if(on){
 if(read(KEY)==='off'){try{localStorage.setItem(WAS,'off');}catch(_){}window.__STORYWORLD_MOB3D_MASTER_R1396__?.set?.(true);}
 try{if(!document.getElementById('r3490Css')){const s=document.createElement('style');s.id='r3490Css';s.textContent='#mob3dSwitchR1780,#mob3dTipR1780,#mob3dMasterR1396Row{display:none!important}';(document.head||document.documentElement).appendChild(s);}}catch(_){}
}else if(!auto&&!url&&read(WAS)==='off'){/* 되돌림: 적어 둔 2D 선택을 한 번 돌려준다 */window.__STORYWORLD_MOB3D_MASTER_R1396__?.set?.(false);try{localStorage.removeItem(WAS);}catch(_){}}
window.__STORYWORLD_MOB3D_ONLY_R3490__=Object.freeze({revision:'R3490-mob3d-only-1',active:()=>on});
})();
