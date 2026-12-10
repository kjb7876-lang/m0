// R1452 첫 묶음 CPU 검사: Dots SW-2D-R1452 전용 2D 그림(사용자 2026-12-09 "각 이름과 서사에 맞게 … 2d모든모션완성개선적용", "8.7미달로 미적용인부분도 같이").
//  06 검은기둥 주문사(dist05·dist06, 207 미달 재설계) · 07 유리 망령(현대 지역 순찰 20여 곳) · 08 태엽 수집자(기계 지역 15여 곳) · 20 폭격기억 사이보그 사냥개(사몽, 07 미달 재설계).
//  ① 실제 표(mob-dir-art-r1377-data·R1394·R1395·R1392·R1452)를 다 읽은 채, 그 이름 몹이 어느 지역·어느 엔진 id 로 나오든 R1452 새 그림을 받는다(줄기 변형·중간보스·R74 순찰 포함).
//  QA 7분야(12-09): 07·08 통과 적용, 06 8.60·20 8.66 미달 → 표에 없고 옛 그림 유지(HOLD).
//  ② 이름만 비슷한 다른 몹·같은 엔진 id 를 쓰는 다른 몹은 받지 않는다(제 그림 그대로). ③ 표 모양: 6방향 필수 시트(+대기·피격)·발 줄 488·full·자산 파일이 있음.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else{n++;}};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const DATA=['client-source/mob-dir-art-r1377-data.js','client-source/mob-dir-art-r1377.js','client-source/samong-art-r1394-data.js','client-source/mob-2d-r1395-data.js','client-source/mob-2d-r1392-data.js','client-source/mob-2d-r1452-data.js'];
function world(zone,samong){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(`var time=0,room={id:${JSON.stringify(zone)},enemies:[]},player={x:3,y:3},ctx={commands:[]};function drawEnemy(e){}function project(x,y){return {x,y};}function readyImage(){return null;}function addImage(){}`,ctx);
 for(const f of DATA){if(!fs.existsSync(path.join(R,f))){ok(false,'파일 없음 '+f);continue;}vm.runInContext(rd(f),ctx);}return ctx;}
const W={};const w=z=>W[z]||(W[z]=world(z));
const mob=(nid,name,o={})=>({id:'z:'+nid+'#'+name,nativeId:nid,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,...o});
const ent=(z,e)=>{const A=w(z).__STORYWORLD_MOB_DIR_ART_R1377__;return A&&A.entryOf?A.entryOf(e):null;};
const r1452=(z,e)=>{const E=ent(z,e);return E&&E.r1452?E.r1452:null;};
// ① 이름 몹은 어디서든 R1452 새 그림
const CASES=[
 ['06','dist05','dist05-m1','검은기둥 주문사'],['06','dist06','dist06-m1','검은기둥 주문사'],['06','dist06','dist06-m1','검은기둥 주문사 우두머리'],['06','dist05','dist05-m1','검은기둥 주문사 후속 증원'],
 ['06','dist06','dist06-m1','중간보스 · 검은기둥 주문사'],['06','dist05','dist05-m1','검은기둥 주문사 추격대'],
 ['07','ep1a10','a10-s1','유리 망령'],['07','ep1a10','a10-s1','유리 망령',{r74Monster:'glass'}],['07','ep1a11','a11-c1','유리 망령 우두머리'],['07','ep1b08','b08-h1','유리 망령'],
 ['07','murder04','murder04-e2','유리 망령 우두머리'],['07','ep1a09','a09-v1','유리 망령'],['07','ep1a08','a08-c1','유리 망령',{r74Monster:'glass'}],
 ['08','kair08','kair-guardian-25','태엽 수집자'],['08','kair02','kair-guardian-43','태엽 수집자',{r74Monster:'clock'}],['08','u201','u201-e2','태엽 수집자'],['08','u201','u201-e1','태엽 수집자 우두머리'],
 ['08','ep1b09','b09-c1','태엽 수집자'],['08','cult04','c104-e1','태엽 수집자'],['08','u202','u202-e1','태엽 수집자 증원'],
];
const HOLD=new Set([]);  // R1464(12-10 08:57Z 사용자): 23 첫 번째 나팔 = SAMONG9 원화 + R1452-23 r2 로 적용(보스 8.7 재심사는 R1464). 이전: 다섯째 묶음 QA: 23 첫 번째 나팔 8.36 < 보스 8.7.  // 넷째 묶음 QA: 17 7.62 미달(걷기 몸 불일치) → 다섯째 묶음에서 Dots 걷기 r2 로 재심사.  // 12-09 14:22Z 사용자 '일반몹은 8.5이상이면 적용' → 8.5~8.7 미달분(06·20·02·15·11)도 적용
for(const [num,z,nid,nm,o] of CASES)ok(HOLD.has(num)?!r1452(z,mob(nid,nm,o)):r1452(z,mob(nid,nm,o))===num,`① ${z} ${nid} '${nm}' → R1452 ${num} 아님(${JSON.stringify(ent(z,mob(nid,nm,o))?.name)})`);
{const g=r1452('samong',mob('x','폭격기억 사이보그 사냥개',{id:'sm103:폭격기억 사이보그 사냥개'}));ok(HOLD.has('20')?!g:g==='20',`사몽 폭격기억 사냥개 → R1452 20 ${HOLD.has('20')?'HOLD 인데 받음':'아님'}(${g})`);}
// ② 다른 몹은 받지 않는다(같은 엔진 id·비슷한 이름)
for(const [z,nid,nm,want] of [['kair08','kair-guardian-25','시간수문장 25','시간수문장'],['u201','u201-e2','전쟁기계사냥개','전쟁기계사냥개'],['ep1a10','a10-s1','부정의 잔영','부정의 잔영'],
 ['dist06','dist06-c1','소환진 타락천사','소환진 타락천사'],['dist05','dist05-h1','소환진 순례악마','소환진 순례악마'],['ep1a08','a08-c1','격리실 감염 의료인','격리실 감염 의료인'],
 ['dist05','dist05-h1','검은 소환 기둥',null],['ep1b07','b07-f1','분노의 사냥개',null],['ep1a11','a11-c1','유리창',null],['u201','u201-e3','수집자의 태엽',null]]){
 const e=mob(nid,nm),E=ent(z,e);ok(!(E&&E.r1452),`② ${z} '${nm}' 이 R1452 ${E&&E.r1452} 그림을 받음`);
 if(want)ok(E&&String(E.name||'').includes(want),`② ${z} '${nm}' 제 그림(${want}) 회귀: ${E&&E.name}`);}
ok(!r1452('samong',mob('x','사냥개',{id:'sm103:사냥개'})),'② 사몽 다른 사냥개가 R1452 그림을 받음');
// ③ 표 모양·자산
const T=w('dist06').__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;const NEED={walk_side:6,walk_up:4,walk_down:4,atk_side:6,atk_up:6,atk_down:6,idle_side:4,hit_side:3};
const KEYS={'06':'@name:검은기둥 주문사','07':'@name:유리 망령','08':'@name:태엽 수집자','20':'@samong:폭격기억 사이보그 사냥개'};
// 둘째 묶음(01 뿌리에 묶인 근위의 기억·02 진흙등 거미·15 기계화 감옥 공명기사): ① 어디서든 새 그림 ② u202 '감옥 공명기사'(기계화 아님, R1395 제 그림)·참호·최종문 공명기사는 그대로
for(const [num,z,nid,nm] of [['01','dist00','a11-c1','뿌리에 묶인 근위의 기억 1'],['01','dist00','a11-c1','뿌리에 묶인 근위의 기억 3'],['01','dist00','a11-c1','중간보스 · 뿌리에 묶인 근위의 기억'],
 ['02','dist01','dist01-sp1','진흙등 거미 2'],['02','dist01','dist01-sp1','진흙등 거미 5'],['02','dist01','dist01-sp1','진흙등 거미 우두머리'],
 ['15','kair07','kair-guardian-19','기계화 감옥 공명기사'],['15','kair07','kair-guardian-21','기계화 감옥 공명기사 우두머리'],['15','kair07','kair-guardian-22','중간보스 · 기계화 감옥 공명기사']])
ok(HOLD.has(num)?!r1452(z,mob(nid,nm)):r1452(z,mob(nid,nm))===num,`① ${z} ${nid} '${nm}' → R1452 ${num} 아님(HOLD 면 받으면 안 됨)(${JSON.stringify(ent(z,mob(nid,nm))?.name)})`);
for(const [z,nid,nm,want] of [['u202','u202-e3','감옥 공명기사','감옥 공명기사'],['u202','u202-e3','중간보스 · 감옥 공명기사','감옥 공명기사'],['u201','u201-e3','참호 공명기사',null],['u203','u203-e3','최종문 공명기사',null],
 ['dist01','dist01-sp1','보랏빛 알집지기 4','보랏빛 알집지기'],['ep1a11','a11-c1','뿌리 추적자',null],['cult02','c102-e9','감옥 공명기사',null]]){
 const E=ent(z,mob(nid,nm));ok(!(E&&E.r1452),`② ${z} '${nm}' 이 R1452 ${E&&E.r1452} 그림을 받음`);if(want)ok(E&&String(E.name||E.game||'').includes(want),`② ${z} '${nm}' 제 그림(${want}) 회귀: ${E&&E.name}`);}
// 셋째 묶음(12-09 13:43Z 09 이동문 청람잔영·10 불면귀의 안개 잔영·11 새빛호텔 화재 기록의 잔향): ① 이름 몹은 새 그림
//  ② u203 '이동문 청람잔영'(R1395 096 제 그림)·u206 입양기억·u204 기계화 첫 기억 청람잔영·murder03 '반복된 추락의 인과 잔향'(같은 엔진 id murder04-e2)은 그대로
for(const [num,z,nid,nm] of [['09','hando01','h101-s1','이동문 청람잔영'],['09','hando01','h101-t1','이동문 청람잔영'],['09','hando01','h101-s2','이동문 청람잔영 우두머리'],['09','cult03','c103-e1','이동문 청람잔영'],['09','cult03','c103-e1','중간보스 · 이동문 청람잔영'],
 ['10','last303','l302-e1','불면귀의 안개 잔영 1'],['10','last303','l302-e1','불면귀의 안개 잔영 4'],['10','last303','l302-e1','불면귀의 안개 잔영 우두머리'],
 ['11','murder02','murder04-e2','새빛호텔 화재 기록의 잔향 1'],['11','murder02','murder04-e2','새빛호텔 화재 기록의 잔향 5'],['11','murder02','murder04-e2','새빛호텔 화재 기록의 잔향 추격대']])
ok(HOLD.has(num)?!r1452(z,mob(nid,nm)):r1452(z,mob(nid,nm))===num,`① ${z} ${nid} '${nm}' → R1452 ${num} 아님(${JSON.stringify(ent(z,mob(nid,nm))?.name)})`);
for(const [z,nid,nm,want] of [['u203','u203-e1','이동문 청람잔영','096-u203'],['u203','u203-e1','중간보스 · 이동문 청람잔영','096-u203'],['u206','u206-e3','입양기억 청람잔영',null],['u204','u204-e1','기계화 첫 기억 청람잔영',null],
 ['last303','l302-boss','불면귀',null],['murder02','murder04-e1','새빛호텔 화재 기록',null]]){
 const E=ent(z,mob(nid,nm));ok(!(E&&E.r1452),`② ${z} '${nm}' 이 R1452 ${E&&E.r1452} 그림을 받음`);
 if(want)ok(E&&JSON.stringify(E.sheets||{}).includes(want),`② ${z} '${nm}' 제 그림(${want}) 회귀: ${E&&E.name}`);}
for(const n of ['반복된 추락의 인과 잔향 1','반복된 추락의 인과 잔향 3'])ok(r1452('murder03',mob('murder04-e2',n))!=='11',`② murder03 '${n}' 이 11(화재 잔향) 그림을 받음`);  // 넷째 묶음 전엔 아무 R1452 도 안 받았고, 이제는 12 전용
Object.assign(KEYS,{'09':'@name:이동문 청람잔영','10':'@name:불면귀의 안개 잔영','11':'@name:새빛호텔 화재 기록의 잔향'});
// 넷째 묶음(Dots 5~7차 12·13·14·16·17·18·19, 사용자 12-10 04:54Z 일반 몹 문턱 7.77): ① 이름 몹은 새 그림
for(const [num,z,nid,nm] of [['12','murder03','murder04-e2','반복된 추락의 인과 잔향 1'],['12','murder03','murder04-e2','반복된 추락의 인과 잔향 5'],
 ['13','ep1a08','a08-c1','소독등 타락천사'],['13','ep1a08','a08-c1','소독등 타락천사 추격대'],['14','ep1a09','a09-o1','오만의 흰 가면'],['14','ep1a09','a09-o1','오만의 흰 가면 우두머리'],
 ['16','cult01','c101-e1','기계화 복종 봉인구'],['16','cult01','c101-e3','기계화 복종 봉인구 우두머리'],['17','cult02','c102-e1','기계화 제8단계 자비 교정관'],['17','cult02','c102-e3','기계화 제8단계 자비 교정관'],['17','cult02','c102-e1','기계화 제8단계 자비 교정관 우두머리'],
 ['18','hando02','h102-s1','이동문 공허잔영'],['18','hando02','h102-c1','이동문 공허잔영'],['18','cult03','c103-e2','이동문 공허잔영'],
 ['19','hando03','h103-s1','최종문 공명기사'],['19','hando03','h103-t1','최종문 공명기사 우두머리'],['19','cult03','c103-e1','최종문 공명기사'],['19','cult03','c103-e3','최종문 공명기사 우두머리']])
ok(HOLD.has(num)?!r1452(z,mob(nid,nm)):r1452(z,mob(nid,nm))===num,`① ${z} ${nid} '${nm}' → R1452 ${num} 아님(${JSON.stringify(ent(z,mob(nid,nm))?.name)})`);
//  ② u202 '복종 봉인구'(091)·'제8단계 자비 교정관'(024)·u203 '이동문 공허잔영'(097)·'최종문 공명기사'(098)·ep1a08 '격리실 감염 의료인'(208)은 R1395 제 그림, murder02 화재 잔향은 11
for(const [z,nid,nm,want] of [['u202','u202-e2','복종 봉인구','091-u202'],['u202','u202-e2','복종 봉인구 우두머리','091-u202'],['u202','u202-mid','제8단계 자비 교정관','024-stage8'],
 ['u203','u203-e2','이동문 공허잔영','097-u203'],['u203','u203-e2','중간보스 · 이동문 공허잔영','097-u203'],['u203','u203-e3','최종문 공명기사','098-u203'],['u203','u203-e3','최종문 공명기사 추격대','098-u203'],
 ['ep1a08','a08-c1','격리실 감염 의료인','208-quarantine']]){
 const E=ent(z,mob(nid,nm));ok(!(E&&E.r1452),`② ${z} '${nm}' 이 R1452 ${E&&E.r1452} 그림을 받음`);ok(E&&JSON.stringify(E.sheets||{}).includes(want),`② ${z} '${nm}' 제 그림(${want}) 회귀: ${E&&E.name}`);}
ok(r1452('murder02',mob('murder04-e2','새빛호텔 화재 기록의 잔향 1'))==='11','② murder02 화재 잔향이 11 이 아님(12 와 섞임)');
// 다섯째 묶음(Dots 03·04·05 새 그림 + 02·06·15·20 r2, 문턱 7.77): ① 이름 몹은 새 그림(dist01 기억 운반거미는 진흙등 거미와 같은 엔진 id dist01-sp1)
for(const [num,z,nid,nm] of [['03','dist01','dist01-sp1','기억 운반거미 2'],['03','dist01','dist01-sp1','기억 운반거미 4'],
 ['04','dist03','dist03-c1','보라검 추격천사'],['04','dist03','dist03-c1','중간보스 · 보라검 추격천사'],['04','dist03','dist03-c1','보라검 추격천사 후속 증원'],['04','ep1a09b','dist03-c1','보라검 추격천사 우두머리'],
 ['05','dist04','dist04-s1','이름 잃은 전우'],['05','dist04','dist04-s1','중간보스 · 이름 잃은 전우'],['05','dist04','dist04-s1','이름 잃은 전우 추격대'],
 ['02','dist01','dist01-sp1','진흙등 거미'],['02','dist01','dist01-sp1','진흙등 거미 우두머리']])
ok(HOLD.has(num)?!r1452(z,mob(nid,nm)):r1452(z,mob(nid,nm))===num,`① ${z} ${nid} '${nm}' → R1452 ${num} 아님(${JSON.stringify(ent(z,mob(nid,nm))?.name)})`);
//  ② ep1a09b 기억 운반거미(dist03-sp1)는 R1395 056 제 그림, dist01 중간보스 보라검천사(mb-dist01)는 R1395 001, dist04 중간보스 첫 동료의 악마잔영은 R1452 아님
for(const [z,nid,nm,want] of [['ep1a09b','dist03-sp1','기억 운반거미','056-ep1a09b'],['ep1a09b','dist03-sp1','중간보스 · 기억 운반거미','056-ep1a09b'],['dist01','mb-dist01','보라검천사','001-violet-sword']]){
 const E=ent(z,mob(nid,nm));ok(!(E&&E.r1452),`② ${z} '${nm}' 이 R1452 ${E&&E.r1452} 그림을 받음`);ok(E&&JSON.stringify(E.sheets||{}).includes(want),`② ${z} '${nm}' 제 그림(${want}) 회귀: ${E&&E.name}`);}
{const E=ent('dist04',mob('mb-dist04','첫 동료의 악마잔영'));ok(!(E&&E.r1452),`② dist04 첫 동료의 악마잔영이 R1452 ${E&&E.r1452} 그림을 받음`);}
// 다섯째 묶음 사몽 3종(Dots 21·22·23 = SAMONG9 2부 후보 연결, 사몽 2D 스레드 미적용 확인 12-10): 사몽·무한생존 사몽 이름은 '@samong:' 새 그림
for(const [num,nm,o] of [['21','얼굴 없는 학생',{}],['21','얼굴 없는 학생 · 짙은 형상',{}],['22','종이 형상',{}],['22','준보스 · 종이 형상',{}],['22','중간보스 · 종이 형상',{}],['22','종이 형상 · 짙은 형상',{}],['23','첫 번째 나팔',{boss:true}]]){
 const g=r1452('samong',mob('x',nm,{id:'sm103:S:'+num,...o}));ok(HOLD.has(num)?!g:g===num,`① 사몽 '${nm}' → R1452 ${num} 아님(${g})`);}
//  ② 사몽 '종이 왕'·'칠판을 벗어난 글씨'는 R1394 제 그림, 이야기 지역 a08-s1(사몽 아님)은 R1452 21 안 받음
for(const nm of ['종이 왕','칠판을 벗어난 글씨']){const E=ent('samong',mob('x',nm,{id:'sm103:S:k'}));ok(E&&!E.r1452,`② 사몽 '${nm}' 이 R1452 ${E&&E.r1452} 그림을 받거나 표 없음`);}
{const g=r1452('ep1a08',mob('a08-s1','복도의 학생'));ok(g!=='21',`② ep1a08 a08-s1 이야기 몹이 21 그림을 받음`);}
Object.assign(KEYS,{'21':'@samong:얼굴 없는 학생','22':'@samong:종이 형상','23':'@samong:첫 번째 나팔'});
Object.assign(KEYS,{'03':'@name:기억 운반거미','04':'@name:보라검 추격천사','05':'@name:이름 잃은 전우'});
Object.assign(KEYS,{'12':'@name:반복된 추락의 인과 잔향','13':'@name:소독등 타락천사','14':'@name:오만의 흰 가면','16':'@name:기계화 복종 봉인구','17':'@name:기계화 제8단계 자비 교정관','18':'@name:이동문 공허잔영','19':'@name:최종문 공명기사'});
Object.assign(KEYS,{'01':'@name:뿌리에 묶인 근위의 기억','02':'@name:진흙등 거미','15':'@name:기계화 감옥 공명기사'});
for(const [num,k] of Object.entries(KEYS)){const E=T[k];if(HOLD.has(num)){ok(!E,`HOLD ${num} 미달인데 표 ${k} 있음`);continue;}ok(E&&E.r1452===num,`③ 표 ${k} 없음`);if(!E)continue;ok(E.full===1&&E.anyRef===1&&E.cell===512&&E.foot===488,`③ ${num} full·anyRef·칸 규격`);
 ok(E.vis>=250,`③ ${num} vis ${E.vis} < 250`);
 for(const [s,c] of Object.entries(NEED)){const S=E.sheets[s];ok(S&&S.n===c&&S.feet.length===c&&S.feet.every(v=>Math.abs(v-488)<=18),`③ ${num} ${s} 시트 칸·발 줄`);
  ok(S&&/^assets\/r1452\//.test(S.path)&&!/guard|halo|aura|shield|veil|cloak|ring|shadow/i.test(S.path)&&fs.existsSync(path.join(R,'runtime-text',S.path)),`③ ${num} ${s} 자산 ${S&&S.path}`);}}
//  ④ r2 판: QA 가 r1(main)보다 낫다고 고른 번호는 표에 rev 'r2' 가 붙는다(R2 는 QA 결과에 따라 바뀐다)
const R2=new Set(['02','06','15','17','20','23']);
for(const num of R2){const k=KEYS[num];const E=T[k];ok(E&&E.rev==='r2',`④ ${num} ${k} 가 r2 판이 아님(${E&&E.rev})`);}
console.log(fail?'FAIL':'PASS','R1452 첫 묶음 전용 2D 그림 표',n,'ok',fail,'fail');process.exit(fail?1:0);
