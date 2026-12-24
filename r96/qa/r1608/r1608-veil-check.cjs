// R1608 탑에서 카메라가 영웅에게 붙어 몸이 옅어질 때 — 계산 회귀(Node, 진짜 three, 그래픽 없음).
//  tower-full3d-r1487 의 placeCamera 는 옅어지기 시작하거나 끝날 때마다 영웅 안 모든 메시의 transparent·opacity·depthWrite 를 한꺼번에 다시 적는다.
//  몸의 깊이만 먼저 그리는 겹(r1600-depth-veil)이 그 값을 받아 깊이를 안 쓰게 되면, 두 번째부터 팔다리와 안감이 겹쳐 비친다.
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p));
let n=0,fail=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const w={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Error,Array,Float32Array,Float64Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder};w.window=w;
for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(String(rd('client-source/'+f)),w);const RIG=w.__STORYWORLD_HERO_RIG_R1600__,LK=w.__STORYWORLD_HERO_LOOK_R1600__;
(async()=>{const T=await import(pathToFileURL(path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js')).href);
 const src=String(rd('client-source/tower-full3d-r1487.js'));ok(/fade!==R\.heroFaded\)\{R\.heroFaded=fade;R\.hero3d\.inner\.traverse\(o=>\{if\(o\.isMesh\)\{for\(const m of [^{]*\{m\.transparent=fade;m\.opacity=ha;m\.depthWrite=!fade;/.test(src),'탑 카메라가 영웅 재질을 고쳐 적는 줄이 이 검사가 흉내 낸 것과 같음');
 for(const id of ['slayer','seoha','neon','michaela','lauren']){const b=rd(`runtime-text/assets/r1600/${id}-motion.bin`),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),d=RIG.readMotion(ab).def;
  const B=d.names.map((nm,i)=>{const q=new T.Bone();q.name=nm;q.position.fromArray(d.t[i]);q.quaternion.fromArray(d.q[i]);return q;}),inner=new T.Group();d.parents.forEach((p,i)=>(p<0?inner:B[p]).add(B[i]));inner.updateMatrixWorld(true);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,.1,0,0,0,.1,0]),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1]),3));g.setIndex([0,1,2]);g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(12),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),4));
  const m=new T.SkinnedMesh(g,new T.MeshStandardMaterial());m.name=id+'-body-r1600';inner.add(m);m.bind(new T.Skeleton(B));
  const armed=d.names.includes('Weapon');if(armed){const s=new T.Mesh(g.clone(),new T.MeshStandardMaterial());s.name=id+'-weapon-r1600';B[d.names.indexOf('Weapon')].add(s);}
  const L=LK.mount(T,inner,ab,id,{});const cam=ha=>{const fade=ha<1;if(fade!==cam.on){cam.on=fade;inner.traverse(o=>{if(o.isMesh)for(const q of Array.isArray(o.material)?o.material:[o.material]){q.transparent=fade;q.opacity=ha;q.depthWrite=!fade;q.needsUpdate=true;}});}L.fade(ha);};cam.on=false;
  const veils=()=>{const a=[];inner.traverse(o=>{if(o.name==='r1600-depth-veil')a.push(o);});return a;},good=v=>v.visible&&v.material.depthWrite&&v.material.transparent&&!v.material.colorWrite,seen=[];
  cam(1);ok(veils().every(v=>!v.visible)&&L.meshes.every(o=>o.material.depthWrite&&!o.material.transparent),id+': 또렷할 때는 깊이 겹이 없고 몸이 깊이를 씀');
  for(let i=0;i<3;i++){cam(.5);cam(.4);const v=veils();seen.push(v.length&&v.every(good));cam(1);}
  ok(seen.every(Boolean),id+': 옅어질 때마다(첫 번째·두 번째·세 번째) 몸의 깊이를 먼저 그림',seen);
  ok(veils().every(v=>!v.visible)&&L.meshes.every(o=>o.material.depthWrite&&!o.material.transparent&&o.material.opacity===1),id+': 다시 또렷해지면 원래대로');}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(2);});
