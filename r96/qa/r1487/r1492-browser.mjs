// R1492 탑 보스 완전 3D 묶음 검사(사용자 12-17 14:37Z "무한의탑 모든보스 쿼터뷰&완3D로 차근차근") — 헤드리스 소프트웨어 렌더링(실기기 GPU·자연 플레이 아님).
//  묶음 안 층마다: 완전 3D 들어감 · 보스 GLB·동작(대기·공격·죽음) · HUD 이름 = 탑 명단 이름 · 보스가 몇 초 싸움(패턴) · 처치 → 쿼터뷰 층 클리어 · 오류 0. 묶음 밖 층은 꺼짐.
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/mnt/project-files/r1492/';const ONLY=(process.env.FLOORS||'').split(',').filter(Boolean).map(Number);
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
try{fs.mkdirSync(OUT,{recursive:true});}catch(_){}
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active&&!document.getElementById('r1487Card'))closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(()=>{localStorage.setItem('storyworld.r1487.towerView','full3d');player.hero='hwando';});
const st=()=>p.evaluate(A+'.state()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
const waitT=async(sec,wall=120000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(150);}return st();};
const roster=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.roster().map(x=>({key:x.key,name:x.name,mid:!!x.mid})));
const batch=await p.evaluate(A+'.pure.BATCHES.flat()');
const floors=roster.map((x,i)=>({...x,f:i+1})).filter(x=>batch.includes(x.key)&&(!ONLY.length||ONLY.includes(x.f)));
ok('묶음 층 찾음',ONLY.length?floors.length===ONLY.length:floors.length>=10,floors.map(x=>x.f));
for(const x of floors){
 await p.evaluate(f=>window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),x.f);
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000}).catch(()=>{});
 await qa('freezeBoss',false);let s=await st();ok(x.f+'층 '+x.name+' → 완전 3D',s.active&&s.phase==='fight',{a:s.active,ph:s.phase});if(!s.active){await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForTimeout(3000);await skip();continue;}
 const ins=await p.evaluate(A+'.inspect()');const cl=ins.clips.boss;ok(x.f+'층 보스 동작 대기·공격·죽음',['idle','attack','death'].every(k=>cl.includes(k)),cl);
 const nm=await p.evaluate(()=>document.querySelector('#r1487Hud .r87-boss .nm').textContent);ok(x.f+'층 HUD 이름 = 탑 명단 이름',nm===x.name,nm);
 {await waitT(1.2);const cv=await qa('cover');ok(x.f+'층 첫 화면 보스가 영웅에 덜 가림(가림 ≤35%)·테두리광 켜짐',cv&&cv.cover<=.35&&cv.rim>0,cv&&{cover:cv.cover,area:cv.bossArea,rim:cv.rim});
  try{await p.screenshot({path:OUT+'s'+String(x.f).padStart(2,'0')+'-'+x.key.split(':')[1]+'.png'});}catch(_){}}
 await qa('heroInvuln',true);await qa('heroAt',0,5);await qa('look',0,-.28);await waitT(5);
 try{await p.screenshot({path:OUT+'f'+String(x.f).padStart(2,'0')+'-'+x.key.split(':')[1]+'.png'});}catch(_){}
 s=await st();ok(x.f+'층 보스가 움직이거나 패턴을 씀',s.boss.st!=='intro',{st:s.boss.st,pat:s.boss.pat});
 await qa('freezeBoss',true);await qa('bossHp',.004);await waitT(1.1);await qa('hurtBoss',.05);await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:150000}).catch(()=>{});await p.waitForTimeout(2500);await p.waitForFunction(()=>room.enemies.filter(e=>/^r1431:[^:]+:\d+$/.test(String(e.id||''))&&e.hp>0).length===0,null,{timeout:15000}).catch(()=>{});
 const t=await p.evaluate(()=>({ph:window.__STORYWORLD_TOWER_R1431__.state().phase,a:window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,bh:window.__STORYWORLD_TOWER_FULL3D_R1487__.state().boss,eb:room.enemies.filter(e=>/^r1431:[^:]+:\d+$/.test(String(e.id||''))&&e.hp>0).length,left:room.enemies.filter(e=>/^r1431:[^:]+:\d+$/.test(String(e.id||''))&&e.hp>0).map(e=>e.id+' '+e.name+' '+e.hp+(e.boss?' B':'')+(e.midboss?' M':''))}));ok(x.f+'층 처치 → 쿼터뷰 층 클리어',t.ph==='cleared'&&!t.a&&t.eb===0,t);
 await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_R1431__.state().active&&!loading,null,{timeout:120000}).catch(()=>{});await skip();
}
ok('오버레이 오류 0·페이지 오류 0',(await p.evaluate(A+'.inspect().stats.errors'))===0&&errs.length===0,{e:await p.evaluate(A+'.inspect().lastError'),errs:errs.slice(0,3)});
await b.close();console.log(fail?'R1492 브라우저 검사 실패 '+fail:'R1492 브라우저 검사 통과');process.exit(fail?1:0);
