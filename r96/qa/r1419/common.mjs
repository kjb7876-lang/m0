// R1419(R1418 공용 복사) 헤드리스 공용(그래픽 검증 아님): 새 게임 → 777 → 지역 → 대상 몹만 남기고 영웅 옆으로.
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
export async function open(URL,ZONE,NAME){const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 const p=await ctx.newPage();const A=(f,a)=>p.evaluate(f,a);await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});const skip=()=>A(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});await skip();
 await A(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await A(async z=>{await enterRegion(z,null,{layer:'STORY',restore:true});},ZONE);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 const ok=await A(nm=>{player.invincible=1e9;const L=(room.enemies||[]).filter(e=>e.hp>0);const t=L.find(e=>e.name===nm)||L.find(e=>e.name.includes(nm));if(!t)return false;window.__T=t;
  for(const e of L)if(e!==t){e.hp=0;e.deadRecorded=true;}t.x=player.x+2;t.y=player.y+.3;if(t.spawnState==='hidden')t.spawnState='active';return true;},NAME);
 const waitGame=s=>A(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>30000)?r():setTimeout(f,40);f();}),s);
 return {b,p,A,skip,waitGame,ok};}
