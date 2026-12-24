// SW_URL=http://127.0.0.1:4528/ CHROMIUM_PATH=/usr/bin/chromium node r96/qa/sw38/browser.cjs
// Native hitEnemy and Web Audio. Freeze the world between controlled combat steps,
// keeping the AudioContext clock live so mixer admission and voice cooldowns apply.
'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

async function run() {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined,
    args:['--disable-dev-shm-usage', '--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:812,height:375},isMobile:true,hasTouch:true});
    const fatal = [], requested = [];
    page.on('pageerror', e => fatal.push(e.message));
    page.on('request', r => { if (r.url().includes('/assets/sw38/')) requested.push(new URL(r.url()).pathname.split('/').pop()); });
    await page.addInitScript(() => {
      for (const k of ['storyworld.r619.videopause','storyworld.r1036.entryvideo','storyworld.r309.opening','storyworld.r372.rootgate'])
        localStorage.setItem(k, '{"on":false}');
    });
    await page.goto(process.env.SW_URL || 'http://127.0.0.1:4528/', {waitUntil:'commit', timeout:180000});
    await page.locator('#campaignNew54').tap({timeout:180000});
    await page.locator('#heroRowR101 [data-hero="hunter"]').tap();
    await page.locator('#slotConfirmR73').tap();
    await page.waitForFunction(() => started && !loading, null, {timeout:180000});
    const skip = () => page.evaluate(() => {
      for (let i=0;i<160 && storyScene;i++) advanceScene();
      if (modal) closePanel(true);
      settings.music=false; settings.sound=false;
    });
    await skip();
    await page.evaluate(() => window.__STORYWORLD_CHEAT777__.activate('777'));
    await page.waitForFunction(() => !loading);
    await skip();
    await page.evaluate(() => enterRegion('ep1b02', null, {layer:'STORY',restore:true}));
    await page.waitForFunction(() => room?.id==='ep1b02' && !loading, null, {timeout:150000});
    await skip();
    const fixture = await page.evaluate(() => {
      auto=false; guide=false; modal=false; storyScene=null; settings.autoSkill=false;
      tick=draw=()=>{};
      settings.volume=.8;
      Object.assign(player,{x:88,y:60.5,hp:99999,maxHp:99999,invincible:999,level:77});
      room.enemies=room.enemies.filter(e=>!e.boss).slice(0,3);
      room.enemies.forEach((e,i)=>Object.assign(e,{x:90.8,y:60.4+i*.2,hp:500000,maxHp:500000,hidden:false,spawnState:'active',graceUntil:0,
        invulnerableUntil:0,engaged:true,speed:0}));
      const passive=window.SpiritBeastPassive;
      const step=n=>{for(let i=0;i<n;i++){time+=.05;passive.tick(.05);}};
      const avatar = hero => {
        const persona=window.__STORYWORLD_PERSONA_HERO_R1113__,ego=window.__STORYWORLD_EGO_SOVEREIGN_R1046__;
        persona.setForm(false); ego.setForm(false);
        player.hero=({persona:'lauren',ego:'hwando'})[hero]||hero;
        if (hero==='persona') {persona.unlock('silent');persona.setForm(true);}
        if (hero==='ego') {ego.unlock('rc151');ego.setForm(true);}
        if (passive.heroId()!==hero) throw Error('failed form '+hero);
        step(11);
      };
      const fire=hero=>{
        const rand=Math.random;
        Math.random=()=>.01;
        try {
          hitEnemy(room.enemies[0],1,{kind:'basic',owner:'hero',friendly:true,sourceHero:player.hero,attackId9:'basic:'+hero+':'+time});
        } finally {Math.random=rand;}
        if (!passive.visuals().some(v=>v.phase==='travel')) throw Error('no launch '+JSON.stringify(passive.inspect()));
      };
      window.__qa={step,avatar,fire};
      avatar('hunter');
      return [audioUnlocked,audioContext?.state,settings.sound,navigator.maxTouchPoints>0,room.enemies.length];
    });
    console.log('fixture',fixture);
    assert.deepEqual(fixture,[true,'running',false,true,3]);
    assert.deepEqual(requested,[]);
    const heroes = ['hunter','hwando','gunner','neon','michaela','lauren','seoha','slayer','persona','ego'];
    for (const hero of heroes) {
      const result = await page.evaluate(async hero => {
        const {step,avatar,fire}=window.__qa;
        const api=window.SpiritBeastPassive;
        const key='sw38_'+hero+'_';
        const mix=window.__STORYWORLD_SFX_MIX_R993__;
        const fx=window.__STORYWORLD_SFX_COMFORT__;
        const plays=()=>fx.inspect().audit.filter(x=>x.kind==='play'&&x.role.startsWith(key));
        const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
        settings.sound=true;
        avatar(hero);
        const paths=['launch','hit'].flatMap(phase=>[1,2].map(i=>'assets/sw38/'+hero+'-'+phase+'-'+i+'.mp3'));
        const clips=await Promise.all(paths.map(path=>buffers.get(path)));
        if(!clips.every(b=>b instanceof AudioBuffer && b.duration>.1)) throw Error('missing decoded preload '+hero);
        if(!await window.SpiritBeastRender.preload(api.eligibleId())) throw Error('failed preload '+hero);
        const before=api.inspect();
        for(let i=0;i<3;i++){
          await wait(550);
          if(!i) fire(hero);
          else step(25);
          await wait(220);
          for (let n=0;n<4;n++){step(5); await wait(5);}
          await wait(25);
        }
        const after=api.inspect();
        return {hero,counts:['spawns','launches','impacts','damagingHits'].map(k=>after[k]-before[k]),
          paths:plays().map(x=>x.path),mix:mix.inspect().audit.filter(x=>x.kind==='start'&&x.kindName.startsWith(key))
            .map(x=>[x.sub,x.priority,Number.isFinite(x.lufs)]),expected:[paths[0],paths[2],paths[1],paths[3],paths[0],paths[2]]};
      },hero);
      assert.deepEqual(result.counts,[1,3,3,9],hero);
      assert.deepEqual(result.paths,result.expected,hero);
      assert.deepEqual(result.mix,Array(6).fill(['tick',3,true]),hero);
      assert.equal(requested.length,4*(heroes.indexOf(hero)+1));
    }
    assert.equal(new Set(requested).size,40);
    assert.deepEqual(fatal,[]);
    console.log('SW38 PASS: mobile landscape touch, muted loads 0, 40 unique decoded clips, 10 forms × 3 launches × 3 targets, 90 damage events, 60 mixer starts.');
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
