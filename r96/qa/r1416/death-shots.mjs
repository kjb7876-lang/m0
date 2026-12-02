// R1416 죽는 장면 연속 컷(헤드리스, 그래픽 검증 아님): 몹 하나를 영웅 옆에서 2초(게임) 쫓게 두고 hitEnemy 로 죽인 뒤,
//  죽음 효과 나이를 AGES 로 고정해 찍는다. 실행: SW_URL=… ZONE=dist01 NAME=재 나방 OUT=dir node r96/qa/r1416/death-shots.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const URL=process.env.SW_URL,ZONE=process.env.ZONE,NAME=process.env.NAME,OUT=process.env.OUT,AGES=[0,.1,.4,.8,1.2];fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:640,height:360},deviceScaleFactor:2});
await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
const p=await ctx.newPage();await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(async z=>{await enterRegion(z,null,{layer:'STORY',restore:true});},ZONE);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>20000)?r():setTimeout(f,40);f();}),s);
const ok=await p.evaluate(nm=>{player.invincible=1e9;const L=(room.enemies||[]).filter(e=>e.hp>0);const t=L.find(e=>e.name===nm)||L.find(e=>e.name.startsWith(nm));if(!t)return L.map(e=>e.name).slice(0,20);
 window.__T=t;for(const e of L)if(e!==t){e.x=player.x+40;e.y=player.y+40;e.speed=0;}if(t.spawnState==='hidden')t.spawnState='active';t.x=player.x+1.8;t.y=player.y+.3;
 const base=drawBurnDeath3;drawBurnDeath3=function(fx,...a){if(fx&&fx.sourceId===window.__T.id&&window.__AGE!=null){fx.age=window.__AGE;fx.life=Math.max(fx.life||0,2);}return base.apply(this,[fx,...a]);};for(const k of Object.keys(base))try{drawBurnDeath3[k]=base[k];}catch(_){}return true;},NAME);
if(ok!==true){console.error('no target',ok);process.exit(1);}
await waitGame(2);await skip();await p.screenshot({path:`${OUT}/alive.png`});
const pos=await p.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();const q=project(__T.x,__T.y);return {x:r.left+q.x*r.width/c.width,y:r.top+q.y*r.height/c.height,cw:c.width,rw:r.width};});fs.writeFileSync(`${OUT}/pos.json`,JSON.stringify(pos));
await p.evaluate(()=>{const e=__T;window.__AGE=0;player.invincible=1e9;try{e.invulnerable=0;hitEnemy(e,(e.maxHp||1)*50+1e5,{type:'test'});}catch(_){}if(e.hp>0){e.hp=0;spawnBurnDeath3(e);}});
for(const a of AGES){await p.evaluate(a=>{window.__AGE=a;},a);await waitGame(.08);await p.screenshot({path:`${OUT}/age-${a}.png`});}
console.log(JSON.stringify(await p.evaluate(()=>({name:__T.name,nid:__T.nativeId,boss:!!__T.boss,mid:!!__T.midboss}))));await b.close();
