// R1720 게임 설정 '흔들림·강한 점멸 줄이기'를 CSS 움직임과 matchMedia 에도 잇는다 (사용자 2026-12-23 02:00Z "reduced motion … 완전 연동")
//  컷인·초상·영웅 고르기 등 열 곳 넘는 움직임이 기기의 '동작 줄이기'(prefers-reduced-motion)만 보고 게임 설정은 보지 않았다.
//  → 이미 쓰인 규칙과 물음을 그대로 두고, 그 답만 게임 설정(settings.reducedMotion, 처음 값은 엔진이 기기에서 가져옴)으로 바꾼다.
//  · @media (prefers-reduced-motion: reduce) 규칙: 켜면 all, 끄면 not all. 나중에 붙는 스타일도 1초에 한 번 살핀다(시트 수가 그대로고 설정도 그대로면 아무것도 안 함).
//  · matchMedia('(prefers-reduced-motion: reduce)').matches: 읽는 순간의 게임 설정.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_REDUCED_MOTION_R1720__)return;
const ASK=/^\s*\(\s*prefers-reduced-motion\s*(?::\s*reduce\s*)?\)\s*$/,rules=new Set(),seen=new WeakMap();let last=null,errors=0,installed=false;
const want=()=>{try{return settings.reducedMotion===true;}catch(_){return false;}};
function collect(list){for(const r of list||[]){if(r.media&&ASK.test(r.media.mediaText))rules.add(r);else if(r.cssRules?.length)collect(r.cssRules);}}
function sync(){const v=want();let fresh=false;
 for(const s of Array.from(document.styleSheets||[])){try{const list=s.cssRules,n=list.length;if(seen.get(s)===n)continue;seen.set(s,n);const before=rules.size;collect(list);fresh=fresh||rules.size>before;}catch(_){seen.set(s,-1);errors++;}/* 다른 곳에서 온 시트는 읽을 수 없다 */}
 if(v===last&&!fresh)return v;last=v;const text=v?'all':'not all';for(const r of rules)try{if(r.media.mediaText!==text)r.media.mediaText=text;}catch(_){errors++;}return v;}
function install(){if(installed)return;installed=true;const base=window.matchMedia;
 if(typeof base==='function')window.matchMedia=function(q){const m=base.call(window,q);if(ASK.test(String(q)))try{Object.defineProperty(m,'matches',{configurable:true,get:want});}catch(_){errors++;}return m;};
 setInterval(()=>{try{sync();}catch(_){errors++;}},1000);sync();
 if(typeof document.addEventListener==='function')document.addEventListener('change',()=>setTimeout(()=>{try{sync();}catch(_){errors++;}},0));}
install();
window.__STORYWORLD_REDUCED_MOTION_R1720__=Object.freeze({revision:'R1720-reduced-motion-1',sync,inspect:()=>({on:want(),rules:rules.size,errors})});
})();
