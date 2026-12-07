// R1436 무한생존 멀티(2명) — 손님 화면: 배치 창의 정화 구슬 강화(정화 결정)·창 고정, 장 끝 한 번 고르기(쌓인 만큼 몰아 주기), 배치 영웅 몸이 보임.
//  브라우저 두 개 + 진짜 중계 서버 코드(옛 R62 고정본 = 지금 Render 판, 리포 최신). relay 폴더에서 npm ci 먼저. BASE(기본 http://127.0.0.1:4410/m0/) · KINDS=legacy,current
//  헤드리스 소프트웨어 렌더링 검사다. 실기기·GPU·3~4명·실제 Render 서버는 미검증.
import {createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const BASE=process.env.BASE||'http://127.0.0.1:4410/m0/',KINDS=(process.env.KINDS||'legacy,current').split(',');
const OUT=process.env.SHOT||'/tmp/q1436/shots';let n=0,bad=0;const ok=(c,m,d)=>{n++;if(c)console.log('PASS',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,900));}};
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
  const D='__STORYWORLD_HERO_DEFENSE_R720__';
  await host.evaluate(async()=>{await window.__q.run(2);});
  // 1. 손님: 배치 창에 정화 구슬 강화 7종, 결정이 모자라면 잠김 → 방장이 결정을 주면 살 수 있음
  const cost=await host.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.pure.coreCost('coreRegen',0));
  await host.evaluate(([k,g,c])=>{const A=window[k];A.qaGive(-1e9,g);A.qaGive(c-1,g);},[D,gid,cost]);
  await until(guest,([k,c])=>window[k].state().crystals>=c-1&&window[k].state().crystals<c+40,[D,cost],20000,'guest wallet');
  const g1=await guest.evaluate(k=>{const A=window[k];A.open();const P=document.getElementById('r720Panel');return {rows:P?P.querySelectorAll('[data-r720core]').length:-1,list:window.__STORYWORLD_SURVIVAL_R600__.coreShop.list().length,c:A.state().crystals};},D);
  ok(g1.rows===7&&g1.list===7,T+'손님 배치 창에도 정화 구슬 강화 7종',g1);
  // 결정이 모자란 채 보낸 명령은 방장이 거절하고 손님 창에 까닭이 뜬다(전투 보상으로 그사이 값이 찼으면 건너뜀)
  await host.evaluate(([k,g])=>{const A=window[k];A.qaGive(-1e9,g);},[D,gid]);await until(guest,k=>window[k].state().crystals<20,D,20000,'guest empty');
  const lvA=await host.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.state().core.lv.coreRegen|0);
  const poor=await guest.evaluate(k=>window[k].coreUp('coreRegen'),D);ok(poor.ok===true&&poor.sent===true,T+'손님 구슬 강화는 방장에게 명령으로 보냄',poor);
  ok(await until(guest,()=>/정화 결정이 모자랍니다/.test(document.getElementById('r720Msg')?.textContent||''),null,20000,'guest poor msg'),T+'경계: 결정이 모자라면 방장이 거절하고 손님 창에 까닭이 뜸');
  ok((await host.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.state().core.lv.coreRegen|0))===lvA,T+'거절된 강화는 구슬에 안 들어감');
  // 넉넉히 주고 산다 → 방장 구슬 단계 +1, 손님 지갑에서 값만큼 빠짐, 손님 화면 구슬 단계도 맞음
  const e0=await host.evaluate(k=>window[k].inspect().stats.earned||0,D);await host.evaluate(([k,g,c])=>{window[k].qaGive(c+500,g);},[D,gid,cost]);
  await until(guest,([k,c])=>window[k].state().crystals>=c+500,[D,cost],20000,'guest rich');
  // 창을 아래로 굴려 두고 누른다 → 방장 답(지갑 변화)으로 다시 그려져도 보던 자리·초점 그대로
  const pre=await guest.evaluate(()=>{const pn=document.getElementById('panel'),bt=pn.querySelector('[data-r720core="coreRegen"]'),r=bt.getBoundingClientRect(),pr=pn.getBoundingClientRect();pn.scrollTop+=r.top-(pr.top+pr.height/2);const r2=bt.getBoundingClientRect();return {st:pn.scrollTop,x:r2.left+r2.width/2,y:r2.top+r2.height/2,dis:bt.disabled};});
  ok(pre.dis===false,T+'결정이 넉넉하면 손님 단추가 열림',pre);await guest.mouse.click(pre.x,pre.y);
  ok(await until(host,lv=>(window.__STORYWORLD_SURVIVAL_R600__.state().core.lv.coreRegen|0)===lv+1,lvA,20000,'host core up'),T+'방장 구슬에 손님이 산 강화가 들어감(맑은 숨 +1)');
  ok(await until(guest,lv=>(window.__STORYWORLD_SURVIVAL_R600__.state().core.lv.coreRegen|0)===lv+1&&/맑은 숨/.test(document.querySelector('[data-r720core="coreRegen"]')?.closest('.r720Core')?.textContent||''),lvA,20000,'guest core lv'),T+'손님 화면의 구슬 단계도 올라감');
  const hw=await host.evaluate(([k,g,e,c])=>{const A=window[k],w=(A.mp().wallets.find(v=>v[0]===g)||[])[1];return {w,want:500+(A.inspect().stats.earned||0)-e};},[D,gid,e0,cost]);ok(hw.w===hw.want,T+'손님 지갑에서 값('+cost+')만큼만 빠짐',hw);
  await guest.waitForTimeout(600);const post=await guest.evaluate(()=>{const pn=document.getElementById('panel'),bt=pn.querySelector('[data-r720core="coreRegen"]'),r=bt.getBoundingClientRect();return {st:pn.scrollTop,x:r.left+r.width/2,y:r.top+r.height/2,focus:document.activeElement?.getAttribute?.('data-r720core')||'',open:!!document.getElementById('r720Panel')};});
  ok(post.open&&Math.abs(post.st-pre.st)<1&&Math.abs(post.x-pre.x)<1&&Math.abs(post.y-pre.y)<1,T+'손님 창: 방장 답으로 다시 그려져도 보던 자리 그대로',[pre,post]);ok(post.focus==='coreRegen',T+'손님 창: 누른 단추에 초점 유지',post.focus);
  await guest.evaluate(k=>window[k].close(),D);
  // 2. 손님 배치 영웅 몸이 손님 화면 그리기 목록 끝까지 남는다(3D 영웅 설정 기본)
  const centre=await host.evaluate(()=>room.survivalR600.centre);
  await host.evaluate(([k,g])=>{window[k].qaGive(600,g);},[D,gid]);await guest.evaluate(([k,c])=>window[k].buy('hunter'),[D,centre]);
  await until(guest,k=>window[k].state().owned.hunter===true,D,20000,'guest owns');
  if(!(await guest.evaluate(k=>window[k].state().slots.some(s=>s.hero==='hunter'),D)))await guest.evaluate(([k,c])=>window[k].placeHere('hunter',{x:c.x-2.6,y:c.y+1}),[D,centre]);
  ok(await until(guest,k=>{const A=window[k];return A.state().slots.some(s=>s.hero==='hunter')&&A.allyBoxes().some(Boolean);},D,40000,'guest ally body'),T+'손님 화면에 배치 영웅 몸이 그려짐');
  const kept=await guest.evaluate(async()=>{const sc=window.__STORYWORLD_PHASE1__.controller.state.three.commands,base=sc.render;let left=null;sc.render=function(cmds){const r=base.apply(this,arguments);try{if(Array.isArray(cmds)&&left===null)left=cmds.filter(c=>c&&c.kind==='image'&&c.owner&&c.owner.r720Ally&&/\/hunter\//.test(String(c.sourcePath||c.image?.src||''))).length;}catch(_){}return r;};
   const T0=performance.now();while(left===null&&performance.now()-T0<15000)await new Promise(r=>requestAnimationFrame(r));sc.render=base;return left;});
  ok(kept>=1,T+'손님 화면: 그리기 직전까지 배치 영웅 몸 그림이 남아 있음('+kept+')');
  // 3. 장 끝 한 번 고르기: 전투 중에는 손님 창이 안 뜨고 쌓이기만 한다
  const lvG0=await host.evaluate(g=>{const q=window.__q,a=q.actor(g);let s=0;for(const k in (a.upgrades||{}))s+=a.upgrades[k]|0;return s;},gid);
  await host.evaluate(async()=>{const q=window.__q,Z=q.Z();let guard=0;const l0=Z.state().lv;while(Z.state().lv<l0+9&&guard++<400)Z.qaCredit(60);await q.run(1.5);});
  const m1=await host.evaluate(()=>window.__STORYWORLD_SURVIVAL_COOP_R1149__.inspect());await guest.waitForTimeout(1500);
  const gm=await guest.evaluate(()=>({pend:window.__STORYWORLD_SURVIVAL_COOP_R1149__.inspect().pendSelf,modal:!!modal,cards:document.querySelectorAll('.r1149Card').length,badge:(b=>!!b&&getComputedStyle(b).display!=='none')(document.getElementById('r1149Pend'))}));
  ok(gm.pend===0&&gm.cards===0&&!gm.badge,T+'전투 중에는 손님 강화 창·단추가 안 뜸(레벨 9 올라도)',[gm,m1.pend]);
  // 7번째 물결을 끝내 장을 정화 → 손님에게 한 번 열림(쌓인 9개)
  await host.evaluate(async()=>{const q=window.__q,W=q.W(),Z=q.Z();W.qa.done(6);W.qa.rest(0);const t0=time;window.__q.pickHost=false;
   while(time-t0<90&&Z.state().phase!=='clear'){for(const e of room.enemies)if(q.live(e)&&!e.r1430Nest&&!e.r1430Hunt){try{killEnemy(e);}catch(_){e.hp=0;}}tick(1/30);for(const p of window.__STORYWORLD_COOP_SIM_R62__.players())if(p.hp>0)window.__STORYWORLD_COOP_SIM_R62__.withPlayer(p,()=>{p.hp=maxHP();});await new Promise(r=>setTimeout(r,0));}
   for(let i=0;i<40&&!document.getElementById('r600Pick0');i++){tick(1/30);await new Promise(r=>setTimeout(r,0));}});
  const hc=await host.evaluate(()=>({phase:window.__q.Z().state().phase,cards:[...document.querySelectorAll('.r600Card')].map(c=>c.querySelector('b').textContent),core:[...document.querySelectorAll('.r600Card.core')].length,eyebrow:document.querySelector('#panel .eyebrow')?.textContent||'',i:window.__q.Z().state().i}));
  ok(hc.phase==='clear'&&hc.cards.length===3&&hc.core===0,T+'방장: 장 정화 뒤 강화 창 한 번(자기 영웅 강화만) '+hc.eyebrow,hc);
  ok(await until(guest,()=>document.querySelectorAll('.r1149Card').length===3,null,30000,'guest choice'),T+'손님: 장 정화 뒤 강화 창이 뜸');
  const gc=await guest.evaluate(()=>({pend:window.__STORYWORLD_SURVIVAL_COOP_R1149__.inspect().pendSelf,eyebrow:document.querySelector('#panel .eyebrow')?.textContent||'',cards:[...document.querySelectorAll('.r1149Card')].map(c=>[c.querySelector('b').textContent,c.querySelector('em').textContent,+c.getAttribute('data-r1436gain')])}));
  const N=gc.pend;/* 방금 올린 9 + 그 전 싸움에서 오른 것 */ok(N>=9&&gc.eyebrow.includes('쌓인 강화 '+N)&&gc.cards.some(c=>/×\d/.test(c[0])),T+'손님 창: 쌓인 강화 '+N+'개를 한 번에(배수 표시)',gc);
  await guest.screenshot({path:path.join(OUT,`${kind}-guest-choice.png`)}).catch(()=>{});
  await guest.click('.r1149Card');
  ok(await until(host,([g,s0,n])=>{const a=window.__q.actor(g);let s=0;for(const k in (a.upgrades||{}))s+=a.upgrades[k]|0;return s===s0+n;},[gid,lvG0,N],20000,'host applied mega'),T+'방장이 손님 영웅에 쌓인 '+N+'단계를 몰아 줌(고른 갈래 + 넘치는 몫은 다른 갈래)',await host.evaluate(g=>window.__q.actor(g).upgrades,gid));
  await guest.waitForTimeout(2500);const ga=await guest.evaluate(()=>({pend:window.__STORYWORLD_SURVIVAL_COOP_R1149__.inspect().pendSelf,open:!!modal&&document.querySelectorAll('.r1149Card:not([disabled])').length>0,badge:(b=>!!b&&getComputedStyle(b).display!=='none')(document.getElementById('r1149Pend'))}));
  ok(ga.pend===0&&!ga.open&&!ga.badge,T+'손님 창은 한 번 고르면 다시 뜨지 않음',ga);
  // 방장도 한 번 고르고 다음 장으로
  const hp=await host.evaluate(async()=>{const q=window.__q,Z=q.Z(),i0=Z.state().i,w0=Z.inspect().stats.windows;let s0=0;for(const k in (player.upgrades||{}))s0+=player.upgrades[k]|0;const n=Z.state().pickRem;document.getElementById('r600Pick0').click();let s1=0;for(const k in (player.upgrades||{}))s1+=player.upgrades[k]|0;return {n,gain:s1-s0,again:!!document.getElementById('r600Pick0'),i0};});
  ok(hp.n>=9&&hp.gain===hp.n&&!hp.again,T+'방장: 한 번 고르면 쌓인 '+hp.n+'개가 모두 들어가고 창이 닫힘',hp);
  const nx=await until(host,i0=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;if(Z.state().i===i0&&!loading&&!modal){try{tick(1/30);}catch(_){}}return Z.state().i!==i0&&Z.state().ready&&!loading;},hp.i0,240000,'host next stage');
  const ng=await until(guest,i0=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;return Z.state().i!==i0&&Z.here()&&!loading;},hp.i0,240000,'guest next stage');ok(nx&&ng,T+'고른 뒤 둘 다 다음 장으로 넘어감');
  const fin=[await view(host),await view(guest)];const de=[await host.evaluate(k=>window[k].inspect(),D),await guest.evaluate(k=>window[k].inspect(),D)];
  ok(fin.every(v=>v.ze===0&&(v.we?.errors||0)===0)&&de.every(v=>v.stats.errors===0)&&host.errors.length===0&&guest.errors.length===0,T+'오류 0',[fin.map(v=>[v.ze,v.zl,v.wl]),de.map(v=>v.lastError),host.errors,guest.errors]);
 }finally{await host.context().close().catch(()=>{});await guest.context().close().catch(()=>{});await relay.close?.().catch?.(()=>{});}}
for(const k of KINDS){try{await run(k);}catch(e){ok(false,`[${k}] 검사 중 예외`,String(e.stack||e).slice(0,600));}}
await browser.close();console.log(bad?('R1436 coop browser: '+bad+' FAILED of '+n):('R1436 coop browser: all '+n+' passed'));process.exit(bad?1:0);
