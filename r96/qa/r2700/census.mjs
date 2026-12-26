// R2700 전수(헤드리스 계산, 그래픽 검증 아님): 지역마다 일반 몹을 영웅에게서 5칸 떨어뜨려 두고 8초(게임 시간) 동안 무엇을 쏘는지 적는다.
//  OUT=x.jsonl MODE=STORY|SAMONG [SW_URL=http://127.0.0.1:4410/m0/] node census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const OUT=process.env.OUT||'census.jsonl',MODE=process.env.MODE||'STORY',URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',SEC=+(process.env.SEC||8);
const b=await chromium.launch();let p,ctx;const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 p=await ctx.newPage();await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(()=>{const ms=makeShot;window.__S={};makeShot=function(...a){const s=ms.apply(this,a);if(s&&!s.friendly){const e=room.enemies.find(x=>x.id===s.owner);if(e){const k=__key(e),r=__S[k]??=__row(e);const q=String(s.asset||'').split('/').slice(-2).join('/');r.shots[q]=(r.shots[q]||0)+1;}}return s;};
  window.__norm=n=>{n=String(n);for(let i=0;i<4;i++)n=n.replace(/\s+(?:\d+|우두머리|증원|추격대|후속 증원)$/,'');return n;};window.__key=e=>(/^시간수문장/.test(e.name)?e.name:__norm(e.name))+(e.boss||e.midboss?'|b':'');window.__row=e=>({name:e.name,nid:e.nativeId||'',ai:e.ai,wp:e.weapon||e.combatProfile?.weapon||'',boss:!!e.boss,mid:!!e.midboss,from:e.r2291?.from||'',label:(()=>{try{return window.__STORYWORLD_MOB_ROSTER_R2291__.label(e);}catch(_){return '';}})(),kind:R().kindFor(CN(e)),role:R().roleFor(CN(e)),shots:{},r1210:{},melee:0,body:''});
  window.R=()=>window.__STORYWORLD_DYS_RANGED_R1210__;window.CN=e=>{try{return window.__STORYWORLD_MOB_ROSTER_R2291__.combatName(e)||e.name;}catch(_){return e.name;}};
  const bd=drawEnemy;drawEnemy=function(e,...a){const C=window.ctx?.commands||(typeof ctx!=='undefined'&&ctx.commands),n0=C?C.length:0,r=bd.call(this,e,...a);try{const row=__S[__key(e)];if(row&&!row.body&&C){let best='',ba=0;for(const q of C.slice(n0))if(q?.kind==='image'&&q.points){const P=q.points,ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1])-(P[1][1]-P[0][1])*(P[3][0]-P[0][0]));if(ar>ba){ba=ar;best=q.sourcePath||q.image?.src||'';}}row.body=String(best).replace(/^https?:\/\/[^/]+\/(m0\/)?/,'');}}catch(_){}return r;};});}
await boot();
const jobs=await p.evaluate(M=>{const J=[];if(M==='SAMONG'){for(const [k,l] of Object.entries(window.__STORYWORLD_SAMONG_ZONES_R115__.chapters))for(const z of l)J.push({mode:M,ep:k,id:z.id});}else for(const id of Object.keys(regionById))if(id!=='hub')J.push({mode:M,id});return J;},MODE);
const Z=process.env.ZONES?.split(','),P=+(process.env.PART||0),N=+(process.env.PARTS||1);const todo=jobs.filter((j,i)=>(!Z||Z.includes(j.id))&&i%N===P);console.error('jobs',todo.length);
for(const j of todo){const t0=Date.now();try{
 if(j.mode==='SAMONG')await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},j.id);else await p.evaluate(async([id,l])=>{room.engaged=false;await enterRegion(id,null,{layer:l,restore:true});},[j.id,j.mode]);
 await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await p.waitForTimeout(500);await skip();
 const r=await p.evaluate(async S=>{__S={};const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;let clk=performance.now();const pn=performance.now;performance.now=()=>clk;
  try{for(let k=0;k<20;k++){clk+=16.7;tick(1/60);}const seen=new Set();const L=()=>room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss);const pick=[];for(const e of L())if(!seen.has(__key(e))&&pick.length<10){seen.add(__key(e));pick.push(e);}
   for(const e of room.enemies)if(!pick.includes(e)){e.x+=9999;e.spawnState='hidden';}
   const home=[player.x,player.y];pick.forEach((e,i)=>{__S[__key(e)]??=__row(e);e.spawnState='active';e.visible=true;});let spots=[];for(let R0=5;R0>2.5&&spots.length<pick.length;R0-=.7)for(let a=0;a<24;a++){const x=home[0]+Math.cos(a/24*6.283)*R0,y=home[1]+Math.sin(a/24*6.283)*R0;if(typeof explorationBlocked==='function'?!explorationBlocked(x,y,.4):true)spots.push([x,y]);}
   for(let t=0;t<S*60;t++){clk+=16.7;player.hp=player.maxHp=777;player.invincible=1e9;player.x=home[0];player.y=home[1];auto=false;if(modal)closePanel(true);if(storyScene)advanceScene();
    pick.forEach((e,i)=>{e.hp=e.maxHp;if(t%90===0&&spots.length){const s=spots[(i*7+Math.floor(t/90)*0)%spots.length];e.x=s[0];e.y=s[1];}const row=__S[__key(e)]??=__row(e);row.ai=e.ai;row.kind=R().kindFor(CN(e));row.role=R().roleFor(CN(e));if(e.attack&&!e.__at){row.melee++;}e.__at=!!e.attack;});tick(1/60);
    if(t%6===0)for(const o of R().inspect().liveDetail){const e=pick.find(q=>q.id===o.owner);if(e){const w=__S[__key(e)];w.r1210[o.kind]=(w.r1210[o.kind]||0)+1;}}
    if(t%60===30)draw();}
  }finally{window.requestAnimationFrame=raf;performance.now=pn;}return {room:room.id,title:room.name||room.title||'',seen:__S};},SEC);
 fs.appendFileSync(OUT,JSON.stringify({...j,...r})+'\n');console.error(j.id,Object.keys(r.seen).length,Date.now()-t0);
 }catch(e){console.error(j.id,'FAIL',String(e).slice(0,300));await boot().catch(x=>console.error('reboot',x));}}
await b.close();
