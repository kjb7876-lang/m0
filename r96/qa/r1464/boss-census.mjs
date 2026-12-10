// R1464 사몽(에피소드·역행·미카엘라) 장/구역 보스 2D 그림 전수(헤드리스, 그래픽 검증 아님).
// 실행: OUT=b.jsonl SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1464/boss-census.mjs
// 장마다 첫 구역 + 대면(confront) 구역에 들어가 그 자리 보스(z.boss||ep.boss)를 spawnMob 으로 세우고, 실제로 그린 가장 큰 몸 그림 경로를 센다.
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const OUT=process.env.OUT||'b.jsonl',URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:640,height:360}});
await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>15000)?r():setTimeout(f,40);f();}),s);
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(()=>{window.__B={seen:{}};const PEND=new WeakMap();const bd=drawEnemy;drawEnemy=function(e,...a){const C=ctx&&ctx.commands,n0=C?C.length:0;const prev=e&&PEND.get(e);const r=bd.call(this,e,...a);
 try{if(C&&e)PEND.set(e,{a:C,l:C.slice(n0)});if(prev&&e&&e.hp>0&&e.__b1464){let best=null,ba=0;for(const q of prev.l)if(q&&prev.a.includes(q)&&q.kind==='image'&&q.points&&q.owner?.kind==='enemy'){const P=q.points;const ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1])-(P[1][1]-P[0][1])*(P[3][0]-P[0][0]));if(ar>ba){ba=ar;best=q;}}
  const o=__B.seen[e.__b1464]||(__B.seen[e.__b1464]={name:e.name,nid:e.nativeId,n:0,none:0,src:{}});o.n++;
  if(best){const s=String(best.sourcePath||best.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').replace(/^r409:outline:enemy:u:https?:\/\/[^/]+\/(m0\/)?/,'').replace(/:\d+,\d+,\d+,\d+.*$/,'');o.src[s]=(o.src[s]||0)+1;}else o.none++;}}catch(err){__B.err=String(err);}return r;};});
const jobs=await p.evaluate(()=>{const A=window.__STORYWORLD_SAMONG_R103__,CH=window.__STORYWORLD_SAMONG_ZONES_R115__.chapters,J=[];
 A.episodes.forEach((ep,i)=>{const L=CH[ep.key]||[];if(L[0])J.push({ep:ep.key,zone:L[0].id,kind:'ep',boss:ep.boss});for(const z of L)if(z.kind==='confront')J.push({ep:ep.key,zone:z.id,kind:'confront',boss:z.boss||ep.boss});});return J;});
console.error('jobs',jobs.length);
for(const j of jobs){const t0=Date.now();try{
 await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},j.zone);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await waitGame(.3);await skip();
 const ok=await p.evaluate(j=>{__B.seen={};player.invincible=1e9;(room.enemies||[]).forEach(e=>{if(!e.boss)e.hp=0;});const A=window.__STORYWORLD_SAMONG_R103__;
  const at={x:player.x+2.2,y:player.y};const e=A.spawnMob(j.boss.donor,at,{boss:true,name:j.boss.name,tag:'b1464'});if(!e)return false;e.__b1464=j.zone+'|'+j.boss.name;e.samongBoss=true;e.spawnState='active';e.hp=e.maxHp=1e9;return true;},j);
 for(let k=0;k<4;k++){await waitGame(1);await skip();await p.evaluate(()=>{player.invincible=1e9;});}
 const r=await p.evaluate(()=>({room:room?.id,seen:__B.seen,err:__B.err||null}));
 fs.appendFileSync(OUT,JSON.stringify({...j,ok,...r,ms:Date.now()-t0,errs:errs.splice(0)})+'\n');console.error(j.zone,j.boss.name,ok,JSON.stringify(Object.values(r.seen).map(o=>o.src)),Date.now()-t0);
}catch(e){console.error(j.zone,'FAIL',String(e).slice(0,200));fs.appendFileSync(OUT,JSON.stringify({...j,fail:String(e).slice(0,200)})+'\n');}}
await b.close();
