// R2065 EGO 바깥 테 — 어두운 지역의 몹 무리 속(PC 실제 크기 1280×720)에서 앞을 보면 먹 두건과 먹 갑옷이 갈색 바닥에 묻혔다(12-24, 같은 순간 다섯 가지 값을 게임에서 견줌).
//  옅은 테가 작은 화면에서 반 픽셀 남짓이고 어두운 회색이라 안 보였고, 발치에서는 바닥 뒤로 숨어 끊겼다.
//  ① 작은 화면에서 한 픽셀 안팎 ② 갈색 바닥·먹 갑옷보다 확실히 밝되 새하얗지 않음 ③ 허리 위에서는 몸 뒤로 멀리 비는 진짜 바깥에만(깃·팔다리 겹침에 안 섬), 발치까지 끊기지 않음
//  ④ 먹선과 다른 영웅의 껍질은 글자 하나 안 바뀜 ⑤ 탑(가까이 보는 카메라)에는 밝은 테 없음(그대로)
//  예전 코드로 재 보기: R2061_SRC=<예전 파일 폴더> node …   three 는 빌드된 site 것을 쓴다(먼저 python3 scripts/build-r96.py)
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{pathToFileURL}=require('url');const R=path.join(__dirname,'..','..'),SRC=process.env.R2061_SRC||path.join(R,'client-source');
let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};const sha=t=>crypto.createHash('sha256').update(t).digest('hex').slice(0,16);
// 고치기 전(eba03ebd) 껍질 셰이더 해시: [먹선, 밝은 테]. EGO 는 먹선만 못박는다
//  12-26 R2900: 흰 외투와 한 덩이로 붙어 보이던 기억사수의 밝은 테를 푸른빛으로 바꿔, 기억사수의 밝은 테 해시 하나만 새 값으로 다시 적음. 먹선과 다른 여덟 영웅은 그대로
const WAS=JSON.parse(fs.readFileSync(path.join(__dirname,'rim-was.json'),'utf8'));
(async()=>{const T=await import(pathToFileURL(path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js')).href);
const g={console,Math,Date,Map,WeakMap,WeakSet,Set,Object,Number,String,JSON,Promise,Error,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,Symbol,RegExp};g.window=g;for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(path.join(SRC,f),'utf8'),g);const RIG=g.__STORYWORLD_HERO_RIG_R1600__,LK=g.__STORYWORLD_HERO_LOOK_R1600__;
const bin=id=>{const b=fs.readFileSync(path.join(R,`runtime-text/assets/r1600/${id}-motion.bin`));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length);};
const mount=(id,o={over:true})=>{const d=RIG.readMotion(bin(id)).def,B=d.names.map((nm,i)=>{const b=new T.Bone();b.name=nm;b.position.fromArray(d.t[i]);if(d.q)b.quaternion.fromArray(d.q[i]);return b;}),root=new T.Group();d.parents.forEach((p,i)=>(p<0?root:B[p]).add(B[i]));root.updateMatrixWorld(true);const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,.1,0,0,0,.1,0]),3));q.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1]),3));q.setIndex([0,1,2]);q.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(12),4));q.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),4));const s=new T.SkinnedMesh(q,new T.MeshStandardMaterial({name:'body'}));s.name=id+'-body-r1600';root.add(s);s.bind(new T.Skeleton(B));return LK.mount(T,root,bin(id),id,o);};
const shells=(id,o)=>{const L=mount(id,o),f=k=>L.shells.filter(s=>s.name===k).map(s=>s.material);return{L,ink:f('r1305-ink-shell')[0],pale:f('r1600-pale-shell')[0]};},text=m=>m?sha(m.vertexShader+'\n'+m.fragmentShader):null,HERO=Object.keys(LK.HEROES);
if(process.argv.includes('--print')){const o={};for(const id of HERO){const s=shells(id);o[id]=[text(s.ink),text(s.pale)];}console.log(JSON.stringify(o));return;}
ok(String(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'))).includes('qa/r2061/r2061-rim-cpu-check.cjs'),'배포 검사 목록에 있음');
const P=shells('ego'),wide=m=>+(/\*uPx\*([\d.]+)\*gl_Position\.w/.exec(m.vertexShader)||[])[1];
// ① 굵기: 화면이 작을 때 쓰는 배율(본편 연결 파일의 하한)과 가장 클 때 배율을 그대로 읽는다
{const [,lo,hi]=(/A\.look\.screen\(q\.width,q\.height,clamp\(px\/200,([\d.]+),([\d.]+)\)/.exec(fs.readFileSync(path.join(SRC,'hero-motion-r1600.js'),'utf8'))||[]).map(Number),w=wide(P.pale)-wide(P.ink);
 ok(w*lo>=.90&&w*lo<=1.20,'작은 화면(영웅 키 75픽셀)에서 옅은 테가 한 픽셀 안팎',+(w*lo).toFixed(2));ok(w*hi<=2.4&&wide(P.ink)*lo>=1,'크게 볼 때도 2.4픽셀을 넘지 않고(스티커처럼 두꺼워지지 않음) 먹선은 그대로 한 픽셀 넘게',[+(w*hi).toFixed(2),+(wide(P.ink)*lo).toFixed(2)]);}
// ② 밝기: 게임에서 잰 갈색 바닥(.33)과 먹 갑옷(.27)에서 확실히 떨어지고, 흰 깃(.92)보다는 어두움
{const c=LK.HEROES.ego.pale,lum=.2126*c[0]+.7152*c[1]+.0722*c[2];ok(lum>=.78&&lum<=.88,'옅은 테 밝기: 어두운 바닥 위에서 보이되 새하얗지 않음',+lum.toFixed(3));ok(c[0]>=c[1]&&c[1]>=c[2]-.01&&c[0]-c[2]<=.14,'깃과 같은 따뜻한 흰빛(파랗거나 붉게 치우치지 않음)',c);}
// ③ 물림 깊이: mix(가까이,깊이,smoothstep(a,b,세계 높이-바닥 높이))
{const m=/mix\(([\d.]+),([\d.]+),smoothstep\(([\d.]+),([\d.]+),\(modelMatrix\*vec4\(transformed,1\.\)\)\.y-uTone\.w\)\)/.exec(P.pale.vertexShader),flat=+(/normalize\(mvPosition\.xyz\)\)\*([\d.]+)\*length/.exec(P.pale.vertexShader)||[])[1],at=h=>{if(!m)return flat;const [a,b,c,d]=m.slice(1).map(Number),x=Math.min(1,Math.max(0,(h-c)/(d-c)));return a+(b-a)*x*x*(3-2*x);};
 ok(at(1.0)>=.42&&at(1.5)>=.42,'허리 위: 40cm 넘게 벌어진 진짜 바깥에만(깃털과 팔이 겹치는 자리에 흰 선이 서지 않음)',[+at(1).toFixed(3),+at(1.5).toFixed(3)]);
 // 30도 위에서 보면 바닥은 높이 h 인 자리 뒤로 2h 떨어져 있다 → 물림이 그보다 깊으면 테가 바닥 밑으로 사라져 끊긴다
 const hid=[];for(let h=.06;h<1.72;h+=.005)if(!(at(h)<2*h))hid.push(+h.toFixed(3));ok(hid.length===0,'발치까지 테가 끊기지 않음(본편 카메라 30도, 바닥 뒤로 숨는 높이)',hid.length?[hid[0],hid[hid.length-1]]:[]);
 const v=[0,.05,.1,.2,.3,.45,.6,.8,1.2,1.7].map(h=>+at(h).toFixed(3));ok(v.every((x,i)=>i===0||x>=v[i-1]),'높이에 따라 매끄럽게 깊어짐',v);ok(!m||P.pale.uniforms.uTone===P.L.uniforms.uTone,'바닥 높이는 몸과 같은 값을 씀(점프·언덕에서도 맞음)');ok(P.pale.uniforms.uPx===P.L.uniforms.uPx,'화면 크기도 몸과 같은 값을 씀');}
// ④ 다른 것은 그대로
{const bad=[];for(const id of HERO){const s=shells(id),w=WAS[id];if(!w||text(s.ink)!==w[0]||id!=='ego'&&text(s.pale)!==w[1])bad.push(id);}/* 12-26 R2907: 기억사수의 흰 외투에 먹선이 까만 점으로 새던 것을 막으려고 안쪽 선이 서는 깊이(inkIn)를 .08 에서 .18 로 올려 기억사수 줄만 다시 적음 */ok(HERO.length===9&&bad.length===0,'EGO 의 먹선과 다른 여덟 영웅의 먹선·밝은 테 셰이더는 그대로(기억사수는 R1609 새 몸을 넣을 때 값을 더함)',bad);}
{const c={slayer:[.80,.66,.56],seoha:[.34,.47,.62],neon:[.40,.64,.58],michaela:[.80,.56,.68],lauren:[.70,.57,.82],hunter:[.96,.88,.78],persona:[.96,.86,.80]},bad=Object.keys(c).filter(k=>c[k].some((x,i)=>LK.HEROES[k].pale[i]!==x));ok(bad.length===0,'다른 일곱 영웅의 테 색도 그대로',bad);}
{const s=shells('ego',{light:[.3,-.3],pale:false});ok(!s.pale&&!!s.ink,'탑에서는 밝은 테가 없음(그대로)');}
console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.error(e);process.exit(1);});
