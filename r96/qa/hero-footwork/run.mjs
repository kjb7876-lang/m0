// SW-0031. Run after build. Full mesh strain and 60 Hz world-space slip for each hero.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from '../../hospital-three-pc/site/vendor/three/build/three.module.js';
import {GLTFLoader} from '../../hospital-three-pc/site/vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../../hospital-three-pc/site/vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1}); // skip texture decoding in CPU measurements only
await MeshoptDecoder.ready;
const data=p=>fs.readFileSync(new URL('../../hospital-three-pc/site/'+p,import.meta.url));
await import('../../hospital-three-pc/site/hwando-3d-r1302.js');
await import('../../hospital-three-pc/site/hero-walk-3d-r1310.js');
const W=globalThis.__STORYWORLD_HERO_WALK3D_R1310__,graft=globalThis.__STORYWORLD_HERO_ATTACK_R1306__;
const ids=['hwando','seoha','neon','lauren','michaela','slayer','hunter','gunner','persona','ego'];
assert.equal(W.install(T),true);
assert.equal(W.install(T),false);
const round=x=>Math.round(x*1e4)/10;
for(const id of ids){
 const buf=data('assets/'+(id==='hwando'?'r1302':'r1305')+'/'+id+'-3d.glb');
 let bytes=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length);
 if(graft.path(id)){
  const extra=JSON.parse(data(graft.path(id)));
  bytes=await graft.graft(bytes,extra,id,extra.animation.name);
 }
 const {scene:model,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes,'');
 model.name='r1305-'+id+'-3d-model';
 model.updateMatrixWorld(true);
 model.position.y-=new T.Box3().setFromObject(model,true).min.y;
 const scene=new T.Scene(),group=new T.Group();
 group.name='r1305-'+id+'-3d-shared';scene.add(group);group.add(model);
 const mesh=model.getObjectByProperty('isSkinnedMesh',true),sk=mesh.skeleton;
 const bones=sk.bones.length,mixer=new T.AnimationMixer(model);
 const acts=['Idle','Walk','Attack'].map(key=>mixer.clipAction(animations.find(a=>a.name.startsWith(key))).play());
 const walk=acts[1].getClip();
 assert.equal(sk.bones.length,bones+2,id+' ankle count');
 assert.equal(sk.bones.length,sk.boneInverses.length);
 assert.equal(mixer.clipAction(walk),acts[1]);
 assert.equal(sk.bones.length,bones+2);
 assert.equal(model.rotation.y,id==='persona'?Math.PI:0);
 const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
 const v=new T.Vector3(),sole=[];
 scene.updateMatrixWorld(true);
 for(let i=0;i<position.count;i++){
  mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
  if(v.y>.4)continue;
  const left=v.x>0;
  let sum=0;
  for(let j=0;j<4;j++){
   assert.ok(skinIndex.getComponent(i,j)<sk.bones.length);
   sum+=skinWeight.getComponent(i,j);
  }
  assert.ok(Math.abs(sum-1)<.004,id+' skin weights '+sum);
  sole.push([i,left?1:0]);
 }
 assert.ok(sole.length>500);
 // SW-0031. Full mesh triangle edges, repeated per face and sampled pose.
 const index=mesh.geometry.index,rest=new Float32Array(3*position.count),pts=rest.slice();
 for(let i=0;i<position.count;i++)v.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld).toArray(rest,i*3);
 const dist=(a,i,j)=>Math.hypot(a[i]-a[j],a[i+1]-a[j+1],a[i+2]-a[j+2]);
 let stretched=0;
 for(const a of [1,2])for(const phase of [.1,.32,.64,.9]){
  acts.forEach((x,k)=>{x.time=x.getClip().duration*phase;x.setEffectiveWeight(k===a?1:0)});
  mixer.update(0);scene.updateMatrixWorld(true);
  for(let j=0;j<position.count;j++)mesh.getVertexPosition(j,v).applyMatrix4(mesh.matrixWorld).toArray(pts,3*j);
  for(let j=0;j<index.count;j++){
   const i=3*index.getX(j),k=3*index.getX(j%3===2?j-2:j+1);
   if(dist(pts,i,k)-dist(rest,i,k)>.06)stretched++;
  }
 }
 // 같은 정점이 연속 두 프레임 지면 1cm 이내일 때 수평 이동을 잰다.
 group.scale.setScalar(.96);
 acts.forEach((x,k)=>x.setEffectiveWeight(k===1?1:0));
 const slip=[];
 for(const speed of [1.5,4,6.5]){
  let sum=0,n=0,peakY=0;
  pts.fill(Infinity);
  for(let frame=0;frame<90;frame++){
   globalThis.time=frame/60;group.position.z=time*speed;
   mixer.update(0);scene.updateMatrixWorld(true);
   const state=W.ground(scene);
   assert.ok(state);
   let low=Infinity;
   for(const [i] of sole){
    mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
    low=Math.min(low,v.y);
    if(frame>20&&v.y<.01&&pts[3*i+1]<.01){
     sum+=Math.hypot(v.x-pts[3*i],v.z-pts[3*i+2]);n++;
    }
    v.toArray(pts,3*i);
   }
   peakY=Math.max(peakY,Math.abs(low-(state.flight||0)*group.scale.y));
   W.restoreGround(state);
  }
  assert.ok(n>0&&peakY<.004,id+' '+speed+' peak '+peakY);
  slip.push(round(sum/n));
 }
 delete globalThis.time;
 assert.ok(stretched<1600&&slip[0]<6&&slip[1]<19&&slip[2]<10,id+" drift "+slip);
 console.log(id,stretched,slip);
}
