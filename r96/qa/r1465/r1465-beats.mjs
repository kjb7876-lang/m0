// R1465 두 겹(4박자)·넓게(6박자) 변주 장면 1280×720 스샷 + R1369 투명도 규칙 적용 수(헤드리스, GPU·실기기 미검증)
import {chromium,boot,go} from '../r444/lib.mjs';import fs from 'node:fs';
const OUT=process.env.R1465_OUT||'/tmp/r1465-beats';fs.mkdirSync(OUT,{recursive:true});
const CASES=[['ep1b04','mb-ep1b04'],['ep1b03','mb-ep1b03'],['dist00','dist00-boss']].filter(c=>!process.env.R1465_ONLY||process.env.R1465_ONLY.split(',').includes(c[0]));
const b=await chromium.launch();const res=[];
for(const [zone,id] of CASES){const {p,ctx}=await boot(b,{vp:{width:1280,height:720}});await go(p,zone);
 await p.evaluate(id=>{const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;const e=room.enemies.find(x=>(A.spec(x)?.id||x.nativeId)===id);window.__e=e;
  room.engaged=true;e.spawnState='active';e.hp=e.maxHp=1e7;hurt=()=>'hit';e.x=player.x+3.2;e.y=player.y-1.2;e.speed=0;for(const m of room.enemies)if(m!==e)m.hp=0;
  const M=window.__STORYWORLD_BOSS_SKILL_MIX_R1465__;M.set({on:true});M.register(id,{cd:999,counted:true});/* 저절로 시전 막고 박자만 차례로 */},id);
 for(let beat=1;beat<=6;beat++){const r0=await p.evaluate(()=>{const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;A.cast(window.__e);return {t:time};});/* 시전 번호 n = 박자(1 기본·2 거울·3 다른A·4 두 겹·5 다른B·6 넓게) */
  const t0=r0.t;await p.waitForFunction(t0=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);return time>=t0+.75;},t0,{timeout:240000});
  const info=await p.evaluate(()=>({ins:window.__STORYWORLD_BOSS_IDENTITY_R1346__.inspect(),r1369:window.__STORYWORLD_FX_ALPHA_R1369__?.inspect?.().stats}));
  await p.screenshot({path:`${OUT}/${id}-beat${beat}-${info.ins.lastShape}.png`});res.push({id,cast:info.ins.casts,shape:info.ins.lastShape,spots:(info.ins.lastSpots||[]).length,r1369:info.r1369});
  await p.waitForFunction(t0=>time>=t0+2.2,t0,{timeout:240000});}
 await ctx.close();}
await b.close();console.log(JSON.stringify(res,null,1));
