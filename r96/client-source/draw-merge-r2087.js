// R2087 같은 그림을 한 번에 묶어 그리기 — 싸움 중 한 장면의 그리기 호출 줄이기.
//  (사용자 2026-12-24 "렉50-70장목표로")
//  원인(실제 PC 기록, RTX 4060 Ti): 한 장면에 네모 하나마다 그리기를 한 번씩, 338~468번 부른다. 호출마다 셰이더·값·그림·버퍼를 다시 거는 값이
//   주 스레드 5~6ms 와 그래픽 스레드 시간으로 든다. 네모 대부분은 바로 앞과 같은 그림이고, 다른 것은 투명도뿐이다.
//  고침: three 가 정한 차례는 그대로 두고, 그리기 직전(renderBufferDirect)에 모았다가 한 번에 그린다.
//   ① 보통 섞기: 바로 이어지는 같은 그림만 묶는다(버퍼에 넣은 차례대로 그려지므로 겹침이 같다).
//   ② 더하기 빛: 더하는 차례는 결과를 바꾸지 않으므로, 사이에 더하기가 아닌 것이 끼기 전까지는 그림마다 하나로 묶는다.
//   투명도와 색은 꼭짓점에 실어 보낸다. 셰이더는 원래 것에 꼭짓점 색만 켠 것이고, 뒤에서 다 만들어진 다음부터 쓴다.
//  묶지 않는 것: 깊이를 쓰는 몸, 모르는 값이 있는 셰이더(수묵·조명 덧칠), 그리기 앞뒤에 고리가 달린 물체, 처음 그리는 재질, 화면이 아닌 그림판.
//  그림·차례·판정·저장은 바꾸지 않는다. 끄기: localStorage['storyworld.r2087.drawMerge']='off'. 점검: window.__STORYWORLD_DRAW_MERGE_R2087__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_DRAW_MERGE_R2087__)return;
const REV='R2087-draw-merge-1',KEY='storyworld.r2087.drawMerge';
const CFG=Object.freeze({maxVerts:6144,meshVerts:600,ring:32,variants:12});
/* 묶어도 뜻이 같은 셰이더 값. 이 밖의 값이 하나라도 있으면 그 셰이더는 묶지 않는다 */
const KNOWN=new Set(('diffuse opacity map mapTransform alphaMap alphaMapTransform alphaTest specularMap specularMapTransform envMap envMapRotation reflectivity ior refractionRatio dfgLUT '+
 'aoMap aoMapIntensity aoMapTransform lightMap lightMapIntensity lightMapTransform fogDensity fogNear fogFar fogColor clippingPlanes sourceFilterMatrix sourceFilterOffset').split(' '));
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={merged:0,saved:0,passes:0,errors:0};let lastError=null;
const units=new WeakMap();let current=null;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);

function unit(T,R){
 const gl=R.getContext(),drawOne=R.renderBufferDirect,renderAll=R.render;
 let broken=false,slots=null,turn=0,byProgram=new WeakMap(),byKey=new Map(),waiting=[],live=false,run=[],adding=false;const spare=[];
 const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);broken=true;};

 // ---- 묶는 셰이더: 원래 재질의 셰이더 + 꼭짓점 색 ----
 function variant(m,p,program){const key=program.cacheKey;let v=byKey.get(key);if(v)return v;
  if(byKey.size>=CFG.variants||!p.uniforms)return null;for(const k in p.uniforms)if(!KNOWN.has(k))return null;
  const compile=own(m,'onBeforeCompile')?m.onBeforeCompile:null,name=own(m,'customProgramCacheKey')?m.customProgramCacheKey():null,filtered=!!p.uniforms.sourceFilterMatrix;
  /* 같은 재질로 잇달아 그리면 three 가 값을 다시 안 올린다 → 둘을 번갈아 쓴다 */
  const mats=[0,1].map(()=>{const a=new T.MeshBasicMaterial({map:m.map,transparent:true,depthTest:false,depthWrite:false,side:m.side,forceSinglePass:true,toneMapped:m.toneMapped,fog:m.fog,alphaTest:m.alphaTest,vertexColors:true});
   const f={m:new T.Matrix3(),offset:new T.Vector3()};a.userData.r2087=f;
   if(compile)a.onBeforeCompile=function(s,r){compile.call(this,s,r);if(filtered){s.uniforms.sourceFilterMatrix={value:f.m};s.uniforms.sourceFilterOffset={value:f.offset};}};
   if(name!==null)a.customProgramCacheKey=()=>name;return a;});
  v={ready:false,mats,k:0,filtered};byKey.set(key,v);waiting.push(v);return v;}
 /* 장면을 다 그린 뒤 뒤에서 만들기 시작하고, 다음 장면들에서 다 됐는지 묻는다 */
 function prepare(scene,camera){const fresh=waiting.filter(v=>!v.asked);if(!fresh.length)return;const g=new T.BufferGeometry();for(const [k,n] of [['position',3],['uv',2],['color',4]])g.setAttribute(k,new T.Float32BufferAttribute(new Float32Array(3*n),n));
  const list=fresh.flatMap(v=>{v.asked=true;return v.mats.map(m=>new T.Mesh(g,m));});R.compile({traverse:f=>list.forEach(f),traverseVisible(){}},camera,scene);}
 function ripen(){waiting=waiting.filter(v=>{if(!v.asked)return true;const p=R.properties.get(v.mats[0]).currentProgram;v.ready=!!p&&(typeof p.isReady!=='function'||p.isReady());return!v.ready;});}

 // ---- 버퍼: 내용은 여기서 올리고, three 에는 한 번만 알려 준다 ----
 function register(camera){const scene=new T.Scene(),hidden=new T.MeshBasicMaterial({visible:false}),made=[];
  for(let i=0;i<CFG.ring;i++){const g=new T.BufferGeometry(),b={};for(const [k,n] of [['position',3],['uv',2],['color',4]])g.setAttribute(k,b[k]=new T.GLBufferAttribute(gl.createBuffer(),gl.FLOAT,n,4,0));
   g.setDrawRange(0,0);const mesh=new T.Mesh(g,hidden);mesh.name='r2087-merged';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.layers.enableAll();scene.add(mesh);made.push({g,mesh,b});}
  const clear=R.autoClear;R.autoClear=false;try{renderAll.call(R,scene,camera);}finally{R.autoClear=clear;}slots=made;}
 function upload(at,array,n){gl.bindBuffer(gl.ARRAY_BUFFER,at.buffer);gl.bufferData(gl.ARRAY_BUFFER,array,gl.DYNAMIC_DRAW,0,n);}

 // ---- 모으기 ----
 function take(){return spare.pop()||{v:null,m:null,map:null,n:0,cap:0,pos:null,uv:null,col:null,filter:new Float64Array(12),list:[]};}
 function room(g,n){if(n<=g.cap)return;const cap=Math.min(CFG.maxVerts,Math.max(n,g.cap*2,192)),grow=(a,k)=>{const b=new Float32Array(cap*k);if(a)b.set(a);return b;};g.pos=grow(g.pos,3);g.uv=grow(g.uv,2);g.col=grow(g.col,4);g.cap=cap;}
 /* 묶을 수 있는 그리기인가. 묶을 수 있으면 그 셰이더 */
 function fits(o,m,g,group){
  if(group!==null||o.isMesh!==true||m.isMeshBasicMaterial!==true||m.transparent!==true||m.depthTest!==false||m.depthWrite!==false||m.side!==2||m.forceSinglePass!==true||m.visible===false)return null;
  if(m.vertexColors||m.wireframe||m.stencilWrite||m.polygonOffset||m.premultipliedAlpha||m.alphaToCoverage||m.alphaHash||m.dithering||m.colorWrite!==true||m.alphaMap||m.lightMap||m.aoMap||m.specularMap||m.envMap||m.clippingPlanes)return null;
  if(o.isSkinnedMesh||o.isInstancedMesh||o.isBatchedMesh||own(o,'onBeforeRender')||own(o,'onAfterRender')||own(m,'onBeforeRender'))return null;
  const a=g.attributes,at=a.position,r=g.drawRange;if(!at||g.index!==null||at.itemSize!==3||at.isBufferAttribute!==true||!(at.array instanceof Float32Array)||at.count>CFG.meshVerts||at.count===0||r.start!==0||r.count!==Infinity)return null;
  for(const k in a)if(k!=='position'&&k!=='uv')return null;for(const k in g.morphAttributes)return null;
  if(m.map&&!(a.uv?.isBufferAttribute===true&&a.uv.itemSize===2&&a.uv.array instanceof Float32Array&&a.uv.count===at.count))return null;
  const p=R.properties.get(m),program=p.currentProgram;if(!program||p.__version!==m.version)return null;/* 처음이거나 바뀐 재질: three 가 셰이더와 그림을 챙기게 한다 */
  let v=byProgram.get(program);if(v===undefined)byProgram.set(program,v=variant(m,p,program));return v&&v.ready&&R.getRenderTarget()===null?v:null;}
 const plain=m=>m.blending===1,light=m=>m.blending===2||m.blending===5&&m.blendDst===201&&m.blendDstAlpha===201&&m.blendEquation===100&&(m.blendEquationAlpha===null||m.blendEquationAlpha===100);
 function same(g,v,m,u){const a=g.m;if(g.v!==v||g.map!==m.map||a.alphaTest!==m.alphaTest||a.blending!==m.blending)return false;
  if(m.blending===5&&!(a.blendSrc===m.blendSrc&&a.blendDst===m.blendDst&&a.blendEquation===m.blendEquation&&a.blendSrcAlpha===m.blendSrcAlpha&&a.blendDstAlpha===m.blendDstAlpha&&a.blendEquationAlpha===m.blendEquationAlpha))return false;
  if(v.filtered){const f=g.filter,e=u.sourceFilterMatrix.value.elements,o=u.sourceFilterOffset.value;for(let i=0;i<9;i++)if(f[i]!==e[i])return false;if(f[9]!==o.x||f[10]!==o.y||f[11]!==o.z)return false;}return true;}
 function open(v,m,u){const g=take();g.v=v;g.m=m;g.map=m.map;g.n=0;if(v.filtered){const e=u.sourceFilterMatrix.value.elements,o=u.sourceFilterOffset.value,f=g.filter;for(let i=0;i<9;i++)f[i]=e[i];f[9]=o.x;f[10]=o.y;f[11]=o.z;}run.push(g);return g;}
 function add(g,camera,scene,geo,m,o){const src=geo.attributes.position,N=src.count,from=g.n,P=src.array;room(g,from+N);const {pos,col}=g,e=o.matrixWorld.elements;
  if(e[0]===1&&e[5]===1&&e[10]===1&&e[12]===0&&e[13]===0&&e[14]===0&&e[1]===0&&e[2]===0&&e[4]===0&&e[6]===0&&e[8]===0&&e[9]===0)pos.set(P,from*3);
  else for(let i=0,k=from*3;i<N*3;i+=3){const x=P[i],y=P[i+1],z=P[i+2];pos[k++]=e[0]*x+e[4]*y+e[8]*z+e[12];pos[k++]=e[1]*x+e[5]*y+e[9]*z+e[13];pos[k++]=e[2]*x+e[6]*y+e[10]*z+e[14];}
  if(g.map)g.uv.set(geo.attributes.uv.array,from*2);
  const {r,g:gg,b}=m.color,a=m.opacity;for(let k=from*4,end=(from+N)*4;k<end;){col[k++]=r;col[k++]=gg;col[k++]=b;col[k++]=a;}
  g.n=from+N;g.list.push(camera,scene,geo,m,o);}

 // ---- 그리기 ----
 function originals(g){const L=g.list;for(let i=0;i<L.length;i+=5)drawOne.call(R,L[i],L[i+1],L[i+2],L[i+3],L[i+4],null);}
 function drawGroup(g){const camera=g.list[0],scene=g.list[1],{v,m,n}=g,s=slots[turn=(turn+1)%slots.length],a=v.mats[v.k^=1],{position,uv,color}=s.b;
  upload(position,g.pos,n*3);if(g.map)upload(uv,g.uv,n*2);upload(color,g.col,n*4);position.count=uv.count=color.count=n;s.g.setDrawRange(0,n);
  a.map=g.map;a.alphaTest=m.alphaTest;a.blending=m.blending;a.blendSrc=m.blendSrc;a.blendDst=m.blendDst;a.blendEquation=m.blendEquation;a.blendSrcAlpha=m.blendSrcAlpha;a.blendDstAlpha=m.blendDstAlpha;a.blendEquationAlpha=m.blendEquationAlpha;
  if(v.filtered){const f=a.userData.r2087;f.m.fromArray(g.filter);f.offset.set(g.filter[9],g.filter[10],g.filter[11]);}
  s.mesh.modelViewMatrix.copy(camera.matrixWorldInverse);s.mesh.normalMatrix.getNormalMatrix(s.mesh.modelViewMatrix);
  drawOne.call(R,camera,scene,s.g,a,s.mesh,null);stats.merged++;stats.saved+=g.list.length/5-1;}
 function flush(){if(!run.length)return;const L=run;run=[];
  for(const g of L){if(g.list.length===5||broken)originals(g);else try{drawGroup(g);}catch(e){fail(e);originals(g);}
   g.list.length=0;g.v=g.m=g.map=null;if(spare.length<CFG.ring)spare.push(g);}}
 R.renderBufferDirect=function(camera,scene,geometry,material,object,group){
  if(live&&!broken){let v=null;try{v=fits(object,material,geometry,group);}catch(e){fail(e);}
   if(v){const lit=light(material);if(lit||plain(material)){const u=R.properties.get(material).uniforms,N=geometry.attributes.position.count;
     if(run.length&&lit!==adding)flush();adding=lit;let g=null;
     if(lit){for(let i=run.length-1;i>=0;i--)if(run[i].n+N<=CFG.maxVerts&&same(run[i],v,material,u)){g=run[i];break;}}
     else if(run.length){if(run[0].n+N<=CFG.maxVerts&&same(run[0],v,material,u))g=run[0];else flush();}
     add(g||open(v,material,u),camera,scene,geometry,material,object);return;}}}
  flush();return drawOne.call(this,camera,scene,geometry,material,object,group);};

 /* 장면 하나를 그리는 동안만 모은다. three 가 그 장면을 닫기 전(onAfterRender)에 남은 것을 모두 그린다 */
 R.render=Object.assign(function(scene,camera){
  flush();const outer=live;if(!on||broken||!scene?.isScene||!camera?.isCamera||camera.isArrayCamera||gl.isContextLost?.()){live=false;try{return renderAll.apply(this,arguments);}finally{live=outer;}}
  if(!outer)try{if(waiting.length)ripen();if(!slots&&byKey.size>waiting.length)register(camera);}catch(e){fail(e);}
  const had=own(scene,'onAfterRender'),prev=scene.onAfterRender,end=function(){flush();return prev?.apply(this,arguments);};scene.onAfterRender=end;live=true;stats.passes++;
  try{return renderAll.apply(this,arguments);}
  finally{live=outer;if(run.length){for(const g of run)g.list.length=0;run=[];}/* 그리는 도중 오류로 끝난 장면 */
   if(scene.onAfterRender===end){if(had)scene.onAfterRender=prev;else delete scene.onAfterRender;}
   if(!outer&&waiting.length&&!broken&&R.getRenderTarget()===null)try{prepare(scene,camera);}catch(e){fail(e);}}
 },renderAll);
 /* 그래픽 카드가 끊기면 버퍼와 셰이더가 모두 사라진다 → 되살아난 뒤 처음부터 다시 준비한다 */
 const forget=()=>{slots=null;byProgram=new WeakMap();byKey=new Map();waiting=[];run=[];};
 R.domElement?.addEventListener?.('webglcontextlost',forget);R.domElement?.addEventListener?.('webglcontextrestored',forget);
 return{inspect:()=>({variants:byKey.size,waiting:waiting.length,registered:!!slots,broken})};
}
function tick(){try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three,R=r?.renderer;if(!R||typeof R.renderBufferDirect!=='function'||!R.properties||!r.T?.GLBufferAttribute)return;current=units.get(R);if(!current)units.set(R,current=unit(r.T,R));}catch(e){stats.errors++;lastError=String(e?.message||e).slice(0,160);}}
setInterval(tick,250);tick();
function set(v){on=!!v;try{if(on)localStorage.removeItem(KEY);else localStorage.setItem(KEY,'off');}catch(_){}return on;}
window.__STORYWORLD_DRAW_MERGE_R2087__=Object.freeze({revision:REV,CFG,set,tick,inspect:()=>({revision:REV,on,...stats,...(current?.inspect()||{}),lastError,gameplayChanged:false})});
})();
