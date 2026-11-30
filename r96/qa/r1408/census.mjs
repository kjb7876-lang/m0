// R1408 전수(헤드리스, 그래픽 검증 아님): 지역마다 몹을 영웅 둘레로 모아 자연스럽게 쫓고 때리게 두고, 새 2D 표(R1377 data+R1390·R1392·R1394·R1395) 해당 여부(wants)와 실제 그린 몸 그림을 적는다.
//  실행: OUT=x.jsonl MODE=STORY|SAMONG [FROM= TO=] SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1408/census.mjs → 분석 node r96/qa/r1408/census-report.cjs x.jsonl
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const OUT=process.env.OUT||'census.jsonl',FROM=+process.env.FROM||0,TO=+process.env.TO||1e9,MODE=process.env.MODE||'STORY',URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
const b=await chromium.launch();let p,ctx;
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 p=await ctx.newPage();p.on('pageerror',e=>{p.__errs=(p.__errs||[]);p.__errs.push(String(e).slice(0,200));});
 await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(()=>{window.__C={seen:{}};const NEW=/assets\/r(1377|1390|1391|1392|1394|1395)\//;
  /* R974 가 바깥을 다시 감싸 R1377 post 가 이 감싸기 뒤에 돈다 → 이번 명령 객체를 잡아 두고(post 가 그 객체를 바꿈) 다음 그리기 때 읽는다 */
  const PEND=new WeakMap();const bd=drawEnemy;drawEnemy=function(e,...a){const C=ctx&&ctx.commands,n0=C?C.length:0;const prev=e&&PEND.get(e);const r=bd.call(this,e,...a);try{if(C&&e)PEND.set(e,C.slice(n0));if(prev&&e&&e.hp>0){let best=null,ba=0;
   for(const q of prev)if(q&&q.kind==='image'&&q.points&&q.owner?.kind==='enemy'){const P=q.points;const ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1])-(P[1][1]-P[0][1])*(P[3][0]-P[0][0]));if(ar>ba){ba=ar;best=q;}}
   const k=e.name+'|'+e.nativeId;const o=__C.seen[k]||(__C.seen[k]={name:e.name,nid:e.nativeId,id:e.id,boss:!!e.boss,mid:!!e.midboss,wants:false,n:0,newN:0,src:{}});
   o.n++;try{o.wants=o.wants||!!window.__STORYWORLD_MOB_DIR_ART_R1377__.wants(e);}catch(_){}
   if(best){const s=String(best.sourcePath||best.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'');if(NEW.test(s))o.newN++;o.src[s]=(o.src[s]||0)+1;}}}catch(err){__C.err=String(err);}return r;};});}
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>8000)?r():setTimeout(f,40);f();}),s);
await boot();
const jobs=await p.evaluate(M=>{const J=[];if(M==='SAMONG'){const CH=window.__STORYWORLD_SAMONG_ZONES_R115__.chapters;for(const [k,l] of Object.entries(CH))for(const z of l)J.push({mode:'SAMONG',ep:k,id:z.id});}else for(const id of Object.keys(regionById))if(id!=='hub')J.push({mode:M,id});return J;},MODE);
if(process.env.ZONES){const Zs=process.env.ZONES.split(',');jobs.splice(0,jobs.length,...jobs.filter(j=>Zs.includes(j.id)));}
console.error('jobs',jobs.length);
for(let i=FROM;i<Math.min(TO,jobs.length);i++){const j=jobs[i];const t0=Date.now();
 try{
 if(j.mode==='SAMONG')await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},j.id);
 else await p.evaluate(async([id,l])=>{await enterRegion(id,null,{layer:l,restore:true});},[j.id,j.mode]);
 await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await waitGame(.3);await skip();
 await p.evaluate(()=>{__C.seen={};player.invincible=1e9;});
 for(let k=0;k<8;k++){const left=await p.evaluate(()=>{player.invincible=1e9;const L=(room.enemies||[]).filter(e=>e.hp>0&&!e.__c1408);(room.enemies||[]).forEach(e=>{if(e.__c1408&&!e.__done){e.__done=1;e.hp=0;}});const B=L.slice(0,9);B.forEach((e,n)=>{e.__c1408=true;if(e.spawnState==='hidden')e.spawnState='active';const a=n/9*6.283;e.x=player.x+Math.cos(a)*3;e.y=player.y+Math.sin(a)*2;});return L.length-B.length;});
  await waitGame(1.5);await skip();if(left<=0)break;}
 const r=await p.evaluate(()=>({room:room?.id,seen:__C.seen,err:__C.err||null}));
 fs.appendFileSync(OUT,JSON.stringify({...j,...r,ms:Date.now()-t0,errs:(p.__errs||[]).splice(0)})+'\n');console.error(i,j.id,Object.keys(r.seen).length,Date.now()-t0);
 }catch(e){console.error(i,j.id,'FAIL',String(e).slice(0,200));await boot().catch(x=>console.error('reboot fail',x));}
}
await b.close();
