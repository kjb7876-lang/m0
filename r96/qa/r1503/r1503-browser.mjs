// R1503 무한의 탑 완전 3D 보스·영웅 모션 브라우저 검사(사용자 2026-12-20 "무한의탑 보스와 영웅 특히 3디 모션개선").
//  실제 렌더되는 장면에서 뼈·몸통(래퍼) 자세를 게임 시간으로 재서 본다.
//  ① 영웅 기본 공격 1·2·3타가 서로 다른 몸짓  ② Q·W·E·R 기술이 기본 공격과 다른 몸짓  ③ 움직이며 S 블링크 = 앞구르기(멈춘 S 는 R1511b 백스텝)
//  ④ 피격 = 뒤로 젖혔다가 곧 제자리  ⑤ 쓰러짐 = 바라보던 쪽 앞으로  ⑥ 보스 휘두르기·내려찍기의 클립 타격 순간이 피해 시점(예고 끝)에 맞음
//  ⑦ 보스 내려찍기 = 예고 동안 몸을 들어 올림  ⑧ 보스 걷기 배율이 이동 속도·보폭에 맞음  ⑨ 보스 작은 피격 반동  ⑩ 오류 0
//  ⑪⑫ 영웅·보스 걷기 발 미끄러짐  ⑬ 걸으며 공격(다리 걷기 유지·타격 순간)  ⑭ 원거리 영웅 연타·걷기
//  헤드리스 소프트웨어 렌더링(실기기 GPU·자연 플레이 아님).
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/tmp/r1503/',FLOOR=+(process.env.FLOOR||9);
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
try{fs.mkdirSync(OUT,{recursive:true});}catch(_){}
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const ctx=await b.newContext({viewport:{width:640,height:360}});const p=await ctx.newPage();
if(process.env.R1503_OFF)await p.addInitScript(()=>{try{localStorage.setItem('storyworld.r1503.motion','off');}catch(_){}});/* 끈 상태 = 개선 전과 같은지(검사가 의미 있는지) 확인용 */const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL+'?tower3d87=1');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const st=()=>p.evaluate(A+'.state()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
const waitT=async(sec,wall=120000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(60);}return st();};
/* A 는 누르고 있는 동안 도는 장면에서만 나간다. 느린 러너에서 눌렀다 바로 떼면 그 사이에 장면이 안 돌아 공격이 통째로 빠진다(R3350) → 게임 시간이 한 칸 갈 때까지 누른다 */
const tapA=async()=>{await p.keyboard.down('a');await waitT(1e-4);await p.keyboard.up('a');};
for(let i=0;i<30;i++){try{await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),FLOOR);break;}catch(e){await p.waitForTimeout(1000);}}
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:240000});
await waitT(1.6);
// 렌더 장면에서 영웅·보스 래퍼 잡기(뼈가 있는 r1487 묶음 둘: Spine_Chest 가 있는 쪽이 영웅)
await p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three.renderer;const o=r.render.bind(r);
 r.render=function(s,c){const W0=window.__STORYWORLD_TOWER_FULL3D_R1487__;if(s&&s.isScene&&W0.state().active&&(!window.__r1503s||window.__r1503s!==s)){const B0=W0.state().boss,H0=W0.state().hero;let hero=null,boss=null;const near=(ch,P)=>P&&ch.isObject3D&&!ch.isLight&&!ch.isMesh&&ch.children.length&&Math.hypot(ch.position.x-P.x,ch.position.z-P.z)<.6;
  for(const ch of s.children){let spine=false;ch.traverse(x=>{if(x.name==='Spine_Chest')spine=true;});if(spine&&near(ch,H0))hero=ch;else if(near(ch,B0))boss=boss||ch;}if(hero&&boss){window.__r1503s=s;window.__r1503={hero,boss};}}
  if(window.__r1503&&window.__r1503rec){const R=window.__r1503,W=window.__STORYWORLD_TOWER_FULL3D_R1487__;R.hero.updateMatrixWorld(true);R.boss.updateMatrixWorld(true);const sp=R.hero.getObjectByName('Spine_Chest'),pel=R.hero.getObjectByName('Pelvis');const hd=R.hero.getObjectByName('Head_Hood')||R.hero.getObjectByName('Head');
   const q=o2=>{const v=o2.getWorldQuaternion(new (o2.quaternion.constructor)());return [v.x,v.y,v.z,v.w];},pv=o2=>{const v=o2.getWorldPosition(new (o2.position.constructor)());return [v.x,v.y,v.z];};
   const tips=[];R.boss.traverse(x=>{if(x!==R.boss&&!x.isMesh)tips.push(pv(x));});
   window.__r1503rec.push({t:W.state().t,wrapQ:q(R.hero),spineQ:q(sp),pelQ:q(pel),head:pv(hd),feet:pv(R.hero),bossQ:q(R.boss),bossY:R.boss.position.y,tips,bst:W.state().boss.st});}
  return o(s,c);};});
await p.waitForFunction(()=>!!window.__r1503,null,{timeout:60000});
const rec=async(fn,sec)=>{await p.evaluate(()=>{window.__r1503rec=[];});if(fn)await fn();await waitT(sec);return p.evaluate(()=>{const L=window.__r1503rec;window.__r1503rec=null;return L;});};
const ang=(a,b)=>{const d=Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]);return 2*Math.acos(Math.min(1,d));};
// 자세 서명 = 몸통 래퍼 + 가슴 + 골반 세계 회전(영웅 yaw 차이를 빼려고 래퍼 기준 상대값)
const inv=q=>[-q[0],-q[1],-q[2],q[3]],mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const yawOnly=q=>{const y=Math.atan2(2*(q[3]*q[1]+q[0]*q[2]),1-2*(q[1]*q[1]+q[0]*q[0]));return [0,Math.sin(y/2),0,Math.cos(y/2)];};
const sig=f=>{const Y=inv(yawOnly(f.wrapQ));/* 칸마다 제 방향(yaw)을 빼서 몸을 돌린 것은 세지 않음 */return {w:mul(Y,f.wrapQ),s:mul(Y,f.spineQ),p:mul(Y,f.pelQ)};};
const at=(L,t)=>{let best=L[0];for(const f of L)if(Math.abs(f.t-t)<Math.abs(best.t-t))best=f;return best;};
const traj=L=>{const t0=L[0].t,ref=yawOnly(L[0].wrapQ);return L.map(f=>({...f,t:f.t-t0,yawRef:ref}));};
const sd=(a,c)=>ang(a.w,c.w)+ang(a.s,c.s)*.7+ang(a.p,c.p)*.5;
// 정점 자세 = 시작 자세에서 가장 멀어진 칸(같은 클립을 빠르기만 바꿔 튼 것은 정점이 같다)
const peakSig=L=>{const s0=sig(L[0]);let best=s0,m=-1;for(const f of L){if(f.t>.6)break;const q=sig(f),d=sd(q,s0);if(d>m){m=d;best=q;}}return best;};
// 같은 게임 시각끼리 비교한 최대 차(칸마다 제 방향은 뺌). 같은 클립을 거의 같은 빠르기로 튼 것(개선 전 연타·기술)은 0 가까이 나온다.
const tdist=(A1,B1)=>{let m=0;for(let t=.04;t<=.42;t+=.02)m=Math.max(m,sd(sig(at(A1,t)),sig(at(B1,t))));return +m.toFixed(3);};
// 몸 기울기 = 래퍼 위쪽 축과 세계 위쪽의 각(방향 돌기는 빼고)
const tilt=q=>{const [x,y,z,w]=q;const uy=1-2*(x*x+z*z);return Math.acos(Math.max(-1,Math.min(1,uy)));};
await qa('heroInvuln',true);await qa('freezeBoss',true);await qa('heroAt',0,4);await qa('bossAt',0,-5);await qa('look',0,-.3);await waitT(.6);
// ① 연타
const C=[];for(let i=0;i<3;i++){C.push(traj(await rec(()=>tapA(),.5)));}
{const s=await st();ok('① 연타 1·2·3 몸짓이 서로 다름(최대 차 ≥ .25 rad)',tdist(C[0],C[1])>=.25&&tdist(C[1],C[2])>=.25&&tdist(C[0],C[2])>=.25,{d01:tdist(C[0],C[1]),d12:tdist(C[1],C[2]),d02:tdist(C[0],C[2]),kind:s.kind});}
await waitT(1.2);
// ② 기술
{const D={};for(const k of ['q','w','e','r']){await waitT(.9);const L=traj(await rec(()=>p.keyboard.press(k),.6));D[k]=Math.min(tdist(L,C[1]),tdist(L,C[2]));}
 ok('② Q·W·E·R 기술 몸짓이 기본 공격(2·3타)과 다름(≥ .25 rad)',Object.values(D).every(v=>v>=.25),D);}
await waitT(1.2);
// ③ 블링크 앞구르기
/* R1511b(사용자 12-20 카드 '보스 보며 백스텝'): 멈춘 채 S 는 백스텝이 됐으니 구르기는 움직이며 S 로 잰다 */
{await p.keyboard.down('ArrowRight');await waitT(.12);const L=await rec(()=>p.keyboard.press('s'),.4);await p.keyboard.up('ArrowRight');let m=0;for(const f of L)m=Math.max(m,tilt(f.wrapQ));ok('③ 움직이며 S 블링크 때 몸이 구름(래퍼 기울기 최대 ≥ 1.5 rad)',m>=1.5,{max:+m.toFixed(3),n:L.length});}
await waitT(1);
// ④ 피격
/* 가만히 선 환도도 숨 쉬며 가슴이 .1 rad 까지 오르내린다(R1581 stand, 한 숨 2π/1.9초). 맞은 뒤 0.7초의 각에는 그 숨이 섞여, 맞는 때에 따라 몸이 다 돌아왔는데도 .04 를 넘는다(R3350).
   → 한 숨을 먼저 재서 0.7초 앞뒤로 가슴 각이 가장 비슷한 때를 고르고, 다음 숨의 같은 때에 때린다. 재는 법과 기준(.12 · .04)은 그대로 */
const BREATH=2*Math.PI/1.9,upOf=([x,y,z,w])=>[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)];
const calmAt=L=>{const gap=(t,d)=>{const a=upOf(at(L,t).spineQ),b=upOf(at(L,t+d).spineQ);return Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])));};let best=L[0].t,m=9;
 for(let t=L[0].t;t<=L[0].t+BREATH;t+=.05){const g=Math.max(gap(t,.7),gap(t,.8),gap(t+.1,.7),gap(t+.1,.8));if(g<m){m=g;best=t;}}return {t:best+BREATH,rest:m};};
{const calm=calmAt(await rec(null,BREATH+.9));for(let i=0;i<4;i++){const s=await st();if(s.t>=calm.t)break;await waitT(calm.t-s.t);}
 await qa('heroInvuln',false);const L=await rec(async()=>{await waitT(1e-4);/* 맞기 직전 자세가 첫 칸에 꼭 담기게 */await qa('hurt',.03);},.7);/* 환도(R1586)는 몸 묶음을 통째로 기울이지 않고 발을 딛은 채 상체가 받는다 → 묶음과 가슴 가운데 더 기운 쪽으로 잰다. 가슴은 맞기 직전부터 기운 각(반응이 없으면 여전히 0) */
 const up=([x,y,z,w])=>[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],u0=up(L[0].spineQ),lean=f=>Math.max(tilt(f.wrapQ),Math.acos(Math.max(-1,Math.min(1,up(f.spineQ).reduce((a,v,i)=>a+v*u0[i],0)))));let m=0,mt=0;for(const f of L){const a=lean(f);if(a>m){m=a;mt=f.t-L[0].t;}}const end=lean(L[L.length-1]);
 ok('④ 피격 때 몸(묶음이나 가슴) 젖힘(≥ .12 rad) 뒤 0.7초에 제자리(< .04)',m>=.12&&end<.04,{max:+m.toFixed(3),at:+mt.toFixed(2),end:+end.toFixed(3),rest:+calm.rest.toFixed(3)});await qa('heroInvuln',true);}
await waitT(.6);
// ⑥⑦ 보스 휘두르기·내려찍기 타격 맞춤(클립의 가장 빠른 뼈 움직임 시각 vs 예고 끝 시각)
const strike=async(pat)=>{await qa('bossAt',0,-5);await qa('heroAt',0,4);await waitT(.8);await qa('freezeBoss',false);
 const L=await rec(()=>qa('bossAct',pat),1.4);await qa('freezeBoss',true);
 const t0=L[0].t;let tw=null;for(const f of L){if(f.bst!=='wind'&&tw==null&&f.t>t0+.05)tw=f.t-t0;}
 let best=0,bt=null;for(let i=1;i<L.length;i++){const a=L[i-1],c=L[i],dt=c.t-a.t;if(!(dt>0))continue;let v=0;for(let j=0;j<Math.min(a.tips.length,c.tips.length);j++)v=Math.max(v,Math.hypot(c.tips[j][0]-a.tips[j][0],c.tips[j][1]-a.tips[j][1],c.tips[j][2]-a.tips[j][2])/dt);if(v>best&&c.t-t0<1.25){best=v;bt=(a.t+c.t)/2-t0;}}
 let lift=0;const y0=L[0].bossY;for(const f of L)if(f.t-t0<(tw||.8))lift=Math.max(lift,f.bossY-y0);
 return {tw:tw&&+tw.toFixed(3),bt:bt&&+bt.toFixed(3),v:+best.toFixed(2),lift:+lift.toFixed(3),n:L.length};};
{const s=await strike('swing');ok('⑥ 보스 휘두르기 타격 순간 = 피해 시점(±.12초)',s.tw&&s.bt!=null&&Math.abs(s.bt-s.tw)<=.12,s);}
await waitT(2.5);
{const s=await strike('slam');ok('⑥ 보스 내려찍기 타격 순간 = 피해 시점(±.14초)',s.tw&&s.bt!=null&&Math.abs(s.bt-s.tw)<=.14,s);ok('⑦ 내려찍기 예고 동안 몸 들어 올림(≥ .12 m)',s.lift>=.12,s);}
await waitT(2.5);
// ⑧ 보스 걷기 배율
{await qa('heroAt',0,8);await qa('bossAt',0,-8);await qa('freezeBoss',false);await waitT(.8);const s=await st();const M=await p.evaluate(()=>window.__STORYWORLD_TOWER_MOTION_R1503__?window.__STORYWORLD_TOWER_MOTION_R1503__.debug():null);await qa('freezeBoss',true);
 ok('⑧ 보스 걷기 배율 = 이동 속도·보폭 맞춤(1배 고정 아님)',M&&M.bossWalk&&Math.abs(M.bossWalk.ts-M.bossWalk.want)<.02&&Math.abs(M.bossWalk.ts-1)>.03,{M:M&&M.bossWalk,st:s.boss&&s.boss.st});}
await waitT(1);
// ⑨ 보스 작은 피격 반동
{await qa('bossAt',0,-5);await waitT(.4);const L=await rec(()=>qa('hurtBoss',.005),.5);let m=0;for(const f of L)m=Math.max(m,tilt(f.bossQ));ok('⑨ 보스 작은 피격에도 반동(≥ .06 rad)',m>=.06,{max:+m.toFixed(3)});}
// ⑪⑫ 걷기 발 미끄러짐: 실제 걷기 클립을 지금 배속·보폭으로 한 바퀴 시뮬레이션해 디딘 발이 땅에서 미끄러지는 빠르기(이동 속도 대비)를 잰다.
//   헤드리스 화면은 칸이 성겨 세계 발자국으로는 못 재므로 같은 클립·같은 뼈로 계산(옛 배속 = 영웅 sp/2.1, 보스 1배·보폭 그대로).
{await qa('heroAt',0,6);await p.keyboard.down('ArrowUp');await waitT(.5);await p.keyboard.up('ArrowUp');await waitT(.2);
 const r=await p.evaluate(()=>{const M=window.__STORYWORLD_TOWER_MOTION_R1503__;if(!M||!M.simSlip)return null;const d=M.debug(),hw=d.heroWalk;const sw=[];for(let ts=.6;ts<=3.01;ts+=.2){const s=M.simSlip('hero',{ts,k:1});if(s)sw.push(s.slip);}
  return {now:M.simSlip('hero'),old:hw?M.simSlip('hero',{ts:Math.min(2.4,Math.max(1,hw.sp/2.1)),k:1}):null,min:sw.length?Math.min(...sw):null,bnow:M.simSlip('boss'),bold:M.simSlip('boss',{ts:1,k:1}),bw:d.bossWalk};});
 ok('⑪ 영웅 걷기 발 미끄러짐 줄어듦(옛 배속보다 .05 넘게 작고, 배속을 훑은 가장 작은 값 +.03 안)',!!(r&&r.now&&r.old&&r.min!=null&&r.now.slip<r.old.slip-.05&&r.now.slip<=r.min+.03),r&&{now:r.now,old:r.old,min:r.min});
 ok('⑫ 보스 걷기 발 미끄러짐 옛것의 절반 이하(배속+보폭 키움)',!!(r&&r.bnow&&r.bold&&r.bnow.slip<=r.bold.slip*.5),r&&{now:r.bnow,old:r.bold,bw:r.bw});}
await waitT(.6);
// ⑬ 걸으면서 공격: 상체는 공격, 다리는 걷기(다리 섞기 동작) + 영웅 공격 클립 타격 순간이 적중 시각(.16초)에 오게 빨라짐
{await qa('heroAt',0,6);await qa('look',0,-.3);await waitT(.3);const m0=await p.evaluate(()=>{const M=window.__STORYWORLD_TOWER_MOTION_R1503__;return M?M.debug().legMix:0;});
 await p.keyboard.down('ArrowUp');await waitT(.15);await tapA();await waitT(.35);await p.keyboard.up('ArrowUp');
 const d=await p.evaluate(()=>{const M=window.__STORYWORLD_TOWER_MOTION_R1503__;return M?M.debug():null;});
 ok('⑬ 걸으며 공격 때 다리는 걷기 유지(다리 섞기 동작)',!!(d&&d.legMix>m0),{before:m0,after:d&&d.legMix});
 ok('⑬ 영웅 공격 클립 타격 순간 = 적중 시각(배속 = 순간×길이÷.16, 1배 초과)',!!(d&&d.heroAtk&&d.heroAtk.speed>1&&Math.abs(d.heroAtk.peak*d.heroAtk.dur/d.heroAtk.speed-.16)<.02),d&&d.heroAtk);}
await waitT(.6);
try{await p.screenshot({path:OUT+'r1503-fight.png'});}catch(_){}
// ⑭ 원거리 영웅(기억사수): 연타 몸짓이 서로 다름 · 걷기 발 미끄러짐 줄어듦
{await waitT(.6);await p.evaluate(A+'.leave3d("quarter")');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:30000});
 await p.evaluate(()=>{player.hero='gunner';player.personaHeroR1113=false;player.egoSovereignR1046=false;window.__r1503=null;window.__r1503s=null;});await p.evaluate(A+'.enter3d()');
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000}).catch(()=>{});await waitT(1);
 await p.waitForFunction(()=>!!window.__r1503,null,{timeout:60000}).catch(()=>{});
 await qa('heroInvuln',true);await qa('freezeBoss',true);await qa('heroAt',0,4);await qa('bossAt',0,-5);await qa('look',0,-.3);await waitT(.6);
 const s=await st();const G=[];for(let i=0;i<3;i++){await waitT(.5);G.push(traj(await rec(()=>tapA(),.5)));}
 ok('⑭ 원거리 연타 1·2·3 몸짓이 서로 다름(≥ .15 rad)',s.kind==='ranged'&&tdist(G[0],G[1])>=.15&&tdist(G[1],G[2])>=.15&&tdist(G[0],G[2])>=.15,{kind:s.kind,d01:tdist(G[0],G[1]),d12:tdist(G[1],G[2]),d02:tdist(G[0],G[2])});
 await qa('heroAt',0,6);await p.keyboard.down('ArrowUp');await waitT(.5);await p.keyboard.up('ArrowUp');await waitT(.2);
 const r=await p.evaluate(()=>{const M=window.__STORYWORLD_TOWER_MOTION_R1503__;if(!M||!M.simSlip)return null;const hw=M.debug().heroWalk;return {now:M.simSlip('hero'),old:hw?M.simSlip('hero',{ts:Math.min(2.4,Math.max(1,hw.sp/2.1)),k:1}):null,hw,atk:M.debug().heroAtk};});
 ok('⑭ 원거리 영웅 걷기 발 미끄러짐 옛 배속 이하',!!(r&&r.now&&r.old&&r.now.slip<=r.old.slip+1e-3),r);}
// ⑤ 쓰러짐(마지막: 판이 끝남)
{await qa('look',1.1,-.3);await tapA();await waitT(.9);const L0=await rec(null,.15);const f0=L0[L0.length-1];const yq=yawOnly(f0.wrapQ);const fwd=[2*(yq[1]*yq[3]),0,1-2*yq[1]*yq[1]];/* 래퍼 +Z(모델 앞) */
 await qa('heroInvuln',false);await qa('heroHp',.01);const L=await rec(()=>qa('hurt',.5),1.0);const f=L[L.length-1];const d=[f.head[0]-f.feet[0],f.head[1]-f.feet[1],f.head[2]-f.feet[2]];const dl=Math.hypot(...d)||1;const dot=(d[0]*fwd[0]+d[2]*fwd[2])/dl;
 ok('⑤ 쓰러짐 = 바라보던 쪽 앞으로 고꾸라짐(머리가 앞쪽·낮게, 등 뒤 카메라에서 보임)',dot>.6&&d[1]/dl<.5,{dot:+dot.toFixed(3),up:+(d[1]/dl).toFixed(3)});}
ok('⑩ 페이지 오류 0',errs.length===0,errs);
const ins=await p.evaluate(A+'.inspect()');ok('⑩ 탑 완전 3D 오류 기록 0',!ins.stats.errors,{errors:ins.stats.errors,last:ins.lastError});
console.log(fail?'R1503 BROWSER FAIL '+fail:'R1503 BROWSER PASS');await b.close();process.exit(fail?1:0);
