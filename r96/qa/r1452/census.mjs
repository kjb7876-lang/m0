// R1452 전수(헤드리스, 그래픽 검증 아님): R1408 census 바탕. 지역마다 몹을 영웅 둘레로 모아 자연스럽게 쫓고 때리게 두고,
//  몹마다 상태(idle·move·atk·hit)별로 실제 그린 몸 그림(경로+원본 칸)을 적는다 → 이름 다른 그림·상태별 정지(모션 없음) 판정.
//  실행: OUT=x.jsonl MODE=STORY|DREAM|SAMONG [FROM= TO= ZONES=a,b] SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1452/census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const OUT=process.env.OUT||'census.jsonl',FROM=+process.env.FROM||0,TO=+process.env.TO||1e9,MODE=process.env.MODE||'STORY',URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
const b=await chromium.launch();let p,ctx;
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 p=await ctx.newPage();p.on('pageerror',e=>{p.__errs=(p.__errs||[]);p.__errs.push(String(e).slice(0,200));});
 await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(()=>{window.__C={seen:{}};
  const PEND=new WeakMap();const LAST=new WeakMap();const bd=drawEnemy;drawEnemy=function(e,...a){const C=ctx&&ctx.commands,n0=C?C.length:0;const prev=e&&PEND.get(e);
   /* 상태는 그리기 전에 잰다(R1377 attackOf 와 같은 조건) */
   let st='idle';try{const L=LAST.get(e),t=time;const mv=L&&t>L.t?Math.hypot(e.x-L.x,e.y-L.y)/(t-L.t):0;LAST.set(e,{x:e.x,y:e.y,t});
    const atk=(e.attack&&typeof e.attack==='object')||(e.storyAttackState5&&t<e.storyAttackUntil5)||e.rangedWindup>0;
    st=atk?'atk':e.hitTimer>0?'hit':mv>.18?'move':'idle';}catch(_){}
   const r=bd.call(this,e,...a);try{if(C&&e)PEND.set(e,{cmds:C.slice(n0),arr:C,st:e.__st1452});e.__st1452=st;
   if(prev&&e&&e.hp>0){let best=null,ba=0;
   for(const q of prev.cmds)if(q&&q.kind==='image'&&q.points&&q.owner?.kind==='enemy'&&prev.arr.includes(q)){const P=q.points;const ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1])-(P[1][1]-P[0][1])*(P[3][0]-P[0][0]));if(ar>ba){ba=ar;best=q;}}
   const k=e.name+'|'+e.nativeId;const o=__C.seen[k]||(__C.seen[k]={name:e.name,nid:e.nativeId,id:e.id,boss:!!e.boss,mid:!!e.midboss,wants:false,n:0,st:{}});
   o.n++;try{o.wants=o.wants||!!window.__STORYWORLD_MOB_DIR_ART_R1377__.wants(e);}catch(_){}
   if(best){const s=String(best.sourcePath||best.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0];const R=best.sourceRect;const fk=s+'#'+(Array.isArray(R)?R.map(v=>Math.round(v)).join(','):'');
    const S=o.st[prev.st||'idle']||(o.st[prev.st||'idle']={n:0,src:{},fr:{}});S.n++;S.src[s]=(S.src[s]||0)+1;S.fr[fk]=1;}}}catch(err){__C.err=String(err);}return r;};});}
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>9000)?r():setTimeout(f,40);f();}),s);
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
 for(let k=0;k<8;k++){const left=await p.evaluate(()=>{player.invincible=1e9;const L=(room.enemies||[]).filter(e=>e.hp>0&&!e.__c1452);(room.enemies||[]).forEach(e=>{if(e.__c1452&&!e.__done){e.__done=1;e.hp=0;}});const B=L.slice(0,9);B.forEach((e,n)=>{e.__c1452=true;if(e.spawnState==='hidden')e.spawnState='active';const a=n/9*6.283;e.x=player.x+Math.cos(a)*4.5;e.y=player.y+Math.sin(a)*3;});return L.length-B.length;});
  /* 다가오는 걸음(move) → 때림(atk) → 영웅이 쳐서 맞음(hit) */
  await waitGame(2.0);await p.evaluate(()=>{for(const e of room.enemies||[])if(e.__c1452&&!e.__done&&e.hp>0){e.hitTimer=.15;}});await waitGame(1.4);await skip();if(left<=0)break;}
 const r=await p.evaluate(()=>({room:room?.id,seen:__C.seen,err:__C.err||null}));
 fs.appendFileSync(OUT,JSON.stringify({...j,...r,ms:Date.now()-t0,errs:(p.__errs||[]).splice(0)})+'\n');console.error(i,j.id,Object.keys(r.seen).length,Date.now()-t0);
 }catch(e){console.error(i,j.id,'FAIL',String(e).slice(0,200));await boot().catch(x=>console.error('reboot fail',x));}
}
await b.close();
