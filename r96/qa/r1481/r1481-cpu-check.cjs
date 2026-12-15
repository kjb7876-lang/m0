// R1481 CPU 검사: 3D 환도가 급히 방향을 바꾼(±90°·180°) 뒤 멈추며 바로 공격할 때 몸 방향이 한 프레임에 튀지 않는지.
//  원인(재생 실측, replay.cjs): 걷는 동안 R1310 이 몸을 묶음 방향(R1314)과 다르게 돌려 그린다(보행 자세 보정, 급반전 직후 -42°~-59°).
//   공격이 시작된 프레임에 R1310 이 보행 상태를 끊으면서 이 보정이 한 번에 0 이 된다 → R1314 가 그 프레임에 돈 각도에 보정 전체가 더해져 보인다.
//  기대: 보정은 그 프레임에 사라지지 않고 짧게 풀린다(공격 조준인 R1314 묶음 방향·판정·이동은 그대로). 끄면 예전과 같다. 발 밀림·골반 출렁임은 나빠지지 않는다.
//  먼저 python3 scripts/build-r96.py 로 site 를 만든 뒤: node r96/qa/r1481/r1481-cpu-check.cjs
'use strict';
const fs=require('node:fs'),path=require('node:path');
const R=require('./replay.cjs'),ROOT=R.ROOT;
const REAL=path.join(ROOT,'r96/client-source/hero-walk-3d-r1310.js'),SRC=process.env.R1481_SRC||REAL; // R1481_SRC: 고치기 전 파일로 실패를 다시 볼 때
let fail=0;const ok=(c,m,x)=>{console.log((c?'ok  ':'FAIL')+' '+m+(x!==undefined?' '+JSON.stringify(x):''));if(!c)fail++;};
const f1=x=>+x.toFixed(2);
(async()=>{
 const B=await R.boot(SRC),W=B.W,sw=typeof W.turnHold==='function';
 ok(sw,'끄기 스위치 turnHold(on) 있음');
 const set=v=>{if(sw)W.turnHold(v);};
 const tag=c=>`${c.fps}fps ${c.turn>0?'+':''}${c.turn}° ${Math.round(c.hold*1000)}ms 조준 ${c.aim}°`;
 const table=[];let worstJump=0,worstDrop=0;
 for(const base of R.CASES)for(const aim of [40,0]){
  const c={...base,aim,id:'hwando'};
  set(true);const on=R.measure(await R.replay(B,c));
  let off=null;if(sw){set(false);off=R.measure(await R.replay(B,c));set(true);}
  // ① 공격 첫 프레임에 몸이 묶음(R1314)이 돈 것보다 크게 돌지 않는다: 보행 자세 보정이 한 번에 사라져 더해지면 실패(여유 = 보정의 20% + 1°).
  //    묶음이 몸 쪽으로 돌아오는 장면에서는 보정이 빨리 줄어도 된다(몸은 그만큼 덜 돈다).
  const drop=Math.abs(R.wrap((on.offsetAfter-on.offsetBefore)/R.DEG))*R.DEG,lim=.2*Math.abs(on.offsetBefore)+1;
  ok(on.moved===0,'자리 그대로(공격 첫 프레임 XZ 변화 0): '+tag(c));
  ok(on.jump<=on.group+lim,'① 몸이 묶음보다 크게 튀지 않음: '+tag(c),{몸튐:f1(on.jump),묶음:f1(on.group),보정전:f1(on.offsetBefore),보정후:f1(on.offsetAfter),허용:f1(on.group+lim)});
  ok(on.settle<.5,'② 끝나면 몸 방향 = 묶음 방향(조준 그대로): '+tag(c),{남은각:f1(on.settle)});
  ok(on.minGap>-2,'③ 발이 바닥 아래로 안 감: '+tag(c),{mm:f1(on.minGap)});
  worstJump=Math.max(worstJump,on.jump);worstDrop=Math.max(worstDrop,drop);
  if(off){
   // ④ 끈 것(예전 동작)보다 나빠지지 않음: 몸 튐, 창 안 프레임당 최대 회전, 발 움직임(조건 없는 프레임당 최대·디딘 발의 몸 기준 잔차), 골반 출렁임.
   //  '세 프레임 내내 닿은 정점' 월드 밀림(slide)은 판정에 쓰지 않고 표에만 남긴다: 예전의 한 프레임 순간 회전은 닿은 정점 조건에 안 걸리는 프레임에서
   //  일어나 이 값에 안 잡히고, 회전을 여러 프레임에 나누면 잡힌다(30fps 180° 100ms 에서 54.6→88.5mm 로 커져 보임). docs/hwando-turn-attack-r1481.md 참고.
   ok(on.jump<=off.jump+.01,'④ 몸 튐 안 나빠짐: '+tag(c),{전:f1(off.jump),후:f1(on.jump)});
   ok(on.turnMax<=off.turnMax+.01,'④ 프레임당 최대 회전 안 나빠짐: '+tag(c),{전:f1(off.turnMax),후:f1(on.turnMax)});
   ok(on.footStep<=off.footStep+1,'④ 발 움직임(월드, 프레임당 최대) 안 나빠짐: '+tag(c),{전mm:f1(off.footStep),후mm:f1(on.footStep)});
   ok(on.footPath<=off.footPath*1.02+5,'④ 발이 움직인 거리 합 안 늘어남(2% 안): '+tag(c),{전mm:f1(off.footPath),후mm:f1(on.footPath)});
   ok(on.body<=off.body+1,'④ 발 잔차(몸 기준) 안 나빠짐: '+tag(c),{전mm:f1(off.body),후mm:f1(on.body)});
   ok(on.bob<=off.bob+.5,'④ 골반 출렁임 안 나빠짐: '+tag(c),{전mm:f1(off.bob),후mm:f1(on.bob)});
   ok(on.group===off.group,'⑤ 묶음 방향(R1314 조준)은 그대로: '+tag(c));
   table.push({...c,before:off,after:on});
  }
 }
 // 끄면 예전 그대로(보정이 한 프레임에 0)
 if(sw){set(false);const m=R.measure(await R.replay(B,{id:'hwando',fps:30,turn:180,hold:.033,aim:40}));set(true);
  ok(Math.abs(m.offsetAfter)<1e-6&&m.jump>90,'⑥ 끄면 예전 동작(한 프레임 튐)',{몸튐:f1(m.jump)});
  ok(W.inspect().turnHold===true,'⑥ 점검 값 turnHold');}
 // 다른 영웅(같은 길을 타는 4명 + 걸으며 시전하는 5명): 켜도 나빠지지 않는다
 if(sw)for(const id of ['slayer','ego','lauren','michaela','hunter','gunner','persona','seoha','neon']){
  let bad=0,best=0;
  for(const base of R.CASES){const c={...base,aim:40,id};set(true);const on=R.measure(await R.replay(B,c));set(false);const off=R.measure(await R.replay(B,c));set(true);
   if(!(on.jump<=off.jump+.01&&on.turnMax<=off.turnMax+.01&&on.footStep<=off.footStep+1&&on.body<=off.body+1&&on.bob<=off.bob+.5&&on.minGap>-2&&on.settle<.5))bad++;
   best=Math.max(best,off.jump-on.jump);}
  ok(bad===0,'⑦ '+id+' 12장면 안 나빠짐',{줄어든몸튐최대:f1(best)});
 }
 // 연결: 사본·잠긴 파일
 const code=fs.readFileSync(REAL,'utf8');
 ok(fs.readFileSync(path.join(ROOT,'r96/runtime-text/hero-walk-3d-r1310.js'),'utf8')===code,'runtime-text 사본 같음');
 ok(fs.readFileSync(path.join(R.SITE,'hero-walk-3d-r1310.js'),'utf8')===code,'빌드 결과 사본 같음');
 ok(/storyworld\.r1481\.turnhold/.test(code),'끄기 열쇠 storyworld.r1481.turnhold');
 ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1481/r1481-cpu-check.cjs'),'CI 줄');
 if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(table));
 console.log('검사한 R1310:',path.relative(ROOT,SRC),'· 최대 몸 튐',f1(worstJump),'° · 한 프레임에 줄어든 보정 최대',f1(worstDrop),'°');
 console.log(fail?`RESULT FAIL ${fail}`:'RESULT PASS');process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);console.log('RESULT FAIL (예외)');process.exitCode=1;});
