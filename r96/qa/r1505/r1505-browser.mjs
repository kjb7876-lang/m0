// R1505 완전 3D 탑 입력 고착·늦은 돌진 피해 브라우저 검사(Dots·Gemini 148 후보 독립 검수, 2026-12-20).
//  실제 게임을 열어 탑 완전 3D 싸움에 들어간 뒤, 실제 키·마우스 이벤트와 창 blur 로:
//  ① SWB-004 키보드 D 공명 누른 채 blur → guard 풀림·공명 끝남  ② A 누른 채 blur 뒤 좌클릭 떼기 → 공격이 다시 눌리지 않음
//  ③ 마우스 방식 우클릭 공명 누른 채 blur → guard·mguard 풀림  ④ D 누른 채 일시정지 → 풀림, 풀기 뒤 다시 안 켜짐
//  ⑤ SWB-002 근접 W 돌진 직후 일시정지 → 멈춘 동안 보스 체력 그대로, 풀면 적중(정상 경로)  ⑥ 정상 경로: D 누르면 공명 켜짐  ⑦ 오류 0
//  헤드리스 소프트웨어 렌더링 — 실기기 GPU·자연 플레이 아님.
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,300):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const ctx=await b.newContext({viewport:{width:640,height:360}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL+'?tower3d87=1');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const st=()=>p.evaluate(A+'.state()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
const waitT=async(sec,wall=120000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(100);}return st();};
const N=await p.evaluate(A+'.pure.trialFloor(window.__STORYWORLD_TOWER_R1431__.roster())');
await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),N);
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:300000});
await qa('heroInvuln',true);await qa('freezeBoss',true);await waitT(1);
const blur=()=>p.evaluate(()=>window.dispatchEvent(new Event('blur')));
const canvasEv=(type,button)=>p.evaluate(([type,button])=>{const c=[...document.querySelectorAll('#stage canvas')].find(c=>c.offsetWidth>0)||document.querySelector('#stage');c.dispatchEvent(new MouseEvent(type,{button,buttons:button===2?2:1,bubbles:true,cancelable:true,clientX:320,clientY:180}));},[type,button]);
// ⑥·① 키보드 D
{await p.keyboard.down('d');const s0=await waitT(.15);ok('⑥ 정상: D 누르면 공명 켜짐',s0.held.guard&&s0.guardT>=0,{held:s0.held,g:s0.guardT});
 await blur();const s1=await st();ok('① D 누른 채 blur → guard 풀림',!s1.held.guard&&!s1.held.mguard,s1.held);
 const s2=await waitT(.3);ok('① blur 뒤 공명 끝남(자동 재발동 없음)',s2.guardT<0,{g:s2.guardT});
 await p.keyboard.up('d');await waitT(2.2);const s3=await st();ok('① 쿨다운 지나도 다시 안 켜짐',s3.guardT<0&&!s3.held.guard,{g:s3.guardT});}
// ② A 누른 채 blur → 좌클릭 떼기
{await p.keyboard.down('a');await waitT(.1);ok('② 정상: A 누르면 공격 눌림',(await st()).atk===true);
 await blur();await canvasEv('mouseup',0);const s=await st();ok('② blur 뒤 좌클릭 떼기 → 공격 다시 안 눌림(katk 비움)',s.atk===false&&!s.held.katk,{atk:s.atk,held:s.held});
 await p.keyboard.up('a');}
// ③ 마우스 방식 우클릭 공명
{await qa('preset','mouse');await canvasEv('mousedown',2);const s0=await st();ok('③ 정상: 우클릭 공명 눌림',s0.held.guard&&s0.held.mguard,s0.held);
 await blur();const s1=await st();ok('③ 우클릭 누른 채 blur → guard·mguard 풀림',!s1.held.guard&&!s1.held.mguard,s1.held);
 await canvasEv('mouseup',2);await qa('preset','kb');}
// ④ 일시정지
{await waitT(2.2);await p.keyboard.down('d');await waitT(.1);await p.evaluate(A+'.setPause(true)');const s1=await st();ok('④ D 누른 채 일시정지 → guard 풀림',!s1.held.guard,s1.held);
 await p.evaluate(A+'.setPause(false)');const s2=await waitT(.2);ok('④ 회귀: 풀기 뒤 다시 켜지지 않음',!s2.held.guard&&s2.atk===false,s2.held);await p.keyboard.up('d');}
// ⑤ SWB-002 W 돌진 + 일시정지
{const s=await st();ok('⑤ 근접 영웅(돌진 W)',s.kind==='melee',{kind:s.kind});
 await waitT(4.2);
 const b0=await st();await qa('heroAt',b0.boss.x,b0.boss.z+3.2);await qa('look',0,-.25);await waitT(.6);
 const r=await p.evaluate(()=>{const W=window.__STORYWORLD_TOWER_FULL3D_R1487__;const h0=W.state().boss.hp;window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',key:'w',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',key:'w',bubbles:true}));
  return new Promise(res=>{(function poll(){const s=W.state();if(s.cd&&s.cd.w>0){W.setPause(true);return res({h0,cast:W.state().boss.hp});}requestAnimationFrame(poll);})();});});
 await p.waitForTimeout(1500);const h1=(await st()).boss.hp;ok('⑤ 돌진 직후 일시정지 1.5초 동안 보스 체력 그대로(늦은 피해 없음)',h1===r.cast,{h0:r.h0,cast:r.cast,h1});
 await p.evaluate(A+'.setPause(false)');const s2=await waitT(.6);ok('⑤ 정상: 풀면 돌진 적중(게임 시간 0.18초 뒤)',s2.boss.hp<r.cast,{cast:r.cast,after:s2.boss.hp});}
const ins=await p.evaluate(A+'.inspect()');ok('⑦ 페이지 오류·오버레이 오류 0',errs.length===0&&!ins.lastError,{errs,last:ins.lastError});
await b.close();console.log(fail?`R1505 browser FAIL ${fail}`:'R1505 browser PASS');process.exit(fail?1:0);
