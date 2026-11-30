// R1392 CPU 검사: 교단 25종 2D 재설계(Dots SW-2D-R1392) 표 mob-2d-r1392-data.js.
//  사용자 2026-11-28 교단 몹 원화부터 독창적으로 재설계, "영웅제외하고 모든몹 2d로 … 공격과이동모션은 필수이고 일관성이 중요".
//  ① 표 키 '<nativeId>@cult0N', full·anyRef·필수 6장·자산·발 줄(±4) ② 그 지역에서만(같은 id 다른 지역·사몽에는 안 번짐)
//  R1390 6부 3종(h102-s2·h103-c1·h103-t1 @hando02·03)도 같은 표. R1392b 부유형(float=1)은 표 발 줄 488 고정(몸은 발 줄 위 ~36px).
//  ③ 엔진 몹 id 가 실제 게임 데이터에 있음, 같은 id 의 다른 몹(기계화 복종 봉인구·자비 교정관·태엽 수집자·설원 아래의 기계 다리 — 실측 11-29)에는 안 그림(표 game 이름 줄기) ④ R1395 표 뒤에 실려 R1377 옛 교단 보스 방향 그림 3종을 덮음 ⑤ 연결(태그·공개 검사·사본·입력 목록)
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.join(__dirname,'../..');let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext("var time=0,room={id:'tz00',enemies:[]},player={x:3,y:3};function addImage(){}function readyImage(){return null;}function project(x,y){return {x,y};}",ctx);
vm.runInContext(rd('client-source/move-dir-r974-data.js'),ctx);vm.runInContext(rd('client-source/move-dir-r974.js'),ctx);
vm.runInContext(rd('client-source/mob-dir-art-r1377-data.js'),ctx);const T=ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__,old={};for(const k in T.enemies)old[k]=T.enemies[k];
vm.runInContext(rd('client-source/mob-dir-art-r1377.js'),ctx);vm.runInContext(rd('client-source/mob-2d-r1395-data.js'),ctx);vm.runInContext(rd('client-source/mob-2d-r1392-data.js'),ctx);
const A=ctx.__STORYWORLD_MOB_2D_R1392__;ok(A&&A.keys.length>=10,'R1392 table installed '+(A&&A.keys.length));
const need={walk_side:6,atk_side:6,walk_up:4,atk_up:6,walk_down:4,atk_down:6};
const gameData=['client-source/enemy-face-truth-r1371-data.js','client-source/mob-style-r199.js','client-source/palette-r114-data.js'].map(rd).join('\n');
for(const k of A.keys){const D=T.enemies[k],[nid,zone]=k.split('@');
 const is90=!!D.r1390,tag=is90?D.r1390:D.r1392,dir=is90?'assets/r1390/':'assets/r1392/';
 ok(is90?(/^h10[1-3]-[a-z0-9]+@hando0[1-3]$/.test(k)&&zone==='hando0'+nid[3]):(/^c10[1-6]-[a-z0-9]+@cult0[1-6]$/.test(k)&&zone==='cult0'+nid[3]),'① zone key '+k);
 ok(D.full===1&&D.anyRef===1&&D.cell===512&&D.foot===488&&D.cx===256&&D.vis>150&&D.vis<470&&/^\d{2}$/.test(tag)&&(!D.float||Object.values(D.sheets).every(S=>S.feet.every(v=>v===488))),'① metrics '+k);
 for(const [s,nn0] of Object.entries(need)){const S=D.sheets[s];/* R1392d: Dots 부유 r3(04·21) 위·아래 걷기는 6칸 — 런타임은 S.n 을 그대로 쓴다 */const nn=S&&/^walk_(up|down)$/.test(s)&&S.n===6?6:nn0;ok(S&&S.n===nn&&S.path.startsWith(dir),'① sheet '+k+' '+s);ok(fs.existsSync(path.join(R,'runtime-text',S.path)),'① asset '+S.path);
  ok(Array.isArray(S.feet)&&S.feet.length===nn&&S.feet.every(v=>v>=484&&v<=492),'① feet '+k+' '+s+' '+S.feet);}
 ok(!/guard|halo|aura|shield|veil|cloak|hurt|glow|flash|spark/.test(Object.values(D.sheets).map(S=>S.path).join(' ')),'① slug free of R1369 fx words '+k);
 ok(new RegExp('\\b'+nid.replace('-','\\-')+'\\b').test(gameData),'③ engine id exists '+nid);
 const W=ctx.__STORYWORLD_MOB_DIR_ART_R1377__.wants,G=D.game;ok(typeof G==='string'&&G.length>=4,'③ game name stem '+k);vm.runInContext(`room.id=${JSON.stringify(zone)}`,ctx);
 for(const nm of [G,G+' 증원',G+' 추격대',G+' 우두머리',G+' 후속 증원','중간보스 · '+G])ok(W({id:nid+'#1',nativeId:nid,name:nm,x:3,y:3,hp:9}),'② applies in '+zone+' '+nm);
 for(const nm of ['기계화 복종 봉인구','기계화 제8단계 자비 교정관 우두머리','태엽 수집자','설원 아래의 기계 다리','이동문 청람잔영','이동문 공허잔영','최종문 공명기사','최종문 공명기사 우두머리','환수검 모조체'])ok(!W({id:nid+'#1',nativeId:nid,name:nm,x:3,y:3,hp:9}),'③ not other mob sharing id '+nid+' '+nm);
 vm.runInContext("room.id='zz-other'",ctx);{const B=T.enemies[nid];/* 다른 지역은 예전 지역 없는 R1377 항목(있으면)만 탄다 */ok(!W({id:nid+'#1',nativeId:nid,name:G,x:3,y:3,hp:9})||(B&&!B.r1390&&!B.r1392),'② not in another zone '+nid);}
 vm.runInContext(`room.id=${JSON.stringify(zone)}`,ctx);ok(!W({id:'sm103:'+nid+'#1',nativeId:nid+'-x',name:'?',x:3,y:3,hp:9}),'② not other id '+nid);
 if(old[k])ok(old[k]!==D&&tag,'④ overrides old R1377 entry '+k);}
for(const k of ['c102-boss@cult02'])if(A.keys.includes(k))ok(T.enemies[k].r1392,'④ chorus redesign wins');
const html=rd('runtime-text/index.html'),b=html.indexOf('<script src="./mob-2d-r1395-data.js">'),c=html.indexOf('<script src="./mob-2d-r1392-data.js">'),m=html.indexOf('<script src="./murder-boss-walk-r1367.js">');
ok(b>0&&c>b&&m>c,'⑤ tag: R1395 data → R1392 data → R1367');
ok(rd('../scripts/verify-r96-public.py').includes("'mob-2d-r1392-data.js'"),'⑤ public verify list');
ok(rd('runtime-text/mob-2d-r1392-data.js')===rd('client-source/mob-2d-r1392-data.js'),'⑤ runtime-text copy');
ok(rd('runtime-inputs.json').includes('mob-2d-r1392-data.js'),'⑤ runtime inputs');
{/* R1390 백은 없는 그림자: 몸 그림 이름(legacy-m124-silverless-shadow)에 'shadow' 가 있어 R1377 bodyCmd FX 거름에 걸리면 새 시트가 안 탄다 */
 const src=rd('client-source/mob-dir-art-r1377.js'),m=src.match(/if\(FX\.test\(srcOf\(c\)\)&&!(\/.*?\/)\.test\(srcOf\(c\)\)\)continue;/);
 ok(m&&eval(m[1]).test('assets/r380/mobs/legacy-m124-silverless-shadow-v4.webp'),'⑥ R1390 03 body not filtered as fx');}
console.log('R1392 cult 2D redesign CPU check OK —',n,'checks');
