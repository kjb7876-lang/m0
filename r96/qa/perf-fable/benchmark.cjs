'use strict';
// perf-fable operation-count benchmark. Runs the PRODUCTION overlays from r96/client-source in a node vm and counts
// deterministic operations (scene scans, objects visited, allocations). Run it before and after a change and compare.
// Wall-clock ms is printed only as an indication on this machine: it is NOT a browser frame time and NOT an FPS claim.
// Run: node r96/qa/perf-fable/benchmark.cjs
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'..','..'),SRC=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let nextId=1;
function obj(extra){return Object.assign({id:nextId++,name:'',userData:{},children:[],parent:null,layers:{mask:4},visible:true},extra);}
function attach(p,o){o.parent=p;p.children.push(o);return o;}
function detach(p,o){const i=p.children.indexOf(o);if(i>=0){p.children.splice(i,1);o.parent=null;}}
function makeScene(){const s=obj({isScene:true,visits:0,matrixWorldAutoUpdate:true,updateMatrixWorld(){}});
 s.traverse=fn=>{const walk=o=>{s.visits++;fn(o);for(const c of o.children)walk(c);};walk(s);};return s;}
const mapMat=()=>({isMeshBasicMaterial:true,map:{},transparent:false,userData:{}});
let rowSerial=0;
function addRow(scene,rows){const mesh=attach(scene,obj({isMesh:true,material:mapMat()}));rows.set('row:'+(rowSerial++),{mesh});}
function dropRow(scene,rows){const key=rows.keys().next().value;if(key===undefined)return;detach(scene,rows.get(key).mesh);rows.delete(key);}
function churn(scene,rows,k){for(let i=0;i<k;i++)dropRow(scene,rows);for(let i=0;i<k;i++)addRow(scene,rows);}
// Scene shape for the scan benchmarks: 40 top-level terrain chunks, 12 groups x 50 nested meshes (grass/decor), 250 command rows.
function world(){const scene=makeScene(),rows=new Map();for(let i=0;i<40;i++)attach(scene,obj({isMesh:true,material:mapMat(),name:'terrain-chunk-'+i}));
 for(let g=0;g<12;g++){const grp=attach(scene,obj({name:'decor-group-'+g}));for(let i=0;i<50;i++)attach(grp,obj({isMesh:true,material:mapMat()}));}
 for(let i=0;i<250;i++)addRow(scene,rows);return{scene,rows};}
const FRAMES=600,CHURN=3,out={frames:FRAMES,rowChurnPerFrame:CHURN,note:'counts are deterministic; ms is node-vm wall clock on this machine, not a browser frame time'};

// ---- A) R451: how many of 600 row-churn frames change the fingerprint (patchIfChanged() rescans the scene on every change, twice-checked per frame) ----
{const store={};const ctx={console,performance,Math,JSON,Map,Set,WeakMap,WeakSet,String,Number,Array,Object,Error,Promise,Symbol,Float32Array,Float64Array,Uint8Array,Int32Array,Uint32Array,
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},setInterval:()=>0,clearInterval(){}};ctx.window=ctx;
 function TR(){}TR.prototype.render=function(){};TR.prototype.dispose=function(){};ctx.StoryPhase1={ThreeRenderer:TR};vm.createContext(ctx);vm.runInContext(SRC('local-light-r451.js'),ctx,{filename:'local-light-r451.js'});
 const P=ctx.__STORYWORLD_LOCAL_LIGHT_R451__.pure,{scene,rows}=world(),r={spatialRoot:{children:[obj(),obj(),obj()]},scene,commands:{rows}};
 let prev=P.sceneSig(r),changes=0;const t0=process.hrtime.bigint();
 for(let f=0;f<FRAMES;f++){churn(scene,rows,CHURN);const s=P.sceneSig(r);if(s!==prev){changes++;prev=s;}P.sceneSig(r);}
 const ms=Number(process.hrtime.bigint()-t0)/1e6;
 // patchScene() is not exported, so the scan itself is not timed here: each change costs one WeakSet of every row mesh + one full scene.traverse (local-light-r451.js patchScene).
 out.r451={fingerprintChangesFromRowChurn:changes,fullSceneRescansImplied:changes,objectsPerRescan:1+scene.children.length+12*50,sigMs:+ms.toFixed(2)};}

// ---- B) R1055: real render path, real patchScene() ----
{const store=new Map(),clock={t:1000};
 const el=id=>{const e={id,children:[],style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains:()=>false},textContent:'',title:'',onclick:null,parentNode:null,
  appendChild(c){c.parentNode=e;e.children.push(c);return c;},insertBefore(c){c.parentNode=e;e.children.push(c);return c;},setAttribute(){},querySelector:()=>null,querySelectorAll:()=>[]};return e;};
 const sb={console,Math,JSON,Number,String,Object,Array,Map,Set,WeakMap,WeakSet,Error,isFinite,parseFloat,Float32Array,
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
  performance:{now:()=>clock.t},setInterval:()=>0,clearInterval(){},setTimeout:()=>0,requestAnimationFrame:()=>0,addEventListener(){},
  document:{readyState:'complete',body:el('body'),head:el('head'),getElementById:()=>null,createElement:()=>el(''),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]},
  MutationObserver:function(){this.observe=()=>{};this.disconnect=()=>{};}};
 sb.window=sb;sb.__STORYWORLD_PERF7_R1043__={step:()=>5};sb.__STORYWORLD_MOBILE_R63__={isMobile:()=>false};sb.room={id:'hub'};
 function TR(){}TR.prototype.render=function(){};sb.StoryPhase1={ThreeRenderer:TR};vm.createContext(sb);vm.runInContext(SRC('ink-wash-r1055.js'),sb,{filename:'ink-wash-r1055.js'});
 const I=sb.__STORYWORLD_INK_WASH_R1055__,{scene,rows}=world(),r=new TR();Object.assign(r,{T:{},scene,spatialRoot:obj(),renderer:{domElement:{width:1280,height:720}},commands:{rows}});
 r.render({layer:'STORY'});const s0=I.inspect().stats.scans,v0=scene.visits,per=[];const t0=process.hrtime.bigint();
 for(let f=0;f<FRAMES;f++){clock.t+=1000/60;churn(scene,rows,CHURN);const a=process.hrtime.bigint();r.render({layer:'STORY'});per.push(Number(process.hrtime.bigint()-a)/1e6);}
 const ms=Number(process.hrtime.bigint()-t0)/1e6;per.sort((a,b)=>a-b);const q=p=>+per[Math.min(per.length-1,Math.floor(per.length*p))].toFixed(4);
 out.r1055={sceneScans:I.inspect().stats.scans-s0,objectsVisited:scene.visits-v0,errors:I.inspect().stats.errors,overlayMsTotal:+ms.toFixed(2),overlayMsPerFrame:{p50:q(.5),p95:q(.95),p99:q(.99)}};}

// ---- C) perf-r97: 400 transparent double-sided meshes, 120 of them move every frame, 300 frames ----
{const counts={f64:0,map:0};class F64 extends Float64Array{constructor(...a){super(...a);counts.f64++;}}class CMap extends Map{constructor(...a){super(...a);counts.map++;}}
 const raf=[];const sb={console,Math,JSON,Number,String,Object,Array,Map:CMap,Set,WeakMap,WeakSet,Error,Float64Array:F64,requestAnimationFrame:f=>{raf.push(f);return raf.length;}};sb.window=sb;
 const scene=makeScene(),camera={isOrthographicCamera:true,updateMatrixWorld(){},matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}};
 const gl={render(){}},r={scene,camera,renderer:gl,render(){this.renderer.render(this.scene,this.camera);}};sb.__STORYWORLD_PHASE1__={controller:{state:{three:r}}};
 vm.createContext(sb);vm.runInContext(SRC('perf-r97.js'),sb,{filename:'perf-r97.js'});raf.shift()(0);const A=sb.__STORYWORLD_PERF_R97__;
 const FRONT=[0,0,0,1,0,0,0,1,0, 1,0,0,1,1,0,0,1,0],MIXED=[0,0,0,1,0,0,0,1,0, 1,0,0,0,1,0,1,1,0];
 const geo=a=>{const arr=a.slice();return{attributes:{position:{version:0,count:6,arr,getX:i=>arr[i*3],getY:i=>arr[i*3+1],getZ:i=>arr[i*3+2]}},index:null,drawRange:{start:0,count:Infinity}};};
 const meshes=[];for(let i=0;i<400;i++)meshes.push(attach(scene,obj({isMesh:true,geometry:geo(i%9===0?MIXED:FRONT),material:{side:2,transparent:true,userData:{},forceSinglePass:false},matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}})));
 r.render({});const f0=counts.f64,m0=counts.map,k0=A.inspect().facingChecks,N=300,per=[];
 for(let f=1;f<=N;f++){for(let i=0;i<120;i++){const e=meshes[i].matrixWorld.elements;e[12]=f*.1+i;e[13]=f*.05;}const a=process.hrtime.bigint();r.render({});per.push(Number(process.hrtime.bigint()-a)/1e6);}
 per.sort((a,b)=>a-b);const q=p=>+per[Math.min(per.length-1,Math.floor(per.length*p))].toFixed(4);
 let digest=0;for(let i=0;i<meshes.length;i++)digest=Math.imul(digest,31)+(meshes[i].material.forceSinglePass?1:2)|0;
 out.r97={frames:N,meshes:400,movingPerFrame:120,facingChecks:A.inspect().facingChecks-k0,newFloat64Arrays:counts.f64-f0,newMaps:counts.map-m0,verdictDigest:digest,frameSinglePass:A.inspect().frameSinglePass,frameTwoPass:A.inspect().frameTwoPass,overlayMsPerFrame:{p50:q(.5),p95:q(.95),p99:q(.99)}};}

console.log(JSON.stringify(out,null,1));
