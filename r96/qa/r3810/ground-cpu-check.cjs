// R3810 땅을 걷는 새 3D 몹은 떠다니지 않는다: 바탕 그림이 유령 그림이라 R100·R109 가 몸 높이의 13% 를 띄우고 R206 이 발밑 그림자를 빼던 것(마네킹·순찰자).
//  ① 표의 ground:true 와 grounded() ② R208 이 그리는 동안만 높이를 막고 되돌린다 ③ R206 이 땅 몹으로 본다 ④ 진짜 유령·날짐승은 그대로 뜬다 ⑤ 3D 를 끄거나 판정이 던져도 예전대로 ⑥ 모델의 가장 낮은 점(늘어진 철퇴)이 아니라 모델의 바닥(높이 0)에 맞춰 세운다
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),D=path.join(__dirname,'../../client-source/');let n=0,bad=0;const ok=(c,m)=>{if(c)n++;else{bad++;process.exitCode=1;console.log('FAIL '+m);}};
const src=f=>fs.readFileSync(D+f,'utf8'),hf=src('mob-3d-hf-r1410.js');
for(const k of ['relief205','samSunPatrol'])ok(new RegExp('^ '+k+':\\{[^\\n]*\\bground:true\\b','m').test(hf),'① '+k+' 는 땅에 선다');
ok(!/^ glassWraith\w*:\{[^\n]*\bground:true\b/m.test(hf),'① 유리 망령은 그대로 뜬다');
const m=/grounded:(e=>[^\n]*?),(?=\w+[:,])/.exec(hf);ok(!!m,'① grounded 를 내놓는다');
if(m){const f=on=>vm.runInNewContext('('+m[1]+')',{active:()=>on,NEW3D:{a:{ground:true},b:{}},memo:new Map([['1','a'],['2','b'],['3','']]),String});const g=f(true);ok(g({id:1})===true&&g({id:2})===false&&g({id:3})===false&&g({id:9})===false&&g(null)===false,'① grounded 판정');ok(f(false)({id:1})===false,'⑤ 3D 를 끄면 예전대로');}
{const g=/const floorLift=(\(id,minY\)=>[^;\n]*);/.exec(hf);ok(!!g&&/model\.position\.y=floorLift\(kindId,k\.minY\)/.test(hf),'⑥ 세우는 높이를 floorLift 로 정한다');
 if(g){const f=vm.runInNewContext('('+g[1]+')',{NEW3D:{a:{ground:true},b:{}}});ok(f('a',-.21)===0,'⑥ 땅 몹: 늘어뜨린 무기가 발보다 낮아도 발이 땅에(순찰자 .21 m 뜨던 것)');ok(f('b',-.21)===.21&&f('b',0)===0&&f('없음',-.1)===.1,'⑥ 다른 몹은 예전대로');}}
function world(api){const seen=[],w={window:{__STORYWORLD_MOB3D_R1410__:api,__STORYWORLD_POLISH_R100__:{artOf:e=>e.fly?{fly:1}:null}},localStorage:{getItem:()=>null,setItem(){}},console,Number,setTimeout:()=>0,fetch:()=>new Promise(()=>{}),drawEnemy(e){seen.push(e.visualLiftPx);if(e.boom)throw Error('x');},shadow(){}};
 vm.createContext(w);vm.runInContext(src('mob-ground-r206.js'),w);vm.runInContext(src('story-mobs-r208.js'),w);return {seen,draw:e=>vm.runInContext('drawEnemy',w)(e),floating:w.window.__STORYWORLD_MOB_GROUND_R206__.floating};}
{const w=world({grounded:e=>e.id===1}),a={id:1,hp:5,fly:1,name:'검은 태양의 학교 순찰자'},b={id:2,hp:5,fly:1,name:'유리 망령'},c={id:3,hp:5,name:'병사'};
 for(const e of [a,b,c])w.draw(e);ok(w.seen[0]>0&&w.seen[0]<=.5,'② 땅 몹은 띄우기를 막는다 '+w.seen[0]);ok(w.seen[1]===undefined&&w.seen[2]===undefined,'④ 다른 몹은 손대지 않는다');ok(!('visualLiftPx' in a),'② 그린 뒤 되돌린다');
 const h={id:1,hp:5,visualLiftPx:7};w.draw(h);ok(h.visualLiftPx===7,'② 원래 값이 있으면 그 값으로');const x={id:1,hp:5,boom:1};try{w.draw(x);}catch(_){}ok(!('visualLiftPx' in x),'② 그리다 던져도 되돌린다');
 const d={id:1,hp:0};w.draw(d);ok(w.seen.at(-1)===undefined,'② 죽은 몹은 손대지 않는다');
 ok(w.floating(a)===false,'③ 땅 몹');ok(w.floating(b)===true,'④ 유령은 뜬다');ok(w.floating({id:2,hp:5,visualLiftPx:9})===true,'④ 띄운 몹은 뜬다');}
for(const api of [undefined,{},{grounded(){throw Error('x');}}]){const w=world(api),a={id:1,hp:5,fly:1};w.draw(a);ok(w.seen[0]===undefined&&w.floating(a)===true,'⑤ 판정이 없으면 예전대로');}
console.log(bad?'R3810 땅에 서기 FAIL '+bad:'R3810 땅에 서기 PASS '+n);
