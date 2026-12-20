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
{assert.equal(P.REV_ON,true,'역행판 켜짐');}
// 5. 서쪽 결전 '역행판': 매듭 자리를 미카엘라 세로축으로 뒤집어(반대 방향으로 돎) 놓는다. 본진 M 장 결전(R1010)은 손대지 않는다
{const pts=[{x:10,y:4},{x:14,y:8},{x:10,y:12},{x:6,y:8}],m=J(P.mirrorKnots(pts,10));assert.deepEqual(m,[{x:10,y:4},{x:6,y:8},{x:10,y:12},{x:14,y:8}]);
 {const bad=[{x:NaN,y:1},{x:3}];P.mirrorKnots(bad,10);assert.ok(Number.isNaN(bad[0].x)&&bad[1].x===3&&!('y' in bad[1]),'엉뚱한 자리는 그대로');}/* JSON 은 NaN 을 null 로 바꾸므로 직접 본다 */
 const ws=rd('survival-wings-r1430.js');assert.ok(/mirrorKnots\(/.test(ws.split('function entered')[1]||''),'서쪽 결전에서 매듭을 뒤집음');assert.ok(!/r1508/i.test(rd('survival-michaela-ending-r1010.js')),'R1010 파일은 그대로');
 const V=P.REV_VEIL;assert.ok(V&&/pointer-events:none/.test(V)&&!/blur|drop-shadow/.test(V)&&/rgba\(/.test(V),'장막: 누르기 막지 않음·blur 없음');const a=+(/rgba\([^)]*,\s*([.\d]+)\)/.exec(V)||[])[1];assert.ok(a>0&&a<=.24,'장막 투명도 ≤ .24(카드 추천안 \'조금 더 진하게\', 배경 ≤.35 규칙 안): '+a);ok('서쪽 결전 역행판(매듭 반대 방향·청회색 장막), 본진 결전은 그대로');}
console.log('R1508c CPU 검사 '+n+'개 통과');
