// R4350 영웅 둘레의 먹선을 뺐다(사용자 2026-12-31 08:56Z 카드 "모두 빼기") — 지금·절반·뺀 모습을 같은 순간으로 견준 뒤의 답.
//  ① 아홉 영웅과 환도: 본편·탑 어디서나 둘레 껍질(먹선, 바깥 옅은 테, 칼의 먹선)이 그려지지 않음  ② 옅어졌다 돌아와도, 칼이 늦게 붙어도 다시 켜지지 않음
//  ③ 몸·칼은 그대로 보임  ④ 되돌리기: localStorage storyworld.r4350.outline='on' 이면 예전처럼 그려짐(껍질 셰이더는 r2061·r1583 검사가 지킨다)
//  옛 코드로 재 보기: R4350_SRC=<예전 파일 폴더>. three 는 빌드된 site 것을 쓴다(먼저 python3 scripts/build-r96.py)
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');const R=path.join(__dirname,'..','..'),SRC=process.env.R4350_SRC||path.join(R,'client-source');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
(async()=>{const T=await import(pathToFileURL(path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js')).href);
const boot=(files,ls)=>{const g={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Promise,Error,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,Symbol,RegExp,URLSearchParams,performance,location:{search:''},requestAnimationFrame(){},fetch:()=>Promise.reject(Error('x')),localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=v;}}};g.window=g.globalThis=g;for(const f of files)vm.runInNewContext(fs.readFileSync(path.join(SRC,f),'utf8'),g);return g;};
const bin=id=>{const b=fs.readFileSync(path.join(R,`runtime-text/assets/r1600/${id}-motion.bin`));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length);};
const geo=()=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,.1,0,0,0,.1,0]),3));q.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1]),3));q.setAttribute('uv',new T.BufferAttribute(new Float32Array(6),2));q.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(12),4));q.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),4));q.setIndex([0,1,2]);return q;};
const mount=(g,id,o)=>{const RIG=g.__STORYWORLD_HERO_RIG_R1600__,LK=g.__STORYWORLD_HERO_LOOK_R1600__,mo=RIG.readMotion(bin(id)),d=mo.def,B=d.names.map((nm,i)=>{const b=new T.Bone();b.name=nm;b.position.fromArray(d.t[i]);if(d.q)b.quaternion.fromArray(d.q[i]);return b;}),root=new T.Group();d.parents.forEach((p,i)=>(p<0?root:B[p]).add(B[i]));root.updateMatrixWorld(true);
 const s=new T.SkinnedMesh(geo(),new T.MeshStandardMaterial());s.name=id+'-body-r1600';root.add(s);s.bind(new T.Skeleton(B));return LK.mount(T,root,bin(id),id,o);};
const F16=['hero-rig-r1600.js','hero-look-r1600.js'],MODES={본편:{over:true},탑:{light:[.3,-.3],pale:false}};
const seen=(L,a)=>{for(const v of a)L.fade(v);return L.shells.filter(s=>s.visible).length;};
{const g=boot(F16,{}),ids=Object.keys(g.__STORYWORLD_HERO_LOOK_R1600__.HEROES);ok(ids.length===9,'아홉 영웅',ids);
 for(const [k,o] of Object.entries(MODES)){const bad=[],body=[];for(const id of ids){const L=mount(g,id,{...o}),first=L.shells.filter(s=>s.visible).length;if(!L.shells.length||first||seen(L,[1])||seen(L,[.4])||seen(L,[0,.3,1]))bad.push(id);if(!L.meshes.every(m=>m.visible))body.push(id);}
  ok(bad.length===0,k+': 먹선과 옅은 테가 처음에도, 옅어졌다 돌아와도 안 그려짐',bad);ok(body.length===0,k+': 몸은 그대로 보임',body);}
 const old=boot(F16,{'storyworld.r4350.outline':'on'}),off=ids.filter(id=>{const L=mount(old,id,{over:true});return seen(L,[1])!==L.shells.length||L.shells.length<2;});ok(off.length===0,'되돌리기를 켜면 아홉 영웅 모두 예전 둘레선',off);}
const hw=ls=>{const g=boot(['hwando-body-r1583.js'],ls),A=g.__STORYWORLD_HWANDO_BODY_R1583__,root=new T.Group(),b=new T.Bone();b.name='Hips';root.add(b);const s=new T.SkinnedMesh(geo(),new T.MeshStandardMaterial());root.add(s);s.bind(new T.Skeleton([b]));const k=A.dress(T,root),w=new T.Group(),G=new T.Group();w.name='r1313-hwando-weapon';G.add(root);
 const lit=()=>k.lines.filter(o=>o.visible).length,run=a=>{k.src.opacity=a;A.tend(k,1,G,1280,720,75,0,1);return lit();},r=[lit(),run(1)];w.add(new T.Mesh(geo(),new T.MeshStandardMaterial()));b.add(w);r.push(run(1),run(.4),run(1));return{r,k,body:k.body.visible};};
{const q=hw({});ok(q.k.lines.length===2&&q.r.every(v=>v===0),'환도: 몸 먹선도, 늦게 붙은 칼의 먹선도 안 그려짐',q.r);ok(q.body===true,'환도 몸은 그대로 보임');const p=hw({'storyworld.r4350.outline':'on'});ok(p.r[1]===1&&p.r[4]===2,'되돌리기를 켜면 환도도 예전 둘레선',p.r);}
ok(String(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'))).includes('qa/r4350/r4350-cpu-check.cjs'),'배포 검사 목록에 있음');
console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.error(e);process.exit(1);});
