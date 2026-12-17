// R1487e 손질 검사(사용자 12-17 14:37Z "영웅이 환도로 바뀜·발이 땅에 묻힘·키 통일") — 헤드리스 소프트웨어 렌더링(실기기 GPU·자연 플레이 아님).
//  ① 결투단·바닥 여러 자리에서 영웅 발 = 그 자리 바닥(±6 cm), 결투단 높이 > 0 인 자리 있음, 보스도 그 자리 바닥 높이
//  ② 같은 탑 방에서 쿼터뷰로 갔다가 영웅을 바꾸고 다시 완전 3D → 새 영웅 모델(환도로 남지 않음)
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/mnt/project-files/r1487/v5/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
try{fs.mkdirSync(OUT,{recursive:true});}catch(_){}
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:640,height:360}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL+'?tower3d87=1');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const st=()=>p.evaluate(A+'.state()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
const waitT=async(sec,wall=90000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(120);}return st();};
const N=await p.evaluate(A+'.pure.trialFloor(window.__STORYWORLD_TOWER_R1431__.roster())');
await p.evaluate(()=>{player.hero='hwando';});
await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),N);
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000});
await qa('heroInvuln',true);await qa('freezeBoss',true);await qa('bossAt',8,-8);await waitT(.3);
// ① 바닥 높이
const pts=[[0,0],[0,-2],[1.5,-1.5],[-2,1],[0,3],[0,6],[-7,7],[6,2]];let maxUp=0,bad=[];
for(const [x,z] of pts){await qa('heroAt',x,z);await waitT(.5);const f=await qa('feet');if(!f||f.feet==null||f.floor==null){bad.push({x,z,f});continue;}maxUp=Math.max(maxUp,f.floor);if(Math.abs(f.feet-f.floor)>.06)bad.push({x,z,f});}
ok('① 영웅 발 = 그 자리 바닥(±6 cm), 8곳',bad.length===0,bad);
ok('① 결투단처럼 0보다 높은 바닥 자리 있음(검사가 단 위도 봄)',maxUp>.08,{maxUp});
await qa('heroAt',0,-1);await waitT(.5);try{await p.screenshot({path:OUT+'feet-on-dais.png'});}catch(_){}
await qa('bossAt',0,-3);await waitT(.6);{const f=await qa('feet');ok('① 보스도 그 자리 바닥 높이에 섬',f&&f.boss&&Math.abs(f.boss.y-f.boss.g)<.03,f&&f.boss);}
// ③ 바닥 이펙트(경고 고리·착지)가 결투단 속에 묻히지 않음, 공중 이펙트도 단 높이만큼 올라감
await qa('freezeBoss',false);await qa('bossAt',0,-1);await qa('heroAt',0,2.2);await waitT(.2);await qa('bossAct','swing');await waitT(.15);
{const L=await qa('fxList');const g=L.filter(f=>f.use==='ground');ok('③ 바닥 이펙트가 그 자리 바닥 위(단 위 포함)',g.length>0&&g.every(f=>f.y>=f.g+.02&&f.y<=f.g+.2),L);ok('③ 검사 자리가 단 위',g.some(f=>f.g>.08),g);}
await qa('freezeBoss',true);
// ② 영웅 바꾸고 다시 완전 3D
await p.evaluate(A+'.leave3d("quarter")');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:30000});
await p.evaluate(()=>{player.hero='slayer';});await p.evaluate(A+'.enter3d()');
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000}).catch(()=>{});
{const s=await st();ok('② 같은 방에서 영웅을 바꾸면 새 영웅 모델(slayer)',s.active&&s.heroId==='slayer',{a:s.active,id:s.heroId});}
// ④ 키 통일(쿼터뷰 R291 배치): A 공격·S 블링크·Q 고유기·방향키 이동, Space·W·D 는 아무 일 없음, 쿼터뷰에서 V → 완전 3D
await qa('freezeBoss',true);await qa('bossAt',0,-1);await qa('heroAt',0,1.2);await qa('look',0,-.25);await waitT(1.1);
{const h0=(await st()).boss.hp;await p.keyboard.down('a');await waitT(1);await p.keyboard.up('a');const h1=(await st()).boss.hp;ok('④ A(누르기) → 기본 공격으로 보스 체력 감소',h1<h0-.005,{h0,h1});}
{await qa('heroAt',-4,4);await waitT(.3);const a=(await st()).hero;await p.keyboard.down('ArrowLeft');await waitT(.4);await p.keyboard.up('ArrowLeft');const b2=(await st()).hero;ok('④ ← → 왼쪽(-X)',b2.x<a.x-.5,{a,b2});}
{await waitT(.6);const a=(await st()).hero;await p.keyboard.press('Space');await p.keyboard.down('w');await p.keyboard.down('d');await waitT(.5);await p.keyboard.up('w');await p.keyboard.up('d');const b2=(await st()).hero;ok('④ Space·W·D 는 완전 3D 에서 움직이지 않음(쿼터뷰에선 다른 뜻)',Math.hypot(b2.x-a.x,b2.z-a.z)<.05,{a,b2});}
{const a=(await st()).hero;await p.keyboard.press('s');await waitT(.4);const b2=(await st()).hero;ok('④ S → 블링크(짧게 미끄러짐)',Math.hypot(b2.x-a.x,b2.z-a.z)>1,{a,b2});}
{await p.keyboard.press('v');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:20000});await p.waitForTimeout(800);
 const vis=await p.evaluate(()=>{const b=document.getElementById('r1487Btn');return !!b&&getComputedStyle(b).display!=='none';});
 await p.keyboard.press('v');await p.waitForFunction(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:60000}).catch(()=>{});
 ok('④ V 로 쿼터뷰 ↔ 완전 3D 오감(쿼터뷰에서도 V)',vis&&(await st()).active,{vis});}
const hint=await p.evaluate(()=>document.querySelector('#r1487Hud .r87-hint').innerText);ok('④ 안내에 쿼터뷰와 같은 키',/방향키/.test(hint)&&!/WASD/.test(hint),hint);
ok('오버레이 오류 0·페이지 오류 0',(await p.evaluate(A+'.inspect().stats.errors'))===0&&errs.length===0,errs.slice(0,3));
await b.close();console.log(fail?'R1487e 브라우저 검사 실패 '+fail:'R1487e 브라우저 검사 통과');process.exit(fail?1:0);
