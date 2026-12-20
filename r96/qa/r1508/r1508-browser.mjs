// R1508 무한생존 남(사몽의 문)·서(역행의 문) 포탈 보스전 — 헤드리스 브라우저 검사(소프트웨어 렌더링. 그래픽·GPU·실기기·손맛은 미검증).
//  SW_URL(기본 http://127.0.0.1:4410/m0/) · SHOT(스크린샷 폴더) · ONLY=S,W,F(갈래 고르기)
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',SHOT=E.SHOT||'',ONLY=(E.ONLY||'S,W,F').split(',');
let fails=0,n=0;const check=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const b=await chromium.launch();
async function open(vw=640,vh=360){const ctx=await b.newContext({viewport:{width:vw,height:vh}});await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,300)));await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});return {ctx,p,errs,A:(f,a)=>p.evaluate(f,a)};}
const ready=p=>p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__,W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;return Z.here()&&!loading&&Z.state().ready&&!(W.state().busy);},null,{timeout:240000,polling:200});
const HELP=()=>{window.__q1508={run:async(secs,each)=>{const t0=time,T0=performance.now();let k=0;while(time-t0<secs&&performance.now()-T0<90000){if(modal){const bt=document.getElementById('r600Pick0');if(bt){bt.click();continue;}const nx=document.getElementById('storyNext');if(nx&&storyScene){nx.click();continue;}}
   if(window.__STORYWORLD_SURVIVAL_R600__.narr().playing)window.__STORYWORLD_SURVIVAL_R600__.skipNarration();if(each)each();player.hp=maxHP();tick(1/30);if(++k%8===0)await new Promise(r=>setTimeout(r,0));}return time-t0;},
  live:e=>e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead',W:()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__,Z:()=>window.__STORYWORLD_SURVIVAL_R600__,
  stand:async()=>{const q=window.__q1508,W=q.W(),s=W.state(),t0=time;while(time-t0<3&&!W.state().busy&&room.survivalR600.duelR1430!==true)await q.run(.1,()=>{player.x=s.portal.x;player.y=s.portal.y;});}};};
async function begin(o){await o.p.locator('#survivalStartR600').click();await o.p.locator('[data-r600diff="easy"]').click();await o.p.locator('[data-r600hero="hwando"]').click();await o.p.locator('#r600Go').click();await ready(o.p);await o.A(HELP);}
const inDuel=o=>o.p.waitForFunction(()=>room?.survivalR600?.duelR1430===true||false,null,{timeout:120000,polling:200}).then(()=>ready(o.p));
const inBase=o=>o.p.waitForFunction(()=>room?.survivalR600&&room.survivalR600.duelR1430!==true,null,{timeout:120000,polling:200}).then(()=>ready(o.p));
const GEO=()=>{const q=window.__q1508,W=q.W(),s=W.state(),B=room.enemies.filter(e=>(e.r600Boss||e.r1010Michaela)&&q.live(e));
 return {s,id:room.id,duel:room.survivalR600.duelR1430===true,boss:B.map(e=>e.name),dream:B[0]?.r1439Dream||null,hud:document.querySelector('#r600Hud .s')?.textContent||'',k:document.querySelector('#r1430Base .k')?.textContent||'',bar:document.querySelector('#r1430Base .t')?.textContent||'',sim:W.inspect().stats.simSteps,
  gates:room.props.filter(p=>(p.r1430==='portal'||p.r1430==='gate')).map(p=>p.r1430Side).join(''),errs:q.Z().inspect().stats.errors+W.inspect().stats.errors,last:W.inspect().lastError};};
// 문 앞에서 7물결 맞추고 들어가기
async function toDuel(o,chain){await o.A(async c=>{const q=window.__q1508,W=q.W();W.qa.chain(c[0],c[1],c[2]);W.qa.done(7*(1+c[0]+c[1]+c[2]));await q.run(.4);await q.stand();},chain);await inDuel(o);await o.A(async()=>{await window.__q1508.run(2);});return o.A(GEO);}
async function winDuel(o){const r=await o.A(async()=>{const q=window.__q1508,W=q.W();const e=room.enemies.find(e=>e.r600Boss&&q.live(e));const T0=performance.now();let dead=!e;
  while(!dead&&performance.now()-T0<85000){await q.run(1,()=>{try{if(q.live(e))hitEnemy(e,e.maxHp,{kind:'qa'});for(const m of room.enemies)if(m!==e&&q.live(m))hitEnemy(m,m.maxHp,{kind:'qa'});}catch(_){}});dead=!q.live(e);}await q.run(.5);return {dead,st:W.state().duel?.state};});
 await inBase(o);await o.A(async()=>{await window.__q1508.run(1);});return {...r,g:await o.A(GEO)};}

// ── S. 남 · 사몽의 문 ──
if(ONLY.includes('S')){const o=await open();await begin(o);
 let g=await o.A(async()=>{const q=window.__q1508,W=q.W();W.qa.done(7);await q.run(.4);return {...window.__q1508&&{},s:W.state(),gates:room.props.filter(p=>(p.r1430==='portal'||p.r1430==='gate')).map(p=>p.r1430Side).join('')};});
 check(g.gates==='E','S 처음 본진에는 동쪽 문만(남·서 문은 차례가 오면 놓임 — R1430 멀티 검사의 문 1개 약속) '+g.gates);check(g.s.portal.open&&g.s.portal.side==='E'&&g.s.portal.name==='뿌리의 문지기','S 동을 다 깨기 전에는 동쪽 문만 열림 '+g.s.portal.side+' '+g.s.portal.name);
 g=await o.A(async()=>{const q=window.__q1508,W=q.W();W.qa.chain(29,0,0);W.qa.done(14);await q.run(.4);return {s:W.state(),hud:document.querySelector('#r600Hud .s')?.textContent||'',dir:document.querySelector('#r1430Dir span')?.textContent||'',gates:room.props.filter(p=>p.r1430==='portal'||p.r1430==='gate').map(p=>p.r1430Side).join('')};});
 check(g.gates==='ES','S 동을 다 깨면 남쪽 문이 놓임 '+g.gates);
 check(g.s.portal.open&&g.s.portal.side==='S'&&g.s.portal.name==='코어 아래의 검은 뿌리','S 동을 다 깨면 남쪽 「사몽의 문」 · '+g.s.portal.name);check(/남쪽 문 열림/.test(g.hud),'S 안내 줄: '+g.hud);
 const ps=await o.A(()=>{const A=room.survivalR600.arena,s=window.__q1508.W().state();return {dy:s.portal.y-A.cy,dx:Math.abs(s.portal.x-A.cx)};});check(ps.dy>3&&ps.dx<1,'S 문 자리가 경기장 남쪽 변 '+JSON.stringify(ps));
 g=await toDuel(o,[29,0,0]);check(g.duel&&g.id==='dist05'&&g.boss.length===1&&g.boss[0]==='코어 아래의 검은 뿌리','S 일기토 방 = P 바탕 지역 dist05, 보스 '+JSON.stringify([g.id,g.boss]));
 check(g.dream==='P','S 사몽 전용 그림(R1439 DREAM 표) 그대로 '+g.dream);check(/일기토 · 코어 아래의 검은 뿌리 · 남 구역 1 \/ 8/.test(g.hud)&&/남 1\/8/.test(g.k),'S 안내: '+g.hud+' | '+g.k);check(g.sim>=1&&/본진 · 코어 \d+%/.test(g.bar),'S 본진 간이 계산 막대 '+g.bar);
 if(SHOT){await o.p.waitForTimeout(500);await o.p.screenshot({path:SHOT+'/s-duel.png'});}
 const w=await winDuel(o);check(w.dead,'S 보스 처치');check(w.g.s.sIdx===1&&w.g.s.idx===29&&!w.g.s.portal.open&&w.g.s.portal.name==='봉합부인','S 승리 뒤 남 1/8, 다음 봉합부인 '+JSON.stringify([w.g.s.sIdx,w.g.s.portal.name]));
 // 남 마지막(페르소나) 뒤 → 서
 g=await toDuel(o,[29,7,0]);check(g.id==='cult03'&&g.boss[0]==='페르소나','S 남 마지막 = 페르소나(S-07 바탕 지역 cult03, samong-r103 host) '+JSON.stringify([g.id,g.boss]));
 const w2=await winDuel(o);check(w2.g.s.sIdx===8&&w2.g.s.portal.side==='W'&&w2.g.s.portal.name==='순찰자','S 남을 다 깨면 서쪽 「역행의 문」 차례 '+JSON.stringify([w2.g.s.sIdx,w2.g.s.portal.side,w2.g.s.portal.name]));
 const end=await o.A(()=>({errs:window.__q1508.Z().inspect().stats.errors+window.__q1508.W().inspect().stats.errors,last:window.__q1508.W().inspect().lastError,st:window.__q1508.W().inspect().stats}));check(end.errs===0&&o.errs.length===0,'S 오류 0 '+(end.last||'')+o.errs.join('|'));console.log('STATS S',JSON.stringify(end.st));await o.ctx.close();}

// ── W. 서 · 역행의 문(재판관) + 돌아가기 체력 기억 ──
if(ONLY.includes('W')){const o=await open();await begin(o);
 let g=await toDuel(o,[29,8,2]);check(g.duel&&g.id==='ep1b03'&&g.boss[0]==='재판관','W 일기토 방 = RC 바탕 지역 ep1b03, 보스 재판관 '+JSON.stringify([g.id,g.boss]));check(/서 구역 3 \/ 8/.test(g.hud),'W 안내: '+g.hud);
 if(SHOT){await o.p.waitForTimeout(500);await o.p.screenshot({path:SHOT+'/w-duel.png'});}
 const f=await o.A(async()=>{const q=window.__q1508;const e=room.enemies.find(e=>e.r600Boss&&q.live(e));await q.run(4,()=>{try{hitEnemy(e,e.maxHp*.05,{kind:'qa'});}catch(_){}});const f=e.hp/e.maxHp;document.getElementById('r1430Return').click();await q.run(.3);return f;});
 await inBase(o);g=await o.A(GEO);check(f<.95&&!g.duel&&Math.abs((g.s.keep.W2||0)-f)<.02&&g.s.keep[2]===undefined,'W 돌아가기 → 서 보스 체력 따로 기억 '+JSON.stringify(g.s.keep));
 check(g.s.portal.side==='W'&&g.gates==='ESW','W 서 차례 본진에는 동·남·서 문 셋, 문 자리 서쪽 '+g.gates);
 const end=await o.A(()=>window.__q1508.Z().inspect().stats.errors+window.__q1508.W().inspect().stats.errors);check(end===0&&o.errs.length===0,'W 오류 0 '+o.errs.join('|'));await o.ctx.close();}

// ── F. 서 끝 · 미카엘라 결전(R1010 재사용) ──
if(ONLY.includes('F')){const o=await open();await begin(o);
 let g=await toDuel(o,[29,8,7]);const F=()=>o.A(()=>window.__STORYWORLD_SURVIVAL_FINALE_R1010__.state());let fs=await F();
 check(g.duel&&g.id==='kair05'&&fs.active&&g.boss[0]==='미카엘라','F 서 끝 일기토 방(kair05)에서 R1010 결전 시작 '+JSON.stringify([g.id,g.boss,fs.phase]));check(/서 구역 8 \/ 8/.test(g.hud),'F 안내: '+g.hud);
 const s0=g.sim;await o.A(async()=>{await window.__q1508.run(3);});g=await o.A(GEO);check(g.sim>s0,'F 결전 동안에도 본진 간이 계산이 돎 '+s0+' → '+g.sim);
 if(SHOT){await o.p.waitForTimeout(500);await o.p.screenshot({path:SHOT+'/f-finale.png'});}
 for(let i=0;i<4;i++){for(let t=0;t<40;t++){if(await o.A(()=>!modal&&window.__STORYWORLD_SURVIVAL_FINALE_R1010__.state().phase==='fight'))break;await o.A(()=>{const nx=document.getElementById('storyNext');if(storyScene&&nx)nx.click();else if(modal&&!storyScene)try{closePanel(true);}catch(_){}});await o.p.waitForTimeout(200);}
  await o.A(i=>{try{auto=false;settings.autoSkill=false;}catch(_){}const k=room.props.find(q=>q.r1010Knot===i);player.x=k.x+.4;player.y=k.y+.3;player.hp=maxHP();},i);await o.p.waitForTimeout(80);await o.p.keyboard.press('c');await o.p.waitForTimeout(300);}
 for(let t=0;t<200;t++){fs=await F();if(fs.released)break;await o.A(()=>{const nx=document.getElementById('storyNext');if(storyScene&&nx)nx.click();});await o.p.waitForTimeout(150);}
 await o.A(async()=>{const t0=performance.now();while(performance.now()-t0<1500){tick(1/30);await new Promise(r=>setTimeout(r,20));}});
 g=await o.A(GEO);fs=await F();check(fs.released&&fs.cut===4,'F 매듭 4개를 끊어 풀림(처치 아님) '+JSON.stringify(fs));check(g.s.duel&&g.s.duel.state==='final'&&g.s.wIdx===8,'F 엔딩으로 넘어가면 서 8/8, 일기토는 끝 상태(본진으로 안 돌아감) '+JSON.stringify([g.s.duel,g.s.wIdx]));
 const s1=g.sim;await o.A(async()=>{const t0=performance.now();while(performance.now()-t0<1500){tick(1/30);await new Promise(r=>setTimeout(r,20));}});g=await o.A(GEO);check(g.sim===s1&&g.id==='kair05','F 엔딩 중에는 본진 계산을 멈추고 방도 그대로');
 check(g.errs===0&&o.errs.length===0,'F 오류 0 '+(g.last||'')+o.errs.join('|'));await o.ctx.close();}

await b.close();console.log((fails?'FAIL':'PASS')+' R1508 browser '+(n-fails)+'/'+n);process.exit(fails?1:0);
