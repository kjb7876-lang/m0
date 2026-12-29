// R3272 기술·재해 시트 열 장을 제미나이가 새로 그린 그림으로 바꾼다(사용자 2026-12-27 "스킬이펙트그림 제미나이로 그리게할게").
//  그리는 쪽(R2401 기술·R2403 재해·R2406 피안화·R108 빛기둥·R1714 미리 풀기)이 그림을 부르기 전에 여기에 자리를 물어본다.
//  칸 수·칸 비율·때는 옛 임시 시트와 같고 점만 촘촘하다. 피안화 기둥만 기준점이 열여섯 칸 모두 발(.5, .83)이다.
//  심사(2D 8.5)를 넘은 장만 넣는다. 헌터 불길·기억사수 빛·회오리·혼란은 다시 그린 그림이다(R3274).
//  새 시트를 못 받았으면 옛 시트로 돌아간다. 판정·피해·재사용 시간은 만지지 않는다. 끄기: localStorage['storyworld.r3272.geminiFx']='off'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_GEMINI_FX_R3272__)return;
const REV='R3274-gemini-fx-2',KEY='storyworld.r3272.geminiFx',DIR='assets/r3272/';
const TO=new Map(Object.entries({r2401:['lauren-q','neon-w','seoha-r','hunter-r','gunner-r'],r2403:['wave','nuke','tornado','vertigo'],r2408:['rose-pillar']}).flatMap(([d,l])=>l.map(k=>[`assets/${d}/${k}.webp`,DIR+k+'.webp'])));
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const failed=p=>{try{return !!imageCache.get(p)?.error;}catch(_){return false;}};
const path=p=>{const q=on?TO.get(p):undefined;return q&&!failed(q)?q:p;};
function set(v){on=!!v;try{if(on)localStorage.removeItem(KEY);else localStorage.setItem(KEY,'off');}catch(_){}return on;}
window.__STORYWORLD_GEMINI_FX_R3272__=Object.freeze({revision:REV,path,set,inspect:()=>({revision:REV,on,swapped:[...TO.values()].filter(p=>!failed(p)).length,gameplayChanged:false})});
})();
