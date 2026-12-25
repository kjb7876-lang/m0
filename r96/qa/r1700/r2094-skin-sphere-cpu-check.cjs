'use strict';
// R2094 CPU 검사: 새 3D 모델이 처음 나타나는 순간의 멈춤.
//  Three.js 는 뼈대 모델을 처음 그릴 때 앞뒤 순서를 매기려고 꼭짓점마다 뼈 행렬을 네 번씩 새로 곱해 둘레 공을 구한다(R1590 보스 하나에 0.7초쯤, 클라우드).
//  고침: 뼈 행렬은 뼈마다 한 번만 곱한다. 나오는 공은 Three.js 와 비트까지 같아야 한다(순서·잘라내기가 달라지지 않게).
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),{pathToFileURL}=require('node:url');
const ROOT=path.resolve(__dirname,'../../..'),PH=fs.readFileSync(ROOT+'/r96/runtime-text/dist/phase1.js','utf8');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패:',m);}};
(async()=>{const T=await import(pathToFileURL(ROOT+'/docs/vendor/three/build/three.core.js').href);
 const src=PH.match(/\nfunction skinSphereR2094\(T\)\{[\s\S]*?\n\}/)?.[0];ok(!!src,'skinSphereR2094 이 있음');
 const install=src?vm.runInThisContext('('+src.trim()+')'):()=>{};
 const orig=T.SkinnedMesh.prototype.computeBoundingSphere;let muls=0;const mm=T.Matrix4.prototype.multiplyMatrices;
 let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 // 모델: 꼭짓점 V개, 뼈 B개. quant = 정규화 정수 + 엇갈린 배열(meshopt GLB 와 같은 꼴)
 function model(V,B,{quant=false,morph=false,bind=true,index=4}={}){const g=new T.BufferGeometry(),P=quant?new Int16Array(V*4):new Float32Array(V*3),J=new Uint8Array(V*4),W=quant?new Uint8Array(V*4):new Float32Array(V*4);
  for(let i=0;i<V;i++){for(let k=0;k<3;k++)P[i*(quant?4:3)+k]=quant?Math.round((rnd()*2-1)*32767):rnd()*4-2;let s=0;const w=[0,0,0,0].map((_,k)=>k<index?rnd():0);if(i%5===0)w[1]=w[2]=w[3]=0;s=w.reduce((a,b)=>a+b,0)||1;for(let k=0;k<4;k++){J[i*4+k]=Math.floor(rnd()*B);W[i*4+k]=quant?Math.round(w[k]/s*255):w[k]/s;}}
  if(quant){g.setAttribute('position',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(P,4),3,0,true));g.setAttribute('skinWeight',new T.BufferAttribute(W,4,true));}else{g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));}
  g.setAttribute('skinIndex',new T.BufferAttribute(J,4));if(morph){g.morphAttributes.position=[new T.BufferAttribute(new Float32Array(V*3).map(()=>rnd()),3)];}
  const bones=[];for(let b=0;b<B;b++){const o=new T.Bone();o.position.set(rnd()-.5,rnd()-.5,rnd()-.5);if(b)bones[Math.floor(rnd()*b)].add(o);bones.push(o);}
  const m=new T.SkinnedMesh(g,new T.MeshBasicMaterial());if(morph){m.updateMorphTargets();m.morphTargetInfluences[0]=.6;}m.add(bones[0]);if(bind){m.position.set(1,2,3);m.rotation.set(.3,.2,.1);}m.updateMatrixWorld(true);m.bind(new T.Skeleton(bones));
  for(const b of bones){b.rotation.set(rnd()*2,rnd()*2,rnd()*2);b.scale.setScalar(.8+rnd()*.4);}m.updateMatrixWorld(true);return m;}
 const cases=[['보통 배열',model(6000,40)],['정규화 정수·엇갈린 배열',model(6000,40,{quant:true})],['뼈 하나',model(50,1)],['꼭짓점 하나',model(1,3)],['꼭짓점 없음',model(0,2)],['표정 섞기(morph)',model(400,8,{morph:true})],['제자리 묶음',model(800,12,{bind:false})]];
 const want=cases.map(([,m])=>{m.boundingSphere=null;orig.call(m);const s=m.boundingSphere;m.boundingSphere=null;return [...s.center.toArray(),s.radius];});
 install(T);const now=T.SkinnedMesh.prototype.computeBoundingSphere;
 cases.forEach(([nm,m],i)=>{m.computeBoundingSphere();const s=m.boundingSphere,got=[...s.center.toArray(),s.radius];ok(got.every((v,k)=>Object.is(v,want[i][k])),nm+': 둘레 공이 Three.js 와 비트까지 같음 '+JSON.stringify([got,want[i]]));});
 // 뼈 행렬 곱하기 횟수
 {const m=model(6000,40);T.Matrix4.prototype.multiplyMatrices=function(...a){muls++;return mm.apply(this,a);};m.computeBoundingSphere();T.Matrix4.prototype.multiplyMatrices=mm;ok(muls<=40,'뼈마다 한 번만 곱함 (꼭짓점 6000, 뼈 40, 곱한 수 '+muls+')');}
 // 자세가 바뀐 뒤 다시 부르면 새 자세로 센다(옛 뼈 행렬을 붙들지 않음)
 {const m=cases[0][1];m.skeleton.bones[0].position.x+=5;m.updateMatrixWorld(true);m.computeBoundingSphere();const a=[...m.boundingSphere.center.toArray(),m.boundingSphere.radius];orig.call(m);const b=[...m.boundingSphere.center.toArray(),m.boundingSphere.radius];ok(a.every((v,k)=>Object.is(v,b[k])),'자세가 바뀌면 새 자세로 셈');}
 // applyBoneTransform·getVertexPosition 을 따로 고친 모델은 그 모델 것을 쓴다
 {const m=model(200,4);let c=0;const f=m.applyBoneTransform;m.applyBoneTransform=function(...a){c++;return f.apply(this,a);};m.computeBoundingSphere();ok(c===200,'따로 고친 모델은 Three.js 길로 ('+c+')');}
 install(T);ok(T.SkinnedMesh.prototype.computeBoundingSphere===now,'두 번 불러도 한 겹');
 let safe=true;try{install({});install({SkinnedMesh:class{}});}catch(_){safe=false;}ok(safe&&!!src,'뼈대 모델이 없는 라이브러리에서도 안전');
 ok(/class ThreeRenderer[\s\S]{0,900}skinSphereR2094\(T\)/.test(PH),'그리기를 만들 때 켜짐');
 ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r1700/r2094-skin-sphere-cpu-check.cjs'),'CI 검사 줄');
 console.log((bad?'R2094 실패 '+bad+' / ':'R2094 통과 ')+n);process.exit(bad?1:0);
})().catch(e=>{console.log('실패',e);process.exit(1);});
