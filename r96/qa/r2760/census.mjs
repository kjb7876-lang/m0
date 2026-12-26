// R2760 전 맵 벽·조형물 전수 측정(헤드리스 소프트웨어 렌더 — 그래픽·GPU 검증 아님). MODE=story|samong|survival OUT=파일 SHOT=폴더(없으면 화면을 그리지 않고 명령만 재서 빠르다) FROM/TO, 인자=지역 이름 일부
import {chromium,boot,skip,go} from '../r444/lib.mjs';import fs from 'node:fs';
const MODE=process.env.MODE||'story',OUT=process.env.OUT||'/tmp/r2760-'+MODE+'.jsonl',SHOT=process.env.SHOT||'',ONLY=process.argv.slice(2),Z=+(process.env.ZOOM||.4),INIT=JSON.parse(process.env.INIT||'null');
const SRC=fs.readFileSync(new URL('./census-page.js',import.meta.url),'utf8');
const T0=Date.now();const b=await chromium.launch({args:['--disable-dev-shm-usage']});const {p}=await boot(b,{vp:{width:1280,height:720},init:INIT});if(SHOT)fs.mkdirSync(SHOT,{recursive:true});
await p.addStyleTag({content:'body.r2760c header,body.r2760c footer,body.r2760c #modal,body.r2760c #noticeShelfR63R2,body.r2760c #r945Cutin,body.r2760c #stage>*:not(#phase1-webgl):not(#game):not(#cinemaR114):not(#darkR123):not(#passiveEnvironmentR62){display:none!important}'});
await p.evaluate(()=>{const k=cameraTick;window.__V=null;cameraTick=function(...a){if(__V){cam.x=__V[0];cam.y=__V[1];zoom=__V[2];return;}return k.apply(this,a);};const d=drawEnemy;drawEnemy=function(...a){return window.__V?undefined:d.apply(this,a);};window.__fr=n=>new Promise(r=>{let k=0;const f=()=>++k>=n?r():requestAnimationFrame(f);requestAnimationFrame(f);});document.body.classList.add('r2760c');});if(!SHOT){await p.addStyleTag({content:'body.r2760h *{visibility:hidden!important}'});await p.evaluate(()=>document.body.classList.add('r2760h'));}
const settle=()=>p.evaluate(()=>new Promise(r=>{const w0=Date.now(),f=()=>(room?.r1062Props===true||Date.now()-w0>8000)?r():setTimeout(f,100);f();}));
const gl=off=>p.evaluate(off=>{const g=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.renderer;if(!g)return;if(off){if(!g.__r2760){g.__r2760=g.render;g.render=()=>{};}}else if(g.__r2760){g.render=g.__r2760;g.__r2760=null;}},off);
async function measure(tag){await p.evaluate(SRC);await settle();if(!SHOT)await gl(true);await p.evaluate(()=>{try{player.invincible=1e9;}catch(_){}room.enemies=[];__R2760C.reset();});
 const B=await p.evaluate(()=>room.exploration?.bounds||room.exploration&&[0,0,room.exploration.width||30,room.exploration.height||30]);const stops=[];
 // 화면 한 장 = 가로 u=x−y ±W/2/(34z), 세로 v=x+y ±H/2/(17z)
 const [gw,gh]=await p.evaluate(()=>[W,H]);const du=gw/(34*Z)*.8,dv=gh/(17*Z)*.78,u0=B[0]-B[3],u1=B[2]-B[1],v0=B[0]+B[1],v1=B[2]+B[3],nu=Math.max(1,Math.ceil((u1-u0)/du)),nv=Math.max(1,Math.ceil((v1-v0+6)/dv));
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=(u0+u1)/2+(i-(nu-1)/2)*((u1-u0)/nu),v=(v0+v1)/2-3+(j-(nv-1)/2)*((v1-v0+6)/nv),x=(u+v)/2,y=(v-u)/2;if(x>B[0]-du*.5&&x<B[2]+du*.5&&y>B[1]-du*.5&&y<B[3]+du*.5)stops.push([x,y]);}
 let k=0;for(const s of stops){await p.evaluate(([x,y,z])=>{__V=[x,y,z];cam.x=x;cam.y=y;zoom=z;},[...s,Z]);await p.evaluate(()=>__fr(3));await p.evaluate(()=>__R2760C.grab(1));if(SHOT)await p.screenshot({path:SHOT+'/'+tag.replace(/[^\w.-]/g,'_')+'-'+k+'.jpg',type:'jpeg',quality:80});k++;}
 const r=await p.evaluate(()=>({walls:__R2760C.walls(),...__R2760C.report()}));r.tag=tag;r.stops=stops.map(s=>s.map(v=>+v.toFixed(1)));fs.appendFileSync(OUT,JSON.stringify(r)+'\n');await p.evaluate(()=>{__V=null;});
 const bad=r.props.filter(q=>q.front+q.inside>.3).length;console.error(((Date.now()-T0)/1000).toFixed(0)+'s',tag,r.walls.room,'벽',r.walls.nw,JSON.stringify(r.walls.hs),'단차',r.walls.steps,'지붕',r.walls.roof,'물건',r.n,'가림>.3',bad,'장',stops.length,r.err||'');}
let list=[];
if(MODE==='story')list=(await p.evaluate(()=>Object.keys(regionById))).map(z=>({tag:'story:'+z,z}));
if(MODE==='samong'){const eps=await p.evaluate(()=>__STORYWORLD_SAMONG_R103__.episodes.map((e,i)=>({i,key:e.key,zs:(__STORYWORLD_SAMONG_ZONES_R115__.chapters[e.key]||[]).map(z=>z.id)})));for(const e of eps)for(const z of e.zs)list.push({tag:'samong:'+e.key+':'+z,ep:e.i,zone:z});}
if(MODE==='survival'){await p.evaluate(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});const ids=await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.stageIds());list=ids.map((id,i)=>({tag:'survival:'+i+':'+id,sv:i}));}
list=list.slice(+process.env.FROM||0,+process.env.TO||1e9);if(ONLY.length)list=list.filter(x=>ONLY.some(o=>x.tag.includes(o)));console.error(MODE,list.length);
for(const it of list){try{
 if(it.z)await go(p,it.z);
 else if(it.zone){await p.evaluate(async([i,z])=>{await __STORYWORLD_SAMONG_R103__.go(i,null,{zone:z});},[it.ep,it.zone]);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);}
 if(it.sv!=null){await p.evaluate(async i=>{await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},it.sv);await p.waitForFunction(()=>!loading,null,{timeout:150000});await p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{Z.qaCoreHp(1e9);}catch(_){}});}
 await measure(it.tag);}catch(e){console.error(it.tag,'FAIL',String(e).slice(0,200));}}
await b.close();
