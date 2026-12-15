// R1463 감정의 탑 악성 사념체 CPU 검사(사용자 2026-12-10 "모든 서사 등장인물마다 '이름' 악성 사념체 … 스토리에 맞게",
//  "다리없고 유령망령느낌", "서사에맞는 프레임애니메이션 고유스킬공격1개씩"). Gemini 그림 TS-01 류찬(S04-2 로비)·TS-02 지연(S04-3 4층 식당).
//  ① thoughtform-tower-r1463.js 가 R1462 add() 로 두 사념체를 사몽 경로(samong:'kills')에 넣음 — 표·이름·구역·고유 스킬.
//  ② 그림 표: R1377 이 assets/r1463/tsNN/ 시트 10종을 줌(발 줄 배열 길이 = 칸 수).
//  ③ 등장: 그 구역 처치 33(=66 절반)에 나오고 32 에는 안 나옴, 다른 탑 구역(S04-4)·이야기 방에는 안 나옴. 고유 스킬로 때림.
//  ④ 서사: 강재헌 사념체 없음(13층·16층 구역에 안 붙음). R1462 가 없을 때 오류 없이 넘어감.
//  ⑤ 연결: 자산(512칸 배수)·스크립트 태그 순서(R1462 뒤)·pages.yml·verify 목록·매니페스트.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else{n++;}};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const SRC='client-source/thoughtform-tower-r1463.js';
const DATA=['client-source/mob-dir-art-r1377-data.js','client-source/mob-dir-art-r1377.js','client-source/samong-art-r1394-data.js','client-source/mob-2d-r1395-data.js','client-source/mob-2d-r1392-data.js','client-source/mob-2d-r1452-data.js','client-source/thoughtform-r1462.js',SRC];
const SHEETS={idle_side:4,walk_side:6,walk_up:4,walk_down:4,atk_side:6,atk_up:6,atk_down:6,hit_side:3,death_side:6,skill_cast_side:8};
const TS=[{sn:'TS-01',nid:'r1463-ts01',name:'류찬 악성 사념체',zone:'sz115-S04-2',dir:'assets/r1463/ts01/'},{sn:'TS-02',nid:'r1463-ts02',name:'지연 악성 사념체',zone:'sz115-S04-3',dir:'assets/r1463/ts02/'},{sn:'TS-03',nid:'r1463-ts03',name:'경비원 악성 사념체',zone:'sz115-S04-4',dir:'assets/r1463/ts03/'},{sn:'TS-04',nid:'r1463-ts04',name:'수아 악성 사념체',zone:'sz115-S04-5',dir:'assets/r1463/ts04/',sm:'exit'},{sn:'TS-05',nid:'r1463-ts05',name:'아린 악성 사념체',zone:'sz115-S04-6',dir:'assets/r1463/ts05/'},{sn:'TS-06',nid:'r1463-ts06',name:'성호 악성 사념체',zone:'sz115-S04-7',dir:'assets/r1463/ts06/'},{sn:'TS-07',nid:'r1463-ts07',name:'지수 악성 사념체',zone:'sz115-S04-8',dir:'assets/r1463/ts07/',sm:'exit'},
 {sn:'TS-08',nid:'r1463-ts08',name:'지수의 어머니 악성 사념체',zone:'sz115-S04-8',dir:'assets/r1463/ts08/',sm:'exit',after:'TS-07'},{sn:'TS-09',nid:'r1463-ts09',name:'태경 악성 사념체',zone:'sz115-S04-9',dir:'assets/r1463/ts09/'},{sn:'TS-10',nid:'r1463-ts10',name:'민재 악성 사념체',zone:'sz115-S04-9',dir:'assets/r1463/ts10/',after:'TS-09'},
 {sn:'TS-11',nid:'r1463-ts11',name:'세라 악성 사념체',zone:'sz115-S04-10',dir:'assets/r1463/ts11/'},{sn:'TS-12',nid:'r1463-ts12',name:'은서 악성 사념체',zone:'sz115-S04-10',dir:'assets/r1463/ts12/',after:'TS-11'},{sn:'TS-13',nid:'r1463-ts13',name:'도윤 악성 사념체',zone:'sz115-S04-10',dir:'assets/r1463/ts13/',after:'TS-12'},
 {sn:'TS-14',nid:'r1463-ts14',name:'하늘 악성 사념체',zone:'sz115-S04-13',dir:'assets/r1463/ts14/'}];
function world(files){const hurts=[];const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,structuredClone,console,performance:{now:()=>0},setTimeout:f=>{f();return 1;},
 localStorage:{getItem:()=>null,setItem:()=>{}},hurts};ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(`var time=0,modal=false,loading=false,layer='STORY',projectiles=[],effects=[],room={id:'ep1a10',enemies:[]},player={x:3,y:3,hp:100,maxHp:100},ctx={commands:[]};
  function makeRoom(id){return {id,enemies:[],engaged:false,encounterStage:'ready'};}function drawEnemy(e){}function project(x,y){return {x:x*32,y:y*16};}function readyImage(){return null;}function addImage(){}
  function hurt(d,s){hurts.push([d,s&&s.kind]);return 'hit';}function updateHUD(){}var document={getElementById:id=>{const E=window.__els||(window.__els={});return E[id]||(E[id]={textContent:''});}};function drawEffect(fx){}function tick(dt){time+=dt;}
  var SMS={kills:0,zoneDone:[],serial:0};window.__STORYWORLD_SAMONG_R103__={episodes:{'S-04':{mobs:[['ep1b08','m1']]}},state:()=>SMS,spawnMob:(row,at,o)=>{const e={id:'sm103:k:'+(++SMS.serial),nativeId:row[1],name:o.name,x:at.x,y:at.y,hp:100,maxHp:100,damage:10,speed:1.6,cd:1,spawnState:'active',state:'idle'};room.enemies.push(e);return e;}};
  window.__STORYWORLD_SAMONG_ZONES_R115__={zone:id=>({id,kind:'combat',goal:{kills:66}})};`,ctx);
 for(const f of files){if(!fs.existsSync(path.join(R,f))){ok(false,'파일 없음 '+f);return null;}vm.runInContext(rd(f),ctx);}return ctx;}
const zoneRun=(W,zone,kills)=>vm.runInContext(`(()=>{SMS.kills=${kills};const r={id:'ep1b08',enemies:[],props:[],exploration:{samongR103:{exit:{x:30,y:8}}},samongR103:{ep:'S-04',stage:'survival',zone:'${zone}',key:'k'}};room=r;layer='DREAM';player.x=10;player.y=10;for(let i=0;i<5;i++)tick(.05);return r;})()`,W);
ok(fs.existsSync(path.join(R,SRC))&&fs.existsSync(path.join(R,'runtime-text/thoughtform-tower-r1463.js'))&&rd(SRC)===rd('runtime-text/thoughtform-tower-r1463.js'),'① 오버레이 client-source·runtime-text 같은 파일');
const W=world(DATA);
if(W){const A=W.__STORYWORLD_THOUGHTFORM_R1462__,T=W.__STORYWORLD_THOUGHTFORM_TOWER_R1463__;
 ok(!!T&&T.ready===true&&T.added.length===TS.length,'① 전역 __STORYWORLD_THOUGHTFORM_TOWER_R1463__.ready·'+TS.length+'명 '+JSON.stringify(T&&T.added));
 const tb=A?A.table():[];
 for(const t of TS){const row=tb.find(r=>r.sn===t.sn);ok(!!row&&row.zone===t.zone&&row.name===t.name,'① R1462 표에 '+t.sn+' '+JSON.stringify(row));
  const k=A.skill(t.sn);ok(!!k&&k.fx==='skill_fx8'&&k.n===8&&typeof k.name==='string'&&k.name.length>1&&k.impact>=1&&k.impact<8&&k.dmgK>0&&k.radius>0,'① '+t.sn+' 고유 스킬 '+JSON.stringify(k));
  const D=W.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies[t.nid];
  ok(!!D&&Object.keys(SHEETS).every(s=>D.sheets[s]&&D.sheets[s].path===t.dir+s+SHEETS[s]+'.webp'),'② '+t.sn+' R1377 시트 10종 경로');}
 ok(A.skill('TS-01')&&A.skill('TS-01').name==='목숨 값 판돈'&&A.skill('TS-02')&&A.skill('TS-02').name==='식사 규칙'&&A.skill('TS-03')&&A.skill('TS-03').name==='부서지는 구조',[['TS-04','기억을 병에 담다'],['TS-05','박제된 자화상'],['TS-06','멈추지 못하는 복도'],['TS-07','허물고 또 짓는 집'],['TS-08','완벽한 환상의 방'],['TS-09','심판의 문서'],['TS-10','오차 없는 연산'],['TS-11','면도날 반론'],['TS-12','오지 않은 장송곡'],['TS-13','강제 동기화'],['TS-14','처음으로 되돌리기']].every(([q,nm])=>A.skill(q)&&A.skill(q).name===nm)&&true,'① 고유 스킬 이름(서사: 류찬 판돈·지연 식사 규칙·경비원 부서지는 구조)');
 // ③ 등장 — 처치 절반 경계
 for(const t of TS.filter(t=>t.sm!=='exit'&&!t.after)){const r32=zoneRun(W,t.zone,32);ok(!r32.enemies.some(e=>e.nativeId===t.nid),'③ '+t.sn+' 처치 32 에 나옴');
  const r33=zoneRun(W,t.zone,33),e=r33.enemies.find(e=>e.nativeId===t.nid);
  ok(!!e&&e.name===t.name&&e.samongBossR170===true&&e.midboss===true&&e.path===t.dir+'body.webp','③ '+t.sn+' 처치 33 에 등장 '+JSON.stringify(e&&{n:e.name,p:e.path}));
  ok(!!e&&Number.isFinite(e.maxHp)&&e.maxHp>0&&e.maxHp<1e8&&e.hp===e.maxHp,'③ '+t.sn+' 등장 체력은 사념체 자체 maxHp(유한·가득): '+(e&&e.hp+'/'+e.maxHp));
  ok(r33.enemies.filter(e=>e.nativeId===t.nid).length===1,'③ '+t.sn+' 하나만');}
 for(const t of TS.filter(t=>t.sm==='exit'&&!t.after)){const far=vm.runInContext(`(()=>{SMS.kills=60;const r={id:'ep1b08',enemies:[],props:[],exploration:{samongR103:{exit:{x:30,y:8}}},samongR103:{ep:'S-04',stage:'survival',zone:'${t.zone}',key:'k'}};room=r;layer='DREAM';player.x=10;player.y=10;for(let i=0;i<5;i++)tick(.05);return r;})()`,W);
  ok(!far.enemies.some(e=>e.nativeId===t.nid),'③ '+t.sn+' 끝의 문에서 멀면 안 나옴(처치 60이어도)');
  const near=vm.runInContext(`(()=>{player.x=24;player.y=8;for(let i=0;i<5;i++)tick(.05);return room;})()`,W),e=near.enemies.find(e=>e.nativeId===t.nid);
  ok(!!e&&e.name===t.name&&e.samongBossR170===true&&e.path===t.dir+'body.webp','③ '+t.sn+' 끝의 문 10칸 안에서 등장 '+JSON.stringify(e&&{n:e.name,p:e.path}));ok(!!e&&Number.isFinite(e.maxHp)&&e.maxHp>0&&e.maxHp<1e8&&e.hp===e.maxHp,'③ '+t.sn+' 등장 체력은 사념체 자체 maxHp(유한·가득): '+(e&&e.hp+'/'+e.maxHp));}

 // ③ 한 구역 여러 사념체(R1463f, 서사 차례): 앞 사념체를 쓰러뜨려야 다음이 나옴, 한 번에 하나, 쓰러짐 기억은 각자(첫째는 예전 키 'SAMONG:구역' 그대로)
 const CH=[['sz115-S04-8',['TS-07','TS-08'],1],['sz115-S04-9',['TS-09','TS-10'],0],['sz115-S04-10',['TS-11','TS-12','TS-13'],0]];
 const nidOf=sn=>TS.find(t=>t.sn===sn).nid;
 for(const [z,L,ex] of CH){const Wc=world(DATA);if(!Wc)break;
  const run=vm.runInContext(`(()=>{SMS.kills=${ex?60:33};const r={id:'ep1b08',enemies:[],props:[{samongR103:'portal',x:30,y:8}],exploration:{samongR103:{exit:{x:30,y:8}}},samongR103:{ep:'S-04',stage:'survival',zone:'${z}',key:'k'}};room=r;layer='DREAM';player.x=${ex?24:10};player.y=${ex?8:10};
   const alive=()=>r.enemies.filter(e=>/^r1463-/.test(e.nativeId||'')&&e.hp>0).map(e=>e.nativeId),out=[];for(let i=0;i<5;i++)tick(.05);
   for(let k=0;k<${L.length};k++){const a=alive();out.push({a,portal:r.props.filter(p=>p.samongR103==='portal').length});for(const e of r.enemies)if(e.nativeId===a[0])e.hp=0;for(let i=0;i<5;i++)tick(.05);}
   out.push({a:alive(),portal:r.props.filter(p=>p.samongR103==='portal').length});return out;})()`,Wc);
  const D=Wc.__STORYWORLD_THOUGHTFORM_R1462__.defeated();
  L.forEach((sn,k)=>{ok(JSON.stringify(run[k].a)===JSON.stringify([nidOf(sn)]),'③ '+z+' '+(k+1)+'번째는 '+sn+' 하나만 '+JSON.stringify(run[k]));
   ok(D[k?'SAMONG:'+z+':'+sn:'SAMONG:'+z]===1,'③ '+sn+' 쓰러짐 기억 키 '+JSON.stringify(D));});
  ok(run[L.length].a.length===0,'③ '+z+' 마지막까지 쓰러뜨리면 더 안 나옴 '+JSON.stringify(run[L.length]));
  if(ex){ok(run.slice(0,L.length).every(q=>q.portal===0),'③ '+z+' 사념체가 살아 있는 동안 끝의 문 걷힘 '+JSON.stringify(run));ok(run[L.length].portal===1,'③ '+z+' 다 쓰러뜨리면 끝의 문 하나 돌아옴 '+JSON.stringify(run[L.length]));}}
 // 다시 들어옴: 첫째만 쓰러뜨린 기억이면 둘째부터(그 구역 등장 조건대로)
 {const Wr=world(DATA);if(Wr){const go=(k,kl)=>vm.runInContext(`(()=>{SMS.kills=${'${kl}'};const r={id:'ep1b08',enemies:[],props:[],exploration:{samongR103:{exit:{x:30,y:8}}},samongR103:{ep:'S-04',stage:'survival',zone:'sz115-S04-10',key:'k'}};room=r;layer='DREAM';player.x=10;player.y=10;for(let i=0;i<5;i++)tick(.05);${'${k}'}return r.enemies.filter(e=>/^r1463-/.test(e.nativeId||'')&&e.hp>0).map(e=>e.nativeId);})()`.replace('${kl}',kl).replace('${k}',k),Wr);
  go("for(const e of r.enemies)if(e.nativeId==='r1463-ts11'){e.hp=0;}for(let i=0;i<2;i++)tick(.05);for(const e of r.enemies)e.hp=0;r.enemies.length=0;",33);
  const D=Wr.__STORYWORLD_THOUGHTFORM_R1462__.defeated();ok(D['SAMONG:sz115-S04-10']===1&&!D['SAMONG:sz115-S04-10:TS-12'],'③ 다시 들어옴 준비: 세라만 쓰러짐 '+JSON.stringify(D));
  ok(go('',32).length===0,'③ 다시 들어옴: 처치 32 엔 은서도 안 나옴');ok(JSON.stringify(go('',33))===JSON.stringify(['r1463-ts12']),'③ 다시 들어옴: 처치 33 에 세라 말고 은서');}}
 // 구역당 하나 규칙은 chain 표지 없으면 그대로
 {const Wd=world(DATA);if(Wd){const A4=Wd.__STORYWORLD_THOUGHTFORM_R1462__,k=A4.skill('TS-01'),base={sn:'X-1',name:'시험 사념체',dir:'assets/x/',skill:k};
  ok(A4.add({...base,nid:'x-dup',zone:'sz115-S04-2',samong:'kills'})===false,'③ chain 없이 같은 구역 둘째는 거절');
  ok(A4.add({...base,nid:'x-nofirst',zone:'sz115-S04-1',samong:'kills',chain:true})===false,'③ 첫 사념체 없는 구역의 chain 은 거절');}}
 for(const z of ['sz115-S04-1','sz115-S04-11','sz115-S04-14']){const r=zoneRun(W,z,60);ok(!r.enemies.some(e=>/^r1463-/.test(e.nativeId||'')),'③④ '+z+' 에 탑 사념체가 붙음');}
 ok(!tb.some(r=>/강재헌/.test(r.name||'')),'④ 강재헌 사념체 없음(서사)');
 // 고유 스킬로 때림
 const W2=world(DATA);if(W2){const r=zoneRun(W2,'sz115-S04-3',33);const e=r.enemies.find(e=>e.nativeId==='r1463-ts02');
  vm.runInContext(`hurts.length=0;player.x=${e?e.x+2:12};player.y=${e?e.y:10};for(let i=0;i<200;i++)tick(.05);`,W2);ok(W2.hurts.some(h=>h[1]==='r1462-thoughtform'),'③ TS-02 고유 스킬로 때림');}}
// ④ R1462 가 없을 때
{let err=null;try{world(DATA.filter(f=>!/thoughtform-r1462/.test(f)));}catch(x){err=x;}ok(!err,'④ R1462 없을 때 오류 '+(err&&err.message));}
// ⑤ 연결
try{const {execFileSync}=require('child_process');
 for(const t of TS)for(const [s,k] of Object.entries({...SHEETS,skill_fx:8,body:1})){const f=path.join(R,'runtime-text',t.dir+(s==='body'?'body':s+k)+'.webp');
  if(!fs.existsSync(f)){ok(false,'⑤ 자산 없음 '+f);continue;}const b=fs.readFileSync(f);const w=b.readUInt32LE(0)===0x46464952?webpSize(b):null;ok(w&&w[0]===512*k&&w[1]===512,'⑤ 크기 '+t.dir+s+' '+JSON.stringify(w));}}catch(x){ok(false,'⑤ 자산 '+x.message);}
function webpSize(b){const c=b.toString('ascii',12,16);if(c==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(c==='VP8L'){const v=b.readUInt32LE(21);return [1+(v&0x3fff),1+((v>>14)&0x3fff)];}if(c==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];return null;}
const html=rd('runtime-text/index.html'),i62=html.indexOf('thoughtform-r1462.js'),i63=html.indexOf('thoughtform-tower-r1463.js');ok(i62>0&&i63>i62,'⑤ index.html 스크립트 태그(R1462 뒤)');
ok(/r1463-tower-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'⑤ pages.yml 검사 줄');
ok(/'thoughtform-tower-r1463\.js'/.test(fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8')),'⑤ verify-r96-public 목록');
const man=rd('runtime-manifest.json');ok(man.includes('thoughtform-tower-r1463.js')&&man.includes('assets/r1463/ts02/skill_fx8.webp'),'⑤ runtime-manifest');
console.log(`R1463 tower cpu check: ${fail?'FAIL':'PASS'} ${fail?fail+' (통과 '+n+')':n}`);process.exit(fail?1:0);
