// Real browser touch events on the game canvas in an isolated mobile context.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.SW_URL||'http://127.0.0.1:4474/m0/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const ctx=await b.newContext({viewport:{width:812,height:375},deviceScaleFactor:2,hasTouch:true,isMobile:true});
  await ctx.addInitScript(()=>localStorage.setItem('storyworld.r1036.entryvideo','{"on":false}'));
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(180000);p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();
  await p.waitForFunction(()=>started&&!loading&&!window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().busy);
  await p.evaluate(()=>{
   for(let i=0;i<120&&storyScene;i++)advanceScene();
   if(modal)closePanel(true);
   auto=false;guide=false;settings.autoSkill=false;player.hp=player.maxHp=99999;
   room.enemies.length=0;
  });
  await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__?.inspect().shown);
  // Exercise the real model loader and renderer in a disposable local slot.
  await p.evaluate(async()=>{
   window.__STORYWORLD_HWANDO3D_R1302__.set(false);
   await ensureImages(heroPaths('lauren'));
   player.hero='lauren';
   const form=window.__STORYWORLD_PERSONA_HERO_R1113__;
   form.unlock('silent');
   if(!form.setForm(true)||!form.formActive())throw Error('Persona fixture form');
   player.attackAnim=0;player.direction='front';player.moving=false;
  });
  await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__.inspect().hero==='persona');
  await p.evaluate(()=>window.__STORYWORLD_HWANDO3D_R1302__.set(true));
  await p.waitForFunction(()=>{
   const v=window.__STORYWORLD_HWANDO3D_R1302__.inspect();
   return v.hero==='persona'&&v.ready&&v.shown&&v.sharedScene&&v.lastBodies>0&&v.attackVariant==='r1306';
  });
  const pt=await p.evaluate(()=>{
   const r=canvas.getBoundingClientRect();
   for(const fx of [.34,.47,.58])for(const fy of [.6,.5,.4]){
    const x=r.left+r.width*fx,y=r.top+r.height*fy;
    if(document.elementFromPoint(x,y)===canvas)return {x,y};
   }
  });
  console.log('start',pt,await p.evaluate(()=>[zone,player.hero,player.x,player.y,window.__STORYWORLD_HERO_WALK3D_R1310__.revision]));
  assert.ok(pt);
  const c=await ctx.newCDPSession(p);
  const touch=(type,x=0,y=0)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:pt.x+x,y:pt.y+y,id:1}]});
  await touch('touchStart');
  for(const [x,y] of [[0,54],[54,0],[-54,0]]){
   await touch(x||y?'touchMove':'touchEnd',x,y);
   await p.waitForFunction(([x,y])=>Math.abs(joystickVector.x-x)<.04&&Math.abs(joystickVector.y-y)<.04,[Math.sign(x),Math.sign(y)],{timeout:60000});
   const state=await p.evaluate(async()=>{
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    const m=window.__STORYWORLD_HWANDO3D_R1302__.inspect();
    return {x:player.x,y:player.y,stick:joystickVector,action:m.action,hero:m.hero,errors:window.__STORYWORLD_HERO_WALK3D_R1310__.inspect().errors};
   });
   console.log(state);assert.equal(state.hero,'persona');assert.equal(state.errors,0);
   assert.equal(state.action,x||y?'walk':'idle');
  }
  // R1268 queues a moving basic attack until the stick is released.
  const queue=await p.evaluate(()=>{
   const gate=window.__STORYWORLD_STILL_ATTACK_R1268__;
   basicAttack(true);
   const {pending,stats}=gate.inspect();
   return {pending,fired:stats.heroBufferedFired,cooldown:player.attackCD};
  });
  assert.equal(queue.pending,true);
  await touch('touchEnd');
  const cast=await p.waitForFunction(()=>{
   const v=window.__STORYWORLD_HWANDO3D_R1302__.inspect();
   const gate=window.__STORYWORLD_STILL_ATTACK_R1268__.inspect();
   if(v.shown&&v.lastBodies>0&&v.action==='attack'&&v.weights.attack>.5){
    return {weight:v.weights.attack,hero:v.hero,cooldown:player.attackCD,fired:gate.stats.heroBufferedFired,moving:player.moving};
   }
  },null,{timeout:30000});
  const result=await cast.jsonValue();
  console.log('cast',result);
  assert.equal(result.fired,queue.fired+1);
  assert.ok(result.cooldown>queue.cooldown);
  assert.equal(result.hero,'persona');
  assert.equal(result.moving,false);
  await p.waitForFunction(()=>!joystickVector.x&&!joystickVector.y&&window.__STORYWORLD_HWANDO3D_R1302__.inspect().action==='idle');
  assert.equal(await p.evaluate(()=>window.__STORYWORLD_HERO_WALK3D_R1310__.inspect().errors),0);
  if(process.argv[2])await p.screenshot({path:process.argv[2]});
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})();
