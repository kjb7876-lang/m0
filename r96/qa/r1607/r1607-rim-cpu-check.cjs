// R1607 페르소나 '몸 안쪽의 흰 선' — 밝은 바깥 테가 팔·몸이 겹치는 자리 안쪽에까지 서서, 휴대폰 크기에서 몸이 흰 선으로 토막 나 보였다(7분야 1차 심사, 12-24).
//  밝은 껍질은 몸 뒤로 물려 두어, 앞뒤가 그보다 벌어진 자리에만 선이 선다. 페르소나만 더 깊이 물리되, 바닥 가까이에서는 바닥에 묻히지 않게 예전 깊이로 돌아온다(Node, 그래픽 없음).
//  ① 페르소나: 허리 위 30cm, 발치 9.6cm, 사이는 매끄럽게 ② 다른 영웅의 껍질 셰이더는 글자 하나 안 바뀜 ③ 먹선(어두운 선)은 그대로 ④ 탑에서는 밝은 테가 없음(그대로)
//  예전 코드로 재 보기: R1607_SRC=<예전 파일 폴더> node …   three 는 빌드된 site 것을 쓴다(먼저 python3 scripts/build-r96.py)
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{pathToFileURL}=require('url');const R=path.join(__dirname,'..','..'),SRC=process.env.R1607_SRC||path.join(R,'client-source');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};const sha=t=>crypto.createHash('sha256').update(t).digest('hex').slice(0,16);
// 고치기 전(70825846)의 껍질 셰이더 해시: [먹선, 밝은 테]
const WAS={slayer:['d5b97cf63a35ca44','907d9dfaaff06ef5'],seoha:['d5b97cf63a35ca44','907d9dfaaff06ef5'],neon:['d5b97cf63a35ca44','907d9dfaaff06ef5'],michaela:['d5b97cf63a35ca44','907d9dfaaff06ef5'],lauren:['d5b97cf63a35ca44','907d9dfaaff06ef5'],hunter:['d5b97cf63a35ca44','907d9dfaaff06ef5'],persona:['d5b97cf63a35ca44','907d9dfaaff06ef5']};
(async()=>{const T=await import(pathToFileURL(path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js')).href);
const g={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Promise,Error,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,Symbol,RegExp};g.window=g;for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(SRC,f),'utf8'),g);const RIG=g.__STORYWORLD_HERO_RIG_R1600__,LK=g.__STORYWORLD_HERO_LOOK_R1600__;
const bin=id=>{const b=fs.readFileSync(path.join(R,`runtime-text/assets/r1600/${id}-motion.bin`));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length);};
const mount=(id,o={over:true})=>{const d=RIG.readMotion(bin(id)).def,B=d.names.map((nm,i)=>{const b=new T.Bone();b.name=nm;b.position.fromArray(d.t[i]);if(d.q)b.quaternion.fromArray(d.q[i]);return b;}),root=new T.Group();d.parents.forEach((p,i)=>(p<0?root:B[p]).add(B[i]));root.updateMatrixWorld(true);const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,.1,0,0,0,.1,0]),3));q.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1]),3));q.setIndex([0,1,2]);q.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(12),4));q.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),4));const s=new T.SkinnedMesh(q,new T.MeshStandardMaterial({name:'body'}));s.name=id+'-body-r1600';root.add(s);s.bind(new T.Skeleton(B));return LK.mount(T,root,bin(id),id,o);};
const shells=(id,o)=>{const L=mount(id,o),f=k=>L.shells.filter(s=>s.name===k).map(s=>s.material);return{L,ink:f('r1305-ink-shell')[0],pale:f('r1600-pale-shell')[0]};},text=m=>m?sha(m.vertexShader+'\n'+m.fragmentShader):null;
if(process.argv.includes('--print')){const o={};for(const id in WAS){const s=shells(id);o[id]=[text(s.ink),text(s.pale)];}console.log(JSON.stringify(o));return;}
ok(String(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'))).includes('qa/r1607/r1607-rim-cpu-check.cjs'),'배포 검사 목록에 있음');
const P=shells('persona');
// 셰이더에 적힌 물림 깊이 식을 그대로 계산해 본다: mix(가까이,깊이,smoothstep(a,b,(모델 자리의 세계 높이)-uTone.w))
{const m=/mix\(([\d.]+),([\d.]+),smoothstep\(([\d.]+),([\d.]+),\(modelMatrix\*vec4\(transformed,1\.\)\)\.y-uTone\.w\)\)/.exec(P.pale.vertexShader),at=h=>{if(!m)return NaN;const [a,b,c,d]=m.slice(1).map(Number),x=Math.min(1,Math.max(0,(h-c)/(d-c)));return a+(b-a)*x*x*(3-2*x);},hs=[0,.05,.1,.2,.3,.45,.8,1.2,1.7],v=hs.map(h=>+at(h).toFixed(3));
 ok(!!m&&Math.abs(at(1.2)-.30)<.005,'허리 위에서는 30cm 넘게 벌어진 자리에만 밝은 선이 섬(팔이 몸 앞을 지나는 자리는 대부분 그보다 가깝다)',v);ok(!!m&&Math.abs(at(0)-.096)<.002&&Math.abs(at(.1)-.096)<.01,'발치에서는 예전 깊이(9.6cm): 바닥에 묻혀 테가 끊기지 않음');
 // 30도 위에서 보면 바닥은 높이 h 인 자리 뒤로 2h 떨어져 있다 → 물림이 그보다 깊으면 바깥 테가 바닥 밑으로 사라진다
 const hid=[];for(let h=.055;h<1.7;h+=.005)if(!(at(h)<2*h))hid.push(+h.toFixed(3));ok(!!m&&hid.length===0,'어느 높이에서도 바깥 테가 바닥 뒤로 숨지 않음(본편 카메라 30도)',hid.slice(0,5));ok(v.every((x,i)=>i===0||x>=v[i-1]),'높이에 따라 매끄럽게 깊어짐');
 ok(P.pale.uniforms.uTone===P.L.uniforms.uTone&&P.pale.uniforms.uPx===P.L.uniforms.uPx,'바닥 높이와 화면 크기는 몸과 같은 값을 씀');}
const got={};for(const id in WAS){const s=shells(id);got[id]=[text(s.ink),text(s.pale)];}
{const bad=Object.keys(WAS).filter(id=>id!=='persona'&&(!WAS[id]||got[id][0]!==WAS[id][0]||got[id][1]!==WAS[id][1]));ok(bad.length===0,'다른 여섯 영웅의 먹선·밝은 테 셰이더는 그대로',bad);}
ok(!!WAS.persona&&got.persona[0]===WAS.persona[0],'페르소나의 먹선도 그대로');
ok(!shells('persona',{light:[.3,-.3],pale:false}).pale,'탑에서는 밝은 테가 없음(그대로)');
console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.error(e);process.exit(1);});
