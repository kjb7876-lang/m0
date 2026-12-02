// R1415 CPU 검사: R1413 배포 뒤에도 사용자 실기기(12-01 23:53Z, u201 꿈·환도·크롬 1601x906)에서 'WebGL context lost' 뒤 'WebGL2 context unavailable' 이 0.25·1·3·7초에 4번 남고
//  그 뒤로는 기록이 없어 ① 실제로 몇 초 만에 돌아왔는지 알 수 없었고 ② 기다리는 동안 화면이 검게 비어 멈춘 것처럼 보였다
//  ③ 크롬은 GPU 프로세스가 연달아 죽으면 다시 뜨기까지 수십 초 넘게 걸릴 수 있는데 R1413 재시도는 약 1분(1·2·4·8·15·30초)에서 끝났다.
//  R1415(three-restore-r1413.js 손질): 복구되면 오류 기록에 '[3D restore] … 초 뒤 복구' 를 남기고, 기다리는 동안 #stage 에 '3D 화면 다시 연결 중' 표시,
//  재시도를 1~4초 간격으로 촘촘히 시작해 약 2분까지 한다(사용자 12-02 00:22Z "5초정도 멈추자 내가 껏어" → 첫 10초 안에 5번 이상 시도). 처음부터 WebGL2 없는 브라우저는 그대로.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(d!==undefined?' '+JSON.stringify(d).slice(0,300):''));};
const P=fs.readFileSync(path.join(R,'runtime-text/dist/phase1.js'),'utf8');
const a=P.indexOf('function createController('),b=P.indexOf('  return controller;\n}',a)+'  return controller;\n}'.length;ok(a>0&&b>a,'phase1 createController 원문을 찾음');
const rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return null;}};
const F='three-restore-r1413.js',SRC=rd('client-source/'+F);ok(!!SRC&&rd('runtime-text/'+F)===SRC,'runtime-text 사본 = client-source');
const yml=rd('../.github/workflows/pages.yml')||'';ok(yml.includes('node r96/qa/r1415/r1415-cpu-check.cjs'),'pages.yml CPU 검사 줄');
const R221=rd('client-source/webgl-fallback-r221.js'),R1228=rd('client-source/three-recover-r1228.js');
function world({gl2=true,stageKids=['game','mini','marks']}={}){
 const timers=[];let clock=0;
 // #stage 자식 순서를 흉내(실제 index.html webglCanvas/disposeOverlay 와 같은 동작: 맨 끝에 붙이고 remove)
 const stage={kids:[],appendChild(el){this.kids=this.kids.filter(k=>k!==el);this.kids.push(el);el.parentNode=this;return el;},insertBefore(el,ref){this.kids=this.kids.filter(k=>k!==el);const i=ref?this.kids.indexOf(ref):-1;if(i<0)this.kids.push(el);else this.kids.splice(i,0,el);el.parentNode=this;return el;},removeChild(el){this.kids=this.kids.filter(k=>k!==el);el.parentNode=null;return el;}};
 const mk=id=>{const el={id,style:{},parentNode:null,remove(){this.parentNode?.removeChild(this);},get nextSibling(){const p=this.parentNode;if(!p)return null;const i=p.kids.indexOf(this);return p.kids[i+1]||null;},get isConnected(){return !!this.parentNode;}};return el;};
 for(const id of stageKids)stage.appendChild(mk(id));
 const ids={};const doc={getElementById:id=>id==='stage'?stage:(stage.kids.find(k=>k.id===id)||null),createElement:(tag)=>{const el=mk('');el.tagName=String(tag).toUpperCase();el.getContext=()=>gl2?{getExtension:()=>null}:null;el.append=()=>{};el.appendChild=()=>{};el.setAttribute=(k,v)=>{el[k]=v;};el.textContent='';return el;},querySelector:()=>null,body:{appendChild(){}}};
 const ls=new Map();
 const logs=[];const win={__STORYWORLD_ERROR_LOG_R1288__:{record:(kind,row)=>logs.push({kind,...row})},document:doc,localStorage:{getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>ls.set(k,String(v))},performance:{now:()=>clock},location:{hostname:'127.0.0.1'}};
 const ctx={window:win,document:doc,localStorage:win.localStorage,performance:win.performance,console,setTimeout:(f,ms)=>{timers.push({f,at:clock+(ms||0)});return timers.length;},clearTimeout(){},Date:{now:()=>clock},Promise,Error,String,Number,Math,Object,Array,JSON,Map,Set,WeakSet,WeakMap,RegExp,MutationObserver:undefined};
 ctx.globalThis=ctx;win.window=win;vm.createContext(ctx);
 const plan={throwNext:0,renders:0,created:0,disposed:0,initFail:0,noGl:0,msg:null};ctx.plan=plan;
 vm.runInContext(`
 class RenderBridge{constructor(read){this.read=read;this.events={rows:[]};}capture(){return this.read();}}
 class LegacyRenderer{constructor(draw){this.drawOriginal=draw;this.frames=0;}render(){this.frames++;this.drawOriginal();}dispose(){}}
 class Projection{}
 class ThreeRenderer{constructor(T,o){if(plan.noGl>0){plan.noGl--;throw Error('WebGL2 context unavailable');}if(plan.initFail>0){plan.initFail--;throw Error('init boom');}plan.created++;this.canvas=o.canvas;this.chunks={inspect:()=>null};this.metrics={report:()=>null};this.commands={inspect:()=>null};}
  supported(){return true;}render(f){plan.renders++;if(plan.throwNext>0){plan.throwNext--;throw Error(plan.msg||'WebGL context lost; return to Legacy and restart safely');}}inspectSpatial(){return null;}clearScene(){}dispose(){plan.disposed++;}}
 ${P.slice(a,b)}
 window.StoryPhase1=Object.freeze({createController});`,ctx);
 vm.runInContext(R221,ctx);vm.runInContext(R1228,ctx);if(SRC)vm.runInContext(SRC,ctx);
 const notices=[];let canvases=0,overlayCanvas=null,legacy=0;
 // index.html 원문과 같은 webglCanvas/disposeOverlay
 const hooks={read:()=>({ready:true}),draw:()=>{legacy++;},captureVisual:()=>[],loadThree:async()=>({}),
  webglCanvas(){if(!overlayCanvas){overlayCanvas=mk('phase1-webgl');overlayCanvas.n=++canvases;stage.appendChild(overlayCanvas);}return overlayCanvas;},
  overlay(){},disposeOverlay(){if(overlayCanvas){overlayCanvas.remove();overlayCanvas=null;}},notice:m=>notices.push(String(m))};
 const c=vm.runInContext('window.StoryPhase1',ctx).createController(hooks,{requested:'three',requiredThree:true});
 const flush=async()=>{for(let k=0;k<20;k++){await Promise.resolve();await new Promise(r=>setImmediate(r));}};
 const advance=async ms=>{const end=clock+ms;while(true){let nx=null;for(const t of timers)if(t&&t.at<=end&&(!nx||t.at<nx.at))nx=t;if(!nx)break;clock=Math.max(clock,nx.at);timers[timers.indexOf(nx)]=null;nx.f();await flush();}clock=end;await flush();};
 const order=()=>stage.kids.map(k=>k.id);
 return {logs,clockNow:()=>clock,c,plan,notices,advance,flush,ctx,stage,mk,order,get canvases(){return canvases;}};}
const wait=w=>w.stage.kids.find(k=>k.id==='webglWaitR1415');
const lose=async(w)=>{w.plan.throwNext=1;w.c.draw();};
(async()=>{
 // 1) 정상: 기다림 표시·복구 기록 없음
 {const w=world();await w.c.initialize();for(let i=0;i<3;i++)w.c.draw();ok(!wait(w)&&!w.logs.some(r=>/restore/.test(r.message||'')),'정상 경로: 기다림 표시·복구 기록 없음');}
 // 2) GPU 재시작 4번 null(사용자 기록과 같은 꼴) → 복구 + 기록에 몇 초 만에 돌아왔는지
 {const w=world();await w.c.initialize();w.c.draw();w.plan.noGl=4;const t0=w.clockNow();await lose(w);
  await w.advance(400);await w.advance(1000);
  const W=wait(w);ok(!!W&&/다시 연결/.test(W.textContent||''),'기다리는 동안 #stage 에 "3D 화면 다시 연결 중" 표시',{kids:w.order()});
  await w.advance(30000);w.c.draw();
  ok(!!w.c.state.three&&!w.c.state.failed,'4번 null 뒤 3D 복귀',{reason:w.c.state.reason});
  ok(!wait(w),'복구되면 기다림 표시 사라짐');
  const rec=w.logs.filter(r=>r.kind==='three'&&/\[3D restore\]/.test(r.message||''));
  ok(rec.length===1&&/\d+(\.\d)?초/.test(rec[0].message)&&/4번/.test(rec[0].message),'오류 기록에 "[3D restore] … 초 뒤 복구 · 실패 4번" 1줄',rec);}
 // 2b) 사용자: 5초쯤 멈추자 껐다 → 문맥 잃은 뒤 10초 안에 다시 시도가 5번 이상(촘촘히), 기다림 표시는 첫 실패 1초 안에
 {const w=world();await w.c.initialize();w.c.draw();w.plan.noGl=999;await lose(w);await w.advance(1000);const shownEarly=!!wait(w);await w.advance(9000);const tried=999-w.plan.noGl;
  ok(shownEarly,'첫 실패 1초 안에 기다림 표시');ok(tried>=5,'문맥 잃은 뒤 10초 안에 5번 이상 다시 시도',{tried});}
 // 3) 경계: 1분 넘게(90초) 돌아오지 않다가 돌아오는 GPU 도 잡음
 {const w=world();await w.c.initialize();w.c.draw();w.plan.noGl=7;await lose(w);await w.advance(5*60000);w.c.draw();
  ok(!!w.c.state.three&&!w.c.state.failed,'7번 null(약 1분 넘게) 뒤에도 3D 복귀',{reason:w.c.state.reason,left:w.plan.noGl});}
 // 4) 경계: 끝내 안 돌아오면 기다림 표시 지우고 예전 안내 1번, 재시도 수 한정
 {const w=world();await w.c.initialize();w.c.draw();w.plan.noGl=999;await lose(w);await w.advance(15*60000);
  const tried=999-w.plan.noGl;ok(w.c.state.failed===true&&w.notices.filter(m=>m.includes('시작하지 못해')).length===1&&!wait(w),'끝내 안 되면 기다림 표시 없이 안내 1번',{tried});
  ok(tried>=8&&tried<=10,'재시도 8~10번(무한 반복 없음)',{tried});
  ok(w.logs.some(r=>/\[3D restore\].*포기/.test(r.message||'')),'포기도 오류 기록에 남김',w.logs.map(r=>r.message).slice(-3));}
 // 5) 회귀: 처음부터 WebGL2 없음은 바로 안내, 기다림 표시 없음
 {const w=world({gl2:false});w.plan.noGl=1;await w.c.initialize();await w.advance(60000);ok(w.c.state.failed===true&&!wait(w),'처음부터 WebGL2 없음: 바로 안내, 기다림 표시 없음');}
 console.log(`${n-bad}/${n} passed`);process.exit(bad?1:0);})();
