// R1811 영물 10종: 영웅 곁 등장 → 적 곁 블링크 → 잔상 → 반대편 블링크 → 고유 스킬 → 사라짐을 실제 게임 화면에서 찍는다.
//  헤드리스 Chromium + SwiftShader 이므로 GPU·실기기 그래픽 검증은 아니다. 발동(7.77%)과 게임 시간만 검사가 잡고, 그 뒤는 게임 코드 그대로다.
//  실행: 정적 서버 뒤 `SW_URL=… OUT=폴더 HEROES=hunter,hwando node r96/qa/r1811/r1811-shots.mjs`
import fs from 'node:fs';
import {chromium} from 'playwright';
const URL=process.env.SW_URL||'http://127.0.0.1:4396/m0/',OUT=process.env.OUT||'.';
const HEROES=(process.env.HEROES||'hunter,hwando,gunner,neon,michaela,lauren,seoha,slayer,persona,ego').split(',');
fs.mkdirSync(OUT,{recursive:true});
let fail=0,shots=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errs=[],p=await b.newPage({viewport:{width:812,height:375},deviceScaleFactor:1});p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(String(e?.message||e)));
await p.addInitScript(()=>{for(const k of ['storyworld.r619.videopause','storyworld.r1036.entryvideo','storyworld.r309.opening','storyworld.r372.rootgate'])localStorage.setItem(k,'{"on":false}');});
await p.goto(URL,{waitUntil:'commit',timeout:180000});
await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#heroRowR101 [data-hero="hunter"]').click();await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:180000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading);await skip();
await p.evaluate(()=>enterRegion('ep1b02',null,{layer:'STORY',restore:true}));await p.waitForFunction(()=>room?.id==='ep1b02'&&!loading,null,{timeout:150000});await skip();
await p.evaluate(()=>{
 auto=false;guide=false;storyScene=null;modal=false;route=[];command=null;settings.autoSkill=false;
 player.level=77;player.x=88;player.y=60.5;cam.x=player.x+2;cam.y=player.y;
 const live=tick,q=window.__r1811={step:live,foes:room.enemies.filter(e=>!e.boss).slice(0,3),n:0};
 for(const e of room.enemies)if(!q.foes.includes(e)){e.x=e.homeX=player.x+80;e.y=e.homeY=player.y+80;}
 tick=function(){};// 게임 시간은 아래 run 이 1/60초씩 민다
 q.place=()=>{const at=[[3.4,-.4],[4.0,.3],[7.6,-1.6]];player.hp=player.maxHp=99999;player.invincible=999;player.x=88;player.y=60.5;cam.x=player.x+2;cam.y=player.y;
  q.foes.forEach((e,i)=>{e.x=e.homeX=player.x+at[i][0];e.y=e.homeY=player.y+at[i][1];e.hp=e.maxHp=5e6;e.hidden=false;e.spawnState='active';e.graceUntil=e.invulnerableUntil=0;e.engaged=true;e.speed=0;e.attackCooldown=e.cooldown=999;e.attack=null;});};
 q.body=()=>SpiritBeastPassive.visuals().find(v=>v.phase==='companion'||v.phase==='finish');
 // want 가 참이 될 때까지(또는 limit 초) 게임을 민다
 q.run=(want,limit)=>{const f=new Function('b','q','return '+want);for(let i=0;i<limit*60;i++){for(const e of q.foes){e.attack=null;e.speed=0;}live(1/60);if(f(q.body(),q))return true;}return false;};
});
for(const hero of HEROES){try{
 const start=await p.evaluate(async hero=>{const q=window.__r1811,base=hero==='persona'?'lauren':hero==='ego'?'hwando':hero;
  const persona=window.__STORYWORLD_PERSONA_HERO_R1113__,ego=window.__STORYWORLD_EGO_SOVEREIGN_R1046__;persona.setForm(false);ego.setForm(false);
  await ensureImages(heroPaths(base));player.hero=base;
  if(hero==='persona'){persona.unlock('silent');persona.setForm(true);}if(hero==='ego'){ego.unlock('rc151');ego.setForm(true);}
  q.place();q.run('false',.1);const id=SpiritBeastPassive.catalog[hero].id;if(!await SpiritBeastRender.preload(id))return {id,ready:false};
  q.run('!b',9);q.run('false',7.2);q.place();const before=SpiritBeastPassive.inspect(),rand=Math.random;Math.random=()=>.01;
  try{SpiritBeastPassive.onHit(q.foes[0],1,{attackId9:'r1811:'+hero+':'+(++q.n),attackKind9:'basic',friendly:true,owner:'hero',sourceHero:player.hero});}finally{Math.random=rand;}
  q.before=before;return {id,ready:true,got:SpiritBeastPassive.heroId(),spawned:SpiritBeastPassive.inspect().spawns-before.spawns};
 },hero);
 ok(start.ready&&start.got===hero&&start.spawned===1,hero+' '+start.id+' 소환 '+JSON.stringify(start));if(!start.spawned)continue;
 const see=async(tag,want,limit)=>{const s=await p.evaluate(([want,limit])=>{const q=window.__r1811,hit=q.run(want,limit),b=q.body(),e=q.foes[0];
   return {hit,phase:b?.phase,stage:b?.finish?.stage,field:!!b?.field,hero:b?Math.hypot(b.x-player.x,b.y-player.y):null,foe:b?Math.hypot(b.x-e.x,b.y-e.y):null};},[want,limit]);
  await p.waitForTimeout(260);await p.screenshot({path:`${OUT}/${hero}-${tag}.png`});shots++;return s;};
 // R1811b: 같은 순간을 영물 그림만 빼고 한 번 더 찍어, 달라진 화소(RGB 평균 차 15 초과)를 센다
 const seen=async()=>{const on=await p.screenshot();await p.evaluate(()=>{const r=window.SpiritBeastRender;window.__r1811.render=r;window.SpiritBeastRender={...r,draw(){}};});await p.waitForTimeout(260);
  const off=await p.screenshot();await p.evaluate(()=>{window.SpiritBeastRender=window.__r1811.render;});await p.waitForTimeout(120);
  return p.evaluate(async([a,b])=>{const read=async t=>{const im=new Image();im.src='data:image/png;base64,'+t;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);return g.getImageData(0,0,c.width,c.height).data;};
   const [x,y]=[await read(a),await read(b)];let n=0;for(let i=0;i<x.length;i+=4)if((Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2]))/3>15)n++;return n;},[on.toString('base64'),off.toString('base64')]);};
 if(hero==='michaela')await p.evaluate(()=>{player.hp=maxHP()*.5;});
 let s=await see('1-arrive','b&&b.age>=.4',1);ok(s.hit&&!s.field&&s.hero<1.2,hero+' 영웅 곁 등장 '+s.hero?.toFixed(2));
 s=await see('2-blink','b&&b.field&&b.age-b.blink.at>=.06',1.2);ok(s.hit&&s.foe<2.4,hero+' 적 곁으로 블링크 '+s.foe?.toFixed(2));
 s=await see('3-echo','SpiritBeastPassive.visuals().some(v=>v.phase==="travel"&&v.age>.24)',2);ok(s.hit,hero+' 잔상');
 s=await see('4-hit','SpiritBeastPassive.visuals().some(v=>v.phase==="impact"&&v.age>.2)',2);ok(s.hit,hero+' 잔상 적중');
 s=await see('5-flank','b&&b.sent===1&&b.flank===1&&b.age-b.blink.at>=.06',2);ok(s.hit&&s.foe<2.4,hero+' 반대편으로 블링크');
 s=await see('6-wind','b&&b.phase==="finish"&&b.finish.stage==="wind"&&b.finish.u>.8',5);ok(s.hit,hero+' 고유 스킬 준비');
 s=await see('7-dash','b&&b.phase==="finish"&&b.finish.stage==="dash"&&b.finish.u>.6',1);ok(s.hit,hero+' 고유 스킬 돌입');
 s=await see('8-strike','SpiritBeastPassive.visuals().some(v=>v.finisher&&v.age>.045)',1.2);let px=await seen();ok(s.hit&&px>2500,hero+' 고유 스킬 적중 0.05초 화소 '+px);const first=px;
 s=await see('8b-burst','SpiritBeastPassive.visuals().some(v=>v.finisher&&v.age>.26)',1);px=await seen();ok(s.hit&&px>1200,hero+' 고유 스킬 적중 0.26초 화소 '+px);console.log('화소 '+hero+' '+first+' '+px);
 if(hero==='seoha')ok(await p.evaluate(()=>window.__STORYWORLD_DOTS_STATUS_R1153__.collect().some(r=>r.actor===window.__r1811.foes[0]&&r.list.some(x=>x.key==='warp'))),'윤서하 둔화 표시가 적 머리 위에 있음');
 if(hero==='michaela')ok(await p.evaluate(()=>effects.some(e=>e.asset===VFX.heal)&&effects.some(e=>e.type==='text'&&/^\+\d/.test(e.text))&&player.hp>maxHP()*.5),'미카엘라 회복 문양과 숫자');
 s=await see('9-gone','!SpiritBeastPassive.visuals().length',2);ok(s.hit&&!s.phase,hero+' 사라짐');
 const end=await p.evaluate(()=>{const a=SpiritBeastPassive.inspect(),b=window.__r1811.before;return Object.fromEntries(['launches','blinks','finishers','impacts','damagingHits','misses'].map(k=>[k,a[k]-b[k]]));});
 ok(end.launches===3&&end.finishers===1&&end.misses===0&&end.impacts>=4&&end.damagingHits>=4,hero+' '+JSON.stringify(end));
}catch(e){ok(false,hero+' STOP '+String(e?.message||e).replace(/\s+/g,' ').slice(0,300));}}
const log=await p.evaluate(()=>Array.from(typeof errors==='undefined'?[]:errors).map(String).slice(0,3));
ok(!errs.length&&!log.length,'페이지 오류 0 '+[...errs.slice(0,2),...log].join(' | '));
await b.close();ok(shots===HEROES.length*10,'그림 '+shots+'장');console.log(fail?'R1811 shots FAIL '+fail:'R1811 shots PASS');process.exit(fail?1:0);
