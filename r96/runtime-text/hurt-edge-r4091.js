// R4091 피격 번쩍임이 피해 크기를 따르게.
//  까닭: R101 은 맞을 때마다 화면 가장자리를 늘 같은 진하기(.9)로 붉혀, 출혈 한 방울과 큰 일격이 똑같아 보였다.
//  · 잃은 체력의 몫만큼만 붉힌다: 1% 는 옅게(약 .18), 12% 부터는 예전과 같다. 큰 일격이 가시기 전에 작은 피해가 스쳐도 번쩍임을 끊지 않는다.
//  · polish-r101.js 는 다른 검사(SW-0027)가 바이트를 고정해 두어, 그 파일이 적은 진하기를 여기서 줄여 다시 적는다. 판정·피해·소리는 그대로.
//  끄기: localStorage storyworld.r4091.hurtEdge='off'. 미검증: 실제 기기·자연 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HURT_EDGE_R4091__||typeof hurt!=='function'||typeof draw!=='function')return;
const KEY='storyworld.r4091.hurtEdge',TOP=.9;let on=true,k=1,out=0,el=null,errors=0;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
/** 잃은 몫 → 진하기 배율(0~1) */
const scaleFor=share=>{if(!Number.isFinite(share))return 1;const v=Math.min(1,.4+.6*Math.max(0,share)/.12);return v*v;};
const hurtBase=hurt;hurt=function(...a){const before=player?.hp,r=hurtBase.apply(this,a);try{if(Number.isFinite(before)&&player.hp<before)k=Math.max(scaleFor((before-player.hp)/maxHP()),Math.min(1,out/TOP));}catch(_){errors++;}return r;};
const drawBase=draw,w=function(...a){const r=drawBase.apply(this,a);if(on)try{el=el?.isConnected===false?null:el||document.getElementById('hurtFlashR101');if(el){const raw=+el.style.opacity||0;if(raw>0||out>0){out=raw*k;if(k<1)el.style.opacity=out.toFixed(3);}}}catch(_){errors++;}return r;};
for(const q of Object.keys(drawBase))try{w[q]=drawBase[q];}catch(_){}draw=w;
window.__STORYWORLD_HURT_EDGE_R4091__=Object.freeze({scaleFor,set(v){on=!!v;out=0;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},inspect:()=>({on,k,out,errors})});
})();
