// R1416 죽음 전수(헤드리스, 그래픽 검증 아님): 지역마다 몹을 영웅 둘레로 모아 1.5초(게임 시간) 자연스럽게 쫓고 때리게 둔 뒤 hitEnemy 로 죽이고,
//  죽음 그리기(drawBurnDeath3 — R462 재 소멸·엔진 보스 쓰러짐)가 이번에 그린 그림 경로를 몹마다 적는다. 새 2D 표(wants) 몹이 옛 그림으로 죽는지 본다.
//  실행: OUT=x.jsonl MODE=STORY|SAMONG [FROM= TO= ZONES=a,b] SW_URL=http://127.0.0.1:4411/m0/ node r96/qa/r1416/death-census.mjs → node r96/qa/r1416/death-report.cjs x.jsonl
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const OUT=process.env.OUT||'death.jsonl',FROM=+process.env.FROM||0,TO=+process.env.TO||1e9,MODE=process.env.MODE||'STORY',URL=process.env.SW_URL||'http://127.0.0.1:4411/m0/';
const b=await chromium.launch();let p,ctx;
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 p=await ctx.newPage();p.on('pageerror',e=>{p.__errs=(p.__errs||[]);p.__errs.push(String(e).slice(0,200));});
 await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();}
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>9000)?r():setTimeout(f,40);f();}),s);
// 죽음 그리기 맨 바깥 감싸기(다른 감싸기가 다 붙은 뒤). R462 가 다시 감싸지 않게 표시를 이어받는다.
const hook=()=>p.evaluate(()=>{window.__D={dead:{},err:null};const base=drawBurnDeath3;if(base.__r1416c)return;
 const w=function(fx,...a){const C=ctx&&ctx.commands,n0=C?C.length:0;try{return base.apply(this,[fx,...a]);}finally{try{const o=fx&&__D.dead[fx.sourceId];if(o&&C){
   for(let i=n0;i<C.length;i++){const q=C[i];if(!q||q.kind!=='image')continue;const s=String(q.sourcePath||q.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0];
    if(/^assets\/(vfx|r190|r411|r438|rc144|r1054|r777|r1059)\//.test(s))continue;o.src[s]=(o.src[s]||0)+1;}}}catch(err){__D.err=String(err);}}};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}w.__r462=true;w.__r1416c=true;drawBurnDeath3=w;});
await boot();
const jobs=await p.evaluate(M=>{const J=[];if(M==='SAMONG'){const CH=window.__STORYWORLD_SAMONG_ZONES_R115__.chapters;for(const [k,l] of Object.entries(CH))for(const z of l)J.push({mode:'SAMONG',ep:k,id:z.id});}else for(const id of Object.keys(regionById))if(id!=='hub')J.push({mode:M,id});return J;},MODE);
if(process.env.ZONES){const Zs=process.env.ZONES.split(',');jobs.splice(0,jobs.length,...jobs.filter(j=>Zs.includes(j.id)));}
console.error('jobs',jobs.length);
for(let i=FROM;i<Math.min(TO,jobs.length);i++){const j=jobs[i];const t0=Date.now();
 try{
 if(j.mode==='SAMONG')await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},j.id);
 else await p.evaluate(async([id,l])=>{await enterRegion(id,null,{layer:l,restore:true});},[j.id,j.mode]);
 await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await waitGame(.3);await skip();await hook();
 await p.evaluate(()=>{player.invincible=1e9;});
 for(let k=0;k<10;k++){
  const left=await p.evaluate(()=>{player.invincible=1e9;const L=(room.enemies||[]).filter(e=>e.hp>0&&!e.__d1416);const B=L.slice(0,8);
   B.forEach((e,n)=>{e.__d1416=1;if(e.spawnState==='hidden')e.spawnState='active';const a=n/Math.max(1,B.length)*Math.PI*2;e.x=player.x+Math.cos(a)*1.6;e.y=player.y+Math.sin(a)*1.6;});return B.length;});
  if(!left)break;await waitGame(+(process.env.WARM||1.6));await skip();
  await p.evaluate(()=>{for(const e of (room.enemies||[]))if(e.__d1416===1&&e.hp>0){e.__d1416=2;let w=false;try{w=!!window.__STORYWORLD_MOB_DIR_ART_R1377__.wants(e);}catch(_){}
    let lk=null;try{lk=window.__STORYWORLD_MOB_DEATH_R462__.lookOf(e.id);}catch(_){}let nl=null;try{nl=window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)||null;}catch(_){}
    __D.dead[e.id]={name:e.name,nid:e.nativeId,boss:!!e.boss,mid:!!e.midboss,wants:w,dist:+Math.hypot(e.x-player.x,e.y-player.y).toFixed(1),alive:nl?nl.path:null,look:lk?String(lk.path||'').replace(/^https?:\/\/[^/]+\/(m0\/)?/,''):null,src:{}};
    try{e.invulnerable=0;e.r1358Floor=0;hitEnemy(e,(e.maxHp||e.hp||1)*50+1e5,{type:'test',r1416:1});}catch(err){__D.err=String(err);}
    if(e.hp>0){try{e.hp=0;spawnBurnDeath3(e);}catch(_){}}}});
  await waitGame(1.4);await skip();}
 const r=await p.evaluate(()=>({room:room?.id,dead:__D.dead,err:__D.err}));
 fs.appendFileSync(OUT,JSON.stringify({...j,...r,ms:Date.now()-t0,errs:(p.__errs||[]).splice(0)})+'\n');console.error(i,j.id,Object.keys(r.dead).length,Date.now()-t0);
 }catch(e){console.error(i,j.id,'FAIL',String(e).slice(0,200));await boot().catch(x=>console.error('reboot fail',x));}
}
await b.close();
