// R1429 브라우저 검사(헤드리스 소프트웨어 렌더링 — 그래픽·실제 GPU·실기기 검증 아님).
//  사몽 S-04 한 에피소드(같은 지역 ep1b08)에서 구역을 ZONES 개 넘기며 ① R287 이 잡아 둔 텍스처 용량이 예산 이하 ② 화면 줄 없이 잡혀만 있는 텍스처(임대 > 쓰임)의 합이 예산+여유 이하
//  ③ WebGL 에 살아 있는 텍스처 총량이 구역을 넘겨도 계속 늘지 않음 ④ 오류 0 을 본다.
//  SW_URL(기본 http://127.0.0.1:4410/m0/), ZONES(기본 10), GS(구역당 게임초, 기본 5), BEFORE=옛 render-lod-r287.js 경로(수정 전 판으로 바꿔 끼워 실패를 확인).
import {createRequire} from 'node:module';import fs from 'node:fs';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',ZONES=+(process.env.ZONES||10),GS=+(process.env.GS||5),BEFORE=process.env.BEFORE||'';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
if(BEFORE)await ctx.route('**/render-lod-r287.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(BEFORE,'utf8')}));
// WebGL 텍스처 바이트 추적(만들기·크기 정하기·지우기)
await ctx.addInitScript(()=>{const T=window.__r1429={ctxs:[],mb(){let b=0,n=0;for(const c of T.ctxs)for(const m of c.live.values()){b+=m.bytes;n++;}return{n,mb:Math.round(b/1048576)};}};
 const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){const gl=g.call(this,t,...a);if(gl&&/^webgl/.test(t)&&!gl.__r1429){const c={live:new Map(),bound:new Map(),unit:0};gl.__r1429=c;T.ctxs.push(c);
  const ct=gl.createTexture.bind(gl),dt=gl.deleteTexture.bind(gl),bt=gl.bindTexture.bind(gl),at=gl.activeTexture.bind(gl);
  gl.createTexture=()=>{const x=ct();c.live.set(x,{bytes:0});return x;};gl.deleteTexture=x=>{c.live.delete(x);return dt(x);};gl.activeTexture=u=>{c.unit=u;return at(u);};gl.bindTexture=(tg,x)=>{c.bound.set(c.unit+':'+tg,x);return bt(tg,x);};
  const cur=tg=>c.live.get(c.bound.get(c.unit+':'+tg));const set=(tg,w,h)=>{const m=cur(tg);if(m&&w*h*4>m.bytes)m.bytes=w*h*4;};
  const ti=gl.texImage2D.bind(gl);gl.texImage2D=function(tg,lv,f,...r){try{if(lv===0){if(r.length>=5)set(tg,r[0],r[1]);else{const s=r[r.length-1];set(tg,s?.naturalWidth||s?.videoWidth||s?.width||0,s?.naturalHeight||s?.videoHeight||s?.height||0);}}}catch(_){}return ti(tg,lv,f,...r);};
  if(gl.texStorage2D){const ts=gl.texStorage2D.bind(gl);gl.texStorage2D=function(tg,lv,f,w,h){try{set(tg,w,h);}catch(_){}return ts(tg,lv,f,w,h);};}}return gl;};});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const zs=(await p.evaluate(()=>(__STORYWORLD_SAMONG_ZONES_R115__.chapters['S-04']||[]).map(z=>z.id))).slice(0,ZONES);const ep=await p.evaluate(()=>__STORYWORLD_SAMONG_R103__.episodes.findIndex(e=>e.key==='S-04'));
ok('S-04 구역이 '+ZONES+'개 이상',zs.length===ZONES,zs.length);
const rows=[];
for(const z of zs){await p.evaluate(async([i,z])=>{await __STORYWORLD_SAMONG_R103__.go(i,null,{zone:z});},[ep,z]);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.evaluate(async gs=>{auto=true;guide=true;const iv=setInterval(()=>{try{player.hp=maxHP();player.invincible=99;if(storyScene)advanceScene();else if(modal)closePanel(true);}catch(_){}},200);const t0=time,w0=Date.now();
  await new Promise(r=>{const g=()=>{if(time-t0>gs||Date.now()-w0>120000)return r();setTimeout(g,150);};g();});clearInterval(iv);},GS);
 rows.push(await p.evaluate(z=>{const c=window.__STORYWORLD_PHASE1__.controller.state.three.commands,L=window.__STORYWORLD_RENDER_LOD_R287__,use=new Map();for(const r of c.rows.values())if(r.image)use.set(r.image,(use.get(r.image)||0)+1);
  let orphan=0,orphanN=0;for(const [img,r] of c.textures){if(r.refs>(use.get(img)||0)&&!use.has(img)){orphanN++;orphan+=(img.naturalWidth||img.width||0)*(img.naturalHeight||img.height||0)*4;}}
  const s=L.inspect().stats;return{z,room:room.id,gl:window.__r1429.mb(),held:s.texHeld,heldMB:Number.isFinite(s.texHeldBytes)?Math.round(s.texHeldBytes/1048576):null,orphanN,orphanMB:Math.round(orphan/1048576),budgetMB:Math.round((L.config.texHoldBytes||0)/1048576),errors:s.errors};},z));
 console.log(JSON.stringify(rows.at(-1)));}
const B=rows[0].budgetMB;
ok('같은 지역(ep1b08) 안에서 구역만 바뀜',rows.every(r=>r.room==='ep1b08'));
ok('① R287 이 잡아 둔 용량이 예산 이하(모든 구역)',B>0&&rows.every(r=>r.heldMB!==null&&r.heldMB<=B),rows.map(r=>r.heldMB));
ok('② 쓰이지 않고 잡혀만 있는 텍스처 합 ≤ 예산(모든 구역)',B>0&&rows.every(r=>r.orphanMB<=B),rows.map(r=>r.orphanMB));
const half=Math.floor(rows.length/2),avg=a=>a.reduce((s,r)=>s+r.gl.mb,0)/a.length,early=avg(rows.slice(2,half)),late=avg(rows.slice(half));
ok('③ WebGL 텍스처 총량이 뒤 절반에서 앞 절반의 1.5배를 넘지 않음(계속 쌓이지 않음)',late<=early*1.5,{early:Math.round(early),late:Math.round(late),all:rows.map(r=>r.gl.mb)});
ok('④ 페이지 오류·R287 오류 0',errs.length===0&&rows.every(r=>r.errors===0),errs);
console.log(fail?`FAIL ${fail}`:'ALL PASS');await b.close();process.exit(fail?1:0);
