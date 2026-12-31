// R4053 — 몸 빛깔 지키기(사용자 2026-12-31 "처음 1~2시간 + 주요 보스전, 전투 시야 기준" 70 이상, "모델링이나 연출부분이 고퀄 aaa급게임이랑 조금 차이가 나는거 같아서").
//  무너진 성·추락에서 영웅·몹·바닥이 모두 한 황토색이라 서로 갈라지지 않았다. 까닭은 그림이 아니라 화면 전체에 색만 덮는 겹(R123 의 rust, R1671 부터 부마다 다른 공기 색, 섞기 'color')이었다: 몸까지 같은 빛깔로 물들였다.
//  엔진들이 배경 색 보정에서 인물을 빼는 것과 같은 생각. 배경의 공기 색은 그대로 두고, 그 겹이 몸에서 할 일을 몸 셰이더(R4050)가 미리 거꾸로 해 둔다. 그리는 것이 늘지 않고, 밝기도 바뀌지 않는다.
//  영웅은 제 빛깔을 거의 다 지키고 몹은 절반 남짓만 지킨다(영웅이 먼저 읽히게). 덮는 색은 .2초에 한 번만 읽는다. 끄기: localStorage['storyworld.r4053.bodyTone']='off'.
(()=>{'use strict';
if(window.__STORYWORLD_BODY_TONE_R4053__)return;
const REV='R4053-body-tone-1',KEY='storyworld.r4053.bodyTone',EVERY=200,STEP=.34;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={reads:0,sends:0,errors:0};let lastError=null,now=[0,0,0],a=0,sent='';
/** 'rgba(r, g, b, a)' → [[r,g,b](0~1), a]. 세기를 못 읽으면 null */
function parse(s){const m=/rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)/.exec(String(s||''));if(!m)return null;const v=m.slice(1).map(Number);return v.every(Number.isFinite)?[v.slice(0,3).map(x=>Math.min(1,x/255)),Math.min(1,v[3])]:null;}
function cover(){const h=document.getElementById('darkR123');if(!h||h.style.display==='none'||h.style.visibility==='hidden')return null;const r=h.querySelector('[data-d="rust"]');return r&&r.style.mixBlendMode==='color'?parse(r.style.background):null;}
function send(){const L=window.__STORYWORLD_ACTOR_LIGHT_R4050__,k=now.map(v=>v.toFixed(3)).join()+'|'+a.toFixed(3);if(k===sent||typeof L?.undo!=='function')return;if(L.undo(now,a)||a===0){sent=k;stats.sends++;}}
/** 지역이 바뀌며 빛깔이 바뀔 때 몸이 툭 변하지 않게 몇 번에 나눠 따라간다 */
function step(){try{stats.reads++;const c=on?cover():null,to=c?c[1]:0;if(c)now=a>0?now.map((v,i)=>v+(c[0][i]-v)*STEP):c[0];a+=(to-a)*STEP;if(Math.abs(to-a)<.003){a=to;if(c)now=c[0];}send();}catch(e){stats.errors++;lastError=String(e?.message||e).slice(0,200);}}
function set(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}if(!on){a=0;send();}return on;}
setInterval(step,EVERY);
window.__STORYWORLD_BODY_TONE_R4053__=Object.freeze({revision:REV,on:()=>on,set,step,pure:Object.freeze({parse}),inspect:()=>({revision:REV,on,color:now.slice(),strength:a,stats:{...stats},lastError,GPUVerified:false})});
})();
