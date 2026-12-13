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
 await p.waitForFunction(()=>room.enemies.some(e=>e.r763==='fisher'&&e.meleeHpSW35));
 const old=await p.evaluate(async()=>{
  modal=true;
  const fish=room.enemies.find(e=>e.r763==='fisher'&&!e.squadLeaderR373&&e.spawnState==='active');
  const wife=room.enemies.find(e=>e.r763==='herbwife'&&!e.squadLeaderR373&&e.spawnState==='active');
  const C=window.__STORYWORLD_CAMPAIGN_R63R1__;
  fish.hp=fish.maxHp*.57;
  const before=fish.maxHp;
  C.reapplyRoom();C.reapplyRoom();
  const summary={id:fish.id,before,max:fish.maxHp,hp:fish.hp,wife:wife.maxHp,
   unexpected:room.enemies.filter(e=>e.meleeHpSW35&&(e.boss||e.midboss||['herbwife','sobok'].includes(e.r763))).map(e=>e.name)};
  const raw=JSON.parse(JSON.stringify(serializeSave()));
  summary.saved=Object.values(raw.campaignHpR63.rooms).map(rows=>rows[fish.id]).find(Boolean);
  summary.ok=await restoreSave(raw)!==false;
  return summary;
 });
 console.log(old);
 await p.waitForFunction(()=>!loading&&room?.id==='last302');
 const reloaded=await p.evaluate(id=>{
  modal=false;
  for(let i=0;i<12;i++)tick(1/60);
  const f=room.enemies.find(e=>e.id===id);
  const D=window.__STORYWORLD_DYS_RANGED_R1210__;
  const events=[];
  for(const k of ['herbwife','sobok']){
   const e=room.enemies.find(e=>e.r763===k&&!e.midboss&&!e.boss);
   if(!e)continue;
   Object.assign(e,{x:player.x,y:player.y,spawnState:'active',r1210:null,r1231:null,disabled:false});
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8,q={x:player.x+3*Math.cos(a),y:player.y+3*Math.sin(a)};
    if(clearLine(player,q)){Object.assign(e,q);break;}
   }
   e.rangedAim=Math.atan2(player.y-e.y,player.x-e.x);ranged3(e);
   events.push(D.inspect().liveDetail.find(row=>row.owner===e.id)?.kind);
  }
  return {max:f.maxHp,hp:f.hp,boost:f.meleeHpSW35,events,error:D.inspect().lastError};
 },old.id);
 console.log(reloaded);
 assert.ok(old.ok&&old.saved.meleeHpSW35&&reloaded.boost);
 assert.deepEqual(old.unexpected,[]);
 assert.ok(Math.abs(old.before-old.wife*1.66)<1e-6);
 for(const v of [old.max,reloaded.max])assert.ok(Math.abs(v-old.before)<1e-6);
 assert.ok(Math.abs(reloaded.hp/old.before-.57)<1e-6);
 assert.deepEqual(reloaded.events,['herb','echo']);
 assert.equal(reloaded.error,null);
}finally{await b.close();}
