// R1468 새 재해 5종 + 압도 연출 실엔진 헤드리스 장면(1280×720) — GPU·실기기 미검증. 시전마다 예고 장면·터지는 장면 두 장.
import {chromium,boot,go} from '../r444/lib.mjs';import fs from 'node:fs';
const OUT=process.env.R1468_OUT||'/tmp/r1468-shots';fs.mkdirSync(OUT,{recursive:true});
const ZONE=process.env.R1468_ZONE||'dist00',ID=process.env.R1468_ID||'dist00-boss';
const KINDS=(process.env.R1468_KINDS||'quake,storm,bloodrain,eclipse,rockfall,volcano').split(',');
const HIT={quake:2.0,storm:2.6,bloodrain:3.0,eclipse:3.6,rockfall:2.3,volcano:2.3};
const b=await chromium.launch();const {p,ctx}=await boot(b,{vp:{width:1280,height:720}});await go(p,ZONE);const res=[];const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.evaluate(id=>{const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;const e=room.enemies.find(x=>(A.spec(x)?.id||x.nativeId)===id)||room.enemies.find(x=>x.boss);window.__e=e;
 room.engaged=true;e.spawnState='active';e.hp=e.maxHp=1e7;hurt=()=>'hit';e.x=player.x+3.4;e.y=player.y-1.4;e.speed=0;for(const m of room.enemies)if(m!==e)m.hp=0;
 window.__STORYWORLD_BOSS_SKILL_MIX_R1465__?.register?.(id,{cd:999,counted:true});},ID);
for(const k of KINDS){const t0=await p.evaluate(k=>{const e=window.__e;e.r330Next=1e9;window.__STORYWORLD_DISASTER_R330__.cast(e,k);return time;},k);
 for(const [tag,dt] of [['warn',1.5],['hit',HIT[k]||2.3]]){await p.waitForFunction(([t0,dt])=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);return time>=t0+dt;},[t0,dt],{timeout:300000});
  const info=await p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__;const sky=document.querySelector('.r1468-sky'),ban=document.querySelector('.r1468-banner');return {omen:D.omen(),sky:sky?{op:sky.style.opacity,parent:sky.parentNode?.id||sky.parentNode?.tagName}:null,ban:ban?{op:ban.style.opacity,text:ban.textContent}:null,shake:typeof shake==='number'?+shake.toFixed(2):null,ins:D.inspect(),haz:hazards.filter(h=>h.r330).length};});
  await p.screenshot({path:`${OUT}/${k}-${tag}.png`});res.push({k,tag,...info,ins:{errors:info.ins.stats.errors,lastError:info.ins.lastError,byKind:info.ins.stats.byKind,bumps:info.ins.stats.bumps,banners:info.ins.stats.banners}});}
 await p.waitForFunction(t0=>time>=t0+7,t0,{timeout:300000});}
await ctx.close();await b.close();console.log(JSON.stringify({res,errs},null,1));
