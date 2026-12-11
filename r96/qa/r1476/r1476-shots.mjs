// R1476 테마 재해 8종 + R1476b 새 화산 폭발(땅에서 솟는 마그마 산)·유성우(예전 화산) 실엔진 헤드리스 장면(PC 1280×720 기본 카메라 + 휴대폰 844×390) — GPU·실기기 미검증, 통과 조건 아님(증거 묶음용).
// 테마에 맞는 구역마다 그 구역 보스가 새 재해를 쓰는 장면(예고·터짐·남는 것) + 영웅 상태이상 모습 + 실엔진 혼란(조작 뒤집힘)·자연 돌림 기록.
// 장면마다 0.25초 간격 시간표(그림 종류별 개수/판정 수/상태이상)도 적는다. LOGIMG≠0 이면 줄인 그림(JPEG)을 기록에도 싣는다(@@IMG 이름 … @@END).
import {chromium,boot,go,skip,URL} from '../r444/lib.mjs';import fs from 'node:fs';
const OUT=process.env.OUT||'/tmp/r1476-shots';fs.mkdirSync(OUT,{recursive:true});const LOGIMG=process.env.LOGIMG!=='0';
// 재해가 '도는 함수' 시작 = 시전 + 1초. 장면 시각은 시전 뒤 초. free: 다른 적을 건드리지 않는다(구역 대본이 시전자를 함께 지우는지 가리기)
// 종류 셋째 칸: side = 그 시각에 영웅이 옆으로 비켜 선다(산이 솟는 걸 보고 나오는 모습), tag = 영웅이 그대로 서 있는 장면(산에 가려도 영웅이 비쳐 보이는지). 구역 셋째 칸 rot = 보스 스스로 고르는 순서 기록 횟수
const PLAN=[['ep1a08',[['filth',[1.6,2.3,3.4,5]],['plague',[1.6,2.7,3.6,4.6]]]],
 ['dist06',[['volcano',[1.5,2.2,2.7,3.3,3.7,4.7,6.5,7.9],{side:1.35}],['volcano',[2.3,3.3],{tag:'stay'}],['meteor',[1.7,2.4,3.3]]],{rot:5}],['ep1b07',[['volcano',[2.2,3.3,4.7],{side:1.35}]]],['last303',[['confuse',[1.7,2.3,3]],['mirage',[1.6,2.1,2.35]],['dread',[1.5,3.3,4.9,5.05]]]],
 ['kair05',[['timeslip',[2.3,3.2,4.2],{side:2.0}]]],['u201',[['overload',[1.75,2,3,3.25]]]],['cult04',[['brand',[2.4,3.5,3.75,4.3,5.45]]]],['cult01',[['brand',[2.4,3.75,4.5]]],{free:true}]];
const MOBT={volcano:[2.2,3.3,6.5]};/* 휴대폰 장면을 여러 순간 찍는 종류 */
const CROP=new Set(['volcano@2.2','volcano@3.3','volcano@6.5','volcano-stay@3.3','meteor@2.4','filth@2.3','plague@2.7','confuse@2.3','mirage@2.1','dread@4.9','timeslip@3.2','overload@2','brand@3.75']);
const ONLY=(process.env.ZONES||'').split(',').filter(Boolean);
const res=[],errs=[];const b=await chromium.launch();let {p,ctx}=await boot(b,{vp:{width:1280,height:720}});p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
const save=()=>fs.writeFileSync(`${OUT}/r1476-shots.json`,JSON.stringify({res,errs},null,1));
// 실시간 프레임이 게임 시간을 넘기지 못하게 막는다(닫힘) — 장면 시각이 정확히 맞도록. 구역 이동 때만 연다.
const gate=closed=>p.evaluate(closed=>{if(!window.__rt){window.__rt=tick;tick=function(...a){if(window.__closed&&!window.__manual)return;return window.__rt.apply(this,a);};}window.__closed=closed;},closed);
const until=async t=>{for(let g=0;g<400;g++){const done=await p.evaluate(t=>{window.__manual=true;try{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);for(let i=0;i<90&&time<t-1e-6;i++)tick(1/60);}finally{window.__manual=false;}return time>=t-1e-6;},t);if(done)break;}};
const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(time)))));
/* R1476d: 재해를 걸기 전에 그 재해 그림(칠한 판·물들인 조각)을 다 굽는다 — 느린 휴대폰 장면에서 굽기 전 그림이 찍히던 것을 막는다(시간 제한 있음, 못 끝내도 그대로 진행하고 기록) */
const warm=async k=>{let q=-1;try{await p.evaluate(k=>window.__STORYWORLD_DISASTER_R330__.prep(k),k);for(let i=0;i<160;i++){q=await p.evaluate(()=>{window.__manual=true;try{tick(1/60);}finally{window.__manual=false;}return window.__STORYWORLD_DISASTER_R330__.inspect().paint.queue;});if(q===0)break;await p.waitForTimeout(50);}}catch(e){res.push({warmFail:k+':'+String(e).slice(0,120)});}return q;};
const prep=(stub=true,free=false)=>p.evaluate(([stub,free])=>{const e=room.enemies.find(x=>x.boss&&x.hp>0)||room.enemies.find(x=>x.midboss&&x.hp>0)||room.enemies.find(x=>x.hp>0);if(!e)return null;window.__e=e;
 room.engaged=true;e.spawnState='active';e.hp=e.maxHp=1e7;if(stub)hurt=()=>'hit';else{player.maxHp=Math.max(player.maxHp||0,1e7);player.hp=player.maxHp;}e.x=player.x+3.4;e.y=player.y-1.4;e.speed=0;e.r330Next=1e9;if(!free)for(const m of room.enemies)if(m!==e)m.hp=0;
 try{window.__STORYWORLD_BOSS_SKILL_MIX_R1465__?.register?.(e.nativeId||e.id,{cd:999,counted:true});}catch(_){}try{window.__STORYWORLD_BOSS_ARENA_R431__.set({black:false});}catch(_){}try{window.__STORYWORLD_THEME_FX_R430__.set({skill:false});}catch(_){}try{window.__STORYWORLD_BOSS_METEOR_R241__.set(false);}catch(_){}
 const D=window.__STORYWORLD_DISASTER_R330__;return {id:e.nativeId||e.id,name:e.name,boss:!!e.boss,own:D.kindOf(e),second:D.secondOf(e),themes:D.themesOf(e),themed:D.themed(e),rev:D.revision,enemies:room.enemies.length};},[stub,free]);
const info=()=>p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__,i=D.inspect();const ban=document.querySelector('.r1468-banner');return {time:+time.toFixed(2),zoom:typeof zoom==='number'?zoom:null,omen:D.omen(),banner:ban?ban.textContent:null,errors:i.stats.errors,lastError:i.lastError,fx:i.fx,haz:hazards.filter(h=>h.r330).length,status:D.statusOf(player),sheets:i.stats.sheets||0/* 정식 시트로 그린 횟수(화산 산·덩이가 정식 그림으로 나왔는지) */,paints:i.stats.paints||0,paint:i.paint||null/* R1476c 칠한 시트 판: 그린 횟수·구운 그림 */,misses:(()=>{try{const q=window.__STORYWORLD_FX_SPRITES_R106__.inspect();return q.misses??null;}catch(_){return null;}})()/* 색 조각이 준비 안 돼 못 그린 횟수(휴대폰 화면에서 그림이 빠졌는지) */};});
// 시간표 한 칸: 시각:그림(종류×개수)/판정 수/상태이상/시전자 살아 있음·취소된 대기 수
const cell=dt=>p.evaluate(dt=>{const D=window.__STORYWORLD_DISASTER_R330__,i=D.inspect(),e=window.__e;const f=Object.entries(i.fxBy||{}).map(([k,n])=>k+(n>1?'×'+n:'')).join('+')||'-';return dt+':'+f+'/h'+hazards.filter(h=>h.r330).length+'/'+(D.statusOf(player).join('+')||'-')+'/'+(e&&e.hp>0&&room.enemies.includes(e)?'e':'E!')+(i.stats.cancelled||0)+'q'+i.queued;},dt);
const sidestep=()=>p.evaluate(()=>{for(const [dx,dy] of [[-2.4,1.3],[2.4,-1.3],[-1.3,-2.4],[1.3,2.4],[-2.6,0],[0,2.6]]){let free=true;try{free=!blocked(player.x+dx,player.y+dy,.3,room);}catch(_){}if(free){player.x+=dx;player.y+=dy;return [dx,dy];}}return null;});
// 실엔진 돌림: 보스가 스스로 고르는 재해(종류 지정 없이)를 14초 간격으로 n 번 쓰게 하고 순서와 오류 수를 적는다
const rotate=async(zone,n)=>{try{await p.evaluate(()=>{window.__e.r1468N=0;});const order=[];for(let i=0;i<n;i++){const r=await p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__,e=window.__e;e.hp=e.maxHp;e.r330Next=1e9;e.x=player.x+3.4;e.y=player.y-1.4;const b={...D.inspect().stats.byKind};D.cast(e);const a=D.inspect().stats.byKind;return {t:time,k:Object.keys(a).find(k=>a[k]>(b[k]||0))};});order.push(r.k);await until(r.t+14);}
  const after=await p.evaluate(()=>{const i=window.__STORYWORLD_DISASTER_R330__.inspect();return {errors:i.stats.errors,lastError:i.lastError,hp:player.hp>0,fx:i.fx,queued:i.queued};});res.push({rotation:{zone,order,after}});save();}catch(e){res.push({rotationFail:String(e).slice(0,200)});save();}};
// 줄인 그림을 기록에 싣는다(증거 묶음 내려받기가 막힌 곳에서도 볼 수 있게). 게임 쪽은 건드리지 않고 그림만 줄인다.
const emit=async(name,buf,o)=>{if(!LOGIMG)return;try{const b64=await p.evaluate(async({b,o})=>{const img=new Image();img.src='data:image/png;base64,'+b;await img.decode();const c=document.createElement('canvas');const sx=o.x||0,sy=o.y||0,sw=o.sw||img.width,sh=o.sh||img.height;c.width=o.w||sw;c.height=o.h||sh;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,sx,sy,sw,sh,0,0,c.width,c.height);return c.toDataURL('image/jpeg',o.q||.6).split(',')[1];},{b:buf.toString('base64'),o});
  console.log(`@@IMG ${name} ${b64.length}`);for(let i=0;i<b64.length;i+=2000)console.log('@@'+b64.slice(i,i+2000));console.log(`@@END ${name}`);}catch(e){console.log('@@IMGFAIL '+name+' '+String(e).slice(0,160));}};
// 심사는 실제 게임 카메라(기본 줌)에서: 전체 화면 줄인 그림 + 영웅 둘레 1:1 조각. WHEEL=n 이면 n 번 멀리(전체 모양 보기용)
const HALF={w:640,h:360,q:.6},NEAR={x:240,y:100,sw:800,sh:520,q:.74};const WHEEL=+(process.env.WHEEL||0);
await p.mouse.move(640,360);for(let i=0;i<WHEEL;i++){await p.mouse.wheel(0,400);await p.waitForTimeout(60);}
let first=true;
for(const [zone,kinds,opt] of PLAN){if(ONLY.length&&!ONLY.includes(zone))continue;let who=null;const free=!!(opt&&opt.free);
 try{await gate(false);await go(p,zone);await gate(true);
  if(first){/* 실엔진 피격 → 상태이상: 엔진의 진짜 hurt 로 혼란 소용돌이를 맞아 본다(치트·자동 방어로 무적이면 안 붙는다 — 기록만) */
   try{await prep(false);const r0=await p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__;D.clearStatus(player);D.cast(window.__e,'confuse');return {t0:time,hp:player.hp,afflicted:D.inspect().stats.afflicted||0};});await until(r0.t0+2.45);
    const r1=await p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__;return {hp:player.hp,status:D.statusOf(player),afflicted:D.inspect().stats.afflicted||0,inv:player.invincible,errors:D.inspect().stats.errors};});
    res.push({realHit:{hpLost:+(r0.hp-r1.hp).toFixed(1),status:r1.status,afflicted:r1.afflicted-r0.afflicted,errors:r1.errors,inv:r1.inv??null/* 무적이었으면(자동 방어·회피) 안 맞은 까닭이 기록에 남는다 */}});save();await p.evaluate(()=>window.__STORYWORLD_DISASTER_R330__.clearStatus(player));await until(r0.t0+8.5);}catch(e){res.push({realHitFail:String(e).slice(0,200)});save();}}
  who=await prep(true,free);}catch(e){res.push({zone,fail:String(e).slice(0,200)});save();try{await gate(true);who=await prep(true,free);}catch(_){}}
 if(!who){res.push({zone,fail:'no enemy'});save();continue;}res.push({zone,who});save();
 try{await settle();await emit(`${zone}-before`,await p.screenshot({path:`${OUT}/${zone}-before.png`}),HALF);}catch(e){res.push({zone,beforeFail:String(e).slice(0,160)});}
 for(const [k,times,ko] of kinds){const tag=ko&&ko.tag?'-'+ko.tag:'',long=k==='volcano';try{const wq=await warm(k);if(wq)res.push({warmQueue:{k,left:wq}});const t0=await p.evaluate(k=>{const e=window.__e;e.hp=e.maxHp;e.r330Next=1e9;e.x=player.x+3.4;e.y=player.y-1.4;window.__STORYWORLD_DISASTER_R330__.cast(e,k);return time;},k);
   const ev=[];for(let q=2;q<=(long?38:28);q++)ev.push([q*.25,0]);for(const dt of times)ev.push([dt,1]);if(ko&&ko.side)ev.push([ko.side,2]);ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const tl=[];
   for(const [dt,shot] of ev){await until(t0+dt);if(shot===2){res.push({zone,k,side:await sidestep()});continue;}if(!shot){tl.push(await cell(dt));continue;}await settle();const name=`${zone}-${k}${tag}-${String(dt).replace('.','_')}`;const buf=await p.screenshot({path:`${OUT}/${name}.png`});
    await emit(name,buf,HALF);if(CROP.has(k+tag+'@'+dt)&&zone!=='cult01')await emit(name+'-near',buf,NEAR);res.push({zone,k:k+tag,dt,...await info()});save();}
   res.push({zone,k:k+tag,timeline:tl.join(' ')});save();await until(t0+(long?10.5:8.5));await settle();}catch(e){res.push({zone,k:k+tag,fail:String(e).slice(0,200)});save();}}
 if(opt&&opt.rot)await rotate(zone,opt.rot);
 if(first){first=false;/* 병동 구역에서 한 번: 영웅 상태이상 여덟 가지 모습 + 실엔진 혼란 */
  try{for(const st of['filth','plague','confuse','mirage','dread','slip','jolt','hex']){await p.evaluate(st=>{const D=window.__STORYWORLD_DISASTER_R330__;D.clearStatus(player);D.give(st,10);},st);const t=await p.evaluate(()=>time);await until(t+(st==='mirage'?2.2:.5));await settle();
    const buf=await p.screenshot({path:`${OUT}/status-${st}.png`,clip:{x:340,y:110,width:600,height:440}});await emit('status-'+st,buf,{x:60,y:40,sw:480,sh:360,q:.72});res.push({status:st,...await info()});save();}
   await p.evaluate(()=>window.__STORYWORLD_DISASTER_R330__.clearStatus(player));await until((await p.evaluate(()=>time))+6);
   // 실엔진 혼란: 같은 자리에서 방향키 넷을 차례로 — 혼란 중 한 키의 걸음이 평소 반대 키의 걸음과 같은지(벽이 있어도 같은 자리·같은 입력이면 같아야 한다)
   const walk=(key,conf)=>p.evaluate(async([conf,S])=>{const D=window.__STORYWORLD_DISASTER_R330__;player.x=S.x;player.y=S.y;D.clearStatus(player);if(conf)D.give('confuse',10);window.__manual=true;try{for(let i=0;i<12;i++)tick(1/60);}finally{window.__manual=false;}const r=[+(player.x-S.x).toFixed(3),+(player.y-S.y).toFixed(3)];D.clearStatus(player);return r;},[conf,S]);
   const S=await p.evaluate(()=>{for(const m of room.enemies)if(m!==window.__e)m.hp=0;window.__e.x=player.x+30;window.__e.y=player.y;return {x:player.x,y:player.y};});await p.locator('canvas').first().focus().catch(()=>{});const cw={};
   for(const key of['ArrowRight','ArrowLeft','ArrowUp','ArrowDown']){await p.keyboard.down(key);const plain=await walk(key,false),flipped=await walk(key,true);const keysNow=await p.evaluate(()=>[...keys].filter(k=>/^Arrow/.test(k)));await p.keyboard.up(key);cw[key]={plain,flipped,keysNow};}
   const opp={ArrowRight:'ArrowLeft',ArrowLeft:'ArrowRight',ArrowUp:'ArrowDown',ArrowDown:'ArrowUp'};const same=Object.keys(opp).map(k=>Math.hypot(cw[k].flipped[0]-cw[opp[k]].plain[0],cw[k].flipped[1]-cw[opp[k]].plain[1])<.02);
   res.push({confuseWalk:{...cw,flippedEqualsOppositePlain:same,flips:await p.evaluate(()=>window.__STORYWORLD_DISASTER_R330__.inspect().stats.flips)}});save();await p.evaluate(S=>{player.x=S.x;player.y=S.y;},S);}catch(e){res.push({statusFail:String(e).slice(0,200)});save();}
  await rotate(zone,6);}}
// ---- 휴대폰 화면(844×390 가로, 터치) — 종류마다 대표 순간 한 장 + 혼란 상태 한 장. 실패해도 PC 기록은 남는다 ----
if(process.env.MOBILE!=='0'){try{await ctx.close();ctx=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});p=await ctx.newPage();p.on('pageerror',e=>errs.push('m:'+String(e).slice(0,300)));
  await p.goto(URL);await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip(p);
  await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip(p);
  const MOB={w:844,h:390,q:.72};let mfirst=true;
  for(const [zone,kinds,opt] of PLAN){if(ONLY.length&&!ONLY.includes(zone))continue;if(opt&&opt.free)continue;
   try{await gate(false);await go(p,zone);await gate(true);const who=await prep(true,false);if(!who){res.push({mobile:zone,fail:'no enemy'});save();continue;}
    for(const [k,times,ko] of kinds){if(ko&&ko.tag)continue;const mts=(MOBT[k]||[times.find(t=>CROP.has(k+'@'+t))]).filter(t=>t!=null&&times.includes(t));if(!mts.length)continue;
     {const wq=await warm(k);if(wq)res.push({warmQueue:{k,left:wq,mobile:true}});}
     const t0=await p.evaluate(k=>{const e=window.__e;e.hp=e.maxHp;e.r330Next=1e9;e.x=player.x+3.4;e.y=player.y-1.4;window.__STORYWORLD_DISASTER_R330__.cast(e,k);return time;},k);
     if(ko&&ko.side){await until(t0+ko.side);await sidestep();}
     for(const dt of mts){await until(t0+dt);await settle();const name=`m-${zone}-${k}-${String(dt).replace('.','_')}`;await emit(name,await p.screenshot({path:`${OUT}/${name}.png`}),MOB);res.push({mobile:zone,k,dt,...await info()});save();}
     await until(t0+(k==='volcano'?10.5:8.5));await settle();}
    if(mfirst){mfirst=false;await p.evaluate(()=>{const D=window.__STORYWORLD_DISASTER_R330__;D.clearStatus(player);D.give('confuse',10);});const t=await p.evaluate(()=>time);await until(t+.5);await settle();
     await emit('m-status-confuse',await p.screenshot({path:`${OUT}/m-status-confuse.png`}),MOB);res.push({mobile:'status-confuse',...await info()});save();await p.evaluate(()=>window.__STORYWORLD_DISASTER_R330__.clearStatus(player));}
   }catch(e){res.push({mobile:zone,fail:String(e).slice(0,200)});save();}}
 }catch(e){res.push({mobileFail:String(e).slice(0,240)});save();}}
await ctx.close();await b.close();save();{const j=Buffer.from(JSON.stringify({res,errs}),'utf8').toString('base64');console.log(`@@IMG r1476-shots.json ${j.length}`);for(let i=0;i<j.length;i+=2000)console.log('@@'+j.slice(i,i+2000));console.log('@@END r1476-shots.json');}
