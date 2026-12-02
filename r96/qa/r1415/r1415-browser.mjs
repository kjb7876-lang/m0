// R1415 브라우저 검사(헤드리스 — 그래픽 검증 아님): GPU 문맥을 잃고 WebGL2 가 10.5초 동안 null(사용자 12-01 23:53Z 기록: 7초 뒤에도 null)일 때
//  ① 첫 1.5초 안에 "3D 화면 다시 연결 중" 표시 ② 10초 안 재시도 5번 이상 ③ 돌아오면 표시 사라지고 오류 기록에 '[3D restore] … 초 뒤 복구'.  SW_URL(기본 http://127.0.0.1:4410/m0/)
import {chromium,go} from '../r444/lib.mjs';
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
await ctx.addInitScript(()=>{window.__r1415Nulls=0;const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){if(t==='webgl2'&&window.__r1415NoGlUntil&&performance.now()<window.__r1415NoGlUntil){window.__r1415Nulls++;return null;}return g.call(this,t,...a);};});
const p=await ctx.newPage();p.on('pageerror',e=>console.error('PAGEERR',String(e).slice(0,200)));
await p.goto(URL,{timeout:180000,waitUntil:'domcontentloaded'});await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await go(p,'dist00');await p.waitForTimeout(5000);
await p.evaluate(()=>{window.__r1415NoGlUntil=performance.now()+10500;window.__r1415T0=performance.now();window.__STORYWORLD_PHASE1__.controller.state.three.renderer.getContext().getExtension('WEBGL_lose_context').loseContext();});
await p.waitForTimeout(1500);const early=await p.evaluate(()=>({wait:document.getElementById('webglWaitR1415')?.textContent||null,notice:!!document.getElementById('webglNoticeR221')}));
await p.screenshot({path:'r1415-waiting.png'});
ok('① 1.5초 안에 "다시 연결 중" 표시',/다시 연결/.test(early.wait||''),early);
await p.waitForTimeout(8800);const nulls=await p.evaluate(()=>window.__r1415Nulls);ok('② 10초 안 재시도 5번 이상(WebGL2 null 받은 횟수)',nulls>=5,{nulls});
const back=await p.waitForFunction(()=>{const c=window.__STORYWORLD_PHASE1__.controller;return !!c.state.three&&!c.state.failed;},null,{timeout:60000}).then(()=>true,()=>false);
const after=await p.evaluate(()=>({wait:!!document.getElementById('webglWaitR1415'),notice:!!document.getElementById('webglNoticeR221'),sec:(performance.now()-window.__r1415T0)/1000,
 log:(window.__STORYWORLD_ERROR_LOG_R1288__?.list?.()||[]).map(r=>String(r.message||'')).filter(m=>/3D restore/.test(m))}));
ok('③ 3D 복귀',back,after);ok('③ 표시·안내 사라짐',!after.wait&&!after.notice,after);ok('③ 오류 기록에 "[3D restore] … 초 뒤 복구"',after.log.some(m=>/초 뒤 복구/.test(m)),after.log);
console.log(fail?`FAIL ${fail}`:'ALL PASS');await b.close();process.exit(fail?1:0);
