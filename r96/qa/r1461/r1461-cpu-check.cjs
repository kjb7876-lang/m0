// R1461 CPU 검사: 나노바나나 중간보스 2종이 실제 표 고르기(mob-dir-art-r1377 entryOf)에서 그 몹에게만 붙는지.
//  ① 환수검 모조체(hando03 mb-hando03)·꼭두각시 실안개(last302 mb-last302-v31231, R981 이름) → 463·464.
//  ② R981 을 끈 옛 이름 '검은 안개 심장 · 불면의 기억'은 안 받음(이름과 다른 그림 금지, R1452), 같은 이름 일반 몹 h103-s1 은 제 그림 114, 악몽왕 h103-boss 040, 불면귀 구역(last303)은 이 그림을 안 받음.
//  ③ 죽음 시트 둘 다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else{n++;}};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const DATA=['client-source/mob-dir-art-r1377-data.js','client-source/mob-dir-art-r1377.js','client-source/samong-art-r1394-data.js','client-source/mob-2d-r1395-data.js','client-source/mob-2d-r1392-data.js','client-source/mob-2d-r1452-data.js'];
function world(zone){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(`var time=0,room={id:${JSON.stringify(zone)},enemies:[]},player={x:3,y:3},ctx={commands:[]};function drawEnemy(e){}function project(x,y){return {x,y};}function readyImage(){return null;}function addImage(){}`,ctx);
 for(const f of DATA){if(!fs.existsSync(path.join(R,f))){ok(false,'파일 없음 '+f);continue;}vm.runInContext(rd(f),ctx);}return ctx;}
const W={};const w=z=>W[z]||(W[z]=world(z));
const mob=(nid,name,o={})=>({id:'z:'+nid+'#'+name,nativeId:nid,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,...o});
const A=z=>w(z).__STORYWORLD_MOB_DIR_ART_R1377__;const ent=(z,e)=>{const a=A(z);return a&&a.entryOf?a.entryOf(e):null;};
const num=(z,e)=>{const E=ent(z,e);return E?String(E.r1395||''):null;};
for(const [z,nid,nm,want] of [['hando03','mb-hando03','환수검 모조체','463'],['hando03','mb-hando03','중간보스 · 환수검 모조체','463'],
 ['last302','mb-last302-v31231','꼭두각시 실안개','464'],['last302','mb-last302-v31231','중간보스 · 꼭두각시 실안개','464']])
 ok(num(z,mob(nid,nm))===want,`① ${z} ${nid} '${nm}' → ${want} 아님(${num(z,mob(nid,nm))})`);
for(const [z,nid,nm,want] of [['hando03','h103-s1','환수검 모조체','114'],['hando03','h103-s1','환수검 모조체 2','114'],['hando03','h103-boss','EGO 강탈 악몽왕','040']])
 ok(num(z,mob(nid,nm))===want,`② ${z} ${nid} '${nm}' 제 그림 ${want} 아님(${num(z,mob(nid,nm))})`);
{const v=num('last302',mob('mb-last302-v31231','검은 안개 심장 · 불면의 기억'));ok(v!=='464',`② R981 이름 바꾸기를 끈 옛 이름 '검은 안개 심장'이 꼭두각시 그림을 받음(R1452 이름 다른 그림)`);}
for(const nm of ['불면귀','꼭두각시 실안개']){const v=num('last303',mob('mb-last302-v31231',nm));ok(v!=='464',`② last303 '${nm}' 가 464 그림을 받음`);}
for(const [z,nid,nm,n3] of [['hando03','mb-hando03','환수검 모조체','463'],['last302','mb-last302-v31231','꼭두각시 실안개','464']]){
 const d=A(z).deathSheet(mob(nid,nm));ok(d&&new RegExp(n3+'-').test(JSON.stringify(d)),`③ ${nm} 죽음 시트 없음(${JSON.stringify(d)})`);}
console.log(`R1461 cpu check: ${fail?'FAIL':'PASS'} ${fail?fail+' (통과 '+n+')':n}`);process.exit(fail?1:0);
