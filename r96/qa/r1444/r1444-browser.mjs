// R1444 헤드리스 브라우저 검사(소프트웨어 렌더링 — 그래픽·실기기 검증 아님). R1442 후속(7분야 QA 권고 2026-12-07):
//  전용 그림이 아직 없는 사몽 몹(R248 이름 시트 = R410·R1233·R290 임시 그림, R1183 DU 그림)이 그 시트가 안 읽힌 첫 순간 엔진 원본 틀(다른 몹) 그림으로 번쩍이던 것.
//  A: R248 시트 경로를 구역에 들어선 뒤 0.8게임초 동안 '아직 안 읽힘'(readyImage null) → 대상 몹이 원본 틀 그림으로 한 칸도 안 그려지고, 읽힌 뒤엔 제 시트(90% 이상)
//  B: R1183 누더기 골렘 DU-05 그림 응답을 3초 늦춤(page.route) → 짝 몹(꿰맨 아기 인형 R380) 몸으로 안 그려지고, 읽힌 뒤엔 DU-05
//  실행: SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1444/r1444-browser.mjs  (ONLY=A|B)
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',ONLY=process.env.ONLY||'AB';
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log((c?'PASS':'FAIL')+' '+m+(d!==undefined?' '+JSON.stringify(d).slice(0,600):''));};
const TEMP=/assets\/(r248|r290|r410|r1179|r1187|r92|r198|r116)\/|assets\/(dist|episode1a|episode1b|murder|kair|u2|cult-v3123|generated[^/]*)\/|r99\/clean/;
const b=await chromium.launch();
async function boot(){const ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 const p=await ctx.newPage();p.__errs=[];p.on('pageerror',e=>p.__errs.push(String(e).slice(0,200)));
 await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip(p);
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip(p);
 await p.evaluate(()=>{window.tot0=o=>Object.values(o.src).reduce((a,c)=>a+c,0);window.__R={};const PEND=new WeakMap();const bd=drawEnemy;drawEnemy=function(e,...a){const C=ctx&&ctx.commands,n0=C?C.length:0;const prev=e&&PEND.get(e);const r=bd.call(this,e,...a);try{if(C&&e)PEND.set(e,{a:C,l:C.slice(n0)});if(prev&&e&&e.hp>0){let best=null,ba=0;
  /* 바깥 감싸기(R974→R1377 post)가 나중에 빼거나 바꾼 명령까지 보려고 한 프레임 뒤 그 프레임 명령 목록에 남은 것만 */for(const q of prev.l)if(q&&prev.a.includes(q)&&q.kind==='image'&&q.points&&q.owner?.kind==='enemy'){const P=q.points;const ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1])-(P[1][1]-P[0][1])*(P[3][0]-P[0][0]));if(ar>ba){ba=ar;best=q;}}
  if(best){const s=String(best.sourcePath||best.image?.src||'?').replace(/^r409:outline:enemy:u:/,'').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').replace(/:\d+,\d+,\d+,\d+.*$/,'');
   const o=__R[e.id]||(__R[e.id]={id:e.id,name:e.name,r380:null,src:{},first:[]});o.name=e.name;o.r380=e.r380Mob||o.r380;o.src[s]=(o.src[s]||0)+1;if(o.first.length<6)o.first.push(s);}}}catch(_){}return r;};});
 return p;}
const pull=p=>p.evaluate(()=>{player.invincible=1e9;(room.enemies||[]).filter(e=>e.hp>0&&!e.r170Tower).slice(0,12).forEach((e,n)=>{if(Math.hypot(e.x-player.x,e.y-player.y)>4){const a=n/12*6.283;e.x=player.x+Math.cos(a)*3;e.y=player.y+Math.sin(a)*2;}if(e.spawnState==='hidden')e.spawnState='active';});});
const skip=p=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=(p,s)=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>15000)?r():setTimeout(f,40);f();}),s);
async function zone(p,z,secs=10){await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},z);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);
 await p.evaluate(()=>{window.__R={};player.invincible=1e9;player.hp=player.maxHp;});
 for(let w=0;w<8;w++){if(await p.evaluate(()=>(room.enemies||[]).some(e=>e.hp>0&&!e.r170Tower)))break;await waitGame(p,3);await skip(p);}
 for(let k=0;k<secs/2;k++){await pull(p);await waitGame(p,2);await skip(p);}
 return p.evaluate(()=>Object.values(__R));}
const share=(o,re)=>{let t=0,h=0;for(const[s,c]of Object.entries(o.src)){t+=c;if(re.test(s))h+=c;}return t?h/t:0;};
const tot=o=>Object.values(o.src).reduce((a,c)=>a+c,0);

const HOST=/assets\/(dist|episode1a|episode1b|murder|kair|u2|cult-v3123|generated[^/]*|r92|r116|r198)\/|r99\/clean/;
async function enter(p,z){await p.evaluate(()=>{window.__RO=Infinity;});await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},z);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);
 for(let w=0;w<8;w++){if(await p.evaluate(()=>(room.enemies||[]).some(e=>e.hp>0&&!e.r170Tower)))break;await waitGame(p,3);await skip(p);}
 await p.evaluate(()=>{window.__R={};window.__RO=time+.8;player.invincible=1e9;player.hp=player.maxHp;});
 /* 게임 시간이 '안 읽힘' 끝(+0.8초)과 2초 상한을 넉넉히 지날 때까지(헤드리스는 게임 시간이 느림) */
 for(let k=0;k<20;k++){await pull(p);await waitGame(p,1.2);await skip(p);if(k>=5&&await p.evaluate(()=>time>window.__RO+3))break;}return p.evaluate(()=>Object.values(__R));}
if(ONLY.includes('A')){const p=await boot();
 /* 대상 몹이 자연히 나올지는 들쭉날쭉 → 구역의 사몽 몹 하나를 그 이름으로 2마리 본뜬다(R248 은 이름으로 시트를 고름, 원본 틀 그림 = 본뜬 몹의 엔진 그림) */
 await p.evaluate(()=>{const base=readyImage;window.__RO=-1;readyImage=function(pp,...a){if(time<window.__RO&&/assets\/(r248|r410|r1233|r290)\/mobs\//.test(String(pp)))return null;return base.call(this,pp,...a);};});
 await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},'sz115-S04-4');await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);
 for(let w=0;w<8;w++){if(await p.evaluate(()=>(room.enemies||[]).some(e=>e.hp>0&&/^sm103:/.test(e.id))))break;await waitGame(p,3);await skip(p);}
 const T4=[['규칙을 어기지 않는 마네킹',/r1233\/mobs\/m072/],['붉은 교정 표시',/r410\/mobs\/m084/],['다음 자리를 노리는 사격',/r410\/mobs\/m092/],['다시 일으켜 세워진 도전자',/r1233\/mobs\/m069/]];
 const made=await p.evaluate(T4n=>{const L=(room.enemies||[]).filter(e=>e.hp>0&&/^sm103:/.test(e.id)&&!e.boss&&!e.midboss);let c=0;
   /* 본뜰 몹: 그 이름으로 바꿔도 R380·R1377 이 맡지 않아 R248 이름 시트로 그려질 몹(그래야 R248 의 '안 읽힘' 길을 탄다) */
   const fresh=(d,nm)=>{const m=JSON.parse(JSON.stringify(d));m.name=nm;for(const k of ['r248Named','r248Key','r380Checked','r380Mob','r248'])delete m[k];return m;};
   const free=(m)=>{try{return !window.__STORYWORLD_APPROVED_MOBS_R380__?.assign?.({...m})&&!window.__STORYWORLD_MOB_DIR_ART_R1377__?.wants?.({...m})&&!!window.__STORYWORLD_MOB_UNIQUE_R248__?.sheetFor?.({...m});}catch(_){return false;}};
   for(const [ti,nm] of T4n.entries()){const d=L.find(x=>free(fresh(x,nm)));if(!d)continue;for(let k=0;k<2;k++){const m=fresh(d,nm);Object.assign(m,{id:'sm103:t1444:'+ti+':'+k,name:nm,x:player.x+1.5+k,y:player.y+(c%3)-1,spawnState:'active',nav:[],attack:null});m.hp=m.maxHp;room.enemies.push(m);c++;}}
   window.__R={};window.__RO=time+.8;player.invincible=1e9;return c;},T4.map(t=>t[0]));
 ok('A 대상 몹 만들기(4이름 × 2)',made===8,made);
 for(let k=0;k<5;k++){await waitGame(p,1.2);await skip(p);}
 const R=await p.evaluate(()=>Object.values(__R));
 for(const [nm,own] of T4){const M=R.filter(o=>/^sm103:t1444:/.test(o.id)&&o.name===nm&&tot(o)>=3);
  ok(`A '${nm}' 그려짐`,M.length===2,M.length);
  ok(`A '${nm}' 처음 순간에도 다른 그림(원본 틀·다른 몹) 0 — 제 시트·외곽선만`,M.length>0&&M.every(o=>Object.entries(o.src).every(([k])=>own.test(k)||/^r409:outline/.test(k))),M.map(o=>[o.name,o.src]));
  ok(`A '${nm}' 읽힌 뒤 제 시트(90% 이상)`,M.length>0&&M.every(o=>share(o,own)>=.9),M.map(o=>o.src));}
 ok('A 페이지 오류 0',p.__errs.length===0,p.__errs);await p.context().close();}
if(ONLY.includes('B')){const p=await boot();
 /* DU-05 그림 응답을 3초(실제 시간) 늦춘다 — 느린 망에서 처음 받는 동안과 같음(헤드리스 게임 시간으로는 2초 상한 안) */
 await p.route('**/du05-rag-golem.webp',async r=>{await new Promise(z=>setTimeout(z,+process.env.DELAY||3000));await r.continue();});
 const R=await enter(p,'sz115-S01-2');const G=R.filter(o=>String(o.name).startsWith('기운 누더기 골렘')&&tot(o)>=3);
 ok('B 누더기 골렘 그려짐',G.length>0,R.map(o=>o.name));
 ok('B 누더기 골렘이 처음 순간 짝 몹(꿰맨 아기 인형 R380) 몸으로 안 그려짐',G.length>0&&G.every(o=>share(o,/r200-stitched-golem/)===0),G.map(o=>o.src));
 ok('B 누더기 골렘 읽힌 뒤 DU-05(90% 이상)',G.length>0&&G.every(o=>share(o,/du05-rag-golem/)>=.9),G.map(o=>o.src));
 const N=R.filter(o=>String(o.name).startsWith('꿰맨 아기 인형')&&tot(o)>=3);ok('B 회귀: 꿰맨 아기 인형은 그대로 제 그림',N.every(o=>share(o,/r200-stitched-golem/)>=.9),N.map(o=>o.src));
 ok('B 페이지 오류 0',p.__errs.length===0,p.__errs);await p.context().close();}
await b.close();console.log(`R1444 browser: ${n-bad}/${n} PASS`);process.exit(bad?1:0);
