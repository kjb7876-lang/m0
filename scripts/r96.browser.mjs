import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const report={sandbox:true,softwareGPU:true,physicalGPU:false,scope:'Real browser boot, native keyboard/save/reload plus explicitly positioned native E portal and scripted native-status admissions; not natural battle.',checks:[],errors:[]};
const check=(name,ok,detail)=>{report.checks.push({name,passed:!!ok,detail});assert.ok(ok,name);};
const browser=await chromium.launch({headless:true,chromiumSandbox:true,args:['--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1280,height:800}});
page.on('pageerror',e=>report.errors.push(e.message));
try{
 const response=await page.goto(process.env.STORYWORLD_URL,{timeout:120000});check('HTTP200',response.status()===200);
 await page.locator('#campaignNew54').click({timeout:120000});
 await page.locator('#slotConfirmR73').click();
 await page.waitForFunction(()=>started&&!loading&&!window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().busy&&window.__STORYWORLD_STATUS_R96__,null,{timeout:120000});
 await page.evaluate(()=>{for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal)closePanel(true);auto=false;guide=false;settings.autoSkill=false;});
 await page.waitForFunction(()=>window.__STORYWORLD_PHASE1__.controller.inspect().active==='three',null,{timeout:120000});
 check('Actual WebGL renderer is active',await page.evaluate(()=>window.__STORYWORLD_PHASE1__.controller.inspect().active==='three'));
 const position=await page.evaluate(()=>({x:player.x,y:player.y}));
 for(const key of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown']){await page.keyboard.down(key);await page.waitForTimeout(300);await page.keyboard.up(key);if(await page.evaluate(p=>Math.hypot(player.x-p.x,player.y-p.y)>.02,position))break;}
 check('Native keyboard moves player',await page.evaluate(p=>Math.hypot(player.x-p.x,player.y-p.y)>.02,position));
 const saved=await page.evaluate(()=>({ok:saveGame(false),hero:player.hero,zone,progress:JSON.stringify(progress)}));check('Native save succeeds',saved.ok);
 await page.reload();await page.locator('#campaignContinue54').click({timeout:120000});
 await page.waitForFunction(()=>started&&!loading&&!window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().busy,null,{timeout:120000});
 check('Reload/Continue restores journey',await page.evaluate(s=>player.hero===s.hero&&zone===s.zone&&JSON.stringify(progress)===s.progress&&player.hp>0,saved));
 await page.evaluate(()=>{for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal)closePanel(true);guide=false;auto=false;const p=__STORYWORLD_ROUTES_R72__.points().next;if(!p)throw Error('No native next portal');player.x=p.x;player.y=p.y;transitionCD=0;route=[];command=null;});
 await page.waitForTimeout(500);check('Standing on portal does not automatically travel',await page.evaluate(()=>zone==='hub'));
 report.beforePortal=await page.evaluate(()=>({zone,modal,loading,story:storyScene&&{key:storyScene.key,part:storyScene.part},player:{x:player.x,y:player.y,hp:player.hp},nearby:__STORYWORLD_PORTAL_INTERACTION_R83__.nearby(),points:__STORYWORLD_ROUTES_R72__.points(),transitionCD,focus:document.activeElement?.outerHTML?.slice(0,500),hint:document.getElementById('hint')?.textContent}));
 check('Positioned fixture is actually beside the native next portal',report.beforePortal.nearby?.role==='next'&&report.beforePortal.nearby.destination==='dist00',report.beforePortal);
 await page.evaluate(()=>{window.r96KeyEvents=[];window.addEventListener('keydown',e=>r96KeyEvents.push({key:e.key,code:e.code,tag:e.target?.tagName,modal,loading,story:storyScene?.key}),true);});
 // R291: 상호작용 키는 E → C (E 는 이제 본편 E 기술 칸)
 await page.keyboard.press('c');
 await page.waitForFunction(()=>__STORYWORLD_PROGRESSION_R71__.difficultyState().open||zone==='dist00');
 await page.evaluate(async()=>{if(__STORYWORLD_PROGRESSION_R71__.difficultyState().open){__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal');await __STORYWORLD_PROGRESSION_R71__.confirmDifficulty();}for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);});
 await page.waitForFunction(()=>zone==='dist00'&&!loading);
 check('Native C (interact) portal and difficulty admission arrive safely',await page.evaluate(()=>!blocked(player.x,player.y,.34,room)));
 await page.evaluate(async()=>{for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal)closePanel(true);auto=false;guide=false;settings.autoSkill=false;modal=true;await __STORYWORLD_STATUS_R96__.ready();const e=room.enemies.find(e=>e.hp>0);if(!e)throw Error('No native status owner');e.spawnState='active';e.deadRecorded=false;e.visible=true;e.disabled=false;window.r96Owner=e;if(!__STORYWORLD_FIELDS_R61__.applyStatus('pollution',e)||!__STORYWORLD_FIELDS_R61__.applyStatus('fire',e))throw Error('Native sustain admission rejected');});
 await page.waitForFunction(()=>__STORYWORLD_STATUS_R96__.inspect().active.length===2);
 await page.evaluate(()=>{time+=.4;});await page.waitForTimeout(100);
 await page.screenshot({path:'r96/status-poison-burn.png'});
 let state=await page.evaluate(()=>({status:__STORYWORLD_STATUS_R96__.inspect(),pool:__STORYWORLD_FINAL42_R88__.inspect()}));
 check('Real PNG decode and draw of both sustain atlases',state.status.metrics.painted>0&&state.status.active.some(r=>r.kind==='poison')&&state.status.active.some(r=>r.kind==='burn'),state);
 const starts=state.status.active.map(r=>r.start);await page.evaluate(()=>__STORYWORLD_FIELDS_R61__.applyStatus('pollution',r96Owner));await page.waitForTimeout(100);
 check('Reapplication does not restart visuals',JSON.stringify(starts)===JSON.stringify(await page.evaluate(()=>__STORYWORLD_STATUS_R96__.inspect().active.map(r=>r.start))));
 await page.evaluate(()=>{__STORYWORLD_FIELDS_R61__.clear();});await page.waitForFunction(()=>__STORYWORLD_STATUS_R96__.inspect().active.every(r=>r.releaseAt!=null));
 await page.evaluate(()=>{time+=.3;});await page.waitForFunction(()=>__STORYWORLD_STATUS_R96__.inspect().active.length===0);
 check('Early removal completes bounded fade',true);
 await page.evaluate(async()=>{zone='dist00';room=makeRoom(zone,layer);world[layerKey()]=room;__STORYWORLD_WORLD_COMBAT_R78__.placeRoom(room);player.x=20;player.y=36;cam.x=20;cam.y=36;player.hp=maxHP();player.invincible=0;player.shield=0;player.guard=false;storyScene=null;modal=true;effects=[];hazards=[];projectiles=[];});
 await page.waitForTimeout(100);await page.evaluate(async()=>{await __STORYWORLD_STATUS_R96__.ready();const e=room.enemies.find(e=>e.nativeId==='dist00-boss');e.spawnState='active';e.deadRecorded=false;e.hp=e.maxHp;modal=false;const result=hurt(8,{owner:e.id,vx:1,vy:0});modal=true;if(result!=='hit')throw Error('Native root hit rejected: '+result);time+=1;});
 await page.waitForFunction(()=>__STORYWORLD_STATUS_R96__.inspect().active.some(r=>r.kind==='root'));
 await page.screenshot({path:'r96/root-front-back.png'});
 state=await page.evaluate(()=>({status:__STORYWORLD_STATUS_R96__.inspect(),pool:__STORYWORLD_FINAL42_R88__.inspect()}));
 check('Split root loads three bounded pages with no original root instance',state.status.active.filter(r=>r.kind==='root').length===1&&!state.pool.active.some(r=>r.sourceIndex===99)&&state.pool.resident.filter(r=>r.path.includes('compact-page')).length===3,state);
 check('Original pool budget holds',state.pool.metrics.highWaterBytes<=67108864&&state.pool.active.length<=16);
 await page.evaluate(()=>{player.hp=0;});await page.waitForFunction(()=>__STORYWORLD_STATUS_R96__.inspect().active.length===0);check('Death clears decorations',true);
 check('No browser script errors',report.errors.length===0,report.errors);report.passed=true;
}catch(e){report.passed=false;report.failure=String(e.stack);process.exitCode=1;try{report.failureState=await page.evaluate(()=>({zone,modal,loading,story:storyScene&&{key:storyScene.key,part:storyScene.part},player:{x:player.x,y:player.y,hp:player.hp},nearby:__STORYWORLD_PORTAL_INTERACTION_R83__.nearby(),points:__STORYWORLD_ROUTES_R72__.points(),transitionCD,events:window.r96KeyEvents,hint:document.getElementById('hint')?.textContent,difficulty:__STORYWORLD_PROGRESSION_R71__.difficultyState()}));await page.screenshot({path:'r96/failure.png'});}catch{}}
finally{await fs.writeFile('r96/browser-results.json',JSON.stringify(report,null,2));await browser.close();console.log(JSON.stringify(report));}
