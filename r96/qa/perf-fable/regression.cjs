'use strict';
// perf-fable focused regression. Loads the PRODUCTION overlays from r96/client-source directly into a node vm
// (no copy of their logic lives here) and drives them through their real entry points:
//   local-light-r451.js  -> __STORYWORLD_LOCAL_LIGHT_R451__.pure.sceneSig (the function patchIfChanged() calls every frame)
//   ink-wash-r1055.js    -> wrapped ThreeRenderer.prototype.render -> update() -> sceneSig() -> patchScene()
//   perf-r97.js          -> rAF install -> wrapped renderer.render -> wrapped gl.render -> singlePass() -> uniformFacing()
// CPU only. No browser, no GPU, no FPS claim. Run: node r96/qa/perf-fable/regression.cjs
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'..','..'),SRC=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let n=0,bad=0;const ok=(m,c,x)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(!c&&x!==undefined?' '+JSON.stringify(x).slice(0,400):''));};

// ---- tiny three.js-shaped scene graph (ids, parent links, traverse with a visit counter) ----
let nextId=1;
function obj(extra){return Object.assign({id:nextId++,name:'',userData:{},children:[],parent:null,layers:{mask:4},visible:true},extra);}
function attach(p,o){o.parent=p;p.children.push(o);return o;}
function detach(p,o){const i=p.children.indexOf(o);if(i>=0){p.children.splice(i,1);o.parent=null;}}
function makeScene(){const s=obj({isScene:true,visits:0,matrixWorldAutoUpdate:true,updateMatrixWorld(){}});
 s.traverse=fn=>{const walk=o=>{s.visits++;fn(o);for(const c of o.children)walk(c);};walk(s);};return s;}
const mapMat=()=>({isMeshBasicMaterial:true,map:{},transparent:false,userData:{}});
// A CommandScene row: the engine does scene.add(mesh) and rows.set(key,{mesh}) together, and removes both together (phase1.js CommandScene.render/remove).
let rowSerial=0;
function addRow(scene,rows){const mesh=attach(scene,obj({isMesh:true,material:mapMat()}));const key='row:'+(rowSerial++);rows.set(key,{mesh});return key;}
function dropRow(scene,rows){const key=rows.keys().next().value;if(key===undefined)return;detach(scene,rows.get(key).mesh);rows.delete(key);}
function churn(scene,rows,k=3){for(let i=0;i<k;i++)dropRow(scene,rows);for(let i=0;i<k;i++)addRow(scene,rows);}

// =====================================================================================================
// 1) R451 scene fingerprint: command-row churn must not look like "a new terrain chunk was attached"
// =====================================================================================================
{const store={};const ctx={console,performance,Math,JSON,Map,Set,WeakMap,WeakSet,String,Number,Array,Object,Error,Promise,Symbol,Float32Array,Float64Array,Uint8Array,Int32Array,Uint32Array,
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},setInterval:()=>0,clearInterval(){}};ctx.window=ctx;
 function TR(){}TR.prototype.render=function(){};TR.prototype.dispose=function(){};ctx.StoryPhase1={ThreeRenderer:TR};vm.createContext(ctx);
 let err=null;try{vm.runInContext(SRC('local-light-r451.js'),ctx,{filename:'local-light-r451.js'});}catch(e){err=String(e);}
 const P=ctx.__STORYWORLD_LOCAL_LIGHT_R451__?.pure;
 ok('R451 boots and exposes pure.sceneSig',!err&&typeof P?.sceneSig==='function',err);
 if(P?.sceneSig){
  const scene=makeScene(),rows=new Map(),r={spatialRoot:{children:[obj(),obj()]},scene,commands:{rows}};
  attach(scene,obj({isMesh:true,material:mapMat(),name:'terrain-chunk-0'}));for(let i=0;i<40;i++)addRow(scene,rows);
  const s0=P.sceneSig(r);churn(scene,rows,5);const s1=P.sceneSig(r);
  ok('R451: adding/removing command-row meshes leaves the fingerprint unchanged',s0===s1,{s0,s1});
  let moved=0;for(let f=0;f<200;f++){churn(scene,rows,3);if(f%7===0)addRow(scene,rows);if(f%11===0)dropRow(scene,rows);if(P.sceneSig(r)!==s0)moved++;}
  ok('R451: 200 frames of row churn (count grows and shrinks) never change the fingerprint',moved===0,{moved});
  const chunk=attach(scene,obj({isMesh:true,material:mapMat(),name:'terrain-chunk-1'}));const s2=P.sceneSig(r);
  ok('R451: a new non-row top-level mesh still changes the fingerprint (patched that frame)',s2!==s0);
  churn(scene,rows,4);ok('R451: ...and row churn in that state keeps the new fingerprint stable',P.sceneSig(r)===s2);
  detach(scene,chunk);const chunk2=attach(scene,obj({isMesh:true,material:mapMat()}));const s3=P.sceneSig(r);
  ok('R451: swapping one non-row mesh for another (same count) changes the fingerprint',s3!==s2&&s3!==s0);
  detach(scene,chunk2);ok('R451: removing it returns to the original fingerprint',P.sceneSig(r)===s0);
  {const a=attach(scene,obj({isMesh:true})),sa=P.sceneSig(r);churn(scene,rows,6);detach(scene,a);attach(scene,obj({isMesh:true}));
   ok('R451: non-row swap in the same frame as row churn is still seen',P.sceneSig(r)!==sa&&P.sceneSig(r)!==s0);scene.children=scene.children.filter(o=>o.name==='terrain-chunk-0'||[...rows.values()].some(q=>q.mesh===o));}
  ok('R451: back to baseline after cleanup',P.sceneSig(r)===s0);
  // a row whose mesh is NOT a direct scene child must not be subtracted (it was never counted)
  {const stray=obj({isMesh:true,material:mapMat()});stray.parent=obj();rows.set('stray',{mesh:stray});const ss=P.sceneSig(r);rows.delete('stray');
   ok('R451: a row mesh parented elsewhere is ignored (no false cancel)',ss===s0,{ss,s0});}
  // a renderer without a command scene behaves as before: every top-level child counts
  {const sc=makeScene(),r2={spatialRoot:{children:[]},scene:sc};const a0=P.sceneSig(r2);attach(sc,obj());const a1=P.sceneSig(r2);attach(sc,obj());const a2=P.sceneSig(r2);
   ok('R451: without commands every top-level child still counts',a0!==a1&&a1!==a2&&a0!==a2);}
  // spatialRoot order sensitivity and the R204 group are untouched
  {const g=obj({children:[obj(),obj()]}),r3={spatialRoot:{children:[g,obj()]},scene:makeScene(),__r204:{group:g},commands:{rows:new Map()}};const b0=P.sceneSig(r3);g.children.push(obj());const b1=P.sceneSig(r3);r3.spatialRoot.children.reverse();const b2=P.sceneSig(r3);
   ok('R451: R204 group additions and spatialRoot reorder still change the fingerprint',b0!==b1&&b1!==b2);}
 }}

// =====================================================================================================
// 2) R1055 ink wash: full production render path, counting real patchScene() scans and scene visits
// =====================================================================================================
{const src=SRC('ink-wash-r1055.js'),store=new Map(),clock={t:1000};
 const el=id=>{const e={id,children:[],style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains:()=>false},textContent:'',title:'',onclick:null,parentNode:null,
  appendChild(c){c.parentNode=e;e.children.push(c);return c;},insertBefore(c){c.parentNode=e;e.children.push(c);return c;},setAttribute(){},querySelector:()=>null,querySelectorAll:()=>[]};return e;};
 const sb={console,Math,JSON,Number,String,Object,Array,Map,Set,WeakMap,WeakSet,Error,isFinite,parseFloat,Float32Array,
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
  performance:{now:()=>clock.t},setInterval:()=>0,clearInterval(){},setTimeout:()=>0,requestAnimationFrame:()=>0,addEventListener(){},
  document:{readyState:'complete',body:el('body'),head:el('head'),getElementById:()=>null,createElement:()=>el(''),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]},
  MutationObserver:function(){this.observe=()=>{};this.disconnect=()=>{};}};
 sb.window=sb;sb.__STORYWORLD_PERF7_R1043__={step:()=>5};sb.__STORYWORLD_MOBILE_R63__={isMobile:()=>false};sb.room={id:'hub'};
 let native=0;function TR(){}TR.prototype.render=function(){native++;};sb.StoryPhase1={ThreeRenderer:TR};
 vm.createContext(sb);let err=null;try{vm.runInContext(src,sb,{filename:'ink-wash-r1055.js'});}catch(e){err=String(e);}
 const I=sb.__STORYWORLD_INK_WASH_R1055__;ok('R1055 boots with a renderer class present',!err&&!!I,err);
 if(I){
  const scene=makeScene(),rows=new Map(),r=new TR();Object.assign(r,{T:{},scene,spatialRoot:obj(),renderer:{domElement:{width:1280,height:720}},commands:{rows}});
  const terrain=attach(scene,obj({isMesh:true,material:mapMat(),name:'terrain-chunk-0'})),group=attach(scene,obj({name:'decor-group'})),nested=attach(group,obj({isMesh:true,material:mapMat()}));
  for(let i=0;i<60;i++)addRow(scene,rows);
  const frame=()=>r.render({layer:'STORY'}),S=()=>I.inspect().stats;
  frame();
  ok('R1055: first frame reaches the native render once and scans the scene once',native===1&&S().scans===1&&S().errors===0,{native,stats:S(),lastError:I.inspect().lastError});
  ok('R1055: first scan patches the terrain and nested map materials',typeof terrain.material.onBeforeCompile==='function'&&typeof nested.material.onBeforeCompile==='function'&&S().patched===2,S());
  // 120 frames (16 ms apart = 1.92 s) with command rows created and removed every frame, nothing else changing
  const scans0=S().scans,visits0=scene.visits;for(let f=0;f<120;f++){clock.t+=16;churn(scene,rows,3);frame();}
  const churnScans=S().scans-scans0,perScan=(scene.visits-visits0)/Math.max(1,churnScans);
  ok('R1055: row churn alone does not rescan every frame (only the 500 ms timer: 3..4 scans in 1.92 s, was 120)',churnScans>=3&&churnScans<=4,{churnScans,visits:scene.visits-visits0,perScan});
  ok('R1055: the timer scan still runs (backstop kept)',churnScans>=3,{churnScans});
  ok('R1055: command-row materials are never patched',[...rows.values()].every(q=>q.mesh.material.onBeforeCompile===undefined)&&S().patched===2,S());
  // a new terrain chunk attached in the same frame as row churn must be patched in THAT frame (R451/R1055 "no bright pop" contract)
  clock.t+=1;const a=S().scans;const chunk=attach(scene,obj({isMesh:true,material:mapMat(),name:'terrain-chunk-1'}));churn(scene,rows,3);frame();
  ok('R1055: a new top-level mesh is scanned and patched in the same frame, even with row churn',S().scans===a+1&&typeof chunk.material.onBeforeCompile==='function'&&S().patched===3,S());
  clock.t+=1;frame();ok('R1055: an unchanged scene does not rescan before the timer',S().scans===a+1);
  clock.t+=1;detach(scene,chunk);frame();ok('R1055: removing the top-level mesh rescans once',S().scans===a+2);
  // late nested addition is not in the fingerprint (unchanged design): picked up by the 500 ms timer
  clock.t+=1;const late=attach(group,obj({isMesh:true,material:mapMat()}));frame();const before=typeof late.material.onBeforeCompile==='function';
  clock.t+=600;frame();ok('R1055: nested late material waits for the timer scan and is then patched (same as before the change)',!before&&typeof late.material.onBeforeCompile==='function',{before});
  ok('R1055: no errors recorded',S().errors===0,I.inspect().lastError);
 }}

// =====================================================================================================
// 3) perf-r97 single-pass verdicts: same answers, no per-miss typed array / per-frame Map
// =====================================================================================================
{const counts={f64:0,map:0};
 class F64 extends Float64Array{constructor(...a){super(...a);counts.f64++;}}
 class CMap extends Map{constructor(...a){super(...a);counts.map++;}}
 const raf=[];const sb={console,Math,JSON,Number,String,Object,Array,Map:CMap,Set,WeakMap,WeakSet,Error,Float64Array:F64,requestAnimationFrame:f=>{raf.push(f);return raf.length;}};sb.window=sb;
 const scene=makeScene(),camera={isOrthographicCamera:true,updateMatrixWorld(){},matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}};
 let glCalls=0;const gl={render(){glCalls++;}},r={scene,camera,renderer:gl,render(){this.renderer.render(this.scene,this.camera);}};
 sb.__STORYWORLD_PHASE1__={controller:{state:{three:r}}};vm.createContext(sb);let err=null;
 try{vm.runInContext(SRC('perf-r97.js'),sb,{filename:'perf-r97.js'});raf.shift()(0);}catch(e){err=String(e&&e.stack||e);}
 const A=sb.__STORYWORLD_PERF_R97__;ok('R97 boots and installs on the renderer',!err&&!!A&&r.r97Installed===true,err);
 if(A&&!err){
  const FRONT=[0,0,0,1,0,0,0,1,0, 1,0,0,1,1,0,0,1,0],MIXED=[0,0,0,1,0,0,0,1,0, 1,0,0,0,1,0,1,1,0];
  const geo=a=>{const arr=a.slice();return{attributes:{position:{version:0,count:arr.length/3,arr,getX:i=>arr[i*3],getY:i=>arr[i*3+1],getZ:i=>arr[i*3+2]}},index:null,drawRange:{start:0,count:Infinity}};};
  const mat=(o={})=>Object.assign({side:2,transparent:true,userData:{},forceSinglePass:false},o);
  const mesh=(a,m)=>attach(scene,obj({isMesh:true,geometry:geo(a),material:m||mat(),matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}}));
  const frame=()=>r.render({}),checks=()=>A.inspect().facingChecks;
  const a=mesh(FRONT),b=mesh(MIXED);frame();
  ok('R97: one render = one native gl.render',glCalls===1);
  ok('R97: uniformly facing quad -> single pass, mixed winding -> two pass',a.material.forceSinglePass===true&&b.material.forceSinglePass===false,{a:a.material.forceSinglePass,b:b.material.forceSinglePass,stats:A.inspect()});
  const c0=checks();frame();frame();ok('R97: unchanged meshes hit the cache (no re-check)',checks()===c0,{c0,now:checks()});
  // geometry edited in place + version bump (how CommandScene updates a row) must be re-evaluated through the reused record
  {const p=a.geometry.attributes.position;const keep=p.arr.slice();for(let i=0;i<9;i++)p.arr[9+i]=MIXED[9+i];p.version++;frame();const flipped=a.material.forceSinglePass;
   for(let i=0;i<18;i++)p.arr[i]=keep[i];p.version++;frame();
   ok('R97: in-place geometry change flips the verdict and flips back',flipped===false&&a.material.forceSinglePass===true,{flipped,now:a.material.forceSinglePass});}
  {const m=a.matrixWorld.elements;m[0]=0;frame();const flat=a.material.forceSinglePass;m[0]=1;frame();
   ok('R97: singular world matrix -> two pass, restored -> single pass',flat===false&&a.material.forceSinglePass===true,{flat});}
  {const before=checks();camera.matrixWorld.elements[10]=-1;frame();const after=checks();const v=a.material.forceSinglePass;camera.matrixWorld.elements[10]=1;frame();
   ok('R97: camera direction change re-checks every managed mesh',after-before===2&&v===true&&b.material.forceSinglePass===false,{d:after-before,v});}
  // independent cache records: A moves every frame, B (mixed) is static
  {const before=checks();for(let f=1;f<=30;f++){a.matrixWorld.elements[12]=f*.25;frame();}
   ok('R97: a moving mesh is re-checked each frame, its static neighbour is not, verdicts stay right',checks()-before===30&&a.material.forceSinglePass===true&&b.material.forceSinglePass===false,{d:checks()-before});}
  // shared material: one mixed mesh makes it two-pass whatever the traversal order
  {const m1=mat(),m2=mat();mesh(MIXED,m1);mesh(FRONT,m1);mesh(FRONT,m2);mesh(MIXED,m2);frame();
   ok('R97: shared material is two-pass if any of its meshes is mixed (both orders)',m1.forceSinglePass===false&&m2.forceSinglePass===false);}
  // material arrays, and things that must stay untouched
  {const x=mat(),y=mat(),opaque=mat({transparent:false}),front=mat({side:0}),hidden=mat(),preset=mat({forceSinglePass:true});
   attach(scene,obj({isMesh:true,geometry:geo(FRONT),material:[x,y,null],matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}}));mesh(FRONT,opaque);mesh(FRONT,front);mesh(MIXED,preset);const h=mesh(FRONT,hidden);h.visible=false;attach(scene,obj({isSprite:true,material:mat()}));frame();
   ok('R97: every entry of a material array is managed',x.forceSinglePass===true&&y.forceSinglePass===true&&x.userData.r97Managed===true&&y.userData.r97Managed===true);
   ok('R97: opaque, front-side, hidden and author-preset materials are left alone',opaque.userData.r97Managed===undefined&&front.userData.r97Managed===undefined&&hidden.userData.r97Managed===undefined&&hidden.forceSinglePass===false&&preset.userData.r97Managed===undefined&&preset.forceSinglePass===true);}
  // allocation contract: after warm-up, moving meshes cost no new typed arrays and frames cost no new Map
  {const movers=[];for(let i=0;i<50;i++)movers.push(mesh(i%5===0?MIXED:FRONT));frame();
   const f0=counts.f64,m0=counts.map,k0=checks();for(let f=1;f<=100;f++){for(const m of movers){m.matrixWorld.elements[12]=f;m.matrixWorld.elements[13]=f*.5;}frame();}
   const df=counts.f64-f0,dm=counts.map-m0,dk=checks()-k0;
   ok('R97: 100 frames x 50 moving meshes still re-check every miss (5000 checks, no skipped work)',dk===5000,{dk});
   ok('R97: ...with 0 new Float64Array (was one per miss = 5000)',df===0,{newFloat64Arrays:df});
   ok('R97: ...and 0 new Map (was one per frame = 100)',dm===0,{newMaps:dm});
   ok('R97: verdicts after the run are still exact',movers.every((m,i)=>m.material.forceSinglePass===(i%5!==0)));}
  ok('R97: frame counters match the scene',(()=>{const s=A.inspect();return s.frameSinglePass>0&&s.frameTwoPass>0;})(),A.inspect());
 }}

console.log(JSON.stringify({checks:n,failed:bad,passed:bad===0,method:'production client-source overlays in node vm; CPU only; no browser/GPU/FPS claim'}));
if(bad)process.exitCode=1;
