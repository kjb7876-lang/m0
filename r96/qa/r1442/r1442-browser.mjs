// R1442 헤드리스 브라우저 검사(소프트웨어 렌더링 — 그래픽·실기기 검증 아님): 사몽 에피소드·역행에서 몹이 이름과 다른 그림으로 나오던 것.
//  사용자 2026-12-07 "사몽에피소드랑 사몽역행쪽 2d몹나오는거 전수조사해서 이상한몹으로 나오는거 아닌지 확인".
//  전수(qa/r1442/census.mjs, 163구역) 결과 고칠 것:
//  ① 빈 조각 자리를 채우는 복제 몹(id 'r1206:fill:', R1206)이 사몽 전용 그림(R1394)을 못 받고 옛·임시 그림(R410·R1187·R1233)으로 나옴
//  ② 정예(' · 짙은 형상')는 R380 이름 정규식('( \d+)?$')에 안 걸려 옛 도트(R248 m065)·옛 후보(R1187·R290 m066)로 나옴
//  ③ R380 그림이 정해졌는데 시트가 아직 안 읽힌 첫 순간, 엔진 원본 틀(이야기 몹)의 그림이 1~12칸 번쩍(S-06 청록 뱀 M043·드론 등)
//  ④ 스토리텔러(RF 전용 그림)가 RG-3 에서 임시 그림(R410 m094)
//  ⑤ 회귀: 일반 몹·사몽 몹은 그대로 제 그림, 페이지 오류 0
//  실행: SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1442/r1442-browser.mjs
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',ONLY=process.env.ONLY||'1234';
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

if(ONLY.includes('1'))// ① 복제 몹 — P-2 에서: 그 이름의 사몽 몹(없으면 사몽 몹 하나를 그 이름으로 복제해 둠 — R1394 '@samong:<이름>' 은 구역과 상관없이 이름으로 찾음)을 R1206 place() 와 같은 길로 본뜬다
{const p=await boot();await zone(p,'sz115-P-2',2);
 for(const [nm,re] of [['뿌리에서 쏟아진 잔영',/assets\/r1394\/02-/],['서로의 결말을 먹는 도시',/assets\/r1394\/10-/],['막힌 이름들',/assets\/r1394\/12-/],['성벽과 시곗바늘의 잔해',/assets\/r1394\/13-/]]){
  const made=await p.evaluate(nm=>{const L=(room.enemies||[]).filter(e=>e.hp>0&&/^sm103:/.test(e.id)&&!e.boss&&!e.midboss);let d=L.find(e=>String(e.name).includes(nm));
   if(!d&&L[0]){d=JSON.parse(JSON.stringify(L[0]));Object.assign(d,{id:'sm103:'+room.samongR103.zone+':t1442:'+nm.length,name:nm,x:player.x-2,y:player.y,spawnState:'active'});delete d.r380Checked;delete d.r380Mob;delete d.r248Key;d.hp=d.maxHp;room.enemies.push(d);}
   if(!d)return 0;const snap=JSON.stringify(d);
   for(let k=0;k<2;k++){const m=JSON.parse(snap);Object.assign(m,{id:'r1206:fill:'+room.id+':t'+nm.length+k,x:player.x+2+k,y:player.y+1,homeX:player.x,homeY:player.y,nav:[],navAt:0,attack:null,rangedWindup:0,deadRecorded:false,spawnState:'active',r1206Fill:true});m.hp=m.maxHp;room.enemies.push(m);}return 2;},nm);
  ok(`① 복제 몹 만들기('${nm}' 사몽 몹 본뜸)`,made===2,made);}
 await p.evaluate(()=>{window.__R={};});for(let k=0;k<4;k++){await waitGame(p,2);await skip(p);}
 const R=await p.evaluate(()=>Object.values(__R));
 for(const [nm,re] of [['뿌리에서 쏟아진 잔영',/assets\/r1394\/02-/],['서로의 결말을 먹는 도시',/assets\/r1394\/10-/],['막힌 이름들',/assets\/r1394\/12-/],['성벽과 시곗바늘의 잔해',/assets\/r1394\/13-/]]){
  const F=R.filter(o=>/^r1206:fill:/.test(o.id)&&o.name.includes(nm)&&tot(o)>=5),S=R.filter(o=>/^sm103:/.test(o.id)&&o.name.includes(nm)&&tot(o)>=5);
  ok(`① 복제 몹 '${nm}' 그려짐`,F.length===2,F.length);
  ok(`① 복제 몹 '${nm}' 모두 사몽 전용 그림(90% 이상)`,F.length>0&&F.every(o=>share(o,re)>=.9),F.map(o=>[o.id,o.src]));
  ok(`① 복제 몹 '${nm}' 임시·옛 그림 0`,F.every(o=>share(o,TEMP)===0),F.map(o=>o.src));
  ok(`⑤ 원래 사몽 몹 '${nm}' 은 그대로 사몽 전용 그림`,S.length>0&&S.every(o=>share(o,re)>=.9),S.map(o=>o.src));}
 ok('⑤ 페이지 오류 0(①)',p.__errs.length===0,p.__errs);await p.context().close();}
// ② 정예 + ⑤ 일반
if(ONLY.includes('2')){const p=await boot();const R=await zone(p,'sz162-P-D',16);
 await p.evaluate(()=>{/* 정예가 안 나왔을 때를 대비해 일반 몹 둘을 정예로(엔진 정예와 같은 이름 꼴) — 그림 배정 기억도 지움 */const L=(room.enemies||[]).filter(e=>e.hp>0&&/^sm103:/.test(e.id));for(const [re,nm] of [[/^포구 검은 안개( \d+)?$/,'포구 검은 안개 · 짙은 형상'],[/^부정의 잔영( \d+)?$/,'부정의 잔영 · 짙은 형상']]){if(L.some(e=>e.name===nm))continue;const e=L.find(e=>re.test(e.name));if(e){e.name=nm;delete e.r380Checked;delete e.r380Mob;e.x=player.x+2;e.y=player.y;}}window.__R={};});
 for(let k=0;k<3;k++){await waitGame(p,2);await skip(p);}const R2=await p.evaluate(()=>Object.values(__R));
 for(const [nm,re] of [['포구 검은 안개',/samong-m065-v3/],['부정의 잔영',/samong-m066-v3/]]){
  const E=R2.filter(o=>o.name.startsWith(nm)&&o.name.endsWith('짙은 형상')&&tot(o)>=5),N=R.concat(R2).filter(o=>o.name.startsWith(nm)&&!o.name.includes('짙은')&&tot(o)>=5);
  ok(`② P-D 정예 '${nm} · 짙은 형상' 있음`,E.length>0,E.length);
  ok(`② 정예도 일반과 같은 채택 그림(90% 이상)`,E.length>0&&E.every(o=>share(o,re)>=.9),E.map(o=>o.src));
  ok(`② 정예 옛 도트·옛 후보 0`,E.every(o=>share(o,TEMP)===0),E.map(o=>o.src));
  ok(`⑤ 일반 '${nm}' 은 그대로 채택 그림`,N.length>0&&N.every(o=>share(o,re)>=.9),N.map(o=>o.src));}
 ok('⑤ 페이지 오류 0(②)',p.__errs.length===0,p.__errs);await p.context().close();}
// ③ 첫 순간 번쩍 — R380 시트 경로를 잠깐 '안 읽힘'으로
if(ONLY.includes('3')){const p=await boot();
 /* R380 시트 경로는 구역에 들어선 뒤 0.8 게임초까지 '아직 안 읽힘'으로 보이게 한다(느린 망에서 처음 받는 동안과 같음). 몹 배정 기억은 건드리지 않는다 */
 await p.evaluate(()=>{const base=readyImage;window.__RO=Infinity;readyImage=function(pp,...a){if(time<window.__RO&&/assets\/r380\/mobs\//.test(String(pp)))return null;return base.call(this,pp,...a);};});
 for(const z of ['sz115-S06-6','sz115-S06-1']){await p.evaluate(()=>{window.__RO=Infinity;});
  await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},z);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);
  await p.evaluate(()=>{window.__R={};window.__RO=time+.8;player.invincible=1e9;});
  for(let k=0;k<5;k++){await pull(p);await waitGame(p,1.2);await skip(p);}
  const R=await p.evaluate(()=>Object.values(__R));const A=R.filter(o=>o.r380&&tot(o)>=3);if(process.env.DEBUG)console.log(JSON.stringify(R.map(o=>[o.name,o.r380,tot(o),o.first.slice(0,3)])).slice(0,1500));
  ok(`③ ${z} R380 그림 정해진 몹이 시트가 읽힌 뒤 제 그림(R380·그 위 사몽 전용 R1394)으로 그려짐`,A.length>0&&A.every(o=>share(o,/assets\/r380\/mobs\/|assets\/r1394\/|^r409:outline/)>=.9),A.map(o=>[o.name,o.src]));
  const badF=R.filter(o=>o.r380&&share(o,TEMP)>0).map(o=>[o.name,o.first]);
  ok(`③ ${z} 처음 그려질 때도 엔진 원본 틀(다른 몹) 그림 0`,badF.length===0,badF);}
 ok('⑤ 페이지 오류 0(③)',p.__errs.length===0,p.__errs);await p.context().close();}
// ④ 스토리텔러 RG-3
if(ONLY.includes('4')){const p=await boot();const R=await zone(p,'sz115-RG-3',10);const S=R.filter(o=>/스토리텔러/.test(o.name)&&tot(o)>=3);
 ok('④ RG-3 스토리텔러 있음',S.length>0,S.length);
 ok('④ RG-3 스토리텔러도 제 그림(samong-rf-storyteller)',S.length>0&&S.every(o=>share(o,/samong-rf-storyteller/)>=.9),S.map(o=>o.src));
 ok('⑤ 페이지 오류 0(④)',p.__errs.length===0,p.__errs);await p.context().close();}
await b.close();console.log(`R1442 browser: ${n-bad}/${n} PASS`);process.exit(bad?1:0);
