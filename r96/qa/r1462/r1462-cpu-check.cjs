// R1462 CPU 검사: 서사 인물 '악성 사념체' 추가 중간보스(사용자 2026-12-10 "게임 모든 서사스토리에 … 악성 사념체",
//  "다리없고 유령망령느낌", "서사에맞는 프레임애니메이션 고유스킬공격1개씩은 보유하고 사용하도록").
//  ① makeRoom 결과는 그대로(R81 원래 적 계약). 그림이 들어온 구역(SN-01 ep1a10)에서 원래 중간보스가 쓰러진 뒤 tick 에 사념체 1명이 '두 번째 중간보스'로 붙는다 —
//     이름·id·nativeId·midboss·hidden·체력, 다른 구역·끈 설정·끝난 지역·여러 tick 에도 겹치지 않음.  ⑤ 쓰러뜨린 사념체는 복원 뒤 다시 안 나옴, 새 도전이면 다시.
//  ② 그림 표: R1377 entryOf 가 사념체에게 SN 시트(대기·걷기 3방향·공격 3방향·피격·죽음·고유 스킬 시전)를, 원래 중간보스에게는 예전 그림(460)을 준다.
//  ③ 고유 스킬: 영웅이 가까이 있고 사념체가 깨어 있으면 시전(e.r1462Cast) → 시트 이펙트 자리 → 맞은 자리에서만 hurt 한 번(시전당 한 번 상한),
//     멀면·죽었으면·잠들어(hidden) 있으면 안 씀. 도형 투사체 없음(projectiles 에 안 넣음).
//  ④ 연결: 자산 파일(512칸 배수)·runtime-text 스크립트 태그·pages.yml 검사 줄.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else{n++;}};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const SRC='client-source/thoughtform-r1462.js';
const DATA=['client-source/mob-dir-art-r1377-data.js','client-source/mob-dir-art-r1377.js','client-source/samong-art-r1394-data.js','client-source/mob-2d-r1395-data.js','client-source/mob-2d-r1392-data.js','client-source/mob-2d-r1452-data.js',SRC];
function base(z){const mk=(id,o)=>({id:z+':'+id,nativeId:id,name:id,x:10,y:10,hp:1000,maxHp:1000,damage:12,speed:1.7,cd:1,spawnState:'hidden',state:'idle',boss:false,midboss:false,path:'assets/x/'+id+'.webp',aim:null,attack:null,tags:['a'],...o});
 const E=[mk('m1',{}),mk('m2',{})];if(z==='ep1a10')E.push(mk('mb-ep1a10',{name:'오만의 폐허핵',midboss:true,hp:36355,maxHp:36355,x:17.6,y:16}));
 const MID={u202:'u202-mid',hando01:'mb-hando01',murder01:'mb-murder01',murder02:'mb-murder02',murder03:'mb-murder03',murder04:'murder04-mid',ep1b01:'mb-ep1b01',ep1b05:'mb-ep1b05'};
 if(MID[z])E.push(mk(MID[z],{name:'원래 중간보스 '+z,midboss:true,hp:50000,maxHp:50000,x:14,y:12}));if(z==='murder03')E.push(mk('blue-executor',{name:'파란불',boss:true}));
 if(z==='kair02')E.push(mk('kair-great-03',{name:'아르벨리아를 묶은 변조 명령',boss:true,hp:77847,maxHp:77847,x:19,y:18}));if(z==='ep1b05')E.push(mk('b05-boss',{name:'붉은 하이힐의 서윤',boss:true,hp:44654,maxHp:44654,x:19,y:18}));
 return {id:z,enemies:E,engaged:false,encounterStage:'ready'};}
function world(opt={}){const hurts=[];const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,structuredClone,console,performance:{now:()=>0},setTimeout:f=>{f();return 1;},
 localStorage:{getItem:k=>opt.ls&&k in opt.ls?opt.ls[k]:null,setItem:()=>{}},hurts};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(`var time=0,modal=false,loading=false,layer='STORY',projectiles=[],effects=[],room={id:'ep1a10',enemies:[]},player={x:3,y:3,hp:100,maxHp:100},ctx={commands:[]};
  function makeRoom(id){return (${base.toString()})(id);}function drawEnemy(e){}function project(x,y){return {x:x*32,y:y*16};}function readyImage(){return null;}function addImage(){}
  function hurt(d,s){hurts.push([d,s&&s.kind]);return 'hit';}function updateHUD(){}var document={getElementById:id=>{const E=window.__els||(window.__els={});return E[id]||(E[id]={textContent:''});}};function drawEffect(fx){}function tick(dt){time+=dt;}`,ctx);
 for(const f of DATA){if(!fs.existsSync(path.join(R,f))){ok(false,'파일 없음 '+f);return null;}vm.runInContext(rd(f),ctx);}return ctx;}
const W=world();
if(W){
 const A=W.__STORYWORLD_THOUGHTFORM_R1462__;ok(!!A,'① 전역 __STORYWORLD_THOUGHTFORM_R1462__ 없음');
 // ① 등장: makeRoom 결과(원래 적 계약 R81·R86)는 그대로, 원래 중간보스가 쓰러진 뒤 게임 tick 에서 사념체가 붙는다
 const r0=vm.runInContext('makeRoom("ep1a10")',W),orig=base('ep1a10');
 ok(r0.enemies.length===orig.enemies.length&&!r0.enemies.some(e=>/악성 사념체/.test(e.name||'')),'① makeRoom 이 적 목록을 바꿈(R81 원래 적 계약)');
 vm.runInContext('room=makeRoom("ep1a10");layer="DREAM";',W);const room=vm.runInContext('room',W),mb=room.enemies.find(e=>e.nativeId==='mb-ep1a10');
 const tk=n=>{for(let i=0;i<n;i++)vm.runInContext('tick(.05)',W);};const sns=()=>room.enemies.filter(e=>/악성 사념체/.test(e.name||''));
 tk(10);ok(sns().length===0,'① 원래 중간보스가 살아 있는데 사념체가 나옴');
 mb.hp=0;tk(2);const sn=sns();ok(sn.length===1,'① 원래 중간보스가 쓰러진 뒤 사념체 수 1 아님: '+sn.length);
 const s=sn[0]||{};ok(s.name==='마지막 수호자 악성 사념체','① 이름 '+s.name);ok(s.midboss===true&&!s.boss,'① 중간보스(boss 아님) 아님');
 ok(s.spawnState==='hidden','① 처음엔 숨김(제단 소환 단계) 아님: '+s.spawnState);ok(s.nativeId==='r1462-sn01'&&s.id==='ep1a10:r1462-sn01','① id '+s.id+' / '+s.nativeId);
 ok(s.maxHp===36355&&s.hp===36355,'① 체력은 원래 중간보스와 같게: '+s.hp);ok(s.path==='assets/r1462/sn01/body.webp','① 엔진 그림 경로 '+s.path);
 ok(room.enemies.indexOf(s)===room.enemies.length-1,'① 사념체는 목록 맨 뒤');ok(s.tags!==mb.tags&&Array.isArray(s.tags),'① 배열은 복사(원래 중간보스와 공유 금지)');
 tk(5);ok(sns().length===1,'① 여러 tick 에도 1명');
 for(const z of ['u202x','ep1a09','cult04','sz115-S04-11']){const r=vm.runInContext(`(()=>{const r=makeRoom(${JSON.stringify(z)});for(const e of r.enemies)if(e.midboss)e.hp=0;const keep=room;room=r;for(let i=0;i<3;i++)tick(.05);room=keep;return r;})()`,W);ok(!r.enemies.some(e=>/악성 사념체/.test(e.name||'')),'① 그림 없는/대상 아닌 구역에 사념체: '+z);}
 {const W2=world({ls:{'storyworld.r1462.thoughtform':'{"on":false}'}});const r=vm.runInContext('room=makeRoom("ep1a10");for(const e of room.enemies)if(e.midboss)e.hp=0;for(let i=0;i<3;i++)tick(.05);room',W2);ok(!r.enemies.some(e=>/악성 사념체/.test(e.name||'')),'① 끈 설정에서 사념체가 나옴');}
 // ① R1462t(12-17): 무한의 탑 층(R1431 은 enterRegion 으로 이야기 지역 id 를 빌리고 room.towerR1431=true, survivalR600 없음)에는 이야기 사념체가 새지 않는다 — 8층 ep1b01 에 SN-14 가 붙던 결함
 {const W4=world();for(const z of ['ep1b01','ep1a10','murder02']){const r=vm.runInContext(`(()=>{room=makeRoom(${JSON.stringify(z)});room.towerR1431=true;layer='STORY';for(let i=0;i<3;i++)tick(.05);for(const e of room.enemies)if(e.midboss)e.hp=0;for(let i=0;i<6;i++)tick(.05);return room;})()`,W4);
  ok(!r.enemies.some(e=>/악성 사념체/.test(e.name||'')||/^r1462-sn/.test(e.nativeId||'')),'① 탑 층(towerR1431) '+z+' 에 사념체가 나옴: '+r.enemies.filter(e=>/악성 사념체/.test(e.name||'')).map(e=>e.name).join(','));}
  const r=vm.runInContext(`(()=>{room=makeRoom('ep1b01');layer='STORY';for(const e of room.enemies)if(e.midboss)e.hp=0;for(let i=0;i<6;i++)tick(.05);return room;})()`,W4);ok(r.enemies.some(e=>e.nativeId==='r1462-sn14'),'① 같은 ep1b01 이야기 방(탑 아님)에선 SN-14 그대로 나옴');}
 {const W3=world();const r=vm.runInContext('function completed(){return true;}room=makeRoom("ep1a10");for(const e of room.enemies)if(e.midboss)e.hp=0;for(let i=0;i<3;i++)tick(.05);room',W3);ok(!r.enemies.some(e=>/악성 사념체/.test(e.name||'')),'① 끝난 지역에 사념체가 나옴');}
 // ② 그림 표
 const art=W.__STORYWORLD_MOB_DIR_ART_R1377__;
 const E=art&&art.entryOf?art.entryOf(s):null;const sh=E&&E.sheets||{};
 for(const k of ['idle_side','walk_side','walk_up','walk_down','atk_side','atk_up','atk_down','hit_side','death_side','skill_cast_side'])ok(sh[k]&&/^assets\/r1462\/sn01\//.test(sh[k].path),'② 사념체 시트 '+k+' 없음/경로 '+(sh[k]&&sh[k].path));
 ok(E&&E.own&&E.full,'② own·full 표시 없음(옛 그림으로 샘)');
 const mbE=art&&art.entryOf?art.entryOf(orig.enemies[2]):null;ok(mbE&&String(mbE.r1395)==='460','② 원래 중간보스 그림이 460 이 아님: '+(mbE&&mbE.r1395));
 // ③ 고유 스킬
 const me=room.enemies.find(e=>e.nativeId==='r1462-sn01');
 const run=(sec)=>{for(let i=0;i<sec*20;i++)vm.runInContext('tick(.05)',W);};
 W.player.x=me.x+20;W.player.y=me.y;room.engaged=true;run(12);ok(!me.r1462Cast&&W.hurts.length===0,'③ 숨김 상태에서 스킬 씀');
 me.spawnState='active';run(14);ok(W.hurts.length===0,'③ 멀리(20칸) 있는데 맞음');
 W.player.x=me.x+3;W.player.y=me.y;let saw=false;for(let i=0;i<20*14&&!saw;i++){vm.runInContext('tick(.05)',W);if(me.r1462Cast)saw=true;}ok(saw,'③ 가까이 있어도 14초 안에 시전 안 함');
 ok(saw&&me.r1462Cast.t1>me.r1462Cast.t0&&me.r1462Cast.sheet==='skill_cast_side','③ 시전 정보(t0·t1·sheet) '+JSON.stringify(me.r1462Cast));
 // 시전 동안 영웅을 맞을 자리에 세워 둔다
 const pinned=()=>{const c=A.inspect().spots||[];if(c.length){W.player.x=c[0][0];W.player.y=c[0][1];}};
 for(let i=0;i<20*3;i++){pinned();vm.runInContext('tick(.05)',W);}
 const hits=W.hurts.filter(h=>h[1]==='r1462-thoughtform');ok(hits.length===1,'③ 한 시전에 맞은 횟수 1 아님: '+JSON.stringify(W.hurts));
 ok(hits[0]&&hits[0][0]>0&&hits[0][0]<=me.damage*2,'③ 피해량 범위 밖 '+JSON.stringify(hits[0]));
 ok(W.projectiles.length===0,'③ 도형 투사체를 씀');
 ok(A.inspect().fxDrawn>=0&&typeof A.inspect().casts==='number'&&A.inspect().casts>=1,'③ inspect casts '+JSON.stringify(A.inspect()));
 // 비켜 서 있으면 안 맞음
 W.hurts.length=0;W.player.x=me.x+3;W.player.y=me.y;let c2=false;for(let i=0;i<20*16;i++){vm.runInContext('tick(.05)',W);const sp=A.inspect().spots||[];if(sp.length&&!c2){c2=true;}if(c2){W.player.x=me.x-7;W.player.y=me.y+6;}}
 ok(c2&&W.hurts.filter(h=>h[1]==='r1462-thoughtform').length===0,'③ 이펙트 자리 밖인데 맞음 '+JSON.stringify(W.hurts));
 me.hp=0;W.hurts.length=0;W.player.x=me.x+2;W.player.y=me.y;const cn=A.inspect().casts;run(16);ok(A.inspect().casts===cn&&W.hurts.length===0,'③ 죽은 사념체가 스킬 씀');
 // ⑤ 쓰러뜨린 사념체 기억: 저장 복원(새 방, 원래 중간보스 이미 쓰러짐)에서 다시 안 나오고, 원래 중간보스가 살아 있는 새 도전이면 기억을 지움
 ok(A.defeated()['DREAM:ep1a10']===1,'⑤ 쓰러짐 기억 없음 '+JSON.stringify(A.defeated()));
 {const r=vm.runInContext('room=makeRoom("ep1a10");for(const e of room.enemies)if(e.midboss)e.hp=0;for(let i=0;i<3;i++)tick(.05);room',W);ok(!r.enemies.some(e=>/악성 사념체/.test(e.name||'')),'⑤ 복원 뒤 쓰러뜨린 사념체가 다시 나옴');}
 {const r=vm.runInContext('room=makeRoom("ep1a10");for(let i=0;i<3;i++)tick(.05);for(const e of room.enemies)if(e.midboss)e.hp=0;for(let i=0;i<3;i++)tick(.05);room',W);ok(r.enemies.filter(e=>/악성 사념체/.test(e.name||'')).length===1,'⑤ 새 도전에서 사념체가 다시 안 나옴');}
}

// ⑥ SN-02~07(Dots 납품 12-10): 구역마다 원래 중간보스가 쓰러진 뒤 제 이름·제 시트·제 고유 스킬로 나온다
// SN-02·03: r2 미달로 뺐다가 Dots r2 로 되돌림(12-10 12:05Z). 보류 목록은 비어 있어야 함
const HELD=[];
const SN=[['SN-02','u202','u202-mid','의목사 B 악성 사념체','구원의 칼날'],['SN-03','hando01','mb-hando01','라우렌 두 주인 악성 사념체','기다리는 인형의 창'],
 ['SN-04','murder01','mb-murder01','윤하람 악성 사념체','받지 못한 전화'],['SN-05','murder02','mb-murder02','장민재 악성 사념체','지워진 출입 기록'],
 ['SN-06','murder04','murder04-mid','고서진 악성 사념체','끊긴 비상벨'],['SN-07','murder03','mb-murder03','한이경 악성 사념체','공실 도장'],
 ['SN-14','ep1b01','mb-ep1b01','의목사 A 악성 사념체','영웅의 명패'],['SN-15','ep1b05','mb-ep1b05','서윤 악성 사념체','등 뒤의 실']];
{const W6=world();if(W6){const A6=W6.__STORYWORLD_THOUGHTFORM_R1462__;const tb=A6.table();
 for(const [sn,z,mid,name,skill] of SN){const d='sn'+sn.slice(3);const row=tb.find(t=>t.sn===sn);
  ok(row&&row.zone===z&&row.name===name&&row.skill===skill,'⑥ 표 '+sn+' '+JSON.stringify(row));
  const r=vm.runInContext(`(()=>{room=makeRoom(${JSON.stringify(z)});layer='DREAM';for(let i=0;i<3;i++)tick(.05);const b=room.enemies.find(e=>e.nativeId===${JSON.stringify(mid)});const pre=room.enemies.filter(e=>/악성 사념체/.test(e.name||'')).length;if(b)b.hp=0;for(let i=0;i<3;i++)tick(.05);return {pre,r:room};})()`,W6);
  const s=r.r.enemies.filter(e=>/악성 사념체/.test(e.name||''));ok(r.pre===0&&s.length===1,'⑥ '+sn+' 등장 수 '+r.pre+'/'+s.length);const e=s[0]||{};
  ok(e.name===name&&e.midboss&&e.spawnState==='hidden'&&e.maxHp===50000&&e.nativeId==='r1462-'+d&&e.path==='assets/r1462/'+d+'/body.webp','⑥ '+sn+' 필드 '+JSON.stringify({n:e.name,id:e.nativeId,hp:e.maxHp,p:e.path,st:e.spawnState}));
  const E=W6.__STORYWORLD_MOB_DIR_ART_R1377__.entryOf(e)||{};const sh=E.sheets||{};
  for(const k of ['idle_side','walk_side','walk_up','walk_down','atk_side','atk_up','atk_down','hit_side','death_side','skill_cast_side'])ok(sh[k]&&sh[k].path.startsWith('assets/r1462/'+d+'/')&&sh[k].feet.length===sh[k].n&&sh[k].feet.every(v=>v>300&&v<512),'⑥ '+sn+' 시트 '+k);
  const k=A6.skill(sn)||{};ok(k.name===skill&&k.anchor>0&&k.anchor<=512&&k.n===8&&k.radius>0&&k.cd>=6,'⑥ '+sn+' 스킬 값 '+JSON.stringify(k));
  for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body'])
   ok(fs.existsSync(path.join(R,'runtime-text/assets/r1462/'+d+'/'+f+'.webp')),'⑥ 자산 없음 '+d+'/'+f);
  // 시전 → 맞는 자리에 서 있으면 한 번 맞음
  e.spawnState='active';W6.hurts.length=0;W6.player.x=e.x+2.5;W6.player.y=e.y;A6.cast(e);
  for(let i=0;i<20*3;i++){const c=A6.inspect().spots||[];if(c.length){W6.player.x=c[0][0];W6.player.y=c[0][1];}vm.runInContext('tick(.05)',W6);}
  ok(W6.hurts.filter(h=>h[1]==='r1462-thoughtform').length===1,'⑥ '+sn+' 한 시전 한 번 맞음 '+JSON.stringify(W6.hurts));}
 // 방향 시트(SN-03·04·05)는 영웅이 왼쪽이면 좌우를 뒤집어 그린다(시트는 오른쪽으로 뻗음)
 for(const [sn,z,mid] of [['SN-04','murder01','mb-murder01'],['SN-07','murder03','mb-murder03']]){
  const out=vm.runInContext(`(()=>{room=makeRoom(${JSON.stringify(z)});room.enemies.find(e=>e.nativeId===${JSON.stringify(mid)}).hp=0;for(let i=0;i<3;i++)tick(.05);const e=room.enemies.find(e=>/악성 사념체/.test(e.name||''));e.spawnState='active';player.x=e.x+30;for(let i=0;i<60;i++)tick(.05);/* 앞 검사의 시전이 다 끝나게 */
   const ops=[];ctx={commands:[],globalAlpha:1,save(){ops.push('save')},restore(){ops.push('restore')},translate(){},scale(x,y){ops.push('scale'+x)},drawImage(){ops.push('img')}};
   readyImage=()=>({ready:true,image:{complete:true,naturalWidth:4096}});player.x=e.x-2.5;player.y=e.y;__STORYWORLD_THOUGHTFORM_R1462__.cast(e);for(let i=0;i<14;i++)tick(.05);drawEffect({type:'r1462-fx'});return ops;})()`,W6);
  const flipped=out.includes('scale-1');ok(out.includes('img')&&(sn==='SN-04'?flipped:!flipped),'⑥ '+sn+' 왼쪽 영웅 뒤집기 '+(sn==='SN-04')+' 실제 '+out.join(','));}
 // SN-03 실 창: 맞으면 사념체 쪽으로 조금 끌림(막힌 칸이면 안 끌림)
 {const res=vm.runInContext(`(()=>{room=makeRoom('hando01');room.enemies.find(e=>e.nativeId==='mb-hando01').hp=0;for(let i=0;i<3;i++)tick(.05);const e=room.enemies.find(e=>/악성 사념체/.test(e.name||''));e.spawnState='active';
   hurts.length=0;player.x=e.x+30;for(let i=0;i<60;i++)tick(.05);blocked=()=>false;player.x=e.x+3;player.y=e.y;const API=__STORYWORLD_THOUGHTFORM_R1462__;API.cast(e);let x0=null;for(let i=0;i<60;i++){const c=API.inspect().spots;if(c.length){player.x=c[0][0];player.y=c[0][1];if(x0===null)x0=player.x;}tick(.05);if(x0!==null&&hurts.length)break;}
   const moved=Math.abs(e.x-player.x)<Math.abs(e.x-x0)-.2;
   hurts.length=0;blocked=()=>true;player.x=e.x+3;player.y=e.y;API.cast(e);let x1=null,px=null;for(let i=0;i<80;i++){const c=API.inspect().spots;if(c.length){if(x1===null){x1=c[0][0];}player.x=x1;player.y=c[0][1];}tick(.05);if(hurts.length&&px===null)px=player.x;}
   return {moved,stuck:px===x1};})()`,W6);
  ok(res.moved,'⑥ SN-03 맞으면 사념체 쪽으로 끌림');ok(res.stuck,'⑥ SN-03 막힌 칸으로는 안 끌림');}

 // 뺀 SN-02·03: 표에 없고, 원래 중간보스가 쓰러져도 사념체가 안 나옴
 for(const [sn,z,mid] of HELD){ok(!tb.some(t=>t.sn===sn),'⑥ 뺀 '+sn+' 가 표에 있음');
  const r=vm.runInContext(`(()=>{room=makeRoom(${JSON.stringify(z)});layer='DREAM';room.enemies.find(e=>e.nativeId===${JSON.stringify(mid)}).hp=0;for(let i=0;i<3;i++)tick(.05);return room;})()`,W6);
  ok(!r.enemies.some(e=>/악성 사념체/.test(e.name||'')),'⑥ 뺀 '+sn+' 사념체가 나옴');}
}}
// ⑦ 사몽(R1462i): 이야기 사념체가 사몽 방(room.id 가 이야기 지역 host 와 같음 — ep1a10·u202)에 새지 않음 /
//  사몽 S-03 구역 사념체 SN-08(입문 시험장 sz115-S03-2, 처치 목표 절반에 등장)·SN-09(관람석 뒤 천막 sz115-S03-6, 끝의 문 10칸 안에 등장) —
//  깨어 있는(active) 중간보스, 문은 쓰러뜨릴 때까지 잠김(전투 구역은 samongBossR170 로 done() 이 막고, 미로는 문 그림을 걷어 둠), 쓰러뜨리면 문 돌려놓고 다시 안 나옴.
{const W7=world();
 if(W7){vm.runInContext(`var SMS={kills:0,zoneDone:[],serial:0},ZONES={'sz115-S03-2':{id:'sz115-S03-2',kind:'combat',goal:{kills:66}},'sz115-S03-6':{id:'sz115-S03-6',kind:'maze',goal:{reach:true}},'sz115-S03-1':{id:'sz115-S03-1',kind:'combat',goal:{kills:66}}},spawned=[];
  function attackPower(){return 70;}
  window.__STORYWORLD_SAMONG_R103__={episodes:{'S-03':{mobs:[['cult02','m1'],['cult02','m2']]}},state:()=>SMS,spawnMob:(row,at,o)=>{const e={id:'sm103:'+room.samongR103.key+':'+(o&&o.tag||'m')+':'+(++SMS.serial),nativeId:row[1],name:o&&o.name||row[1],x:at.x,y:at.y,hp:100,maxHp:100,damage:10,speed:1.6,cd:1,spawnState:'active',state:'idle',boss:!!(o&&o.boss),midboss:false,path:'assets/x/'+row[1]+'.webp',tags:['a']};room.enemies.push(e);spawned.push([row,o]);return e;}};
  window.__STORYWORLD_SAMONG_ZONES_R115__={zone:id=>ZONES[id]||null};
  function sroom(host,zone,kind){return {id:host,enemies:[],props:[{samongR103:'save',x:1,y:1}],exploration:{samongR103:{exit:{x:30,y:8},entry:{x:2,y:8}}},samongR103:{ep:'S-03',stage:kind,zone,key:zone}};}
  var blocked=()=>false;`,W7);
  const T7=(n)=>vm.runInContext(`for(let i=0;i<${n};i++)tick(.05)`,W7);const SN7=()=>vm.runInContext(`room.enemies.filter(e=>/악성 사념체/.test(e.name||''))`,W7);
  // 이야기 사념체 새지 않음: 사몽 방 id 가 ep1a10·u202(사몽 에피소드 host)여도 SN-01·02 안 나옴
  for(const host of ['ep1a10','u202']){vm.runInContext(`room=sroom(${JSON.stringify(host)},'sz115-S03-1','survival');layer='DREAM';`,W7);T7(5);ok(SN7().length===0,'⑦ 사몽 방(host '+host+')에 이야기 사념체가 나옴: '+SN7().map(e=>e.name));}
  // SN-08 입문 시험장: 처치 32 에는 없음, 33(절반) 에 1명
  vm.runInContext(`room=sroom('cult02','sz115-S03-2','survival');player.x=10;player.y=10;SMS.kills=32;`,W7);T7(4);ok(SN7().length===0,'⑦ SN-08 처치 절반 전에 나옴');
  vm.runInContext(`SMS.kills=33;`,W7);T7(4);const a=SN7();ok(a.length===1,'⑦ SN-08 처치 절반에 1명 아님: '+a.length);const e8=a[0]||{};
  ok(e8.name==='백태강 악성 사념체'&&e8.nativeId==='r1462-sn08','⑦ SN-08 이름·nativeId '+e8.name+' / '+e8.nativeId);
  ok(e8.midboss===true&&!e8.boss&&e8.samongBossR170===true,'⑦ SN-08 중간보스·문 잠금 표지(samongBossR170)');ok(e8.spawnState==='active','⑦ SN-08 깨어 있음 아님 '+e8.spawnState);
  ok(e8.path==='assets/r1462/sn08/body.webp','⑦ SN-08 그림 경로 '+e8.path);ok(/^sm103:/.test(e8.id||''),'⑦ 사몽 생성 길(spawnMob)로 남 '+e8.id);
  const atk=70/* 사몽 변신(player.samong) 아닐 때 공격력 그대로 */;ok(e8.maxHp===Math.round(atk*60)&&e8.hp===e8.maxHp,'⑦ SN-08 체력 = 사몽 공격력 기준 60배 '+e8.maxHp);
  ok(Math.hypot(e8.x-10,e8.y-10)>=4&&Math.hypot(e8.x-10,e8.y-10)<=9,'⑦ SN-08 영웅에서 4~9칸 '+Math.hypot(e8.x-10,e8.y-10).toFixed(2));
  T7(10);ok(SN7().length===1,'⑦ SN-08 여러 tick 에도 1명');
  const D7=W7.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;ok(!!D7['r1462-sn08']&&D7['r1462-sn08'].sheets.skill_cast_side.path==='assets/r1462/sn08/skill_cast_side8.webp','⑦ SN-08 그림 표(지역 없는 id 키, 사몽 방 id 는 host)');
  // 고유 스킬 씀
  vm.runInContext(`hurts.length=0;player.x=room.enemies.find(e=>/백태강/.test(e.name)).x+2;player.y=room.enemies.find(e=>/백태강/.test(e.name)).y;`,W7);T7(160);
  ok(W7.hurts.some(h=>h[1]==='r1462-thoughtform'),'⑦ SN-08 고유 스킬로 맞음');
  // 쓰러뜨림 → 기억, 다시 들어와도 안 나옴
  vm.runInContext(`room.enemies.find(e=>/백태강/.test(e.name)).hp=0;`,W7);T7(3);vm.runInContext(`room=sroom('cult02','sz115-S03-2','survival');SMS.kills=50;`,W7);T7(4);ok(SN7().length===0,'⑦ 쓰러뜨린 SN-08 다시 나옴');
  // 끝난 구역엔 안 나옴
  vm.runInContext(`room=sroom('cult02','sz115-S03-6','maze');SMS.zoneDone=['sz115-S03-6'];player.x=26;player.y=8;`,W7);T7(4);ok(SN7().length===0,'⑦ 끝난 구역에 SN-09');
  // SN-09 미로: 끝의 문에서 멀면 없음, 10칸 안이면 문과 영웅 사이에 1명, 문 그림은 걷어 두고 쓰러뜨리면 돌려놓음
  vm.runInContext(`SMS.zoneDone=[];room=sroom('cult02','sz115-S03-6','maze');player.x=5;player.y=8;`,W7);T7(4);ok(SN7().length===0,'⑦ SN-09 문에서 먼데 나옴');
  vm.runInContext(`room.props.push({samongR103:'portal',x:30,y:8});player.x=22;`,W7);T7(4);const b=SN7();ok(b.length===1,'⑦ SN-09 문 10칸 안에서 1명 아님: '+b.length);const e9=b[0]||{};
  ok(e9.name==='한시우 악성 사념체','⑦ SN-09 이름 '+e9.name);ok(e9.x>22&&e9.x<30,'⑦ SN-09 영웅과 문 사이 '+e9.x);ok(Math.hypot(e9.x-30,e9.y-8)>3.2,'⑦ SN-09 문에 밀리는 자리(3.2) 밖');
  ok(!vm.runInContext(`room.props.some(p=>p.samongR103==='portal')`,W7),'⑦ SN-09 살아 있는데 문이 열려 있음');
  T7(2);ok(!vm.runInContext(`room.props.some(p=>p.samongR103==='portal')`,W7),'⑦ 다시 연 문도 걷음');
  ok(vm.runInContext(`room.props.some(p=>p.samongR103==='save')`,W7),'⑦ 다른 사몽 소품(등불)은 그대로');
  {const t=vm.runInContext(`(()=>{for(const k of ['questText','questUnlock','hint'])document.getElementById(k).textContent='문이 열렸습니다';updateHUD();return ['questText','questUnlock','hint'].map(k=>document.getElementById(k).textContent);})()`,W7);
   ok(t.every(x=>/한시우 악성 사념체/.test(x)&&/쓰러뜨리면/.test(x)&&!/열렸습니다/.test(x)),'⑦ SN-09 살아 있는 동안 HUD 가 \'문이 열렸습니다\' 대신 사념체를 쓰러뜨리라고 함 '+JSON.stringify(t));}
  vm.runInContext(`room.enemies.find(e=>/한시우/.test(e.name)).hp=0;`,W7);T7(3);ok(vm.runInContext(`room.props.filter(p=>p.samongR103==='portal').length`,W7)===1,'⑦ SN-09 쓰러뜨린 뒤 문 하나 돌려놓음');
  {const t=vm.runInContext(`(()=>{document.getElementById('questText').textContent='문이 열렸습니다';updateHUD();return document.getElementById('questText').textContent;})()`,W7);ok(t==='문이 열렸습니다','⑦ SN-09 쓰러뜨린 뒤엔 HUD 를 건드리지 않음 '+t);}
  // 끈 설정이면 사몽에도 안 나옴
  vm.runInContext(`SMS.kills=40;__STORYWORLD_THOUGHTFORM_R1462__.set(false);room=sroom('cult02','sz115-S03-2','survival');`,W7);T7(4);ok(SN7().length===0,'⑦ 끈 설정인데 사몽 사념체');vm.runInContext(`__STORYWORLD_THOUGHTFORM_R1462__.set(true);`,W7);
  for(const n of ['08','09'])for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body'])
   ok(fs.existsSync(path.join(R,'runtime-text/assets/r1462/sn'+n+'/'+f+'.webp')),'⑦ 자산 없음 sn'+n+'/'+f);
 }}
// ⑧ R1462c2: Pages 여유(R1446 50MB) — r1462 그림 폴더는 Cloudflare 자산 프로젝트에서(R1308 세 곳)
{const route=rd('client-source/asset-route-r1308.js'),m=route.match(/const ROUTED=(\[[^\]]*\])/),RT=m?JSON.parse(m[1].replace(/'/g,'"')):[];
 const CDN=JSON.parse(rd('asset-cdn.json')),EX=JSON.parse(rd('pages-exclude.json'));
 ok(RT.includes('assets/r1462/'),'⑧ ROUTED 에 assets/r1462/');ok(CDN.prefixes.includes('assets/r1462/'),'⑧ asset-cdn.json 에 assets/r1462/');
 const e=EX.exclude.find(x=>x.prefix==='assets/r1462/');ok(!!e&&/R1308/.test(e.reason||'')&&/Cloudflare/.test(e.reason||''),'⑧ pages-exclude.json 에 R1308·Cloudflare 이유로 뺌');
 ok(rd('runtime-text/asset-route-r1308.js')===route,'⑧ runtime-text 사본 = client-source');}
// ⑨ R1463 감정의 탑 재사용 API: add(entry) — 고유 스킬·그리기·그림 표·R1346 등록만, 등장(소환)은 부르는 쪽이 함
{const W9=world();
 if(W9){const A=W9.__STORYWORLD_THOUGHTFORM_R1462__;ok(typeof A.add==='function','⑨ add() 없음');
  const E={sn:'TS-01',zone:'sz115-S04-2',nid:'r1463-ts01',name:'류찬 악성 사념체',dir:'assets/r1463/ts01/',vis:400,skill:{name:'시험 스킬',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.4,size:7,anchor:400,dmgK:1.2,cast:1,release:.5,cd:9,first:4,range:8}};
  ok(A.add&&A.add(E)===true,'⑨ add 가 true 아님');ok(A.add&&A.add({nid:'x'})===false,'⑨ 모자란 항목도 받음');ok(A.add&&A.add({...E,skill:{...E.skill,layout:'nope'}})===false,'⑨ 모르는 layout 받음');
  ok(A.add&&A.add({...E,nid:'r1462-sn01'})===false,'⑨ 이미 있는 nid 덮어씀');
  const D=W9.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;ok(!!D['r1463-ts01']&&!!D['r1463-ts01@sz115-S04-2']&&D['r1463-ts01'].sheets.skill_cast_side.path==='assets/r1463/ts01/skill_cast_side8.webp','⑨ 그림 표(지역 키·id 키)');
  // 사몽 방에서 스스로 안 나옴(소환은 부르는 쪽), 부르는 쪽이 넣은 적은 스킬 씀
  const r=vm.runInContext(`(()=>{const r={id:'ep1b08',enemies:[],props:[],samongR103:{ep:'S-04',stage:'survival',zone:'sz115-S04-2',key:'k'}};room=r;layer='DREAM';for(let i=0;i<5;i++)tick(.05);return r;})()`,W9);
  ok(r.enemies.length===0,'⑨ add 항목이 스스로 나옴');
  vm.runInContext(`hurts.length=0;room.enemies.push({id:'x:ts',nativeId:'r1463-ts01',name:'류찬 악성 사념체',x:10,y:10,hp:5000,maxHp:5000,damage:12,speed:1.6,cd:1,spawnState:'active',midboss:true});player.x=12;player.y=10;for(let i=0;i<160;i++){const c=__STORYWORLD_THOUGHTFORM_R1462__.inspect().spots;if(c&&c.length){player.x=c[0][0];player.y=c[0][1];}tick(.05);}`,W9);
  ok(W9.hurts.some(h=>h[1]==='r1462-thoughtform'),'⑨ add 항목 적이 고유 스킬로 때림');
  // samong:'kills'|'exit' 이면 R1462 사몽 경로(처치 절반 등장·문 잠금)를 탐
  vm.runInContext(`var SMS={kills:0,zoneDone:[],serial:0};window.__STORYWORLD_SAMONG_R103__={episodes:{'S-04':{mobs:[['ep1b08','m1']]}},state:()=>SMS,spawnMob:(row,at,o)=>{const e={id:'sm103:k:'+(++SMS.serial),nativeId:row[1],name:o.name,x:at.x,y:at.y,hp:100,maxHp:100,damage:10,speed:1.6,cd:1,spawnState:'active'};room.enemies.push(e);return e;}};
   window.__STORYWORLD_SAMONG_ZONES_R115__={zone:id=>({id,kind:'combat',goal:{kills:66}})};`,W9);
  ok(A.add({...E,sn:'TS-02',nid:'r1463-ts02',name:'지연 악성 사념체',zone:'sz115-S04-3',samong:'kills'})===true,'⑨ samong 항목 add');
  ok(A.add({...E,sn:'TS-X',nid:'r1463-tsx',zone:'sz115-S03-2',samong:'kills'})===false,'⑨ 이미 사념체가 있는 사몽 구역(SN-08)을 덮어씀');
  ok(A.add({...E,sn:'TS-Y',nid:'r1463-tsy',zone:'sz115-S04-9',samong:'walk'})===false,'⑨ 모르는 samong 값 받음');
  const r2=vm.runInContext(`(()=>{SMS.kills=33;const r={id:'ep1b08',enemies:[],props:[],exploration:{samongR103:{exit:{x:30,y:8}}},samongR103:{ep:'S-04',stage:'survival',zone:'sz115-S04-3',key:'k'}};room=r;player.x=10;player.y=10;for(let i=0;i<5;i++)tick(.05);return r;})()`,W9);
  const t2=r2.enemies.find(e=>e.nativeId==='r1463-ts02');ok(!!t2&&t2.name==='지연 악성 사념체'&&t2.samongBossR170===true&&t2.path==='assets/r1463/ts01/body.webp','⑨ samong add 항목이 사몽 경로로 등장 '+JSON.stringify(t2&&{n:t2.name,g:t2.samongBossR170,p:t2.path}));ok((A.table()||[]).some(t=>t.sn==='TS-01'),'⑨ table() 에 보임');}}
// ⑩ R1462j: SN-10 경성 장교(S05-2)·SN-11 지현(S05-5)·SN-13 도겸(RA-3) = 처치 목표 절반에 등장(R162 가 RA-3 탐색·S05-5 버티기를 처치 66 으로 바꿈),
//  R162 를 끈 저장(처치 목표 없음)이면 들어선 지 10초 뒤 / SN-12 기억사수(RE-3 승전식, 대면) = 단상 16칸 안에 들어서면 영웅과 단상 사이에 등장(dais).
{const W10=world();
 if(W10){vm.runInContext(`var SMS={kills:0,zoneDone:[],serial:0},ZONES={'sz115-S05-2':{id:'sz115-S05-2',kind:'combat',goal:{kills:66,clues:true}},'sz115-S05-5':{id:'sz115-S05-5',kind:'combat',goal:{kills:66,clues:true},r162Hold:40},
   'sz115-RA-3':{id:'sz115-RA-3',kind:'combat',r162From:'explore',goal:{kills:66,clues:true}},'sz115-RE-3':{id:'sz115-RE-3',kind:'confront',solve:{statements:[{label:'a'}]}}};
  function attackPower(){return 70;}
  window.__STORYWORLD_SAMONG_R103__={episodes:{'S-05':{mobs:[['cult02','m1']]}},state:()=>SMS,spawnMob:(row,at,o)=>{const e={id:'sm103:'+room.samongR103.key+':'+(o&&o.tag||'m')+':'+(++SMS.serial),nativeId:row[1],name:o&&o.name||row[1],x:at.x,y:at.y,hp:100,maxHp:100,damage:10,speed:1.6,cd:1,spawnState:'active',state:'idle',boss:!!(o&&o.boss),midboss:false,path:'assets/x/'+row[1]+'.webp',tags:['a']};room.enemies.push(e);return e;}};
  window.__STORYWORLD_SAMONG_ZONES_R115__={zone:id=>ZONES[id]||null};
  function sroom(zone,kind){return {id:'ep1b08',enemies:[],props:[],exploration:{samongR103:{exit:{x:30,y:8},entry:{x:2,y:8},dais:{x:40,y:8}}},samongR103:{ep:'S-05',stage:kind,zone,key:zone}};}
  var blocked=()=>false;`,W10);
  const T=(n)=>vm.runInContext(`for(let i=0;i<${n};i++)tick(.05)`,W10);const SNS=()=>vm.runInContext(`room.enemies.filter(e=>/악성 사념체/.test(e.name||''))`,W10);
  const A=W10.__STORYWORLD_THOUGHTFORM_R1462__,tb=A.table();
  const ROWS=[['SN-10','sz115-S05-2','kills','경성 장교 악성 사념체','밀고 보고서'],['SN-11','sz115-S05-5','kills','지현 악성 사념체','깨진 잭콕 잔'],
   ['SN-12','sz115-RE-3','dais','기억사수 악성 사념체','백색 조준경'],['SN-13','sz115-RA-3','kills','도겸 악성 사념체','덧씌운 여섯 이름']];
  for(const [sn,z,kind,name,skill] of ROWS){const row=tb.find(t=>t.sn===sn);ok(row&&row.zone===z&&row.samong===kind&&row.name===name&&row.skill===skill,'⑩ 표 '+sn+' '+JSON.stringify(row));
   const k=A.skill(sn)||{};ok(k.name===skill&&k.n===8&&k.anchor>0&&k.anchor<=512&&k.radius>0&&k.cd>=6,'⑩ '+sn+' 스킬 값 '+JSON.stringify(k));
   const d='sn'+sn.slice(3),D=W10.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies[row?row.nid:'?']||{sheets:{}};
   for(const s of ['idle_side','walk_side','walk_up','walk_down','atk_side','atk_up','atk_down','hit_side','death_side','skill_cast_side'])ok(D.sheets[s]&&D.sheets[s].path.startsWith('assets/r1462/'+d+'/')&&D.sheets[s].feet.length===D.sheets[s].n&&D.sheets[s].feet.every(v=>v>300&&v<512),'⑩ '+sn+' 시트 '+s);}
  // R162 끈 저장: RA-3 이 탐색(처치 목표 없음) → 들어선 지 10초 뒤 1명(처치 수와 무관)
  vm.runInContext(`ZONES['sz115-RA-3']={id:'sz115-RA-3',kind:'explore',goal:{clues:true}};SMS.kills=0;room=sroom('sz115-RA-3','survival');player.x=10;player.y=10;`,W10);
  T(160);ok(SNS().length===0,'⑩ 처치 목표 없는 구역에 8초 만에 나옴');T(60);ok(SNS().length===1,'⑩ 처치 목표 없는 구역에 10초 뒤 1명 아님: '+SNS().length);
  vm.runInContext(`ZONES['sz115-RA-3']={id:'sz115-RA-3',kind:'combat',r162From:'explore',goal:{kills:66,clues:true}};room.enemies.length=0;room={id:'x',enemies:[]};`,W10);T(2);
  for(const [sn,z,,name] of ROWS.filter(r=>r[2]==='kills')){
   vm.runInContext(`SMS.kills=32;room=sroom(${JSON.stringify(z)},'survival');player.x=10;player.y=10;`,W10);T(4);ok(SNS().length===0,'⑩ '+sn+' 처치 절반 전에 나옴');
   vm.runInContext(`SMS.kills=33;`,W10);T(4);const a=SNS();ok(a.length===1,'⑩ '+sn+' 처치 절반에 1명 아님: '+a.length);const e=a[0]||{};
   ok(e.name===name&&e.nativeId==='r1462-sn'+sn.slice(3)&&e.midboss===true&&!e.boss&&e.samongBossR170===true&&e.spawnState==='active','⑩ '+sn+' 필드 '+JSON.stringify({n:e.name,id:e.nativeId,g:e.samongBossR170,s:e.spawnState}));
   ok(e.path==='assets/r1462/sn'+sn.slice(3)+'/body.webp'&&e.maxHp===70*60,'⑩ '+sn+' 그림·체력 '+e.path+' '+e.maxHp);
   const dd=Math.hypot(e.x-10,e.y-10);ok(dd>=4&&dd<=9,'⑩ '+sn+' 영웅에서 4~9칸 '+dd.toFixed(2));
   vm.runInContext(`{const t=room.enemies.find(e=>e.nativeId==='r1462-sn${sn.slice(3)}');if(t)t.hp=0;}`,W10);T(3);vm.runInContext(`room=sroom(${JSON.stringify(z)},'survival');SMS.kills=50;`,W10);T(4);ok(SNS().length===0,'⑩ 쓰러뜨린 '+sn+' 다시 나옴');}
  // SN-12 대면(dais): 단상에서 멀면 없음, 16칸 안이면 영웅과 단상 사이(영웅에서 3~7칸)
  vm.runInContext(`SMS.kills=0;room=sroom('sz115-RE-3','survival');player.x=10;player.y=8;`,W10);T(4);ok(SNS().length===0,'⑩ SN-12 단상에서 30칸인데 나옴');
  vm.runInContext(`player.x=26;`,W10);T(4);const b=SNS();ok(b.length===1,'⑩ SN-12 단상 14칸에서 1명 아님: '+b.length);const e12=b[0]||{};
  ok(e12.name==='기억사수 악성 사념체'&&e12.x>26&&e12.x<40&&Math.hypot(e12.x-26,e12.y-8)>=3&&Math.hypot(e12.x-26,e12.y-8)<=7,'⑩ SN-12 자리 '+JSON.stringify({n:e12.name,x:e12.x,y:e12.y}));
  T(10);ok(SNS().length===1,'⑩ SN-12 여러 tick 에도 1명');
  for(const n of ['10','11','12','13','14'])for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body'])
   ok(fs.existsSync(path.join(R,'runtime-text/assets/r1462/sn'+n+'/'+f+'.webp')),'⑩ 자산 없음 sn'+n+'/'+f);
 }}
// ⑪ R1462k(QA UX 후속): 등장 자리를 몰려 있는 몹 무리에서 2.5칸 넘게 떨어진 빈 바닥으로(이야기·사몽 kills 둘 다)
{const W11=world();
 if(W11){const r=vm.runInContext(`(()=>{room=makeRoom('murder02');layer='DREAM';for(let i=0;i<3;i++)tick(.05);const b=room.enemies.find(e=>e.nativeId==='mb-murder02');
   for(let k=0;k<4;k++)room.enemies.push({id:'crowd'+k,nativeId:'crowd',name:'우두머리',x:b.x+(k%2)*.6,y:b.y+(k>>1)*.6,hp:900,maxHp:900,spawnState:'active',tags:['a']});b.hp=0;for(let i=0;i<3;i++)tick(.05);
   const e=room.enemies.find(e=>e.nativeId==='r1462-sn05');const cr=room.enemies.filter(o=>o.nativeId==='crowd');return e?{x:e.x,y:e.y,hx:e.homeX,hy:e.homeY,min:Math.min(...cr.map(o=>Math.hypot(o.x-e.x,o.y-e.y)))}:null;})()`,W11);
  ok(r&&r.min>=2.5&&r.min<=5.5,'⑪ 이야기 사념체가 몹 무리와 2.5~5.5칸 '+JSON.stringify(r));ok(r&&r.hx===r.x&&r.hy===r.y,'⑪ 돌아갈 자리(home)도 같은 곳 '+JSON.stringify(r));
  vm.runInContext(`var SMS={kills:40,zoneDone:[],serial:0};window.__STORYWORLD_SAMONG_R103__={episodes:{'S-03':{mobs:[['cult02','m1']]}},state:()=>SMS,spawnMob:(row,at,o)=>{const e={id:'sm103:k:'+(++SMS.serial),nativeId:row[1],name:o.name,x:at.x,y:at.y,hp:100,maxHp:100,spawnState:'active'};room.enemies.push(e);return e;}};
   window.__STORYWORLD_SAMONG_ZONES_R115__={zone:id=>({id,kind:'combat',goal:{kills:66}})};var blocked=()=>false;
   room={id:'cult02',enemies:[{id:'c1',name:'우두머리',x:15,y:10,hp:900,maxHp:900,spawnState:'active'},{id:'c2',name:'우두머리',x:15.5,y:10.4,hp:900,maxHp:900,spawnState:'active'}],props:[],exploration:{samongR103:{exit:{x:30,y:8}}},samongR103:{ep:'S-03',stage:'survival',zone:'sz115-S03-2',key:'k'}};player.x=10;player.y=10;for(let i=0;i<4;i++)tick(.05);`,W11);
  const q=vm.runInContext(`(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn08');return e?{x:e.x,y:e.y,min:Math.min(Math.hypot(e.x-15,e.y-10),Math.hypot(e.x-15.5,e.y-10.4)),d:Math.hypot(e.x-10,e.y-10)}:null;})()`,W11);
  ok(q&&q.min>=2.5&&q.d>=4&&q.d<=9,'⑪ 사몽 사념체가 몹 무리와 2.5칸 넘게·영웅에서 4~9칸 '+JSON.stringify(q));}}
// ⑫ SN-15~17(Dots 12-11 00:1xZ, R1462l): SN-15 ep1b05 원래 중간보스 뒤(⑥ 목록), SN-16 kair02 = 원래 중간보스가 없는 구역 → 보스 앞 중간보스(pre),
//  SN-17 murder02 = 장민재(SN-05) 사념체가 쓰러진 뒤 두 번째 사념체(base = SN-05). 쓰러짐 기억은 구역 첫 사념체는 예전 키 그대로, 뒤 사념체는 제 키.
{const W12=world();
 if(W12){const A=W12.__STORYWORLD_THOUGHTFORM_R1462__,tb=A.table();
  for(const [sn,z,name,skill] of [['SN-15','ep1b05','서윤 악성 사념체','등 뒤의 실'],['SN-16','kair02','아르벨리아 악성 사념체','삭제 모래시계'],['SN-17','murder02','이우솔 악성 사념체','기록 없는 7층']]){const row=tb.find(t=>t.sn===sn);
   ok(row&&row.zone===z&&row.name===name&&row.skill===skill&&!row.samong,'⑫ 표 '+sn+' '+JSON.stringify(row));const d='sn'+sn.slice(3);
   for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body'])ok(fs.existsSync(path.join(R,'runtime-text/assets/r1462/'+d+'/'+f+'.webp')),'⑫ 자산 없음 '+d+'/'+f);
   const k=A.skill(sn)||{};ok(k.name===skill&&k.anchor>0&&k.anchor<=512&&k.n===8&&k.radius>0&&k.cd>=6,'⑫ '+sn+' 스킬 값 '+JSON.stringify(k));}
  // SN-16: makeRoom 그대로, 들어선 뒤 tick 에서 보스 앞 숨은 중간보스 1명(체력 = 보스), 보스는 숨은 채
  const m0=vm.runInContext('makeRoom("kair02")',W12);ok(!m0.enemies.some(e=>/악성 사념체/.test(e.name||'')),'⑫ makeRoom(kair02) 이 적 목록을 바꿈');
  const r16=vm.runInContext(`(()=>{room=makeRoom('kair02');layer='DREAM';for(let i=0;i<3;i++)tick(.05);const s=room.enemies.filter(e=>/악성 사념체/.test(e.name||''));const B=room.enemies.find(e=>e.boss);return {n:s.length,e:s[0],B:{st:B.spawnState,hp:B.hp}};})()`,W12);
  const e16=r16.e||{};ok(r16.n===1&&e16.name==='아르벨리아 악성 사념체'&&e16.midboss===true&&!e16.boss&&e16.spawnState==='hidden'&&e16.maxHp===77847&&e16.nativeId==='r1462-sn16'&&e16.path==='assets/r1462/sn16/body.webp','⑫ SN-16 보스 앞 중간보스 '+JSON.stringify({n:r16.n,name:e16.name,mid:e16.midboss,st:e16.spawnState,hp:e16.maxHp,id:e16.nativeId}));
  ok(r16.B.st==='hidden'&&r16.B.hp===77847,'⑫ SN-16 보스는 그대로 숨김 '+JSON.stringify(r16.B));
  const E16=W12.__STORYWORLD_MOB_DIR_ART_R1377__.entryOf(e16)||{};const sh=E16.sheets||{};
  for(const k of ['idle_side','walk_side','walk_up','walk_down','atk_side','atk_up','atk_down','hit_side','death_side','skill_cast_side'])ok(sh[k]&&sh[k].path.startsWith('assets/r1462/sn16/')&&sh[k].feet.length===sh[k].n,'⑫ SN-16 시트 '+k);
  const again=vm.runInContext(`(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn16');if(!e)return -1;e.hp=0;for(let i=0;i<3;i++)tick(.05);room.enemies=room.enemies.filter(o=>o!==e);for(let i=0;i<5;i++)tick(.05);return room.enemies.filter(e=>/악성 사념체/.test(e.name||'')).length;})()`,W12);
  ok(again===0&&r16.n===1,'⑫ SN-16 쓰러진 뒤(목록에서 빠져도) 다시 안 나옴 '+again);
  const eng=vm.runInContext(`(()=>{room=makeRoom('kair02');room.engaged=true;for(const e of room.enemies)if(e.boss)e.spawnState='active';for(let i=0;i<3;i++)tick(.05);return room.enemies.filter(e=>/악성 사념체/.test(e.name||'')).length;})()`,W12);
  ok(eng===0,'⑫ SN-16 보스전이 이미 시작된 방엔 안 붙음 '+eng);
  {const W=world();const n=vm.runInContext(`function completed(){return true;}room=makeRoom('kair02');for(let i=0;i<3;i++)tick(.05);room.enemies.filter(e=>/악성 사념체/.test(e.name||'')).length`,W);ok(n===0,'⑫ SN-16 끝난 지역에 나옴');}
  {const W=world();const n=vm.runInContext(`room=makeRoom('kair02');room.samongR103={zone:'x'};for(let i=0;i<3;i++)tick(.05);room.enemies.filter(e=>/악성 사념체/.test(e.name||'')).length`,W);ok(n===0,'⑫ SN-16 사몽 방(host kair02)에 샘');}
  // SN-17: murder02 원래 중간보스 → SN-05 → SN-17 차례
  const r17=vm.runInContext(`(()=>{room=makeRoom('murder02');layer='DREAM';const sns=()=>room.enemies.filter(e=>/악성 사념체/.test(e.name||'')&&e.hp>0).map(e=>e.nativeId);for(let i=0;i<3;i++)tick(.05);const a=sns();
    room.enemies.find(e=>e.nativeId==='mb-murder02').hp=0;for(let i=0;i<3;i++)tick(.05);const b=sns();const s5=room.enemies.find(e=>e.nativeId==='r1462-sn05');if(s5)s5.hp=0;for(let i=0;i<3;i++)tick(.05);const c=sns();
    const s17=room.enemies.find(e=>e.nativeId==='r1462-sn17')||{};s17.hp=0;for(let i=0;i<3;i++)tick(.05);room.enemies=room.enemies.filter(e=>!/악성 사념체/.test(e.name||''));for(let i=0;i<5;i++)tick(.05);
    return {a,b,c,d:sns(),s17:{name:s17.name,st:s17.spawnState,mid:s17.midboss,hp:s17.maxHp,p:s17.path,id:s17.id}};})()`,W12);
  ok(r17.a.length===0&&r17.b.join()==='r1462-sn05'&&r17.c.join()==='r1462-sn17','⑫ SN-17 차례(원래 중보 → SN-05 → SN-17) '+JSON.stringify(r17));
  ok(r17.s17.name==='이우솔 악성 사념체'&&r17.s17.st==='hidden'&&r17.s17.mid&&r17.s17.hp===50000&&r17.s17.p==='assets/r1462/sn17/body.webp'&&r17.s17.id==='murder02:r1462-sn17','⑫ SN-17 필드 '+JSON.stringify(r17.s17));
  ok(r17.d.length===0,'⑫ 둘 다 쓰러진 뒤 다시 안 나옴 '+JSON.stringify(r17.d));
  // 쓰러짐 기억 키: SN-05 는 예전 키(DREAM:murder02), SN-17 은 제 키 — SN-17 기억이 SN-05 를 막지 않음
  {const W=world({ls:{'storyworld.r1462.defeated':'{"DREAM:murder02:SN-17":1}'}});const q=vm.runInContext(`room=makeRoom('murder02');layer='DREAM';room.enemies.find(e=>e.nativeId==='mb-murder02').hp=0;for(let i=0;i<3;i++)tick(.05);room.enemies.filter(e=>/악성 사념체/.test(e.name||'')).map(e=>e.nativeId).join()`,W);ok(q==='r1462-sn05','⑫ SN-17 기억이 SN-05 를 막음 '+q);}
  {const W=world({ls:{'storyworld.r1462.defeated':'{"DREAM:murder02":1}'}});const q=vm.runInContext(`room=makeRoom('murder02');layer='DREAM';room.enemies.find(e=>e.nativeId==='mb-murder02').hp=0;for(let i=0;i<3;i++)tick(.05);room.enemies.filter(e=>/악성 사념체/.test(e.name||'')).map(e=>e.nativeId).join()`,W);ok(q==='','⑫ 예전 SN-05 기억 키가 안 먹음 '+q);}
  // 시전 → 자리에 서 있으면 한 번 맞음(SN-16·17)
  for(const nid of ['r1462-sn16','r1462-sn17']){const zz=nid==='r1462-sn16'?'kair02':'murder02';
   const e=vm.runInContext(`(()=>{room=makeRoom('${zz}');layer='STORY';for(let i=0;i<3;i++)tick(.05);if('${zz}'==='murder02'){room.enemies.find(e=>e.nativeId==='mb-murder02').hp=0;for(let i=0;i<3;i++)tick(.05);{const q=room.enemies.find(e=>e.nativeId==='r1462-sn05');if(q)q.hp=0;}for(let i=0;i<3;i++)tick(.05);}for(let i=0;i<80;i++)tick(.05);return room.enemies.find(e=>e.nativeId==='${nid}');})()`,W12);
   if(!e){ok(false,'⑫ 시전 대상 없음 '+nid);continue;}e.spawnState='active';W12.hurts.length=0;W12.player.x=e.x+2.5;W12.player.y=e.y;A.cast(e);
   for(let i=0;i<60;i++){const c=A.inspect().spots||[];if(c.length){W12.player.x=c[0][0];W12.player.y=c[0][1];}vm.runInContext('tick(.05)',W12);}
   ok(W12.hurts.filter(h=>h[1]==='r1462-thoughtform').length===1,'⑫ '+nid+' 한 시전 한 번 맞음 '+JSON.stringify(W12.hurts));
   const sl=vm.runInContext('({u:player.heroSlowUntil150,t:time,st:player.storyStatus150})',W12);ok(sl.u>0&&sl.st&&sl.st.key==='slow'&&Math.abs(sl.st.until-sl.u)<1e-9&&sl.u<=sl.t+2,'⑫ '+nid+' 맞으면 잠깐 느려짐(엔진 heroSlowUntil150) '+JSON.stringify(sl));
   vm.runInContext('player.heroSlowUntil150=0;player.storyStatus150=null;',W12);}}}
// ⑬ SN-18~22(Dots 12-11 02:1xZ, 2순위 사몽 5종): 모두 R162 처치 66 전투 구역 → 처치 목표 절반(33)에 깨어 있는 중간보스로 등장(SN-08·10 과 같은 kills 길).
//  SN-18 얼굴 없는 정원사(S01-2 봉합 정원)·SN-19 백재인(S03-3 대련)·SN-20 서문철(S03-5 빗속)·SN-21 서연화(S03-4 죽음의 시간)·SN-22 나루(S06-16 되풀이되는 사흘, 맞으면 느려짐).
{const W13=world();
 if(W13){const ZS=['sz115-S01-2','sz115-S03-3','sz115-S03-5','sz115-S03-4','sz115-S06-16'];
  vm.runInContext(`var SMS={kills:0,zoneDone:[],serial:0},ZONES={};for(const z of ${JSON.stringify(ZS)})ZONES[z]={id:z,kind:'combat',goal:{kills:66,clues:true}};
  function attackPower(){return 70;}
  window.__STORYWORLD_SAMONG_R103__={episodes:{'S-03':{mobs:[['cult02','m1']]}},state:()=>SMS,spawnMob:(row,at,o)=>{const e={id:'sm103:'+room.samongR103.key+':'+(o&&o.tag||'m')+':'+(++SMS.serial),nativeId:row[1],name:o&&o.name||row[1],x:at.x,y:at.y,hp:100,maxHp:100,damage:10,speed:1.6,cd:1,spawnState:'active',state:'idle',boss:!!(o&&o.boss),midboss:false,path:'assets/x/'+row[1]+'.webp',tags:['a']};room.enemies.push(e);return e;}};
  window.__STORYWORLD_SAMONG_ZONES_R115__={zone:id=>ZONES[id]||null};
  function sroom(zone,kind){return {id:'ep1b08',enemies:[],props:[],exploration:{samongR103:{exit:{x:30,y:8},entry:{x:2,y:8},dais:{x:40,y:8}}},samongR103:{ep:'S-03',stage:kind,zone,key:zone}};}
  var blocked=()=>false;`,W13);
  const T=(n)=>vm.runInContext(`for(let i=0;i<${n};i++)tick(.05)`,W13);const SNS=()=>vm.runInContext(`room.enemies.filter(e=>/악성 사념체/.test(e.name||''))`,W13);
  const A=W13.__STORYWORLD_THOUGHTFORM_R1462__,tb=A.table();
  const ROWS=[['SN-18','sz115-S01-2','얼굴 없는 정원사 악성 사념체','꿰맨 장미 넝쿨','one',0],['SN-19','sz115-S03-3','백재인 악성 사념체','찢긴 도복 띠','one',0],
   ['SN-20','sz115-S03-5','서문철 악성 사념체','빗속 특임대 신호탄','one',0],['SN-21','sz115-S03-4','서연화 악성 사념체','칠흑의 눈물','stamp3',0],['SN-22','sz115-S06-16','나루 악성 사념체','시간 유예 장막','one',1]];
  for(const [sn,z,name,skill,lay,slow] of ROWS){const row=tb.find(t=>t.sn===sn);ok(row&&row.zone===z&&row.samong==='kills'&&row.name===name&&row.skill===skill,'⑬ 표 '+sn+' '+JSON.stringify(row));
   const k=A.skill(sn)||{};ok(k.name===skill&&k.layout===lay&&k.n===8&&k.anchor>300&&k.anchor<=512&&k.radius>=1&&k.size>=5&&k.cd>=6&&k.impact>=2&&k.impact<=6&&(!!k.slow)===!!slow,'⑬ '+sn+' 스킬 값 '+JSON.stringify(k));
   const d='sn'+sn.slice(3),D=(W13.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies[row?row.nid:'?'])||{sheets:{}};
   for(const s of ['idle_side','walk_side','walk_up','walk_down','atk_side','atk_up','atk_down','hit_side','death_side','skill_cast_side'])ok(D.sheets[s]&&D.sheets[s].path.startsWith('assets/r1462/'+d+'/')&&D.sheets[s].feet.length===D.sheets[s].n&&D.sheets[s].feet.every(v=>v>300&&v<512),'⑬ '+sn+' 시트 '+s);
   for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body'])ok(fs.existsSync(path.join(R,'runtime-text/assets/r1462/'+d+'/'+f+'.webp')),'⑬ 자산 없음 '+d+'/'+f);}
  for(const [sn,z,name,,,slow] of ROWS){
   vm.runInContext(`SMS.kills=32;room=sroom(${JSON.stringify(z)},'survival');player.x=10;player.y=10;`,W13);T(4);ok(SNS().length===0,'⑬ '+sn+' 처치 절반 전에 나옴');
   vm.runInContext(`SMS.kills=33;`,W13);T(4);const a=SNS();ok(a.length===1,'⑬ '+sn+' 처치 절반에 1명 아님: '+a.length);const e=a[0]||{};
   ok(e.name===name&&e.nativeId==='r1462-sn'+sn.slice(3)&&e.midboss===true&&!e.boss&&e.samongBossR170===true&&e.spawnState==='active','⑬ '+sn+' 필드 '+JSON.stringify({n:e.name,id:e.nativeId,g:e.samongBossR170,s:e.spawnState}));
   ok(e.path==='assets/r1462/sn'+sn.slice(3)+'/body.webp'&&e.maxHp===70*60,'⑬ '+sn+' 그림·체력 '+e.path+' '+e.maxHp);
   const dd=Math.hypot(e.x-10,e.y-10);ok(dd>=4&&dd<=9,'⑬ '+sn+' 영웅에서 4~9칸 '+dd.toFixed(2));
   T(10);ok(SNS().length===1,'⑬ '+sn+' 여러 tick 에도 1명');
   // 보스바: 이름(R62)은 사념체인데 숫자·막대(R66·엔진)가 앞 싸움 보스 값으로 남던 것(QA 12-11, 전투 시작 전 사몽 방) → 이름과 같은 사념체 값으로
   {const r66=[];W13.__STORYWORLD_R66__={updateBossHP:b=>{r66.push(b);return true;}};const els=vm.runInContext('window.__els||(window.__els={})',W13);
    els.bossTitle={textContent:'Lv.79 · '+name};els.bossHP={textContent:'',style:{width:'100%'}};els.bossbar={textContent:'',classList:{contains:()=>false}};
    vm.runInContext(`{const t=room.enemies.find(e=>e.nativeId==='r1462-sn${sn.slice(3)}');t.hp=t.maxHp/4;}updateHUD();`,W13);
    ok(r66.length>0&&r66[r66.length-1]&&r66[r66.length-1].nativeId==='r1462-sn'+sn.slice(3)&&els.bossHP.style.width==='25%','⑬ '+sn+' 보스바 숫자·막대가 이름과 같은 사념체 '+JSON.stringify({n:r66.length,w:els.bossHP.style.width}));
    els.bossTitle.textContent='Lv.79 · 다른 보스';r66.length=0;vm.runInContext('updateHUD();',W13);ok(r66.length===0,'⑬ '+sn+' 다른 보스 이름이면 손대지 않음');
    vm.runInContext(`{const t=room.enemies.find(e=>e.nativeId==='r1462-sn${sn.slice(3)}');t.hp=t.maxHp;}`,W13);delete els.bossTitle;delete els.bossHP;delete els.bossbar;delete W13.__STORYWORLD_R66__;}
   // 시전 → 이펙트 자리에 서 있으면 한 번만 맞음, SN-22 만 잠깐 느려짐
   if(e.id){vm.runInContext('player.heroSlowUntil150=0;player.storyStatus150=null;',W13);W13.hurts.length=0;W13.player.x=e.x+2.5;W13.player.y=e.y;A.cast(e);
    for(let i=0;i<60;i++){const c=A.inspect().spots||[];if(c.length){W13.player.x=c[0][0];W13.player.y=c[0][1];}vm.runInContext('tick(.05)',W13);}
    ok(W13.hurts.filter(h=>h[1]==='r1462-thoughtform').length===1,'⑬ '+sn+' 한 시전 한 번 맞음 '+JSON.stringify(W13.hurts));
    const sl=vm.runInContext('({u:player.heroSlowUntil150||0,t:time,st:player.storyStatus150})',W13);
    ok(slow?(sl.u>0&&sl.st&&Math.abs(sl.st.until-sl.u)<1e-9&&sl.st&&sl.st.key==='slow'&&sl.st.label==='시간 유예 장막'&&sl.u<=sl.t+2):!(sl.u>0),'⑬ '+sn+' 느려짐 '+(slow?'있어야':'없어야')+' '+JSON.stringify(sl));}
   vm.runInContext(`{const t=room.enemies.find(e=>e.nativeId==='r1462-sn${sn.slice(3)}');if(t)t.hp=0;}`,W13);T(3);vm.runInContext(`room=sroom(${JSON.stringify(z)},'survival');SMS.kills=50;`,W13);T(4);ok(SNS().length===0,'⑬ 쓰러뜨린 '+sn+' 다시 나옴');}
  // 구역마다 제 사념체만(다른 사몽 구역엔 안 섞임)
  vm.runInContext(`SMS.kills=40;room=sroom('sz115-S03-1','survival');`,W13);T(4);ok(SNS().length===0,'⑬ 사념체 없는 구역(S03-1)에 나옴');
 }}
// ⑭ SN-23·24(Dots 12-11 03:1xZ, 마지막 2종): SN-23 해온(S06-9 고가도로, 처치 66 전투 → 처치 33에 등장, 귀환로 신호 = 관제 화면 조각 세 자리 rain3),
//  SN-24 미카엘라 '남의 밤의 성녀'(M-2 남의 밤의 방들 = 미로 → 끝의 문 10칸 안에 등장·문 걷음, 끝나지 않는 돌봄 기록 = 기록철 종이가 감싸 묶음 → 맞으면 잠깐 느려짐).
{const W14=world();
 if(W14){vm.runInContext(`var SMS={kills:0,zoneDone:[],serial:0},ZONES={'sz115-S06-9':{id:'sz115-S06-9',kind:'combat',goal:{kills:66,clues:true}},'sz115-M-2':{id:'sz115-M-2',kind:'maze',goal:{reach:true}}};
  function attackPower(){return 70;}
  window.__STORYWORLD_SAMONG_R103__={episodes:{'S-06':{mobs:[['cult02','m1']]},'M':{mobs:[['cult02','m1']]}},state:()=>SMS,spawnMob:(row,at,o)=>{const e={id:'sm103:'+room.samongR103.key+':'+(o&&o.tag||'m')+':'+(++SMS.serial),nativeId:row[1],name:o&&o.name||row[1],x:at.x,y:at.y,hp:100,maxHp:100,damage:10,speed:1.6,cd:1,spawnState:'active',state:'idle',boss:!!(o&&o.boss),midboss:false,path:'assets/x/'+row[1]+'.webp',tags:['a']};room.enemies.push(e);return e;}};
  window.__STORYWORLD_SAMONG_ZONES_R115__={zone:id=>ZONES[id]||null};
  function sroom(zone,kind,ep){return {id:'ep1b08',enemies:[],props:[{samongR103:'save',x:1,y:1}],exploration:{samongR103:{exit:{x:30,y:8},entry:{x:2,y:8}}},samongR103:{ep,stage:kind,zone,key:zone}};}
  var blocked=()=>false;`,W14);
  const T=(n)=>vm.runInContext(`for(let i=0;i<${n};i++)tick(.05)`,W14);const SNS=()=>vm.runInContext(`room.enemies.filter(e=>/악성 사념체/.test(e.name||''))`,W14);
  const A=W14.__STORYWORLD_THOUGHTFORM_R1462__,tb=A.table();
  const ROWS=[['SN-23','sz115-S06-9','kills','해온 악성 사념체','귀환로 신호','rain3',0],['SN-24','sz115-M-2','exit','미카엘라 악성 사념체','끝나지 않는 돌봄 기록','one',1]];
  for(const [sn,z,kind,name,skill,lay,slow] of ROWS){const row=tb.find(t=>t.sn===sn);ok(row&&row.zone===z&&row.samong===kind&&row.name===name&&row.skill===skill,'⑭ 표 '+sn+' '+JSON.stringify(row));
   const k=A.skill(sn)||{};ok(k.name===skill&&k.layout===lay&&k.n===8&&k.anchor>300&&k.anchor<=512&&k.radius>=1&&k.size>=5&&k.cd>=6&&k.impact>=2&&k.impact<=6&&(!!k.slow)===!!slow,'⑭ '+sn+' 스킬 값 '+JSON.stringify(k));
   const d='sn'+sn.slice(3),D=(W14.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies[row?row.nid:'?'])||{sheets:{}};
   for(const s of ['idle_side','walk_side','walk_up','walk_down','atk_side','atk_up','atk_down','hit_side','death_side','skill_cast_side'])ok(D.sheets[s]&&D.sheets[s].path.startsWith('assets/r1462/'+d+'/')&&D.sheets[s].feet.length===D.sheets[s].n&&D.sheets[s].feet.every(v=>v>300&&v<512),'⑭ '+sn+' 시트 '+s);
   for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body'])ok(fs.existsSync(path.join(R,'runtime-text/assets/r1462/'+d+'/'+f+'.webp')),'⑭ 자산 없음 '+d+'/'+f);}
  const castOnce=(e,sn,slow)=>{vm.runInContext('player.heroSlowUntil150=0;player.storyStatus150=null;',W14);W14.hurts.length=0;W14.player.x=e.x+2.5;W14.player.y=e.y;A.cast(e);
   for(let i=0;i<60;i++){const c=A.inspect().spots||[];if(c.length){W14.player.x=c[0][0];W14.player.y=c[0][1];}vm.runInContext('tick(.05)',W14);}
   ok(W14.hurts.filter(h=>h[1]==='r1462-thoughtform').length===1,'⑭ '+sn+' 한 시전 한 번 맞음 '+JSON.stringify(W14.hurts));
   const sl=vm.runInContext('({u:player.heroSlowUntil150||0,st:player.storyStatus150})',W14);ok(slow?(sl.u>0&&sl.st&&sl.st.key==='slow'&&sl.st.label==='끝나지 않는 돌봄 기록'):!(sl.u>0),'⑭ '+sn+' 느려짐 '+(slow?'있어야':'없어야')+' '+JSON.stringify(sl));};
  // SN-23: 처치 절반
  vm.runInContext(`SMS.kills=32;room=sroom('sz115-S06-9','survival','S-06');player.x=10;player.y=10;`,W14);T(4);ok(SNS().length===0,'⑭ SN-23 처치 절반 전에 나옴');
  vm.runInContext(`SMS.kills=33;`,W14);T(4);{const a=SNS();ok(a.length===1,'⑭ SN-23 처치 절반에 1명 아님: '+a.length);const e=a[0]||{};
   ok(e.name==='해온 악성 사념체'&&e.nativeId==='r1462-sn23'&&e.midboss===true&&!e.boss&&e.samongBossR170===true&&e.spawnState==='active'&&e.maxHp===70*60&&e.path==='assets/r1462/sn23/body.webp','⑭ SN-23 필드 '+JSON.stringify({n:e.name,id:e.nativeId,g:e.samongBossR170,hp:e.maxHp,p:e.path}));
   if(e.id)castOnce(e,'SN-23',0);vm.runInContext(`{const t=room.enemies.find(e=>e.nativeId==='r1462-sn23');if(t)t.hp=0;}`,W14);T(3);}
  vm.runInContext(`room=sroom('sz115-S06-9','survival','S-06');SMS.kills=50;`,W14);T(4);ok(SNS().length===0,'⑭ 쓰러뜨린 SN-23 다시 나옴');
  // SN-24: 미로 끝의 문
  vm.runInContext(`room=sroom('sz115-M-2','maze','M');player.x=5;player.y=8;`,W14);T(4);ok(SNS().length===0,'⑭ SN-24 문에서 먼데 나옴');
  vm.runInContext(`room.props.push({samongR103:'portal',x:30,y:8});player.x=22;`,W14);T(4);{const b=SNS();ok(b.length===1,'⑭ SN-24 문 10칸 안에서 1명 아님: '+b.length);const e=b[0]||{};
   ok(e.name==='미카엘라 악성 사념체'&&e.x>22&&e.x<30&&e.samongBossR170===true&&e.spawnState==='active','⑭ SN-24 이름·자리 '+JSON.stringify({n:e.name,x:e.x}));
   ok(!vm.runInContext(`room.props.some(p=>p.samongR103==='portal')`,W14),'⑭ SN-24 살아 있는데 문이 열려 있음');
   if(e.id)castOnce(e,'SN-24',1);vm.runInContext(`{const t=room.enemies.find(e=>e.nativeId==='r1462-sn24');if(t)t.hp=0;}`,W14);T(3);
   ok(vm.runInContext(`room.props.filter(p=>p.samongR103==='portal').length`,W14)===1,'⑭ SN-24 쓰러뜨린 뒤 문 돌려놓음');}
  ok(A.table().length===24,'⑭ 사념체 표 24명 '+A.table().length);
 }}
// ④ 연결
for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body'])
 ok(fs.existsSync(path.join(R,'runtime-text/assets/r1462/sn01/'+f+'.webp')),'④ 자산 없음 sn01/'+f);
ok(/<script src="(\.\/)?thoughtform-r1462\.js"><\/script>/.test(rd('runtime-text/index.html')),'④ runtime-text/index.html 스크립트 태그 없음');
ok(/r1462-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'④ pages.yml 검사 줄 없음');
console.log(`R1462 cpu check: ${fail?'FAIL':'PASS'} ${fail?fail+' (통과 '+n+')':n}`);process.exit(fail?1:0);
