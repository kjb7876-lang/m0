// R3158: 새 3D 보스는 작은 그림판에 찍어 화면에 붙인다. 크게 뛰어오르거나 팔·날개를 뻗는 동작에서 몸이 그림판 밖으로 나가면 가장자리가 일자로 잘린다.
//  보스 전부의 모든 동작을 되풀이하며 몸의 점이 그림판 안에 드는지 잰다. 그림판 폭은 boss3d-atelier-r1590.js 의 boxOf 와 같은 셈이고, 표의 wide 칸({동작:[[시작, 끝, 폭(m)] …]})이 그때만 넓힌다.
//  node frame-wide-cpu-check.cjs      ONLY=이름표,이름표      FIT=1 이면 고쳐 적을 wide 칸을 찍는다
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const {modules,RT,ROOT}=require('../r1590/stage.cjs');
const EL=18*Math.PI/180,COS=Math.cos(EL),SIN=Math.sin(EL),STEP=.1,FAR=9;/* 이보다 먼 점은 일부러 치워 둔 조각 */
const src=n=>fs.readFileSync(path.join(ROOT,'r96/client-source',n),'utf8');
const W0={};W0.window=W0;for(const p of 'abcde')vm.runInNewContext(src(`boss3d-kinds-${p}.js`),W0);const K=Object.assign({},...W0.__STORYWORLD_BOSS3D_KINDS__);
/** 게임 코드에서 그대로 떼어 온 wide 읽기 */const wideOf=(()=>{const m=/function wideOf\([\s\S]*?\n/.exec(src('boss3d-atelier-r1590.js'));return m?vm.runInNewContext(`(${m[0].trim()})`):()=>0;})();
const DIR=[];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)if(x||y||z)DIR.push([x,y,z]);
async function samples(id){const k=K[id],{T,GLTFLoader,MeshoptDecoder}=await modules(),b=fs.readFileSync(path.join(RT,k.glb)),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
 const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),''),M=[];let X=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)M.push(o);if(o.userData?.clips)X=o.userData;});g.scene.updateMatrixWorld(true);
 const v=new T.Vector3(),mx=new T.AnimationMixer(g.scene),B={},pick=[];
 for(const m of M){m.skeleton.bones.forEach(o=>B[o.name]=o);const P=m.geometry.attributes.position,S=m.geometry.attributes.uv1,J=m.geometry.attributes.skinIndex,G=new Map();
  for(let i=0;i<P.count;i++){const s=S?Math.round(S.getX(i)*32):0,key=s+'/'+J.getX(i);let q=G.get(key);if(!q)G.set(key,q={s,best:DIR.map(()=>[-1e9,0])});v.fromBufferAttribute(P,i);DIR.forEach((d,n)=>{const h=v.x*d[0]+v.y*d[1]+v.z*d[2];if(h>q.best[n][0])q.best[n]=[h,i];});}
  for(const q of G.values())for(const i of new Set(q.best.map(x=>x[1])))pick.push([m,q.s,i]);}
 const ends=[...(X.blade&&B[X.blade.b]?[[X.blade.b,X.blade.q]]:[]),...Object.entries(X.tails||{}),...Object.entries(X.reach||{})].filter(q=>B[q[0]]),out=[];
 for(const [c,q] of Object.entries(X.clips)){if(/m$/.test(c)&&X.clips[c.slice(0,-1)])continue;const cl=g.animations.find(a=>a.name===c);if(!cl)continue;mx.stopAllAction();mx.clipAction(cl).play();
  for(let t=0;t<cl.duration-1e-3;t+=STEP){mx.setTime(t);g.scene.updateMatrixWorld(true);const on=q.vis&&new Set([0,...q.vis.filter(x=>x[0]<=t+1e-6).pop()[1]]);let r=0;
   for(const [m,s,i] of pick){if(on&&!on.has(s))continue;m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);const x=Math.abs(v.x),y=Math.abs((v.y-(k.mid||1.12))*COS-v.z*SIN);if(x<FAR&&y<FAR)r=Math.max(r,x,y);}
   let e=0;for(const [n,p] of ends){v.fromArray(p).applyMatrix4(B[n].matrixWorld);e=Math.max(e,Math.abs(v.x),Math.abs((v.y-(k.mid||1.12))*COS-v.z*SIN));}
   out.push({c,t,r,box:Math.max(k.tight,Math.min(k.box||5.6,2*(e+.34)))});}}
 return out;}
const MAX=13;
(async()=>{let n=0,bad=0;const fit={};
 for(const id of process.env.ONLY?process.env.ONLY.split(','):Object.keys(K)){const k=K[id],S=await samples(id),over=s=>s.r-Math.max(s.box,wideOf(k,s.c,s.t))/2,cut=S.filter(s=>over(s)>-.02);n++;if(cut.length)bad++;const w=[...cut].sort((a,b)=>over(b)-over(a))[0];
  if(cut.length||process.env.ONLY)console.log(`${cut.length?'FAIL':'ok  '} ${id}: 모든 동작이 그림판 안에 듦`+(w?` (잘리는 자세 ${cut.length}/${S.length}, 가장 심한 곳 ${w.c} ${w.t.toFixed(1)}초 ${(over(w)*100).toFixed(0)} cm)`:''));
  if(process.env.FIT){const o={};for(const s of S){if(s.r-s.box/2<=-.02)continue;const L=o[s.c]??=[],z=L[L.length-1],a=+Math.max(0,s.t-STEP).toFixed(2),b=+(s.t+STEP).toFixed(2),f=Math.min(MAX,+(2*(s.r+.12)).toFixed(1));if(z&&a<=z[1]+.21){z[1]=b;z[2]=Math.max(z[2],f);}else L.push([a,b,f]);}if(Object.keys(o).length)fit[id]=o;}
  for(const [c,L] of Object.entries(k.wide||{}))if(!S.some(s=>s.c===c)||!L.every(w=>w.length===3&&w[0]<w[1]&&w[2]>k.tight&&w[2]<=MAX)){bad++;console.log(`FAIL ${id}: wide 칸 ${c} 의 꼴이 맞지 않음`);}}
 if(process.env.FIT)fs.writeFileSync(process.env.FIT,JSON.stringify(fit));console.log(JSON.stringify({보스:n,fail:bad}));process.exitCode=bad?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
