// R4355 — 지역 이름 곁에 지금 맵의 난이도를 작게 적는다. 사용자 2026-12-31 "맵정보 옆에 작게 현재 맵 난이도 표시하게".
//  · PC: 위 띠의 지역 이름 바로 뒤. 누르면 이 맵의 난이도를 고르는 창(R71, 환경 설정의 '지도 난이도 선택'과 같은 창)이 열린다.
//  · 휴대폰: 왼쪽 위 지역 이름 띠의 끝(누르는 곳이 아니라 글만).
//  · 쉼터처럼 적이 없는 곳, 무한생존·탑(제 난이도를 따로 보여 준다)에서는 숨는다. 다시 하는 중(R3356)에는 PC 의 '다시 하는 중 · 헬' 표시가 난이도를 말하므로 겹쳐 적지 않는다.
//  수치·판정은 바꾸지 않는다. 점검 window.__STORYWORLD_MAP_TIER_R4355__.
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MAP_TIER_R4355__)return;
const REV='R4355-map-tier-1',D=document,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const NAME=Object.freeze({easy:'이지',normal:'노말',hard:'하드',hell:'헬'}),stats={writes:0,errors:0};let lastError=null,chip=null,shown=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
/* 지금 맵의 난이도. 길잡이로 들어온 방은 값이 비어 있을 수 있다 → 저장된 선택 */
function tier(){const r=G(()=>started&&room,null),g=r&&regionById[r.id];if(!g||g.safe||!g.records?.length||r.survivalR600||r.towerR1431||r.egoVisitId151||G(()=>window.__STORYWORLD_SURVIVAL_R600__.active()===true,false)||G(()=>window.__STORYWORLD_TOWER_R1431__.here()===true,false))return '';
 const t=NAME[r.difficultyR63]?r.difficultyR63:G(()=>window.__STORYWORLD_CAMPAIGN_R63R1__.mode(r.id,r.layer||layer),'normal');return NAME[t]?t:'normal';}
const label=t=>!t?'':t==='hard'&&G(()=>window.__STORYWORLD_REAL_MODE_R376__.active()===true,false)?window.__STORYWORLD_REAL_MODE_R376__.NAME:NAME[t];
function open(){if(!tier()||G(()=>modal||loading||!!storyScene,false))return false;G(()=>chip.blur());/* 스페이스바가 다시 누르지 않게 */return window.__STORYWORLD_PROGRESSION_R71__.openDifficulty(zone,null,{layer,reselectR71:true});}
function mount(){const n=D.getElementById('regionName');if(!n)return null;
 if(!chip){chip=D.createElement('button');chip.id='mapTierR4355';chip.type='button';chip.onclick=open;const s=D.createElement('style');s.id='mapTierCssR4355';s.textContent=CSS;(D.head||D.documentElement).appendChild(s);}
 /* R313 이 이름을 제 줄로 옮긴다 → 늘 이름 바로 뒤에 */if(chip.parentNode!==n.parentNode)n.insertAdjacentElement('afterend',chip);return chip;}
const N=':not(#_1):not(#_2):not(#_3):not(#_4)',INKC='#mapTierR4355',PH='html'+N+' body.mobile-live-r63 #mobileMapR74[data-tier-r4355]';
/* 난이도 창(R2293) 카드의 색과 같은 갈래 */const COLOR={easy:'#93cdb9',normal:'#e4c47c',hard:'#f09a7c',hell:'#ff6f96'};
const CSS=`html${N} ${INKC}{flex:none!important;align-self:center!important;margin:0!important;padding:3px 6px 3px 9px!important;min-width:0!important;min-height:0!important;width:auto!important;height:auto!important;border:0!important;position:relative!important;border-radius:0!important;background:none!important;box-shadow:none!important;font:700 13px/18px "Nanum Myeongjo","SWFace","Noto Serif KR",AppleMyungjo,Batang,serif!important;letter-spacing:.02em!important;white-space:nowrap!important;text-shadow:0 0 4px #000,0 1px 3px #000!important;cursor:pointer!important}
html${N} ${INKC}[hidden],html${N}[data-memory-r3356] ${INKC}{display:none!important}
html${N} ${INKC}::before{content:""!important;position:absolute!important;left:1px!important;right:auto!important;top:calc(50% - 6px)!important;bottom:auto!important;width:1px!important;height:12px!important;background:rgba(214,173,103,.55)!important;border:0!important}
html${N} ${INKC}:is(:hover,:focus-visible){text-decoration:underline;text-underline-offset:3px}
${PH}::after{content:" · " attr(data-tier-r4355)}
${Object.entries(COLOR).map(([t,c])=>`html${N} ${INKC}[data-t="${t}"]{color:${c}!important}${PH}[data-t="${t}"]::after{color:${c}}`).join('\n')}`;
function sync(){const c=mount();if(!c)return;const t=tier(),v=label(t),key=t+'|'+v;if(key===shown)return;shown=key;stats.writes++;
 c.textContent=v;c.hidden=!v;c.dataset.t=t;if(v){c.title='이 맵의 난이도 · 누르면 바꿉니다';c.setAttribute('aria-label','이 맵의 난이도 '+v+', 누르면 바꾸기');}
 const b=D.getElementById('mobileMapR74');if(b){if(v){b.setAttribute('data-tier-r4355',v);b.setAttribute('data-t',t);}else{b.removeAttribute('data-tier-r4355');b.removeAttribute('data-t');}}}
if(typeof updateHUD==='function'){const base=updateHUD;updateHUD=function(...a){const r=base.apply(this,a);try{sync();}catch(e){fail(e);}return r;};}
window.__STORYWORLD_MAP_TIER_R4355__=Object.freeze({revision:REV,open,inspect:()=>({revision:REV,tier:G(tier,''),text:chip&&!chip.hidden?chip.textContent:'',stats:{...stats},lastError})});
})();
