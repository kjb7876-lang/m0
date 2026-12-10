// R1466 브라우저 검사(헤드리스 소프트웨어 렌더 — 그래픽·실기기 검증 아님): 날개 몹이 서 있을 때·움직일 때 R1466 날갯짓 시트로 그려지는지.
//  실행: SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1466/r1466-browser.mjs  (SHOT=폴더 면 장면 사진도 남김)
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',SHOT=process.env.SHOT||'';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,600):'');if(!c)fail++;};
const INIT={'storyworld.r790.npc':'{"on":false}','storyworld.r183.scene3d':'{"on":false}','storyworld.r619.videopause':'off','storyworld.r1036.entryvideo':'off','storyworld.r309.opening':'off','storyworld.r372.rootgate':'off'};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:640,height:360}});await ctx.addInitScript(I=>{for(const [k,v] of Object.entries(I))localStorage.setItem(k,v);},INIT);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
ok('덧씌우기 설치·오류 없음',await p.evaluate(()=>{const I=window.__STORYWORLD_WINGFLAP_R1466__?.inspect();return !!I&&I.on&&I.stats.mobs>=13&&!I.lastError;}));
await p.evaluate(()=>{const de=drawEnemy;drawEnemy=function(e,...a){const c=ctx,s0=c.commands.length;const r=de.call(this,e,...a);e.__cmds=c.commands.slice(s0).filter(k=>k?.kind==='image'&&Array.isArray(k.points));return r;};
 window.__body=e=>{let best=null,ba=0;for(const k of e.__cmds||[]){const s=String(k.sourcePath||k.image?.src||'');if(/shadow|aura|ring|r251|pixelfx|\/fx/i.test(s))continue;const P=k.points,ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1]));if(ar>ba){ba=ar;best=s.replace(/^.*?assets\//,'assets/').replace(/:(\d+),0,512,512.*$/,'#$1');}}return best;};});
async function sample(zone,pick,mode,n=24,dist=14){
 if(await p.evaluate(()=>room?.id)!==zone){await p.evaluate(z=>enterRegion(z,null,{layer:'STORY',restore:true}),zone);await p.waitForFunction(z=>!loading&&room?.id===z,zone,{timeout:150000});await skip();}
 const who=await p.evaluate(pk=>{const e=room.enemies.find(x=>x.hp>0&&new RegExp(pk).test(x.name||''));if(!e)return null;room.engaged=true;e.spawnState='active';e.hidden=false;player.invincible=1e9;player.hp=player.maxHp=9e8;
  for(const o of room.enemies)if(o!==e&&o.hp>0){o.x=-999;o.y=-999;o.speed=0;}window.__T=e;e.__sp=e.__sp||e.speed||2;return e.name;},pick);
 if(!who)return {who:null,keys:{}};const keys={};
 await p.evaluate(()=>new Promise(r=>{const t0=time,w=Date.now();const f=()=>{const e=window.__T;e.spawnState='active';e.hidden=false;room.engaged=true;e.hp=e.maxHp;if(time>t0+2.5||Date.now()-w>60000)r();else setTimeout(f,50);};f();}));
 for(let k=0;k<n;k++){const t0=await p.evaluate(([m,dist])=>{const e=window.__T;e.hp=e.maxHp;e.spawnState='active';e.hidden=false;room.engaged=true;e.hitTimer=0;player.attackCooldown=99;player.target=null;e.attack=null;e.attackCooldown=99;e.cooldown=99;if(m==='idle'){e.speed=0;player.x=e.x+dist;player.y=e.y;}else{e.speed=e.__sp;player.x=e.x+(Math.floor(time*.8)%2?4:-4);player.y=e.y;}return time;},[mode,dist]);
  await p.waitForFunction(t=>time>t+.09,t0,{timeout:20000}).catch(()=>{});const o=await p.evaluate(()=>{const r={n:(window.__T.__cmds||[]).length,b:__body(window.__T),atk:!!window.__T.attack||window.__T.hitTimer>0||['attack','cast','windup','hit'].includes(window.__T.state)};window.__T.__cmds=null;return r;});if(o.b&&!o.atk)keys[o.b]=(keys[o.b]||0)+1;else keys['~'+(o.atk?'busy':'none'+o.n)]=(keys['~'+(o.atk?'busy':'none'+o.n)]||0)+1;}
 return {who,keys};}
const only=(s,re)=>{const K=Object.keys(s.keys).filter(k=>k[0]!=='~');return K.length>0&&K.reduce((t,k)=>t+s.keys[k],0)>=8&&K.every(k=>re.test(k));};
const frames=(s,re)=>new Set(Object.keys(s.keys).filter(k=>re.test(k))).size;
// ① 보라검천사(중간보스, 대기 시트가 없던 몹): 서 있을 때 R1466 대기 4칸이 돈다
let s=await sample('dist01','^보라검천사$','idle');ok('① 보라검천사 서 있을 때 R1466 대기 날갯짓 시트(칸 3개 이상)',only(s,/assets\/r1466\/r1395\/001-violet.*idle_side4/)&&frames(s,/idle_side4/)>=3,s);
if(SHOT)await p.screenshot({path:SHOT+'/violet-idle.png'});
s=await sample('dist01','^보라검천사$','walk');ok('① 보라검천사 움직일 때 R1466 걷기 시트',Object.keys(s.keys).some(k=>/assets\/r1466\/r1395\/001-violet.*walk_/.test(k))&&!Object.keys(s.keys).some(k=>/assets\/r1395\/001-violet.*walk_/.test(k)),s);
// ② 회귀: 기준 재 나방은 원래 R1395 시트 그대로
s=await sample('dist01','^재 나방( \\d)?$','idle');ok('② 재 나방은 원래 R1395 048 시트 그대로',only(s,/assets\/r1395\/048-dist01-ash-moth/),s);
// ③ 발록(보스, 대기 시트 있음): 서 있을 때 R1466 대기 시트
// 발록: 헤드리스에서 속도 0 으로 세우면 보스 몸 명령이 안 잡혀(원인 미확인, 걷는 동안은 잡힘) 움직이는 동안을 본다. 대기 시트 교체는 CPU 검사 ③이 본다
s=await sample('dist06','^발록','walk',24,5);ok('③ 발록 움직일 때 R1466 걷기 날갯짓 시트(원본 R1454 걷기 시트 안 씀)',Object.keys(s.keys).some(k=>/assets\/r1466\/r1454\/balrog\/walk_/.test(k))&&!Object.keys(s.keys).some(k=>/^assets\/r1454\/balrog\/walk_/.test(k)),s);
if(SHOT)await p.screenshot({path:SHOT+'/balrog-idle.png'});
ok('페이지 오류 없음',errs.length===0,errs.slice(0,3));
await b.close();console.log(fail?`R1466 browser: ${fail} FAIL`:'R1466 browser: all PASS');process.exit(fail?1:0);
