// Load the actual village and test the native residents on a private browser slot.
import {chromium,boot,go} from '../r444/lib.mjs';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const {p}=await boot({newContext:async opts=>{
  const c=await b.newContext(opts);c.setDefaultTimeout(180000);return c;
 }},{vp:{width:812,height:375},init:{'storyworld.r1036.entryvideo':'{"on":false}'}});
 await p.evaluate(()=>{auto=guide=false;player.hp=player.maxHp=99999;});
 await go(p,'last302');
 const seen=await p.evaluate(()=>{
  modal=true;
  const V=window.__STORYWORLD_VILLAGERS_R763__,G=window.__STORYWORLD_MOB_GAZE_R268__,
   F=window.__STORYWORLD_MOB_FLANK_R230__,M=window.__STORYWORLD_MOB_MOTION_R286__;
  const rows=[];
  for(const e of room.enemies){
   const k=V.kindFor(e);if(!k)continue;
   const probe={...e,hp:100,visible:true,spawnState:'active',x:player.x+1,y:player.y+1};
   const {x,y}=probe;
   F.flank(probe);G.relocate(probe);
   const major=!!(e.boss||e.midboss||e.persona||e.cosmic||e.trial||e.samongBoss||e.combatProfile?.major||/중간보스/.test(e.name));
   rows.push({k,major,still:probe.x===x&&probe.y===y,kind:M.kindOf(probe)});
  }
  return {zone:room.id,rows,diagnostics:V.inspect(),errors:V.inspect().stats.errors};
 });
 console.log(seen.zone,seen.rows.length,[...new Set(seen.rows.map(r=>r.k))],seen.diagnostics,seen.rows.filter(v=>!v.still||v.kind!==(v.major?'major':'full')));
 assert.deepEqual([...new Set(seen.rows.map(r=>r.k))].sort(),['fisher','herbwife','sobok']);
 assert.equal(seen.errors,0);
 assert.deepEqual(seen.rows.filter(v=>!v.still||v.kind!==(v.major?'major':'full')),[]);
}finally{await b.close();}
