// 새 3D 보스는 작은 그림판에 찍어 게임 화면에 붙인다. 표의 box·mid·tight 가 맞지 않으면 그림판 가장자리에서 발이나 뿔, 무기가 일자로 잘린다.
//  boss3d-atelier-r1590.js 의 boxOf 와 같은 셈으로 그림판 폭을 구하고, 스물한 가지 동작의 모든 점이 그 안에 드는지 잰다(GPU 없음).
//  node frame-clip.cjs [이름표 …]      FIT=1 이면 잘리지 않는 값을 찾아 적어 준다
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const {modules,RT,ROOT}=require('../r1590/stage.cjs');
const COS=Math.cos(18*Math.PI/180),SIN=Math.sin(18*Math.PI/180),MINE=['signaldevourer','corecarrier','phantomreplica','nightmareking','wrongwaywitness','rooftopcustodian','chipfirewall','blueexecutor'];
const rows=()=>{const W={};W.window=W;vm.runInNewContext(fs.readFileSync(path.join(ROOT,'r96/client-source/boss3d-kinds-d.js'),'utf8'),W);return Object.assign({},...W.__STORYWORLD_BOSS3D_KINDS__);};
async function samples(file){
 const {T,GLTFLoader,MeshoptDecoder}=await modules(),b=fs.readFileSync(file),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
 const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');let m=null,X=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)m=o;if(o.userData?.clips)X=o.userData;});
 const S=m.geometry.attributes.uv1,B=Object.fromEntries(m.skeleton.bones.map(o=>[o.name,o])),mx=new T.AnimationMixer(g.scene),v=new T.Vector3(),out=[];
 const ends=[...(X.blade&&B[X.blade.b]?[[X.blade.b,X.blade.q]]:[]),...Object.entries(X.tails||{}),...Object.entries(X.reach||{})].filter(q=>B[q[0]]);
 for(const [c,q] of Object.entries(X.clips)){const cl=g.animations.find(a=>a.name===c);if(!cl&&q.of)continue;/* 쓸기·덮치기는 duelS 한 동작의 토막이라 이름표만 있다. 그 몸은 duelS 에서 잰다 */mx.stopAllAction();mx.clipAction(cl).play();
  for(let t=0;t<cl.duration-1e-3;t+=c.startsWith('atk')?.06:.12){mx.setTime(t);g.scene.updateMatrixWorld(true);const raw=[],on=new Set([0,...q.vis.filter(x=>x[0]<=t+1e-6).pop()[1]]),P=[];
   for(let i=0;i<S.count;i++){if(!on.has(Math.round(S.getX(i)*32)))continue;m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);P.push(v.x,v.y,v.z);raw.push(v.y);}
   const E=ends.map(([n,p])=>{v.fromArray(p).applyMatrix4(B[n].matrixWorld);return [v.x,v.y,v.z];});let hi=-9,lo=9,wd=0;for(let i=0;i<P.length;i+=3){const y=P[i+1]*COS-P[i+2]*SIN;hi=Math.max(hi,y);lo=Math.min(lo,y);wd=Math.max(wd,Math.abs(P[i]));}
   out.push({c,t,hi,lo,wd,E,P,raw});}}
 return out;}
const want=(s,k)=>{let m=0;for(const [x,y,z] of s.E)m=Math.max(m,Math.abs(x),Math.abs((y-k.mid)*COS-z*SIN));let w=0;/* R3158 표의 wide 칸: 그 동작의 그때만 넓힌 폭 */for(const q of k.wide?.[s.c]||k.wide?.[s.c.replace(/m$/,'')]||[])if(s.t>=q[0]&&s.t<=q[1])w=Math.max(w,q[2]);return Math.max(k.tight,Math.min(k.box,2*(m+.34)),w);};
/** 그림판 밖으로 나간 깊이(m) */const over=(s,k)=>{const h=want(s,k)/2;return Math.max(s.hi-k.mid*COS-h,k.mid*COS-s.lo-h,s.wd-h);};
const worst=(S,k)=>S.map(s=>({c:s.c,t:s.t,o:over(s,k)})).sort((a,b)=>b.o-a.o)[0];
module.exports={rows,samples,over,worst,want,MINE};
if(require.main===module)(async()=>{let n=0,fail=0;const K=rows(),only=process.argv.slice(2);
 for(const id of only.length?only:MINE){const k=K[id],S=await samples(process.env.GLB||path.join(RT,k.glb)),st=S.filter(s=>/^(idle|walk)/.test(s.c));
  for(const [m,L] of [['서기·걷기',st],['모든 동작',S]]){n++;const w=worst(L,k),ok=w.o<=-.02;if(!ok)fail++;const cut=L.filter(s=>over(s,k)>-.02).length;console.log((ok?'ok  ':'FAIL')+` ${id} ${m}: 그림판 안에 듦 (가장 빠듯한 곳 ${w.c} ${w.t.toFixed(2)}초 ${(w.o*100).toFixed(0)} cm, 잘리는 자세 ${cut}/${L.length})`);}
  if(process.env.FIT){const a=Math.max(...st.map(s=>s.hi)),b=Math.min(...st.map(s=>s.lo)),x=Math.max(...st.map(s=>s.wd)),mid=+((a+b)/2/COS).toFixed(2);let tight=+(Math.max(a-b,2*x)+.24).toFixed(1),box=9;while(tight<9&&worst(S,{mid,tight,box}).o>-.04)tight=+(tight+.1).toFixed(1);
   while(box>tight&&worst(S,{mid,tight,box:+(box-.1).toFixed(1)}).o<=-.04)box=+(box-.1).toFixed(1);const q={box,mid,tight},w=worst(S,q);console.log('     맞는 값',JSON.stringify(q),'가장 빠듯한 곳',w.c,w.t.toFixed(2),(w.o*100).toFixed(0)+' cm');}}
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
