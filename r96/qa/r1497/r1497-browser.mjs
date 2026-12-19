// R1497 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실기기 GPU·자연 플레이 아님).
// 사용자 12-18 "쿼터뷰에서 영웅 움직일 때 검은 선 같은 거 생기는 버그".
// 원인: 무한의 탑(R1431) 방은 원래 지역(엔진) 지형 메시를 render 앞(before)에서 layers.mask=0 으로 숨기는데,
//  그 render 도중 새로 만들어지는 메시(R89 벽 밑 그림자 띠 r89-wall-contact-skirt·R90 벽 윗단 r90-cap-trim·
//  새로 들어온 덩어리 벽)는 그 프레임 숨김을 못 받아 한 프레임 그려진다 → 원래 지역 벽 자리를 따라 계단 모양 검은 겹선.
// 검사(Three 가 실제로 그리는 순간 = Object3D.onBeforeRender 로 센다):
//  ① 강제: R89·R90 서명을 지워 render 도중 다시 만들게 한 뒤 3프레임 — 탑 방 밖(엔진) 지형 메시가 한 번도 안 그려짐
//  ② 걷기: 방향키로 30걸음 걸으며 — 엔진 지형 메시 그려짐 0
//  ③ 경계: 탑 방 자기 메시(r1431)는 계속 그려짐(>0) — 숨김이 너무 넓지 않음
//  ④ 회귀: 탑을 나가면 원래 지역 지형이 되살아나 그려짐(>0)
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540}});
await ctx.addInitScript(()=>{try{localStorage.setItem('storyworld.r1487.towerView','quarter');localStorage.setItem('storyworld.r663.skillgrowth','{"on":false}');}catch(_){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL+'?tower=2');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(async()=>{await ensureImages(heroPaths('lauren'));player.hero='lauren';window.__STORYWORLD_PERSONA_HERO_R1113__.setForm(true);});
await p.waitForFunction(()=>!loading&&window.__STORYWORLD_TOWER_R1431__?.here?.()&&!!window.__STORYWORLD_PHASE1__?.controller?.state?.three,null,{timeout:180000});await skip();
ok('탑 2층 쿼터뷰(완전 3D 아님)에 들어옴',await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.here()&&!window.__STORYWORLD_TOWER_FULL3D_R1487__?.state?.().active));
// 실제로 그려지는 순간 세기
await p.evaluate(()=>{const R=window.__STORYWORLD_PHASE1__.controller.state.three,T=R.T,proto=T.Object3D.prototype,base=proto.onBeforeRender;
 const Q=window.__R1497Q={on:false,native:0,own:0,names:{}};
 proto.onBeforeRender=function(...a){try{if(Q.on){let o=this,inRoot=false,own=false;for(;o;o=o.parent){if(o.userData&&o.userData.r1431)own=true;if(o===R.spatialRoot){inRoot=true;break;}}
   if(own)Q.own++;else if(inRoot){Q.native++;const k=String(this.name||this.type).replace(/[0-9.]+/g,'#').slice(0,40);Q.names[k]=(Q.names[k]||0)+1;}}}catch(_){}return base.apply(this,a);};
 player.invincible=1e9;for(const e of room.enemies)e.speed=0;});
const reset=()=>p.evaluate(()=>{const Q=window.__R1497Q;Q.native=0;Q.own=0;Q.names={};Q.on=true;});
const read=()=>p.evaluate(()=>{const Q=window.__R1497Q;Q.on=false;return {native:Q.native,own:Q.own,names:Q.names};});
const frames=n=>p.evaluate(n=>new Promise(res=>{let k=0;const f=()=>{if(++k>=n)res();else requestAnimationFrame(f);};requestAnimationFrame(f);}),n);
await frames(10);
// ① 강제 재생성
await reset();
for(let i=0;i<3;i++){await p.evaluate(()=>{const R=window.__STORYWORLD_PHASE1__.controller.state.three;R.r89SkirtSig='r1497-force';R.r90WallSignature='r1497-force';R.r90WallList=null;});await frames(2);}
{const q=await read();ok('① render 도중 다시 만든 R89·R90 지형 메시가 탑 방에서 안 그려짐',q.native===0,q);}
// ② 걷기
await reset();
const keys=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'];
for(let i=0;i<30;i++){const k=keys[(i>>2)%4];await p.keyboard.down(k);await p.waitForTimeout(140);await p.keyboard.up(k);}
const walk=await read();
ok('② 30걸음 걷는 동안 원래 지역 지형 메시 그려짐 0',walk.native===0,walk);
ok('③ 탑 방 자기 메시는 그려짐',walk.own>0,{own:walk.own});
// ④ 탑 나가기
await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.exit());
await p.waitForFunction(()=>!loading&&!window.__STORYWORLD_TOWER_R1431__.here(),null,{timeout:120000}).catch(()=>{});await skip();await frames(20);
await reset();await frames(10);{const q=await read();ok('④ 탑을 나가면 원래 지역 지형이 되살아나 그려짐',q.native>0,{native:q.native});}
ok('페이지 오류 0',errs.length===0,errs.slice(0,3));
await b.close();console.log(fail?'R1497 브라우저 검사 실패 '+fail:'R1497 브라우저 검사 통과');process.exitCode=fail?1:0;
