// 닿는 순간 무기 끝이 바닥 아래로 내려가면 그림물감이 그 부분을 바닥에 눕혀(boss-paint 의 uFloor9) 뭉툭하게 눌려 보인다.
//  실제로 게임에 싣는 모델 파일을 열어, 때리는 때(.86초)부터 여운(1.04초)까지 무기 뼈에 달린 점이 바닥(표의 hover 와 동작의 sink 만큼 아래) 밑으로 얼마나 내려가는지 잰다(GPU 없음).
'use strict';
const fs=require('node:fs'),path=require('node:path');const {modules,RT}=require('../r1590/stage.cjs'),{rows}=require('./frame-clip.cjs');
/** kid → {glb, tip 무기 뼈} */
const TIPS={signaldevourer:{glb:'assets/r1590/hando01-boss-signal-devourer.glb',tip:/^(handL|clT|clO|clS)$/}};
async function measure(file,tip,hover=0){
 const {T,GLTFLoader,MeshoptDecoder}=await modules(),b=fs.readFileSync(file),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
 const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');let m=null,X=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)m=o;if(o.userData?.clips)X=o.userData;});
 const A=m.geometry.attributes,J=A.skinIndex,W=A.skinWeight,S=A.uv1,N=m.skeleton.bones.map(o=>o.name),mx=new T.AnimationMixer(g.scene),v=new T.Vector3(),out={};
 for(const c of ['atk1','atk2'])for(const q of 'SFB'){const cl=g.animations.find(a=>a.name===c+q);mx.stopAllAction();mx.clipAction(cl).play();let low=9,below=0,all=0;
  for(const t of [.86,.94,1.04]){mx.setTime(t);g.scene.updateMatrixWorld(true);const on=new Set([0,...X.clips[c+q].vis.filter(x=>x[0]<=t+1e-6).pop()[1]]);
   for(let i=0;i<J.count;i++){if(!on.has(Math.round(S.getX(i)*32)))continue;let k=0;for(let j=1;j<4;j++)if(W.getComponent(i,j)>W.getComponent(i,k))k=j;if(!tip.test(N[J.getComponent(i,k)]))continue;m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);all++;const y=v.y+hover+(X.clips[c+q].sink||0);if(y<-.02)below++;low=Math.min(low,y);}}
  out[c+q]={low:+low.toFixed(3),pct:+(100*below/Math.max(1,all)).toFixed(1),n:all};}
 return out;}
module.exports={TIPS,measure};
if(require.main===module)(async()=>{let n=0,fail=0;const only=process.argv[2];
 for(const [kid,k] of Object.entries(TIPS)){const r=await measure(only||path.join(RT,k.glb),k.tip,rows()[kid].hover);for(const c in r){n++;const ok=r[c].n>50&&r[c].low>=-.04&&r[c].pct<=2;if(!ok)fail++;console.log((ok?'ok  ':'FAIL')+` ${kid} ${c}: 닿는 동안 무기 끝 ${r[c].low} m, 바닥에 눌리는 점 ${r[c].pct}%`);}}
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
