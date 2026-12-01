// R1413 플레이 중 GPU 연결(WebGL 문맥)을 잃은 뒤 3D 를 제대로 되살린다.
//  사용자 2026-12-01 14:40Z "영웅들 무기 없어지고 맵도 바뀐거같은데" → 15:02Z 스크린샷 "3D 화면을 시작하지 못했습니다 · WebGL2 context unavailable"
//  (허리가 끊어진 고가도로 9/26·환도 Lv.77·PC 크롬, 같은 판에서 이미 3D 로 플레이하던 중).
//  R1228 이 문맥을 잃으면 새 캔버스·새 렌더러로 3D 를 다시 만드는데 두 가지가 모자랐다(헤드리스 재현, 검사 r96/qa/r1413).
//   ① 자리: index.html webglCanvas() 는 새 캔버스를 #stage 맨 끝에 붙인다 → 전투 HUD·분위기(R100)·시야 원뿔 같은 덧캔버스 위로 3D 가 올라가
//      맵 색·밝기가 달라 보이고 일부 그림이 가려진다. → 버린 캔버스의 다음 형제를 기억해 두고 새 캔버스를 그 앞(원래 자리)에 넣는다.
//   ② GPU 재시작: 크롬은 문맥을 잃은 뒤 GPU 프로세스를 다시 띄우는 동안 getContext('webgl2') 가 null 을 준다.
//      R1228 은 그 'WebGL2 context unavailable' 을 "WebGL2 자체가 없는 브라우저"로 보고 다시 시도하지 않아 R221 안내로 영구 정지했다.
//      → 이 판에서 3D 가 한 번이라도 떴다면 1·2·4·8·15·30초 뒤(약 1분) 다시 시작해 본다. 그래도 안 되면 예전처럼 안내 1번.
//  처음부터 WebGL2 가 없는 브라우저(3D 를 한 번도 못 띄움)는 손대지 않는다(R221·R1228 그대로).
//  webgl-fallback-r221.js → three-recover-r1228.js 다음에 읽혀 createController 를 한 겹 더 감싼다(엔진·R1228 원문 불변).
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_THREE_RESTORE_R1413__)return;
const REV='R1413-restore-1',DELAYS=[1000,2000,4000,8000,15000,30000];
const NO_GL=/WebGL2 context unavailable|WebGL2.*(unavailable|not supported)|Error creating WebGL/i;
const stats={revision:REV,wrapped:false,seenThree:false,noGlRetries:0,restored:0,gaveUp:0,reorders:0,last:null,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
function cleanNotice(){try{const d=document.getElementById('webglNoticeR221');if(d)d.remove();}catch(e){fail(e);}}
function wrapHooks(hooks,ref){let slot=null,attempt=0,timer=false;
 const out=Object.assign({},hooks);
 if(typeof hooks.disposeOverlay==='function')out.disposeOverlay=function(){
  try{const el=document.getElementById('phase1-webgl');if(el&&el.parentNode)slot={old:el,parent:el.parentNode,next:el.nextSibling||null};}catch(e){fail(e);}
  return hooks.disposeOverlay.apply(hooks,arguments);};
 if(typeof hooks.webglCanvas==='function')out.webglCanvas=function(){const el=hooks.webglCanvas.apply(hooks,arguments);
  try{if(slot&&el&&el!==slot.old){const p=slot.parent,nx=slot.next;
    if(p&&nx&&nx.parentNode===p&&el.parentNode===p&&el.nextSibling!==nx){p.insertBefore(el,nx);stats.reorders++;}}}catch(e){fail(e);}
  return el;};
 out.notice=function(message){const m=String(message),c=ref.c;
  if(m.includes('시작하지 못해')&&NO_GL.test(m)&&stats.seenThree&&c&&!c.state.disposed){
   if(attempt<DELAYS.length){const wait=DELAYS[attempt++];stats.noGlRetries++;stats.last=m.slice(0,200);
    c.state.failed=false;c.state.reason='R1413 GPU 다시 연결 기다리는 중 · '+attempt+'/'+DELAYS.length;
    setTimeout(cleanNotice,0);
    if(!timer){timer=true;setTimeout(async()=>{timer=false;try{if(c.state.disposed||c.state.three||c.state.failed)return;await c.initialize();}catch(e){fail(e);}},wait);}
    return;}
   stats.gaveUp++;attempt=0;}
  return hooks.notice?.apply(hooks,arguments);};
 out.__r1413=()=>({attempt});
 ref.onThree=()=>{if(attempt>0){attempt=0;stats.restored++;cleanNotice();}};
 return out;}
const api=window.StoryPhase1;
if(api&&typeof api.createController==='function'){
 const create=api.createController;
 const next=Object.freeze({...api,createController(hooks,opts){const ref={c:null,onThree:null};ref.c=create.call(api,wrapHooks(hooks,ref),opts);const c=ref.c;
  if(c&&typeof c.draw==='function'){const d=c.draw;c.draw=function(){const r=d.apply(this,arguments);try{if(c.state.three&&!c.state.failed){stats.seenThree=true;ref.onThree?.();}}catch(e){fail(e);}return r;};}
  return c;}});
 try{window.StoryPhase1=next;stats.wrapped=window.StoryPhase1===next;}catch(e){fail(e);}}
window.__STORYWORLD_THREE_RESTORE_R1413__=Object.freeze({revision:REV,delays:DELAYS.slice(),inspect:()=>({...stats,lastError})});
})();
