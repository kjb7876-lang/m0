// R1430 본진 방어전 멀티(2명) 헤드리스 검사 — 사용자 2026-12-07 07:57Z "본진 방어전은 기본 무한생존모드인거고 … 멀티도되고".
//  브라우저 두 개(방장·친구)가 진짜 중계 서버 코드(옛 R62 고정본 = 지금 Render 에 떠 있는 판, 그리고 리포 최신)로 '무한 생존 함께 시작' →
//  둥지·문·물결이 손님 화면에 맞는지, 일기토에 함께 들어가고(같은 지역 이름 본진↔일기토 다시 불러오기 포함) 손님 '돌아가기'·모두 쓰러짐·승리 보상까지 본다.
// 실행: relay 에서 npm ci, 빌드한 site 를 올린 뒤  node r96/qa/r1430/r1430-coop-browser.mjs   (BASE=… , KINDS=legacy,current)
// 헤드리스 소프트웨어 렌더링 검사다. 실기기·GPU·사람 여럿의 자연 플레이·3~4명·실제 Render 서버는 따로(미검증)다.
import {createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const BASE=process.env.BASE||'http://127.0.0.1:4410/m0/',KINDS=(process.env.KINDS||'legacy,current').split(',');
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(c)console.log('PASS',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,900));}};
const mods={legacy:await import(pathToFileURL(path.join(ROOT,'relay/test/fixtures/server-r62.mjs')).href),current:await import(pathToFileURL(path.join(ROOT,'relay/server.mjs')).href)};
const browser=await chromium.launch({args:['--disable-dev-shm-usage']});
async function page(tag){const ctx=await browser.newContext({viewport:{width:640,height:400}});await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});const p=await ctx.newPage();p.errors=[];p.on('pageerror',e=>p.errors.push(String(e.stack||e.message).slice(0,300)));
 await p.goto(BASE,{timeout:180000});await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&!!document.getElementById('coopCreate62'),null,{timeout:240000});
 await p.evaluate(()=>{try{settings.sound=false;settings.music=false;settings.narration=false;}catch(_){}});p.tag=tag;return p;}
async function openCoop(p,id){await p.evaluate(()=>{const d=document.querySelector('details.r1015TitleMore');if(d)d.open=true;});await p.click(id);}
const view=p=>p.evaluate(()=>{const W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__,Z=window.__STORYWORLD_SURVIVAL_R600__,M=window.__STORYWORLD_SURVIVAL_COOP_R1149__,live=e=>e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead';let s=null,z=null;try{s=W.state();}catch(_){}try{z=Z.state();}catch(_){}
 const R=id=>{const el=document.getElementById(id);if(!el)return null;const cs=getComputedStyle(el);if(cs.display==='none')return null;const r=el.getBoundingClientRect();return r.width>0?[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]:null;};
 return {zone:typeof zone!=='undefined'?zone:null,here:!!Z?.here?.(),duel:(()=>{try{return room.survivalR600.duelR1430===true;}catch(_){return null;}})(),arena:(()=>{try{const a=room.survivalR600.arena;return [a.x0,a.y0,a.x1,a.y1];}catch(_){return null;}})(),
  props:(()=>{try{return room.props.filter(q=>q.r1430).map(q=>q.r1430+':'+q.r1430Side+':'+q.x.toFixed(1)+','+q.y.toFixed(1)).sort();}catch(_){return null;}})(),core:(()=>{try{return room.props.some(q=>q.r600CoreProp);}catch(_){return null;}})(),
  mobs:(()=>{try{return room.enemies.filter(live).length;}catch(_){return -1;}})(),bosses:(()=>{try{return room.enemies.filter(e=>live(e)&&e.boss).map(e=>[e.name,Math.round(e.maxHp)]);}catch(_){return [];}})(),
  s,over:z?.over,i:z?.i,lv:z?.lv,coreHp:z?Math.round(z.core.hp):null,hud:document.querySelector('#r600Hud .s')?.textContent||'',hudOn:!!R('r600Hud'),base:R('r1430Base'),baseText:document.querySelector('#r1430Base .t')?.textContent||'',btn:R('r1430Return'),dir:R('r1430Dir'),
  mp:M?.inspect?.()||null,we:W?.inspect?.().stats,wl:W?.inspect?.().lastError,ze:Z?.inspect?.().stats.errors,zl:Z?.inspect?.().lastError,wal:(()=>{try{return window.__STORYWORLD_HERO_DEFENSE_R720__.mpPublic().w;}catch(_){return null;}})()};});
async function until(p,fn,arg,ms,label){try{await p.waitForFunction(fn,arg,{timeout:ms,polling:250});return true;}catch(_){console.log('  (기다림 끝)',label,JSON.stringify(await view(p)).slice(0,900));return false;}}
// 방장 쪽 도우미: 게임 시간을 직접 돌린다(강화 창은 첫 카드, 살아 있는 사람 체력 유지).
const HELP=()=>{const CS=()=>window.__STORYWORLD_COOP_SIM_R62__;window.__q={heal:true,run:async(secs,each)=>{const t0=time,T0=performance.now();let k=0;while(time-t0<secs&&performance.now()-T0<150000){if(modal){const bt=document.getElementById('r600Pick0');if(bt){bt.click();await new Promise(r=>setTimeout(r,0));continue;}try{closePanel(true);}catch(_){}}
   if(each)each();if(window.__q.heal)for(const p of CS().players())if(p.hp>0)CS().withPlayer(p,()=>{p.hp=maxHP();});tick(1/30);if(++k%5===0)await new Promise(r=>setTimeout(r,0));}return time-t0;},
  live:e=>e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead',W:()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__,Z:()=>window.__STORYWORLD_SURVIVAL_R600__,actor:id=>CS().players().find(p=>p.coopIdR62===id),
  stand:async id=>{const q=window.__q,W=q.W(),s=W.state(),a=q.actor(id),t0=time;while(time-t0<4&&!W.state().busy&&room.survivalR600.duelR1430!==true)await q.run(.1,()=>{a.x=s.portal.x;a.y=s.portal.y;});}};};
const settle=async(h,g,duel,label)=>{const a=await until(h,d=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;return Z.here()&&!loading&&Z.state().ready&&!window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state().busy&&(room.survivalR600.duelR1430===true)===d;},duel,180000,label+' host');
 const b=await until(g,d=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;return Z.here()&&!loading&&Z.state().ready&&(room.survivalR600.duelR1430===true)===d&&window.__STORYWORLD_COOP_CLIENT_R62__.inspect().phase==='playing';},duel,180000,label+' guest');return a&&b;};
async function run(kind){const T=`[${kind}] `;
 const relay=mods[kind].createRelay({production:false});const addr=await relay.listen(0,'127.0.0.1');const endpoint=`ws://127.0.0.1:${addr.port}/ws`;
 const host=await page('host'),guest=await page('guest');
 try{
  await openCoop(host,'#coopCreate62');await host.waitForSelector('#coopRelay62');await host.fill('#coopRelay62',endpoint);await host.fill('#coopNick62','방장');await host.click('#coopConnect62');
  if(!await until(host,()=>{const c=window.__STORYWORLD_COOP_CLIENT_R62__.inspect();return c.status==='connected'&&c.role==='host'&&!!c.code;},null,30000,'host connect')){ok(false,T+'방장 방 만들기');return;}
  const code=await host.evaluate(()=>window.__STORYWORLD_COOP_CLIENT_R62__.inspect().code);
  await openCoop(guest,'#coopJoin62');await guest.waitForSelector('#coopCode62');await guest.fill('#coopCode62',code);await guest.fill('#coopRelay62',endpoint);await guest.fill('#coopNick62','친구');await guest.selectOption('#coopHero62','seoha');await guest.click('#coopConnect62');
  if(!await until(guest,()=>{const c=window.__STORYWORLD_COOP_CLIENT_R62__.inspect();return c.status==='connected'&&c.role==='guest';},null,30000,'guest join')){ok(false,T+'친구 참가');return;}
  await guest.waitForSelector('#coopReady62:not([disabled])',{timeout:60000});await guest.click('#coopReady62');
  await host.waitForSelector('#svCoop1149Start:not([disabled])',{timeout:60000});await host.selectOption('#svCoop1149Diff','easy');await host.click('#svCoop1149Start');
  const play=await settle(host,guest,false,'start');ok(play,T+'함께 시작 → 둘 다 생존 무대');if(!play)return;
  await host.evaluate(HELP);const gid=await guest.evaluate(()=>window.__STORYWORLD_COOP_CLIENT_R62__.inspect().selfId),hid=await host.evaluate(()=>window.__STORYWORLD_COOP_CLIENT_R62__.inspect().selfId);
  // 1. 본진: 방장이 돌리고 손님은 같은 자리에 둥지·문을 받아 그린다
  await host.evaluate(async()=>{await window.__q.run(2);});
  let h=await view(host);ok(h.s.run===true&&h.s.nests.length===4&&h.props.length===5,T+'방장: 멀티에서도 본진 방어전(둥지 4·문 1)',[h.s.run,h.props]);
  ok(await until(guest,()=>{const s=window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state();return s.guest===true&&room.props.filter(q=>q.r1430).length===5;},null,30000,'guest props'),T+'손님: 본진 상태를 받아 둥지·문을 놓음');
  let g=await view(guest);ok(JSON.stringify(g.props)===JSON.stringify(h.props)&&JSON.stringify(g.arena)===JSON.stringify(h.arena),T+'둥지·문 자리와 경기장이 방장과 같음',[h.props,g.props]);
  ok(/본진 방어/.test(g.hud)&&/물결 \d+/.test(g.hud)&&/둥지 4\/4/.test(g.hud),T+'손님 안내 줄: '+g.hud);
  const gd=await guest.evaluate(async()=>{const W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__,raf=()=>new Promise(r=>requestAnimationFrame(r));await raf();const d0=W.inspect().stats.draws;let fr=0;const T0=performance.now();while(fr<6&&performance.now()-T0<20000){await raf();fr++;}return (W.inspect().stats.draws-d0)/Math.max(1,fr);});
  ok(gd>=1,T+'손님 화면에 둥지 그림이 그려짐(프레임당 '+gd.toFixed(2)+'번)');
  // 2. 물결 몹: 둥지에서 나와 코어로, 체력은 인원수(2) 배, 손님 화면에도 보임
  await host.evaluate(async()=>{const q=window.__q;const t0=time;while(time-t0<25&&room.enemies.filter(e=>e.r1430Wave&&q.live(e)).length<3)await q.run(.5);});
  const mh=await host.evaluate(()=>{const q=window.__q,rows=room.enemies.filter(e=>e.r1430Wave&&q.live(e)&&!e.r600Elite&&!e.r600Boss);return {n:rows.length,scales:[...new Set(rows.map(e=>e.r1149Scale))],ratio:rows.map(e=>e.maxHp/e.r1149BaseHp).slice(0,4),replicas:room.enemies.filter(e=>e.coopReplicaR62).length,nest:room.enemies.filter(e=>e.r1430Nest&&q.live(e)).map(e=>e.r1149Scale)};});
  ok(mh.n>=3&&mh.replicas===0&&mh.scales.length===1&&mh.scales[0]===2&&mh.ratio.every(r=>Math.abs(r-2)<.02),T+'물결 몹이 나오고 체력 = 혼자 값 × 2(복제 몹 없음)',mh);ok(mh.nest.length===4,T+'둥지지기 넷',mh.nest);
  ok(await until(guest,()=>room.enemies.filter(e=>e.hp>0).length>=5,null,60000,'guest mobs'),T+'손님 화면에도 물결 몹·둥지지기가 보임');
  // 3. 둥지 부수기 → 손님 쪽 둥지 꺼짐 + 두 사람 지갑에 같은 보상
  const w0=(await view(host)).wal;
  const nb=await host.evaluate(async()=>{const q=window.__q,W=q.W(),e=room.enemies.find(v=>v.r1430Nest==='E'&&q.live(v));const t0=time;while(time-t0<25&&q.live(e))await q.run(.25,()=>{hitEnemy(e,1e9,{kind:'qa'});});await q.run(1);const s=W.state();return {secs:time-t0,up:s.nests.find(v=>v.side==='E').up,downUntil:s.nests.find(v=>v.side==='E').downUntil};});
  ok(nb.up===false&&nb.downUntil>0&&nb.secs>=5,T+'방장: 동 둥지를 '+nb.secs.toFixed(1)+'초 걸려 무너뜨림(초당 12% 잠금)',nb);
  ok(await until(guest,d=>{const n=window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state().nests.find(v=>v.side==='E');return n.up===false&&n.downUntil===d;},nb.downUntil,30000,'guest nest'),T+'손님: 동 둥지가 꺼진 것으로 받음');
  const w1=(await view(host)).wal;const gain=id=>w1&&w0&&w1[id]&&w0[id]?(w1[id].crystals??w1[id].c??0)-(w0[id].crystals??w0[id].c??0):null;
  ok(gain(hid)>=12&&gain(gid)>=12,T+'둥지 보상(+12)이 두 사람 지갑에 모두',[w0,w1]);
  // 4. 문: 7물결 뒤 열림이 손님에게 전해지고, 손님이 문에 들어서면 함께 일기토 방으로(본진과 같은 지역 이름 dist00 → 다시 불러오기)
  await host.evaluate(async()=>{window.__q.W().qa.done(7);await window.__q.run(.6);});
  ok(await until(guest,()=>{const s=window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state();return s.portal.open===true&&s.portal.name==='뿌리의 문지기';},null,30000,'guest portal'),T+'손님: 동쪽 문 열림·첫 보스 이름');
  const baseArena=(await view(host)).arena,baseZone=(await view(host)).zone;
  await host.evaluate(async id=>{await window.__q.stand(id);},gid);
  ok(await settle(host,guest,true,'duel'),T+'손님이 문에 들어서자 둘 다 일기토 방으로');
  await host.evaluate(async()=>{await window.__q.run(2);});h=await view(host);
  ok(await until(guest,()=>{const s=window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state();return !!s.duel&&s.duel.state==='in'&&room.enemies.filter(e=>e.hp>0&&e.boss).length===1;},null,60000,'guest duel'),T+'손님: 일기토 상태·보스 한 명이 보임');g=await view(guest);
  ok(h.duel&&g.duel&&h.zone===g.zone&&h.zone===baseZone&&JSON.stringify(h.arena)===JSON.stringify(g.arena)&&(h.arena[2]-h.arena[0])<=28,T+'같은 작은 방(본진과 같은 지역 이름 '+h.zone+')',[h.arena,g.arena,h.zone,g.zone]);
  ok((g.mp?.stats?.forced||0)>=1,T+'손님이 같은 지역 이름의 방을 다시 불러옴(forced '+(g.mp?.stats?.forced||0)+')');
  ok(h.bosses.length===1&&h.mobs===1&&!h.core&&!g.core&&g.props.length===0,T+'일기토 방: 보스 한 명, 코어·둥지 없음',[h.bosses,h.mobs,g.props]);
  const bs=await host.evaluate(()=>{const e=room.enemies.find(v=>v.boss&&v.hp>0);return {scale:e.r1149Scale,ratio:e.maxHp/e.r1149BaseHp};});ok(bs.scale===2&&Math.abs(bs.ratio-2)<.02,T+'일기토 보스 체력 = 혼자 값 × 2',bs);
  ok(!!g.base&&/본진 · 코어 \d+% · 남은 적 \d+ · 물결 \d+/.test(g.baseText)&&!g.hudOn&&!!g.btn,T+'손님 본진 상태 막대: '+g.baseText,[g.base,g.hudOn,g.btn]);
  // 5. 보스를 깎고 손님이 '돌아가기' → 둘 다 본진, 보스 체력 유지, 경기장은 원래 크기
  await host.evaluate(async()=>{const q=window.__q,e=room.enemies.find(v=>v.boss&&v.hp>0);await q.run(3,()=>{hitEnemy(e,1e9,{kind:'qa'});});});
  await guest.click('#r1430Return',{timeout:8000}).catch(()=>{});await host.evaluate(async()=>{await window.__q.run(.6);});
  ok(await settle(host,guest,false,'back'),T+'손님이 돌아가기를 누르자 둘 다 본진으로');await host.evaluate(async()=>{await window.__q.run(1.5);});h=await view(host);
  ok(await until(guest,()=>room.props.filter(q=>q.r1430).length===5&&!window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state().duel,null,30000,'guest back props'),T+'손님: 본진 둥지·문이 다시 놓임');g=await view(guest);
  ok(JSON.stringify(h.arena)===JSON.stringify(baseArena)&&JSON.stringify(g.arena)===JSON.stringify(baseArena),T+'돌아온 본진 경기장이 원래 크기 그대로(같은 지역 이름 일기토 뒤)',[baseArena,h.arena,g.arena]);
  ok(h.s.keep&&h.s.keep[0]>0&&h.s.keep[0]<.95&&(h.we.guestBacks||0)===1,T+'보스는 남은 체력 '+Math.round((h.s.keep?.[0]||0)*100)+'% 로 기다림 · 손님 명령 1번',[h.s.keep,h.we]);
  ok(!!g.hudOn&&!g.base,T+'손님: 돌아오면 상태 막대가 사라지고 안내 줄이 다시 보임');
  // 6. 다시 들어가 모두 쓰러짐 → 판이 끝나지 않고 본진으로, 협동 부활로 다시 일어남
  await host.evaluate(async id=>{await window.__q.stand(id);},hid);ok(await settle(host,guest,true,'duel2'),T+'방장이 문에 들어서도 함께 입장');
  await host.evaluate(async()=>{const q=window.__q,CS=window.__STORYWORLD_COOP_SIM_R62__;await q.run(1);q.heal=false;for(const p of CS.players())CS.withPlayer(p,()=>{p.hp=0;showDeath();});await q.run(.5);});
  ok(await settle(host,guest,false,'lost'),T+'모두 쓰러지면 둘 다 본진으로 돌아옴');
  const rv=await host.evaluate(async()=>{const q=window.__q,CS=window.__STORYWORLD_COOP_SIM_R62__,Z=q.Z();const t0=time;while(time-t0<14&&CS.players().some(p=>!(p.hp>0))&&!Z.state().over)await q.run(.5);q.heal=true;await q.run(1);return {over:Z.state().over,alive:CS.players().filter(p=>p.hp>0).length,secs:time-t0,losses:q.W().inspect().stats.losses,keep:q.W().state().keep};});
  ok(rv.over===false&&rv.alive===2&&rv.losses===1,T+'판은 이어지고 두 사람 모두 다시 일어남('+rv.secs.toFixed(1)+'초)',rv);ok(rv.keep[0]===undefined,T+'쓰러지면 보스는 체력을 되찾음',rv.keep);
  // 7. 다시 들어가 처치 → 본진으로, 다음 보스·두 사람 보상 +40
  const w2=(await view(host)).wal;await host.evaluate(async id=>{await window.__q.stand(id);},hid);ok(await settle(host,guest,true,'duel3'),T+'세 번째 입장');
  const win=await host.evaluate(async()=>{const q=window.__q,e=room.enemies.find(v=>v.boss&&v.hp>0);const t0=time;while(time-t0<40&&q.live(e))await q.run(.25,()=>{hitEnemy(e,1e9,{kind:'qa'});});await q.run(.5);return {secs:time-t0,state:q.W().state().duel?.state};});
  ok(win.secs>=15&&win.state==='won',T+'보스 처치에 '+win.secs.toFixed(1)+'초(초당 6% 잠금) → 승리',win);
  await host.evaluate(async()=>{await window.__q.run(3);});ok(await settle(host,guest,false,'won'),T+'승리 뒤 둘 다 본진으로');await host.evaluate(async()=>{await window.__q.run(1.5);});h=await view(host);
  ok(h.s.idx===1&&h.s.portal.open===false,T+'다음 보스로 넘어가고 이번 문은 닫힘',[h.s.idx,h.s.portal]);
  ok(await until(guest,nm=>{const s=window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state();return s.idx===1&&s.portal.open===false&&s.portal.name===nm;},h.s.portal.name,30000,'guest idx')&&/^발록/.test(h.s.portal.name),T+'손님: 다음 보스('+h.s.portal.name+')로 받음');
  const w3=h.wal;const gain2=id=>w3&&w2&&w3[id]&&w2[id]?(w3[id].crystals??w3[id].c??0)-(w2[id].crystals??w2[id].c??0):null;ok(gain2(hid)>=40&&gain2(gid)>=40,T+'일기토 보상(+40)이 두 사람 지갑에 모두',[w2,w3]);
  // 8. 이어서 흐르는지 + 오류
  const flow=await host.evaluate(async()=>{const q=window.__q,W=q.W(),Z=q.Z();const n0=W.state().w.n;W.qa.rest(0);await q.run(6);return {n0,n1:W.state().w.n,over:Z.state().over,phase:W.state().w.phase};});ok(!flow.over&&flow.n1>flow.n0,T+'돌아온 뒤 물결이 이어짐 '+flow.n0+' → '+flow.n1);
  h=await view(host);g=await view(guest);
  ok(h.we.errors===0&&g.we.errors===0&&h.ze===0&&g.ze===0&&(h.mp?.errors||0)===0&&(g.mp?.errors||0)===0&&host.errors.length===0&&guest.errors.length===0,T+'오류 0(본진·생존·멀티, 두 화면)',[h.wl,g.wl,h.zl,g.zl,h.mp?.lastError,g.mp?.lastError,host.errors,guest.errors]);
 }finally{await host.context().close().catch(()=>{});await guest.context().close().catch(()=>{});await relay.close?.().catch?.(()=>{});}}
for(const k of KINDS){try{await run(k);}catch(e){ok(false,`[${k}] 검사 중 예외`,String(e.stack||e).slice(0,600));}}
await browser.close();console.log(bad?('R1430 coop browser: '+bad+' FAILED of '+n):('R1430 coop browser: all '+n+' passed'));process.exit(bad?1:0);
