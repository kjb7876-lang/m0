// R4579 내리친 무기 끝이 바닥에 눌려 뭉툭해지지 않는다(Node, GPU 없음). 네 공격이 있는 보스 모두의 실제 모델에서, 치는 때 팔과 무기의 점이
//  엔진이 그 순간에 쓰는 바닥(표의 hover 와 sink) 밑으로 얼마나 내려가는지 잰다. PART=0..3 으로 나눠 돌릴 수 있고, ONLY=보스,보스 로 몇만 본다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const {modules,RT,stage}=require('../r1590/stage.cjs'),ROOT=path.join(__dirname,'../..');
const kinds=()=>{const W={};W.window=W;for(const q of 'abcde')vm.runInNewContext(fs.readFileSync(path.join(ROOT,`client-source/boss3d-kinds-${q}.js`),'utf8'),W);return Object.assign({},...W.__STORYWORLD_BOSS3D_KINDS__);};
const BODY=/^(root|hips|spine|chest|neck|head|th[LR]|sh[LR]|ft[LR]|sk|c\d|base|b[LR]$|cr|cA|cB|cC|cE|cF|cG|st\d|eye|pup|core|tk|r\d)/,ARM=/^(hand|hn|fore|arm|wp|blade|gun|staff|ham)/i;
/* 처음 명령: 몸 밑으로 늘 늘어뜨린 꼭두각시 줄이 팔처럼 잡힌다. 쉴 때도 같은 깊이라 눌림이 아니다 */const SKIP=new Set(['firstcmd']);
(async()=>{let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;if(!c||process.env.ALL)console.log((c?'ok  ':'FAIL')+' '+m+' '+JSON.stringify(x));};
 const {T,GLTFLoader,MeshoptDecoder}=await modules(),R=kinds(),S0=await stage({kid:'judge',room:{id:'samong-RC-3',layer:'DREAM',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),api=S0.api,only=process.env.ONLY?.split(','),part=process.env.PART;
 ok(typeof api.sinkOf==='function','엔진이 치는 동안 낮추는 바닥을 알려 준다');if(!api.sinkOf){process.exitCode=1;return;}
 let i9=0;for(const [kid,k] of Object.entries(R)){if(only&&!only.includes(kid)||SKIP.has(kid)||!k.glb)continue;if(!only&&part!=null&&i9++%4!==+part)continue;const b=fs.readFileSync(path.join(RT,k.glb));if(!b.includes('"duelS"'))continue;
  const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');let m=null,X=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)m=o;if(o.userData?.clips)X=o.userData;});
  const A=m.geometry.attributes,U=A.uv1,J=A.skinIndex,W=A.skinWeight,B=m.skeleton.bones;if(!U)continue;let arm=B.map(o=>{for(let b=o;b&&b.isBone;b=b.parent)if(ARM.test(b.name))return true;return false;});if(!arm.includes(true))arm=B.map(o=>!BODY.test(o.name));
  const I=[];for(let i=0;i<U.count;i+=3){let d=0;for(let j=1;j<4;j++)if(W.getComponent(i,j)>W.getComponent(i,d))d=j;if(arm[J.getComponent(i,d)])I.push([i,Math.round(U.getX(i)*32)]);}
  const mx=new T.AnimationMixer(g.scene),v=new T.Vector3();
  for(const c of ['atk1','atk2','duel'])for(const q of 'SFB'){const cl=g.animations.find(a=>a.name===c+q),M=X.clips[c+q];if(!cl||!M)continue;mx.stopAllAction();mx.clipAction(cl).play();let w=[0,0,0];
   for(const t of c==='duel'?[.94,3.7]:[.94]){mx.setTime(t);g.scene.updateMatrixWorld(true);const on=new Set([0,...M.vis.filter(x=>x[0]<=t+1e-6).pop()[1]]),s=api.sinkOf(kid,c+q,t,M);let all=0,low=0;const Y=[];
    for(const [i,set] of I){if(!on.has(set))continue;m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);Y.push(v.y+(k.hover||0)+s);}if(!Y.length)continue;Y.sort((a,b)=>a-b);const y=Y[Math.floor(Y.length*.02)];if(y<w[2])w=[t,s,+y.toFixed(2)];}
   ok(w[2]>=-.12,`${kid} ${c+q}: 치는 순간 무기 끝이 바닥에 눌리지 않음(때, 낮춘 바닥, 남은 깊이 m)`,w);}}
 console.log('R4579 눌리지 않는 무기 끝: '+(n-bad)+'/'+n+(bad?' 실패 '+bad:' 모두 통과'));process.exitCode=bad?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
