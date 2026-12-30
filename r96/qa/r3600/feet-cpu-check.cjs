// R3600: 두 다리로 선 보스가 옆으로 칠 때 디딘 발이 바닥에서 끌리지 않는지 잰다(Node, GPU 없음).
//  사용자 2026-12-29 22:54Z 카드 답 "총지배인과 심한 보스들까지"(발이 .4 m 넘게 미끄러지던 보스 열둘의 옆 공격 열일곱).
//  ① 끌림: 발목이 바닥 높이에 있는 동안 가로로 간 길이. 다시 지은 열일곱은 .15 m 안, 나머지 모든 두 다리 보스는 .40 m 안(다시 나빠지지 않게)
//  ② 닿는 순간 두 발이 바닥에 있다  ③ 한 칸(1/60초)에 발이 .25 m 넘게 튀지 않는다  ④ 처음과 끝이 선 자세와 이어진다(3.5 cm, 원래 동작의 가장 큰 이음이 3.4 cm)
//  node feet-cpu-check.cjs     ONLY=이름표,이름표     GLB=파일 이면 그 모델로 잰다
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const {modules,RT,ROOT}=require('../r1590/stage.cjs');
const REDO={grandmanager:['atk1S','atk2S'],whiteguest:['atk1S','atk2S'],slothMan:['atk1S','atk2S'],kitchenOverseer:['atk1S','atk2S'],whiteshooter:['atk2S'],stabilizer:['atk2S'],cultseal:['atk1S'],gravekeeper:['atk2S'],corecarrier:['atk1S'],kangjaeheon:['atk1S'],rivalsuper:['atk1S','atk2S'],paperking:['atk2S']};
const W0={};W0.window=W0;for(const p of 'abcde')vm.runInNewContext(fs.readFileSync(path.join(ROOT,`r96/client-source/boss3d-kinds-${p}.js`),'utf8'),W0);const K=Object.assign({},...W0.__STORYWORLD_BOSS3D_KINDS__);
async function measure(file){const {T,GLTFLoader,MeshoptDecoder}=await modules(),b=fs.readFileSync(file),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const B={};let X=null;g.scene.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.userData?.clips)X=o.userData;});if(!X||!['ftR','ftL','thR','thL','hips'].every(n=>B[n]))return null;
 const mx=new T.AnimationMixer(g.scene);let now='';const at=(c,t)=>{if(now!==c){mx.stopAllAction();mx.clipAction(g.animations.find(a=>a.name===c)).play();now=c;}mx.setTime(t);g.scene.updateMatrixWorld(true);};
 const pos=n=>new T.Vector3().setFromMatrixPosition(B[n].matrixWorld),o={},N=['hips','ftR','ftL'];
 for(const c of ['atk1S','atk2S']){const cl=g.animations.find(a=>a.name===c);if(!cl||!X.clips[c])continue;const D=cl.duration,dt=1/60,F=[],cut=(X.clips[c].vis||[]).slice(1).map(v=>v[0]),hit=X.clips[c].hit||.86;
  for(let t=0;t<=D;t+=dt){at(c,t);F.push({t,R:pos('ftR'),L:pos('ftL')});}
  /* 그림을 갈아 끼우는 앞뒤 .05초는 발목 뼈가 새 그림의 자리로 옮겨 가는 것이라 빼고 잰다 */const near=t=>cut.some(s=>Math.abs(t-s)<.05);let drag=0,hop=0;const air={};
  for(const k of ['R','L']){const lo=Math.min(...F.map(f=>f[k].y));for(let i=1;i<F.length;i++){const a=F[i-1][k],q=F[i][k];if(near(F[i].t))continue;hop=Math.max(hop,q.distanceTo(a));if(a.y<lo+.025&&q.y<lo+.025)drag+=Math.abs(q.x-a.x);}/* 바닥은 닿는 순간에 보이는 그림 안에서 가장 낮은 발목 */const a0=Math.max(0,...cut.filter(s=>s<=hit)),a1=Math.min(D,...cut.filter(s=>s>hit)),fl=Math.min(...F.filter(f=>f.t>=a0+.02&&f.t<=a1-.02).map(f=>f[k].y));at(c,hit+.02);air[k]=pos('ft'+k).y-fl;}
  let seam=0;at('idleS',0);const s=N.map(pos);for(const t of [0,D-1e-4]){at(c,t);N.forEach((n,i)=>{seam=Math.max(seam,pos(n).distanceTo(s[i]));});}
  o[c]={drag,hop,seam,air:Math.min(air.R,air.L),front:pos('ftL').x>pos('ftR').x?air.L:air.R};}
 return o;}
(async()=>{let n=0,fail=0,seen=0;const r=v=>+v.toFixed(3),ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||REDO[m.split(' ')[0]])console.log((c?'ok  ':'FAIL')+' '+m+' '+JSON.stringify(x));};
 for(const id of process.env.ONLY?process.env.ONLY.split(','):Object.keys(K)){const f=process.env.GLB||path.join(RT,K[id].glb);if(!fs.existsSync(f)){ok(false,id+' 모델 파일이 있음',f);continue;}const o=await measure(f);if(!o){ok(!REDO[id],id+' 두 다리 뼈가 있음',0);continue;}seen++;
  for(const c in o){const q=o[c],re=REDO[id]?.includes(c);ok(q.drag<(re?.15:.40),`${id} ${c} ① 디딘 발이 끌린 길이`,r(q.drag));if(!re)continue;
   ok(q.front<.05,`${id} ${c} ② 닿는 순간 앞발이 바닥에 있음`,r(q.front));ok(q.hop<.25,`${id} ${c} ③ 발이 튀지 않음`,r(q.hop));ok(q.seam<.035,`${id} ${c} ④ 선 자세와 이어짐`,r(q.seam));}}
 if(!process.env.ONLY)ok(seen>=40,'전수 두 다리 보스를 마흔 넘게 잼',seen);console.log(JSON.stringify({검사:n,두다리보스:seen,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
