// R1472 사념체 죽음 칸 전후(헤드리스 화면, 그래픽 검증 아님): 사념체 하나를 영웅 옆에 세우고 죽인 뒤 죽음 효과 나이를 AGES 로 고정해
//  R1472 켬/끔을 번갈아 찍는다(같은 죽음, 같은 나이). SN=04 ZONE=murder01 MID=mb-murder01 OUT=dir SW_URL=… node r96/qa/r1472/r1472-death-shots.mjs
import {chromium,boot,skip} from '../r444/lib.mjs';import fs from 'node:fs';
const SN=process.env.SN||'04',ZONE=process.env.ZONE||'murder01',MID=process.env.MID||'mb-murder01',OUT=process.env.OUT||'.',AGES=[.1,.3,.5,.7];fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch();const {p}=await boot(b,{vp:{width:960,height:540},init:{'storyworld.r790.npc':'{"on":false}'}});
await p.evaluate(async z=>{await enterRegion(z,null,{layer:'DREAM',restore:true});},ZONE);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);
await p.evaluate(mid=>{guide=false;player.hp=player.maxHp=1e9;player.invincible=1e9;for(let k=0;k<20;k++){const rows=room.enemies.filter(e=>e.hp>0&&e.nativeId===mid);if(!rows.length)break;for(const e of rows){e.hp=0;e.spawnState='active';killEnemy(e);}for(let i=0;i<30;i++)tick(.05);}},MID);
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>20000)?r():setTimeout(f,40);f();}),s);
const ok=await p.evaluate(sn=>{const t=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn&&e.hp>0);if(!t)return room.enemies.map(e=>e.nativeId).slice(0,30);window.__T=t;
 for(const e of room.enemies)if(e!==t&&e.hp>0){e.x=player.x+40;e.y=player.y+40;e.speed=0;}t.spawnState='active';t.x=player.x+2.2;t.y=player.y+.2;t.speed=0;
 const base=drawBurnDeath3;drawBurnDeath3=function(fx,...a){if(fx&&fx.sourceId===window.__T.id&&window.__AGE!=null){fx.age=window.__AGE;fx.life=Math.max(fx.life||0,2);}return base.apply(this,[fx,...a]);};for(const k of Object.keys(base))try{drawBurnDeath3[k]=base[k];}catch(_){}return true;},SN);
if(ok!==true){console.error('no target',ok);await b.close();process.exit(1);}
await waitGame(1.5);await skip(p);await p.screenshot({path:`${OUT}/sn${SN}-alive.png`});
const pos=await p.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();const q=project(__T.x,__T.y);return {x:r.left+q.x*r.width/c.width,y:r.top+q.y*r.height/c.height};});
await p.evaluate(()=>{const e=__T;window.__AGE=0;try{e.invulnerable=0;hitEnemy(e,(e.maxHp||1)*50+1e5,{type:'test'});}catch(_){}if(e.hp>0){e.hp=0;spawnBurnDeath3(e);}});
const M=on=>p.evaluate(on=>window.__STORYWORLD_MOTION_R1472__.set({on}),on);
for(const a of AGES)for(const on of [false,true]){await M(on);await p.evaluate(a=>{window.__AGE=a;},a);await waitGame(.08);await p.screenshot({path:`${OUT}/sn${SN}-age${a}-${on?'on':'off'}.png`});}
await M(true);fs.writeFileSync(`${OUT}/sn${SN}-pos.json`,JSON.stringify({...pos,inspect:await p.evaluate(()=>window.__STORYWORLD_MOTION_R1472__.inspect())}));await b.close();
