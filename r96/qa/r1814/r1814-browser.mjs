// R1814 브라우저 검사: 실제 게임 페이지 두 개(방장·친구)를 저장소의 중계 서버로 이어 함께 하기를 시작하고, 키보드로 슬레이어 R·W·공격을 눌러 두 화면에 실제로 그려진 것을 견준다.
//  이은 뒤에는 두 페이지의 게임 시계를 손에 쥐고 1/60초씩 나란히 돌린다(메시지는 진짜 웹소켓으로 오간다). 헤드리스 소프트웨어 렌더링 — 실제 GPU·휴대폰·먼 거리 통신·자연 플레이 아님.
//  필요: 정적 서버에 올린 빌드(SW_URL, 기본 http://127.0.0.1:4410/m0/), 중계 서버(RELAY=server.mjs 경로, 기본 저장소 relay/ — 그 폴더에서 npm ci).
//  PART=1,2 처럼 고르면 그 묶음만 돈다(①방장 R ②친구 R ③W ④겹쳐 쓰기, 저마다 따로 돌 수 있다).
//  FILM=폴더 이면 검사 대신 장면을 찍는다: 화면마다 a·b 칸(JPEG). SIZE=960,540 DPR=1 EVERY=2(칸 사이 틱) ZOOM=1.25
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const E=process.env,BASE=E.SW_URL||'http://127.0.0.1:4410/m0/',FILM=E.FILM||'',EVERY=+(E.EVERY||2),PART=(E.PART||'1,2,3,4').split(','),[W,H]=(E.SIZE||(FILM?'960,540':'640,360')).split(',').map(Number),ZONE=E.REGION||'dist00';
const {createRelay}=await import(E.RELAY||path.join(path.dirname(fileURLToPath(import.meta.url)),'../../../relay/server.mjs'));
let fail=0,n=0;const t0=Date.now(),lg=(...m)=>console.log(((Date.now()-t0)/1000).toFixed(1)+'s',...m),ok=(m,c,x)=>{n++;if(!c)fail++;console.log(c?'PASS':'FAIL',m,x===undefined?'':JSON.stringify(x).slice(0,600));};
const relay=createRelay({production:false}),addr=await relay.listen(0,'127.0.0.1'),endpoint=`ws://127.0.0.1:${addr.port}/ws`;
const browser=await chromium.launch({args:['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
async function page(){const c=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:+(E.DPR||1)}),p=await c.newPage();p.errors=[];p.on('pageerror',e=>p.errors.push(String(e?.stack||e).slice(0,300)));
 await c.addInitScript(()=>{for(const [k,v] of Object.entries({'storyworld.r183.scene3d':'{"on":false}','storyworld.r1275.unlock':'0','storyworld.r790.npc':'{"on":false}','storyworld.r663.skillgrowth':'{"on":false}'}))localStorage.setItem(k,v);});
 await p.goto(BASE,{timeout:240000});await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&!!document.getElementById('coopCreate62'),null,{timeout:240000});await p.evaluate(()=>{settings.sound=false;settings.music=false;settings.narration=false;const d=document.querySelector('details.r1015TitleMore');if(d)d.open=true;});return p;}
// ── 방 만들기 → 들어가기 → 시작 ──
const [host,guest]=await Promise.all([page(),page()]),both=[host,guest];
await host.click('#coopCreate62');await host.fill('#coopRelay62',endpoint);await host.fill('#coopNick62','A');await host.selectOption('#coopHero62',E.HOST||'slayer');await host.click('#coopConnect62');
await host.waitForFunction(()=>window.__STORYWORLD_COOP_CLIENT_R62__.inspect().status==='connected'&&!!window.__STORYWORLD_COOP_CLIENT_R62__.inspect().code,null,{timeout:90000});const code=await host.evaluate(()=>window.__STORYWORLD_COOP_CLIENT_R62__.inspect().code);
await guest.click('#coopJoin62');await guest.fill('#coopCode62',code);await guest.fill('#coopRelay62',endpoint);await guest.fill('#coopNick62','B');await guest.selectOption('#coopHero62',E.GUEST||'slayer');await guest.click('#coopConnect62');
await guest.waitForSelector('#coopReady62:not([disabled])',{timeout:120000});await guest.click('#coopReady62');await host.waitForSelector('#coopStart62:not([disabled])',{timeout:120000});await host.click('#coopStart62');
for(const p of both)await p.waitForFunction(()=>window.__STORYWORLD_COOP_CLIENT_R62__.inspect().phase==='playing',null,{timeout:300000});
const tidy=()=>Promise.all(both.map(p=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{})));await tidy();
if(await host.evaluate(()=>room.id)!==ZONE)await host.evaluate(z=>{enterRegion(z,null,{layer:'STORY',restore:true});},ZONE);for(const p of both)await p.waitForFunction(z=>!loading&&room?.id===z,ZONE,{timeout:240000});await tidy();await host.waitForTimeout(2500);lg('이어짐',ZONE);
// ── 시계 쥐기 ──
const hold=()=>{const c0=performance.now(),d0=Date.now(),C=window.__STORYWORLD_PHASE1__.controller.state.three.commands,rb=C.render;let clk=c0,mute=true,list=[];settings.autoSkill=false;auto=false;window.requestAnimationFrame=()=>0;performance.now=()=>clk;Date.now=()=>d0+clk-c0;
 C.render=Object.assign(function(l){list=l.slice();return mute?undefined:rb.apply(this,arguments);},rb);const SIM=window.__STORYWORLD_COOP_SIM_R62__,host=SIM.isHost(),log=[],F={foes:[],free:false};
 if(host){const hb=hitEnemy;hitEnemy=function(e,v,s){const old=e?.hp,r=hb.apply(this,arguments);if(old>e?.hp)log.push([+time.toFixed(3),F.foes.indexOf(e),old-e.hp,s?.r425||(s?.storyWER?'wer-'+s.sourceSlot:s?.kind||'basic'),SIM.currentPlayer().coopNickR62]);return r;};}
 const still=()=>{if(!host)return;for(const o of room.enemies){const k=F.foes.indexOf(o);if(k<0){if(o.x<5000)o.x+=9999;continue;}o.speed=0;o.attack=null;o.damage=0;o.cd=9;o.x=F.at[k][0];o.y=F.at[k][1];o.visible=true;o.spawnState='active';}for(const q of SIM.players()){q.hp=777;q.invincible=1;}auto=false;};
 const look=()=>{const o={t:time,n:{},p:SIM.players().map(q=>[q.coopNickR62,q.x,q.y])};for(const c of list){const id=c.owner?.id||'',src=String(c.sourcePath||c.owner?.sourcePath||'');if(/heroes\/slayer-[wr]\.webp|r366|w-cross2|r-cross|w-nova/.test(src))(o.n.old??=[]).push(src);if(c.style?.globalCompositeOperation==='lighter')continue;const m=/^r1812:(wave|whirl|blade|pool|ignite|spin|hit)/.exec(id);if(m)(o.n[m[1]]??=[]).push([id,+(+c.owner.x).toFixed(2),+(+c.owner.y).toFixed(2)]);}return o;};
 window.__C={SIM,F,log,step(k,see=true){for(let i=0;i<k;i++){clk+=1000/60;if(modal)closePanel(true);still();tick(1/60);still();if(__C.zoom){/* 촬영: 카메라는 화면 주인을 따라간다(게임 고리를 멈춰 두었으므로 여기서) */const q=SIM.localPlayer();zoom=__C.zoom;cam.x+=(q.x-cam.x)*.2;cam.y+=(q.y-cam.y)*.2;}}if(!see)return null;mute=true;draw();return look();},shot(){mute=false;draw();mute=true;return window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL('image/jpeg',.92);},keys:()=>[...new Set(list.map(c=>Object.keys(c).join()))].slice(0,3)};};
for(const p of both)await p.evaluate(hold);
const setup=o=>host.evaluate(o=>{const {SIM,F}=__C,[a,b]=SIM.players();for(const e of room.enemies)if(e.x>5000)e.x-=9999;const open=(x,y)=>!blocked(x,y,.4)&&!blocked(x+.4,y,.3)&&!blocked(x,y+.4,.3);
 /* 두 사람을 넓은 곳에 */if(!F.base){let best=null;for(let x=6;x<N-6;x+=1)for(let y=6;y<N-6;y+=1){if(!open(x,y))continue;let k=0;for(let i=0;i<24;i++)for(const r of [2,4,6])if(open(x+Math.cos(i*Math.PI/12)*r,y+Math.sin(i*Math.PI/12)*r)&&clearLine({x,y},{x:x+Math.cos(i*Math.PI/12)*r,y:y+Math.sin(i*Math.PI/12)*r}))k++;const v=k-Math.hypot(x-N/2,y-N/2)/1e3;/* 같으면 지도 가운데 쪽(카메라가 가장자리에 걸리지 않게) */if(!best||v>best[2])best=[x,y,v];}F.base=best;}
 a.x=F.base[0];a.y=F.base[1];b.x=a.x+(o.gap?.[0]??2.6);b.y=a.y+(o.gap?.[1]??-2.6);for(const q of [a,b]){q.might=q.might;q.attackCD=0;if(q.storyWER){q.storyWER.ready={};}}
 F.at=(o.foes||[]).map(([w,dx,dy])=>{const q=w==='B'?b:a;return[q.x+dx,q.y+dy];});F.foes=room.enemies.filter(e=>!e.boss&&!e.midboss).slice(0,F.at.length);for(const e of F.foes){e.hp=e.maxHp=1e7;e.deadRecorded=false;}__C.log.length=0;return{base:F.base,foes:F.foes.length,power:[a,b].map(q=>SIM.withPlayer(q,()=>attackPower()))};},o);
// 볼 것이 없는 동안(each 없음)은 그리지 않고 여섯 틱씩 넘긴다
const step=async(sec,each,k=each?3:6)=>{for(let i=0;i<Math.round(sec*60/k);i++){const r=await Promise.all(both.map(p=>p.evaluate(([k,see])=>__C.step(k,see),[k,!!each])));each?.(r,i);}};
const tally=()=>{const m=[0,1].map(()=>({wave:new Set(),whirl:new Set(),blade:new Set(),pool:0,spin:0,ignite:0,hit:0,old:0,f:0,at:null,first:null}));return{m,look:r=>r.forEach((o,i)=>{const q=m[i];q.f++;for(const k of ['wave','whirl','blade'])for(const c of o.n[k]||[]){q[k].add(c[0]);if(k==='wave')q.first??=o.t;}for(const k of ['pool','spin','ignite','hit'])if(o.n[k]){q[k]++;if(k!=='hit')q.at=o.n[k][0].slice(1);}q.old+=(o.n.old||[]).length;}),sum:()=>m.map(q=>({파동:q.wave.size,회오리:q.whirl.size,검기:q.blade.size,고리:q.spin,발밑:q.pool,켜짐:q.ignite,적중:q.hit,옛그림:q.old,칸:q.f,자리:q.at}))};};
const where=()=>host.evaluate(()=>__C.SIM.players().map(q=>[q.x,q.y])),info=()=>Promise.all(both.map(p=>p.evaluate(()=>{const i=window.__STORYWORLD_SLAYER_WAVES_R1812__.inspect();return{...i.stats,last:i.lastError,ready:i.ready};}))),log=()=>host.evaluate(()=>__C.log.slice());
const nearAt=(q,p)=>q&&Math.hypot(q[0]-p[0],q[1]-p[1])<.6;

if(FILM){// ── 촬영: 방장 R → 친구 R → 둘 다 W 로 베기 ──
 fs.mkdirSync(FILM,{recursive:true});let f=0;for(const p of both)await p.evaluate(z=>{__C.zoom=z;},+(E.ZOOM||1.25));const snap=async()=>{const s=await Promise.all(both.map(p=>p.evaluate(()=>__C.shot())));s.forEach((d,i)=>fs.writeFileSync(path.join(FILM,(i?'b':'a')+String(f).padStart(4,'0')+'.jpg'),Buffer.from(d.split(',')[1],'base64')));f++;};
 const RING=[['A',2.2,.6],['A',-2.4,1.2],['A',-.8,-2.8],['A',1,3.4],['B',2.8,.8],['B',.6,-2.8],['B',3,-2.4],['A',-4.4,-1.6]];lg(await setup({foes:RING}));await step(1.4);
 const run=async sec=>{for(let i=0;i<Math.round(sec*60/EVERY);i++){await Promise.all(both.map(p=>p.evaluate(k=>__C.step(k),EVERY)));await snap();}};
 await run(.3);await host.keyboard.press('r');await run(2.1);await guest.keyboard.press('r');await run(2.3);await host.keyboard.press('w');await guest.keyboard.press('w');await run(.5);for(const p of both)await p.keyboard.down('a');await run(3.4);for(const p of both)await p.keyboard.up('a');await run(.4);lg('칸',f,await info());
}else{
 const base=await setup({foes:[['A',2,0],['A',0,2.4],['A',5.4,1.2]]});await step(2.4);const P=await where();lg(base,P,await info());
 // 조금 걷고(친구 화면이 따라갈 목표가 생긴다) 일곱 칸을 뛴 뒤: 옛 목표가 남으면 친구 화면의 영웅이 되돌아간다
 {const move=dx=>host.evaluate(dx=>{for(const q of __C.SIM.players())q.x+=dx;},dx);await move(.5);await step(.4);await move(7);await step(.6);let far=0;
  await step(.5,r=>{for(const [k,x,y] of r[1].p){const q=r[0].p.find(v=>v[0]===k);far=Math.max(far,Math.hypot(q[1]-x,q[2]-y));}});ok('⓪ 일곱 칸을 뛴 뒤 친구 화면의 두 영웅이 제자리에 서 있다(칸마다 잰 가장 큰 어긋남)',far<.1,+far.toFixed(2));await move(-7.5);await step(.6);}
 if(PART.includes('1')){const t=tally();await host.keyboard.press('r');await step(2.2,t.look);const s=t.sum();ok('① 방장이 R: 두 화면 모두 검기 여덟씩 세 파동과 굵은 회오리 넷씩(12), 방장 몸 둘레 고리, 옛 R 그림 0',t.m.every(q=>q.wave.size===24&&q.whirl.size===12&&q.spin>8&&!q.old&&nearAt(q.at,P[0])),s);
  await step(5.4);/* 기술 성격(R972)이 나눠 넣는 출혈 몫까지 다 들어온 뒤 체력으로 잰다 */const L=await log(),tot=(await host.evaluate(()=>__C.F.foes.map(e=>e.maxHp-e.hp))).map(v=>+(v/base.power[0]).toFixed(2)),n3=[0,1,2].map(k=>L.filter(h=>h[1]===k&&h[3]==='r-burst').length);
  ok('① 피해: 셋 모두 세 번씩 맞고 옛 일곱 번 베기는 없으며 방장 몫이다',n3.join()==='3,3,3'&&!L.some(h=>/^wer-r/.test(h[3]))&&L.every(h=>h[4]==='A'),{tot,n3,kinds:[...new Set(L.map(h=>h[3]))]});}
 if(PART.includes('2')){await setup({foes:[['B',2,0],['B',-1,2.4]]});await step(.6);const Q=await where(),t=tally();await guest.keyboard.press('r');await step(2.6,t.look);const s=t.sum();ok('② 친구가 R: 두 화면 모두 친구 몸에서 세 파동',t.m.every(q=>q.wave.size===24&&q.whirl.size===12&&q.spin>8&&!q.old&&nearAt(q.at,Q[1])),s);
  await step(4.5);const L=await log();ok('② 피해는 친구 몫으로 세 번씩',[0,1].every(k=>L.filter(h=>h[1]===k&&h[3]==='r-burst').length===3)&&L.every(h=>h[4]==='B'),{n:L.length,who:[...new Set(L.map(h=>h[4]))]});}
 if(PART.includes('3')){await setup({foes:[['B',1.6,0]]});await step(.6);const Q=await where(),t=tally(),i0=(await info())[0].blades;await guest.keyboard.press('w');await step(.5,t.look);await guest.keyboard.down('a');await step(5.6,t.look);await guest.keyboard.up('a');const n=(await info())[0].blades-i0;
  ok('③ 친구가 W: 벨 때마다 두 화면 모두에 검기, 발밑 고리는 친구 몸에 내내, 옛 그림 0',n>=5&&t.m.every(q=>q.blade.size>=n-1&&q.pool>q.f*.85&&q.ignite>6&&!q.old&&nearAt(q.at,Q[1])),{n,...t.sum()});
  await step(1.6);const u=tally();await guest.keyboard.down('a');await step(1.6,u.look);await guest.keyboard.up('a');ok('③ 7초 뒤에는 두 화면 모두 사라지고 검기도 더 나가지 않는다',u.m.every(q=>!q.pool&&!q.blade.size),u.sum());}
 if(PART.includes('4')){await setup({foes:[['A',2,0]]});await step(1);const t=tally();await host.keyboard.press('r');await step(.3,t.look);await guest.keyboard.press('r');await step(2.6,t.look);ok('④ 둘이 겹쳐 써도 두 화면 모두 여섯 파동(48)이 저마다 그려진다',t.m.every(q=>q.wave.size===48&&!q.old),t.sum());}
 const I=await info();ok('⑤ 오류 0(두 페이지·슬레이어 파일), 그림 준비 끝',I.every(i=>!i.errors&&!i.last&&/^(\d+)\/\1$/.test(i.ready))&&both.every(p=>!p.errors.length),{I,page:both.map(p=>p.errors.slice(0,2))});
 console.log(fail?`R1814 브라우저 실패 ${fail}/${n}`:`R1814 브라우저 통과 ${n}`);}
lg('끝');await browser.close();await relay.close();process.exit(fail?1:0);
