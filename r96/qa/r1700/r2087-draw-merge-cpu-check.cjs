// R2087 같은 그림을 한 번에 묶어 그리기(draw-merge-r2087.js) — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  three 의 renderBufferDirect 로 들어오는 그리기 가운데, 이어지는 같은 그림(보통 섞기)과 사이에 다른 것이 끼지 않은 더하기 빛을 한 번에 그린다.
//  ① 화면 값은 그대로여야 한다: 가짜 화면(점 24개, 8비트로 반올림하며 섞음)에 옛 길과 새 길로 각각 그려 점마다 견준다
//  ② 그리기 수는 정한 만큼 줄어야 한다  ③ 묶으면 안 되는 것(몸, 깊이, 모르는 셰이더, 고리가 달린 물체, 안 준비된 셰이더)은 원래 길로 간다
//  ④ 어떤 때도 그림이 사라지면 안 된다: 장면 끝, 겹쳐 그리기, 오류, 그래픽 카드 되살리기
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.join(__dirname,'..','..'),RT=path.join(R,'runtime-text'),FILE='draw-merge-r2087.js';
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
let seed=2087;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},int=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
const read=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}};
const KEYS=['diffuse','opacity','map','mapTransform','alphaMap','alphaMapTransform','alphaTest','specularMap','specularMapTransform','envMap','envMapRotation','reflectivity','ior','refractionRatio','dfgLUT','aoMap','aoMapIntensity','aoMapTransform','lightMap','lightMapIntensity','lightMapTransform','fogDensity','fogNear','fogFar','fogColor','clippingPlanes'];

(async()=>{
const three=path.join(process.env.SITE||path.join(R,'hospital-three-pc','site'),'vendor','three','build','three.core.js');/* 먼저 python3 scripts/build-r96.py 로 site 를 만든다(다른 곳이면 SITE=) */
const T=await import(pathToFileURL(three).href);
const code=read(path.join(R,'client-source',FILE));

// ---- 가짜 그래픽 카드 ----
function machine({ls={},ready=true,target=null}={}){
 const timers=[],store=new Map(Object.entries(ls)),events={};
 const gl={ARRAY_BUFFER:34962,DYNAMIC_DRAW:35048,STREAM_DRAW:35040,FLOAT:5126,bound:null,lost:false,broken:false,uploads:0,
  createBuffer(){return{data:null,alive:true};},deleteBuffer(b){if(b)b.alive=false;},isBuffer:b=>!!b?.alive,bindBuffer(_,b){this.bound=b;},isContextLost(){return this.lost;},
  bufferData(_,src,use,off=0,len=0){if(this.broken)throw Error('올리기 실패');this.uploads++;if(!this.bound?.alive)throw Error('죽은 버퍼');this.bound.data=len?src.slice(off,off+len):src.slice(off);}};
 const props=new WeakMap(),programs=new Map(),known=new WeakSet();let pid=0;
 const programOf=(m,g)=>{const own=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey():'',key=[own,!!m.map,!!(m.vertexColors&&g?.attributes.color?.itemSize===4),m.side,m.alphaTest>0].join('|');let p=programs.get(key);
  if(!p)programs.set(key,p={id:++pid,cacheKey:key,made:true,ready:!m.vertexColors||M.ready,isReady(){return this.ready;}});return p;};
 const settle=(m,g)=>{let p=props.get(m);if(!p)props.set(m,p={});const shader={uniforms:Object.fromEntries(KEYS.map(k=>[k,{value:null}])),fragmentShader:'#include <x>',vertexShader:''};
  if(!p.currentProgram||p.__version!==m.version){if(Object.hasOwn(m,'onBeforeCompile'))m.onBeforeCompile(shader,renderer);p.uniforms=shader.uniforms;}p.currentProgram=programOf(m,g);p.__version=m.version;return p;};
 const M={ready,gl,timers,events,log:[],calls:0,inside:0,registered:known,programs,settle,
  tick(){for(const f of timers)f();}};
 const attr=(a,i)=>{const n=a.itemSize;if(a.isGLBufferAttribute){if(!known.has(a))throw Error('three 가 모르는 버퍼');if(!a.buffer.alive)throw Error('죽은 버퍼를 그림');return Array.from({length:n},(_,k)=>a.buffer.data[i*n+k]);}return Array.from({length:n},(_,k)=>a.array[i*n+k]);};
 /* 그리기 하나 → 삼각형 두 개짜리 네모들 */
 const quads=(camera,g,m,o)=>{const p=props.get(m),count=g.index?g.index.count:g.attributes.position.count,s=g.drawRange.start,e=Math.min(count,s+g.drawRange.count),out=[],f=p.uniforms.sourceFilterMatrix?.value?.elements,off=p.uniforms.sourceFilterOffset?.value;
  const at=i=>g.index?g.index.array[i]:i,mv=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);
  if(!mv.elements.every((v,i)=>Math.abs(v-o.modelViewMatrix.elements[i])<1e-4))throw Error('보는 행렬이 틀림 '+o.name);
  for(let i=s;i<e;i+=6){const pos=[],uv=[],col=[];for(let k=0;k<6;k++){const j=at(i+k),v=new T.Vector3(...attr(g.attributes.position,j)).applyMatrix4(o.matrixWorld);pos.push(v.x,v.y,v.z);if(m.map)uv.push(...attr(g.attributes.uv,j));const c=m.vertexColors?attr(g.attributes.color,j):[1,1,1,1];col.push(m.color.r*c[0],m.color.g*c[1],m.color.b*c[2],m.opacity*(c[3]??1));}
   out.push({tex:m.map||null,pos,uv,col,bl:[m.blending,m.blendSrc,m.blendDst,m.blendEquation,m.blendSrcAlpha,m.blendDstAlpha].join(),f:f?[...f,off.x,off.y,off.z]:null,depth:m.depthTest,mask:m.colorWrite});}return out;};
 const renderer={autoClear:true,sortObjects:true,info:{autoReset:true,render:{calls:0,frame:0,triangles:0},memory:{geometries:0}},properties:{get:m=>{let p=props.get(m);if(!p)props.set(m,p={});return p;}},domElement:{addEventListener:(n,f)=>(events[n]??=[]).push(f)},
  getContext:()=>gl,getRenderTarget:()=>target,setTarget(t){target=t;},
  compile(s,camera,scene){const list=[];s.traverse(o=>{if(o.material)list.push(o);});for(const o of list){settle(o.material,o.geometry);}M.compiled=(M.compiled||0)+list.length;return new Set(list.map(o=>o.material));},
  renderBufferDirect(camera,scene,g,m,o,group){if(!M.inside)throw Error('장면 밖에서 그림');settle(m,g);M.calls++;M.log.push({o,m,g,quads:quads(camera,g,m,o)});},
  render(scene,camera){M.inside++;this.info.render.frame++;try{scene.onBeforeRender(this,scene,camera,target);const L=[];scene.traverseVisible(o=>{if(!o.isMesh||!o.layers.test(camera.layers))return;for(const a of Object.values(o.geometry.attributes))if(a.isGLBufferAttribute)known.add(a);if(o.material.visible)L.push(o);});L.sort((a,b)=>a.renderOrder-b.renderOrder||a.id-b.id);
    for(const o of L){o.onBeforeRender(this,scene,camera,o.geometry,o.material,null);o.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);this.renderBufferDirect(camera,scene,o.geometry,o.material,o,null);o.onAfterRender(this,scene,camera,o.geometry,o.material,null);}
    scene.onAfterRender(this,scene,camera);}finally{M.inside--;}}};
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,10,-10,.1,100);camera.position.set(3,40,5);camera.lookAt(3,0,5);camera.updateMatrixWorld(true);
 const w={__STORYWORLD_PHASE1__:{controller:{state:{three:{T,renderer,scene,camera,commands:{rows:new Map()}}}}},addEventListener(){}};w.window=w;
 const box=vm.createContext({window:w,console,performance:{now:()=>0},setInterval:f=>timers.push(f),setTimeout:f=>f(),clearInterval(){},localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},Float32Array,WeakMap,WeakSet,Map,Set});
 M.start=()=>{vm.runInContext(code,box);M.tick();return w.__STORYWORLD_DRAW_MERGE_R2087__;};
 return Object.assign(M,{w,renderer,scene,camera,store});
}
// ---- 그림·재질 ----
const textures=Array.from({length:5},(_,i)=>{const t=new T.Texture({width:64,height:64});t.name='t'+i;return t;});
const FILTERS=[null,[.5,0,0,0,.5,0,0,0,.5,0,0,0],[1.2,0,0,0,1.2,0,0,0,1.2,.1,0,0]];
function material(tex,{add=false,alpha=1,filter=0,color=null,...more}={}){const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false,opacity:alpha,alphaTest:tex?1/255:0});
 if(color)m.color.setRGB(...color);if(add){m.blending=T.CustomBlending;m.blendSrc=T.SrcAlphaFactor;m.blendDst=T.OneFactor;m.blendSrcAlpha=T.OneFactor;m.blendDstAlpha=T.OneFactor;}
 if(tex){const v=FILTERS[filter]||[1,0,0,0,1,0,0,0,1,0,0,0],f={m:new T.Matrix3().fromArray(v),offset:new T.Vector3(v[9],v[10],v[11])};m.userData.filter=f;m.onBeforeCompile=s=>{s.uniforms.sourceFilterMatrix={value:f.m};s.uniforms.sourceFilterOffset={value:f.offset};};m.customProgramCacheKey=()=>'original-css-color-filter-v1';}
 return Object.assign(m,more);}
let at=0;
function quad(M,m,{x=rnd()*6,y=rnd()*6,s=.5+rnd()*3,order=++at,n=1,layer=0,name='q'+at,shift=null}={}){const pos=[],uv=[];for(let k=0;k<n;k++){const a=x+k*.2,b=y;pos.push(a,0,b,a+s,0,b,a+s,0,b+s,a,0,b,a+s,0,b+s,a,0,b+s);uv.push(0,0,1,0,1,1,0,0,1,1,0,1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(m.map)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const o=new T.Mesh(g,m);o.name=name;o.renderOrder=order;o.frustumCulled=false;if(shift){o.position.set(...shift);}o.updateMatrixWorld(true);if(layer)o.layers.set(layer);M.scene.add(o);return o;}
// ---- 가짜 화면 ----
const PIX=Array.from({length:24},(_,i)=>[.7+(i%6)*1.15,.6+Math.floor(i/6)*1.6]);
const texel=(t,u,v)=>{if(!t)return[1,1,1,1];const h=(textures.indexOf(t)+1)*37+Math.floor(u*4)*11+Math.floor(v*4)*5;return[(h*7%97)/97,(h*13%89)/89,(h*29%83)/83,.3+(h*17%71)/101];};
function screen(log){const buf=PIX.map(()=>[40,60,80,255]);for(const d of log)for(const q of d.quads){const [x0,,y0,x1,,,,,y1]=q.pos;PIX.forEach(([x,y],i)=>{const u=(x-x0)/(x1-x0),v=(y-y0)/(y1-y0);if(!(u>=0&&u<1&&v>=0&&v<1))return;const t=texel(q.tex,u,v),f=q.f||[1,0,0,0,1,0,0,0,1,0,0,0],a=q.col[3]*t[3];if(q.tex&&a<1/255)return;
   const src=[0,1,2].map(k=>Math.max(0,Math.min(1,f[k]*t[0]*q.col[0]+f[k+3]*t[1]*q.col[1]+f[k+6]*t[2]*q.col[2]+f[9+k]))),add=q.bl.startsWith('5,204,201'),b=buf[i];for(let k=0;k<3;k++)b[k]=Math.min(255,Math.round(add?b[k]+src[k]*a*255:b[k]*(1-a)+src[k]*a*255));b[3]=Math.min(255,Math.round(add?b[3]+a*255:b[3]*(1-a)+a*255));});}return buf;}
const near=(a,b,e=0)=>a.every((p,i)=>p.every((v,k)=>Math.abs(v-b[i][k])<=e));
/* 같은 장면을 옛 길로 한 번, 새 길로 두 번(첫 번은 셰이더 준비) 그린다 */
function pair(build,o={}){const A=machine(o),B=machine(o);const s=seed,n=at;const extraA=build(A);seed=s;at=n;const extraB=build(B);const api=B.start();
 A.renderer.render(A.scene,A.camera);A.log.length=0;A.calls=0;A.renderer.render(A.scene,A.camera);
 B.renderer.render(B.scene,B.camera);B.tick();B.renderer.render(B.scene,B.camera);B.tick();B.log.length=0;B.calls=0;B.renderer.render(B.scene,B.camera);
 return{A,B,api,extraA,extraB,same:near(screen(A.log),screen(B.log)),quads:[A,B].map(M=>M.log.reduce((n,d)=>n+d.quads.length,0))};}

ok('덧씌우기 파일이 있다',code.length>0);
if(code){
 // ---- ① ② 같은 결과, 적은 그리기 ----
 {const r=pair(M=>{for(let i=0;i<8;i++)quad(M,material(textures[0],{alpha:.2+i*.1}));});ok('이어지는 같은 그림 여덟 장을 한 번에',r.B.calls===1&&r.A.calls===8,{calls:r.B.calls});ok('  화면 값이 같다(투명도가 저마다 다름)',r.same);ok('  네모 수가 같다',r.quads[0]===8&&r.quads[1]===8,r.quads);
  ok('  차례가 같다',JSON.stringify(r.B.log.flatMap(d=>d.quads.map(q=>q.pos.map(v=>+v.toFixed(4)))))===JSON.stringify(r.A.log.flatMap(d=>d.quads.map(q=>q.pos.map(v=>+v.toFixed(4))))));}
 {const r=pair(M=>{for(let i=0;i<12;i++)quad(M,material(textures[i%3],{add:true,alpha:.1+i*.05}));});ok('번갈아 나오는 더하기 빛 세 그림 열두 장을 세 번에',r.B.calls===3,{calls:r.B.calls});ok('  화면 값이 같다',r.same);}
 {const r=pair(M=>{for(let i=0;i<12;i++)quad(M,material(textures[i%3],{alpha:.1+i*.05}));});ok('번갈아 나오는 보통 그림은 차례 때문에 묶지 않는다',r.B.calls===12&&r.same,{calls:r.B.calls});}
 {const r=pair(M=>{for(let i=0;i<4;i++)quad(M,material(textures[0],{add:true,alpha:.3}));quad(M,material(textures[1],{alpha:.7,}),{x:0,y:0,s:6});for(let i=0;i<4;i++)quad(M,material(textures[0],{add:true,alpha:.3}));});ok('더하기 빛은 사이에 낀 보통 그림을 넘지 않는다',r.B.calls===3&&r.same,{calls:r.B.calls});}
 {const r=pair(M=>{for(let i=0;i<6;i++)quad(M,material(null,{alpha:.5,color:[i/6,.2,1-i/6]}),{n:i%2?1:3});});ok('그림 없는 칠은 색이 달라도 한 번에',r.B.calls===1&&r.same,{calls:r.B.calls});ok('  네모 수가 같다',r.quads[0]===r.quads[1],r.quads);}
 {const r=pair(M=>{for(let i=0;i<9;i++)quad(M,material(textures[0],{alpha:.6,filter:Math.floor(i/3)}));});ok('색 보정(filter)이 다르면 따로, 같으면 함께',r.B.calls===3&&r.same,{calls:r.B.calls});}
 {const r=pair(M=>{for(let i=0;i<9;i++)quad(M,material(textures[0],{add:true,alpha:.3,filter:i%3}));});ok('더하기 빛도 색 보정마다 한 번',r.B.calls===3&&r.same,{calls:r.B.calls});}
 {const r=pair(M=>{for(let i=0;i<6;i++)quad(M,material(textures[0],{alpha:.6,color:[1,i/6,.5]}));});ok('재질 색이 달라도 화면 값이 같다',r.same&&r.B.calls===1,{calls:r.B.calls});}
 {const r=pair(M=>{for(let i=0;i<6;i++)quad(M,material(textures[0],{alpha:.6}),{shift:[i*.3,0,.5]});});ok('물체가 옮겨져 있어도(matrixWorld) 자리가 같다',r.same&&r.B.calls===1,{calls:r.B.calls});}
 /* 무작위 장면: 그리기 수의 기대값은 규칙(이어지는 같은 그림, 사이에 다른 것이 끼지 않은 더하기 빛)을 여기서 따로 세어 정한다 */
 const expected=L=>{let n=0,last=null,lit=new Set(),mode='';for(const {tex,add,filter,body} of L){const k=(tex?textures.indexOf(tex):'없음')+'/'+(tex?filter:0);if(body){n++;mode='';continue;}
  if(add){if(mode!=='빛'){lit=new Set();mode='빛';}if(!lit.has(k)){lit.add(k);n++;}}else{if(mode!=='보통'||last!==k)n++;mode='보통';last=k;}}return n;};
 {let bad=0,count=0,lost=0,n=0,q=0;for(let t=0;t<300;t++){let L;const r=pair(M=>{L=[];const N=int(1,40);let tex=pick(textures);for(let i=0;i<N;i++){if(rnd()<.35)tex=rnd()<.15?null:pick(textures);const it={tex,add:rnd()<.55,filter:rnd()<.8?0:int(1,2),body:rnd()<.05};L.push(it);
    quad(M,material(tex,{add:it.add,alpha:rnd(),filter:it.filter,color:rnd()<.8?null:[rnd(),rnd(),rnd()],...(it.body?{depthTest:true}:{})}),{n:tex?1:int(1,3),shift:rnd()<.2?[rnd(),0,rnd()]:null});}});
    if(!r.same)bad++;if(r.quads[0]!==r.quads[1])lost++;if(r.B.calls!==expected(L))count++;n+=r.B.calls;q+=r.A.calls;}
  ok('무작위 장면 300개의 화면 값이 모두 같다',bad===0,{bad});ok('  네모가 하나도 안 빠진다',lost===0,{lost});ok('  그리기 수가 규칙대로 센 값과 모두 같다',count===0,{count});ok('  전체로 줄어든다',n<q,{calls:n,before:q});}
 // ---- ③ 묶으면 안 되는 것 ----
 {const r=pair(M=>[quad(M,material(textures[0],{alpha:.4}))]);ok('혼자인 그림은 원래 물체와 재질로 그린다',r.B.calls===1&&r.B.log[0].o===r.extraB[0]&&r.B.log[0].m===r.extraB[0].material&&r.same);}
 const alone=(name,change,o)=>{const r=pair(M=>{const L=[];for(let i=0;i<4;i++){const q=quad(M,material(textures[0],{alpha:.5}));if(i===1||i===2)change(q,M);L.push(q);}return L;},o);const own=[1,2].every(i=>r.B.log.some(d=>d.o===r.extraB[i]));ok(name,own&&r.same&&r.quads[0]===r.quads[1],{own,same:r.same,calls:r.B.calls});};
 alone('깊이를 보는 몸은 원래 길로',q=>{q.material.depthTest=true;q.material.depthWrite=true;});
 alone('앞뒤를 두 번 그리는 재질은 원래 길로',q=>{q.material.forceSinglePass=false;});
 alone('그리기 앞에 고리가 달린 물체는 원래 길로',q=>{q.onBeforeRender=()=>{};});
 alone('그리기 뒤에 고리가 달린 물체는 원래 길로',q=>{q.onAfterRender=()=>{};});
 alone('재질에 고리가 달리면 원래 길로',q=>{q.material.onBeforeRender=()=>{};});
 alone('모르는 값(uniform)이 있는 셰이더는 원래 길로',q=>{const b=q.material.onBeforeCompile;q.material.onBeforeCompile=s=>{b(s);s.uniforms.wash={value:rnd()};};q.material.customProgramCacheKey=()=>'ink-wash';});
 alone('차례표(index)가 있는 모양은 원래 길로',q=>{q.geometry.setIndex([0,1,2,3,4,5]);});
 alone('일부만 그리는 모양은 원래 길로',q=>{q.geometry.setDrawRange(0,6);q.geometry.drawRange.start=0;q.geometry.drawRange.count=6;});
 alone('점마다 색이 있는 모양은 원래 길로',q=>{q.geometry.setAttribute('color',new T.Float32BufferAttribute(new Array(24).fill(1),4));});
 alone('알파 그림이 따로 있으면 원래 길로',q=>{q.material.alphaMap=textures[1];});
 alone('색을 안 쓰는 재질은 원래 길로',q=>{q.material.colorWrite=false;});
 {const r=pair(M=>{const L=[];for(let i=0;i<4;i++)L.push(quad(M,material(textures[0],{alpha:.5})));return L;},{ready:false});ok('묶는 셰이더가 준비되기 전에는 원래 길로(멈추지 않게)',r.B.calls===4&&r.same,{calls:r.B.calls});for(const p of r.B.programs.values())p.ready=true;r.B.tick();r.B.renderer.render(r.B.scene,r.B.camera);r.B.tick();r.B.log.length=0;r.B.calls=0;r.B.renderer.render(r.B.scene,r.B.camera);ok('  준비되면 그때부터 묶는다',r.B.calls===1&&near(screen(r.A.log),screen(r.B.log)),{calls:r.B.calls});}
 {const r=pair(M=>{for(let i=0;i<4;i++)quad(M,material(textures[0],{alpha:.5}));},{target:{isRenderTarget:true}});ok('화면이 아니라 다른 그림판에 그릴 때는 묶지 않는다',r.B.calls===4&&r.same,{calls:r.B.calls});}
 {const r=pair(M=>{const L=[];for(let i=0;i<4;i++)L.push(quad(M,material(textures[0],{alpha:.5})));return L;});const q=quad(r.B,material(textures[0],{alpha:.5}));r.B.log.length=0;r.B.renderer.render(r.B.scene,r.B.camera);ok('처음 그리는 재질은 한 번은 원래 길로 간다(그림을 올리고 셰이더를 고르는 때)',r.B.log.some(d=>d.o===q));r.B.log.length=0;r.B.renderer.render(r.B.scene,r.B.camera);ok('  다음부터 함께 묶인다',r.B.log.length===1&&r.B.log[0].quads.length===5);
  q.material.needsUpdate=true;r.B.log.length=0;r.B.renderer.render(r.B.scene,r.B.camera);ok('  재질이 바뀌면(version) 다시 한 번 원래 길로',r.B.log.some(d=>d.o===q));}
 {const r=pair(M=>{const L=[];for(let i=0;i<4;i++)L.push(quad(M,material(textures[0],{alpha:.5})));return L;});r.extraB[1].material.opacity=.05;r.extraB[2].material.userData.filter.m.elements[0]=.3;r.extraA[1].material.opacity=.05;r.extraA[2].material.userData.filter.m.elements[0]=.3;for(const M of [r.A,r.B]){M.log.length=0;M.renderer.render(M.scene,M.camera);}ok('장면마다 바뀌는 투명도와 색 보정을 따라간다',near(screen(r.A.log),screen(r.B.log)));}
 // ---- ④ 사라지면 안 된다 ----
 {const r=pair(M=>{const hook=()=>{const sub=new T.Scene(),L=[];sub.add(new T.Mesh(M.side.geometry,M.side.material));sub.children[0].updateMatrixWorld(true);M.renderer.render(sub,M.camera);};M.side=quad(M,material(textures[1],{alpha:.9}),{order:-1e6,x:0,y:0,s:5});for(let i=0;i<3;i++)quad(M,material(textures[0],{alpha:.5}));const q=quad(M,material(textures[0],{alpha:.5}));q.onBeforeRender=hook;for(let i=0;i<3;i++)quad(M,material(textures[0],{alpha:.5}));});ok('그리는 도중 다른 장면을 그려도 차례가 같다',r.same&&r.quads[0]===r.quads[1],{quads:r.quads,calls:r.B.calls});}
 {const r=pair(M=>{for(let i=0;i<5;i++)quad(M,material(textures[0],{add:true,alpha:.5}));let n=0;const prev=M.scene.onAfterRender;M.scene.onAfterRender=function(...a){n++;return prev.apply(this,a);};M.after=()=>n;});ok('장면이 묶음으로 끝나도 그 장면 안에서 다 그린다',r.B.calls===1&&r.same&&r.quads[1]===5);ok('  다른 덧씌우기의 끝 고리도 그대로 불린다',r.B.after()===3&&r.A.after()===2,{after:r.B.after()});const h=r.B.scene.onAfterRender;r.B.renderer.render(r.B.scene,r.B.camera);ok('  끝 고리를 원래대로 돌려놓는다',r.B.scene.onAfterRender===h);}
 {const r=pair(M=>{const L=[];for(let i=0;i<5;i++)L.push(quad(M,material(textures[0],{alpha:.5})));return L;});r.B.gl.broken=true;r.B.log.length=0;r.B.renderer.render(r.B.scene,r.B.camera);ok('올리기가 실패하면 원래 물체로 모두 그린다',near(screen(r.A.log),screen(r.B.log))&&r.B.log.reduce((n,d)=>n+d.quads.length,0)===5,{n:r.B.log.length});r.B.gl.broken=false;r.B.log.length=0;r.B.renderer.render(r.B.scene,r.B.camera);ok('  그 뒤로는 묶지 않는다(되풀이해서 실패하지 않게)',r.B.log.length===5&&r.api.inspect().errors===1,r.api.inspect());}
 {const r=pair(M=>{for(let i=0;i<5;i++)quad(M,material(textures[0],{alpha:.5}));});/* 그래픽 카드가 끊겼다 되살아남: 옛 버퍼는 죽고 three 는 버퍼 명단을 새로 만든다 */r.B.gl.lost=true;(r.B.events.webglcontextlost||[]).forEach(f=>f({preventDefault(){}}));r.B.gl.lost=false;const cb=r.B.gl.createBuffer;r.B.gl.isBuffer=b=>!!b?.alive&&b.gen===2;r.B.gl.createBuffer=function(){return Object.assign(cb.call(this),{gen:2});};const bd=r.B.gl.bufferData;r.B.gl.bufferData=function(...a){if(this.bound?.gen!==2)throw Error('끊기기 전 버퍼');return bd.apply(this,a);};(r.B.events.webglcontextrestored||[]).forEach(f=>f({}));
  let fine=true;for(let i=0;i<3;i++){r.B.log.length=0;r.B.renderer.render(r.B.scene,r.B.camera);fine&&=near(screen(r.A.log),screen(r.B.log));r.B.tick();}ok('그래픽 카드가 끊겼다 되살아나도 그림이 그대로이고 다시 묶는다',fine&&r.B.log.length===1&&r.api.inspect().errors===0,{n:r.B.log.length,...r.api.inspect()});}
 {const r=pair(M=>{for(let i=0;i<5;i++)quad(M,material(textures[0],{alpha:.5}));});const N=machine({});const old=r.B.w.__STORYWORLD_PHASE1__.controller.state;for(let i=0;i<5;i++)quad(N,material(textures[0],{alpha:.5}));old.three={T,renderer:N.renderer,scene:N.scene,camera:N.camera};r.B.tick();for(let i=0;i<3;i++){N.log.length=0;N.renderer.render(N.scene,N.camera);r.B.tick();}ok('렌더러가 새로 바뀌면(R1413) 새 렌더러에 다시 붙는다',N.log.length===1&&N.log[0].quads.length===5,{n:N.log.length});}
 {const r=pair(M=>{for(let i=0;i<700;i++)quad(M,material(textures[0],{alpha:.01}));});ok('아주 많은 네모(700장)도 빠짐없이',r.same&&r.quads[1]===700&&r.B.calls<=8,{calls:r.B.calls});}
 {const r=pair(M=>{for(let i=0;i<40;i++)for(let k=0;k<3;k++)quad(M,material(textures[i%2],{alpha:.4}));});ok('한 장면에 묶음이 40개여도 서로 덮어쓰지 않는다',r.same&&r.B.calls===40,{calls:r.B.calls});}
 // ---- 끄기·되풀이 ----
 {const r=pair(M=>{for(let i=0;i<5;i++)quad(M,material(textures[0],{alpha:.5}));},{ls:{'storyworld.r2087.drawMerge':'off'}});ok('설정이 off 면 예전 그대로',r.B.calls===5&&r.same);r.api.set(true);for(let i=0;i<3;i++){r.B.log.length=0;r.B.renderer.render(r.B.scene,r.B.camera);r.B.tick();}ok('  켜면 바로 묶는다',r.B.log.length===1&&!r.B.store.has('storyworld.r2087.drawMerge'),{n:r.B.log.length});r.api.set(false);r.B.log.length=0;r.B.renderer.render(r.B.scene,r.B.camera);ok('  다시 끄면 예전 그대로',r.B.log.length===5&&r.B.store.get('storyworld.r2087.drawMerge')==='off');}
 {const r=pair(M=>{for(let i=0;i<5;i++)quad(M,material(textures[0],{alpha:.5}));});const c0=r.B.compiled,b0=r.B.renderer.renderBufferDirect;for(let i=0;i<30;i++){r.B.renderer.render(r.B.scene,r.B.camera);r.B.tick();}ok('셰이더 준비를 되풀이하지 않는다',r.B.compiled===c0,{before:c0,after:r.B.compiled});ok('감싸기를 되풀이하지 않는다',r.B.renderer.renderBufferDirect===b0);
  const i=r.api.inspect();ok('점검값: 켜짐, 묶은 수, 줄인 수, 오류 0',i.on===true&&i.merged>0&&i.saved>0&&i.errors===0,i);ok('판정을 바꾸지 않는다고 적는다',i.gameplayChanged===false);}
}
// ---- 연결 ----
{const html=read(path.join(RT,'index.html')),tag='<script src="./'+FILE+'"></script>';ok('index.html 이 한 번 부른다',html.split(tag).length===2);
 ok('  셰이더 모아 만들기(R1534) 뒤에 온다',html.indexOf(tag)>html.indexOf('shader-batch-r1534.js')&&html.includes('shader-batch-r1534.js'));
 ok('runtime-text 사본이 같다',code&&read(path.join(RT,FILE))===code);ok('묶음 목록에 있다',read(path.join(R,'runtime-manifest.json')).includes(FILE)&&read(path.join(R,'runtime-inputs.json')).includes(FILE));
 ok('공개 확인 목록에 있다',read(path.join(R,'..','scripts','verify-r96-public.py')).includes(FILE));ok('CI 가 이 검사를 돌린다',read(path.join(R,'..','.github','workflows','pages.yml')).includes('r96/qa/r1700/r2087-draw-merge-cpu-check.cjs'));}
for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.pass||c.detail===undefined?'':' '+JSON.stringify(c.detail)));
const bad=checks.filter(c=>!c.pass).length;console.log(`${checks.length-bad}/${checks.length} 통과`);process.exit(bad?1:0);
})().catch(e=>{console.error('FAIL 검사가 멈춤',e.stack);process.exit(1);});
