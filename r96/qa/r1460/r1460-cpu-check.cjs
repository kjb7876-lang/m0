// R1460 CPU 검사: 나노바나나 2D 3종이 게임 안 실제 표 고르기(mob-dir-art-r1377 entryOf)에서 그 몹에게만 붙는지.
//  ① 오만의 폐허핵(ep1a10 mb-ep1a10)·초천사의 웃는 가면(ep1a11 mb-ep1a11)·병원 심부의 집도의(ep1a08 mb-ep1a08, 이름 전용 표) → r1395 460·461·462.
//  ② 같은 엔진 id 다른 몹: 주사실 주사기 환영체(ep1a09 mb-ep1a10)·백의 안정화 감독(ep1a08 mb-ep1a08)은 제 그림(002·215), 중독의 폐허핵(a10-v1)은 안 받음.
//  ③ 집도의 이름 변형(중간보스 ·, 끝 번호)도 받음. 죽음 시트는 웃는 가면만(deathSheet).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else{n++;}};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const DATA=['client-source/mob-dir-art-r1377-data.js','client-source/mob-dir-art-r1377.js','client-source/samong-art-r1394-data.js','client-source/mob-2d-r1395-data.js','client-source/mob-2d-r1392-data.js','client-source/mob-2d-r1452-data.js'];
function world(zone){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(`var time=0,room={id:${JSON.stringify(zone)},enemies:[]},player={x:3,y:3},ctx={commands:[]};function drawEnemy(e){}function project(x,y){return {x,y};}function readyImage(){return null;}function addImage(){}`,ctx);
 for(const f of DATA){if(!fs.existsSync(path.join(R,f))){ok(false,'파일 없음 '+f);continue;}vm.runInContext(rd(f),ctx);}return ctx;}
const W={};const w=z=>W[z]||(W[z]=world(z));
const mob=(nid,name,o={})=>({id:'z:'+nid+'#'+name,nativeId:nid,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,...o});
const A=z=>w(z).__STORYWORLD_MOB_DIR_ART_R1377__;const ent=(z,e)=>{const a=A(z);return a&&a.entryOf?a.entryOf(e):null;};
const HOLD=new Set();// 12-10 03:18Z 사용자 '모션만 일관성 있다면' → 461·462 도 적용(이전 HOLD)
const num=(z,e)=>{const E=ent(z,e);return E?String(E.r1395||''):null;};
for(const [z,nid,nm,want] of [['ep1a10','mb-ep1a10','오만의 폐허핵','460'],['ep1a11','mb-ep1a11','초천사의 웃는 가면','461'],['ep1a08','mb-ep1a08','병원 심부의 집도의','462'],
 ['ep1a08','mb-ep1a08','중간보스 · 병원 심부의 집도의','462'],['ep1a08','mb-ep1a08s','병원 심부의 집도의','462']])
 ok(HOLD.has(want)?num(z,mob(nid,nm))!==want:num(z,mob(nid,nm))===want,`① ${z} ${nid} '${nm}' → ${want} 아님(${num(z,mob(nid,nm))} ${ent(z,mob(nid,nm))?.name})`);
for(const [z,nid,nm,want] of [['ep1a09','mb-ep1a10','중독을 부르는 주사기 환영체','002'],['ep1a08','mb-ep1a08','백의 안정화 감독','215']])
 ok(num(z,mob(nid,nm))===want,`② ${z} '${nm}' 제 그림 ${want} 아님(${num(z,mob(nid,nm))})`);
for(const nm of ['중독의 폐허핵','중간보스 · 중독의 폐허핵','중독의 폐허핵 우두머리']){const v=num('ep1a10',mob('a10-v1',nm));ok(v!=='460',`② ep1a10 a10-v1 '${nm}' 가 폐허핵 460 그림을 받음`);}
{const d=A('ep1a11').deathSheet(mob('mb-ep1a11','초천사의 웃는 가면'));ok(HOLD.has('461')?!(d&&/461-/.test(JSON.stringify(d))):d&&/461-/.test(JSON.stringify(d)),`③ 웃는 가면 죽음 시트 없음(${JSON.stringify(d)})`);}
console.log(`R1460 cpu check: ${fail?'FAIL':'PASS'} ${fail?fail+' (통과 '+n+')':n}`);process.exit(fail?1:0);
