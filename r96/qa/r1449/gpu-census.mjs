// R1449 모드별 GPU 자원 전수(헤드리스 소프트웨어 렌더링 — 실제 GPU·실기기 검증 아님. 만들기/지우기 호출을 세는 추정값이다).
//  MODE=story|samong|survival|tower, MOB3D=on|off(기본 off), SW_URL(기본 http://127.0.0.1:4410/m0/), GS(지점당 게임초, 기본 4), N(지점 수 제한),
//  ZONES=쉼표 목록(story), OUT=jsonl 파일, TOP=지점마다 큰 텍스처 출처를 몇 개 적을지(기본 0), VIEW=960x540.
//  줄마다 {mode,mob3d,at,room, gl:{ctx,tex,buf,rb,fbo,prog}, c2d, glMB,totalMB, three:{geo,tex,prog}, heapMB}
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const HERE=path.dirname(fileURLToPath(import.meta.url));
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',MODE=E.MODE||'story',MOB3D=E.MOB3D==='on',GS=+(E.GS||4),N=+(E.N||1e9),OUT=E.OUT||'',TOP=+(E.TOP||0);
const [VW,VH]=(E.VIEW||'960x540').split('x').map(Number);
const STORY=(E.ZONES||'hub,dist01,dist06,u201,kair03,kair09,ep1b04,murder03,last304,cult02,hub').split(',');
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:1});
await ctx.addInitScript({path:path.join(HERE,'gpu-track.js')});
await ctx.addInitScript(on=>{try{localStorage.setItem('storyworld.r1396.mob3d',on?'on':'off');}catch(_){}} ,MOB3D);
for(const [pat,file] of (E.SWAP||'').split(',').filter(Boolean).map(s=>s.split('='))){/* SWAP=이름.js=경로 → 그 오버레이를 다른 판으로 바꿔 끼움(수정 전후 비교) */
 await ctx.route('**/'+pat+'*',r=>r.fulfill({contentType:'text/javascript',body:file==='empty'?'/* empty */':fs.readFileSync(file,'utf8')}));}
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
const cdp=await ctx.newCDPSession(p);await cdp.send('HeapProfiler.enable');
const A=(f,a)=>p.evaluate(f,a);
const skip=()=>A(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
const gameWait=async s=>{const t0=await A(()=>time);await p.waitForFunction(([t0,s])=>time-t0>=s,[t0,s],{timeout:240000}).catch(()=>{});};
const rows=[];
const snap=async at=>{await cdp.send('HeapProfiler.collectGarbage');
 const r=await A(([at,TOP])=>{const s=window.__gpu1449.snap(TOP);let three=null;try{const i=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.info;three={geo:i.memory.geometries,tex:i.memory.textures,prog:i.programs?i.programs.length:0};}catch(_){}
  return {at,room:(typeof room==='object'&&room?room.id:''),...s,three,enemies:(typeof room==='object'&&room&&room.enemies?room.enemies.length:0)};},[at,TOP]);
 const m=await cdp.send('Performance.getMetrics').catch(()=>null);r.heapMB=m?Math.round((m.metrics.find(x=>x.name==='JSHeapUsedSize')?.value||0)/1048576):null;
 const row={mode:MODE,mob3d:MOB3D,...r};rows.push(row);if(OUT)fs.appendFileSync(OUT,JSON.stringify(row)+'\n');
 console.log(String(at).padEnd(28),'ctx',r.gl.ctx,'tex',String(r.gl.tex.n).padStart(4),String(r.gl.tex.mb).padStart(7)+'MB','buf',r.gl.buf.mb,'rb',r.gl.rb.mb,'fbo',r.gl.fbo,'prog',r.gl.prog,'| 2d',r.c2d.n,r.c2d.mb+'MB','| 합',r.totalMB+'MB','heap',r.heapMB);
 if(TOP&&r.bySrc&&E.TEXSRC)for(const o of r.bySrc.slice(0,TOP))console.log('    ',String(o.mb).padStart(7),'MB ×'+o.n,o.src);
 if(TOP&&r.c2d.byOwner)for(const o of r.c2d.byOwner.slice(0,TOP))console.log('   2d',String(o.mb).padStart(7),'MB ×'+o.n,o.src);
 return row;};
await cdp.send('Performance.enable').catch(()=>{});
await p.goto(URL,{timeout:240000});
if(MODE==='survival'){await p.locator('#campaignNew54').waitFor({timeout:240000});await snap('title');
 await A(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});
 const calm=()=>A(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const b=document.getElementById('r600Pick0');if(b&&modal)b.click();}catch(_){}try{player.hp=maxHP();player.invincible=1e9;Z.qaCoreHp&&Z.qaCoreHp(1e9);}catch(_){}});
 const ids=await A(()=>window.__STORYWORLD_SURVIVAL_R600__.stageIds());const step=Math.max(1,Math.floor(ids.length/Math.min(N,12)));
 for(let i=0;i<ids.length;i+=step){await A(async i=>{await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},i);await p.waitForFunction(()=>!loading,null,{timeout:150000});await calm();
  await A(()=>{try{window.__STORYWORLD_SURVIVAL_R600__.qaBossIn();}catch(_){}});
  for(let k=0;k<Math.ceil(GS/2);k++){await gameWait(2);await calm();}await snap('stage '+i+' '+ids[i]);}
}else{
 await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:60000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await A(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 const safe=()=>A(()=>{try{player.hp=maxHP();player.invincible=1e9;}catch(_){}});
 const go=async z=>{await A(z=>{if(room?.id!==z)enterRegion(z,null,{layer:'STORY',restore:true});},z);await p.waitForFunction(z=>!loading&&room?.id===z,z,{timeout:150000});await skip();await safe();};
 if(MODE==='story'){let i=0;for(const z of STORY.slice(0,N)){await go(z);await gameWait(GS);await skip();await snap((i++)+' '+z);}}
 if(MODE==='samong'){const key=E.EP||'S-04';const zs=(await A(k=>(__STORYWORLD_SAMONG_ZONES_R115__.chapters[k]||[]).map(z=>z.id),key)).slice(0,Math.min(N,8));const ep=await A(k=>__STORYWORLD_SAMONG_R103__.episodes.findIndex(e=>e.key===k),key);
  await go('hub');await gameWait(2);await snap('hub');
  for(const z of zs){await A(async([i,z])=>{await __STORYWORLD_SAMONG_R103__.go(i,null,{zone:z});},[ep,z]);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await safe();await gameWait(GS);await skip();await snap(key+' '+z);}}
 if(MODE==='tower'){await go('hub');await gameWait(2);await snap('hub');const T='__STORYWORLD_TOWER_R1431__';
  const okIn=await A(async k=>{try{return await window[k].enter({floor:1});}catch(e){return String(e);}},T);console.log('탑 입장',okIn);await p.waitForFunction(()=>!loading,null,{timeout:150000});
  const floors=Math.min(N,10);for(let f=1;f<=floors;f++){await safe();await gameWait(GS);await skip();await snap('tower '+JSON.stringify(await A(k=>{const s=window[k].state();return [s.floor,s.room];},T)));
   if(f<floors){await A(async k=>{try{for(const e of room.enemies||[])if(e.hp>0){e.invulnerable=0;e.hp=0;}await window[k].advance();}catch(_){}},T);await p.waitForFunction(()=>!loading,null,{timeout:150000}).catch(()=>{});await gameWait(1);}}
  await A(async k=>{try{await window[k].exit();}catch(_){}},T);await p.waitForFunction(()=>!loading,null,{timeout:150000}).catch(()=>{});await gameWait(3);await snap('탑 나온 뒤');}
}
const logErr=await A(()=>(window.__STORYWORLD_ERROR_LOG_R1288__?.list?.()||[]).map(e=>String(e.message||e).slice(0,160))).catch(()=>[]);
const peak=rows.reduce((a,r)=>r.totalMB>a.totalMB?r:a,rows[0]);
console.log('SUMMARY',JSON.stringify({mode:MODE,mob3d:MOB3D,view:VW+'x'+VH,points:rows.length,peak:{at:peak.at,glMB:peak.glMB,c2dMB:peak.c2d.mb,totalMB:peak.totalMB},last:{at:rows.at(-1).at,totalMB:rows.at(-1).totalMB},ctxMax:Math.max(...rows.map(r=>r.gl.ctx)),ctxMade:rows.at(-1).gl.made,lost:rows.at(-1).gl.lost,pageErrors:errs.length,logErrors:logErr.length}));
if(errs.length)console.log('pageErrors',errs.slice(0,3));if(logErr.length)console.log('logErrors',logErr.slice(0,3));
await b.close();
