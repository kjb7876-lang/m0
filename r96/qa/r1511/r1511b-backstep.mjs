// R1511b 무한의 탑 완전 3D: 멈춘 채 S(회피) = 보스를 바라본 채 뒤로 물러나는 백스텝(코디네이터 12-20 배정; 전에는 영웅이 180° 돌아 보스를 등지고 구름).
//  ① 멈춘 회피: 보스와 거리 늘어남(뒤로)  ② 멈춘 회피: 영웅 방향(yaw)이 그대로(보스를 봄, |Δ| < .15)  ③ 멈춘 회피 동작 이벤트 = backstep(앞구르기 아님)
//  ④ 회귀: 움직이며 회피는 지금대로 진행 방향으로 돌아 구름(dodge)  ⑤ 오류 0  ⑥ 멈춘 회피 때 발끝 잔상 시트(x:blinkStreak) 판이 생김, 움직이며 회피 땐 안 생김  ⑦ 하단 S 칸 이름: 멈춤 = 백스텝, 움직임 = 블링크  ⑧ 멈춘 회피 때 떠난 자리에 영웅 몸 잔상(먹빛 실루엣)이 생기고 1초 안에 사라짐(누수 없음). 헤드리스(실기기·자연 플레이 아님).
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',FLOOR=+(process.env.FLOOR||9);
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const p=await (await b.newContext({viewport:{width:960,height:540}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL+'?tower3d87=1');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const st=()=>p.evaluate(A+'.state()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
const waitT=async(sec,wall=150000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(30);}return st();};
await p.evaluate(()=>{player.hero='hwando';});
for(let i=0;i<30;i++){try{await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),FLOOR);break;}catch(e){await p.waitForTimeout(1000);}}
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:240000});
await waitT(1.2);await qa('heroInvuln',true);await qa('freezeBoss',true);
// 동작 층(R1503) debug().evs = 'role:이름@시각' 기록 — 누른 뒤 새로 생긴 영웅 이벤트 이름만
const evCount=async()=>(await st()).t-.01;/* 기록은 12개까지라 개수 대신 게임 시각으로 거름 */
const evSince=t=>p.evaluate(t=>window.__STORYWORLD_TOWER_MOTION_R1503__.debug().evs.filter(x=>/^hero:/.test(x)&&+x.split('@')[1]>=t).map(x=>x.split(':')[1].split('@')[0]),t);
const dist=s=>Math.hypot(s.hero.x-s.boss.x,s.hero.z-s.boss.z);
await qa('heroAt',0,1);await qa('bossAt',0,-3);await qa('look',0,-.25);await waitT(1.3);
const hb=()=>p.evaluate(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.inspect().stats;return (s&&s.hfx&&s.hfx.backstep)|0;});
const lab=()=>p.evaluate(()=>{const b=document.querySelector('#r1487Hud .slots [data-s="dodge"] b');return b?b.textContent:null;});const lab0=await lab();
let s0=await st();let n0=await evCount();const hb0=await hb();await p.keyboard.press('s');const sh=await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.fxList().filter(f=>/blinkStreak/.test(f.key||f.k||JSON.stringify(f))).length).catch(e=>-1);const gh1=await qa('ghosts');const s1=await waitT(.5);const hb1=await hb();const ev1=await evSince(n0);
const dy=Math.abs(((s1.hero.yaw-s0.hero.yaw+Math.PI*3)%(Math.PI*2))-Math.PI);
ok('① 멈춘 회피 → 보스와 멀어짐(뒤로)',dist(s1)>dist(s0)+.8,{d0:dist(s0),d1:dist(s1)});
ok('② 멈춘 회피 → 보스를 바라본 채(방향 그대로)',dy<.15,{y0:s0.hero.yaw,y1:s1.hero.yaw,dy});
ok('⑥ 멈춘 회피 → 발끝 잔상 시트 판',hb1>hb0&&sh>0,{hb0,hb1,sh});
ok('⑧ 멈춘 회피 → 몸 잔상 생김',gh1.length>=1&&gh1[0].n>0&&gh1[0].op>.2,gh1);
ok('③ 멈춘 회피 동작 = backstep',ev1.includes('backstep')&&!ev1.includes('dodge'),ev1);
await waitT(1.4);{const g=await qa('ghosts');ok('⑧b 몸 잔상 1초 안에 사라짐',g.length===0,g);}await qa('heroAt',0,1);await qa('look',0,-.25);await waitT(.3);
s0=await st();n0=await evCount();await p.keyboard.down('ArrowRight');await waitT(.15);const lab1=await lab();ok('⑦ S 칸 이름: 멈춤 백스텝·움직임 블링크',lab0==='백스텝'&&lab1==='블링크',{lab0,lab1});await p.keyboard.press('s');const hb2=await hb();const s2=await waitT(.4);await p.keyboard.up('ArrowRight');const ev2=await evSince(n0);
const dy2=Math.abs(((s2.hero.yaw-s0.hero.yaw+Math.PI*3)%(Math.PI*2))-Math.PI);
ok('④ 회귀: 움직이며 회피 = 진행 방향으로 돌아 구름',ev2.includes('dodge')&&dy2>.8,{ev2,dy2});
ok('⑥b 움직이며 회피 → 잔상 시트 없음',(await hb())===hb2,{hb2});
ok('⑤ 오류 0',!errs.length,errs);
console.log(fail?'R1511b 백스텝 실패 '+fail:'R1511b 백스텝 통과');await b.close();process.exit(fail?1:0);
