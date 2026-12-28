// R1511 무한의 탑 완전 3D 영웅 공격·기술 이펙트 = 프레임 시트 브라우저 검사(사용자 2026-12-20 "무한의탑 3d 스킬이펙트랑 공격이펙트등 개선적용").
//  근접(환도)·원거리(기억사수) 영웅으로 A·Q·W·E·R 을 눌러 실제 장면의 이펙트 판을 게임 시간으로 잰다.
//  ① 동작마다 R1511 시트 판(x:…)이 나옴  ② 한 장 그림(ha·hq·hs)·nightglass 절차 이펙트가 안 나옴  ③ 판의 칸이 실제로 바뀜(프레임 애니메이션)
//  ④ 불투명도 상한(시전 .666·적중 .6, R1369·R1475)  ⑤ 원거리 탄 = 영웅 궤적 시트·진행 방향 판  ⑥ 흰 시트에 영웅 색  ⑦ 오류 0
//  헤드리스 소프트웨어 렌더링(실기기 GPU·자연 플레이 아님). R1511_OFF=1 이면 끈 상태(개선 전)라 ①②③⑤⑥ 이 실패해야 검사가 의미 있음.
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/tmp/r1511/',FLOOR=+(process.env.FLOOR||9),HEROES=(process.env.HEROES||'hwando,gunner').split(',');
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,600):'');if(!c)fail++;};
try{fs.mkdirSync(OUT,{recursive:true});}catch(_){}
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const p=await (await b.newContext({viewport:{width:960,height:540}})).newPage();
if(process.env.R1511_OFF)await p.addInitScript(()=>{try{localStorage.setItem('storyworld.r1511.herofx','off');}catch(_){}});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL+'?tower3d87=1');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const st=()=>p.evaluate(A+'.state()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
const waitT=async(sec,wall=150000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(30);}return st();};
/* A 는 누르고 있는 동안 도는 장면에서만 나간다. 느린 러너에서 눌렀다 바로 떼면 그 사이에 장면이 안 돌아 공격이 통째로 빠진다(R3350) → 게임 시간이 한 칸 갈 때까지 누른다 */
const tapA=async()=>{await p.keyboard.down('a');await waitT(1e-4);await p.keyboard.up('a');};
const fxNow=()=>p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.fxList());
for(const hero of HEROES){
 if((await st()).active){await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.leave3d());await p.waitForTimeout(1500);}
 await p.evaluate(h=>{player.hero=h;},hero);
 for(let i=0;i<30;i++){try{await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),FLOOR);break;}catch(e){await p.waitForTimeout(1000);}}
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:240000});
 await waitT(1.2);const s0=await st();
 await qa('heroInvuln',true);await qa('freezeBoss',true);await qa('heroAt',0,2.5);await qa('bossAt',0,-2.2);await qa('look',0,-.28);await waitT(.5);
 const res={};
 for(const k of ['a','q','w','e','r']){await waitT(1.1);await qa('heroAt',0,2.5);await qa('look',0,-.28);await waitT(.15);const before=new Set();
  await(k==='a'?tapA():p.keyboard.press(k));const seen={};let shots=null;
  for(let i=0;i<14;i++){await waitT(.045);const L=await fxNow();for(const f of L){if(f.t0<0)continue;const e=seen[f.id]||(seen[f.id]={key:f.key,use:f.use,frames:new Set(),op:0,role:f.role,color:f.color});if(f.fr!=null)e.frames.add(f.fr);if(f.vis)e.op=Math.max(e.op,f.op);}
   if(i===3)await p.screenshot({path:`${OUT}r1511-${hero}-${k}.jpg`,quality:72});}
  res[k]=Object.values(seen).map(e=>({...e,frames:[...e.frames]}));}
 const s1=await st();s1.stats=(await p.evaluate(A+'.inspect()')).stats;
 const keysOf=k=>res[k].map(e=>e.key);
 ok(`① ${hero}(${s0.kind}) A·Q·W·E·R 마다 R1511 시트 판`,['a','q','w','e','r'].every(k=>keysOf(k).some(x=>/^x:/.test(x))),Object.fromEntries(Object.entries(res).map(([k,L])=>[k,[...new Set(L.map(e=>e.key))]])));
 const fxc=s1.stats.fx||{},ng=s1.stats.ngCasts||{};
 ok(`② ${hero} 한 장 그림(ha·hq·hs)·nightglass 안 씀`,!(fxc.ha||fxc.hq||fxc.hs)&&!Object.keys(ng).length,{ha:fxc.ha|0,hq:fxc.hq|0,hs:fxc.hs|0,ng});
 const anim=Object.values(res).flat().filter(e=>/^x:/.test(e.key));ok(`③ ${hero} 시트 판 칸이 바뀜(≥3칸 본 판 있음)`,anim.some(e=>e.frames.length>=3),anim.map(e=>e.key+':'+e.frames.length).slice(0,12));
 const opBad=Object.values(res).flat().filter(e=>e.role!=='hazard'&&e.role!=='bg'&&e.op>(e.role==='hit'?.6:.666)+1e-3);ok(`④ ${hero} 불투명도 상한`,!opBad.length,opBad.map(e=>[e.key,e.role,e.op]));
 if(s0.kind==='ranged'){const sh=res.a.filter(e=>e.use==='shot');ok(`⑤ ${hero} 탄 = 영웅 궤적 시트·진행 판`,sh.length>0&&sh.every(e=>/^x:trail_/.test(e.key)),sh.map(e=>e.key));}
 const wh=anim.filter(e=>/^x:white/.test(e.key));ok(`⑥ ${hero} 흰 시트에 영웅 색`,wh.length>0&&wh.every(e=>e.color&&e.color!=='ffffff'),wh.map(e=>[e.key,e.color]).slice(0,6));
}
const s=await p.evaluate(A+'.inspect()');ok('⑦ 오류 0(탑 모듈·페이지)',s.stats.errors===0&&errs.length===0,{mod:s.stats.errors,last:s.lastError,page:errs.slice(0,3)});
console.log(fail?`R1511 브라우저 실패 ${fail}`:'R1511 브라우저 통과');await b.close();process.exit(fail?1:0);
