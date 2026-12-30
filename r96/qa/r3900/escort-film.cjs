// 영물 호위 장면 찍기(본편 쿼터뷰, 헤드리스). OLD=<옛 js 폴더>를 주면 그 파일로 바꿔 끼워 앞 화면을 찍는다.
//  HERO=hwando MODE=stills|film [MORE=<한 번에 이어 찍을 영웅들>] OUT=<폴더> [OLD=<폴더>] node r96/qa/r3900/escort-film.cjs
'use strict';const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const E=process.env,out=E.OUT,heroes=[E.HERO||'hwando',...(E.MORE||'').split(',').filter(Boolean)],film=E.MODE==='film',url=E.SW_URL||'http://127.0.0.1:4410/m0/';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']}),p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1.6});p.on('pageerror',e=>console.log('PAGEERR',e.message));p.setDefaultTimeout(100000);
 if(E.OLD)for(const f of fs.readdirSync(E.OLD))await p.route(u=>u.pathname.endsWith('/'+f),r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(E.OLD,f))}));
 await p.addInitScript(()=>{for(const k of ['storyworld.r619.videopause','storyworld.r1036.entryvideo','storyworld.r309.opening','storyworld.r372.rootgate'])localStorage.setItem(k,'{"on":false}');});
 await p.goto(url,{waitUntil:'commit'});await p.locator('#campaignNew54').click();await p.locator('#heroRowR101 [data-hero="'+heroes[0]+'"]').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading);
 const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
 await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading);await skip();
 await p.evaluate(()=>enterRegion('ep1b02',null,{layer:'STORY',restore:true}));await p.waitForFunction(()=>room?.id==='ep1b02'&&!loading);await skip();
 await p.evaluate(()=>{auto=false;guide=false;settings.autoSkill=false;player.hp=player.maxHp=99999;player.invincible=9999;player.level=77;const q=window.__q={live:tick};tick=()=>{};
  q.foe=room.enemies.filter(e=>!e.boss).sort((a,b)=>(a.radius||1)-(b.radius||1))[0];q.away=()=>{if(q.off)for(const e of room.enemies){e.disabled=true;e.x=e.homeX=player.x+80;}for(const e of room.enemies)if(e!==q.foe){e.x=e.homeX=player.x+80;e.y=e.homeY=player.y+80;}};
  q.put=(x,y)=>{const e=q.foe;Object.assign(e,{x:player.x+x,y:player.y+y,homeX:player.x+x,homeY:player.y+y,hp:9e6,maxHp:9e6,hidden:false,visible:true,spawnState:'active',graceUntil:0,invulnerableUntil:0,engaged:true,speed:0,attackCooldown:999,cooldown:999,attack:null});};
  q.step=(n,dt=1/30)=>{for(let i=0;i<n;i++){q.foe.attackCooldown=q.foe.cooldown=999;q.foe.attack=null;storyScene=null;q.away();q.live(dt);q.away();}};
  q.call=()=>{const r=Math.random;Math.random=()=>.01;try{SpiritBeastPassive.onHit(q.foe,1,{attackId9:'film'+Math.random()+time,attackKind9:'basic',friendly:true,owner:'hero',sourceHero:player.hero});}finally{Math.random=r;}return SpiritBeastPassive.visuals().length;};
  q.info=()=>{const c=SpiritBeastPassive.visuals().find(v=>v.phase==='companion'||v.phase==='finish');if(!c)return null;const A=(ax,ay,bx,by)=>Math.round(Math.abs(Math.atan2(ax*by-ay*bx,ax*bx+ay*by))*57.3);return{phase:c.phase,field:c.field,hero:A(c.dx,c.dy,player.x-c.x,player.y-c.y),foe:A(c.dx,c.dy,q.foe.x-c.x,q.foe.y-c.y)};};});
 const frame=()=>p.evaluate(()=>new Promise(d=>{let n=0;const f=()=>++n>2?d():requestAnimationFrame(f);f();}));
 const shot=async n=>{await frame();await p.screenshot({path:path.join(out,n+'.jpg'),type:'jpeg',quality:92,clip:{x:300,y:80,width:360,height:300}});};
 for(const h of heroes){await p.evaluate(async h=>{player.hero=h;player.x=88;player.y=60.5;cam.x=player.x;cam.y=player.y;const id=SpiritBeastPassive.catalog[h].id;await SpiritBeastRender.preload(id);__STORYWORLD_BEAST3D_R2860__.preload(id);},h);
  await p.waitForFunction(h=>__STORYWORLD_BEAST3D_R2860__.ready(SpiritBeastPassive.catalog[h].id),h);
  const call=async()=>{await p.evaluate(()=>{const q=__q;q.step(1);for(let i=0;i<9&&!SpiritBeastPassive.visuals().length;i++){q.step(30);q.call();}});};
  if(!film){for(const [n,x,y] of [['오른쪽',3,-1.6],['위쪽',-2.4,-2.4],['아래쪽',2,2.2]]){await p.evaluate(([x,y])=>{__q.put(x,y);__q.step(240);__q.put(x,y);},[x,y]);await call();for(const [m,k] of [['나타남',13],['싸움',22]]){await p.evaluate(k=>__q.step(k),k);await shot(h+'-'+n+'-'+m);console.log(h,n,m,JSON.stringify(await p.evaluate(()=>__q.info())));}}continue;}
  let i=0;const run=async(t,key)=>{if(key)for(const k of key)await p.keyboard.down(k);for(let k=0;k<t*15;k++){await p.evaluate(()=>__q.step(2));await shot(h+'-'+String(i++).padStart(4,'0'));}if(key)for(const k of key)await p.keyboard.up(k);};
  await p.evaluate(()=>{__q.put(3,-1.4);__q.step(200);__q.put(3,-1.4);});await call();await run(2.6);await p.evaluate(()=>{__q.off=true;__q.step(1);});await run(.9);await run(1.1,['ArrowRight']);await run(1,['ArrowUp']);await run(.9);console.log(h,'frames',i);}
 await b.close();})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1);});
