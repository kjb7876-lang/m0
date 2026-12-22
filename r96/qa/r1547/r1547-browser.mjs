// R1547 무한생존 몹이 영웅 곁에 서 있기만 하고 공격하지 않던 것 — 헤드리스 브라우저 검사(소프트웨어 렌더링: 실기기·손맛은 미검증)
//  원인: 엔진 R61 근접 시작 거리(약 0.9칸)는 몸 반지름 0.28 몹이 6마리쯤만 들어간다. 무한생존은 수십 마리가 둘러싸므로 둘째 줄(1.2~1.6칸)은 무기가 닿는데도 끝없이 서 있었다.
//  실행: [SW_URL=…] [ONLY=A,B,C,D,E] node r1547-browser.mjs
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',ONLY=(E.ONLY||'A,B,C,D,E').split(',');let fails=0;const check=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:640,height:360}});await ctx.addInitScript(()=>localStorage.setItem('storyworld.r183.scene3d','{"on":false}'));
const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,300)));
await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});
await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal'));
const ready=()=>p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;return Z.here()&&!loading&&Z.state().ready;},null,{timeout:200000,polling:200});await ready();
await p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;window.__q={Z,live:e=>e&&e.hp>0&&e.spawnState!=='dead',
 calm(){if(modal)document.getElementById('r600Pick0')?.click();if(Z.narr().playing)Z.skipNarration();player.hp=maxHP();Z.qaCoreHp?.(1e9);},
 reach:e=>Number(e.combatProfile?.attackShape?.range)+.1,
 // secs 게임 초 동안 영웅을 at 에 세워 두고 몹마다 '닿는 거리에 있으면서 공격하지 않은 가장 긴 시간'을 잰다
 async run(secs,at,only){const M=new Map(),t0=time;let k=0,hurts=0;const h0=hurt;hurt=function(){hurts++;return h0.apply(this,arguments);};
  try{while(time-t0<secs&&k<secs*40){k++;this.calm();player.x=at.x;player.y=at.y;if(only)room.enemies=room.enemies.filter(e=>only.includes(e));for(const e of room.enemies)if(this.live(e))e.hp=e.maxHp=1e9;tick(1/30);
   for(const e of room.enemies){if(!this.live(e)||e.boss)continue;let m=M.get(e);if(!m)M.set(e,m={name:e.name,near:0,idle:0,worst:0,starts:0,startD:[],la:null});const d=Math.hypot(e.x-player.x,e.y-player.y);
    if(e.attack){if(e.attack!==m.la){m.la=e.attack;m.starts++;m.startD.push(+d.toFixed(2));}m.idle=0;m.near+=1/30;}else if(d<=this.reach(e)){m.near+=1/30;m.idle+=1/30;m.worst=Math.max(m.worst,m.idle);}else m.idle=0;}
   if(k%15===0)await new Promise(r=>setTimeout(r,0));}}finally{hurt=h0;}
  return {secs:time-t0,hurts,mobs:[...M.values()].map(({la,idle,...m})=>m)};}};});
const sum=r=>{const n=r.mobs.filter(m=>m.near>=4);return {near:n.length,never:n.filter(m=>!m.starts).length,worst:Math.max(0,...n.map(m=>m.worst)),starts:r.mobs.reduce((a,m)=>a+m.starts,0),hurts:r.hurts};};
// A 실제 물결에 둘러싸였을 때(정화 코어 곁) · B 사냥터 쪽 벌판
for(const [k,dx,dy] of [['A',0,1.8],['B',9,0]])if(ONLY.includes(k)){await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.qaGo(0));await ready();
 const r=await p.evaluate(async([dx,dy])=>{const c=room.survivalR600.centre,at={x:c.x+dx,y:c.y+dy};
  // B 는 몰리는 수가 판마다 달라(4~8마리) 그 지역 몹 14마리를 둘레에 직접 세운다
  if(dx>5){const N=room.survivalR600.roster.normal;for(let i=0;i<14;i++){const a=i/14*6.283,e=__q.Z.wings.spawn(N[i%N.length],{x:at.x+Math.cos(a)*(2+i%2),y:at.y+Math.sin(a)*(2+i%2)});if(e){__q.Z.wings.swarm(e,false);e.r600Core=false;}}}
  return __q.run(28,at);},[dx,dy]),s=sum(r);console.log(k,JSON.stringify(s));
 check(s.near>=6,k+' 닿는 거리에 4초 넘게 있던 몹 '+s.near+'마리(잴 만큼 몰림)');check(s.never===0,k+' 그중 한 번도 공격하지 않은 몹 0 — '+s.never);check(s.worst<=5,k+' 닿는 자리에서 공격 없이 서 있던 가장 긴 시간 5초 이하 — '+s.worst.toFixed(1));check(s.hurts>0,k+' 실제로 영웅을 맞힘 '+s.hurts);}
// C 둘째 줄: 안쪽 6마리가 막고 있을 때 바깥 줄 한 마리가 제 공격으로 실제 피해를 준다
if(ONLY.includes('C')){const r=await p.evaluate(async()=>{const q=__q,W=q.Z.wings,c=room.survivalR600.centre,at={x:c.x+9,y:c.y},src=room.survivalR600.roster.normal.find(s=>/뿌리 추적자/.test(s.name))||room.survivalR600.roster.normal[0];room.enemies.length=0;const mk=(d,a)=>{const e=W.spawn(src,{x:at.x+Math.cos(a)*d,y:at.y+Math.sin(a)*d});W.swarm(e,false);e.r600Core=false;return e;};
  const outer=mk(1.35,0),t0=time;let hits=0,starts=0,la=null,moved=0;const h0=hurt;hurt=function(v,s){if(s===outer||s?.owner===outer||s?.owner===outer.id)hits++;return h0.apply(this,arguments);};
  try{while(time-t0<8){q.calm();player.x=at.x;player.y=at.y;room.enemies=[outer];outer.hp=outer.maxHp=1e9;if(!outer.attack){outer.x=at.x+1.35;outer.y=at.y;}/* 앞줄에 막혀 더 못 들어오는 자리 */tick(1/30);if(outer.attack&&outer.attack!==la){la=outer.attack;starts++;}if(outer.attack)moved=Math.max(moved,Math.hypot(outer.x-at.x-1.35,outer.y-at.y));}}finally{hurt=h0;}return {name:outer.name,starts,hits,moved};});console.log('C',JSON.stringify(r));
 check(r.starts>=2,'C 1.35칸에 막힌 '+r.name+' 공격 시작 '+r.starts);check(r.hits>=1,'C 그 공격이 실제로 맞음 '+r.hits);check(r.moved<.3,'C 공격하며 순간이동하지 않음 '+r.moved.toFixed(2));}
// D 회귀: 길이 트인 한 마리는 예전처럼 바짝 붙은 뒤 친다(멀리서 허공 치기 없음)
if(ONLY.includes('D')){const r=await p.evaluate(async()=>{const q=__q,W=q.Z.wings,c=room.survivalR600.centre,at={x:c.x+9,y:c.y},out=[];for(const src of room.survivalR600.roster.normal.slice(0,2)){room.enemies.length=0;const e=W.spawn(src,{x:at.x+3,y:at.y});W.swarm(e,false);e.r600Core=false;const o=await q.run(7,at,[e]);out.push(o.mobs[0]);}return out;});console.log('D',JSON.stringify(r));
 check(r.length&&r.every(m=>m&&m.starts>0&&m.startD[0]<=1.1),'D 트인 길에서는 1.1칸 안까지 붙은 뒤 첫 공격 '+r.map(m=>m?.startD?.[0]));}
// E 경계: 닿지 않는 거리에서는 시작하지 않음
if(ONLY.includes('E')){const r=await p.evaluate(async()=>{const q=__q,W=q.Z.wings,c=room.survivalR600.centre,at={x:c.x+9,y:c.y},src=room.survivalR600.roster.normal[0];room.enemies.length=0;const e=W.spawn(src,{x:at.x+1.9,y:at.y});W.swarm(e,false);e.r600Core=false;let n=0;const t0=time;while(time-t0<4){q.calm();player.x=at.x;player.y=at.y;room.enemies=[e];e.hp=e.maxHp=1e9;e.x=at.x+1.9;e.y=at.y;tick(1/30);if(e.attack)n++;}return n;});check(r===0,'E 1.9칸(무기 밖)에서는 공격 시작 없음 '+r);}
check(errs.length===0,'오류 0 '+errs.join('|'));await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
