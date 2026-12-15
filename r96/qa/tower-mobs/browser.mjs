// SW_URL=http://127.0.0.1:4472/m0/ CHROMIUM=/usr/bin/chromium node r96/qa/tower-mobs/browser.mjs /tmp/tower
import {boot,chromium,skip} from '../r444/lib.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROMIUM});
try{
 const {p}=await boot({newContext:async options=>{const c=await b.newContext(options);c.setDefaultNavigationTimeout(180000);return c}},{vp:{width:960,height:540}});
 await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.goSamong(4,'survival',{force:true}));
 await p.waitForFunction(()=>!loading&&layer==='DREAM',null,{timeout:150000});await skip(p);
 for(const i of [14,1,2,3,4,5,6,7,8,9,10,11,12,13]){
  const id='sz115-S04-'+i;
  await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id)},id);
  await p.waitForFunction(id=>!loading&&room.samongR103?.zone===id,id,{timeout:150000});await skip(p);
  const sample=await p.evaluate(()=>{
   guide=auto=false;player.invincible=99999;player.hp=player.maxHp=1e9;
   for(let j=0;j<15;j++)tick(.05);
   if(room.samongR103.zone==='sz115-S04-1'){room.samongR103.wanderAt=time-.1;tick(.05);}
   const list=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss&&e.samongR103);
   const e=list.find(e=>e.spawnState==='active'&&!e.r170Tower&&!e.r193Doll&&!e.r162Shard&&!e.r162Fragment&&!e.samongPatrolR115&&!e.objective&&!e.persona)||list[0];
   if(e){e.hp=e.maxHp=1e8;player.x=e.x+2;player.y=e.y;}
   return {n:list.length,id:e?.id,name:e?.name,st:e?.spawnState,types:[...new Set(list.map(x=>x.name))].slice(0,4)};
  });
  if(sample.id)await p.waitForFunction(id=>window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf(id)?.path?.includes('r1463/tm/'),sample.id,{timeout:15000}).catch(()=>{});
  const result=await p.evaluate(id=>{
   const e=room.enemies.find(x=>x.id===id),M=window.__STORYWORLD_MOB_DIR_ART_R1377__;
   return {zone:room.samongR103?.zone,name:e?.name,art:M.lookOf(id)?.path,death:e&&M.deathSheet(e)?.path,errors:window.__STORYWORLD_SAMONG_SHADES_R200__.inspect().lastError}
  },sample.id);
  console.log(i,JSON.stringify({sample,result}));
  await p.screenshot({path:out+'/'+i+'.jpg'});
  if(process.env.CHECK)assert.ok(result.art?.includes('/tm/'+String(i).padStart(2,'0')+'/')&&!result.errors);
 }
}finally{await b.close()}
