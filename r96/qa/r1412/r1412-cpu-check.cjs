// R1412 CPU 검사: 플레이 중 GPU 연결(WebGL 문맥)을 잃은 뒤의 복구.
//  사용자 2026-12-01 14:40Z "영웅들 무기 없어지고 맵도 바뀐거같은데" → 15:02Z 스크린샷 "3D 화면을 시작하지 못했습니다 · WebGL2 context unavailable"
//  (허리가 끊어진 고가도로 9/26, 환도 Lv.77, PC 크롬 — 같은 판에서 이미 3D 로 77레벨까지 놀았음).
//  재현(헤드리스): WEBGL_lose_context 로 문맥을 끊으면 R1228 이 새 캔버스로 3D 를 다시 만드는데
//   ① 새 캔버스가 #stage 맨 끝에 붙어 전투 HUD·분위기(R100)·시야 원뿔 같은 덧캔버스 위로 올라감(화면이 달라 보임)
//   ② GPU 가 다시 뜨는 동안(크롬 GPU 프로세스 재시작 약 1초) getContext('webgl2') 가 null → 'WebGL2 context unavailable'
//      → R1228 은 "WebGL2 자체가 없음"으로 보고 다시 시도하지 않음 → R221 안내로 영구 정지.
//   ③ 3D 무기 GLB 를 한 번 못 받으면(Pages 일시 503) 그 판 내내 다시 받지 않음(R1313 failed 영구).
//  R1412 three-restore-r1412.js 가 ①② 를, hero-weapons-3d-r1313.js 의 재시도가 ③ 을 고친다. 실제 phase1 createController 원문 + R221 + R1228 위에서 돈다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(d!==undefined?' '+JSON.stringify(d).slice(0,300):''));};
const P=fs.readFileSync(path.join(R,'runtime-text/dist/phase1.js'),'utf8');
const a=P.indexOf('function createController('),b=P.indexOf('  return controller;\n}',a)+'  return controller;\n}'.length;ok(a>0&&b>a,'phase1 createController 원문을 찾음');
const rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return null;}};
const F='three-restore-r1412.js',SRC=rd('client-source/'+F);ok(!!SRC,F+' 있음');ok(!!SRC&&rd('runtime-text/'+F)===SRC,'runtime-text 사본 = client-source');
const HTML=rd('runtime-text/index.html');const tag='<script src="./'+F+'"></script>';
const iR=HTML.indexOf('<script src="./three-recover-r1228.js"></script>'),iN=HTML.indexOf(tag);
ok(iN>iR&&iR>0&&HTML.split(tag).length===2&&iN<HTML.indexOf('const controller=api.createController('),'index.html: R1228 뒤·컨트롤러 만들기 전에 1번',{iR,iN});
const ver=rd('../scripts/verify-r96-public.py')||'';ok(ver.includes("'"+F+"'"),'공개 확인 목록에 있음');
const man=JSON.parse(rd('runtime-manifest.json')||'{"files":[]}');ok(man.files.some(v=>v.path===F),'runtime-manifest 에 있음');
const yml=rd('../.github/workflows/pages.yml')||'';ok(yml.includes('node r96/qa/r1412/r1412-cpu-check.cjs'),'pages.yml CPU 검사 줄');
const R221=rd('client-source/webgl-fallback-r221.js'),R1228=rd('client-source/three-recover-r1228.js');

function world({gl2=true,stageKids=['game','mini','marks']}={}){
 const timers=[];let clock=0;
 // #stage 자식 순서를 흉내(실제 index.html webglCanvas/disposeOverlay 와 같은 동작: 맨 끝에 붙이고 remove)
 const stage={kids:[],appendChild(el){this.kids=this.kids.filter(k=>k!==el);this.kids.push(el);el.parentNode=this;return el;},insertBefore(el,ref){this.kids=this.kids.filter(k=>k!==el);const i=ref?this.kids.indexOf(ref):-1;if(i<0)this.kids.push(el);else this.kids.splice(i,0,el);el.parentNode=this;return el;},removeChild(el){this.kids=this.kids.filter(k=>k!==el);el.parentNode=null;return el;}};
 const mk=id=>{const el={id,style:{},parentNode:null,remove(){this.parentNode?.removeChild(this);},get nextSibling(){const p=this.parentNode;if(!p)return null;const i=p.kids.indexOf(this);return p.kids[i+1]||null;},get isConnected(){return !!this.parentNode;}};return el;};
 for(const id of stageKids)stage.appendChild(mk(id));
 const ids={};const doc={getElementById:id=>id==='stage'?stage:(stage.kids.find(k=>k.id===id)||ids[id]||null),createElement:()=>({getContext:()=>gl2?{getExtension:()=>null}:null,style:{},append(){},appendChild(){},setAttribute(){},remove(){}}),querySelector:()=>null,body:{appendChild(){}}};
 const ls=new Map();
 const win={document:doc,localStorage:{getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>ls.set(k,String(v))},performance:{now:()=>clock},location:{hostname:'127.0.0.1'}};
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
 return {c,plan,notices,advance,flush,ctx,stage,mk,order,get canvases(){return canvases;}};}
const shown=w=>w.notices.filter(m=>m.includes('시작하지 못해')).length;
const r221=w=>w.ctx.window.__STORYWORLD_WEBGL_FALLBACK_R221__.inspect().shown;
const lose=async(w)=>{w.plan.throwNext=1;w.c.draw();};
(async()=>{
 // 1) 정상: 3D 로 그리면 아무 일 없음
 {const w=world();await w.c.initialize();for(let i=0;i<3;i++)w.c.draw();ok(w.c.state.active==='three'&&!w.c.state.failed&&shown(w)===0&&r221(w)===0,'정상 경로: 3D 그대로, 알림 없음');}
 // 2) 회귀 ②: 문맥 잃음 → GPU 재시작 동안 WebGL2 2번 null → 다시 잡히면 3D 로 돌아옴(안내·멈춤 없음)
 {const w=world();await w.c.initialize();w.c.draw();w.plan.noGl=2;await lose(w);
  ok(w.c.state.failed===false,'문맥 잃음 직후: 실패 상태로 멈추지 않음',{reason:w.c.state.reason});
  await w.advance(400);ok(w.c.state.failed===false,'첫 재시작이 WebGL2 null 이어도 실패로 굳지 않음(GPU 재시작 중)',{failed:w.c.state.failed,reason:w.c.state.reason});
  await w.advance(20000);w.c.draw();
  ok(!!w.c.state.three&&w.c.state.active==='three'&&!w.c.state.failed,'GPU 가 돌아오면 3D 다시 시작',{created:w.plan.created,reason:w.c.state.reason,noGl:w.plan.noGl});
  ok(shown(w)===0,'게임에 "시작하지 못해" 알림이 가지 않음',w.notices);
  const I=w.ctx.window.__STORYWORLD_THREE_RESTORE_R1412__?.inspect?.();ok(!!I&&I.restored>=1&&I.noGlRetries===2,'재시도·복구 횟수 기록',I);}
 // 3) 회귀 ①: 다시 만든 캔버스가 원래 자리(덧캔버스들 아래)에 들어감
 {const w=world();await w.c.initialize();w.c.draw();
  for(const id of ['combat-hud','ambience','cone'])w.stage.appendChild(w.mk(id));
  const before=w.order().join(',');await lose(w);await w.advance(400);w.c.draw();
  ok(w.canvases===2&&w.order().join(',')===before,'새 3D 캔버스가 옛 캔버스 자리에(HUD·분위기 캔버스 아래)',{before,after:w.order().join(',')});
  // 두 번째 잃음에도 같은 자리
  await w.advance(61000);await lose(w);await w.advance(400);w.c.draw();ok(w.canvases===3&&w.order().join(',')===before,'두 번째 복구도 같은 자리',w.order());}
 // 4) 경계: 처음부터 WebGL2 가 없는 브라우저는 예전처럼 바로 안내(R221·R1228 그대로)
 {const w=world({gl2:false});w.plan.noGl=1;await w.c.initialize();await w.advance(60000);
  ok(w.c.state.failed===true&&shown(w)===1&&r221(w)===1,'처음부터 WebGL2 없음: 바로 안내 1번, 재시도 없음',{n:shown(w),created:w.plan.created});}
 // 5) 경계: GPU 가 끝내 안 돌아오면 정해진 시간 뒤 안내 1번으로 끝(무한 재시도 금지)
 {const w=world();await w.c.initialize();w.c.draw();w.plan.noGl=999;await lose(w);await w.advance(10*60000);
  const tried=999-w.plan.noGl;
  ok(w.c.state.failed===true&&shown(w)===1,'끝내 안 돌아오면 안내 1번으로 끝',{n:shown(w),failed:w.c.state.failed});
  ok(tried>=4&&tried<=10,'재시도 횟수 한정(4~10번)',{tried});}
 // 6) 회귀: 처음 만들기 전 예외 등 R1228 경로는 그대로(1분 3번 복구)
 {const w=world();await w.c.initialize();for(let k=0;k<3;k++){w.plan.throwNext=1;w.plan.msg='Nonfinite original draw command';w.c.draw();await w.advance(400);w.c.draw();}
  ok(w.c.state.active==='three'&&shown(w)===0,'R1228 일반 예외 복구 그대로');}
 // 7) 무기 GLB 재시도(R1313): 한 번 못 받아도 잠시 뒤 다시 받음, 곧바로 되풀이하지는 않음
 {const W=rd('client-source/hero-weapons-3d-r1313.js');ok(!!W&&rd('runtime-text/hero-weapons-3d-r1313.js')===W,'R1313 사본 = client-source');
  let clock=0;const timers=[];let fetches=0;
  const scene={children:[{name:'r1305-hwando-3d-shared',visible:true,getObjectByName:()=>null}],onBeforeRender:null};
  const win={__STORYWORLD_PHASE1__:{controller:{state:{three:{scene,T:{}}}}},document:{baseURI:'http://x/m0/'}};
  const ctx={window:win,document:win.document,performance:{now:()=>clock},fetch:()=>{fetches++;return Promise.resolve({ok:false,status:503});},setInterval:(f,ms)=>{timers.push({f,ms,at:ms});},
   console,Promise,Error,String,Number,Math,Object,Array,JSON,Map,Set,RegExp,URL};ctx.globalThis=ctx;win.window=win;vm.createContext(ctx);
  vm.runInContext(W,ctx);
  const run=async ms=>{const end=clock+ms;while(clock<end){clock+=50;for(const t of timers)if(t.at<=clock){t.at+=t.ms;t.f();}if(scene.onBeforeRender)scene.onBeforeRender();for(let k=0;k<5;k++)await Promise.resolve();await new Promise(r=>setImmediate(r));}};
  await run(1500);const f1=fetches;await run(1000);const f2=fetches;await run(60000);const f3=fetches;
  ok(f1===1,'처음 1번 받기 시도',{f1});ok(f2===1,'실패 직후 곧바로 되풀이하지 않음',{f2});ok(f3>=2&&f3<=6,'잠시 뒤 다시 받기(1분 안 2~6번)',{f3});}
 console.log(`${n-bad}/${n} passed`);process.exit(bad?1:0);})();
