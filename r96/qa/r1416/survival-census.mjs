// R1416 무한생존 전수(헤드리스, 그래픽 검증 아님): 무대마다 몹을 영웅 옆으로 모아 1.6초(게임) 쫓게 둔 뒤 hitEnemy 로 죽이고,
//  살아 있을 때 새 2D 표(wants)·마지막 새 칸(R1377 lookOf)과 죽음 그리기(drawBurnDeath3)의 몸 그림을 적는다. 보고는 death-report.cjs 와 같은 형식.
//  실행: OUT=x.jsonl [FROM= TO=] SW_URL=… node r96/qa/r1416/survival-census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const OUT=process.env.OUT||'sv.jsonl',FROM=+process.env.FROM||0,TO=+process.env.TO||1e9,URL=process.env.SW_URL||'http://127.0.0.1:4412/m0/';
const b=await chromium.launch();let p,ctx;
const A=(f,a)=>p.evaluate(f,a);
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 p=await ctx.newPage();p.on('pageerror',e=>{p.__errs=(p.__errs||[]);p.__errs.push(String(e).slice(0,200));});
 await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
 await A(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});}
const waitGame=s=>A(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>9000)?r():setTimeout(f,40);f();}),s);
const calm=()=>A(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const b=document.getElementById('r600Pick0');if(b&&modal)b.click();}catch(_){}try{player.hp=maxHP();player.invincible=1e9;Z.qaCoreHp&&Z.qaCoreHp(1e9);}catch(_){}});
const hook=()=>A(()=>{window.__D={dead:{},err:null};const base=drawBurnDeath3;if(base.__r1416c)return;
 const w=function(fx,...a){const C=ctx&&ctx.commands,n0=C?C.length:0;try{return base.apply(this,[fx,...a]);}finally{try{const o=fx&&__D.dead[fx.sourceId];if(o&&C){
   for(let i=n0;i<C.length;i++){const q=C[i];if(!q||q.kind!=='image')continue;const s=String(q.sourcePath||q.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0];
    if(/^assets\/(vfx|r190|r411|r438|rc144|r1054|r777|r1059)\//.test(s))continue;o.src[s]=(o.src[s]||0)+1;}}}catch(err){__D.err=String(err);}}};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}w.__r462=true;w.__r1416c=true;drawBurnDeath3=w;
 /* 무한생존은 영웅·코어가 먼저 잡으므로, 실제로 죽는 순간(spawnBurnDeath3)에 몹 정보를 적는다 */
 const sp=spawnBurnDeath3;if(!sp.__r1416c){const ws=function(e,...a){try{if(e&&e.hp<=0&&!__D.dead[e.id]){let w=false;try{w=!!window.__STORYWORLD_MOB_DIR_ART_R1377__.wants({...e,hp:1});}catch(_){}
   let nl=null;try{nl=window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)||null;}catch(_){}
   __D.dead[e.id]={name:e.name,nid:e.nativeId,boss:!!e.boss,mid:!!e.midboss,wants:w,dist:+Math.hypot(e.x-player.x,e.y-player.y).toFixed(1),alive:nl?nl.path:null,src:{}};}}catch(err){__D.err=String(err);}return sp.apply(this,[e,...a]);};
  for(const k of Object.keys(sp))try{ws[k]=sp[k];}catch(_){}ws.__r1416c=true;spawnBurnDeath3=ws;}});
await boot();
const stages=await A(()=>window.__STORYWORLD_SURVIVAL_R600__.stageIds());console.error('stages',stages.length);
for(let i=FROM;i<Math.min(TO,stages.length);i++){const t0=Date.now();
 try{await A(async i=>{await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},i);await p.waitForFunction(()=>!loading,null,{timeout:150000});await calm();await hook();
  let seen=0;for(let k=0;k<10&&Date.now()-t0<240000;k++){await calm();
   const left=await A(()=>{const L=(room.enemies||[]).filter(e=>e.hp>0&&!e.__d1416);const B=L.slice(0,8);
    B.forEach((e,n)=>{e.__d1416=1;if(e.spawnState==='hidden')e.spawnState='active';const a=n/Math.max(1,B.length)*Math.PI*2;e.x=player.x+Math.cos(a)*1.6;e.y=player.y+Math.sin(a)*1.6;});return B.length;});
   if(!left){await waitGame(1.5);continue;}seen+=left;await waitGame(2.2);await calm();
   await A(()=>{for(const e of (room.enemies||[]))if(false&&e.__d1416===1&&e.hp>0){e.__d1416=2;let w=false;try{w=!!window.__STORYWORLD_MOB_DIR_ART_R1377__.wants(e);}catch(_){}
     let nl=null;try{nl=window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)||null;}catch(_){}
     __D.dead[e.id]={name:e.name,nid:e.nativeId,boss:!!e.boss,mid:!!e.midboss,wants:w,dist:+Math.hypot(e.x-player.x,e.y-player.y).toFixed(1),alive:nl?nl.path:null,src:{}};
     try{e.invulnerable=0;hitEnemy(e,(e.maxHp||e.hp||1)*50+1e5,{type:'test',r1416:1});}catch(err){__D.err=String(err);}if(e.hp>0){try{e.hp=0;spawnBurnDeath3(e);}catch(_){}}}});
   await waitGame(1.4);if(seen>=24)break;}
  const r=await A(()=>({room:room?.id,dead:__D.dead,err:__D.err}));
  fs.appendFileSync(OUT,JSON.stringify({mode:'SURVIVAL',stage:stages[i],id:r.room,...r,ms:Date.now()-t0,errs:(p.__errs||[]).splice(0)})+'\n');console.error(i,stages[i],r.room,Object.keys(r.dead).length,Date.now()-t0);
 }catch(e){console.error(i,'FAIL',String(e).slice(0,200));await boot().catch(x=>console.error('reboot fail',x));}
}
await b.close();
