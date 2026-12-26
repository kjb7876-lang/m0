// Renders the real game. The fixture arranges three of the room's native enemies and controls
// simulation time and the proc roll so before/after screenshots share a position and moment.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const phase = process.argv[2] || 'after';
const dest = process.env.SPIRIT_EVIDENCE;
const url = process.env.SW_URL || 'http://127.0.0.1:4519/';
assert(['before', 'after'].includes(phase) && dest, 'before|after and SPIRIT_EVIDENCE directory required');
fs.mkdirSync(dest, { recursive: true });

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 812, height: 375 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const fatal = [];
    page.on('pageerror', error => fatal.push(error.message));
    await page.addInitScript(() => {
      for (const k of ['storyworld.r619.videopause','storyworld.r1036.entryvideo','storyworld.r309.opening','storyworld.r372.rootgate'])
        localStorage.setItem(k, '{"on":false}');
    });
    await page.goto(url, {waitUntil: 'commit', timeout: 180000});
    await page.locator('#campaignNew54').click({timeout: 180000});
    await page.locator('#heroRowR101 [data-hero="hunter"]').click();
    await page.locator('#slotConfirmR73').click();
    await page.waitForFunction(() => started && !loading, null, {timeout: 180000});
    const skip = () => page.evaluate(() => { for(let i=0;i<160 && storyScene;i++) advanceScene(); if(modal) closePanel(true); });
    await skip();
    await page.evaluate(() => window.__STORYWORLD_CHEAT777__.activate('777'));
    await page.waitForFunction(() => !loading);
    await skip();
    await page.evaluate(() => enterRegion('ep1b02', null, {layer:'STORY',restore:true}));
    await page.waitForFunction(() => room?.id==='ep1b02' && !loading, null, {timeout:150000});
    await skip();
    const state = await page.evaluate(async () => {
      auto=false; guide=false; storyScene=null; modal=false; route=[]; command=null;
      settings.autoSkill=false;
      player.hp=player.maxHp=99999; player.invincible=999; player.level=77; player.attackCD=0;
      player.x=88; player.y=60.5; cam.x=player.x; cam.y=player.y;
      const active = room.enemies.filter(e=>!e.boss).slice(0,3);
      const positions=[[2.8,.2],[3.2,.55],[8,1]];
      room.enemies.filter(e=>!active.includes(e)).forEach(e=>{ e.x=e.homeX=player.x+80; e.y=e.homeY=player.y+80; });
      active.forEach((e,i)=>{
        e.x=e.homeX=player.x+positions[i][0]; e.y=e.homeY=player.y+positions[i][1];
        e.hp=e.maxHp=50000;e.hidden=false;e.spawnState='active';e.graceUntil=e.invulnerableUntil=0;e.engaged=true;
        e.speed=0;e.attackCooldown=e.cooldown=999;e.attack=null;
      });
      target=active[0].id;
      const liveTick=tick;
      const qa=window.__spiritTest={held:true,active,seen:[],frames:[],goal:null};
      qa.beastHits=[];
      const nativeHit=hitEnemy;
      hitEnemy=function(enemy,amount,source,...rest) {
        if(!source?.spiritBeast)return nativeHit.call(this,enemy,amount,source,...rest);
        const before={hp:enemy.hp,kills:room.kills,xp:player.xp};
        const result=nativeHit.call(this,enemy,amount,source,...rest);
        qa.beastHits.push({id:enemy.id,before,hp:enemy.hp,kills:room.kills,xp:player.xp,dead:!!enemy.deadRecorded});
        return result;
      };
      const renderer=window.SpiritBeastRender;
      if(renderer)window.SpiritBeastRender={...renderer,draw() {
        // The real game temporarily replaces ctx with its Three command recorder inside draw().
        const context=ctx,original=context.drawImage;
        context.drawImage=function(image,sx,sy,...args) {
          const sample=[image.src?.split('/').pop(),sx,sy];
          if(!qa.frames.some(f=>f.every((value,i)=>value===sample[i])))qa.frames.push(sample);
          return original.call(this,image,sx,sy,...args);
        };
        try{return renderer.draw();} finally{context.drawImage=original;}
      }};
      // Keep an actual CSS animation paused at 210 ms even if software-rendered RAFs take >520 ms.
      // Only the animation clock changes. Showing the card still requires a native summon.
      const style=document.createElement('style');
      style.textContent='html #spirit-beast-cutin[data-on]{animation-play-state:paused!important;animation-delay:-.21s!important}';
      document.head.append(style);
      qa.step=dt=>liveTick(dt);
      tick=function(dt,...more) {
        if(qa.held) return;
        const r=liveTick.call(this,dt,...more);
        const v=window.SpiritBeastPassive?.visuals()?.[0];
        if(v && qa.goal && v.phase===qa.goal && v.progress>=(qa.goal==='companion'?.01:.26)) {qa.seen.push(v.phase);qa.held=true;}
        return r;
      };
      if(window.SpiritBeastRender && !await window.SpiritBeastRender.preload('phoenix'))throw Error('phoenix art failed to decode');
      return {devicePixelRatio:window.devicePixelRatio,viewport:[innerWidth,innerHeight],hero:player.hero,zone:room.id,coords:[player.x,player.y],visible:active.map(e=>[e.name,e.hp]),
        renderer:window.__STORYWORLD_PHASE1__?.controller?.state?.reason,level:player.level};
    });
    assert.equal(state.hero,'hunter'); assert.equal(state.visible.length,3);
    await page.waitForTimeout(600);
    const shoot = async() => {
      await page.evaluate(() => {player.attackCD=0;});
      await page.keyboard.press('a');
    };
    await page.evaluate(()=>{window.__spiritTest.held=true;});
    const shot=async suffix=>page.screenshot({path:path.join(dest,phase+'-'+suffix+'-mobile.png'),timeout:120000});
    await shot('field');
    console.log(phase, JSON.stringify(state));
    if(phase==='before'){
      assert.equal(await page.evaluate(()=>typeof window.SpiritBeastPassive),'undefined');
    } else {
      await verifyAnimal(page,shoot,shot);
    }
    const errors=await page.evaluate(()=>Array.from(typeof errors==='undefined'?[]:errors));
    assert.deepEqual(fatal,[]);assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(dest,phase+'-browser.json'),JSON.stringify({state,fatal,errors},null,2)+'\n');
  } finally { await browser.close(); }
}
async function verifyAnimal(page,shoot,shot) {
  await page.evaluate(()=>{const q=window.__spiritTest;q.held=false;q.goal='companion';
    const passive=window.SpiritBeastPassive; q.passive=passive;q.admitted=[];
    window.SpiritBeastPassive={...passive,onHit(enemy,amount,source) {
      const rand=Math.random;
      const basic=String(source?.attackId9).startsWith('basic:hunter:');
      Math.random=()=> basic ? .01 : .99;
      if(q.admitted.length<50)q.admitted.push([enemy.id,amount,source?.kind,source?.owner,source?.attackId9,source?.sourceHero]);
      try{return passive.onHit(enemy,amount,source);} finally{Math.random=rand;}
    }};});
  for(let i=0;i<10;i++){
    await shoot();
    await page.evaluate(()=>{for(let f=0;f<65&&!window.__spiritTest.held;f++)tick(1/60);});
    const started=await page.waitForFunction(()=>window.__spiritTest.held ,null,{timeout:1200}).then(()=>true,()=>false);
    if(started)break;
  }
  // R1811: the beast appears beside the hero with its cut-in, then blinks to the enemy before the first echo.
  await page.waitForFunction(()=>document.querySelector('#spirit-beast-cutin[data-on]'),null,{timeout:45000});
  await page.evaluate(()=>{const q=window.__spiritTest;q.goal='travel';q.held=false;for(let f=0;f<120&&!q.held;f++)tick(1/60);});
  const trace=await page.evaluate(()=>({stats:SpiritBeastPassive.inspect(),eligible:SpiritBeastPassive.eligibleId(),hero:player.hero,combo:player.combo,now:time,room:room.id,hp:window.__spiritTest.active.map(e=>e.hp),seen:window.__spiritTest.seen,records:window.__spiritTest.frames,sources:window.__spiritTest.admitted,clear:clearLine(player,window.__spiritTest.active[0]),open:!modal&&!loading}));
  console.log('native attack',JSON.stringify(trace));
  assert(trace.seen.includes('travel'),'native basic attack must summon a travelling animal');
  // R2860 (user 2026-12-26: every summoned thing is 3D): the body and its echo are 3D actors now; the sheet row 0 is the fallback.
  await page.waitForFunction(()=>window.__spiritTest.frames.some(f=>f[2]===0)||(window.__STORYWORLD_BEAST3D_R2860__?.inspect().actors||[]).some(a=>a.id==='phoenix'&&a.ghost&&a.shown),null,{timeout:10000});
  // The echo began while the page was stepping: let the game draw it before reading the scene.
  await page.evaluate(()=>new Promise(done=>{let n=0;const next=()=>++n>3?done():requestAnimationFrame(next);next();}));
  const opacityFor=phase=>page.evaluate(phase=>{
    const c=window.__STORYWORLD_PHASE1__?.controller?.state;
    if(c?.active!=='three')return null;
    const actors=phase==='impact'?[]:(window.__STORYWORLD_BEAST3D_R2860__?.inspect().actors||[]).filter(a=>a.id==='phoenix'&&a.shown&&a.ghost===(phase==='travel'));
    if(actors.length)return Math.max(...actors.map(a=>a.a));
    const rows=[...c.three.commands.rows].filter(([key,row])=>key.includes('spirit-beast:')&&key.includes(':'+phase+':')&&row.mesh.visible);
    return Math.max(0,...rows.map(([,row])=>row.mesh.material.opacity));
  },phase);
  const travelOpacity=await opacityFor('travel');
  if(travelOpacity!==null)assert(travelOpacity>=.45&&travelOpacity<=.6,'echo should be translucent');
  const companionOpacity=await opacityFor('companion');
  if(companionOpacity!==null)assert(companionOpacity>.8,'companion should remain visible');
  const cutin=page.locator('#spirit-beast-cutin[data-on][data-beast="phoenix"]');
  assert(await cutin.count(),'native cut-in associated with this summon');
  const cutinInfo=await cutin.evaluate(el=>({text:el.textContent,opacity:Number(getComputedStyle(el).opacity),events:getComputedStyle(el).pointerEvents}));
  assert.match(cutinInfo.text,/잿불 불사조/);assert(cutinInfo.opacity>.8);assert.equal(cutinInfo.events,'none');
  await shot('travel');
  await page.evaluate(()=>{window.__spiritTest.active[1].hp=1;});
  await page.evaluate(()=>{const q=window.__spiritTest;q.goal='impact';q.held=false;for(let f=0;f<90&&!q.held;f++)tick(1/60);});
  await page.waitForFunction(()=>window.__spiritTest.seen.includes('impact'),null,{timeout:45000});
  await page.waitForFunction(()=>window.__spiritTest.frames.some(f=>f[2]===256));
  const impactOpacity=await opacityFor('impact');
  // R1369: held at impact progress .26 (age > 0.1s), so the body overlap cap of 0.3 applies.
  if(impactOpacity!==null)assert(impactOpacity>=.27&&impactOpacity<=.3001,'impact frame must stay visible but within the R1369 0.3 cap');
  await shot('impact');
  const actual=await page.evaluate(()=>{const q=window.__spiritTest; window.SpiritBeastPassive=q.passive; return {frames:q.frames,beastHits:q.beastHits,stats:SpiritBeastPassive.inspect()};});
  assert(actual.stats.damagingHits>=2);
  assert(actual.beastHits.some(h=>h.dead && h.kills>h.before.kills && h.xp!==h.before.xp),'native kill must grant both room progress and XP');
  fs.writeFileSync(path.join(dest,'after-combat.json'),JSON.stringify({...actual,cutin:cutinInfo,travelOpacity,impactOpacity},null,2)+'\n');
  await page.keyboard.press('p');
  const info=page.locator('#spiritBeastPassiveInfo');
  await info.waitFor({state:'visible',timeout:10000});
  assert.match(await info.innerText(),/불사조.*77.*7\.77%.*재사용 7초/);
  await shot('passive-panel');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
