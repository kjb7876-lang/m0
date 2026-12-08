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
//  R1415(사용자 12-01 23:53Z 오류 기록: 문맥 잃음 뒤 unavailable 4번만 남고 끝 — 돌아왔는지 알 수 없었고 기다리는 동안 검은 화면):
//   복구·포기를 오류 기록(R1288, 종류 three)에 '[3D restore] …' 로 남기고, 기다리는 동안 #stage 에 '3D 화면 다시 연결 중' 표시,
//   크롬 GPU 프로세스가 늦게 뜨는 경우를 위해 재시도를 1~4초 간격으로 촘촘히 시작해 1·2.5·4.5·7.5·11.5·17.5·27.5·57.5·117.5초(약 2분)까지 한다(사용자 12-02 00:22Z "5초정도 멈추자 내가 껏어").
//  R1449(2026-12-08 근본 원인 조사): 끊긴 까닭을 다음에는 가릴 수 있게 '블랙박스'를 남기고, 기다려도 소용없는 경우를 알려 준다.
//   ① 게임 3D 캔버스가 문맥을 잃는 순간 오류 기록에 '[3D lost] 지역 · 텍스처 수 · 형상 수 · 셰이더 수 · 켠 지 몇 분 · 탭 보임/숨김' 한 줄(판마다 5줄까지).
//   ② 다시 만들기가 실패하면 브라우저가 주는 까닭(webglcontextcreationerror 의 statusMessage)을 읽어 복구·포기 기록 끝에 '상태: …' 로 붙인다.
//   ③ 크롬은 GPU 를 다시 띄운 뒤 그 페이지의 3D 를 막아 둘 수 있다(상태 글 'blocked'). 이때는 새로고침 전까지 돌아오지 않으므로 곧바로,
//      그 밖에도 6초 넘게 안 돌아오면 기다림 표시에 '새로고침으로 바로 복구' 단추를 붙인다(누르면 location.reload). 돌아오면 함께 사라진다.
//  webgl-fallback-r221.js → three-recover-r1228.js 다음에 읽혀 createController 를 한 겹 더 감싼다(엔진·R1228 원문 불변).
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_THREE_RESTORE_R1413__)return;
const REV='R1449-restore-3',DELAYS=[1000,1500,2000,3000,4000,6000,10000,30000,60000],RELOAD_MS=6000,LOST_LOG_MAX=5,BLOCKED=/block|caused context loss/i;
const NO_GL=/WebGL2 context unavailable|WebGL2.*(unavailable|not supported)|Error creating WebGL/i;
const stats={revision:REV,wrapped:false,seenThree:false,noGlRetries:0,restored:0,gaveUp:0,reorders:0,last:null,errors:0,lost:0,lastStatus:'',reloadShown:0,lastBox:''};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
function cleanNotice(){try{const d=document.getElementById('webglNoticeR221');if(d)d.remove();}catch(e){fail(e);}}
function log(msg,tag){try{const E=window.__STORYWORLD_ERROR_LOG_R1288__;if(E&&typeof E.record==='function')E.record('three',{message:'[3D '+(tag||'restore')+'] '+msg,stack:''});}catch(e){fail(e);}}
const now=()=>{try{return performance.now();}catch(_){return Date.now();}};
// R1449 블랙박스: 지금 3D 가 쥔 자원 수와 상황 한 줄
function boxNow(c){try{const T=c&&c.state&&c.state.three,i=T&&T.renderer&&T.renderer.info,m=i&&i.memory;let z='';try{z=typeof room==='object'&&room?String(room.id||''):'';}catch(_){}
 let hid=false,mem=0;try{hid=!!document.hidden;}catch(_){}try{mem=+navigator.deviceMemory||0;}catch(_){}
 return '지역 '+(z||'?')+' · 텍스처 '+(m?m.textures:'?')+' · 형상 '+(m?m.geometries:'?')+' · 셰이더 '+(i&&i.programs?i.programs.length:'?')+' · 켠 지 '+Math.round(now()/60000)+'분 · 탭 '+(hid?'숨김':'보임')+(mem?' · 기기 메모리 '+mem+'GB':'');}catch(e){fail(e);return '';}}
// R1449: WebGL2 를 만들어 보고, 안 되면 브라우저가 알려 주는 까닭을 돌려준다(되면 빈 글 — 만든 문맥은 바로 놓는다)
function probe(){let msg='';try{const cv=document.createElement('canvas');if(typeof cv.addEventListener==='function')cv.addEventListener('webglcontextcreationerror',e=>{msg=String(e&&e.statusMessage||'');});
  const gl=cv.getContext('webgl2');if(gl){msg='';try{const x=gl.getExtension&&gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();}catch(_){}}}catch(e){msg=String(e&&e.message||e);}
 return msg.replace(/\s+/g,' ').slice(0,160);}
function showWait(on,reload){try{let d=document.getElementById('webglWaitR1415');
 if(!on){if(d)d.remove();return;}
 if(d){if(reload)addReload(d);return;}const stage=document.getElementById('stage');if(!stage)return;d=document.createElement('div');d.id='webglWaitR1415';d.setAttribute('role','status');
 Object.assign(d.style,{position:'absolute',left:'50%',top:'42%',transform:'translate(-50%,-50%)',zIndex:'5',padding:'12px 18px',background:'rgba(14,10,12,.85)',
  border:'1px solid rgba(190,150,110,.45)',borderRadius:'6px',color:'#eadfce',font:'14px/1.6 system-ui,sans-serif',pointerEvents:'none'});
 d.textContent='3D 화면 다시 연결 중… (그래픽 카드가 잠깐 끊겼어요. 보통 몇 초~1분 안에 돌아옵니다)';stage.appendChild(d);if(reload)addReload(d);}catch(e){fail(e);}}
function addReload(d){try{if(d.__r1449)return;d.__r1449=true;stats.reloadShown++;
 const n=document.createElement('div');n.textContent='브라우저가 이 탭의 3D 를 막아 둔 것 같아요. 새로고침하면 바로 돌아오고, 저장된 곳부터 이어 할 수 있습니다.';if(n.style)n.style.marginTop='6px';
 const b=document.createElement('button');b.id='webglReloadR1449';b.type='button';b.textContent='새로고침으로 바로 복구';
 Object.assign(b.style,{display:'block',margin:'10px auto 0',padding:'8px 16px',pointerEvents:'auto',cursor:'pointer',background:'#3a2a22',color:'#f3e6d2',border:'1px solid rgba(190,150,110,.7)',borderRadius:'5px',font:'14px system-ui,sans-serif'});
 b.onclick=()=>{try{location.reload();}catch(e){fail(e);}};d.appendChild(n);d.appendChild(b);}catch(e){fail(e);}}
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
   if(attempt<DELAYS.length){const wait=DELAYS[attempt++];const why=probe();if(why)stats.lastStatus=why;showWait(true,BLOCKED.test(why)||now()-since>=RELOAD_MS);stats.noGlRetries++;stats.last=m.slice(0,200);
    c.state.failed=false;c.state.reason='R1413 GPU 다시 연결 기다리는 중 · '+attempt+'/'+DELAYS.length;
    setTimeout(cleanNotice,0);
    if(!timer){timer=true;setTimeout(async()=>{timer=false;try{if(c.state.disposed||c.state.three||c.state.failed)return;await c.initialize();}catch(e){fail(e);}},wait);}
    return;}
   stats.gaveUp++;log('GPU 다시 연결 포기 · '+((now()-since)/1000).toFixed(1)+'초 동안 실패 '+attempt+'번'+(stats.lastStatus?' · 상태: '+stats.lastStatus:''));attempt=0;showWait(false);}
  return hooks.notice?.apply(hooks,arguments);};
 out.__r1413=()=>({attempt});
 ref.onThree=()=>{if(attempt>0){const sec=((now()-since)/1000).toFixed(1);stats.restored++;stats.lastRestoreSec=+sec;log('GPU 다시 연결됨 · '+sec+'초 뒤 복구 · 실패 '+attempt+'번'+(stats.lastStatus?' · 상태: '+stats.lastStatus:''));stats.lastStatus='';attempt=0;showWait(false);cleanNotice();}};
 return out;}
// R1449 ①: 게임 3D 캔버스가 문맥을 잃는 순간(이 이벤트는 위로 번지지 않으므로 잡는 단계에서 듣는다)
let live=null,boxAt=-1e9;
try{if(typeof document.addEventListener==='function')document.addEventListener('webglcontextlost',ev=>{try{const el=ev&&ev.target;if(!el||el.id!=='phase1-webgl')return;stats.lost++;if(stats.lost>LOST_LOG_MAX)return;
  let box=boxNow(live);if(!box||/텍스처 \?/.test(box))box=stats.lastBox||box;log(box+(ev.statusMessage?' · 상태: '+String(ev.statusMessage).slice(0,120):''),'lost');}catch(e){fail(e);}},true);}catch(e){fail(e);}
const api=window.StoryPhase1;
if(api&&typeof api.createController==='function'){
 const create=api.createController;
 const next=Object.freeze({...api,createController(hooks,opts){const ref={c:null,onThree:null};ref.c=create.call(api,wrapHooks(hooks,ref),opts);const c=ref.c;
  if(c&&typeof c.draw==='function'){const d=c.draw;c.draw=function(){const r=d.apply(this,arguments);try{if(c.state.three&&!c.state.failed){stats.seenThree=true;ref.onThree?.();live=c;const t=now();if(t-boxAt>2000){boxAt=t;stats.lastBox=boxNow(c);}}}catch(e){fail(e);}return r;};}
  return c;}});
 try{window.StoryPhase1=next;stats.wrapped=window.StoryPhase1===next;}catch(e){fail(e);}}
window.__STORYWORLD_THREE_RESTORE_R1413__=Object.freeze({revision:REV,delays:DELAYS.slice(),inspect:()=>({...stats,lastError})});
})();
