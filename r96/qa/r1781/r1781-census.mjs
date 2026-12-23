// R1781 무한생존 전수(헤드리스): 단계마다 명단(일반·중간보스·보스)과 이야기의 문 보스를 한 마리씩 실제로 내어 어느 3D 모델이 맡는지, 화면에 3D 로 섰는지 적는다.
//  QUICK=1 이면 모델이 뜨기를 기다리지 않고 '어느 모델이 맡는지'만 적는다(전수용).
//  실행: OUT=x.jsonl FROM=0 TO=99 SW_URL=http://127.0.0.1:4410/m0/ node r1781-census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,OUT=E.OUT||'census.jsonl',FROM=+E.FROM||0,TO=+E.TO||1e9,URL=E.SW_URL||'http://127.0.0.1:4410/m0/';
const b=await chromium.launch();let p,ctx;const A=(f,a)=>p.evaluate(f,a);const errs=[];
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r1396.mob3d','on');localStorage.setItem('storyworld.r1430.wings','{"on":false}');});
 p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e).slice(0,200)));await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
 await A(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});}
await boot();const stages=await A(()=>window.__STORYWORLD_SURVIVAL_R600__.stageIds());console.error('stages',stages.length);
for(let i=FROM;i<Math.min(TO,stages.length);i++){const t0=Date.now();try{
 if(await A(()=>!!window.__STORYWORLD_SURVIVAL_R600__.state()?.over))await boot();
 await A(async i=>{await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},i);await p.waitForFunction(()=>!loading,null,{timeout:150000});
 const r=await A(async quick=>{const f0=window.__STORYWORLD_MOB3D_R1316__.inspect().stats.frames,Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{player.hp=maxHP();player.invincible=1e9;Z.qaCoreHp&&Z.qaCoreHp(1e9);}catch(_){}
  const R=room.survivalR600.roster,def=regionById[room.id],rows=[],T=window;for(const e of room.enemies)e.hp=0;room.enemies.length=0;const list=[...R.normal.map(e=>['normal',e]),...(R.mid?[['mid',R.mid]]:[]),...(R.boss?[['boss',R.boss]]:[])];
  list.forEach(([role,src],k)=>{const a=k/list.length*6.283,e=actor3(src.profile,'r600:'+room.id+(R.samongKey||'')+':c'+k,player.x+Math.cos(a)*2.6,player.y+Math.sin(a)*1.8,role==='boss','STORY',def,role==='mid');if(!e)return;if(!e.nativeId)e.nativeId=src.nativeId;if(src.r1439Dream)e.r1439Dream=src.r1439Dream;
   e.name=String(src.name||e.name||'').replace(/\s*(후속 증원|증원|추격대)$/,'').replace(/\s+\d+$/,'');e.r61PreserveHealth=true;e.spawnState='active';e.survivalR600=true;e.maxHp=e.hp=1e8;e.speed=0;e.damage=0;e.cd=1e9;e.homeX=e.x;e.homeY=e.y;room.enemies.push(e);rows.push({role,id:e.id,name:e.name,full:src.name,native:e.nativeId||''});});
  const MODS={r1312:'MOB3D_R1312',r1315:'MOB3D_R1315',r1316:'MOB3D_R1316',r1317:'MOB3D_R1317',r1322:'MOB3D_R1322',r1322c:'BOSS3D_R1322C',r1329:'MOB3D_R1329',r1330:'MOB3D_R1330',r1338:'BALROG3D_R1338',r1343:'MOB3D_R1343',r1382:'MOB3D_R1382',r1410:'MOB3D_R1410'};
  const scan=()=>{const sc=T.__STORYWORLD_PHASE1__.controller.state.three.scene,got={};for(const o of sc.children){const m=/^(r\d+[a-z]?)-mob3d:(.*)$/.exec(o.name||'');if(m&&o.visible){const kid=(o.children[0]?.name||'').replace(/^r\d+c?-/,'').replace(/-model$/,'');got[m[2]]=m[1]+':'+kid;}}return got;};
  const kinds=()=>{const o={};for(const [t,k] of Object.entries(MODS)){const M=T['__STORYWORLD_'+k+'__'];for(const q of rows){const v=M?.kindOf?.(q.id);if(v)(o[q.id]||(o[q.id]=[])).push(t+':'+v);}}return o;};
  if(!T.__drawn){T.__drawn=new Set();const th=T.__STORYWORLD_PHASE1__.controller.state.three,b0=th.render;th.render=function(f){for(const c of f?.commands||[])if(c?.owner?.kind==='enemy'&&c.kind==='image')T.__drawn.add(String(c.owner.id).replace(/^(enemy:|r248:mob:)/,''));return b0.apply(this,arguments);};}
  let got={},last=-1,still=0;const t0=performance.now();while(performance.now()-t0<14000){await new Promise(r=>setTimeout(r,400));player.invincible=1e9;for(const q of document.querySelectorAll('button'))if(/건너뛰기/.test(q.textContent)&&q.offsetParent!==null)q.click();/* 단계 첫머리 컷신이 화면을 가리면 그리기가 멈춘다 */got={...got,...scan()};const n=Object.keys(got).length;const pend=Object.values(MODS).reduce((s,k)=>{const q=T['__STORYWORLD_'+k+'__']?.inspect?.();return s+(q?Math.max(0,q.stats.loads-q.loaded.length-q.failed.length):0);},0);
   if(quick&&rows.every(q=>T.__drawn.has(q.id))&&T.__STORYWORLD_MOB3D_R1316__.inspect().stats.frames-f0>=4)break;
   if(n===last&&!pend)still++;else still=0;last=n;if(n===rows.length||still>=5&&performance.now()-t0>3000)break;}
  const D=T.__STORYWORLD_MOB_DIM_R1385__,kn=kinds();return {room:room.id,samong:R.samongKey||null,rows:rows.map(q=>({...q,drawn:T.__drawn.has(q.id),shown:got[q.id]||null,kinds:(kn[q.id]||[]).map(s=>s+'='+D.decide(...s.split(':')))}))};},E.QUICK==='1');
 fs.appendFileSync(OUT,JSON.stringify({i,stage:stages[i],...r,ms:Date.now()-t0,errs:errs.splice(0)})+'\n');console.error(i,stages[i],r.rows.map(q=>(q.shown||q.kinds.some(k=>/3d$/.test(k))?'●':'○')+q.name).join(' '),Date.now()-t0);
 }catch(e){console.error(i,'FAIL',String(e).slice(0,250));await boot().catch(x=>console.error(String(x).slice(0,100)));}}
await b.close();
