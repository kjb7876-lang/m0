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
  if(process.argv[2])await p.route('**/hero-walk-3d-r1310.js*',r=>r.fulfill({path:process.argv[2],contentType:'application/javascript'}));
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
  for(const [x,y] of [[0,54],[54,0],[-54,0],[0,0]]){
   await touch(x||y?'touchMove':'touchEnd',x,y);
   await p.waitForFunction(([x,y])=>Math.abs(joystickVector.x-x)<.04&&Math.abs(joystickVector.y-y)<.04,[Math.sign(x),Math.sign(y)],{timeout:60000});
   const state=await p.evaluate(async()=>{
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    const m=window.__STORYWORLD_HWANDO3D_R1302__.inspect();
    return {x:player.x,y:player.y,stick:joystickVector,action:m.action,hero:m.hero,errors:window.__STORYWORLD_HERO_WALK3D_R1310__.inspect().errors};
   });
   console.log(state);assert.equal(state.hero,'hwando');assert.equal(state.errors,0);
   assert.equal(state.action,x||y?'walk':'idle');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})();
