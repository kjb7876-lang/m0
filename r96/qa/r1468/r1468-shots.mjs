// R1468 새 재해 5종 + 압도 연출 실엔진 헤드리스 장면(1280×720) — GPU·실기기 미검증. 시전마다 예고 장면·터지는 장면 두 장.
import {chromium,boot,go} from '../r444/lib.mjs';import fs from 'node:fs';
const OUT=process.env.R1468_OUT||'/tmp/r1468-shots';fs.mkdirSync(OUT,{recursive:true});
const ZONE=process.env.R1468_ZONE||'dist00',ID=process.env.R1468_ID||'dist00-boss';
const KINDS=(process.env.R1468_KINDS||'quake,storm,bloodrain,eclipse,rockfall,volcano').split(',');
const HIT={quake:2.1,storm:2.4,bloodrain:2.8,eclipse:3.8,rockfall:2.3,volcano:2.3};const SURGE=process.env.R1468_SURGE||'rockfall';
const b=await chromium.launch();const {p,ctx}=await boot(b,{vp:{width:1280,height:720}});await go(p,ZONE);const res=[];const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.evaluate(id=>{const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;const e=room.enemies.find(x=>(A.spec(x)?.id||x.nativeId)===id)||room.enemies.find(x=>x.boss);window.__e=e;
 room.engaged=true;e.spawnState='active';e.hp=e.maxHp=1e7;hurt=()=>'hit';e.x=player.x+3.4;e.y=player.y-1.4;e.speed=0;for(const m of room.enemies)if(m!==e)m.hp=0;
 window.__STORYWORLD_BOSS_SKILL_MIX_R1465__?.register?.(id,{cd:999,counted:true});/* 장면을 재해만으로: R431 검은 불꽃 던지기·R241 운석 잠시 끔(이 장면 한정) */try{window.__STORYWORLD_BOSS_ARENA_R431__.set({black:false});}catch(_){}try{window.__STORYWORLD_THEME_FX_R430__.set({skill:false});}catch(_){}try{window.__STORYWORLD_BOSS_METEOR_R241__.set(false);}catch(_){}},ID);
await p.evaluate(async()=>{const L=['01_quake24','02_storm24','03_bloodrain24','03_bloodcloud12','04_eclipse24','05_rockfall24'].map(x=>'assets/r1468/SW-R1468-'+x+'.webp');try{await ensureImages(L);}catch(_){}});/* R1468c 시트 미리 읽기 */
await p.mouse.move(640,360);for(let i=0;i<12;i++){await p.mouse.wheel(0,400);await p.waitForTimeout(60);}const zoomNow=await p.evaluate(()=>typeof zoom==='number'?zoom:null);
await p.screenshot({path:`${OUT}/sky-before.png`});
for(const k of [...KINDS,'SURGE']){const surge=k==='SURGE';const kk=surge?SURGE:k;if(surge)await p.evaluate(()=>{window.__e.hp=window.__e.maxHp*.4;});const t0=await p.evaluate(k=>{const e=window.__e;e.r330Next=1e9;window.__STORYWORLD_DISASTER_R330__.cast(e,k);return time;},kk);
 for(const [tag,dt] of surge?[['wave2',HIT[kk]+1.8]]:[['warn',1.5],['hit',HIT[k]||2.3]]){await p.waitForFunction(([t0,dt])=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);return time>=t0+dt;},[t0,dt],{timeout:300000});
  const info=await p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__;const sky=document.querySelector('.r1468-sky'),ban=document.querySelector('.r1468-banner');return {omen:D.omen(),sky:sky?{op:sky.style.opacity,parent:sky.parentNode?.id||sky.parentNode?.tagName}:null,ban:ban?{op:ban.style.opacity,text:ban.textContent}:null,shake:typeof shake==='number'?+shake.toFixed(2):null,ins:D.inspect(),haz:hazards.filter(h=>h.r330).length};});
  await p.screenshot({path:`${OUT}/${surge?kk+'-surge':k}-${tag}.png`});res.push({k:kk,surge,tag,...info,ins:{errors:info.ins.stats.errors,lastError:info.ins.lastError,byKind:info.ins.stats.byKind,bumps:info.ins.stats.bumps,banners:info.ins.stats.banners,sheets:info.ins.stats.sheets}});}
 await p.waitForFunction(t0=>time>=t0+7,t0,{timeout:300000});}
await ctx.close();await b.close();console.log(JSON.stringify({zoomNow,res,errs},null,1));
