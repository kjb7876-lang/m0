// R2164 — 지역에 들어갈 때 인터넷이 잠깐 끊겨 그림을 못 받으면, 안내도 단추도 없이 아무 일이 안 일어나고 연결이 돌아와도 새로 고침 전에는 못 들어가던 것.
//  까닭 ①: 엔진의 '다시 읽기' 안내는 enterRegion 안쪽에만 있는데, 바깥에 덧댄 준비 단계들이 먼저 그림을 기다리다 오류를 던졌다.
//  까닭 ②: 한 번 못 받은 그림은 '못 받음'으로 영영 기억됐다(엔진 addImage 쪽은 index.html 에서 4초부터 간격을 늘려 다시 받게 고침).
//  고친 방식: 들어가기·불러오기를 새로 시작할 때 못 받은 기억을 지우고, 들어가기 전에 실패하면 엔진과 같은 안내 창을 연다. 저장 불러오기와 협동은 부른 쪽이 까닭을 보여 주므로 그대로 던진다.
(()=>{'use strict';
if(window.__STORYWORLD_REGION_RETRY_R2164__)return;
const REV='R2164-region-retry-1',stats={forgot:0,shown:0,passed:0};
const solo=()=>{try{const m=window.__STORYWORLD_COOP_SIM_R62__?.mode?.();return !m||m==='off';}catch(_){return true;}};
function forget(){for(const[p,row]of imageCache)if(row.error){imageCache.delete(p);if(assets.has(p))assets.get(p).failed=false;stats.forgot++;}}
function ask(id,from,options,error){stats.shown++;
 openPanel(regionImageFailureR2164(error));
 button('retryRegion',()=>{enterRegion(id,from,options);});button('regionBack',()=>started?showMenu():showTitle());}
let restoring=0;
if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(...a){restoring++;if(!loading)forget();try{return await base.apply(this,a);}finally{restoring--;}};}
if(typeof enterRegion==='function'){const base=enterRegion;enterRegion=async function(id,from=null,options={},...rest){if(!loading)forget();const before=room;
 try{return await base.call(this,id,from,options,...rest);}
 catch(error){if(restoring||!solo()||loading||room!==before||!error?.imageDiagnostic153){stats.passed++;throw error;}ask(id,from,options,error);return false;}};}
window.__STORYWORLD_REGION_RETRY_R2164__=Object.freeze({revision:REV,forget,inspect:()=>({revision:REV,stats:{...stats}})});
})();
