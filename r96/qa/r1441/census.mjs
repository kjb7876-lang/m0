// R1441 조형물 전수 측정(헤드리스 소프트웨어 렌더 — 그래픽·GPU 검증 아님). MODE=story|samong|survival|tower OUT=파일 SHOT=폴더
import {chromium,boot,skip,go} from '../r444/lib.mjs';import fs from 'node:fs';
const MODE=process.env.MODE||'story',OUT=process.env.OUT||'/tmp/r1441-'+MODE+'.jsonl',SHOT=process.env.SHOT||'',ONLY=process.argv.slice(2);
const SRC=fs.readFileSync(new URL('./census-page.js',import.meta.url),'utf8');
const b=await chromium.launch({args:['--disable-dev-shm-usage']});let {p}=await boot(b,{vp:{width:960,height:540}});
if(SHOT)fs.mkdirSync(SHOT,{recursive:true});
const settle=()=>p.evaluate(()=>new Promise(r=>{const w0=Date.now();const f=()=>(room?.r1062Props===true||Date.now()-w0>8000)?r():setTimeout(f,100);f();}));
async function measure(tag){await p.evaluate(SRC);await settle();await p.evaluate(()=>{try{player.hp=maxHP();player.invincible=1e9;}catch(_){}for(const e of room.enemies||[]){e.spawnState='hidden';}__R1441C.reset();});
 await p.waitForTimeout(300);const stops=await p.evaluate(()=>__R1441C.stops(9));
 for(const s of stops){await p.evaluate(s=>{player.x=s.x+.01;player.y=s.y+.01;cam.x=s.x;cam.y=s.y;},s);await p.evaluate(()=>__R1441C.grab(1));}
 const r=await p.evaluate(()=>__R1441C.report());r.tag=tag;r.stops=stops.length;fs.appendFileSync(OUT,JSON.stringify(r)+'\n');
 if(SHOT)await p.screenshot({path:SHOT+'/'+tag.replace(/[^\w.-]/g,'_')+'.jpg',quality:70});
 console.error(tag,r.room,r.total,r.props.length,r.props.filter(q=>q.drew).length,'stops',stops.length,r.err||'');}
let list=[];
if(MODE==='story')list=(await p.evaluate(()=>Object.keys(regionById))).map(z=>({tag:'story:'+z,z}));
if(MODE==='samong'){const eps=await p.evaluate(()=>__STORYWORLD_SAMONG_R103__.episodes.map((e,i)=>({i,key:e.key,zs:(__STORYWORLD_SAMONG_ZONES_R115__.chapters[e.key]||[]).map(z=>z.id)})));for(const e of eps)for(const z of e.zs)list.push({tag:'samong:'+e.key+':'+z,ep:e.i,zone:z});}
{const F=+process.env.FROM||0,T=+process.env.TO||1e9;list=list.slice(F,T);}
if(MODE==='survival'){await p.evaluate(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});
 const ids=await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.stageIds());list=ids.map((id,i)=>({tag:'survival:'+i+':'+id,sv:i}));}
if(ONLY.length)list=list.filter(x=>ONLY.some(o=>x.tag.includes(o)));
for(const it of list){try{
 if(it.z)await go(p,it.z);
 else if(it.zone){await p.evaluate(async([i,z])=>{await __STORYWORLD_SAMONG_R103__.go(i,null,{zone:z});},[it.ep,it.zone]);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);}
 if(it.sv!=null){await p.evaluate(async i=>{await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},it.sv);await p.waitForFunction(()=>!loading,null,{timeout:150000});await p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{Z.qaCoreHp(1e9);}catch(_){}});}
 await measure(it.tag);}catch(e){console.error(it.tag,'FAIL',String(e).slice(0,200));}}
await b.close();
