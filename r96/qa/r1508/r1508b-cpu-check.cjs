// R1508b 무한생존 남·서 문을 더 일찍(스토리상 문제없게) + 두 엔딩 길을 다르게 연출 — CPU 검사.
// 사용자 2026-12-20 11:16Z "1. 조금더 일찍 열리게 하지만 스토리상으로는 문제없게 2. 두갈래 그대로 인데 조금 다르게 연출 살짝 각색해서".
//  규칙: 사몽·역행 보스 문은 그 장이 꿈꾸는 원래 이야기(그 장의 바탕 지역 + 보스 기증 지역)의 동쪽 보스를 이미 깬 뒤에만 열린다(명단 안에서 늦어지지 않게 단조 증가).
//  서는 남을 다 깬 뒤, 미카엘라(엔딩)는 동쪽 29명을 다 깬 뒤. 본진 M 장 결전은 예전 그대로, 서쪽 문 결전은 '역행판'(매듭이 반대 방향으로 놓임·청회색 장막).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../../client-source'),rd=f=>fs.readFileSync(path.join(dir,f),'utf8');
const mk=()=>{const g={document:{getElementById:()=>null,createElement:()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},setAttribute(){},querySelector:()=>null}),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){},classList:{add(){},remove(){},toggle(){}}}},localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>({unref(){}}),addEventListener(){}};g.window=g;return g;};
const g=mk();vm.runInNewContext(rd('survival-r600.js'),g);vm.runInNewContext(rd('survival-wings-r1430.js'),g);
const W=g.__STORYWORLD_SURVIVAL_WINGS_R1430__,P=W.pure;let n=0;const ok=m=>{n++;console.log('ok',n,m);};const J=v=>JSON.parse(JSON.stringify(v));
const E=P.EAST.length,eix=id=>P.EAST.findIndex(e=>e.id===id);
// 1. 해금 표 = samong-r103 원본(장의 host·보스 donor 지역)에서 같은 규칙으로 뽑은 값
{const src=rd('samong-r103.js'),host={},donor={};for(const m of src.matchAll(/key:'([^']+)',title:'[^']*',chapter:'[^']*',text:\[[^\]]*\],host:'([^']+)'/g))host[m[1]]=m[2];
 const keys=Object.keys(host),bosses=[...src.matchAll(/boss:\{name:'[^']+',donor:\['([^']+)'/g)].map(m=>m[1]);keys.forEach((k,i)=>donor[k]=bosses[i]);
 const derive=list=>{let run=0;return list.map(e=>{run=Math.max(run,1+Math.max(eix(host[e.key]),eix(donor[e.key])));return run;});};
 const ds=derive(J(P.SOUTH)),dw=derive(J(P.WEST));/* vm 쪽 배열은 원형이 달라 strict 비교가 어긋난다 → 이쪽 배열로 */dw[dw.length-1]=E;/* 엔딩은 동쪽을 모두 지난 뒤 */
 assert.deepEqual(J(P.SOUTH).map(e=>e.need),ds,'남 해금 표');assert.deepEqual(J(P.WEST).map(e=>e.need),dw,'서 해금 표');
 assert.equal(P.SOUTH[0].need,1,'P(코어 아래의 검은 뿌리)는 뿌리의 문지기 뒤 바로');assert.ok(P.SOUTH[0].need<E&&P.SOUTH[1].need<E,'남은 동쪽을 다 깨기 전에 열린다(더 일찍)');assert.equal(P.WEST[7].need,E,'미카엘라는 동쪽 29명 뒤');
 for(const L of [P.SOUTH,P.WEST])for(let i=1;i<L.length;i++)assert.ok(L[i].need>=L[i-1].need,'단조');ok('해금 표 = 원본 host·donor 규칙(단조, 엔딩은 맨 뒤) '+JSON.stringify([ds,dw]));}
// 2. 열리는 쪽: 조건을 채운 쪽은 같은 창에 함께 열림. 경계값
{const so=(d,wk,a,b,c)=>J(P.sidesOpen(d,wk,a,b,c)).filter(s=>s.open).map(s=>s.side).join('');
 assert.equal(so(7,-1,0,0,0),'E','첫 보스 전에는 동만');assert.equal(so(7,-1,1,0,0),'ES','뿌리의 문지기 뒤엔 사몽의 문도');
 assert.equal(so(7,-1,7,1,0),'E','봉합부인(S-01)은 서윤(ep1b05) 전엔 안 열림');assert.equal(so(7,-1,8,1,0),'ES');
 assert.equal(so(7,-1,E,7,0),'S','남이 남았으면 서는 닫힘');assert.equal(so(7,-1,26,8,3),'E','첫 번째 나팔(RD)은 네트워크 합창체(cult02) 전엔 안 열림');assert.equal(so(7,-1,27,8,3),'EW');
 assert.equal(so(7,-1,28,8,7),'E','미카엘라는 동쪽을 다 깨기 전엔 안 열림');assert.equal(so(7,-1,E,8,7),'W');assert.equal(so(7,-1,E,8,8),'');
 assert.equal(so(6,-1,1,0,0),'','7물결 전엔 닫힘');assert.equal(so(9,-1,1,0,0),'','2물결 뒤 닫힘');
 assert.equal(so(7,{E:1,S:-1,W:-1},1,0,0),'S','동에서 이긴 창이어도 남은 따로 열림');assert.equal(so(7,{E:-1,S:1,W:-1},1,0,0),'E');assert.equal(so(7,1,1,0,0),'','숫자 하나면 모두에 적용(예전 꼴)');
 assert.equal(so(NaN,'x',-5,1e9,null),'','엉뚱한 값');ok('동·남·서가 조건 따라 같은 창에 함께 열림, 쪽마다 이긴 창 따로');}
// 3. 대표 문(안내·state.portal)은 예전처럼 차례가 남은 첫 쪽(동 → 남 → 서) — 동을 이긴 창에는 동 문이 '닫힘'으로 남고(R1430 검사 약속), 남 문은 sidesOpen 으로 따로 열림
{assert.equal(J(P.portalFor(7,-1,1,0,0)).side,'E');assert.equal(J(P.portalFor(7,-1,1,0,0)).open,true);const c=J(P.portalFor(7,{E:1,S:-1,W:-1},1,0,0));assert.equal(c.side,'E');assert.equal(c.open,false);assert.equal(J(P.portalFor(7,-1,E,0,0)).side,'S');ok('대표 문 = 차례가 남은 첫 쪽, 열림은 그 쪽 이긴 창 기준');}
// 4. 멀티 꾸러미: 쪽마다 이긴 창
{const x={w:{n:8,phase:'rest',left:0,rest:5,done:7,fight:0},nests:P.nestsNew(),idx:3,sIdx:1,wIdx:0,wonKey:1,wonS:2,wonW:-1,regionAt:NaN,duel:null};const u=P.mpUnpack(J(P.mpPack(x)));
 assert.equal(u.wonKey,1);assert.equal(u.wonS,2);assert.equal(u.wonW,-1);const old=P.mpUnpack({v:1,w:[1,0,0,0,0],nd:[0,0,0,0],ix:2,wk:3});assert.equal(old.wonS,-1);assert.equal(old.wonW,-1);ok('멀티 꾸러미 wks(옛 꾸러미는 -1)');}
// 5. 서쪽 결전 '역행판': 매듭 자리를 미카엘라 세로축으로 뒤집어(반대 방향으로 돎) 놓는다. 본진 M 장 결전(R1010)은 손대지 않는다
{const pts=[{x:10,y:4},{x:14,y:8},{x:10,y:12},{x:6,y:8}],m=J(P.mirrorKnots(pts,10));assert.deepEqual(m,[{x:10,y:4},{x:6,y:8},{x:10,y:12},{x:14,y:8}]);
 {const bad=[{x:NaN,y:1},{x:3}];P.mirrorKnots(bad,10);assert.ok(Number.isNaN(bad[0].x)&&bad[1].x===3&&!('y' in bad[1]),'엉뚱한 자리는 그대로');}/* JSON 은 NaN 을 null 로 바꾸므로 직접 본다 */
 const ws=rd('survival-wings-r1430.js');assert.ok(/mirrorKnots\(/.test(ws.split('function entered')[1]||''),'서쪽 결전에서 매듭을 뒤집음');assert.ok(!/r1508/i.test(rd('survival-michaela-ending-r1010.js')),'R1010 파일은 그대로');
 const V=P.REV_VEIL;assert.ok(V&&/pointer-events:none/.test(V)&&!/blur|drop-shadow/.test(V)&&/rgba\(/.test(V),'장막: 누르기 막지 않음·blur 없음');const a=+(/rgba\([^)]*,\s*([.\d]+)\)/.exec(V)||[])[1];assert.ok(a>0&&a<=.24,'장막 투명도 ≤ .24(카드 추천안 \'조금 더 진하게\', 배경 ≤.35 규칙 안): '+a);ok('서쪽 결전 역행판(매듭 반대 방향·청회색 장막), 본진 결전은 그대로');}
console.log('R1508b CPU 검사 '+n+'개 통과');
