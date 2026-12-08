// R1449 브라우저 검사(헤드리스 소프트웨어 렌더링 — 그래픽·실제 GPU·실기기 검증 아님).
//  A. 무한생존 3단계(0·18·36)를 넘기며 테두리 캐시(R409)가 밀어낸 그림이 렌더러 대기 캐시(R89)에 남아 GPU 에 쌓이지 않는지:
//     ① 살아 있는 R409 캔버스 합 ≤ 캐시 상한 ×1.25  ② 대기 캐시에 '밀려난 테두리 그림' 0장  ③ 회귀: 테두리는 계속 그려지고, 밀려난 그림을 그리는 명령 0, 오류 0
//  B. 플레이 중 GPU 문맥을 잃고 WebGL2 가 12초 동안 안 만들어질 때(크롬이 이 페이지의 3D 를 막은 경우 흉내, 상태 글 'Web page caused context loss and was blocked'):
//     ④ 오류 기록에 '[3D lost]' 한 줄(지역·텍스처·형상 수)  ⑤ '[3D restore]' 기록에 브라우저가 준 상태 글  ⑥ 막힘이면 곧바로 새로고침 단추, 돌아오면 사라짐
//     ⑦ 경계: 상태 글 없이 짧게(3초) 끊겼다 돌아오면 새로고침 단추가 뜨지 않음
//  SW_URL(기본 http://127.0.0.1:4410/m0/), PART=A|B(기본 둘 다), SWAP=이름.js=경로[,…](그 파일을 다른 판으로 바꿔 끼워 수정 전 실패 확인)
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const HERE=path.dirname(fileURLToPath(import.meta.url)),E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',PART=E.PART||'AB';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
async function page(init){const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});await ctx.addInitScript({path:path.join(HERE,'gpu-track.js')});if(init)await ctx.addInitScript(init);
 for(const [pat,file] of (E.SWAP||'').split(',').filter(Boolean).map(s=>s.split('=')))await ctx.route('**/'+pat+'*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(file,'utf8')}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));const cdp=await ctx.newCDPSession(p);await cdp.send('HeapProfiler.enable');return {ctx,p,errs,cdp};}
const MINE='combat-read-r409.js';
if(PART.includes('A')){const {ctx,p,errs,cdp}=await page();const A=(f,a)=>p.evaluate(f,a);
 await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
 await A(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});
 const calm=()=>A(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const b=document.getElementById('r600Pick0');if(b&&modal)b.click();}catch(_){}try{player.hp=maxHP();player.invincible=1e9;Z.qaCoreHp&&Z.qaCoreHp(1e9);}catch(_){}});
 const gw=async s=>{const t0=await A(()=>time);await p.waitForFunction(([t0,s])=>time-t0>=s,[t0,s],{timeout:240000}).catch(()=>{});};
 // 렌더러가 지금 쓰는 그림 엿보기(0.2초마다): 테두리 그림 수, 밀려난(죽은) 그림을 아직 쓰는 수.
 //  (render 를 바깥에서 감싸면 R409 가 테두리를 넣기 전 명령만 보이므로, 명령 장면이 실제로 쥔 텍스처 표를 본다)
 await A(()=>{window.__r1449={frames:0,outline:0,dead:0};setInterval(()=>{try{const S=window.__STORYWORLD_PHASE1__.controller.state.three.commands;__r1449.frames++;
   for(const [im,row] of S.textures){if(!im||!(row.refs>0))continue;if(/^r409:outline/.test(String(im.__storyworldStaticSource?.path||'')))__r1449.outline++;if(im.__swDead===true)__r1449.dead++;}}catch(_){}},200);});
 const rows=[];
 for(const i of [0,18,36]){await A(async i=>{await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},i);await p.waitForFunction(()=>!loading,null,{timeout:150000});await calm();await A(()=>{try{window.__STORYWORLD_SURVIVAL_R600__.qaBossIn();}catch(_){}});
  for(let k=0;k<3;k++){await gw(2);await calm();}await p.waitForTimeout(2500);/* R89 훑기 1초 간격 */await cdp.send('HeapProfiler.collectGarbage');
  const r=await A(MINE=>{const I=window.__STORYWORLD_COMBAT_READ_R409__.inspect(),MB=1048576;let live=0,n=0;for(const w of window.__gpu1449.canv){const c=w.deref();if(c&&c.__gpuTag===MINE){live+=c.width*c.height;n++;}}
   const S=window.__STORYWORLD_PHASE1__.controller.state.three.commands;let idle=0,idleDead=0;for(const [im] of (S.r89Idle||[]))if(im&&im.__gpuTag===MINE){idle++;if(im.__swDead===true)idleDead++;}let deadLive=0,deadMB=0,deadTex=0;for(const w of window.__gpu1449.canv){const c=w.deref();if(c&&c.__swDead===true&&c.width>0){deadLive++;deadMB+=c.width*c.height*4/MB;if(S.textures.has(c))deadTex++;}}
   const s=window.__gpu1449.snap();return {stage:room?.id,liveMB:+(live*4/MB).toFixed(1),n,cached:I.cached,cachedMB:+(I.cachedPx*4/MB).toFixed(1),capMB:+(I.capPx*4/MB).toFixed(1),evicted:I.stats.cacheEvicted,idleR409:idle,idleDead,deadLive,deadMB:+deadMB.toFixed(1),deadTex,glTexMB:s.gl.tex.mb,c2dMB:s.c2d.mb,ctx:s.gl.ctx,k:{...window.__r1449}};},MINE);
  rows.push(r);console.log('stage',i,JSON.stringify(r));}
 const last=rows.at(-1);
 ok('캐시가 실제로 넘쳐 밀어내기가 일어남(검사 전제)',last.evicted>=30,{evicted:last.evicted});
 for(const r of rows.slice(1))ok('① '+r.stage+': 살아 있는 R409 캔버스 ≤ 상한 ×1.25',r.liveMB<=r.capMB*1.25,{liveMB:r.liveMB,capMB:r.capMB,cachedMB:r.cachedMB});
 for(const r of rows.slice(1))ok('② '+r.stage+': 대기 캐시의 R409 그림 ≤ 캐시에 든 장수(밀려난 그림이 남지 않음)',r.idleR409<=r.cached,{idleR409:r.idleR409,cached:r.cached,idleDead:r.idleDead});
 ok('③ 테두리 그림이 계속 그려짐',last.k.outline>200&&last.k.frames>20,last.k);
 ok('③ 밀려난 그림을 그리는 명령 0',last.k.dead===0,last.k);
 ok('③ WebGL 문맥 1개 그대로',rows.every(r=>r.ctx===1),rows.map(r=>r.ctx));
 ok('③ 게임 오류 기록 0·페이지 오류 0',errs.length===0&&await A(()=>(window.__STORYWORLD_ERROR_LOG_R1288__?.list?.()||[]).length)===0,errs.slice(0,3));
 await ctx.close();}
if(PART.includes('B')){const {ctx,p,errs}=await page(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){
   if(t==='webgl2'&&window.__noGlUntil&&performance.now()<window.__noGlUntil){if(window.__noGlMsg){const ev=new Event('webglcontextcreationerror');ev.statusMessage=window.__noGlMsg;this.dispatchEvent(ev);}return null;}return g.call(this,t,...a);};});
 const A=(f,a)=>p.evaluate(f,a);
 await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:60000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 await A(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
 await A(()=>{enterRegion('dist00',null,{layer:'STORY',restore:true});});await p.waitForFunction(()=>!loading&&room?.id==='dist00',null,{timeout:150000});await A(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await p.waitForTimeout(5000);
 const lose=(ms,msg)=>A(([ms,msg])=>{window.__noGlUntil=performance.now()+ms;window.__noGlMsg=msg;window.__STORYWORLD_PHASE1__.controller.state.three.renderer.getContext().getExtension('WEBGL_lose_context').loseContext();},[ms,msg]);
 const logs=()=>A(()=>(window.__STORYWORLD_ERROR_LOG_R1288__?.list?.()||[]).map(r=>String(r.message||'')));
 const back=()=>p.waitForFunction(()=>{const c=window.__STORYWORLD_PHASE1__.controller;return !!c.state.three&&!c.state.failed;},null,{timeout:90000}).then(()=>true,()=>false);
 const btn=()=>A(()=>{const e=document.getElementById('webglReloadR1449');if(!e)return null;const r=e.getBoundingClientRect();return {text:e.textContent,w:Math.round(r.width),h:Math.round(r.height),pe:getComputedStyle(e).pointerEvents};});
 // ⑦ 먼저 경계: 상태 글 없이 3초
 await lose(3000,'');await p.waitForTimeout(2500);const b7=await btn();const back7=await back();
 ok('⑦ 짧게(3초) 끊겼다 돌아옴',back7);ok('⑦ 그동안 새로고침 단추 없음',b7===null,b7);
 await p.waitForTimeout(61000);// R1228 1분 창 비우기
 await lose(12000,'Web page caused context loss and was blocked');await p.waitForTimeout(3500);const b6=await btn();const L1=await logs();
 ok('④ 오류 기록에 "[3D lost]" 한 줄(지역·텍스처·형상 수)',L1.some(m=>/\[3D lost\]/.test(m)&&/dist00/.test(m)&&/텍스처 \d+/.test(m)&&/형상 \d+/.test(m)),L1.filter(m=>/3D lost/.test(m)));
 ok('⑥ 막힘 상태면 3.5초 안에 새로고침 단추(누를 수 있음)',!!b6&&/새로고침/.test(b6.text)&&b6.w>40&&b6.h>20&&b6.pe!=='none',b6);
 if(E.SHOT)await p.screenshot({path:E.SHOT+'/r1449-reload.png'});
 const back6=await back();await p.waitForTimeout(800);const L2=await logs();
 ok('⑥ 돌아오면 단추·기다림 표시 사라짐',back6&&await btn()===null&&await A(()=>!document.getElementById('webglWaitR1415')));
 ok('⑤ "[3D restore]" 기록에 브라우저 상태 글',L2.some(m=>/\[3D restore\]/.test(m)&&/caused context loss and was blocked/.test(m)),L2.filter(m=>/3D restore/.test(m)));
 ok('페이지 오류 0',errs.length===0,errs.slice(0,3));
 await ctx.close();}
await b.close();console.log(fail?`R1449 browser FAIL ${fail}`:'R1449 browser PASS');process.exit(fail?1:0);
