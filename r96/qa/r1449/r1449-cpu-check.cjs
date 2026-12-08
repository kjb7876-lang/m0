// R1449 CPU 검사(GPU 끊김 근본 원인 조사 — 블랙박스·새로고침 단추·밀려난 테두리 그림 놓기).
//  A. three-restore-r1413.js: 문맥 다시 만들기가 실패할 때 브라우저 상태 글을 읽어 기록에 붙이고, 막힘(blocked)이면 곧바로·그 밖에는 6초 뒤부터 새로고침 단추.
//     짧은 끊김(6초 안 복귀)에는 단추 없음. 돌아오면 표시·단추가 함께 사라짐. 처음부터 WebGL2 없는 브라우저는 그대로.
//  B. combat-read-r409.js: 캐시에서 밀려난 캔버스는 __swDead 표시 → 3초 뒤 크기 0. 캐시에 남은 것은 건드리지 않음.
//  C. world-retro-r89.js: __swDead 그림은 '주인이 놓은 그림'으로 보고 대기 없이 버림.
//  문맥 흉내 틀은 r1415-cpu-check.cjs 의 world() 를 그대로 가져다 쓴다(같은 phase1 원문·R221·R1228 사슬).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(d!==undefined?' '+JSON.stringify(d).slice(0,300):''));};
const rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return null;}};
for(const f of ['three-restore-r1413.js','combat-read-r409.js','world-retro-r89.js'])ok(!!rd('client-source/'+f)&&rd('runtime-text/'+f)===rd('client-source/'+f),'runtime-text 사본 = client-source · '+f);
ok((rd('../.github/workflows/pages.yml')||'').includes('node r96/qa/r1449/r1449-cpu-check.cjs'),'pages.yml CPU 검사 줄');
// ---- A ----
const H=rd('qa/r1415/r1415-cpu-check.cjs')||'';const i0=H.indexOf('const P=fs.readFileSync'),i1=H.indexOf('const wait=w=>');ok(i0>0&&i1>i0,'r1415 검사 틀을 찾음');
// 틀 손질(검사 쪽만): 만든 요소가 자식을 기억하게 하고, 캔버스가 '만들기 실패 까닭'을 알릴 수 있게 한다
let src=H.slice(i0,i1).replace(/ok\(/g,'(()=>{})(').replace("el.appendChild=()=>{};","el.kidsX=[];el.appendChild=k=>{el.kidsX.push(k);k.parentNode=el;return k;};el.listeners={};el.addEventListener=(t,f)=>{el.listeners[t]=f;};");
src=src.replace("el.getContext=()=>gl2?{getExtension:()=>null}:null;","el.getContext=()=>{if(world.status!=null){el.listeners.webglcontextcreationerror?.({statusMessage:world.status});return null;}return gl2?{getExtension:()=>null}:null;};");
const world=new Function('fs','path','vm','R','console','setImmediate',src+';return world;')(fs,path,vm,R,console,setImmediate);
const waitBox=w=>w.stage.kids.find(k=>k.id==='webglWaitR1415'),btn=w=>(waitBox(w)?.kidsX||[]).find(k=>k.id==='webglReloadR1449');
const lose=async w=>{w.plan.throwNext=1;w.c.draw();};
(async()=>{
 {world.status=null;const w=world();await w.c.initialize();for(let i=0;i<3;i++)w.c.draw();ok(!waitBox(w),'정상 경로: 기다림 표시·단추 없음');}
 // 막힘: 첫 실패(1초 안)에 단추, 기록에 상태 글
 {world.status=null;const w=world();await w.c.initialize();w.c.draw();w.plan.noGl=5;await lose(w);/* 실제 순서대로: 잃는 순간의 R221 확인(첫 결과 기억)은 지나고, 그 뒤 만들기가 막힘 */world.status='Web page caused context loss and was blocked';await w.advance(1000);
  const b=btn(w);ok(!!b&&/새로고침/.test(b.textContent||'')&&b.style.pointerEvents==='auto'&&typeof b.onclick==='function','막힘 상태 글이면 1초 안에 새로고침 단추(누를 수 있음)',{box:!!waitBox(w),btn:!!b});
  let reloaded=0;w.ctx.location={reload:()=>{reloaded++;}};w.ctx.window.location=w.ctx.location;try{b&&b.onclick();}catch(_){}ok(reloaded===1,'단추를 누르면 새로고침 1번',{reloaded});
  world.status=null;await w.advance(60000);w.c.draw();
  ok(!!w.c.state.three&&!w.c.state.failed&&!waitBox(w),'돌아오면 표시·단추 사라짐');
  const rec=w.logs.filter(r=>/\[3D restore\]/.test(r.message||''));ok(rec.length===1&&/상태: Web page caused context loss and was blocked/.test(rec[0].message),'복구 기록에 상태 글',rec.map(r=>r.message));}
 // 상태 글 없음: 6초 전에는 단추 없음, 6초 넘으면 단추
 {world.status=null;const w=world();await w.c.initialize();w.c.draw();w.plan.noGl=999;await lose(w);await w.advance(5000);const early=!!btn(w),box=!!waitBox(w);await w.advance(5000);
  ok(box&&!early,'상태 글 없이 5초: 기다림 표시만, 단추 없음',{box,early});ok(!!btn(w),'10초: 새로고침 단추');
  await w.advance(15*60000);ok(w.c.state.failed===true&&!waitBox(w),'끝내 안 되면 표시·단추 지우고 예전 안내');}
 // 경계: 3초 만에 돌아오면 단추가 뜬 적 없음
 {world.status=null;const w=world();await w.c.initialize();w.c.draw();w.plan.noGl=2;await lose(w);let seen=false;for(let k=0;k<20;k++){await w.advance(250);seen=seen||!!btn(w);}w.c.draw();
  ok(!!w.c.state.three&&!seen,'짧은 끊김(실패 2번)에는 단추 없음',{seen});
  const ins=w.ctx.window.__STORYWORLD_THREE_RESTORE_R1413__.inspect();ok(ins.errors===0&&ins.reloadShown===0,'오류 0·단추 횟수 0',{errors:ins.errors,lastError:ins.lastError});}
 // 회귀: 처음부터 WebGL2 없음
 {world.status=null;const w=world({gl2:false});w.plan.noGl=1;await w.c.initialize();await w.advance(60000);ok(w.c.state.failed===true&&!waitBox(w),'처음부터 WebGL2 없음: 바로 안내, 표시·단추 없음');}
 // ---- B ----
 const S409=rd('client-source/combat-read-r409.js')||'';const g0=S409.indexOf('const GRAVE_MS='),g1=S409.indexOf('try{setInterval(reap,GRAVE_MS);}');
 ok(g0>0&&g1>g0,'R409 밀려난 그림 놓기 코드가 있음');
 ok((S409.match(/cache\.delete\(k\);cachePx-=old\.canvas\.width\*old\.canvas\.height;bury\(old\.canvas\);/g)||[]).length===2,'캐시 밀어내기 두 곳 모두 bury()');
 {let clock=0;const stats={},f=new Function('performance','stats','fail',S409.slice(g0,g1)+';return {bury,reap,grave,GRAVE_MS};')({now:()=>clock},stats,()=>{stats.errors=(stats.errors||0)+1;});
  const a={width:300,height:200},b={width:100,height:100},keep={width:50,height:50};f.bury(a);clock=1000;f.bury(b);f.bury(a);/* 두 번 묻어도 한 번 */
  ok(a.__swDead===true&&b.__swDead===true&&a.width===300&&f.grave.length===2,'밀려나면 표시만(그 장면에서 아직 그릴 수 있어 크기는 그대로)',{grave:f.grave.length});
  clock=f.GRAVE_MS-1;f.reap();ok(a.width===300,'3초 전에는 크기 그대로');
  clock=f.GRAVE_MS;f.reap();ok(a.width===0&&a.height===0&&b.width===100,'3초 뒤 크기 0(먼저 밀려난 것부터)');
  clock=1000+f.GRAVE_MS;f.reap();ok(b.width===0&&f.grave.length===0&&keep.width===50&&!keep.__swDead&&!stats.errors,'나머지도 차례로 0, 캐시에 남은 그림은 그대로, 오류 0',stats);}
 // ---- C ----
 const S89=rd('client-source/world-retro-r89.js')||'';const r0=S89.indexOf('const released=image=>'),r1=S89.indexOf('function sweep(',r0);ok(r0>0&&r1>r0,'R89 released() 를 찾음');
 {const released=new Function('HTMLImageElement',S89.slice(r0,r1)+';return released;')(function(){});
  ok(released({__swDead:true,width:10,height:10})===true,'밀려난 캔버스는 놓은 그림으로 봄');ok(released({width:10,height:10})===false&&released(null)===false,'보통 캔버스·빈 값은 그대로(대기 캐시 유지)');}
 console.log(`${n-bad}/${n} passed`);process.exit(bad?1:0);})();
