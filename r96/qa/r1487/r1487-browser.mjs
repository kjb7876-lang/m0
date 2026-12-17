// R1487 무한의 탑 '완전 3D' 시험판 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실제 GPU 화질·실기기·자연 플레이 검증 아님).
//  빌드한 사이트(SW_URL, 기본 http://127.0.0.1:4410/m0/)에서 실제 게임으로 탑에 들어가 본다.
//  ① 첫 입장 고르기 창(발록 아닌 층 = 완전 3D 꺼짐·이유) ② 쿼터뷰 고르면 엔진 그대로 ③ 발록 층 완전 3D: WebGL 문맥 수 그대로·엔진 멈춤(시간·렌더)·엔진 HUD 감춤
//  ④ 이동(실제 키)·벽 막힘·카메라 벽 당김 ⑤ 공격(실제 마우스)·스킬 → 보스 체력 감소 ⑥ 보스 패턴 4종 → 영웅 피해·한 번 30% 상한 ⑦ 광폭화
//  ⑧ V 로 쿼터뷰 전환·단추로 다시 완전 3D(자리·체력 비율 유지, 엔진 다시 감) ⑨ 일시정지 ⑩ GPU 잃음 → 쿼터뷰 ⑪ 승리 → 엔진 보스 처치·층 클리어
//  ⑫ 패배 → 탑 나감 ⑬ 나간 뒤 장면 자원 해제 ⑭ 기억한 선택·끄기 키 ⑮ 오류 0·그리기 호출/삼각형 예산. 스크린샷은 OUT(기본 /mnt/project-files/r1487/).
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/mnt/project-files/r1487/';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
try{fs.mkdirSync(OUT,{recursive:true});}catch(_){}
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:+(process.env.DSF||1)});
await ctx.addInitScript(()=>{const seen=new WeakSet();window.__r87gl={n:0};const hook=C=>{if(!C)return;const g=C.prototype.getContext;C.prototype.getContext=function(t,...a){const gl=g.call(this,t,...a);try{if(gl&&/^(webgl|webgl2|experimental-webgl)$/.test(String(t))&&!seen.has(gl)){seen.add(gl);window.__r87gl.n++;}}catch(_){}return gl;};};hook(window.HTMLCanvasElement);hook(window.OffscreenCanvas);});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active&&!document.getElementById('r1487Card'))closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const A='window.__STORYWORLD_TOWER_FULL3D_R1487__',TW='window.__STORYWORLD_TOWER_R1431__';
const st=()=>p.evaluate(A+'.state()');const ins=()=>p.evaluate(A+'.inspect()');
const qa=(fn,...a)=>p.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
// 완전 3D 게임 시간(헤드리스는 느리다)으로 기다리기
const waitT=async(sec,wall=120000)=>{const t0=(await st()).t,w0=Date.now();while(Date.now()-w0<wall){const s=await st();if(!s.active||s.t-t0>=sec)return s;await p.waitForTimeout(150);}return st();};
const shot=async n=>{try{await p.screenshot({path:OUT+n});}catch(e){console.log('스크린샷 실패',n);}};const shot2=async(pg,n)=>{try{await pg.screenshot({path:OUT+n});}catch(e){console.log('스크린샷 실패',n);}};
const enterFloor=async f=>{await p.evaluate(f=>window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),f);await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_R1431__.state();return s.active&&s.phase==='fight'&&!loading;},null,{timeout:120000});};
const gl0=await p.evaluate(()=>window.__r87gl.n);

// ① 완전 3D 묶음 밖 첫 층(R1492b: 명단에서 찾음, R1492 부터 1~10층은 켜짐 — 사용자 지시 동작 변경) 첫 입장 → 창, 완전 3D 꺼짐
const OFF=await p.evaluate(()=>{const B=window.__STORYWORLD_TOWER_FULL3D_R1487__.pure;return window.__STORYWORLD_TOWER_R1431__.roster().findIndex(x=>!B.inBatch(x.key))+1;});/* R1492e: 50종 모두 켜지면 묶음 밖 층이 없음(OFF=0) → 1층 첫 입장 창(완전 3D 가능)을 본다 — 사용자 지시 동작 변경 */await enterFloor(OFF||1);await p.waitForSelector('#r1487Card',{timeout:30000}).catch(()=>{});
let card=await p.evaluate(()=>{const c=document.getElementById('r1487Card');return c&&{full:!c.querySelector('button[data-c="full3d"]').disabled,txt:c.innerText,modal};});
ok('① 첫 입장 고르기 창',!!card,card);if(OFF)ok('① 묶음 밖 층 → 완전 3D 꺼짐·이유 표시',card&&!card.full&&/준비/.test(card.txt));else ok('① 모든 탑 보스 완전 3D → 1층 첫 입장 창에서 완전 3D 고를 수 있음',card&&card.full);ok('① 창 열린 동안 엔진 멈춤(modal)',card&&card.modal===true);
await shot('card-boss-off.png');
await p.locator('#r1487Card button[data-c="quarter"]').click();await p.waitForTimeout(400);
let s0=await p.evaluate(()=>({card:!!document.getElementById('r1487Card'),modal,btn:getComputedStyle(document.getElementById('r1487Btn')||document.body).display}));
ok('② 쿼터뷰 고르면 창 닫힘·엔진 다시 감·완전 3D 단추는 켜진 층에서만',!s0.card&&s0.modal===false&&s0.btn===(OFF?'none':'block'),s0);
await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_R1431__.state().active&&!loading,null,{timeout:120000});await skip();

// ③ 발록 층(5층) → 창 → 완전 3D
await enterFloor(5);await p.waitForSelector('#r1487Card',{timeout:30000});
card=await p.evaluate(()=>{const c=document.getElementById('r1487Card');return {full:!c.querySelector('button[data-c="full3d"]').disabled,txt:c.innerText};});ok('③ 발록 층 → 완전 3D 가능',card.full,card);await shot('card-balrog.png');
const mem0=await p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;return {...r.renderer.info.memory};});
const tLoad=Date.now();await p.locator('#r1487Card button[data-c="full3d"]').click();await p.waitForFunction(A+'.state().active',null,{timeout:90000});
ok('③ 불러오기 시간(헤드리스) ms',true,Date.now()-tLoad);
await waitT(1.4);
let e=await p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;return {gl:window.__r87gl.n,time,serial:r.serial,modal,footer:getComputedStyle(document.querySelector('body > footer')).visibility,hud:getComputedStyle(document.getElementById('r1487Hud')).display};});
await waitT(.8);const e2=await p.evaluate(()=>({time,serial:window.__STORYWORLD_PHASE1__.controller.state.three.serial}));
ok('③ 새 WebGL 문맥 없음',e.gl===gl0,{gl0,gl:e.gl});ok('③ 엔진 멈춤(게임 시간·엔진 렌더 그대로)',e2.time===e.time&&e2.serial===e.serial,{e,e2});
ok('③ 엔진 HUD(아래 줄) 감춤·완전 3D HUD 보임',e.footer==='hidden'&&e.hud==='block',e);
{const rv=await p.evaluate(()=>{const b=document.getElementById('r1477Return');return b?getComputedStyle(b).visibility:'none';});ok('③ 탑 귀환 단추(R1477)도 완전 3D 동안 감춤',rv!=='visible',rv);}
let I=await ins();ok('③ 영웅·보스 동작 클립',I.clips.hero.includes('idle')&&I.clips.hero.includes('walk')&&I.clips.hero.includes('attack')&&['idle','walk','attack','attack2','cast','death'].every(k=>I.clips.boss.includes(k)),I.clips);
ok('③ 이펙트 시트 8종·영웅 그림 3종·적중 섬광 읽음',I.tex.length===12&&I.tex.includes('flare'),I.tex);
await shot('full3d-start.png');
ok('③ 방 꾸밈(탑 화로·벽등·석상) 합쳐 들여옴·불빛',I.state.dress&&I.state.dress.n>=3&&I.state.dress.src>=20&&I.state.dress.flames>=1,I.state.dress);
// 발록 칼이 손에 붙어 있는지 보는 옆 근접 장면(사람 확인용)
await qa('freezeBoss',true);await qa('heroAt',-4.5,-.5);await qa('look',-Math.PI/2,-.12);await waitT(.3);await shot('full3d-balrog-side.png');

// ④ 이동·벽·카메라
await qa('freezeBoss',true);await qa('heroInvuln',true);await qa('bossAt',-6,-6);await qa('heroAt',0,4);await qa('look',0,-.3);/* 보스를 길 밖으로(보스 몸에 막히는 것은 정상) */
let a0=(await st()).hero;await p.keyboard.down('ArrowUp');await waitT(.6);await p.keyboard.up('ArrowUp');let a1=(await st()).hero;
ok('④ ↑(실제 키, R1487e 쿼터뷰와 같은 방향키) → 카메라 앞(북)으로 이동',a1.z<a0.z-1,{a0,a1});
await qa('heroAt',0,9);await qa('look',Math.PI,-.2);await p.keyboard.down('ArrowUp');await waitT(1.2);await p.keyboard.up('ArrowUp');a1=(await st()).hero;
ok('④ 남쪽 벽 못 뚫음',a1.z<=11.6-.4+.02,a1);
await qa('heroAt',3,10.9);await qa('look',0,-.25);await waitT(.2);let c1=await st();ok('④ 벽 등지면 카메라를 벽 앞으로 당김',c1.camT<1&&c1.cam.z<11.7,{camT:c1.camT,cam:c1.cam});await shot('full3d-wall-camera.png');
await qa('heroAt',3,11);await qa('look',0,-.25);await waitT(.6);c1=await st();ok('④ 벽에 몰리면 카메라를 위로 올림·시야 넓힘·영웅 0.2 이하 또는 1.1 m 밖',c1.lift>.3&&c1.fov>72&&c1.heroA<=.2+1e-9||c1.lift>.3&&c1.heroA===1,{lift:c1.lift,fov:c1.fov,heroA:c1.heroA,cam:c1.cam});await shot('full3d-wall-camera-lift.png');
await qa('heroAt',0,4);await p.keyboard.down('ArrowRight');await waitT(.4);await p.keyboard.up('ArrowRight');a1=(await st()).hero;ok('④ → → 오른쪽(+X)',a1.x>.8,a1);

// ⑤ 공격·스킬
await qa('heroAt',0,1.6);await qa('bossAt',0,-.5);await qa('look',0,-.25);const hb0=(await st()).boss.hp;
await p.mouse.move(480,270);await p.mouse.down();await waitT(1.6);await p.mouse.up();let hb1=(await st()).boss.hp;
ok('⑤ 좌클릭(실제 마우스) → 보스 체력 감소',hb1<hb0-.01,{hb0,hb1});
{const F=(await ins()).stats.fx;ok('⑤ 영웅 적중 → 적중 파열(E05 시트)·베기 그림·밝은 섬광',(F.E05||0)>=1&&(F.ha||0)>=2&&(F.flare||0)>=1,F);}
await qa('heroAt',0,1.6);await qa('bossAt',0,-.5);await qa('look',0,-.25);await waitT(1.1);await p.mouse.down();{const t0=(await st()).t;let n0=(await ins()).stats.fx.E05||0;for(let i=0;i<80;i++){const I2=await ins();if((I2.stats.fx.E05||0)>n0)break;await p.waitForTimeout(60);}await shot('full3d-hit.png');}await p.mouse.up();
// 적중 순간 전후 비교(사람 확인용): 같은 자리에서 맞히기 전 / 맞힌 순간(게임 시간만 멈춤)
await qa('heroAt',0,1.6);await qa('bossAt',0,-.5);await qa('look',0,-.2);await waitT(1.2);await shot('full3d-hit-before.png');await qa('hitShot',.012);await p.waitForTimeout(900);await shot('full3d-hit-moment.png');await qa('holdTime',false);
await waitT(1.1);/* 보스 받는 피해 초당 6% 창이 빈 뒤 */await p.keyboard.press('q');await waitT(.5);const hb2=(await st()).boss.hp;ok('⑤ Q 스킬 → 더 큰 피해',hb1-hb2>=.04,{hb1,hb2});await shot('full3d-attack.png');
await p.mouse.move(480,270);await p.mouse.click(480,270,{button:'right'});await waitT(.2);ok('⑤ 우클릭은 엔진에 안 넘어감(메뉴·이동 없음)',!(await p.evaluate(()=>!document.getElementById('modal').classList.contains('hidden'))));

// ⑥ 보스 패턴
await qa('heroInvuln',false);await qa('freezeBoss',false);await qa('heroHp',1);
for(const pat of ['swing','slam','meteor','volley']){await qa('heroAt',0,2.2);await qa('bossAt',0,-.3);await qa('heroHp',1);const h0=(await st()).hero.hp;
 await p.evaluate(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__;s.qa.freezeBoss(true);});await qa('bossAct',pat);await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.freezeBoss(false));
 const sx=await waitT(pat==='meteor'?2.2:1.4);const d=h0-sx.hero.hp;ok('⑥ 발록 '+pat+' → 영웅 피해(한 번 ≤30%)',d>0&&d<=.3*2+1e-6,{d,fx:sx.fx,shots:sx.shots});if(pat==='volley'||pat==='meteor')await shot('full3d-'+pat+'.png');}
I=await ins();ok('⑥ 보스 적중 기록',I.stats.bossHits>=4,I.stats);ok('⑥ 발록 휘두름 호 E01·내려찍기 착지 E02·파열 E05 그림',(I.stats.fx.E01||0)>=1&&(I.stats.fx.E02||0)>=2&&(I.stats.fx.E05||0)>=2,I.stats.fx);
await qa('look',1.04,.9);await waitT(.3);let cu=await st();ok('⑥ 끝까지 올려다봐도 카메라 바닥 위(화면 까매짐 회귀)',cu.cam&&cu.cam.y>=.34&&cu.look.pitch<=.437,{cam:cu.cam,look:cu.look});await shot('full3d-look-up.png');await qa('look',0,-.28);

// ⑦ 광폭화
await qa('heroInvuln',true);await qa('bossHp',.31);await qa('hurtBoss',.02);let en=(await st()).boss;ok('⑦ 30% 아래 → 광폭화·크기 1.06',en.enr&&Math.abs(en.scale-1.06)<1e-9,en);
await waitT(1);const en2=(await st()).boss;ok('⑦ 광폭화 재생(초당 0.6%)',en2.hp>en.hp,{en,en2});await shot('full3d-enrage.png');

// ⑧ 전환 왕복
await qa('heroAt',-2.5,3);await qa('bossHp',.55);await qa('heroHp',.7);await p.keyboard.press('v');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:20000});await p.waitForTimeout(600);
let q1=await p.evaluate(()=>{const c=room.exploration.towerR1431.centre,b=room.enemies.find(e=>e.boss&&e.hp>0);return {px:player.x-c.x,pz:player.y-c.y,ph:player.hp/maxHP(),bh:b&&b.hp/b.maxHp,modal,time,footer:getComputedStyle(document.querySelector('body > footer')).visibility,btn:getComputedStyle(document.getElementById('r1487Btn')).display};});
ok('⑧ V → 쿼터뷰: 자리·체력 비율 넘김',Math.abs(q1.px+2.5)<.05&&Math.abs(q1.pz-3)<.05&&Math.abs(q1.ph-.7)<.01&&Math.abs(q1.bh-.55)<.01,q1);
ok('⑧ 쿼터뷰: 엔진 다시 감·HUD 되살림·완전 3D 단추 보임',q1.modal===false&&q1.footer!=='hidden'&&q1.btn==='block',q1);
const t1=await p.evaluate(()=>time);await p.waitForTimeout(1500);ok('⑧ 엔진 게임 시간 다시 흐름',(await p.evaluate(()=>time))>t1);await shot('quarter-after-switch.png');
await p.evaluate(()=>{player.invincible=99;});
const back0=await p.evaluate(()=>{const c=room.exploration.towerR1431.centre,b=room.enemies.find(e=>e.boss&&e.hp>0);return {px:player.x-c.x,pz:player.y-c.y,bh:b.hp/b.maxHp};});
await p.locator('#r1487Btn').click();await p.waitForFunction(A+'.state().active',null,{timeout:60000});const q2=await st();
ok('⑧ 단추로 다시 완전 3D(자리·보스 체력 이어받음, 다시 읽지 않음)',Math.abs(q2.hero.x-back0.px)<.05&&Math.abs(q2.hero.z-back0.pz)<.05&&Math.abs(q2.boss.hp-back0.bh)<.01&&(await ins()).stats.loads===1,{q2:q2.hero,back0});

// ⑨ 일시정지
await p.keyboard.press('Escape');await p.waitForTimeout(300);let ps=await st();const tp=ps.t;await p.waitForTimeout(1200);ps=await st();
ok('⑨ Esc 일시정지(시간 멈춤·메뉴 보임)',ps.paused&&ps.t===tp&&await p.evaluate(()=>getComputedStyle(document.querySelector('#r1487Hud .r87-pause')).display==='block'),ps);await shot('full3d-pause.png');
await p.locator('#r1487Hud [data-r87="resume"]').click();await p.waitForTimeout(300);ok('⑨ 계속',!(await st()).paused);

// ⑩ GPU 잃음(사건 흉내) → 쿼터뷰
await qa('glLost');await p.waitForTimeout(300);let g=await p.evaluate(()=>({a:window.__STORYWORLD_TOWER_FULL3D_R1487__.state(),modal}));ok('⑩ GPU 잃음 → 즉시 쿼터뷰·장면 풀림·엔진 다시 감',!g.a.active&&!g.a.scene&&g.modal===false,g.a);
await p.locator('#r1487Btn').click();await p.waitForFunction(A+'.state().active',null,{timeout:90000});ok('⑩ 다시 완전 3D(다시 읽음)',(await ins()).stats.loads===2);

// ⑪ 승리
await qa('freezeBoss',true);await qa('heroAt',0,1.6);await qa('bossAt',0,-.5);await qa('look',0,-.25);await qa('bossHp',.004);await p.mouse.move(480,270);await p.mouse.down();await waitT(.8);await p.mouse.up();
await shot('full3d-win.png');await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,null,{timeout:120000}).catch(()=>{});await p.waitForTimeout(1500);
let w=await p.evaluate(()=>({tw:window.__STORYWORLD_TOWER_R1431__.state(),boss:room.enemies.filter(e=>e.boss&&e.hp>0).length,modal,a:window.__STORYWORLD_TOWER_FULL3D_R1487__.inspect().stats}));
ok('⑪ 승리 → 엔진 보스 처치·층 클리어·엔진 다시 감',w.boss===0&&w.tw.phase==='cleared'&&w.modal===false&&w.a.wins===1,{phase:w.tw.phase,boss:w.boss,modal:w.modal,wins:w.a.wins});
await p.waitForTimeout(2500);await shot('quarter-cleared.png');

// ⑫ 패배(다시 들어가 기억한 선택 확인 겸)
await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_R1431__.state().active&&!loading,null,{timeout:120000});await skip();
I=await ins();ok('⑬ 탑을 나가면 장면 자원 해제',!I.state.scene&&I.stats.disposed>=2,I.stats);
const mem1=await p.evaluate(()=>({...window.__STORYWORLD_PHASE1__.controller.state.three.renderer.info.memory}));ok('⑬ GPU 메모리(기하·텍스처) 들어가기 전 수준',mem1.geometries<=mem0.geometries+40&&mem1.textures<=mem0.textures+8,{mem0,mem1});
await p.evaluate(()=>localStorage.setItem('storyworld.r1487.towerView','full3d'));await enterFloor(5);await p.waitForFunction(A+'.state().active',null,{timeout:90000}).catch(()=>{});
ok('⑭ 기억한 선택(완전 3D) → 창 없이 바로 완전 3D',(await st()).active&&!(await p.evaluate(()=>!!document.getElementById('r1487Card'))));
await qa('freezeBoss',true);await qa('heroInvuln',false);await qa('heroHp',.05);await qa('heroAt',0,2);await qa('bossAt',0,-.3);await qa('freezeBoss',false);await qa('bossAct','swing');
await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_R1431__.state().active,null,{timeout:120000}).catch(()=>{});await p.waitForTimeout(800);
let l=await p.evaluate(()=>({tw:window.__STORYWORLD_TOWER_R1431__.state().active,hp:player.hp,modal,a:window.__STORYWORLD_TOWER_FULL3D_R1487__.inspect().stats.losses}));ok('⑫ 패배 → 탑 나감·영웅 체력 되살림·멈춤 풀림',l.tw===false&&l.hp>0&&l.modal===false&&l.a===1,l);await skip();
// ⑭ 끄기 키
await p.evaluate(()=>{localStorage.setItem('storyworld.r1487.full3d','off');localStorage.removeItem('storyworld.r1487.towerView');});await enterFloor(5);await p.waitForTimeout(1500);
ok('⑭ 끄기 키 off → 창·단추·완전 3D 없음',await p.evaluate(()=>!document.getElementById('r1487Card')&&getComputedStyle(document.getElementById('r1487Btn')).display==='none'&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active));
await p.evaluate(()=>{localStorage.removeItem('storyworld.r1487.full3d');});
// ⑮ 오류·예산
I=await ins();ok('⑮ 오버레이 오류 0',I.stats.errors===0,{errors:I.stats.errors,last:I.lastError});ok('⑮ 페이지 오류 0',errs.length===0,errs.slice(0,5));
ok('⑮ 들어간 뒤 끊김(첫 프레임 포함 최악) < 400 ms(헤드리스)',I.state.perf.worst<400,I.state.perf);
ok('⑮ 그리기 호출 <150·삼각형 <400k',I.state.perf.calls<150&&I.state.perf.tris<400000,I.state.perf);
console.log('성능(헤드리스 소프트웨어 렌더, 참고용)',JSON.stringify(I.state.perf));
// ⑯ 모바일(iPhone 13 mini 가로, 터치) — 스틱 이동·손가락 끌어 시점·공격·스킬·회피 단추
{let devices;try{({devices}=createRequire(import.meta.url)('playwright'));}catch(_){({devices}=createRequire('/opt/node-tools/node_modules/')('playwright'));}const dv=devices['iPhone 13 Mini landscape'];if(!dv)throw Error('iPhone 13 Mini 장치 정의 없음');
 const mc=await b.newContext({...dv});const mp=await mc.newPage();mp.on('pageerror',e=>errs.push('mobile '+String(e).slice(0,300)));
 /* 휴대폰은 자동 그래픽 단계가 0(낮음)부터라 탑이 2D(완전 3D 꺼짐·이유 표시) → 사용자가 고를 수 있는 '높음' 단계로 놓고 검사 */
 await mp.addInitScript(()=>{try{localStorage.setItem('storyworld.r1487.towerView','full3d');localStorage.setItem('storyworld.r1023.mobileTier',JSON.stringify({pref:'high'}));}catch(_){}});
 await mp.goto(URL);await mp.locator('#campaignNew54').click({timeout:240000});await mp.locator('#slotConfirmR73').click({timeout:30000});await mp.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 await mp.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();});await mp.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await mp.waitForFunction(()=>!loading,null,{timeout:90000});
 await mp.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
 await mp.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.enter({floor:5}));await mp.waitForFunction(A+'.state().active&&'+A+'.state().phase==="fight"',null,{timeout:180000});
 const mst=()=>mp.evaluate(A+'.state()'),mqa=(fn,...a)=>mp.evaluate(([fn,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[fn](...a),[fn,a]);
 const mwait=async sec=>{const t0=(await mst()).t,w0=Date.now();while(Date.now()-w0<120000){const s=await mst();if(s.t-t0>=sec)return s;await mp.waitForTimeout(150);}return mst();};
 await mwait(1.4);await mqa('freezeBoss',true);await mqa('heroInvuln',true);await mqa('bossAt',-6,-6);await mqa('heroAt',0,4);await mqa('look',0,-.3);
 const vis=await mp.evaluate(()=>getComputedStyle(document.querySelector('#r1487Hud .r87-touch')).display);ok('⑯ 모바일: 터치 스틱·단추 보임',vis==='block',vis);{const ui=await mp.evaluate(()=>({slots:getComputedStyle(document.querySelector('#r1487Hud .r87-hero .slots')).display,hint:document.querySelector('#r1487Hud .r87-hint').innerText}));ok('⑯ 모바일: PC 키 안내(좌클릭·WASD) 대신 터치 안내',ui.slots==='none'&&!/WASD|클릭/.test(ui.hint),ui);}
 const cdp=await mc.newCDPSession(mp);const vw=dv.viewport.width,vh=dv.viewport.height;
 const touch=async(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((q,i)=>({x:q[0],y:q[1],id:q[2]??i}))});
 // 스틱: 왼쪽 아래에서 위로 끌기
 const sx0=Math.round(vw*.15),sy0=Math.round(vh*.7);let h0=(await mst()).hero;await touch('touchStart',[[sx0,sy0,1]]);for(let k=1;k<=6;k++)await touch('touchMove',[[sx0,sy0-k*9,1]]);await mwait(.8);
 let h1=(await mst()).hero;await shot2(mp,'mobile-move.png');await touch('touchEnd',[]);ok('⑯ 모바일: 스틱 위로 → 앞(북)으로 이동',h1.z<h0.z-.8,{h0,h1});
 // 시점: 오른쪽 위에서 옆으로 끌기
 const y0=(await mst()).look.yaw;const lx=Math.round(vw*.6),ly=Math.round(vh*.35);await touch('touchStart',[[lx,ly,2]]);for(let k=1;k<=6;k++)await touch('touchMove',[[lx+k*15,ly,2]]);await touch('touchEnd',[]);await mwait(.2);
 const y1=(await mst()).look.yaw;ok('⑯ 모바일: 손가락 끌어 시점 돌리기',Math.abs(y1-y0)>.1,{y0,y1});
 // 단추: 공격·스킬·회피(실제 터치 탭)
 await mqa('heroAt',0,1.6);await mqa('bossAt',0,-.5);await mqa('look',0,-.25);await mwait(1.1);const bh0=(await mst()).boss.hp;
 const ctr=async k=>mp.evaluate(k=>{const r=document.querySelector('#r1487Hud .r87-touch [data-r87="'+k+'"]').getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)];},k);
 const [ax,ay]=await ctr('atk');await touch('touchStart',[[ax,ay,3]]);await mwait(1.2);await touch('touchEnd',[]);const bh1=(await mst()).boss.hp;ok('⑯ 모바일: 공격 단추(누르고 있기) → 보스 체력 감소',bh1<bh0-.01,{bh0,bh1});await shot2(mp,'mobile-attack.png');
 await mwait(1.1);const [qx,qy]=await ctr('skill');await mp.touchscreen.tap(qx,qy);await mwait(.5);const bh2=(await mst()).boss.hp;ok('⑯ 모바일: 스킬 단추 → 피해',bh1-bh2>=.03,{bh1,bh2});
 const [dx,dy]=await ctr('dodge').catch(()=>[0,0]);const hz0=(await mst()).hero;await mp.touchscreen.tap(dx,dy);await mwait(.4);const hz1=(await mst()).hero;ok('⑯ 모바일: 회피 단추 → 짧게 미끄러짐',Math.hypot(hz1.x-hz0.x,hz1.z-hz0.z)>1,{hz0,hz1});
 ok('⑯ 모바일: 오버레이 오류 0',(await mp.evaluate(A+'.inspect().stats.errors'))===0);await mc.close();}
// ⑰ 시험 주소(?tower3d87=1) 바로 가기(사용자 12-17 14:16Z 카드): 스토리 화면 단추 → 발록 층 완전 3D, 탑 1층 고르기 창 '바로 체험' 단추
{const tc=await b.newContext({viewport:{width:960,height:540}});const tp=await tc.newPage();tp.on('pageerror',e=>errs.push('test-url '+String(e).slice(0,300)));
 await tp.goto(URL+'?tower3d87=1');await tp.locator('#campaignNew54').click({timeout:240000});await tp.locator('#slotConfirmR73').click({timeout:30000});await tp.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 await tp.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();});await tp.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await tp.waitForFunction(()=>!loading,null,{timeout:90000});
 await tp.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
 const N=await tp.evaluate(A+'.pure.trialFloor(window.__STORYWORLD_TOWER_R1431__.roster())');ok('⑰ 발록 층 번호 찾음',N>0,N);
 await tp.waitForFunction(()=>{const b=document.getElementById('r1487Trial');return b&&getComputedStyle(b).display==='block';},null,{timeout:30000}).catch(()=>{});
 const tb=await tp.evaluate(()=>{const b=document.getElementById('r1487Trial');return b?getComputedStyle(b).display:'none';});ok('⑰ 스토리 화면에 「발록 완전 3D 시험」 단추',tb==='block',tb);await shot2(tp,'test-url-story-button.png');
 await tp.locator('#r1487Trial').click();await tp.waitForFunction(A+'.state().active',null,{timeout:180000}).catch(()=>{});
 let q=await tp.evaluate(()=>({a:window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,f:window.__STORYWORLD_TOWER_R1431__.state().floor,boss:window.__STORYWORLD_TOWER_R1431__.state().bossKey}));ok('⑰ 단추 → 발록 층·완전 3D 바로',q.a&&q.f===N&&/balrog/.test(q.boss),q);
 await tp.keyboard.press('v');await tp.waitForTimeout(800);await tp.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.exit());await tp.waitForFunction(()=>!window.__STORYWORLD_TOWER_R1431__.state().active&&!loading,null,{timeout:120000});
 const OFF2=await tp.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.roster().findIndex(x=>!window.__STORYWORLD_TOWER_FULL3D_R1487__.pure.inBatch(x.key))+1);
 if(!OFF2){await tp.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.enter({floor:1}));await tp.waitForFunction(A+'.state().active',null,{timeout:180000}).catch(()=>{});
  const q1=await tp.evaluate(()=>({a:window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,f:window.__STORYWORLD_TOWER_R1431__.state().floor,card:!!document.getElementById('r1487Card')}));ok('⑰ 모든 층 켜짐 → 시험 주소 1층은 창 없이 바로 완전 3D(바로 가기 단추 필요 없음)',q1.a&&q1.f===1&&!q1.card,q1);}
 else{await tp.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n}),OFF2);await tp.waitForSelector('#r1487Card button[data-c="jump"]',{timeout:60000}).catch(()=>{});
 const jb=await tp.evaluate(()=>{const c=document.getElementById('r1487Card');return c&&!!c.querySelector('button[data-c="jump"]');});ok('⑰ 1층 고르기 창에 「발록 층 바로 체험」 단추(시험 주소)',jb===true,jb);await shot2(tp,'test-url-card-jump.png');
 if(jb){await tp.locator('#r1487Card button[data-c="jump"]').click();await tp.waitForFunction(A+'.state().active',null,{timeout:180000}).catch(()=>{});
  q=await tp.evaluate(()=>({a:window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,f:window.__STORYWORLD_TOWER_R1431__.state().floor}));ok('⑰ 바로 체험 → 발록 층 완전 3D',q.a&&q.f===N,q);}
}
 ok('⑰ 오버레이 오류 0',(await tp.evaluate(A+'.inspect().stats.errors'))===0);await tc.close();}
// ⑱ 보통 주소: 1층 고르기 창에는 바로 체험 단추 없음(층 순서·레벨 그대로)
{const nb=await p.evaluate(()=>!!document.getElementById('r1487Trial')&&getComputedStyle(document.getElementById('r1487Trial')).display==='block');ok('⑱ 보통 주소엔 시험 단추 없음',!nb);}
await b.close();console.log(fail?'R1487 브라우저 검사 실패 '+fail:'R1487 브라우저 검사 통과');process.exit(fail?1:0);
