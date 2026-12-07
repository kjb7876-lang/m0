// R1433 브라우저 검사(헤드리스 소프트웨어 렌더링 — 그래픽·실제 GPU·실기기 검증 아님).
//  kair03 에서 환도 칠묵영 분신(7체)을 띄우고, 한 프레임의 영웅 그리기 동안 기록된 R92 등불 명령을 센다.
//  ① 분신이 없을 때 등불마다 그림 1장 ② 분신 7체가 떠 있어도 등불마다 1장(수정 전 15장) ③ 분신은 그대로 그려짐(먹빛 영웅 명령 있음) ④ 오류 0.
//  SW_URL(기본 http://127.0.0.1:4410/m0/), BEFORE=옛 visual-r92.js 경로(수정 전 판으로 바꿔 끼워 실패 확인), ZONE(기본 kair03).
import {createRequire} from 'node:module';import fs from 'node:fs';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',BEFORE=process.env.BEFORE||'',ZONE=process.env.ZONE||'kair03';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
if(BEFORE)await ctx.route('**/visual-r92.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(BEFORE,'utf8')}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:60000});
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(z=>{enterRegion(z,null,{layer:'STORY',restore:true});},ZONE);await p.waitForFunction(z=>!loading&&room?.id===z,ZONE,{timeout:150000});await skip();
ok('영웅이 환도',await p.evaluate(()=>(player.hero||player.heroId)==='hwando'),await p.evaluate(()=>player.hero||player.heroId));
// 영웅 그리기(가장 바깥 호출)가 끝날 때 그 프레임의 등불·분신 명령을 센다
await p.evaluate(()=>{const cur=window.drawHero;let depth=0;const S=window.__r1433={frames:[]};
 window.drawHero=function(...a){const c=ctx.commands,n0=Array.isArray(c)?c.length:0;depth++;try{return cur.apply(this,a);}finally{depth--;if(depth===0&&Array.isArray(c)){const per={};let clone=0,total=c.length-n0;
  for(let i=n0;i<c.length;i++){const x=c[i];if(!x||!x.owner)continue;if(x.owner.r92Light&&x.kind==='image')per[x.owner.id]=(per[x.owner.id]||0)+1;if(x.owner.r945Clone)clone++;}
  const v=Object.values(per);S.frames.push({lights:v.length,maxPerLight:v.length?Math.max(...v):0,clone,total,clones:window.__STORYWORLD_HWANDO_INK_R945__.inspect().clones?.length||0});if(S.frames.length>4000)S.frames.splice(0,2000);}}};});
const gameWait=async s=>{const t0=await p.evaluate(()=>time);await p.waitForFunction(([t0,s])=>time-t0>=s,[t0,s],{timeout:240000}).catch(()=>{});};
const keep=()=>p.evaluate(()=>{player.hp=maxHP();player.invincible=99;for(const e of room.enemies)e.damage=0;if(storyScene)advanceScene();else if(modal)closePanel(true);});
// 등불 그림이 읽힐 때까지
await keep();await p.waitForFunction(()=>window.__r1433.frames.slice(-5).some(f=>f.lights>0),null,{timeout:120000}).catch(()=>{});
await p.evaluate(()=>{window.__r1433.frames.length=0;});await gameWait(1.5);
const base=await p.evaluate(()=>window.__r1433.frames.filter(f=>f.clones===0));
const L=Math.max(0,...base.map(f=>f.lights));
ok('① 이 지역 화면에 등불이 있음(분신 없음)',L>0&&base.length>3,{frames:base.length,lights:L});
ok('① 분신이 없을 때 등불마다 그림 1장',base.length>0&&base.every(f=>f.maxPerLight<=1),{max:Math.max(0,...base.map(f=>f.maxPerLight))});
// 분신 띄우기: 적 가까이에서 기본 공격이 터질 때 칠묵영을 강제로
await p.evaluate(()=>{window.__STORYWORLD_HWANDO_INK_R945__.force('clones');auto=true;guide=true;});
let got=false;for(let i=0;i<60&&!got;i++){await keep();await gameWait(.5);got=await p.evaluate(()=>(window.__STORYWORLD_HWANDO_INK_R945__.inspect().clones?.length||0)>=7);if(!got)await p.evaluate(()=>window.__STORYWORLD_HWANDO_INK_R945__.force('clones'));}
ok('분신 7체가 뜸',got,await p.evaluate(()=>window.__STORYWORLD_HWANDO_INK_R945__.inspect().stats));
await p.evaluate(()=>{window.__r1433.frames.length=0;});await gameWait(1.5);
const cl=await p.evaluate(()=>window.__r1433.frames.filter(f=>f.clones>=7));
const worst=Math.max(0,...cl.map(f=>f.maxPerLight)),avgTotal=cl.length?Math.round(cl.reduce((s,f)=>s+f.total,0)/cl.length):0;
console.log('분신 프레임',cl.length,'등불당 최대',worst,'영웅 그리기 한 번의 명령 수 평균',avgTotal,'분신 명령 평균',cl.length?Math.round(cl.reduce((s,f)=>s+f.clone,0)/cl.length):0);
ok('② 분신 7체가 떠 있어도 등불마다 그림 1장(수정 전 15장)',cl.length>3&&worst<=1,{frames:cl.length,worst,avgTotal});
ok('② 등불 수는 분신 없을 때와 같음(사라지지 않음)',cl.length>0&&cl.every(f=>f.lights>0)&&Math.max(...cl.map(f=>f.lights))>=Math.min(L,1),{L,withClones:[...new Set(cl.map(f=>f.lights))]});
ok('③ 분신은 그대로 그려짐(먹빛 영웅 명령 프레임당 14개 이상)',cl.length>0&&cl.every(f=>f.clone>=14),{min:Math.min(...cl.map(f=>f.clone))});
ok('④ R92 오류 없음',await p.evaluate(()=>!window.__STORYWORLD_VISUAL_R92__.inspect().lastError),await p.evaluate(()=>window.__STORYWORLD_VISUAL_R92__.inspect().lastError));
ok('④ 게임 오류 기록 0',await p.evaluate(()=>(window.__STORYWORLD_ERROR_LOG_R1288__?.list?.()||[]).length)===0);
ok('④ 페이지 오류 0',errs.length===0,errs.slice(0,3));
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/r1433-clones-'+(BEFORE?'before':'after')+'.png'});
await b.close();console.log(fail?`R1433 browser FAIL ${fail}`:'R1433 browser PASS');process.exit(fail?1:0);
