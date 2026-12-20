// R1507 무한생존 지역마다 666마리·뱀서류처럼 쏟아짐·둥지지기 중간보스 배회 — 헤드리스 브라우저 검사
// (소프트웨어 렌더링: 그래픽·GPU·실기기 손맛은 미검증). SW_URL(기본 http://127.0.0.1:4410/m0/) · ONLY=A,B,P · OLD=1(옛 빌드 렉 비교용, P 만)
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',ONLY=(E.ONLY||'A,B,P').split(','),LOW=!!E.LOW;let fails=0,n=0;const check=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const b=await chromium.launch();
async function open(diff,vw=640,vh=360){const ctx=await b.newContext({viewport:{width:vw,height:vh}});await ctx.addInitScript(low=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));if(low)localStorage.setItem('storyworld.r1043.perf7',JSON.stringify({step:1,held:true}));},LOW);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,300)));
 await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});if(LOW)await p.evaluate(()=>{settings.lowFx=true;});
 await p.locator('#survivalStartR600').click();await p.locator('[data-r600diff="'+diff+'"]').click();await p.locator('[data-r600hero="hwando"]').click();await p.locator('#r600Go').click();
 await p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__,W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;return Z.here()&&!loading&&Z.state().ready&&!(W.state().busy);},null,{timeout:240000,polling:200});
 await p.evaluate(()=>{window.__q7={Z:window.__STORYWORLD_SURVIVAL_R600__,W:window.__STORYWORLD_SURVIVAL_WINGS_R1430__,live:e=>e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead',
  step(){if(modal){const bt=document.getElementById('r600Pick0');if(bt)bt.click();}if(this.Z.narr().playing)this.Z.skipNarration();player.hp=maxHP();}};});
 return {ctx,p,errs};}
// A. 물결 크기·쉬지 않고 이어짐·동시 상한
if(ONLY.includes('A'))for(const diff of ['easy','nightmare']){const o=await open(diff);
 const r=await o.p.evaluate(async()=>{const q=window.__q7,W=q.W,seen=new Set(),out={first:W.state().w.left+room.enemies.filter(e=>e.r1430Wave).length,waves:[],gaps:[],maxAlive:0,capSeen:0};let wave=W.state().w.n,cnt=0,doneAt=NaN;const T0=performance.now();
  for(const e of room.enemies)if(e.r1430Wave){seen.add(e.id);cnt++;}
  while(out.waves.length<3&&performance.now()-T0<200000){q.step();tick(1/30);const s=W.state(),alive=room.enemies.filter(e=>e.r1430Wave&&q.live(e));
   out.maxAlive=Math.max(out.maxAlive,alive.length);out.capSeen=Math.max(out.capSeen,W.pure.waveCap(q.Z.wings.cap(),q.Z.wings.low()));
   for(const e of room.enemies)if(e.r1430Wave&&!seen.has(e.id)){seen.add(e.id);cnt++;}
   if(s.w.phase==='rest'&&!Number.isFinite(doneAt))doneAt=time;
   if(s.w.n!==wave){out.waves.push({n:wave,spawned:cnt});out.gaps.push(Number.isFinite(doneAt)?time-doneAt:0);/* 같은 tick 안에서 끝남→다음 물결이 이어지면 rest 를 못 봄 = 틈 0 */cnt=0;doneAt=NaN;wave=s.w.n;}
   for(const e of alive.slice(0,3))killEnemy(e);if(seen.size%5===0)await new Promise(r=>setTimeout(r,0));}
  return out;});
 console.log(diff,JSON.stringify(r));
 check(r.first===65,diff+' 첫 물결 65마리(예전 10) — '+r.first);
 check(JSON.stringify(r.waves.map(w=>w.spawned))==='[65,75,85]',diff+' 물결 1·2·3 에 실제로 나온 몹 65·75·85 — '+JSON.stringify(r.waves));
 check(r.gaps.length===3&&r.gaps.every(g=>g>=0&&g<.2),diff+' 물결 사이 쉬는 틈 없음(게임 초 '+r.gaps.map(g=>g.toFixed(2))+')');
 check(r.maxAlive>10&&r.maxAlive<=r.capSeen,diff+' 동시에 살아 있는 물결 몹 '+r.maxAlive+'(예전 상한 10~) ≤ 상한 '+r.capSeen);
 check(o.errs.length===0,diff+' 오류 0 '+o.errs.join('|'));await o.ctx.close();}
// B. 둥지지기: 중간보스·1.3배 표시·둥지 둘레 배회(3.5칸 안)
if(ONLY.includes('B')){const o=await open('normal');
 const r=await o.p.evaluate(async()=>{const q=window.__q7,W=q.W;for(let i=0;i<30;i++){q.step();tick(1/30);}const s=W.state(),g=room.enemies.filter(e=>e.r1430Nest&&q.live(e));
  const tr=g.map(e=>({side:e.r1430Nest,mid:e.midboss===true,boss:!!e.boss,hp:e.maxHp,speed:e.speed,maxD:0,path:0,lx:e.x,ly:e.y,n:s.nests.find(k=>k.side===e.r1430Nest)}));
  const mob=room.enemies.find(e=>e.r1430Wave&&q.live(e));const mobHp=mob?mob.maxHp:0;
  player.x=room.survivalR600.centre.x;player.y=room.survivalR600.centre.y+1.5;const t0=time;let k=0;
  while(time-t0<25){q.step();player.x=room.survivalR600.centre.x;player.y=room.survivalR600.centre.y+1.5;tick(1/30);g.forEach((e,i)=>{const t=tr[i];if(!q.live(e))return;t.maxD=Math.max(t.maxD,Math.hypot(e.x-t.n.x,e.y-t.n.y));t.path+=Math.hypot(e.x-t.lx,e.y-t.ly);t.lx=e.x;t.ly=e.y;});if(++k%10===0)await new Promise(r=>setTimeout(r,0));}
  // 끌어내기: 영웅을 둥지 곁에 두면 쫓아와도 반경 밖으로 못 나감
  const e0=g[0],n0=tr[0].n;let pulled=0;const t1=time;while(time-t1<8&&q.live(e0)){q.step();player.x=n0.x+(room.survivalR600.centre.x>n0.x?6:-6);player.y=n0.y;tick(1/30);pulled=Math.max(pulled,Math.hypot(e0.x-n0.x,e0.y-n0.y));if(++k%10===0)await new Promise(r=>setTimeout(r,0));}
  return {tr:tr.map(t=>({side:t.side,mid:t.mid,boss:t.boss,hp:t.hp,speed:t.speed,maxD:+t.maxD.toFixed(2),path:+t.path.toFixed(2)})),mobHp,pulled:+pulled.toFixed(2),R:W.pure.C.NEST_WANDER};});
 console.log(JSON.stringify(r));
 check(r.tr.length===4&&r.tr.every(t=>t.mid&&!t.boss),'B 둥지지기 4마리 모두 중간보스(midboss, 큰 보스 아님)');
 check(r.tr.every(t=>t.hp>=r.mobHp*20),'B 둥지지기 체력이 일반 물결 몹의 20배 이상 '+r.tr.map(t=>t.hp)+' vs '+r.mobHp);
 check(r.tr.every(t=>t.path>1.5),'B 둥지지기가 둘레를 돌아다님(25초 걸은 길 '+r.tr.map(t=>t.path)+')');
 check(r.tr.every(t=>t.maxD<=r.R+.6),'B 배회는 둥지 '+r.R+'칸 안(최대 '+r.tr.map(t=>t.maxD)+')');
 check(r.pulled<=r.R+.6,'B 영웅이 곁에서 끌어도 둥지 밖으로 못 나옴('+r.pulled+')');
 check(o.errs.length===0,'B 오류 0 '+o.errs.join('|'));await o.ctx.close();}
// P. 렉: 물결 몹을 상한까지 채운 뒤 실제 그리기 간격(rAF)·tick 시간 — OLD=1 이면 옛 빌드 숫자만 찍음
if(ONLY.includes('P')){const o=await open('normal');
 const r=await o.p.evaluate(async()=>{const q=window.__q7,live=e=>q.live(e);const T0=performance.now();let k=0;
  while(performance.now()-T0<120000&&time<200){q.step();tick(1/30);if(room.enemies.filter(e=>e.r1430Wave&&live(e)).length>=60)break;if(++k%10===0)await new Promise(r=>setTimeout(r,0));}
  const alive=()=>room.enemies.filter(live).length;const a0=alive();const ts=[];await new Promise(res=>{let last=performance.now(),c=0;const f=()=>{const t=performance.now();ts.push(t-last);last=t;q.step();if(++c<150)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
  ts.shift();ts.sort((a,b)=>a-b);const tk=[];for(let i=0;i<120;i++){q.step();const t=performance.now();tick(1/30);tk.push(performance.now()-t);}tk.sort((a,b)=>a-b);
  return {alive:a0,wave:room.enemies.filter(e=>e.r1430Wave&&live(e)).length,frameAvg:ts.reduce((a,b)=>a+b,0)/ts.length,frameP95:ts[Math.floor(ts.length*.95)],tickAvg:tk.reduce((a,b)=>a+b,0)/tk.length,tickP95:tk[Math.floor(tk.length*.95)],gameT:time};});
 r.low=await o.p.evaluate(()=>window.__q7.Z.wings.low());console.log('PERF '+(E.OLD?'옛 빌드':'새 빌드')+(LOW?' 저사양':'')+' '+JSON.stringify(r));
 if(!E.OLD)check(o.errs.length===0,'P 오류 0 '+o.errs.join('|'));await o.ctx.close();}

// S. 심사용 화면: 물결이 가장 꽉 찬 순간(상한까지 채움)·둥지지기 곁 — 1280×720·640×360
if(ONLY.includes('S')&&E.SHOT){for(const [vw,vh] of [[1280,720],[640,360]]){const o=await open('normal',vw,vh);
 const r=await o.p.evaluate(async()=>{const q=window.__q7,W=q.W,live=e=>q.live(e),c=room.survivalR600.centre;const T0=performance.now();let k=0,best=0;
  while(performance.now()-T0<240000&&time<400){q.step();player.x=c.x;player.y=c.y+1.2;tick(1/30);const cap=W.pure.waveCap(q.Z.wings.cap(),q.Z.wings.low()),a=room.enemies.filter(e=>e.r1430Wave&&live(e)).length;best=Math.max(best,a);if(a>=cap&&cap>=Math.round(W.pure.waveCap(99,q.Z.wings.low())))break;if(++k%10===0)await new Promise(r=>setTimeout(r,0));}
  return {wave:room.enemies.filter(e=>e.r1430Wave&&live(e)).length,all:room.enemies.filter(live).length,cap:W.pure.waveCap(q.Z.wings.cap(),q.Z.wings.low()),t:time};});
 await o.p.waitForTimeout(800);await o.p.screenshot({path:E.SHOT+'/r1507-full-wave-'+vw+'.png'});console.log('SHOT 꽉 찬 물결 '+vw+'×'+vh+' '+JSON.stringify(r));
 const g=await o.p.evaluate(async()=>{const q=window.__q7,W=q.W,s=W.state(),n=s.nests[2]||s.nests[0];for(let i=0;i<20;i++){q.step();player.x=n.x+(room.survivalR600.centre.x>n.x?2.6:-2.6);player.y=n.y+.6;tick(1/30);}
  const e=room.enemies.find(x=>x.r1430Nest===n.side&&q.live(x));return e?{name:e.name,mid:e.midboss,hp:e.maxHp,d:+Math.hypot(e.x-n.x,e.y-n.y).toFixed(2)}:null;});
 await o.p.waitForTimeout(800);await o.p.screenshot({path:E.SHOT+'/r1507-nest-guard-'+vw+'.png'});console.log('SHOT 둥지지기 '+vw+'×'+vh+' '+JSON.stringify(g));await o.ctx.close();}}
await b.close();console.log((fails?'FAIL ':'OK ')+'R1507 브라우저 '+(n-fails)+'/'+n);process.exit(fails?1:0);
