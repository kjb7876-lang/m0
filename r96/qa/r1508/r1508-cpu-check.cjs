// R1508 무한생존 남(사몽의 문 P~S-07 보스 8)·서(역행의 문 RA~RG 7 + 미카엘라 결전) 포탈 보스전 — CPU 검사.
// 사용자 2026-12-20 "남서포탈은 왜 안만들었어" + 기획서 plans/survival-4wing-boss-plan.md 4.1·4.3(동 → 남 → 서 차례로 해금, 서 끝 = 미카엘라 결전 R1010 재사용).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../../client-source'),rd=f=>fs.readFileSync(path.join(dir,f),'utf8');
const store={};const mk=()=>{const g={document:{getElementById:()=>null,createElement:()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},setAttribute(){},querySelector:()=>null}),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){},classList:{add(){},remove(){},toggle(){}}}},localStorage:{getItem:k=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},setInterval:()=>({unref(){}}),addEventListener(){}};g.window=g;return g;};
const g=mk();vm.runInNewContext(rd('survival-r600.js'),g);vm.runInNewContext(rd('survival-wings-r1430.js'),g);
const W=g.__STORYWORLD_SURVIVAL_WINGS_R1430__,P=W.pure;let n=0;const ok=m=>{n++;console.log('ok',n,m);};const J=v=>JSON.parse(JSON.stringify(v));
// 1. 명단: 남 8(P → S-07, 기획서 4.3 순서), 서 RA~RG 7 + 미카엘라 결전(마지막, finale)
assert.ok(Array.isArray(P.SOUTH)&&Array.isArray(P.WEST),'남·서 명단이 있어야 한다');
assert.deepEqual(J(P.SOUTH).map(e=>e.id),['sm1006:P','sm1006:S-01','sm1006:S-02','sm1006:S-03','sm1006:S-04','sm1006:S-05','sm1006:S-06','sm1006:S-07']);
assert.deepEqual(J(P.SOUTH).map(e=>e.name),['코어 아래의 검은 뿌리','봉합부인','순찰자','검은 고리','강재헌','교주의 인장','상대 초인','페르소나']);
assert.deepEqual(J(P.WEST).map(e=>e.id),['sm1006:RA','sm1006:RB','sm1006:RC','sm1006:RD','sm1006:RE','sm1006:RF','sm1006:RG','sm1006:M']);
assert.deepEqual(J(P.WEST).map(e=>e.name),['순찰자','총지배인','재판관','첫 번째 나팔','백색 사수','스토리텔러','일곱 번째 나팔','미카엘라']);
assert.equal(P.WEST[7].finale,true,'서 마지막은 미카엘라 결전(처치 없음)');assert.ok(P.WEST.slice(0,7).every(e=>!e.finale)&&P.SOUTH.every(e=>!e.finale)&&P.EAST.every(e=>!e.finale));
assert.ok(Object.isFrozen(P.SOUTH)&&Object.isFrozen(P.WEST)&&Object.isFrozen(P.SOUTH[0]));ok('남 8·서 7+미카엘라 명단(서사 순서, 얼림)');
// 2. 차례: 동을 다 깨야 남, 남을 다 깨야 서, 서(미카엘라 포함)까지 끝나면 없음. 경계값·엉뚱한 값
const E=P.EAST.length,ch=(a,b,c)=>J(P.chainAt(a,b,c));
assert.deepEqual([ch(0,0,0).side,ch(0,0,0).i,ch(0,0,0).id],['E',0,'dist00']);
assert.deepEqual([ch(E-1,0,0).side,ch(E-1,0,0).i],['E',E-1]);
assert.deepEqual([ch(E,0,0).side,ch(E,0,0).i,ch(E,0,0).id,ch(E,0,0).total],['S',0,'sm1006:P',8]);
assert.deepEqual([ch(E,7,0).side,ch(E,7,0).name],['S','페르소나']);
assert.deepEqual([ch(E,8,0).side,ch(E,8,0).i,ch(E,8,0).id,ch(E,8,0).total],['W',0,'sm1006:RA',8]);
assert.deepEqual([ch(E,8,7).side,ch(E,8,7).id,ch(E,8,7).finale],['W','sm1006:M',true]);
assert.equal(P.chainAt(E,8,8),null,'다 끝나면 열 문 없음');
assert.equal(ch(E-1,5,3).side,'E','동이 남았으면 남·서 기록이 있어도 동부터');
assert.deepEqual([ch(NaN,-3,'x').side,ch(NaN,-3,'x').i],['E',0],'엉뚱한 값은 0 으로');assert.equal(P.chainAt(1e9,1e9,1e9),null);
ok('동 → 남 → 서 차례 해금, 경계·엉뚱한 값');
// 3. 문 정보: 7물결마다 지금 차례 문이 2물결 열림. 명단 끝이면 닫힘
{const pf=(d,wk,a,b,c)=>J(P.portalFor(d,wk,a,b,c));
 assert.deepEqual([pf(7,-1,0,0,0).open,pf(7,-1,0,0,0).side],[true,'E']);
 assert.deepEqual([pf(14,-1,E,0,0).open,pf(14,-1,E,0,0).side,pf(14,-1,E,0,0).name],[true,'S','코어 아래의 검은 뿌리']);
 assert.equal(pf(14,2,E,0,0).open,false,'이긴 창에서는 닫힘');assert.equal(pf(16,-1,E,0,0).open,false,'2물결 뒤 닫힘');assert.equal(pf(6,-1,E,0,0).open,false,'7물결 전 닫힘');
 assert.deepEqual([pf(21,-1,E,8,3).open,pf(21,-1,E,8,3).side,pf(21,-1,E,8,3).name],[true,'W','첫 번째 나팔']);
 assert.equal(pf(21,-1,E,8,8).open,false,'서 끝(미카엘라 뒤)이면 닫힘');assert.equal(pf(21,-1,E,8,8).side,null);
 assert.equal(JSON.stringify(P.portalInfo(7,-1,0,E)),JSON.stringify({open:true,key:1,closesAt:9}),'동 포탈 예전 규칙 그대로');ok('문 정보: 지금 차례 쪽만 열림');}
// 4. 문 생김새: 동 금빛·남 사몽 보라·서 역행 청회색(기획서 3.1) — 같은 그림에 엔진이 받는 필터만(hue-rotate·saturate·brightness)
{const L=P.PORTAL_LOOK;assert.ok(L&&L.E&&L.S&&L.W);assert.equal(L.E.filter,'none');assert.ok(/hue-rotate\(/.test(L.S.filter)&&/saturate\(/.test(L.W.filter),'남 보라·서 청회색');
 for(const k of ['E','S','W']){assert.ok(!/drop-shadow|blur|url\(/.test(L[k].filter),'drop-shadow·blur 금지(Three.js 기록기 Legacy)');assert.equal(typeof L[k].title,'string');}
 assert.deepEqual([L.E.title,L.S.title,L.W.title],['이야기의 문','사몽의 문','역행의 문']);ok('문 이름·색 필터');}
// 5. 멀티 스냅샷: 남·서 진행과 일기토 쪽(방향)을 손님에게. 옛 꾸러미(sx·wx 없음)는 0, 큰 값은 범위 안
{const x={w:{n:30,phase:'rest',left:0,rest:5,done:29,fight:0},nests:P.nestsNew(),idx:E,sIdx:3,wIdx:0,wonKey:4,regionAt:NaN,duel:{idx:3,side:'S',state:'in'},sim:{core:100,mobs:2,w:{n:30}},simP:{coreMax:900}};
 const u=P.mpUnpack(J(P.mpPack(x)));assert.equal(u.idx,E);assert.equal(u.sIdx,3);assert.equal(u.wIdx,0);assert.equal(u.duel.side,'S');assert.equal(u.duel.idx,3);
 const old=P.mpUnpack({v:1,w:[1,0,0,0,0],nd:[0,0,0,0],ix:2,wk:-1});assert.equal(old.sIdx,0);assert.equal(old.wIdx,0);assert.equal(old.idx,2);
 const big=P.mpUnpack({v:1,w:[1,0,0,0,0],nd:[0,0,0,0],ix:999,wk:-1,sx:1e9,wx:-5,d:[999,1,500,0,1],ds:'Q'});assert.ok(big.idx<=E&&big.sIdx===P.SOUTH.length&&big.wIdx===0);assert.equal(big.duel.side,'E','모르는 방향은 동');
 const wd=P.mpUnpack(J(P.mpPack({...x,idx:E,sIdx:8,wIdx:7,duel:{idx:7,side:'W',state:'in'}})));assert.equal(wd.duel.side,'W');assert.equal(wd.duel.idx,7);ok('멀티 꾸러미: 남·서 진행·일기토 방향');}
// 6. 남·서는 이 파일 몫 — 다른 파일이 registerWing 으로 덮지 못함(북 = 무한의 탑만)
assert.equal(W.registerWing('S',{title:'x',ready:()=>true,enter:async()=>{}}),false);assert.equal(W.registerWing('W',{title:'x',ready:()=>true,enter:async()=>{}}),false);assert.equal(W.registerWing('N',{title:'무한의 탑',ready:()=>true,enter:async()=>{}}),true);ok('registerWing: 남·서 거절, 북 허용');
// 7. R600 go: 일기토 id 가 사몽 장(sm1006:키)이면 그 장의 바탕 지역·사몽 명단으로 방을 짓는다
{const src=rd('survival-r600.js');assert.ok(/if\(duel\)\{const DX=extOf\(duel\.id\),did=DX\?DX\.host:duel\.id;return goIn\(i,did,DX,\{id:did,box:duelBoxOf\(did\)\|\|duel\.box\},quiet\);\}/.test(src),'go 의 일기토 길이 사몽 장을 받음');
 const ws=rd('survival-wings-r1430.js');assert.ok(/FINALE\(\)\.begin\(/.test(ws),'서 끝은 R1010 begin 재사용');assert.ok(!/getContext\(\s*['"]webgl/.test(ws),'새 WebGL 문맥 없음');ok('R600 일기토 길·R1010 재사용 연결');}
// 8. 명단 이름은 사몽 원본(samong-r103 EP.boss.name)과 같아야 한다 — 지어낸 이름 없음
{const s=rd('samong-r103.js'),names=[...s.matchAll(/boss:\{name:'([^']+)'/g)].map(m=>m[1]);assert.deepEqual([...P.SOUTH,...P.WEST].map(e=>e.name),names.slice(0,16));ok('남·서 보스 이름 = samong-r103 원본 16명 순서 그대로');}
console.log('R1508 CPU 검사 '+n+'개 통과');
