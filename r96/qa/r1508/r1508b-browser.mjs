// R1508b 남·서 문 더 일찍(이야기 조건) + 서쪽 결전 역행판 — 헤드리스 브라우저 검사(소프트웨어 렌더링. 그래픽·GPU·실기기·손맛은 미검증).
//  사용자 2026-12-20 11:16Z "1. 조금더 일찍 열리게 하지만 스토리상으로는 문제없게 2. 두갈래 그대로 인데 조금 다르게 연출 살짝 각색해서"
//  SW_URL(기본 http://127.0.0.1:4410/m0/) · SHOT(스크린샷 폴더) · ONLY=A,F
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',SHOT=E.SHOT||'',ONLY=(E.ONLY||'A,F').split(',');
let fails=0,n=0;const check=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const b=await chromium.launch();
async function open(vw=640,vh=360){const ctx=await b.newContext({viewport:{width:vw,height:vh}});await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,300)));await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});return {ctx,p,errs,A:(f,a)=>p.evaluate(f,a)};}
const ready=p=>p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__,W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;return Z.here()&&!loading&&Z.state().ready&&!(W.state().busy);},null,{timeout:240000,polling:200});
const HELP=()=>{window.__q=({run:async(secs,each)=>{const t0=time,T0=performance.now();let k=0;while(time-t0<secs&&performance.now()-T0<90000){if(modal){const bt=document.getElementById('r600Pick0');if(bt){bt.click();continue;}const nx=document.getElementById('storyNext');if(nx&&storyScene){nx.click();continue;}}
   if(window.__STORYWORLD_SURVIVAL_R600__.narr().playing)window.__STORYWORLD_SURVIVAL_R600__.skipNarration();if(each)each();player.hp=maxHP();tick(1/30);if(++k%8===0)await new Promise(r=>setTimeout(r,0));}return time-t0;},
  live:e=>e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead',W:()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__,Z:()=>window.__STORYWORLD_SURVIVAL_R600__,
  spot:sd=>{const W=window.__q.W(),P=W.pure,A=room.survivalR600.arena;return P.portalSpot(A,sd);},
  stand:async sd=>{const q=window.__q,W=q.W(),s=q.spot(sd),t0=time;while(time-t0<3&&!W.state().busy&&room.survivalR600.duelR1430!==true)await q.run(.1,()=>{player.x=s.x;player.y=s.y;});}});};
async function begin(o){await o.p.locator('#survivalStartR600').click();await o.p.locator('[data-r600diff="easy"]').click();await o.p.locator('[data-r600hero="hwando"]').click();await o.p.locator('#r600Go').click();await ready(o.p);await o.A(HELP);}
const inDuel=o=>o.p.waitForFunction(()=>room?.survivalR600?.duelR1430===true||false,null,{timeout:120000,polling:200}).then(()=>ready(o.p));
const inBase=o=>o.p.waitForFunction(()=>room?.survivalR600&&room.survivalR600.duelR1430!==true,null,{timeout:120000,polling:200}).then(()=>ready(o.p));
const GEO=()=>{const q=window.__q,W=q.W(),s=W.state(),B=room.enemies.filter(e=>(e.r600Boss||e.r1010Michaela)&&q.live(e));
 return {s,id:room.id,duel:room.survivalR600.duelR1430===true,boss:B.map(e=>e.name),hud:document.querySelector('#r600Hud .s')?.textContent||'',
  gates:room.props.filter(p=>(p.r1430==='portal'||p.r1430==='gate')).map(p=>p.r1430Side).join(''),errs:q.Z().inspect().stats.errors+W.inspect().stats.errors,last:W.inspect().lastError};};
const sides=g=>g.s.sides.filter(k=>k.open).map(k=>k.side).join('');

// ── A. 이야기 조건으로 남쪽 문이 동쪽과 함께 열림 ──
if(ONLY.includes('A')){const o=await open();await begin(o);
 let g=await o.A(async()=>{const q=window.__q,W=q.W();W.qa.done(7);await q.run(.4);return null;});g=await o.A(GEO);
 check(sides(g)==='E'&&g.gates==='E','A 첫 보스(뿌리의 문지기) 전에는 동쪽 문만 '+sides(g)+' '+g.gates);
 await o.A(async()=>{const q=window.__q,W=q.W();W.qa.chain(1,0,0);W.qa.done(14);await q.run(.6);});g=await o.A(GEO);
 check(sides(g)==='ES'&&g.gates==='ES','A 뿌리의 문지기를 깨면 다음 창에 동·남 문이 함께 열림 '+sides(g)+' '+g.gates);
 check(g.s.portal.side==='E'&&g.s.portal.open&&g.s.portal.name==='발록 · 지옥의 문지기','A 대표 문(안내)은 그대로 동쪽 차례 '+g.s.portal.name);
 check(/동·남 문 열림/.test(g.hud),'A 안내 줄에 열린 문 둘 '+g.hud);
 const sNeed=g.s.sides.find(k=>k.side==='S');check(sNeed.name==='코어 아래의 검은 뿌리'&&sNeed.need===1,'A 남쪽 첫 보스 = 코어 아래의 검은 뿌리(need 1) '+JSON.stringify(sNeed));
 if(SHOT){await o.A(()=>{const s=window.__q.spot('S');player.x=s.x;player.y=s.y-3;});await o.A(async()=>{await window.__q.run(.5);});await o.p.waitForTimeout(400);await o.p.screenshot({path:SHOT+'/b-early-south.png'});}
 await o.A(async()=>{await window.__q.stand('S');});await inDuel(o);await o.A(async()=>{await window.__q.run(1.5);});g=await o.A(GEO);
 check(g.duel&&g.id==='dist05'&&g.boss[0]==='코어 아래의 검은 뿌리'&&g.s.duel.side==='S','A 남쪽 문으로 동쪽보다 먼저 사몽 일기토 '+JSON.stringify([g.id,g.boss,g.s.duel&&g.s.duel.side]));
 const w=await o.A(async()=>{const q=window.__q,W=q.W();const e=room.enemies.find(e=>e.r600Boss&&q.live(e));const T0=performance.now();let dead=!e;
  while(!dead&&performance.now()-T0<85000){await q.run(1,()=>{try{if(q.live(e))hitEnemy(e,e.maxHp,{kind:'qa'});for(const m of room.enemies)if(m!==e&&q.live(m))hitEnemy(m,m.maxHp,{kind:'qa'});}catch(_){}});dead=!q.live(e);}await q.run(.5);return dead;});
 await inBase(o);await o.A(async()=>{await window.__q.run(1);});g=await o.A(GEO);
 check(w&&g.s.sIdx===1&&g.s.idx===1&&g.s.wonS===2&&g.s.wonKey!==2,'A 남 승리 → 남 1/8, 동은 그대로 1, 이긴 창은 남만 '+JSON.stringify([g.s.sIdx,g.s.idx,g.s.wonS,g.s.wonKey]));
 check(sides(g)==='E'&&g.s.portal.open,'A 같은 창에서 동쪽 문은 아직 열려 있음(남만 닫힘) '+sides(g));
 const sNext=g.s.sides.find(k=>k.side==='S');check(sNext.name==='봉합부인'&&!sNext.avail&&sNext.need===8,'A 봉합부인(S-01)은 서윤(동 8번째)까지 지나야 '+JSON.stringify(sNext));
 await o.A(async()=>{const q=window.__q,W=q.W();W.qa.chain(8,1,0);W.qa.done(21);await q.run(.6);});g=await o.A(GEO);check(sides(g)==='ES','A 서윤까지 깨면 봉합부인 문이 열림 '+sides(g));
 await o.A(async()=>{const q=window.__q,W=q.W();W.qa.chain(27,8,0);W.qa.done(28);await q.run(.6);});g=await o.A(GEO);
 check(sides(g)==='EW'&&g.gates==='ESW'&&g.s.sides.find(k=>k.side==='W').name==='순찰자','A 남을 다 깨면 서쪽(순찰자)도 동쪽 끝나기 전에 열림 '+sides(g)+' '+g.gates);
 await o.A(async()=>{const q=window.__q,W=q.W();W.qa.chain(28,8,7);W.qa.done(35);await q.run(.6);});g=await o.A(GEO);check(sides(g)==='E','A 미카엘라(엔딩)는 동쪽 29명을 다 깨기 전엔 안 열림 '+sides(g));
 const end=await o.A(()=>({errs:window.__q.Z().inspect().stats.errors+window.__q.W().inspect().stats.errors,last:window.__q.W().inspect().lastError}));check(end.errs===0&&o.errs.length===0,'A 오류 0 '+(end.last||'')+o.errs.join('|'));await o.ctx.close();}

// ── F. 서쪽 문 미카엘라 결전 = 역행판(매듭 뒤집힘·장막), 끝나면 장막 걷힘 ──
if(ONLY.includes('F')){const o=await open();await begin(o);
 await o.A(async()=>{const q=window.__q,W=q.W();W.qa.chain(29,8,7);W.qa.done(7*44);await q.run(.4);await q.stand('W');});await inDuel(o);await o.A(async()=>{await window.__q.run(2);});
 const g=await o.A(GEO);const k=await o.A(()=>{const m=room.enemies.find(e=>e.r1010Michaela),F=window.__STORYWORLD_SURVIVAL_FINALE_R1010__,A=room.survivalR600.arena;const ks=room.props.filter(q=>q.r1010Knot!=null).sort((a,b)=>a.r1010Knot-b.r1010Knot);
  const exp=F.pure.knotPoints({x:m.homeX,y:m.homeY},ks.length,5,A);return {n:ks.length,ok:ks.every((q,i)=>Math.abs(q.x-(2*m.homeX-exp[i].x))<1e-6&&Math.abs(q.y-exp[i].y)<1e-6),moved:ks.some((q,i)=>Math.abs(q.x-exp[i].x)>.5),veil:!!document.getElementById('r1508Veil'),pe:getComputedStyle(document.getElementById('r1508Veil')||document.body).pointerEvents};});
 check(g.duel&&g.id==='kair05'&&g.s.duel.finale&&g.s.duel.rev,'F 서쪽 결전 역행판 '+JSON.stringify([g.id,g.s.duel&&g.s.duel.rev]));
 check(k.n===4&&k.ok&&k.moved,'F 매듭 4개가 미카엘라 세로축으로 뒤집혀 놓임 '+JSON.stringify(k));check(k.veil&&k.pe==='none'&&g.s.veil,'F 청회색 장막(누르기 안 막음) '+k.pe);
 const rim=await o.A(async()=>{const W=window.__q.W(),a=W.inspect().stats.revRim||0;for(let t=0;t<40&&modal;t++){const nx=document.getElementById('storyNext');if(storyScene&&nx)nx.click();else try{closePanel(true);}catch(_){}await new Promise(r=>setTimeout(r,200));}await new Promise(r=>setTimeout(r,1500));return [a,W.inspect().stats.revRim||0];});check(rim[1]>rim[0],'F 붉은 매듭 둘레 청회색 빛이 그려짐 '+JSON.stringify(rim));
 if(SHOT){await o.p.waitForTimeout(500);await o.p.screenshot({path:SHOT+'/b-west-finale.png'});}
 // 끊기: 서쪽 판도 R1010 차례·규칙 그대로(뒤집힌 자리에서 끊긴다)
 for(let i=0;i<4;i++){for(let t=0;t<40;t++){if(await o.A(()=>!modal&&window.__STORYWORLD_SURVIVAL_FINALE_R1010__.state().phase==='fight'))break;await o.A(()=>{const nx=document.getElementById('storyNext');if(storyScene&&nx)nx.click();else if(modal&&!storyScene)try{closePanel(true);}catch(_){}});await o.p.waitForTimeout(200);}
  await o.A(i=>{try{auto=false;settings.autoSkill=false;}catch(_){}const k=room.props.find(q=>q.r1010Knot===i);player.x=k.x+.4;player.y=k.y+.3;player.hp=maxHP();},i);await o.p.waitForTimeout(80);await o.p.keyboard.press('c');await o.p.waitForTimeout(300);}
 let fs;for(let t=0;t<200;t++){fs=await o.A(()=>window.__STORYWORLD_SURVIVAL_FINALE_R1010__.state());if(fs.released)break;await o.A(()=>{const nx=document.getElementById('storyNext');if(storyScene&&nx)nx.click();});await o.p.waitForTimeout(150);}
 await o.p.waitForTimeout(1200);const z=await o.A(()=>({v:!!document.getElementById('r1508Veil'),w:window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state()}));
 check(fs&&fs.released&&fs.cut===4,'F 뒤집힌 매듭 4개를 차례대로 끊어 엔딩 '+JSON.stringify(fs));check(!z.v,'F 엔딩이 시작되면 장막을 걷음');
 const end=await o.A(()=>window.__q.Z().inspect().stats.errors+window.__q.W().inspect().stats.errors);check(end===0&&o.errs.length===0,'F 오류 0 '+o.errs.join('|'));await o.ctx.close();}

console.log((fails?'FAIL':'PASS')+' R1508b 브라우저 '+(n-fails)+'/'+n);await b.close();process.exit(fails?1:0);
