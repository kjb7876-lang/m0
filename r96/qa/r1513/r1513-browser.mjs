// R1513 브라우저 검사(헤드리스·소프트웨어 렌더링 — 그래픽·실기기·자연 플레이 검증 아님).
// 사용자 12-20 "배치영웅과 플레이영웅 바꿔서 무한의탑 들어가면 롤백" → "무한의탑에 안 들어가지고 본부로 강제귀환되는 현상".
// 재현: 북쪽 포탈 입장 중 탑 층 불러오기가 한 번 실패하면(로딩 겹침 등 일시 실패) 본진을 통째로 다시 지어 시작 자리로 순간이동시켰다.
//  ① 교대(슬레이어 조종·환도 배치) ② 입장이 한 번 실패해도 본진을 다시 짓지 않고 포탈 자리에 그대로, 잠시 뒤 다시 시도해 탑에 들어감
//  ③ 탑 안·귀환 뒤에도 교대 상태 유지 ④ 입장이 계속 실패하면: 본진 그대로·물결 멈추지 않음·재시도 간격(연타 금지)·안내 한 번
//  ⑤ 실패 장치를 떼면 평소처럼 들어감(회귀) ⑥ 교대 되돌리기 → 탑 왕복(회귀)
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';let fail=0;
const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:640,height:360}});
await ctx.addInitScript(()=>{try{localStorage.setItem('storyworld.r1487.towerView','quarter');}catch(_){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
const A=(f,a)=>p.evaluate(f,a);
await p.goto(URL);await p.locator('#survivalStartR600').waitFor({timeout:180000});
await p.locator('#survivalStartR600').click();await p.locator('[data-r600diff="normal"]').click();await p.locator('[data-r600hero="hwando"]').click();await p.locator('#r600Go').click();
await p.waitForFunction(()=>window.__STORYWORLD_SURVIVAL_R600__.here()&&!loading&&window.__STORYWORLD_SURVIVAL_R600__.state().ready,null,{timeout:240000});
await A(()=>window.__STORYWORLD_SURVIVAL_R600__.skipNarration());await p.waitForTimeout(1500);
const D='window.__STORYWORLD_HERO_DEFENSE_R720__',T='window.__STORYWORLD_TOWER_R1431__';
const snap=()=>A(()=>{const D=window.__STORYWORLD_HERO_DEFENSE_R720__.state(),T=window.__STORYWORLD_TOWER_R1431__.state();return {hero:player.hero,main:D.main,slots:D.slots.map(s=>s.hero),tower:!!T.active,phase:T.phase,floor:T.floor,surv:window.__STORYWORLD_SURVIVAL_R600__.here(),x:+player.x.toFixed(2),y:+player.y.toFixed(2)};});
// 실패 장치: 탑 층으로 들어가는 enterRegion 을 n 번(무한이면 -1) false 로 돌려준다(엔진이 로딩 중일 때 돌려주는 값과 같음)
await A(()=>{const P=window.__r1513={left:0,calls:0,rooms:0,toasts:[],last:room};const base=enterRegion;
 enterRegion=async function(...a){if(P.left!==0&&a[2]?.restore===true&&a[2]?.noStory===true&&window.__STORYWORLD_TOWER_R1431__.state().active&&!(room&&room.towerR1431)){P.calls++;if(P.left>0)P.left--;if(P.panel){/* 엔진 catch 길과 같게: 로딩 끝 + '필수 그림을 읽지 못했습니다' 창(modal)을 띄운 채 undefined */loading=false;openPanel('<h2>필수 그림을 읽지 못했습니다</h2><div class="actions"><button id="retryRegion" class="primary">그림 다시 읽기</button><button id="regionBack">이전 화면</button></div>');return undefined;}return false;}return base.apply(this,a);};
 setInterval(()=>{if(room!==P.last){P.last=room;P.rooms++;}const t=document.getElementById('toast')?.textContent||'';if(t&&P.toasts.at(-1)!==t)P.toasts.push(t);},50);});
const portal=()=>A(()=>{const A=room.survivalR600.arena,r=Math.max(3.2,Math.min(30,Math.min(A.w,A.h)/2-1.2));return {x:A.cx,y:A.cy-r};});
const stand=async()=>{const q=await portal();await A(q=>{player.x=q.x;player.y=q.y;},q);return q;};
const away=()=>A(()=>{const A=room.survivalR600.arena;player.x=A.cx+2;player.y=A.cy+2;});
const inTower=(ms)=>p.waitForFunction(()=>{const T=window.__STORYWORLD_TOWER_R1431__.state();return T.active&&T.phase==='fight'&&!loading;},null,{timeout:ms,polling:250}).then(()=>true,()=>false);
const leave=async()=>{await A(()=>window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_R1431__.state().active&&window.__STORYWORLD_SURVIVAL_R600__.here()&&!loading,null,{timeout:240000,polling:500});await away();await p.waitForTimeout(1500);};
// ① 교대
await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.give(20000));
const bought=await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.buy('slayer'));
const sw=await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.swapTo(0));await p.waitForTimeout(800);let s=await snap();
ok('① swap: slayer controls, hwando placed',bought.ok&&sw.ok&&s.hero==='slayer'&&s.main==='slayer'&&s.slots[0]==='hwando',{bought,sw,s});
// ② 입장 한 번 실패
await A(()=>{window.__r1513.left=1;window.__r1513.calls=0;window.__r1513.rooms=0;window.__r1513.last=room;});
const q=await stand();
// 첫 실패 직후(탑이 다시 들어가기 전) 본진을 다시 지었는지·자리에서 밀려났는지 본다
await p.waitForFunction(()=>window.__r1513.calls>=1,null,{timeout:60000,polling:100}).catch(()=>{});
await p.waitForTimeout(400);
const mid=await A(()=>({rooms:window.__r1513.rooms,x:player.x,y:player.y,tower:window.__STORYWORLD_TOWER_R1431__.state().active,towerRoom:!!room.towerR1431}));
const pushed=Math.hypot(mid.x-q.x,mid.y-q.y);
ok('② one failed entry does not rebuild the base or teleport the hero',mid.towerRoom||(mid.rooms===0&&pushed<3),{mid,pushed:+pushed.toFixed(2)});
const got=await inTower(60000);s=await snap();
ok('② retries and enters the tower while standing on the portal',got&&s.tower,{s,calls:await A(()=>window.__r1513.calls)});
ok('③ in tower: still swapped',s.tower&&s.hero==='slayer'&&s.main==='slayer'&&s.slots[0]==='hwando',s);
if(s.tower){await leave();}
s=await snap();ok('③ back at base: still swapped',!s.tower&&s.surv&&s.hero==='slayer'&&s.main==='slayer'&&s.slots[0]==='hwando',s);
// ④ 계속 실패(8초)
await A(()=>{window.__r1513.left=-1;window.__r1513.calls=0;window.__r1513.rooms=0;window.__r1513.last=room;window.__r1513.toasts=[];});
const w0=await A(()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state().w);const t0=await A(()=>time);
await stand();await p.waitForTimeout(8000);
const f4=await A(()=>({calls:window.__r1513.calls,rooms:window.__r1513.rooms,toasts:window.__r1513.toasts.filter(t=>/탑/.test(t)),tower:window.__STORYWORLD_TOWER_R1431__.state().active,surv:window.__STORYWORLD_SURVIVAL_R600__.here(),busy:window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state().busy,w:window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state().w,dt:time,x:player.x,y:player.y}));
const pushed4=Math.hypot(f4.x-q.x,f4.y-q.y);
ok('④ persistent failure: base kept, hero not teleported',f4.rooms===0&&!f4.tower&&f4.surv&&pushed4<3,{f4,pushed4});
ok('④ persistent failure: retries are spaced (≤8 in 8 s, ≥1)',f4.calls>=1&&f4.calls<=8,{calls:f4.calls});
const busyLater=await p.waitForFunction(()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state().busy===false,null,{timeout:6000,polling:100}).then(()=>false,()=>true);/* 다시 시도하는 순간엔 잠깐 busy — 묶여 있지만 않으면 된다 */
ok('④ base keeps running (game time advances, wings not stuck busy)',f4.dt-t0>0.2&&!busyLater,{dt:f4.dt-t0,busy:f4.busy,w0,w:f4.w});
ok('④ a notice is shown, not spammed (≤3)',f4.toasts.length>=1&&f4.toasts.length<=3,f4.toasts);
// ④b 그림 읽기 실패(엔진이 오류 창을 띄운 채 돌려줌)가 계속될 때: 창이 남아 본진이 멈추면 안 된다
await A(()=>{window.__r1513.left=-1;window.__r1513.panel=true;window.__r1513.calls=0;window.__r1513.rooms=0;window.__r1513.last=room;});
await away();await p.waitForTimeout(4500);const tb0=await A(()=>time);await stand();await p.waitForTimeout(9000);
const f4b=await A(()=>({calls:window.__r1513.calls,rooms:window.__r1513.rooms,modal,panel:(()=>{const b=document.getElementById('retryRegion');if(!b)return false;const m=b.closest('#modal');return !!(m?!m.classList.contains('hidden'):b.offsetParent);})(),tower:window.__STORYWORLD_TOWER_R1431__.state().active,dt:time}));
ok('④b image-failure panel: base kept, panel closed, not paused (modal false)',f4b.calls>=1&&f4b.rooms===0&&!f4b.tower&&!f4b.modal&&!f4b.panel,f4b);
ok('④b image-failure panel: portal retries again after the rest (≥2 calls in 9 s)',f4b.calls>=2,{calls:f4b.calls});
// ④c 한 번만 그림 실패 → 다시 시도해 들어감
await A(()=>{window.__r1513.left=1;window.__r1513.calls=0;window.__r1513.rooms=0;window.__r1513.last=room;});await away();await p.waitForTimeout(4500);await stand();
const got4c=await inTower(90000);const f4c=await A(()=>({rooms:window.__r1513.rooms,calls:window.__r1513.calls,modal:(()=>{const b=document.getElementById('retryRegion');if(!b)return false;const m=b.closest('#modal');return !!(m?!m.classList.contains('hidden'):b.offsetParent);})()}));s=await snap();
ok('④c one image failure: retried into the tower, no leftover panel, still swapped',got4c&&s.tower&&!f4c.modal&&s.hero==='slayer',{f4c,s});
if(s.tower)await leave();
await A(()=>{window.__r1513.panel=false;});
// ⑤ 장치 떼기 → 평소 입장
await A(()=>{window.__r1513.left=0;});await away();await p.waitForTimeout(2500);await stand();
s=await snap();const got5=await inTower(90000);s=await snap();ok('⑤ normal entry after failures stop',got5&&s.tower&&s.hero==='slayer',s);
if(s.tower)await leave();
// ⑥ 교대 되돌리기 → 탑 왕복
const sw2=await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.swapTo(0));await p.waitForTimeout(800);
await stand();const got6=await inTower(90000);s=await snap();ok('⑥ swap back then tower: hwando',sw2.ok&&got6&&s.hero==='hwando'&&s.slots[0]==='slayer',{sw2,s});
if(s.tower)await leave();s=await snap();ok('⑥ back: hwando kept',s.hero==='hwando'&&s.main==='hwando'&&s.slots[0]==='slayer',s);
ok('no page errors',!errs.length,errs);
console.log(fail?'R1513 FAIL '+fail:'R1513 ALL PASS');await b.close();process.exit(fail?1:0);
