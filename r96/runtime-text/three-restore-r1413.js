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
//  R1414(사용자 12-01 23:53Z 오류 기록: 문맥 잃음 뒤 unavailable 4번만 남고 끝 — 돌아왔는지 알 수 없었고 기다리는 동안 검은 화면):
//   복구·포기를 오류 기록(R1288, 종류 three)에 '[3D restore] …' 로 남기고, 기다리는 동안 #stage 에 '3D 화면 다시 연결 중' 표시,
//   크롬 GPU 프로세스가 늦게 뜨는 경우를 위해 재시도를 1~4초 간격으로 촘촘히 시작해 1·2.5·4.5·7.5·11.5·17.5·27.5·57.5·117.5초(약 2분)까지 한다(사용자 12-02 00:22Z "5초정도 멈추자 내가 껏어").
//  webgl-fallback-r221.js → three-recover-r1228.js 다음에 읽혀 createController 를 한 겹 더 감싼다(엔진·R1228 원문 불변).
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_THREE_RESTORE_R1413__)return;
const REV='R1414-restore-2',DELAYS=[1000,1500,2000,3000,4000,6000,10000,30000,60000];
const NO_GL=/WebGL2 context unavailable|WebGL2.*(unavailable|not supported)|Error creating WebGL/i;
const stats={revision:REV,wrapped:false,seenThree:false,noGlRetries:0,restored:0,gaveUp:0,reorders:0,last:null,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
function cleanNotice(){try{const d=document.getElementById('webglNoticeR221');if(d)d.remove();}catch(e){fail(e);}}
function log(msg){try{const E=window.__STORYWORLD_ERROR_LOG_R1288__;if(E&&typeof E.record==='function')E.record('three',{message:'[3D restore] '+msg,stack:''});}catch(e){fail(e);}}
const now=()=>{try{return performance.now();}catch(_){return Date.now();}};
function showWait(on){try{let d=document.getElementById('webglWaitR1414');
 if(!on){if(d)d.remove();return;}
 if(d)return;const stage=document.getElementById('stage');if(!stage)return;d=document.createElement('div');d.id='webglWaitR1414';d.setAttribute('role','status');
 Object.assign(d.style,{position:'absolute',left:'50%',top:'42%',transform:'translate(-50%,-50%)',zIndex:'5',padding:'12px 18px',background:'rgba(14,10,12,.85)',
  border:'1px solid rgba(190,150,110,.45)',borderRadius:'6px',color:'#eadfce',font:'14px/1.6 system-ui,sans-serif',pointerEvents:'none'});
 d.textContent='3D 화면 다시 연결 중… (그래픽 카드가 잠깐 끊겼어요. 보통 몇 초~1분 안에 돌아옵니다)';stage.appendChild(d);}catch(e){fail(e);}}
function wrapHooks(hooks,ref){let slot=null,attempt=0,timer=false,since=0;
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
   if(!attempt)since=now();
   if(attempt<DELAYS.length){const wait=DELAYS[attempt++];showWait(true);stats.noGlRetries++;stats.last=m.slice(0,200);
    c.state.failed=false;c.state.reason='R1413 GPU 다시 연결 기다리는 중 · '+attempt+'/'+DELAYS.length;
    setTimeout(cleanNotice,0);
    if(!timer){timer=true;setTimeout(async()=>{timer=false;try{if(c.state.disposed||c.state.three||c.state.failed)return;await c.initialize();}catch(e){fail(e);}},wait);}
    return;}
   stats.gaveUp++;log('GPU 다시 연결 포기 · '+((now()-since)/1000).toFixed(1)+'초 동안 실패 '+attempt+'번');attempt=0;showWait(false);}
  return hooks.notice?.apply(hooks,arguments);};
 out.__r1413=()=>({attempt});
 ref.onThree=()=>{if(attempt>0){const sec=((now()-since)/1000).toFixed(1);stats.restored++;stats.lastRestoreSec=+sec;log('GPU 다시 연결됨 · '+sec+'초 뒤 복구 · 실패 '+attempt+'번');attempt=0;showWait(false);cleanNotice();}};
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
