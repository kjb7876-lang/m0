// R1487k 숫자키 시점 브라우저 검사(사용자 12-18 08:12Z "완전 3d에서 키보드만으로 플레이가능하게 숫자키이용해서 화면이나 시야 마우스사용안하고도 조절가능하게").
//  마우스를 한 번도 쓰지 않고(키보드 입력만) 완전 3D 에서: ① 5·6·7·8·9·0 시점 ② 3 보스 고정 → A 로 보스 맞힘, 5 누르면 고정 꺼짐
//  ③ Esc 메뉴 1 계속·2 쿼터뷰, V 복귀 ④ 키보드만으로 보스 처치까지 ⑤ 주소 없이 들어가 고르기 창 0·2 로 완전 3D.
//  헤드리스 소프트웨어 렌더링(실기기 GPU·자연 플레이 아님). 시작 화면·저장칸 고르기와 검사용 777·층 이동만 스크립트로 한다.
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/mnt/project-files/r1487k/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
try{fs.mkdirSync(OUT,{recursive:true});}catch(_){}
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
async function boot(q){const ctx=await b.newContext({viewport:{width:640,height:360}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
 await p.goto(URL+q);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 const N=await p.evaluate(A+'.pure.trialFloor(window.__STORYWORLD_TOWER_R1431__.roster())');return {p,errs,N};}
const mk=p=>{const st=()=>p.evaluate(A+'.state()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
 const waitT=async(sec,wall=90000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(120);}return st();};
 const hold=async(key,sec)=>{await p.keyboard.down(key);await waitT(sec);await p.keyboard.up(key);await waitT(.05);return (await st()).look;};return {st,qa,waitT,hold};};
// ── 본 검사 ──
{const {p,errs,N}=await boot('?tower3d87=1');const {st,qa,waitT,hold}=mk(p);
 await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),N);
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000});
 await qa('heroInvuln',true);await qa('freezeBoss',true);await qa('heroAt',0,3);await qa('bossAt',0,-3);await qa('look',0,-.3);await waitT(1.2);
 {const hint=await p.evaluate(()=>document.querySelector('#r1487Hud .r87-hint').innerText);ok('안내에 숫자키 시점(R1496 1좌 2우 3위 4아래·5 고정)',/시점 1좌 2우 3위 4아래/.test(hint)&&/5 보스 고정/.test(hint),hint);}
 {const s0=(await st()).look;const l=await hold('1',.4);ok('① 1 누르는 동안 왼쪽으로 돎',l.yaw>s0.yaw+.4,{s0,l});const l2=await hold('2',.8);ok('① 2 누르는 동안 오른쪽으로 돎',l2.yaw<l.yaw-.8,{l,l2});}
 {const s0=(await st()).look;const l=await hold('3',.3);ok('① 3 위로 보기',l.pitch>s0.pitch+.15,{s0,l});const l2=await hold('4',.5);ok('① 4 아래로 보기',l2.pitch<l.pitch-.2,{l,l2});}
 {const s0=(await st()).look;const l=await hold('9',.4);ok('① 9 가까이',l.dist<s0.dist-.6,{s0,l});const l2=await hold('0',.8);ok('① 0 멀리',l2.dist>l.dist+1.5,{l,l2});
  const cy0=(await st()).cam;await hold('4',.3);const cy1=(await st()).cam;ok('① 카메라가 실제로 움직임(그려지는 화면)',Math.hypot(cy1.x-cy0.x,cy1.y-cy0.y,cy1.z-cy0.z)>.05,{cy0,cy1});}
 try{await p.screenshot({path:OUT+'keys-hud.png'});}catch(_){}
 // ② 보스 고정
 await qa('look',Math.PI*.9,-.3);await waitT(.2);
 {const h0=(await st()).boss.hp;await p.keyboard.press('5');await waitT(1.6);const s=await st();const want=Math.atan2(-(s.boss.x-s.hero.x),-(s.boss.z-s.hero.z));const d=Math.abs(Math.atan2(Math.sin(s.look.yaw-want),Math.cos(s.look.yaw-want)));
  ok('② 5 → 보스 고정 켬, 시점이 보스 쪽으로',s.lockOn&&d<.12,{lock:s.lockOn,yaw:s.look.yaw,want});
  const on=await p.evaluate(()=>document.querySelector('#r1487Hud .slots [data-s="lock"]').classList.contains('on'));ok('② 보스 고정 칸이 켜짐 표시',on);
  try{await p.screenshot({path:OUT+'lock-on.png'});}catch(_){}
  await qa('heroAt',1.2,-1.6);await waitT(1.2);/* 근접 영웅도 닿게 보스 옆 비스듬히 — 고정 시점이 다시 보스로 돌아야 맞음 */
  {const s3=await st();const w3=Math.atan2(-(s3.boss.x-s3.hero.x),-(s3.boss.z-s3.hero.z));ok('② 비스듬히 옮겨도 고정 시점이 보스로',Math.abs(Math.atan2(Math.sin(s3.look.yaw-w3),Math.cos(s3.look.yaw-w3)))<.15,{yaw:s3.look.yaw,w3});}
  await p.keyboard.down('a');await waitT(1.2);await p.keyboard.up('a');const h1=(await st()).boss.hp;ok('② 보스 고정 + A(키보드만) → 보스 체력 감소',h1<h0-.005,{h0,h1});
  await qa('heroAt',4,2);await waitT(1.5);const s2=await st();const w2=Math.atan2(-(s2.boss.x-s2.hero.x),-(s2.boss.z-s2.hero.z));ok('② 영웅이 옮겨도 계속 보스를 봄',Math.abs(Math.atan2(Math.sin(s2.look.yaw-w2),Math.cos(s2.look.yaw-w2)))<.15,{yaw:s2.look.yaw,w2});
  await hold('1',.2);ok('② 1 로 돌리면 고정이 꺼짐',!(await st()).lockOn);
  await p.keyboard.press('5');await waitT(.2);ok('② 5 다시 → 켬',(await st()).lockOn);}
 // 방향키 이동은 보던 대로
 {const a=(await st()).hero;await p.keyboard.down('ArrowUp');await waitT(.5);await p.keyboard.up('ArrowUp');const c=(await st()).hero;ok('방향키 ↑ 로 보스 쪽(앞)으로 걸어감',Math.hypot(c.x-a.x,c.z-a.z)>.8,{a,c});}
 // ③ 메뉴
 {await p.keyboard.press('Escape');await waitT(.1);ok('③ Esc → 일시정지',(await st()).paused);
  const lbl=await p.evaluate(()=>[...document.querySelectorAll('#r1487Hud .r87-pause button')].map(b=>b.textContent));ok('③ 메뉴 단추에 1·2·3(+R1496 4 조작 방식)',lbl.slice(0,3).join('|')==='1 · 계속|2 · 쿼터뷰로 전환|3 · 탑에서 나가기'&&/^4 · 조작 방식/.test(lbl[3]||''),lbl);
  const t0=(await st()).t;await p.keyboard.press('5');await p.keyboard.press('a');await p.waitForTimeout(400);const s=await st();ok('③ 멈춘 동안 다른 숫자키는 아무 일 없음',s.paused&&s.t===t0&&!s.camHeld.length,s);
  await p.keyboard.press('1');await waitT(.1);ok('③ 1 → 계속',!(await st()).paused);
  await p.keyboard.press('Escape');await p.keyboard.press('2');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:20000}).catch(()=>{});ok('③ Esc·2 → 쿼터뷰',!(await st()).active);
  await p.waitForTimeout(800);await p.keyboard.press('v');await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:90000}).catch(()=>{});
  const s3=await st();ok('③ V 로 다시 완전 3D, 보스 고정은 기억됨',s3.active&&s3.lockOn,{a:s3.active,l:s3.lockOn});}
 // ④ 키보드만으로 처치
 {await qa('heroInvuln',true);await qa('freezeBoss',true);await qa('bossHp',.04);await waitT(.6);await p.keyboard.down('a');
  const w0=Date.now();while(Date.now()-w0<120000){const s=await st();if(!s.active)break;if(s.hero&&s.boss&&Math.hypot(s.hero.x-s.boss.x,s.hero.z-s.boss.z)>2.4){await p.keyboard.down('ArrowUp');await waitT(.25);await p.keyboard.up('ArrowUp');}await p.waitForTimeout(150);}
  await p.keyboard.up('a');const s=await st();const ins=await p.evaluate(A+'.inspect().stats');ok('④ 키보드만(고정·방향키·A)으로 보스 처치 → 쿼터뷰로 돌아옴',!s.active&&ins.wins>=1,{active:s.active,wins:ins.wins});}
 const used=await p.evaluate(A+'.inspect().stats.errors');ok('본 검사: 오버레이 오류 0·페이지 오류 0',used===0&&errs.length===0,errs.slice(0,3));
 await p.context().close();}
// ── ⑤ 고르기 창(주소 없이) ──
{const {p,errs,N}=await boot('');const {st}=mk(p);
 await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),N);
 const card=await p.waitForFunction(()=>!!document.getElementById('r1487Card'),null,{timeout:180000}).then(()=>true).catch(()=>false);ok('⑤ 고르기 창 뜸',card);
 if(card){const txt=await p.evaluate(()=>document.getElementById('r1487Card').innerText);ok('⑤ 창에 숫자키 시점 안내·0 묻지 않기',/숫자키/.test(txt)&&/0 · 다음부터 묻지 않기/.test(txt),txt);
  await p.keyboard.press('0');const c1=await p.evaluate(()=>document.querySelector('#r1487Card input[data-c="remember"]').checked);await p.keyboard.press('0');const c2=await p.evaluate(()=>document.querySelector('#r1487Card input[data-c="remember"]').checked);ok('⑤ 0 으로 묻지 않기 켜고 끔',c1===true&&c2===false,{c1,c2});
  await p.keyboard.press('2');await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000}).catch(()=>{});ok('⑤ 2 → 완전 3D',(await st()).active);
  await p.keyboard.press('Escape');await p.keyboard.press('3');await p.waitForTimeout(300);
  ok('⑤ Esc·3 한 번 → 아직 탑 안(한 번 더 묻기)',await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.state().active&&/한 번 더/.test(document.querySelector('.r87-pause [data-r87="exit"]').textContent)));
  await p.keyboard.press('3');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_R1431__.state().active,null,{timeout:60000}).catch(()=>{});
  ok('⑤ Esc·3·3 → 탑에서 나감',!(await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.state().active)));}
 ok('⑤ 오버레이 오류 0·페이지 오류 0',(await p.evaluate(A+'.inspect().stats.errors'))===0&&errs.length===0,errs.slice(0,3));await p.context().close();}
await b.close();console.log(fail?'R1487k 브라우저 검사 실패 '+fail:'R1487k 브라우저 검사 통과');process.exit(fail?1:0);
