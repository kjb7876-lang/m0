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
 if(z==='u202')E.push(mk('u202-mid',{name:'제8단계 자비 교정관',midboss:true}));if(z==='murder03')E.push(mk('mb-murder03',{name:'옥상 인과보관인',midboss:true}),mk('blue-executor',{name:'파란불',boss:true}));
 return {id:z,enemies:E,engaged:false,encounterStage:'ready'};}
function world(opt={}){const hurts=[];const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,structuredClone,console,performance:{now:()=>0},setTimeout:f=>{f();return 1;},
 localStorage:{getItem:k=>opt.ls&&k in opt.ls?opt.ls[k]:null,setItem:()=>{}},hurts};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(`var time=0,modal=false,loading=false,layer='STORY',projectiles=[],effects=[],room={id:'ep1a10',enemies:[]},player={x:3,y:3,hp:100,maxHp:100},ctx={commands:[]};
  function makeRoom(id){return (${base.toString()})(id);}function drawEnemy(e){}function project(x,y){return {x:x*32,y:y*16};}function readyImage(){return null;}function addImage(){}
  function hurt(d,s){hurts.push([d,s&&s.kind]);return 'hit';}function drawEffect(fx){}function tick(dt){time+=dt;}`,ctx);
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
 for(const z of ['u202x','murder03','cult04','sz115-S04-11']){const r=vm.runInContext(`(()=>{const r=makeRoom(${JSON.stringify(z)});for(const e of r.enemies)if(e.midboss)e.hp=0;const keep=room;room=r;for(let i=0;i<3;i++)tick(.05);room=keep;return r;})()`,W);ok(!r.enemies.some(e=>/악성 사념체/.test(e.name||'')),'① 그림 없는/대상 아닌 구역에 사념체: '+z);}
 {const W2=world({ls:{'storyworld.r1462.thoughtform':'{"on":false}'}});const r=vm.runInContext('room=makeRoom("ep1a10");for(const e of room.enemies)if(e.midboss)e.hp=0;for(let i=0;i<3;i++)tick(.05);room',W2);ok(!r.enemies.some(e=>/악성 사념체/.test(e.name||'')),'① 끈 설정에서 사념체가 나옴');}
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
// ④ 연결
for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body'])
 ok(fs.existsSync(path.join(R,'runtime-text/assets/r1462/sn01/'+f+'.webp')),'④ 자산 없음 sn01/'+f);
ok(/<script src="(\.\/)?thoughtform-r1462\.js"><\/script>/.test(rd('runtime-text/index.html')),'④ runtime-text/index.html 스크립트 태그 없음');
ok(/r1462-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'④ pages.yml 검사 줄 없음');
console.log(`R1462 cpu check: ${fail?'FAIL':'PASS'} ${fail?fail+' (통과 '+n+')':n}`);process.exit(fail?1:0);
