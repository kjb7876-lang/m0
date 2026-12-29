// R1811b 무한의 탑에서 본 영물: ① 3D 방 쿼터뷰(엔진 전투, 영물이 나온다) ② 완전 3D(엔진을 멈추고 따로 만든 전투라 본편 영물은 쉬고, R3280 부터 탑 쪽 영물 tower-beast-r3280.js 가 대신 나온다 — 사용자 2026-12-27).
//  헤드리스 Chromium + SwiftShader(GPU·실기기 그래픽 검증 아님). 실행: SW_URL=… OUT=폴더 HEROES=hunter,gunner node r96/qa/r1811/r1811-tower.mjs
import fs from 'node:fs';
import {chromium} from 'playwright';
const URL=process.env.SW_URL||'http://127.0.0.1:4396/m0/',OUT=process.env.OUT||'.',HEROES=(process.env.HEROES||'hunter,gunner,lauren,persona').split(',');
fs.mkdirSync(OUT,{recursive:true});let fail=0,shots=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errs=[],p=await b.newPage({viewport:{width:812,height:375},deviceScaleFactor:1});p.setDefaultTimeout(150000);p.on('pageerror',e=>errs.push(String(e?.message||e)));
await p.addInitScript(()=>{localStorage.setItem('storyworld.r1487.towerView','quarter');for(const k of ['storyworld.r619.videopause','storyworld.r1036.entryvideo','storyworld.r309.opening','storyworld.r372.rootgate'])localStorage.setItem(k,'{"on":false}');});
try{
 await p.goto(URL,{waitUntil:'commit',timeout:180000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
 await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading);await skip();
 const N=await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.pure.trialFloor(window.__STORYWORLD_TOWER_R1431__.roster()));
 await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),N);await p.waitForFunction(()=>!loading&&room?.towerInfoR1431);await skip();
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().room.source==='glb',null,{timeout:120000}).catch(()=>console.log('방 glb 늦음'));
 await p.waitForTimeout(2500);
 console.log('탑',JSON.stringify(await p.evaluate(()=>({floor:window.__STORYWORLD_TOWER_R1431__.state().floor,boss:window.__STORYWORLD_TOWER_R1431__.state().boss,mode:window.__STORYWORLD_TOWER_R1431__.state().mode,level:player.level}))));
 await p.evaluate(()=>{auto=false;guide=false;settings.autoSkill=false;player.level=Math.max(77,player.level);const live=tick,q=window.__r1811={n:0,live};tick=function(){};
  q.boss=()=>room.enemies.find(e=>e.boss&&e.hp>0);q.body=()=>SpiritBeastPassive.visuals().find(v=>v.phase==='companion'||v.phase==='finish');
  q.hold=()=>{const c=room.exploration.towerR1431.centre,e=q.boss();player.x=c.x-3.2;player.y=c.y+1.6;player.hp=maxHP();player.invincible=999;if(e){e.x=c.x+.4;e.y=c.y-.6;e.attack=null;e.speed=0;e.attackCooldown=e.cooldown=999;e.cd=99;}};
  q.run=(want,limit)=>{const f=new Function('b','q','return '+want);for(let i=0;i<limit*60;i++){q.hold();live(1/60);if(f(q.body(),q))return true;}return false;};});
 const planes=()=>p.evaluate(()=>{const all=[],beast=[];window.__STORYWORLD_PHASE1__.controller.state.three.scene.traverse(o=>{if(!o.isMesh||!o.visible||!String(o.name).startsWith('r1431-fx:'))return;const src=String(o.material.map?.image?.currentSrc||o.material.map?.image?.src||''),a=+(+o.material.opacity).toFixed(2);all.push(o.name.slice(9));if(/spirit-beasts\/|r1811\//.test(src))beast.push(a);});/* R2860(사용자 2026-12-26 "소환몹도 3d화해주고"): 몸과 잔상은 이제 판이 아니라 3D 몸이다 → 지금 보이는 3D 몸도 센다 */const body=(window.__STORYWORLD_BEAST3D_R2860__?.inspect().actors||[]).filter(A=>A.shown).length;return {beast,body,all:all.length};});
 // 네 번 찍는다(켬·켬·끔·끔). 켠 둘끼리, 끈 둘끼리 같은 화소만 믿고, 그 가운데 켬과 끔이 다른 것을 센다 — 불꽃·보스 몸짓처럼 저절로 바뀌는 자리는 빠진다. noise 는 켠 둘 사이에서 저절로 바뀐 화소.
 const count=shots=>p.evaluate(async list=>{const read=async t=>{const im=new Image();im.src='data:image/png;base64,'+t;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);return g.getImageData(0,0,c.width,c.height).data;};
  const [a,b,c,d]=await Promise.all(list.map(read)),far=(x,y,i)=>(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2]))/3>15;let px=0,noise=0;
  for(let i=0;i<a.length;i+=4){if(far(a,b,i)){noise++;continue;}if(!far(c,d,i)&&far(b,c,i))px++;}return {px,noise};},shots.map(s=>s.toString('base64')));
 const seen=async()=>{const s=[await p.screenshot()];await p.waitForTimeout(320);s.push(await p.screenshot());await p.evaluate(()=>{const r=window.SpiritBeastRender;window.__r1811.render=r;window.SpiritBeastRender={...r,draw(){window.__STORYWORLD_BEAST3D_R2860__?.begin();/* 3D 몸도 함께 비운다 */}};});await p.waitForTimeout(320);
  s.push(await p.screenshot());await p.waitForTimeout(320);s.push(await p.screenshot());await p.evaluate(()=>{window.SpiritBeastRender=window.__r1811.render;});await p.waitForTimeout(150);return count(s);};
 for(const hero of HEROES){try{
  const start=await p.evaluate(async hero=>{const q=window.__r1811,base=hero==='persona'?'lauren':hero==='ego'?'hwando':hero,persona=window.__STORYWORLD_PERSONA_HERO_R1113__;persona.setForm(false);
   await ensureImages(heroPaths(base));player.hero=base;if(hero==='persona'){persona.unlock('silent');persona.setForm(true);}
   q.run('false',.1);const id=SpiritBeastPassive.catalog[hero].id,ready=await SpiritBeastRender.preload(id);q.run('!b',9);q.run('false',7.2);const n=SpiritBeastPassive.inspect().spawns,rand=Math.random;Math.random=()=>.01;
   try{SpiritBeastPassive.onHit(q.boss(),1,{attackId9:'r1811t:'+hero+':'+(++q.n),attackKind9:'basic',friendly:true,owner:'hero',sourceHero:player.hero});}finally{Math.random=rand;}
   return {id,ready,boss:!!q.boss(),spawned:SpiritBeastPassive.inspect().spawns-n};},hero);
  ok(start.spawned===1,'탑 '+hero+' 소환 '+JSON.stringify(start));if(!start.spawned)continue;
  for(const [tag,want,limit] of [['1-blink','b&&b.field&&b.age-b.blink.at>=.14',1.4],['2-echo','SpiritBeastPassive.visuals().some(v=>v.phase==="travel"&&v.age>.24)',2],['3-dash','b&&b.finish&&b.finish.stage==="dash"&&b.finish.u>.5',7],['4-strike','SpiritBeastPassive.visuals().some(v=>v.finisher&&v.age>.045)',1.2],['5-burst','SpiritBeastPassive.visuals().some(v=>v.finisher&&v.age>.26)',1]]){
   const s=await p.evaluate(([w,l])=>window.__r1811.run(w,l),[want,limit]);await p.waitForTimeout(320);await p.screenshot({path:`${OUT}/tower-${hero}-${tag}.png`});shots++;
   // 탑은 effect 명령을 자기 빌보드 판(r1431-fx:air)으로 옮겨 그린다. 엔진 rows에는 남지 않는다.
   const q=await planes();ok(s&&(q.beast.length>0||q.body>0),'탑 '+hero+' '+tag+' 영물 판 '+JSON.stringify(q));
   if(tag==='4-strike'||tag==='5-burst'){const {px,noise}=await seen();const need=tag==='4-strike'?800:400;
    // 닿는 순간은 또렷해야 하고(0.1초 전), 그 뒤에는 탑에서 몸 자리를 오려 낼 수 없어 R1369 규칙(몸 위 0.3 안팎)대로 옅어진다. 옅어진 뒤에는 아직 보이는지만 본다.
    ok(px>need,'탑 '+hero+' '+tag+' 화소 '+px+' 배경 흔들림 '+noise);console.log('탑 화소 '+hero+' '+tag+' '+px+' '+noise);}}
 }catch(e){ok(false,'탑 '+hero+' STOP '+String(e?.message||e).replace(/\s+/g,' ').slice(0,240));}}
 // ② 완전 3D
 const T='window.__STORYWORLD_TOWER_FULL3D_R1487__';await p.evaluate(async()=>{window.__STORYWORLD_PERSONA_HERO_R1113__.setForm(false);await ensureImages(heroPaths('hunter'));player.hero='hunter';tick=window.__r1811.live;});await p.evaluate(T+'.enter3d()');
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:240000});
 const before=await p.evaluate(()=>{const q=window.__STORYWORLD_TOWER_FULL3D_R1487__.qa;q.heroInvuln(true);q.freezeBoss(true);q.bossAt(0,-.5);q.heroAt(0,1.6);q.look(0,-.25);Math.random=()=>.01;return {spawns:SpiritBeastPassive.inspect().spawns,hits:window.__STORYWORLD_TOWER_FULL3D_R1487__.inspect().stats.heroHits};});
 await p.waitForTimeout(1500);await p.screenshot({path:OUT+'/full3d-1.png'});shots++;
 await p.keyboard.down('a');await p.waitForFunction(h=>window.__STORYWORLD_TOWER_FULL3D_R1487__.inspect().stats.heroHits>=h+2,before.hits,{timeout:90000}).catch(()=>{});await p.keyboard.up('a');await p.screenshot({path:OUT+'/full3d-2.png'});shots++;
 const after=await p.evaluate(()=>({tower:window.__STORYWORLD_TOWER_BEAST_R3280__.inspect().now?.spawns,spawns:SpiritBeastPassive.inspect().spawns,hits:window.__STORYWORLD_TOWER_FULL3D_R1487__.inspect().stats.heroHits}));
 ok(after.hits>before.hits&&after.spawns===before.spawns,'완전 3D: 공격은 맞고(누적 '+after.hits+') 본편 영물은 겹쳐 나오지 않음(소환 '+before.spawns+'→'+after.spawns+')');ok(after.tower===1,'완전 3D: 탑 쪽 영물 한 마리가 나옴 '+after.tower);if(after.hits<=before.hits)console.log('탑 상태',JSON.stringify(await p.evaluate(()=>{const t=window.__STORYWORLD_TOWER_FULL3D_R1487__,s=t.state();return {phase:s.phase,paused:s.paused,hero:s.hero,boss:s.boss,t:s.t,keys:t.inspect().stats.keys,frames:t.inspect().stats.frames};})).slice(0,400));
}catch(e){ok(false,'STOP '+String(e?.message||e).replace(/\s+/g,' ').slice(0,300));await p.screenshot({path:OUT+'/stop.png'}).catch(()=>{});}
ok(!errs.length,'페이지 오류 0 '+errs.slice(0,2).join(' | '));await b.close();console.log('그림 '+shots+'장');console.log(fail?'R1811 tower FAIL '+fail:'R1811 tower PASS');process.exit(fail?1:0);
