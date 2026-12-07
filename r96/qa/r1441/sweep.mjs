// R1441 지역별 변경 목록(헤드리스): 지역마다 들어가 props-align-r1441 plan() 결과(숨김·벽 붙임·땅에 내림)를 적는다. MODE=story|samong|survival OUT=파일 FROM= TO=
import {chromium,boot,skip,go,URL} from './lib.mjs';import fs from 'node:fs';
const MODE=process.env.MODE||'story',OUT=process.env.OUT||'/tmp/r1441-sweep-'+MODE+'.jsonl';
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const {p}=await boot(b,{vp:{width:640,height:360}});
let list=[];
if(MODE==='story')list=(await p.evaluate(()=>Object.keys(regionById).map(z=>({tag:'story:'+z,z,title:regionById[z].title}))));
if(MODE==='samong'){const eps=await p.evaluate(()=>__STORYWORLD_SAMONG_R103__.episodes.map((e,i)=>({i,key:e.key,zs:(__STORYWORLD_SAMONG_ZONES_R115__.chapters[e.key]||[]).map(z=>z.id)})));for(const e of eps)for(const z of e.zs)list.push({tag:'samong:'+e.key+':'+z,ep:e.i,zone:z});}
if(MODE==='survival'){/* 생존은 제목 화면에서 시작해야 한다(캠페인 안에서는 start 가 false) */await p.goto(URL,{timeout:300000});await p.locator('#campaignNew54').waitFor({timeout:240000});await p.evaluate(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});
 const ids=await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.stageIds());list=ids.map((id,i)=>({tag:'survival:'+i+':'+id,sv:i}));}
{const F=+process.env.FROM||0,T=+process.env.TO||1e9;list=list.slice(F,T);}
for(const it of list){try{
 if(it.z)await go(p,it.z);
 else if(it.zone){await p.evaluate(async([i,z])=>{await __STORYWORLD_SAMONG_R103__.go(i,null,{zone:z});},[it.ep,it.zone]);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);}
 else if(it.sv!=null){await p.evaluate(async i=>{await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},it.sv);await p.waitForFunction(()=>!loading,null,{timeout:150000});}
 await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{const M=window.__STORYWORLD_PROPS_ALIGN_R1441__;const lift0=new Map();for(const q of room.props||[])if(q&&q.visualLiftPx>0)lift0.set(q,q.visualLiftPx);M.plan(room);const ch=[];
  for(const q of room.props||[]){const a=q?.r1441?.act;const g=lift0.has(q)&&!(q.visualLiftPx>0)&&!q.r1441Wall;if((a&&a!=='keep')||g)ch.push({id:String(q.id).slice(0,70),art:String(q.r303Skin?.path||q.r81NativeSkin?.path||q.path||q.r123Deco?.kind||'').split('/').slice(-2).join('/'),act:a&&a!=='keep'?a:'ground',x:+q.x.toFixed(2),y:+q.y.toFixed(2),from:q.r1441?.from||null});}
  return {room:room.id,title:(typeof regionById!=='undefined'&&regionById[room.id]?.title)||null,zone:room.exploration?.samongR115?.zone||null,n:(room.props||[]).length,ch,err:M.inspect().lastError};});
 r.tag=it.tag;fs.appendFileSync(OUT,JSON.stringify(r)+'\n');console.error(it.tag,r.room,r.n,r.ch.length);}catch(e){console.error(it.tag,'FAIL',String(e).slice(0,160));}}
await b.close();
