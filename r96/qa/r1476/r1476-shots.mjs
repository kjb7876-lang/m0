// R1476 테마 재해 8종 실엔진 헤드리스 장면(1280×720) — GPU·실기기 미검증, 통과 조건 아님(증거 묶음용).
// 테마에 맞는 구역마다 그 구역 보스가 새 재해를 쓰는 장면(예고·터짐·남는 것) + 영웅 상태이상 모습 + 실엔진 혼란(조작 뒤집힘)·자연 돌림 기록.
import {chromium,boot,go,skip} from '../r444/lib.mjs';import fs from 'node:fs';
const OUT=process.env.OUT||'/tmp/r1476-shots';fs.mkdirSync(OUT,{recursive:true});
// 재해가 '도는 함수' 시작(t) = 시전 + 1초. 장면 시각은 시전 뒤 초.
const PLAN=[['ep1a08',[['filth',[1.6,2.2,4.2]],['plague',[1.5,2.6,4.0]]]],['last303',[['confuse',[1.7,2.15]],['mirage',[1.8,2.3]],['dread',[1.45,4.75,5.0]]]],
 ['kair05',[['timeslip',[2.3,3.2]]]],['u201',[['overload',[1.75,2.1,3.3]]]],['cult01',[['brand',[2.4,3.6,3.85,4.6]]]]];
const ONLY=(process.env.ZONES||'').split(',').filter(Boolean);
const res=[],errs=[];const b=await chromium.launch();const {p,ctx}=await boot(b,{vp:{width:1280,height:720}});p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
const save=()=>fs.writeFileSync(`${OUT}/r1476-shots.json`,JSON.stringify({res,errs},null,1));
// 게임 시간을 직접 넘긴다(소프트웨어 GPU 는 초당 1장쯤이라 기다리면 너무 길다). 한 번에 최대 90틱.
const until=async t=>{for(let g=0;g<400;g++){const done=await p.evaluate(t=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);for(let i=0;i<90&&time<t;i++)tick(1/60);return time>=t;},t);if(done)break;}};
const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(time)))));
const prep=(stub=true)=>p.evaluate(stub=>{const e=room.enemies.find(x=>x.boss&&x.hp>0)||room.enemies.find(x=>x.midboss&&x.hp>0)||room.enemies.find(x=>x.hp>0);if(!e)return null;window.__e=e;
 room.engaged=true;e.spawnState='active';e.hp=e.maxHp=1e7;if(stub)hurt=()=>'hit';else{player.maxHp=Math.max(player.maxHp||0,1e7);player.hp=player.maxHp;}e.x=player.x+3.4;e.y=player.y-1.4;e.speed=0;e.r330Next=1e9;for(const m of room.enemies)if(m!==e)m.hp=0;
 try{window.__STORYWORLD_BOSS_SKILL_MIX_R1465__?.register?.(e.nativeId||e.id,{cd:999,counted:true});}catch(_){}try{window.__STORYWORLD_BOSS_ARENA_R431__.set({black:false});}catch(_){}try{window.__STORYWORLD_THEME_FX_R430__.set({skill:false});}catch(_){}try{window.__STORYWORLD_BOSS_METEOR_R241__.set(false);}catch(_){}
 const D=window.__STORYWORLD_DISASTER_R330__;return {id:e.nativeId||e.id,name:e.name,boss:!!e.boss,own:D.kindOf(e),second:D.secondOf(e),themes:D.themesOf(e),themed:D.themed(e),rev:D.revision};},stub);
const info=()=>p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__,i=D.inspect();const ban=document.querySelector('.r1468-banner');return {time:+time.toFixed(2),zoom:typeof zoom==='number'?zoom:null,omen:D.omen(),banner:ban?ban.textContent:null,errors:i.stats.errors,lastError:i.lastError,fx:i.fx,haz:hazards.filter(h=>h.r330).length,status:D.statusOf(player)};});
await p.mouse.move(640,360);for(let i=0;i<5;i++){await p.mouse.wheel(0,400);await p.waitForTimeout(60);}
let first=true;
for(const [zone,kinds] of PLAN){if(ONLY.length&&!ONLY.includes(zone))continue;let who=null;
 try{await go(p,zone);
  if(first){/* 실엔진 피격 → 상태이상: 엔진의 진짜 hurt 로 혼란 소용돌이를 맞아 본다(치트·자동 방어로 무적이면 안 붙는다 — 기록만) */
   try{await prep(false);const r0=await p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__;D.clearStatus(player);D.cast(window.__e,'confuse');return {t0:time,hp:player.hp,afflicted:D.inspect().stats.afflicted||0};});await until(r0.t0+2.45);
    const r1=await p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__;return {hp:player.hp,status:D.statusOf(player),afflicted:D.inspect().stats.afflicted||0,inv:player.invincible,errors:D.inspect().stats.errors};});
    res.push({realHit:{hpLost:+(r0.hp-r1.hp).toFixed(1),status:r1.status,afflicted:r1.afflicted-r0.afflicted,errors:r1.errors}});save();await p.evaluate(()=>window.__STORYWORLD_DISASTER_R330__.clearStatus(player));await until(r0.t0+8.5);}catch(e){res.push({realHitFail:String(e).slice(0,200)});save();}}
  who=await prep();}catch(e){res.push({zone,fail:String(e).slice(0,200)});save();try{who=await prep();}catch(_){}}
 if(!who){res.push({zone,fail:'no enemy'});save();continue;}res.push({zone,who});save();
 for(const [k,times] of kinds){try{const t0=await p.evaluate(k=>{const e=window.__e;e.hp=e.maxHp;e.r330Next=1e9;e.x=player.x+3.4;e.y=player.y-1.4;window.__STORYWORLD_DISASTER_R330__.cast(e,k);return time;},k);
   for(const dt of times){await until(t0+dt);await settle();await p.screenshot({path:`${OUT}/${zone}-${k}-${String(dt).replace('.','_')}.png`});res.push({zone,k,dt,...await info()});save();}
   await until(t0+8.5);await settle();}catch(e){res.push({zone,k,fail:String(e).slice(0,200)});save();}}
 if(first){first=false;/* 병동 구역에서 한 번: 영웅 상태이상 여덟 가지 모습 + 실엔진 혼란 */
  try{for(const st of['filth','plague','confuse','mirage','dread','slip','jolt','hex']){await p.evaluate(st=>{const D=window.__STORYWORLD_DISASTER_R330__;D.clearStatus(player);D.give(st,10);},st);const t=await p.evaluate(()=>time);await until(t+(st==='mirage'?2.2:.9));await settle();
    await p.screenshot({path:`${OUT}/status-${st}.png`,clip:{x:340,y:110,width:600,height:440}});res.push({status:st,...await info()});save();}
   await p.evaluate(()=>window.__STORYWORLD_DISASTER_R330__.clearStatus(player));
   // 실엔진 혼란: 같은 키(→)를 누른 채 혼란 전·후 걸음 방향이 반대인지(벽·자동 이동 영향이 있을 수 있어 기록만)
   const walk=async n=>p.evaluate(n=>{const a={x:player.x,y:player.y};for(let i=0;i<n;i++)tick(1/60);return {dx:+(player.x-a.x).toFixed(3),dy:+(player.y-a.y).toFixed(3)};},n);
   await p.locator('canvas').first().focus().catch(()=>{});await p.keyboard.down('ArrowRight');const plain=await walk(24);await p.evaluate(()=>window.__STORYWORLD_DISASTER_R330__.give('confuse',10));const flipped=await walk(24);
   const st=await p.evaluate(()=>({keys:[...keys],flips:window.__STORYWORLD_DISASTER_R330__.inspect().stats.flips}));await p.keyboard.up('ArrowRight');await p.evaluate(()=>window.__STORYWORLD_DISASTER_R330__.clearStatus(player));
   res.push({confuseWalk:{plain,flipped,dot:+(plain.dx*flipped.dx+plain.dy*flipped.dy).toFixed(4),keysAfter:st.keys,flips:st.flips}});save();}catch(e){res.push({statusFail:String(e).slice(0,200)});save();}
  // 실엔진 돌림: 보스가 스스로 고르는 재해(종류 지정 없이)를 14초 간격으로 여섯 번 쓰게 하고 순서와 오류 수를 적는다(자기 → 테마 → 짝 → 다음 테마 …)
  try{await p.evaluate(()=>{window.__e.r1468N=0;});const order=[];for(let i=0;i<6;i++){const r=await p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__,e=window.__e;e.hp=e.maxHp;e.r330Next=1e9;e.x=player.x+3.4;e.y=player.y-1.4;const b={...D.inspect().stats.byKind};D.cast(e);const a=D.inspect().stats.byKind;return {t:time,k:Object.keys(a).find(k=>a[k]>(b[k]||0))};});order.push(r.k);await until(r.t+14);}
   const after=await p.evaluate(()=>{const i=window.__STORYWORLD_DISASTER_R330__.inspect();return {errors:i.stats.errors,lastError:i.lastError,hp:player.hp>0,fx:i.fx,queued:i.queued};});res.push({rotation:{zone,order,after}});save();}catch(e){res.push({rotationFail:String(e).slice(0,200)});save();}}}
await ctx.close();await b.close();save();console.log(JSON.stringify({res,errs},null,1));
