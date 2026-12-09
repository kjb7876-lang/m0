// R1452 CPU 검사: 몹 이름과 다른 새 2D 그림 — 사용자 2026-12-09 "2d 미달등으로 지금 몹이름과 다른게 적용되거나 적용안된거있어?".
//  헤드리스 전수(qa/r1452/census.mjs, 스토리 62곳): 지역 id 표('<엔진 id>@<지역>', game 이름 줄기 없음)가 같은 엔진 id 를 빌려 쓰는
//  다른 이름 몹에도 그대로 붙었다 — ep1a08 소독등 타락천사 ← 격리실 감염 의료인 그림, ep1a10 유리 망령(R74 순찰) ← 부정의 잔영,
//  kair02·kair08 태엽 수집자 ← 시간수문장, kair07 기계화 감옥 공명기사 ← 시간수문장, dist05 검은 소환 기둥 ← 소환진 순례악마.
//  ① 위 다섯 갈래는 새 표 그림을 받지 않는다(제 이름 그림·엔진 그림으로). ② 같은 몹의 줄기 변형(번호·증원·우두머리·추격대·중간보스·짙은 형상)은 그대로 받는다.
//  ③ R74 순찰 몹(r74Monster)도 같은 이름 줄기 규칙(재 나방·뿌리 추적자 순찰은 제 새 그림 유지). ④ game 줄기 표·R1408 같은 지역 이름 맞춤·사몽 이름 표는 회귀 없음.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else{n++;}};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const src=rd('client-source/mob-dir-art-r1377.js');
const SH=(id,k,nn)=>({path:'assets/r1395/'+id+'/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(488)});
const ent=(id,name,o={})=>({name,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,sheets:{walk_side:SH(id,'walk_side',6),walk_up:SH(id,'walk_up',4),walk_down:SH(id,'walk_down',4),atk_side:SH(id,'atk_side',6),atk_up:SH(id,'atk_up',6),atk_down:SH(id,'atk_down',6)},...o});
const TABLE={'a08-c1@ep1a08':ent('208','격리실 감염 의료인'),'a10-s1@ep1a10':ent('213','부정의 잔영'),'kair-guardian-19@kair07':ent('c19','시간수문장 19'),
 'kair-guardian-43@kair02':ent('c43','시간수문장 43'),'dist05-h1@dist05':ent('204','소환진 순례악마'),
 'dist01-sp1@dist01':ent('mud','진흙등 거미'),'dist01-sp2@dist01':ent('049','보랏빛 알집지기',{game:'보랏빛 알집지기'}),
 'c102-e1@cult02':ent('c02','신경선 포식체',{game:'신경 케이블 포식체'}),'@samong:얼굴 없는 남자의 박수':ent('s01','얼굴 없는 남자의 박수')};
function world(zone){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(`var time=0,room={id:${JSON.stringify(zone)},enemies:[]},player={x:3,y:3},ctx={commands:[]};function drawEnemy(e){}function project(x,y){return {x,y};}function readyImage(){return null;}function addImage(){}`,ctx);
 ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:JSON.parse(JSON.stringify(TABLE))};vm.runInContext(src,ctx);return ctx;}
const W={};const w=z=>W[z]||(W[z]=world(z));
const mob=(nid,name,o={})=>({id:'z:'+nid+'#'+name,nativeId:nid,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,...o});
const wants=(z,e)=>!!w(z).__STORYWORLD_MOB_DIR_ART_R1377__.wants(e);
// ① 이름 다른 몹은 새 표 그림을 받지 않는다
for(const [z,nid,nm,o] of [['ep1a08','a08-c1','소독등 타락천사'],['ep1a08','a08-c1','소독등 타락천사 추격대'],['ep1a10','a10-s1','유리 망령',{r74Monster:'glass'}],['ep1a10','a10-s1','유리 망령'],
 ['kair07','kair-guardian-19','기계화 감옥 공명기사'],['kair07','kair-guardian-19','중간보스 · 기계화 감옥 공명기사'],['kair02','kair-guardian-43','태엽 수집자',{r74Monster:'clock'}],['kair02','kair-guardian-43','태엽 수집자 우두머리'],['dist05','dist05-h1','검은 소환 기둥']])
 ok(!wants(z,mob(nid,nm,o)),'① '+z+' '+nm+' 이 다른 몹('+nid+') 새 그림을 받음');
// ② 같은 몹 줄기 변형은 그대로
for(const [z,nid,nm] of [['ep1a08','a08-c1','격리실 감염 의료인'],['ep1a08','a08-c1','중간보스 · 격리실 감염 의료인'],['ep1a08','a08-c1','격리실 감염 의료인 우두머리'],['ep1a10','a10-s1','부정의 잔영 3'],['ep1a10','a10-s1','부정의 잔영 · 짙은 형상'],
 ['kair07','kair-guardian-19','시간수문장 19'],['kair07','kair-guardian-19','시간수문장 우두머리'],['kair07','kair-guardian-19','중간보스 · 시간수문장 19'],['kair02','kair-guardian-43','시간수문장 43'],
 ['dist05','dist05-h1','소환진 순례악마'],['dist05','dist05-h1','소환진 순례악마 후속 증원'],['dist05','dist05-h1','출현 둥지 · 소환진 순례악마'],['dist01','dist01-sp1','진흙등 거미 5']])
 ok(wants(z,mob(nid,nm)),'② '+z+' '+nm+' 이 제 새 그림을 못 받음');
// ③ R74 순찰 몹도 이름 줄기로만 가른다: 제 이름 표(재 나방·뿌리 추적자 순찰)는 받고, 남의 이름 표는 안 받는다
ok(wants('dist01',mob('dist01-sp1','진흙등 거미',{r74Monster:'ash'}))&&wants('ep1a10',mob('a10-s1','부정의 잔영 2',{r74Monster:'glass'})),'③ R74 순찰 몹이 제 이름 새 그림을 못 받음');
ok(!wants('ep1a10',mob('a10-s1','유리 망령 우두머리',{r74Monster:'glass'})),'③ R74 순찰 몹이 남의 이름 표를 받음');
// ④ 회귀: R1408 같은 지역 이름 맞춤(보랏빛 알집지기 4 = dist01-sp1, 표는 sp2) · game 줄기 표 · 사몽 이름 표
{const c=w('dist01');const e=mob('dist01-sp1','보랏빛 알집지기 4');ok(c.__STORYWORLD_MOB_DIR_ART_R1377__.wants(e)&&wants('dist01',e),'④ R1408 이름 맞춤 회귀');}
ok(wants('cult02',mob('c102-e1','신경 케이블 포식체')),'④ game 줄기 표 회귀');ok(!wants('cult02',mob('c102-e1','기계화 제8단계 자비 교정관')),'④ game 줄기 안 맞는 몹(R1392 ③) 회귀');
ok(wants('samong',mob('x','얼굴 없는 남자의 박수',{id:'sm103:얼굴 없는 남자의 박수'})),'④ 사몽 이름 표 회귀');
console.log(fail?'FAIL':'PASS','R1452 이름 다른 새 그림 막기',n,'ok',fail,'fail');process.exit(fail?1:0);
