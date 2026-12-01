// R1412 브라우저 검사(헤드리스 — 그래픽 검증 아님): 플레이 중 GPU 문맥을 잃은 뒤 3D 가 제자리·같은 모습으로 돌아오는지.
//  ① 문맥 잃음 → 새 3D 캔버스가 옛 자리(전투 HUD·분위기·시야 캔버스 아래)  ② 잃은 뒤 3초 동안 WebGL2 가 null(GPU 재시작 흉내) → 안내 없이 3D 복귀
//  ③ 무기 GLB 첫 요청 503 → 잠시 뒤 다시 받아 손에 붙음.  SW_URL(기본 http://127.0.0.1:4410/m0/)
import {chromium,go} from '../r444/lib.mjs';
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
let glb503=0;await ctx.route(/joseon-hwando(-07)?\.glb/,r=>{if(glb503++===0)return r.fulfill({status:503,body:'busy'});return r.continue();});
await ctx.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){if(t==='webgl2'&&window.__r1412NoGlUntil&&performance.now()<window.__r1412NoGlUntil)return null;return g.call(this,t,...a);};});
const p=await ctx.newPage();p.on('pageerror',e=>console.error('PAGEERR',String(e).slice(0,200)));
await p.goto(URL,{timeout:180000,waitUntil:'domcontentloaded'});await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await go(p,'dist00');
// ③ 무기: 첫 요청이 503 이어도 결국 손에 붙음
// R1320c 가 fetch 주소를 joseon-hwando-07.glb 로 바꾼다 → 두 이름 모두 가로챈다.
const wep=await p.waitForFunction(()=>window.__STORYWORLD_HERO_WEAPONS_R1313__?.inspect?.().active?.hwando?.visible===true,null,{timeout:90000}).then(()=>true,()=>false);
ok('③ 무기 GLB 첫 요청 503 뒤에도 환도 무기가 손에 붙음',wep&&glb503>=2,{glbRequests:glb503,inspect:await p.evaluate(()=>{const i=window.__STORYWORLD_HERO_WEAPONS_R1313__?.inspect?.();return {loads:i?.loads,active:i?.active,lastError:i?.lastError};})});
await p.waitForTimeout(3000);
const st=()=>p.evaluate(()=>{const c=window.__STORYWORLD_PHASE1__.controller;return {three:!!c.state.three,failed:!!c.state.failed,active:c.state.active,reason:c.state.reason,
 order:[...document.getElementById('stage').children].filter(e=>e.tagName==='CANVAS').map(e=>e.id||e.className||'?'),notice:!!document.getElementById('webglNoticeR221'),
 canvas:document.getElementById('phase1-webgl')?.style.display};});
const loseNow=(noGlMs)=>p.evaluate(ms=>{if(ms)window.__r1412NoGlUntil=performance.now()+ms;window.__STORYWORLD_PHASE1__.controller.state.three.renderer.getContext().getExtension('WEBGL_lose_context').loseContext();},noGlMs);
const back=()=>p.waitForFunction(()=>{const c=window.__STORYWORLD_PHASE1__.controller;return !!c.state.three&&!c.state.failed&&document.getElementById('phase1-webgl')?.style.display==='block';},null,{timeout:120000}).then(()=>true,()=>false);
const A=await st();
await loseNow(0);await p.waitForTimeout(1500);const backA=await back();const B=await st();
ok('① 문맥 잃음 뒤 3D 다시 그림',backA,B);
ok('① 새 3D 캔버스가 옛 자리(덧캔버스 순서 그대로)',A.order.join(',')===B.order.join(','),{before:A.order,after:B.order});
await p.waitForTimeout(61000);// R1228 1분 창 비우기
await loseNow(3000);await p.waitForTimeout(1500);const mid=await st();const backC=await back();const C=await st();
ok('② GPU 재시작(WebGL2 3초 null) 뒤 3D 복귀',backC,{mid,after:C});
ok('② "3D 화면을 시작하지 못했습니다" 안내가 남지 않음',!C.notice,C);
ok('② 캔버스 순서 그대로',A.order.join(',')===C.order.join(','),{before:A.order,after:C.order});
const errs=await p.evaluate(()=>({restore:window.__STORYWORLD_THREE_RESTORE_R1412__?.inspect?.()||null,recover:window.__STORYWORLD_THREE_RECOVER_R1228__?.inspect?.()}));console.log('info',JSON.stringify(errs).slice(0,600));
console.log(fail?`FAIL ${fail}`:'ALL PASS');await b.close();process.exit(fail?1:0);
