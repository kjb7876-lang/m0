// R1496 완전 3D 조작·전투를 쿼터뷰와 맞춤 브라우저 검사(사용자 12-18 23:06Z·23:08Z).
//  ① 기본 = 키보드 방식·보스 고정 켬, 숫자키 1 좌·2 우·3 위·4 아래, 5 고정 켜고 끄기
//  ② D 공명 방어: 누르는 동안 guardT, 첫 0.2초 완벽 방어(맞아도 체력 그대로·parries 증가)
//  ③ W·E·R·F 기술: 쓰면 재사용 대기·보스 체력 감소·nightglass 이펙트(있으면) 생김
//  ④ 걷기 모션 속도가 1보다 빠름(이동 5 m/s)  ⑤ Esc·4 → 마우스 방식: WASD 이동, Shift 블링크, 안내·칸 바뀜, 다시 4 로 키보드
//  ⑥ 오류 0. 헤드리스 소프트웨어 렌더링(실기기 GPU·자연 플레이 아님).
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/mnt/project-files/r1496/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
try{fs.mkdirSync(OUT,{recursive:true});}catch(_){}
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const ctx=await b.newContext({viewport:{width:960,height:540}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL+'?tower3d87=1');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const st=()=>p.evaluate(A+'.state()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
const waitT=async(sec,wall=120000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(120);}return st();};
// A 는 누르고 있는 동안 도는 장면에서만 나간다: 게임 시간이 한 칸 갈 때까지 누른다(R3350)
const tapA=async()=>{await p.keyboard.down('a');await waitT(1e-4);await p.keyboard.up('a');};
const N=await p.evaluate(A+'.pure.trialFloor(window.__STORYWORLD_TOWER_R1431__.roster())');
await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),N);
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000});
await waitT(1.5);
// ① 기본
{const s=await st();ok('① 기본 조작 = 키보드 방식, 보스 고정 켬',s.ctrl==='kb'&&s.lockOn,{ctrl:s.ctrl,lock:s.lockOn});
 const slots=await p.evaluate(()=>[...document.querySelectorAll('#r1487Hud .slots span')].map(e=>e.innerText.replace(/\n/g,' ')));ok('① 칸 = A 공격·S 블링크·D 공명·Q 고유기·W·E·R 기술·F EGO·5 고정',slots.length===9&&/^D 공명/.test(slots[2])&&/^F EGO/.test(slots[7])&&/^5 고정/.test(slots[8]),slots);
 try{await p.screenshot({path:OUT+'kb-start.png'});}catch(_){}
 await p.keyboard.press('5');await waitT(.1);ok('① 5 → 보스 고정 끔',!(await st()).lockOn);
 await qa('heroInvuln',true);await qa('freezeBoss',true);await qa('heroAt',0,3);await qa('bossAt',0,-3);await qa('look',0,-.3);await waitT(.3);
 const y0=(await st()).look.yaw;await p.keyboard.down('1');await waitT(.4);await p.keyboard.up('1');const y1=(await st()).look.yaw;await p.keyboard.down('2');await waitT(.6);await p.keyboard.up('2');const y2=(await st()).look.yaw;
 ok('① 1 왼쪽·2 오른쪽',y1>y0+.4&&y2<y1-.6,{y0,y1,y2});
 const p0=(await st()).look.pitch;await p.keyboard.down('3');await waitT(.3);await p.keyboard.up('3');const p1=(await st()).look.pitch;await p.keyboard.down('4');await waitT(.5);await p.keyboard.up('4');const p2=(await st()).look.pitch;
 ok('① 3 위·4 아래',p1>p0+.1&&p2<p1-.2,{p0,p1,p2});
 await p.keyboard.press('5');await waitT(1.4);const s2=await st();const want=Math.atan2(-(s2.boss.x-s2.hero.x),-(s2.boss.z-s2.hero.z));ok('① 5 다시 → 보스 쪽으로 고정',s2.lockOn&&Math.abs(Math.atan2(Math.sin(s2.look.yaw-want),Math.cos(s2.look.yaw-want)))<.15,{y:s2.look.yaw,want});
 ok('① 숫자키가 공격·스킬을 쓰지 않음',(await st()).cd.atk===0&&(await st()).cd.skill===0);}
// ② 공명 방어
{await qa('heroInvuln',false);await qa('heroHp',.8);
 // 헤드리스는 게임 시간이 느리고 evaluate 사이에 시간이 흐름 → D 를 누른 뒤 공명 방어가 시작된 바로 그 프레임 안(0.2초 창)에서 맞힘
 const r=await p.evaluate(()=>new Promise(res=>{const W=window.__STORYWORLD_TOWER_FULL3D_R1487__;window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD',key:'d',bubbles:true}));
  const t0=performance.now();(function poll(){const g=W.state().guardT;if(g>=0&&g<.2){const h0=W.state().hero.hp;const got=W.qa.hurt(.14);return res({g,h0,h1:W.state().hero.hp,got,par:W.inspect().stats.parries||0});}
   if(performance.now()-t0>20000)return res({timeout:true,g});requestAnimationFrame(poll);})();}));
 ok('② D 누르는 동안 공명 방어',r.g>=0,{g:r.g});
 ok('② 첫 0.2초 완벽 방어 → 체력 그대로·완벽 방어 셈',r.h1===r.h0&&r.par>=1,r);
 await waitT(.35);const r2=await p.evaluate(()=>{const W=window.__STORYWORLD_TOWER_FULL3D_R1487__;const h0=W.state().hero.hp;W.qa.hurt(.14);return {h0,h1:W.state().hero.hp,mul:W.inspect().stats.lastHurtMul};});
 ok('② 그 뒤엔 피해 줄임(30% × 방어율 × 난이도)',r2.h1<r2.h0&&r2.mul>0&&r2.mul<=.45,r2);
 await p.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyD',key:'d',bubbles:true})));await waitT(.1);ok('② 놓으면 끝·재사용 대기',(await st()).guardT<0&&(await st()).cd.guard>0);
 await qa('heroInvuln',true);await waitT(1);}
// ③ 기술
{await qa('freezeBoss',true);await qa('heroAt',0,-.4);await qa('bossAt',0,-2.4);await qa('look',0,-.25);await qa('bossHp',.9);await waitT(1.2);
 for(const k of ['w','e','r','f']){const h0=(await st()).boss.hp;await p.keyboard.press(k);await waitT(k==='r'?1.6:.9);const s=await st();const ck=k==='f'?'ego':k;
  ok('③ '+k.toUpperCase()+' 기술 → 재사용 대기·보스 체력 감소',s.cd[ck]>0&&s.boss.hp<h0-.002,{cd:s.cd[ck],h0,h1:s.boss.hp});
  if(k==='e'){try{await p.screenshot({path:OUT+'skill-e.png'});}catch(_){}}await waitT(1.1);}
 const ins=await p.evaluate(A+'.inspect().stats');const hfOn=await p.evaluate(()=>{const H=window.__STORYWORLD_TOWER_HEROFX_R1511__;return !!(H&&H.on());});
 /* R1511(사용자 12-20 '탑 3D 스킬이펙트 개선'): 켜져 있으면 W·E·R·EGO 는 nightglass 대신 영웅 프레임 시트 → 기술마다 시트 판이 생겼는지 본다 */
 if(hfOn)ok('③ 기술마다 이펙트 생김(R1511 프레임 시트)',ins.hfx&&['w','e','r','ego'].every(k=>ins.hfx[k]>=1),{hfx:ins.hfx});
 else ok('③ 절차적 3D 이펙트(nightglass) 읽힘·기술마다 생김',ins.ng==='ready'&&ins.ngCasts&&Object.keys(ins.ngCasts).length>=4,{ng:ins.ng,casts:ins.ngCasts});}
// ④ 걷기 모션 속도
{await qa('heroAt',0,6);await qa('look',0,-.3);await p.keyboard.down('ArrowLeft');await waitT(.5);const s=await st();await p.keyboard.up('ArrowLeft');ok('④ 걸을 때 걷기 동작이 빨라짐(발 미끄러짐 줄임)',s.walkTS>1.5,{ts:s.walkTS});}
// ⑤ 마우스 방식
{await p.keyboard.press('Escape');await waitT(.05);await p.keyboard.press('4');await p.waitForTimeout(200);const lbl=await p.evaluate(()=>document.querySelector('#r1487Hud [data-r87="ctrl"]').textContent);
 await p.keyboard.press('1');await waitT(.2);let s=await st();ok('⑤ Esc·4 → 마우스 방식(오버워치식), 보스 고정 기본 끔',s.ctrl==='mouse'&&!s.lockOn&&/마우스/.test(lbl),{ctrl:s.ctrl,lock:s.lockOn,lbl});
 const hint=await p.evaluate(()=>document.querySelector('#r1487Hud .r87-hint').innerText);ok('⑤ 안내가 WASD·좌클릭·Shift',/WASD/.test(hint)&&/좌클릭/.test(hint)&&/Shift/.test(hint),hint);
 try{await p.screenshot({path:OUT+'mouse-preset.png'});}catch(_){}
 await qa('heroAt',0,4);await qa('look',0,-.3);await waitT(.2);const a=(await st()).hero;await p.keyboard.down('w');await waitT(.5);await p.keyboard.up('w');const c=(await st()).hero;ok('⑤ W → 앞(북)으로 걸음',c.z<a.z-.8,{a,c});
 const a2=(await st()).hero;await p.keyboard.press('Shift');await waitT(.4);const c2=(await st()).hero;ok('⑤ Shift → 블링크',Math.hypot(c2.x-a2.x,c2.z-a2.z)>1,{a2,c2});
 const h0=(await st()).boss.hp;await qa('heroAt',0,-.4);await waitT(1.2);await p.keyboard.press('e');await waitT(.6);ok('⑤ E → 고유기',(await st()).cd.skill>0);
 await p.keyboard.press('Escape');await waitT(.05);await p.keyboard.press('4');await p.keyboard.press('1');await waitT(.2);ok('⑤ 다시 4 → 키보드 방식',(await st()).ctrl==='kb');}
// ⑦ 원거리 영웅(기억사수): 원거리 방어율(더 맞음)·W 관통탄·E 부채꼴·R 낙하 폭격도 보스에 닿음
{await p.evaluate(A+'.leave3d("quarter")');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:30000});
 await p.evaluate(()=>{player.hero='gunner';player.personaHeroR1113=false;player.egoSovereignR1046=false;});await p.evaluate(A+'.enter3d()');
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000}).catch(()=>{});await waitT(1);
 let s=await st();ok('⑦ 기억사수 = 원거리',s.kind==='ranged',s.kind);
 await qa('heroInvuln',false);await qa('heroHp',.9);const hr=await p.evaluate(()=>{const W=window.__STORYWORLD_TOWER_FULL3D_R1487__;W.qa.hurt(.1);return W.inspect().stats.lastHurtMul;});
 await qa('heroInvuln',true);ok('⑦ 원거리는 받는 피해 1.25배(근거리 0.8배보다 큼)',hr>=1.2,hr);
 await qa('freezeBoss',true);await qa('heroAt',0,4);await qa('bossAt',0,-2);await qa('bossHp',.9);await p.keyboard.press('5');await waitT(1.4);if(!(await st()).lockOn){await p.keyboard.press('5');await waitT(1.4);}
 for(const k of ['w','e','r']){const h0=(await st()).boss.hp;await p.keyboard.press(k);await waitT(k==='r'?2.2:1.4);const s2=await st();ok('⑦ 원거리 '+k.toUpperCase()+' → 보스 체력 감소',s2.boss.hp<h0-.002&&s2.cd[k]>0,{h0,h1:s2.boss.hp});
  if(k==='w'){try{await p.screenshot({path:OUT+'ranged-w.png'});}catch(_){}}await waitT(1);}
 const st7=await p.evaluate(A+'.inspect().stats'),hfOn7=await p.evaluate(()=>{const H=window.__STORYWORLD_TOWER_HEROFX_R1511__;return !!(H&&H.on());});
 if(hfOn7){ok('⑦ 원거리 이펙트(R1511 기억사수 프레임 시트 W·E·R)',st7.hfx&&['w','e','r'].every(k=>st7.hfx[k]>=1),st7.hfx);
  await tapA();const ops=[];for(let i=0;i<6;i++){await waitT(.08);ops.push(...(await qa('fxList')).filter(f=>/^x:/.test(f.key)&&f.vis&&f.role!=='hit').map(f=>f.op));}const cm=Math.max(0,...ops);ok('⑦ 이펙트 불투명도 ≤ .666(R1511 시트)',ops.length>0&&cm>0&&cm<=.666,{cm,n:ops.length});}
 else{const c=st7.ngCasts||{};ok('⑦ 원거리 이펙트(choir-rail·paper-tempest·crownfall)',c['choir-rail']>=1&&c['paper-tempest']>=1&&c['crownfall']>=1,c);const cm=st7.ngCapMax;ok('⑦ 이펙트 불투명도 배율 ≤ .666(첫 0.1초 .6)',typeof cm==='number'&&cm>0&&cm<=.666,cm);}}
const ins=await p.evaluate(A+'.inspect()');ok('⑥ 오버레이 오류 0·페이지 오류 0',ins.stats.errors===0&&errs.length===0,{e:ins.lastError,errs:errs.slice(0,3)});
await b.close();console.log(fail?'R1496 브라우저 실패 '+fail:'R1496 브라우저 통과');process.exit(fail?1:0);
