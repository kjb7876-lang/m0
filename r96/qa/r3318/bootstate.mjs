// R3318: 첫 준비(boot)가 끝난 상태를 통째로 적는다 → 고치기 전후가 같은지 견준다. SW_URL=… OUT=파일 node bootstate.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,b=await chromium.launch(),p=await (await b.newContext({viewport:{width:1280,height:720},ignoreHTTPSErrors:/^https:\/\/(localhost|127\.0\.0\.1)[:/]/.test(E.SW_URL)})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.addInitScript(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647;};});
await p.goto(E.SW_URL,{waitUntil:'commit'});await p.waitForFunction(()=>typeof booted!=='undefined'&&booted,null,{timeout:200000});
const r=await p.evaluate(()=>{const J=x=>JSON.stringify(x,(k,v)=>v instanceof Map?[...v]:v instanceof Set?[...v]:v);
 const zones={};for(const z of portable.assetMap?.zones||[])zones[z.id]=J(z.actors||[]);const regs={};for(const k of Object.keys(regionById))regs[k]=J(regionById[k]);
 return {zones,regs,assets:[...assets.keys()].sort(),cache:[...imageCache.keys()].sort(),inv:[...imageInventory].sort(),metrics:window.__STORYWORLD_SCENERY_R59__.inspect().metrics,
  rooms:Object.fromEntries(Object.keys(regionById).map(id=>{let q=11;Math.random=()=>{q=(q*16807)%2147483647;return q/2147483647;};let r;try{r=makeRoom(id,'STORY');}catch(e){return [id,'오류 '+e.message];}return [id,J([r.enemies?.map(e=>[e.id,e.name,e.x,e.y,e.maxHp,e.patterns,e.path]),r.props?.length])];})),
  layouts:Object.fromEntries(Object.keys(regionById).map(id=>{let L=null;try{L=window.__STORYWORLD_EXPLORATION__.layout(id,'STORY');}catch(e){return [id,'오류 '+e.message];}return [id,L&&{type:L.type,s59:!!L.scenery59,cells:L.floorCells?.length,walls:L.walls?.length,json:J([L.floorCells,L.walls,L.floorRects,L.entry])}];}))};});
await b.close();fs.writeFileSync(E.OUT,JSON.stringify(r));console.log('장면 조형물이 있는 지역',Object.entries(r.layouts).filter(([,v])=>v?.s59).map(e=>e[0]).join(' ')||'없음','/',Object.keys(r.layouts).length,'| 바뀐 보스 기술',JSON.stringify(r.metrics),'| 오류',errs);
