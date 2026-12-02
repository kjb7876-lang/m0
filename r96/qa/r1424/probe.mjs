// R1424 한 지역 실제 엔진 진단(헤드리스): 끼임 풀기 통계(hops/noPath/far/blocked)와 끼인 몹의 다음 길 칸 정보.
//  SW_URL=... ZONE=dist04 node r96/qa/r1424/probe.mjs
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);let chromium;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright','/opt/node-tools/node_modules/playwright']){try{({chromium}=req(p));break;}catch(_){}}
const URL=process.env.SW_URL||'http://127.0.0.1:4397/m0/',Z=process.env.ZONE||'dist04';
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:640,height:360}});
await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
const p=await ctx.newPage();const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>90000)?r():setTimeout(f,40);f();}),s);
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(async id=>{await enterRegion(id,null,{layer:'STORY',restore:true});},Z);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
await p.evaluate(()=>{guide=false;auto=false;player.invincible=1e9;for(const e of room.enemies||[])if(e.hp>0){e.hp=1e7;e.maxHp=1e7;if(e.spawnState==='hidden')e.spawnState='active';try{hitEnemy(e,1);}catch(_){}}
 window.__P=[];window.__Piv=setInterval(()=>{if(loading||modal)return;for(const e of room.enemies||[]){if(!(e.hp>0)||!(e.stuck>=1.5))continue;const r=+(e.combatProfile?.bodyBlock?.r)||.28;let path=[];try{path=findPath(e,{x:player.x,y:player.y},room,r)||[];}catch(_){}
  const n=path.find(q=>Math.hypot(q.x-e.x,q.y-e.y)>.35);window.__P.push({name:e.name,st:+e.stuck.toFixed(2),boss:!!e.boss,att:!!e.attack,wind:e.rangedWindup,rest:e.rest,ss:e.spawnState,eng:!!window.__STORYWORLD_AGGRO_CHASE_R390__?.engaged?.(e),at:[+e.x.toFixed(2),+e.y.toFixed(2)],len:path.length,n:n&&[+n.x.toFixed(2),+n.y.toFixed(2)],d:n&&+Math.hypot(n.x-e.x,n.y-e.y).toFixed(2),blk:n?blocked(n.x,n.y,r,room):null,ai:e.ai});}},500);});
await waitGame(+process.env.SEC||12);
const o=await p.evaluate(()=>{clearInterval(window.__Piv);return {u:window.__STORYWORLD_MOB_UNSTICK_R1424__?.inspect(),samples:window.__P.slice(-25)};});
console.log(JSON.stringify(o,null,0));await b.close();
