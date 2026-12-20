// R1430 무한생존 본진 방어전(출현 둥지·코어 행진·사냥터·물결 번호) + 동 포탈 일기토 + 본진 간이 계산 — CPU 검사.
// 사용자 2026-12-07 "페이블로 구현시작 버그랑 렉없게" (기획서 plans/survival-4wing-boss-plan.md v3 첫 묶음).
// 사용자 2026-12-07 07:57Z "본진 방어전은 기본 무한생존모드인거고 … 멀티도되고" → 기본 켜짐·멀티 연결(기대값 2곳을 이 지시로 바꿈: 1번 '기본 끔', 연결 검사 '멀티 꺼짐').
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../../client-source'),rd=f=>fs.readFileSync(path.join(dir,f),'utf8');
const store={};const mk=()=>{const g={document:{getElementById:()=>null,createElement:()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},setAttribute(){},querySelector:()=>null}),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){},classList:{add(){},remove(){},toggle(){}}}},localStorage:{getItem:k=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},setInterval:()=>({unref(){}}),addEventListener(){}};g.window=g;return g;};
const g=mk();vm.runInNewContext(rd('survival-r600.js'),g);vm.runInNewContext(rd('survival-wings-r1430.js'),g);
const W=g.__STORYWORLD_SURVIVAL_WINGS_R1430__,P=W.pure,R=g.__STORYWORLD_SURVIVAL_R600__.pure;let n=0;const ok=m=>{n++;console.log('ok',n,m);};const J=v=>JSON.parse(JSON.stringify(v));
// 1. 기본 켜짐(사용자 2026-12-07 07:57Z "본진 방어전은 기본 무한생존모드인거고 … 멀티도되고" — 예전 '기본 끔' 기대값을 이 지시로 바꿈) + 끄기 스위치 저장
assert.equal(W.enabled(),true);assert.equal(W.setEnabled(false),false);assert.equal(W.enabled(),false);assert.equal(JSON.parse(store['storyworld.r1430.wings']).on,false);assert.equal(W.setEnabled(true),true);assert.equal(W.enabled(),true);ok('기본 켜짐, 끄면 storyworld.r1430.wings {"on":false} 로 저장');
for(const bad of ['{깨진','null','{}','{"on":1}','[]','"false"']){store['storyworld.r1430.wings']=bad;const g2=mk();vm.runInNewContext(rd('survival-wings-r1430.js'),g2);assert.equal(g2.__STORYWORLD_SURVIVAL_WINGS_R1430__.enabled(),true,bad);}
store['storyworld.r1430.wings']='{"on":false}';{const g2=mk();vm.runInNewContext(rd('survival-wings-r1430.js'),g2);assert.equal(g2.__STORYWORLD_SURVIVAL_WINGS_R1430__.enabled(),false);}delete store['storyworld.r1430.wings'];ok('깨진·엉뚱한 저장값이면 기본(켜짐), 정확히 {"on":false} 일 때만 끔');
assert.equal(W.optionHtml(),'','난이도 창에 켜는 칸 없음');ok('난이도 창에 따로 켜는 칸을 두지 않음');
// 2. 상수(기획서)
const C=P.C;assert.equal(C.WAVES_PER_REGION,7);assert.equal(C.PORTAL_EVERY,7);assert.equal(C.PORTAL_OPEN,2);assert.equal(C.NEST_DOWN,3);assert.equal(C.REST,20);assert.equal(C.HUNT_RESPAWN,90);assert.equal(C.BLOCK_MAX,.95);ok('7물결·포탈 2물결 열림·둥지 3물결 멈춤·쉬는 20초·사냥터 90초·막기 상한 0.95');
// 3. 자리: 둥지 4(동남서북)·사냥터 4(대각)·포탈(동) — 모두 경기장 안, 코어에서 떨어져 있고 서로 겹치지 않음
for(const b of [[0,0,100,104],[0,0,87,113],[0,0,60,60],[0,0,30,24],[0,0,12,12],null]){const A=R.arena(b),ns=P.nestSpots(A),hs=P.huntSpots(A),po=P.portalSpot(A,'E');
 assert.deepEqual(J(ns.map(q=>q.side)),['E','S','W','N']);assert.equal(hs.length,4);
 for(const q of [...ns,...hs,po]){assert.ok(q.x>A.x0+.8&&q.x<A.x1-.8&&q.y>A.y0+.8&&q.y<A.y1-.8,'경기장 안 '+JSON.stringify([b,q]));assert.ok(Math.hypot(q.x-A.cx,q.y-A.cy)>=3,'코어에서 3칸 이상');}
 assert.ok(po.x>A.cx&&Math.abs(po.y-A.cy)<1e-9,'동 포탈은 코어의 동쪽 가운데');assert.ok(Math.hypot(ns[0].x-po.x,ns[0].y-po.y)>=2.5,'동 둥지와 포탈이 겹치지 않음');
 assert.ok(ns[0].x>A.cx&&ns[2].x<A.cx&&ns[1].y>A.cy&&ns[3].y<A.cy);
 const quad=hs.map(q=>(q.x>A.cx?1:0)+(q.y>A.cy?2:0)).sort().join('');assert.equal(quad,'0123','사냥터는 네 귀퉁이 하나씩');}
ok('둥지·사냥터·포탈 자리(큰 지도·작은 지도·없는 지도)');
// 4. 물결 진행: 몰려옴 → 남은 적 → 쉬는 20초 → 다음 물결, 7물결마다 지역 넘김
{let w=P.waveNew(10);assert.equal(w.n,1);assert.equal(w.phase,'spawn');assert.equal(w.left,10);assert.equal(w.done,0);
 // R1507(사용자 2026-12-20 "뱀서류마냥 쏟아지도록"): 예전 기대값(물결마다 남은 적 정리 → 숨 고르기 20초)을 '지역 안 물결 1~6 은 다 나오면 바로 다음 물결, 7번째만 정리·20초'로 바꿈
 let r=P.waveStep(w,.1,5);assert.equal(r.w.phase,'spawn');w=r.w;w.left=0;r=P.waveStep(w,.1,5);assert.equal(r.w.phase,'rest');assert.equal(r.ev,'done');assert.equal(r.w.done,1);assert.equal(r.region,false);assert.equal(r.w.rest,0);
 r=P.waveStep(r.w,.1,5);assert.equal(r.w.phase,'spawn');assert.equal(r.w.n,2);assert.equal(r.ev,'start');
 r=P.waveStep({n:7,phase:'spawn',left:0,rest:0,done:6,fight:0},.1,5);assert.equal(r.w.phase,'fight');assert.equal(r.ev,null);
 r=P.waveStep(r.w,.1,3);assert.equal(r.w.phase,'fight');r=P.waveStep(r.w,.1,0);assert.equal(r.w.phase,'rest');assert.equal(r.w.done,7);assert.equal(r.ev,'done');assert.equal(r.w.rest,20);
 r=P.waveStep(r.w,19.9,0);assert.equal(r.w.phase,'rest');r=P.waveStep(r.w,.2,0);assert.equal(r.w.phase,'spawn');assert.equal(r.w.n,8);assert.equal(r.ev,'start');
 // 남은 적이 끝내 안 죽어도 FIGHT_MAX 뒤에는 넘어간다(멈춤 방지)
 let f={n:3,phase:'fight',left:0,rest:0,done:2,fight:0};for(let i=0;i<C.FIGHT_MAX*10+5;i++)f=P.waveStep(f,.1,4).w;assert.equal(f.phase,'rest');assert.equal(f.done,3);
 // 7물결째가 끝나면 지역 넘김 표시
 r=P.waveStep({n:7,phase:'fight',left:0,rest:0,done:6,fight:1},.1,0);assert.equal(r.w.done,7);assert.equal(r.region,true);r=P.waveStep({n:14,phase:'fight',left:0,rest:0,done:13,fight:1},.1,0);assert.equal(r.region,true);r=P.waveStep({n:8,phase:'fight',left:0,rest:0,done:7,fight:1},.1,0);assert.equal(r.region,false);
 // 입력이 깨져도(NaN·음수) 유한
 r=P.waveStep({n:NaN,phase:'없음',left:-3,rest:NaN,done:undefined,fight:Infinity},NaN,NaN);assert.ok(Number.isFinite(r.w.n)&&r.w.n>=1&&['spawn','fight','rest'].includes(r.w.phase)&&Number.isFinite(r.w.done));}
ok('물결 상태 기계(정상·멈춤 방지·7물결 지역 넘김·깨진 입력)');
assert.equal(P.waveKind(7),'mid');assert.equal(P.waveKind(14),'mid');assert.equal(P.waveKind(1),'normal');assert.equal(P.waveKind(8),'normal');
// R1507(사용자 2026-12-20 "단계당 적 666마리"): 예전 기대값(물결 크기 상한 PC 60·저사양 36, 난이도 배율)을 '한 지역 물결 7개 합 666, 지역 안에서 늘어남'으로 바꿈 — 자세한 검사는 qa/r1507
for(let r=0;r<30;r++)for(const lowFx of [false,true]){let prev=0,sum=0;for(let j=1;j<=7;j++){const s=P.waveSize(r*7+j,1,lowFx);assert.ok(Number.isInteger(s)&&s>=6,'물결 크기 범위 '+(r*7+j)+' '+s);assert.ok(s>=prev);prev=s;sum+=s;}assert.equal(sum,666);}
assert.ok(Number.isFinite(P.waveSize(NaN,NaN,false)));ok('7물결째는 정예·중간보스 물결, 물결 크기는 지역 안에서 늘고 지역 합 666(R1507)');
// 5. 동 포탈: 7물결 버티면 열리고 2물결 동안, 이기면 그 창은 닫히고 다음 7물결에 다음 보스, 명단 끝나면 안 열림
{const T=P.EAST.length,pi=(d,won,idx)=>P.portalInfo(d,won,idx,T);
 for(let d=0;d<7;d++)assert.equal(pi(d,-1,0).open,false,'7물결 전에는 닫힘 '+d);
 assert.equal(pi(7,-1,0).open,true);assert.equal(pi(8,-1,0).open,true);assert.equal(pi(9,-1,0).open,false,'2물결 뒤 닫힘');assert.equal(pi(13,-1,0).open,false);assert.equal(pi(14,-1,0).open,true);
 assert.equal(pi(7,1,1).open,false,'이긴 창은 닫힘');assert.equal(pi(8,1,1).open,false);assert.equal(pi(14,1,1).open,true,'다음 7물결에 다시');
 assert.equal(pi(7,-1,T).open,false,'명단을 다 깨면 안 열림');assert.equal(pi(NaN,-1,0).open,false);assert.equal(pi(7,-1,0).key,1);assert.equal(pi(15,-1,0).key,2);}
ok('동 포탈 열림 규칙(경계 6·7·8·9·14, 이긴 창, 명단 끝)');
// 6. 동 구역 명단: 스토리 큰 보스 서사 순서, 맘몬 2종은 서윤 다음·분노의 귀 앞, 중복 없음
{const E=J(P.EAST),ids=E.map(e=>e.id);assert.ok(E.length>=28&&E.length<=32,'약 30명: '+E.length);assert.equal(new Set(ids).size,ids.length);
 assert.equal(ids[0],'dist00');assert.equal(ids[ids.length-1],'cult04');
 const at=k=>ids.indexOf(k);assert.ok(at('ep1b05')>=0&&at('ep1b06')===at('ep1b05')+1&&at('ep1b06b')===at('ep1b05')+2&&at('ep1b07')===at('ep1b05')+3,'서윤 → 맘몬 총지배인 → 맘몬 소년 → 분노의 귀');
 assert.ok(/맘몬/.test(E[at('ep1b06')].name)&&/맘몬/.test(E[at('ep1b06b')].name)&&/서윤/.test(E[at('ep1b05')].name)&&/분노의 귀/.test(E[at('ep1b07')].name));
 for(const e of E)assert.ok(typeof e.id==='string'&&/^[A-Za-z0-9]+$/.test(e.id)&&typeof e.name==='string'&&e.name.length>0);
 assert.equal(P.eastAt(0).id,'dist00');assert.equal(P.eastAt(E.length),null);assert.equal(P.eastAt(-1),null);assert.equal(P.eastAt(NaN),null);}
ok('동 구역 보스 명단(순서·맘몬 자리·중복 없음·경계)');
// 7. 둥지: 부수면 3물결 멈춤, 다시 자람, 물결이 오를수록 단단
{const ns=P.nestsNew();assert.equal(ns.length,4);assert.deepEqual(J(P.activeSides(ns,0)),['E','S','W','N']);P.nestBreak(ns[0],4);assert.equal(P.nestUp(ns[0],4),false);assert.equal(P.nestUp(ns[0],6),false);assert.equal(P.nestUp(ns[0],7),true,'3물결 뒤 다시 자람');
 assert.deepEqual(J(P.activeSides(ns,5)),['S','W','N']);for(const q of ns)P.nestBreak(q,10);assert.deepEqual(J(P.activeSides(ns,11)),[],'넷 다 부수면 그 물결은 안 나옴');assert.deepEqual(J(P.activeSides(ns,13)),['E','S','W','N']);
 assert.ok(P.nestHp(100,0)>=300&&P.nestHp(100,20)>P.nestHp(100,0)&&P.nestHp(100,1e9)===P.nestHp(100,40)&&Number.isFinite(P.nestHp(NaN,NaN))&&P.nestHp(NaN,NaN)>=1);}
ok('둥지 부수기(3물결 멈춤·다시 자람·체력 곡선 상한)');
// 8. 본진 간이 계산: 유한·범위, 화력이 높을수록 덜 깎임, 막기 비율 상한 0.95, 코어 0 이면 끝, 지역 경계는 안 넘음
{const base={dps:200,mobHp:60,mobDmg:10,coreMax:900,regen:3,heal:4,cap:40,size:k=>P.waveSize(k,1,false)};
 const run=(p,st,secs)=>{let s=J(st);for(let i=0;i<secs;i++)s=P.baseSim(s,1,p);return s;};
 const st0={core:900,mobs:20,w:{n:3,phase:'spawn',left:14,rest:0,done:2,fight:0}};
 const a=run({...base,dps:0},st0,60),b=run({...base,dps:400},st0,60),c=run({...base,dps:1e9},st0,60);
 for(const s of [a,b,c]){assert.ok(Number.isFinite(s.core)&&s.core>=0&&s.core<=900,'코어 범위 '+s.core);assert.ok(Number.isFinite(s.mobs)&&s.mobs>=0&&s.mobs<=40,'몹 수 범위 '+s.mobs);}
 assert.ok(a.core<b.core||a.core===0&&b.core>0,'화력 0 이 더 깎임');assert.ok(a.core===0,'배치 영웅도 코어 공격도 없으면 60초 안에 부서짐: '+a.core);assert.equal(a.over,true);assert.ok(b.core>0);
 assert.ok(P.blockRatio(1e12,10,60)===.95&&P.blockRatio(0,10,60)===0&&P.blockRatio(100,0,60)===.95&&Number.isFinite(P.blockRatio(NaN,NaN,NaN)));
 // 화력이 아무리 높아도 5% 는 새어 든다(몹이 살아 있는 동안)
 const one=P.baseSim({core:900,mobs:30,w:{n:3,phase:'fight',left:0,rest:0,done:2,fight:0}},1,{...base,dps:1,regen:0,heal:0});assert.ok(one.core<900);
 // 지역 경계(7의 배수 물결 뒤)에서는 쉬는 시간이 줄지 않는다 → 나가 있는 동안 지역이 바뀌지 않음
 const hold=run(base,{core:900,mobs:0,w:{n:7,phase:'rest',left:0,rest:20,done:7,fight:0}},300);assert.equal(hold.w.n,7);assert.equal(hold.w.phase,'rest');assert.equal(hold.w.done,7);
 // 경계가 아니면 물결이 이어진다
 const goOn=run({...base,dps:1e6},{core:900,mobs:0,w:{n:3,phase:'rest',left:0,rest:20,done:3,fight:0}},200);assert.ok(goOn.w.done>3&&goOn.w.done<=7);
 // 깨진 입력
 const bad=P.baseSim({core:NaN,mobs:-5,w:null},NaN,{dps:NaN,mobHp:0,mobDmg:Infinity,coreMax:NaN,regen:NaN,heal:NaN,cap:NaN});assert.ok(Number.isFinite(bad.core)&&Number.isFinite(bad.mobs)&&bad.core>=0&&bad.mobs>=0&&bad.w&&Number.isFinite(bad.w.n));
 // 부서진 코어(0)는 재생·처치 회복이 있어도 되살아나지 않는다(회귀: 일기토 중 코어 0 이 다음 1초에 3 으로 살아나 판이 안 끝나던 것)
 const dead=P.baseSim({core:0,mobs:3,w:{n:3,phase:'fight',left:0,rest:0,done:2,fight:0}},1,{...base,regen:50,heal:50,dps:1e6});assert.equal(dead.core,0);assert.equal(dead.over,true);
 const dead2=P.baseSim({core:500,mobs:0,w:{n:3,phase:'rest',left:0,rest:5,done:3,fight:0},over:true},1,base);assert.equal(dead2.over,true);assert.equal(dead2.core,0);
 assert.equal(P.returnMobs(12.6,30),13);assert.equal(P.returnMobs(99,30),30);assert.equal(P.returnMobs(-1,30),0);assert.equal(P.returnMobs(NaN,30),0);
 // 같은 입력이면 같은 결과(무작위 없음), 입력 객체를 바꾸지 않음
 const k0=J(st0);P.baseSim(st0,1,base);assert.deepEqual(J(st0),k0);assert.deepEqual(J(P.baseSim(st0,1,base)),J(P.baseSim(st0,1,base)));}
ok('본진 간이 계산(범위·단조·상한 0.95·파괴·지역 경계·깨진 입력·순수)');
// 9. 일기토 방 크기: 그 지역 지도 안의 작은 직사각형
for(const b of [[0,0,100,104],[0,0,87,113],[0,0,20,16],null]){const box=P.duelBox(b),A=R.arena(box),H=R.arena(b);assert.ok(box.every(Number.isFinite));assert.ok(A.w<=C.DUEL_W+2&&A.h<=C.DUEL_H+2&&A.w>=8&&A.h>=8);assert.ok(A.x0>=H.x0-1e-9&&A.x1<=H.x1+1e-9&&A.y0>=H.y0-1e-9&&A.y1<=H.y1+1e-9,'지도 안');}
ok('일기토 방 직사각형');
// 10. 북 포탈 고리(무한의 탑 스레드용): 등록·거절
assert.equal(W.registerWing('N',{title:'무한의 탑',ready:()=>true,enter:async()=>{}}),true);assert.equal(W.registerWing('E',{title:'x',ready:()=>true,enter:async()=>{}}),false,'동은 이 파일 것');assert.equal(W.registerWing('N',null),false);assert.equal(W.registerWing('N',{title:'x'}),false);ok('registerWing(N) 고리');
// 11. 연결(회귀): R600 예전 순수 값 그대로 + 고리 존재 + 멀티는 켜지 않음
const src=rd('survival-r600.js');
/* 사용자 2026-12-07 07:57Z 지시로 바꾼 기대값: 멀티도 본진 방어전(방장이 돌리고 손님은 받아 그림) */
assert.ok(/const wingsOn=\(\)=>!!\(S&&S\.active&&S\.wingsR1430===true&&!S\.guest&&WG\(\)\);/.test(src),'혼자·멀티 방장이 본진을 돌림(손님은 돌리지 않음)');
assert.ok(/async function startHost[^\n]*S\.wingsR1430=G\(\(\)=>WG\(\)\.enabled\(\)===true,false\)/.test(src),'멀티 방장 시작도 본진 방어전');assert.ok(/w1430:wingsOn\(\)\?/.test(src)&&/WG\(\)\.guestSync\(/.test(src),'방장 스냅샷에 본진 상태를 싣고 손님이 받음');assert.ok(/S\.phase!=='handoff'\)\{let took=false/.test(src),'미카엘라 결전(handoff) 동안은 예전 진행이 이어 감');assert.ok(/duelLost\(\)===true/.test(src)&&/WG\(\)\.step\(dt\)===true/.test(src));
assert.equal(R.advance(55,0,72).i,56);assert.equal(R.cap(0,0,false,'normal'),16);assert.equal(R.bossPlan('normal').n,2);assert.equal(R.nextPhase('pre',true),'boss');assert.equal(typeof g.__STORYWORLD_SURVIVAL_R600__.wings.go,'function');
assert.ok(/duelR1430===true/.test(rd('hero-defense-r720.js')),'배치 영웅은 일기토 방에서 쉼');
const html=fs.readFileSync(path.join(dir,'../runtime-text/index.html'),'utf8');assert.ok(/<script src="\.\/survival-michaela-ending-r1010\.js"><\/script>\n<script src="\.\/survival-wings-r1430\.js"><\/script>\n/.test(html),'스크립트 태그는 r1010 다음 줄에 따로');
const wsrc=rd('survival-wings-r1430.js');assert.ok(!/getContext\(\s*['"]webgl/.test(wsrc)&&!/WebGLRenderer/.test(wsrc),'새 WebGL 문맥을 만들지 않음');assert.ok(!/setInterval\(/.test(wsrc.replace(/\/\/[^\n]*/g,''))||/unref/.test(wsrc),'주기 타이머는 unref');
ok('연결·회귀(멀티 연결, 예전 순수 값, 태그 자리, WebGL 문맥 없음)');
// 12. 멀티: 방장 → 손님 본진 상태 꾸러미(작게, 엉뚱한 값은 버림)
{const x={w:{n:9,phase:'rest',left:0,rest:12.34,done:8,fight:0},nests:[{side:'E',downUntil:0},{side:'S',downUntil:11},{side:'W',downUntil:0},{side:'N',downUntil:0}],idx:3,wonKey:1,regionAt:NaN,duel:null,sim:null,simP:null};
 const pk=P.mpPack(x),un=P.mpUnpack(J(pk));assert.ok(JSON.stringify(pk).length<200,'꾸러미는 200자 안: '+JSON.stringify(pk).length);
 assert.equal(un.w.n,9);assert.equal(un.w.phase,'rest');assert.equal(un.w.done,8);assert.ok(Math.abs(un.w.rest-12.3)<.11);assert.deepEqual(J(un.nests.map(q=>[q.side,q.downUntil])),[['E',0],['S',11],['W',0],['N',0]]);assert.equal(un.idx,3);assert.equal(un.wonKey,1);assert.equal(un.region,false);assert.equal(un.duel,null);
 const xd={...x,regionAt:5,duel:{idx:3,state:'in',leave:false},sim:{core:450,mobs:7.6,w:{n:10}},simP:{coreMax:900}},ud=P.mpUnpack(J(P.mpPack(xd)));
 assert.equal(ud.region,true);assert.equal(ud.duel.idx,3);assert.equal(ud.duel.state,'in');assert.ok(Math.abs(ud.duel.core-.5)<.002);assert.equal(ud.duel.mobs,8);assert.equal(ud.duel.n,10);
 const won=P.mpUnpack(J(P.mpPack({...xd,duel:{idx:3,state:'won'}})));assert.equal(won.duel.state,'won');
 for(const bad of [null,undefined,0,'x',[],{},{v:2},{v:1},{v:1,w:[1,0,0,0],nd:[0,0,0,0],ix:0,wk:-1},{v:1,w:[1,0,0,0,0],nd:[0,0,0],ix:0,wk:-1},{v:1,w:['a',0,0,0,0],nd:[0,0,0,0],ix:0,wk:-1},{v:1,w:[1,9,0,0,0],nd:[0,0,0,0],ix:0,wk:-1}])assert.equal(P.mpUnpack(bad),null,JSON.stringify(bad));
 const cl=P.mpUnpack({v:1,w:[1e12,2,-5,1e12,-3],nd:[-4,1e12,NaN,0],ix:999,wk:1e12,d:[999,7,5000,-3,1e12]});assert.ok(cl&&cl.w.n<=1e6&&cl.w.rest===0&&cl.w.left===0&&cl.w.done<=1e6,'큰 값·음수는 범위 안으로');assert.ok(cl.idx>=0&&cl.idx<=P.EAST.length);assert.ok(cl.nests.every(q=>Number.isFinite(q.downUntil)&&q.downUntil>=0));assert.ok(cl.duel===null||(cl.duel.core<=1&&cl.duel.core>=0&&cl.duel.mobs>=0),'일기토 칸도 범위 안');
 ok('멀티 본진 상태 꾸러미: 왕복·크기·엉뚱한 값 거절·범위');}
// 13. 멀티: 일기토 방 지역 이름 표시(서버가 받는 글자·128자 안) + 돌아가기 명령 + 연결
{const gc={console,Math,Number,Set,Map,JSON,Object,Array,String,Date,setInterval:()=>({unref(){}}),setTimeout:()=>0,clearTimeout(){},document:{getElementById:()=>null,createElement:()=>({style:{}}),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){},classList:{toggle(){},add(){},remove(){}}}},localStorage:{getItem:()=>null,setItem(){}},addEventListener(){}};gc.window=gc;vm.runInNewContext(rd('survival-coop-r1149.js'),gc);const CP=gc.__STORYWORLD_SURVIVAL_COOP_R1149__.pure;
 const plain=CP.encodeRegion('dist00',{i:3,loop:1,diff:'hard'});assert.equal(plain,'sv1149-hard-1-3--dist00','예전 이름은 그대로');assert.equal(JSON.stringify(CP.decodeRegion(plain)),JSON.stringify({id:'dist00',i:3,loop:1,diff:'hard'}),'예전 풀기 결과 그대로(duel 칸 없음)');
 const enc=CP.encodeRegion('ep1b06b',{i:3,loop:1,diff:'hard',duel:true});assert.ok(/^[A-Za-z0-9_-]+$/.test(enc)&&enc.length<=128&&enc!==CP.encodeRegion('ep1b06b',{i:3,loop:1,diff:'hard'}),'서버 정규식·길이');
 const d=CP.decodeRegion(enc);assert.equal(d.id,'ep1b06b');assert.equal(d.duel,true);assert.equal(d.i,3);assert.equal(d.loop,1);assert.equal(d.diff,'hard');
 for(const e of P.EAST){const k=CP.encodeRegion(e.id,{i:71,loop:9999,diff:'nightmare',duel:true});assert.ok(k&&k.length<=128,e.id);assert.equal(CP.decodeRegion(k).id,e.id);assert.equal(CP.decodeRegion(k).duel,true);}
 assert.equal(CP.decodeRegion('sv1149-easy-0-0--w1430duel--').duel,undefined,'표시만 있고 지역이 없으면 일기토가 아님');
 assert.equal(CP.wingCommand('back'),'sv1149-w-back');assert.equal(CP.parseWing('sv1149-w-back'),'back');for(const bad of ['sv1149-w-','sv1149-w-BACK','sv1149-w-back2','sv1149-u-back','sv1149-d-back',null,7])assert.equal(CP.parseWing(bad),null,String(bad));assert.equal(CP.wingCommand('Back!'),null);assert.equal(CP.parseCommand('sv1149-w-back'),null,'강화 명령으로 읽히지 않음');assert.equal(CP.parseDeploy('sv1149-w-back'),null,'배치 명령으로 읽히지 않음');assert.ok(CP.wingCommand('back').length<=64);
 const cs=rd('survival-coop-r1149.js');assert.ok(/mpCommand\?\.\(String\(message\.playerId\|\|''\),wg\)/.test(cs)&&/guestForce\(\)/.test(cs),'방장이 손님 돌아가기를 받고, 손님은 같은 지역의 본진↔일기토를 다시 불러옴');
 assert.equal(typeof W.mpPublic,'function');assert.equal(typeof W.guestSync,'function');assert.equal(typeof W.mpCommand,'function');assert.equal(W.mpCommand('p1','back'),false,'일기토가 아니면 돌아가기 명령은 무시');assert.equal(W.mpCommand('p1','nope'),false);assert.equal(W.guestSync({v:9},null,null),false,'엉뚱한 꾸러미는 받지 않음');
 ok('멀티 일기토 지역 이름 표시·돌아가기 명령·연결');}
console.log('R1430 CPU '+n+' checks passed');
