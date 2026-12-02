// R1417 실제 엔진 브라우저 검사(헤드리스 — 그래픽 검증 아님). PR #1227 게임 점검 수정 3종을 실제 게임 코드에서 재현·확인한다.
//  OLD=1 이면 세 오버레이를 main(수정 전) 판으로 바꿔 끼워(route) 같은 장면이 실패하는지(재현) 본다.  SW_URL(기본 http://127.0.0.1:4410/m0/)
//  A) R137⑧ 모바일 두 손가락 회피: 끌던 방향(joystickVector)으로 블링크한다.
//  B) R113 지역 이동: 옛 지역에서 날던 던진 물체가 새 지역에서 터지지 않는다(thrownPops 그대로).
//  C) R1210 원거리 몹: 벽에 시야가 막힌 3.2~6.5칸 자리에서 멈춰 버리지 않고 움직여 쏠 자리를 찾는다.
import fs from 'node:fs';import {chromium,skip,go} from '../r444/lib.mjs';
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OLD=process.env.OLD==='1',ZONE=process.env.ZONE||'dist00';
const oldDir=process.env.OLD_DIR||'/tmp/claude-0/sc/old';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
const b=await chromium.launch();
async function boot(opt){const ctx=await b.newContext({viewport:{width:640,height:360},deviceScaleFactor:1,...opt});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});
 if(OLD)for(const f of ['combat-r137.js','dys-ranged-r1210.js','play-r113.js'])await ctx.route('**/'+f+'*',r=>r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(oldDir+'/'+f)}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{errs.push(String(e).slice(0,200));console.error('PAGEERR',String(e).slice(0,200));});
 console.log('boot goto',new Date().toISOString());await p.goto(URL,{timeout:180000,waitUntil:'domcontentloaded'});await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});console.log('started');await skip(p);await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip(p);await go(p,ZONE);console.log('in zone',ZONE);await p.waitForTimeout(1500);return {ctx,p,errs};}
const waitGame=(p,sec)=>p.evaluate(async s=>{const t0=time,w0=performance.now();while(time-t0<s){if(performance.now()-w0>180000)return {stuck:true,started,loading,modal:!!modal,scene:!!storyScene,hp:player?.hp,hidden:document.hidden};await new Promise(r=>setTimeout(r,50));for(let i=0;i<40&&storyScene;i++)advanceScene();if(modal&&typeof closePanel==='function')closePanel(true);}return {stuck:false};},sec).then(r=>{if(r.stuck)console.log('WAIT STUCK',JSON.stringify(r));return r;});

// ---- A) 모바일 두 손가락 회피 ----
const ONLY=process.env.ONLY||'ABC';
if(ONLY.includes('A')){const {ctx,p,errs}=await boot({isMobile:true,hasTouch:true,viewport:{width:844,height:390}});
 const r=await p.evaluate(async()=>{player.hp=player.maxHp||player.hp;player.blinkCD=0;player.invincible=99;
  // 열린 바닥 찾기: 끌기 방향 (-.7,.7) 의 화면→세계 방향 3.8칸 앞이 막히지 않은 자리
  const sx=-.7,sy=.7,v=norm(sx+2*sy,2*sy-sx);let spot=null;
  for(let y=2;y<N-2&&!spot;y+=.5)for(let x=2;x<N-2&&!spot;x+=.5){let free=true;for(let s=0;s<=4.4;s+=.25)if(blocked(x+v.x*s,y+v.y*s,.35,room)){free=false;break;}if(free)spot={x,y};}
  if(!spot)return {err:'no open spot'};player.x=spot.x;player.y=spot.y;cam.x=spot.x;cam.y=spot.y;route=[];command=null;
  const c=canvas,rc=c.getBoundingClientRect(),cx=rc.left+rc.width/2,cy=rc.top+rc.height/2;
  const pe=(id,x,y)=>new PointerEvent('pointerdown',{pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:x,clientY:y,bubbles:true,cancelable:true});
  c.dispatchEvent(pe(1,cx,cy));joystickVector={x:sx,y:sy};const p0={x:player.x,y:player.y},cd0=player.blinkCD;
  c.dispatchEvent(pe(2,cx+80,cy));await new Promise(r=>setTimeout(r,30));
  const d={x:player.x-p0.x,y:player.y-p0.y},len=Math.hypot(d.x,d.y);const ang=len?Math.acos(Math.max(-1,Math.min(1,(d.x*v.x+d.y*v.y)/len)))*180/Math.PI:null;
  for(const id of [1,2])c.dispatchEvent(new PointerEvent('pointerup',{pointerId:id,pointerType:'touch',bubbles:true}));
  return {blinked:player.blinkCD>cd0,len:+len.toFixed(3),angleDeg:ang==null?null:+ang.toFixed(1),joyAfter:{...joystickVector},dragBlinks:window.__STORYWORLD_COMBAT_R137__?.inspect?.().stats?.dragBlinks??window.__STORYWORLD_COMBAT_R137__?.stats?.dragBlinks??null};});
 ok('A 두 손가락 회피가 실제로 블링크함',!!r.blinked,r);
 ok('A 블링크 방향이 끌던 방향(오차 20° 안)',r.angleDeg!=null&&r.angleDeg<20&&r.len>1,r);
 ok('A 블링크 뒤 끌기 값은 다시 0(끌기 원래대로 끝남)',r.joyAfter&&!r.joyAfter.x&&!r.joyAfter.y,r.joyAfter);
 ok('A 페이지 오류 없음',!errs.length,errs);await ctx.close();}

// ---- B) 지역 이동 뒤 옛 투척물 폭발 ----
if(ONLY.includes('B')){const {ctx,p,errs}=await boot({});
 const before=await p.evaluate(()=>{const api=window.__STORYWORLD_PLAY_R113__;player.invincible=99;
  const own=liveEnemies()[0];if(!own)return {err:'no live enemy',room:room.id};own.invincible=99;const b={id:++uid,owner:own.id,friendly:false,r61Shot:{kind:'prop',token:'r1417',owner:own,room,player,path:VFX.burst,hand:{dx:0,dy:0},flight:30,frame:0,height:.5},x:own.x,y:own.y,vx:.02,vy:.02,age:0,life:30,radius:.1,damage:0,hit:new Set(),pierce:0,dead:false};
  projectiles.push(b);window.__r1417shot=b;return {pops:api.stats().thrownPops,room:room.id,live:liveEnemies().length,owner:own.id};});
 await waitGame(p,.4);
 const mid=await p.evaluate(()=>({pops:window.__STORYWORLD_PLAY_R113__.stats().thrownPops,inFlight:projectiles.includes(window.__r1417shot)}));
 ok('B 던진 물체가 옛 지역에서 아직 날고 있음(터지지 않음)',mid.inFlight&&mid.pops===before.pops,{before,mid});
 const other=process.env.ZONE2||'dist01';await go(p,other);await waitGame(p,.6);
 const after=await p.evaluate(()=>({pops:window.__STORYWORLD_PLAY_R113__.stats().thrownPops,room:room.id,stillIn:projectiles.includes(window.__r1417shot)}));
 ok('B 새 지역에서 옛 투척물이 터지지 않음(thrownPops 그대로)',after.room!==before.room&&after.pops===before.pops,{before,after});
 // 새 지역에서 던진 물체는 여전히 한 번 터진다
 await p.evaluate(()=>{const o2=liveEnemies()[0];o2.invincible=99;const b={id:++uid,owner:o2.id,friendly:false,r61Shot:{kind:'prop',token:'r1417b',owner:o2,room,player,path:VFX.burst,hand:{dx:0,dy:0},flight:30,frame:0,height:.5},x:(liveEnemies()[0]||player).x,y:(liveEnemies()[0]||player).y+.01,vx:.02,vy:0,age:0,life:.3,radius:.1,damage:0,hit:new Set(),pierce:0,dead:false};projectiles.push(b);});
 await waitGame(p,.8);const fresh=await p.evaluate(()=>window.__STORYWORLD_PLAY_R113__.stats().thrownPops);
 ok('B 새 지역에서 던진 물체는 그대로 한 번 터짐',fresh===after.pops+1,{after:after.pops,fresh});
 ok('B 페이지 오류 없음',!errs.length,errs);await ctx.close();}

// ---- C) 시야 막힌 원거리 몹(사몽 S-06 원거리형 구역의 실제 몹) ----
if(ONLY.includes('C')){const {ctx,p,errs}=await boot({});
 await p.evaluate(async zone=>{const SM=__STORYWORLD_SAMONG_R103__,i=SM.episodes.findIndex(e=>e.key==='S-06');await SM.go(i,null,{zone});},process.env.CZONE||'sz115-S06-5');
 await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);
 const setup=await p.evaluate(()=>{const api=window.__STORYWORLD_DYS_RANGED_R1210__;
  const mob=room.enemies.find(e=>e.hp>0&&!e.boss&&!e.midboss&&api.roleFor?.(e.name)==='ranged');if(!mob)return {err:'no ranged-role mob',zone:room.id,names:room.enemies.map(e=>e.name).slice(0,12)};
  for(const e of room.enemies)if(e!==mob){e.hp=0;e.spawnState='dead';}
  player.invincible=1e6;auto=false;guide=false;command=null;route=[];keys.clear();joystickVector={x:0,y:0};
  const free=(x,y)=>!blocked(x,y,.35,room);let pick=null;
  // 몹 자리 m, 영웅 자리 q: 4.6칸, 벽에 시야 막힘, 서로 걸어서 닿음. 몹 자리는 지금 몹 둘레에서 고른다.
  outer:for(let rr=0;rr<12;rr+=.5)for(let k=0;k<16;k++){const mx=mob.x+Math.cos(k*Math.PI/8)*rr,my=mob.y+Math.sin(k*Math.PI/8)*rr;if(!free(mx,my))continue;
   for(let a=0;a<24;a++){const px=mx+Math.cos(a*Math.PI/12)*4.6,py=my+Math.sin(a*Math.PI/12)*4.6;if(!free(px,py))continue;
    if(!clearLine({x:mx,y:my},{x:px,y:py})&&(findPath({x:mx,y:my},{x:px,y:py},room,.31)||[]).length){pick={mx,my,px,py};break outer;}}}
  if(!pick)return {err:'no wall-blocked pair',zone:room.id};
  Object.assign(mob,{x:pick.mx,y:pick.my,homeX:pick.mx,homeY:pick.my,attack:null,rangedWindup:0,nav:[],r1214P:null,r1214Close:null});
  room.engaged=true;player.x=pick.px;player.y=pick.py;cam.x=pick.px;cam.y=pick.py;window.__r1417mob=mob;
  return {zone:room.id,name:mob.name,id:mob.id,ai:mob.ai,pick,sees:clearLine(mob,player),role:api.roleFor(mob.name)};});
 console.log('C setup',JSON.stringify(setup));
 if(setup.err){ok('C 장면 준비',false,setup);}else{
  const track=await p.evaluate(async()=>{const A=window.__STORYWORLD_DYS_RANGED_R1210__,e=window.__r1417mob,s0={x:e.x,y:e.y},t0=time,w0=performance.now(),h0=A.inspect().roleStats.holds;let maxMove=0,seenAt=null,path=0,lx=e.x,ly=e.y;
   while(time-t0<15&&performance.now()-w0<600000){await new Promise(r=>setTimeout(r,60));if(modal)closePanel(true);if(e.hp<=0)break;path+=Math.hypot(e.x-lx,e.y-ly);lx=e.x;ly=e.y;maxMove=Math.max(maxMove,Math.hypot(e.x-s0.x,e.y-s0.y));if(seenAt==null&&clearLine(e,player))seenAt=+(time-t0).toFixed(2);}
   const I=A.inspect();return {gameSec:+(time-t0).toFixed(2),maxMove:+maxMove.toFixed(3),path:+path.toFixed(3),seenAt,shots:e.r1210?.count||0,phase:e.r1231?.phase,dist:+Math.hypot(player.x-e.x,player.y-e.y).toFixed(2),
    holds:I.roleStats.holds-h0,errors:I.stats.errors};});
  ok('C 시야 막힌 원거리 몹이 멈추지 않음(15초 안에 시야 확보 또는 사격)',track.seenAt!=null||track.shots>0,track);
  ok('C 오버레이 내부 오류 없음',!track.errors,track.errors);}
 ok('C 페이지 오류 없음',!errs.length,errs);await ctx.close();}
console.log(fail?`FAIL ${fail}${OLD?' (OLD=1: 수정 전 판, 실패가 곧 재현)':''}`:'ALL PASS');await b.close();process.exit(fail?1:0);
