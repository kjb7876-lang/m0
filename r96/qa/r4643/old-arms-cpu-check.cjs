// R4643 루시퍼 덮치기(앞)에서 소매 든 팔이 가슴을 가로질러 뒤집히지 않는가(사용자 2027-01-01 "팔관절이 인체공학적이지가 않아 기괴하게 꺾여서 부자연스러워")
//  루시퍼는 서 있을 때부터 오른팔을 139도 접고 있어 r4531/elbow 의 여느 한도로는 못 잰다. 여기서는 선 자세보다 더 접지 않는지, 윗팔이 몸 안쪽으로 돌지 않는지를 잰다.
'use strict';
const fs=require('node:fs'),path=require('node:path');const {modules,RT}=require('../r1590/stage.cjs'),{K}=require('../r4160/hands-cpu-check.cjs');
const MORE=3,IN=.45;
(async()=>{const {T,GLTFLoader,MeshoptDecoder}=await modules(),b=fs.readFileSync(process.env.GLB||path.join(RT,K.lucifer.glb)),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),''),B={};let X=null;g.scene.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.userData?.clips)X=o.userData;});
const mx=new T.AnimationMixer(g.scene),at=q=>new T.Vector3().setFromMatrixPosition(B[q].matrixWorld),set=X.clips.idleF.vis[0][1][0];
const run=(c,fn)=>{const a=g.animations.find(q=>q.name===c);mx.stopAllAction();mx.clipAction(a).play();let n=0;for(let t=0;t<a.duration-1e-3;t+=1/30){const on=X.clips[c].vis?.filter(q=>q[0]<=t+1e-6).pop()?.[1];if(!on?.includes(set))continue;n++;mx.setTime(t);g.scene.updateMatrixWorld(true);
 const s=at('armR'),e=at('foreR'),w=at('handR'),u=e.clone().sub(s).setZ(0),f=w.clone().sub(e).setZ(0),side=Math.sign(s.x-at('chest').x)||1;fn(t,u.angleTo(f)*180/Math.PI,-u.x*side/u.length());}return n;};
let rest=0;run('idleF',(t,x)=>{rest=Math.max(rest,x);});let flex=0,inn=-1,tf=0,ti=0;const n=run('duelF',(t,x,i)=>{if(x>flex){flex=x;tf=t;}if(i>inn){inn=i;ti=t;}});
const T3=[['덮치기(앞)에서 그 팔을 쓰는 장면이 있음',n>30,n+'장면'],['선 자세('+rest.toFixed(0)+'도)보다 더 접지 않음',flex<=rest+MORE,flex.toFixed(0)+'도 @'+tf.toFixed(2)],['윗팔이 몸 안쪽으로 돌아 소매가 뒤집히지 않음',inn<=IN,inn.toFixed(2)+' @'+ti.toFixed(2)]];
for(const [m,ok,d] of T3)console.log(ok?'ok':'✗',m,d);const bad=T3.filter(q=>!q[1]).length;console.log(`R4643 루시퍼의 팔: ${T3.length-bad}/${T3.length}`);process.exit(bad?1:0);})();
