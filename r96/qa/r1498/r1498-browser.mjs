// R1498 무한의 탑 완전 3D 실플레이 버그 3가지(사용자 2026-12-19 "실플레이해서 검증해봐 실플레이하면서 나오는버그도 알아서 디버깅하고").
//  ① 고르기 창의 완전 3D 시점 키 안내가 R1487k 옛 글자(5·6 좌우·7·8 위아래·3 고정) → 지금 조작 방식 안내(키보드: 1좌 2우 3위 4아래 · 5 보스 고정)와 같게.
//     마우스 방식을 고른 뒤 다시 열면 마우스 안내.
//  ② 무한생존에서 탑에 들어가 완전 3D 로 바꾸면 무한생존 윗줄(#r600Hud '무한 생존 · 본진 방어 …')이 보스 체력바 위에 겹쳐 그려짐 →
//     완전 3D HUD 밖의 보이는 글자 요소가 보스 체력바·영웅 체력바·기술 칸과 겹치지 않음. 나오면(쿼터뷰) 다시 보임.
//  ③ 보스 고정 시점에서 영웅이 뒷벽·옆벽·구석에 몰리면 카메라가 영웅 바로 뒤 위로 당겨지는데 먼 곳(8 m 앞)을 봐서 영웅이 화면 아래로 빠짐 →
//     머리·가슴 점이 카메라 앞·화면 안(NDC |x|,|y| ≤ .95). 방 가운데(회귀)는 예전처럼 머리·가슴·발이 다 보이고 보스도 화면 안.
//  ④ 페이지 오류 0. 헤드리스 소프트웨어 렌더링(실기기 GPU 아님).
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__';
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL);await p.waitForFunction(()=>!!window.__STORYWORLD_TOWER_FULL3D_R1487__,null,{timeout:240000});
await p.evaluate(()=>{localStorage.removeItem('storyworld.r1487.towerView');localStorage.removeItem('storyworld.r1496.ctrl');});
const clk=async re=>{for(let i=0;i<120;i++){const r=await p.evaluate(s=>{const re=new RegExp(s);const e=[...document.querySelectorAll('button,[role=button],div')].find(x=>x.offsetParent&&re.test(x.textContent.trim())&&x.children.length<6);if(e){e.click();return true;}return false;},re);if(r)return;await p.waitForTimeout(500);}throw Error('못 찾음 '+re);};
await clk('^혼자 하기$');await clk('^무한 생존으로 시작');await clk('^보통');await clk('^환도$');await clk('^이 영웅으로 시작$');
await p.waitForFunction(()=>{try{return started&&!loading;}catch(_){return false;}},null,{timeout:240000});
const enter=async f=>{for(let i=0;i<40;i++){if(await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),f))return true;await p.waitForTimeout(1500);}return false;};
const st=()=>p.evaluate(A+'.state()');const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
const waitT=async(sec,wall=120000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(120);}return st();};
const cardText=()=>p.evaluate(()=>[...document.querySelectorAll('p')].filter(e=>e.offsetParent&&/완전 3D[:(]/.test(e.textContent)).map(e=>e.innerText).join(' '));
ok('무한생존에서 탑 1층 입장',await enter(1));
await p.waitForFunction(A+'.state().card',null,{timeout:120000});
// ① 고르기 창 안내
{const t=await cardText();ok('① 고르기 창 안내 = 키보드 방식 지금 키(1좌 2우 3위 4아래 · 5 보스 고정)',/1\s*좌/.test(t)&&/2\s*우/.test(t)&&/3\s*위/.test(t)&&/4\s*아래/.test(t)&&/5\s*보스 고정/.test(t),t);
 ok('① 옛 글자(5·6 좌우 · 7·8 위아래 · 3 보스 고정) 없음',!/5·6\s*좌우/.test(t)&&!/7·8/.test(t)&&!/3\s*보스 고정/.test(t),t);}
await p.keyboard.press('2');
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:180000});
await waitT(1);
// ② 겹침
const overlaps=()=>p.evaluate(()=>{const hud=document.getElementById('r1487Hud');const tg=['.r87-boss','.r87-hero','.slots','.r87-hint'].map(s=>hud&&hud.querySelector(s)).filter(Boolean).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);const out=[];
 for(const e of document.querySelectorAll('body *')){if(hud&&(e===hud||hud.contains(e)||e.contains(hud)))continue;if(e.children.length)continue;const t=(e.innerText||'').trim();if(!t)continue;const cs=getComputedStyle(e);if(cs.visibility!=='visible'||+cs.opacity===0)continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;
  let a=e,shown=true;while(a&&a!==document.body){const c=getComputedStyle(a);if(c.display==='none'||+c.opacity===0){shown=false;break;}a=a.parentElement;}if(!shown)continue;
  if(tg.some(g=>r.left<g.right&&r.right>g.left&&r.top<g.bottom&&r.bottom>g.top))out.push({id:e.id||e.parentElement&&e.parentElement.id,t:t.slice(0,50)});}
 return out;});
{const o=await overlaps();ok('② 완전 3D HUD(보스·영웅 체력바·기술 칸·안내)에 다른 글자 겹침 없음',o.length===0,o);}
// ③ 벽에 몰린 영웅
await qa('heroInvuln',true);await qa('freezeBoss',true);
const inView=(s,k)=>s&&s[k]&&s[k].front&&Math.abs(s[k].x)<=.95&&Math.abs(s[k].y)<=.95;
for(const [nm,hx,hz,bx,bz] of [['방 가운데(회귀)',0,6,0,0],['뒷벽(실플레이 자리)',-.7,11.15,.4,4.7],['뒷벽 한가운데',0,11.4,0,4],['옆벽',11.3,0,4,0],['구석',-11.2,-11.2,-4,-4],['앞벽',0,-11.4,0,-4]]){
 await qa('heroAt',hx,hz);await qa('bossAt',bx,bz);const s=await waitT(1.5);const h=await qa('heroScreen');
 ok('③ '+nm+' — 영웅 머리·가슴이 화면 안',inView(h,'head')&&inView(h,'chest'),{h,cam:s.cam,lock:s.lockOn});
 if(nm==='방 가운데(회귀)'){ok('③ 방 가운데 — 발도 화면 안(예전과 같음)',inView(h,'feet'),h);const c=await qa('cover');ok('③ 방 가운데 — 보스도 화면 안',c&&c.bossArea>.02,c);}}
// ② 나오면 다시 보임
await qa('freezeBoss',false);await p.keyboard.press('Escape');await waitT(.05);await p.keyboard.press('2');await p.waitForTimeout(3000);
ok('② 쿼터뷰로 나오면 무한생존 윗줄 다시 보임',await p.evaluate(()=>{const e=document.getElementById('r600Hud');return !!e&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';}));
ok('④ 페이지 오류 0',errs.length===0,errs);
console.log(fail?`FAIL ${fail}`:'ALL PASS');await b.close();process.exit(fail?1:0);
