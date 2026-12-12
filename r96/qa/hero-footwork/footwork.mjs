// SW-0030. Build first. Node 24, no GPU. Decode the shipped geometry, skin, clips and attack grafts.
// Read all lower vertices rather than using the renderer's support points as the test oracle.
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
let frames=0,combos=0,peak=0;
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
 let maxAngle=0;
 for(const t of walk.tracks.filter(t=>/^(Sole|Shin|Thigh)_/.test(t.name))){
  const q=i=>new T.Quaternion().fromArray(t.values,4*i).normalize();
  assert.ok(q(0).angleTo(q(t.times.length-1))<.0001);
  for(let i=1;i<t.times.length;i++)maxAngle=Math.max(maxAngle,q(i-1).angleTo(q(i))*180/Math.PI);
 }
 assert.ok(maxAngle<9,id+' discontinuous step '+maxAngle);
 const y0=model.position.y;
 group.position.set(9,.37,-5);group.rotation.y=.83;group.scale.setScalar(.96);
 const draw=(weights,phase)=>{
  acts.forEach((a,i)=>{a.time=phase*a.getClip().duration;a.setEffectiveWeight(weights[i]);});
  mixer.update(0);scene.updateMatrixWorld(true);scene.onBeforeRender();
  const feet=[Infinity,Infinity],relative=group.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
  for(const [i,k] of sole){
   mesh.getVertexPosition(i,v).applyMatrix4(relative);
   feet[k]=Math.min(feet[k],v.y);
  }
  scene.onAfterRender();
  assert.equal(model.position.y,y0,id+' leaked vertical offset');
  assert.equal(group.position.y,.37,id+' changed world height');
  return feet;
 };
 const lift=[0,0],errors=[];
 scene.onBeforeRender=()=>{scene.fit=W.ground(scene);};
 scene.onAfterRender=()=>W.restoreGround(scene.fit);
 for(const weights of [[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.3,.2,.5]]){
  for(let i=0;i<32;i++){
   const feet=draw(weights,i/32);
   errors.push(Math.abs(Math.min(...feet)));frames++;
   if(weights[1]===1)for(let j=0;j<2;j++)lift[j]=Math.max(lift[j],feet[j]);
  }
 }
 assert.ok(lift.every(y=>y>.06&&y<.14),id+' lift '+lift);
 if(['hwando','slayer','ego'].includes(id)){
  // Simulate the actual pre/post sword pose hooks with an empty socket mount. No weapon pixels tested here.
  delete scene.onBeforeRender;delete scene.onAfterRender;
  const mount=new T.Group();
  mount.name=id==='slayer'?'r1309-slayer-greatsword':'r1313-'+id+'-weapon';
  (model.getObjectByName('Weapon_Socket_R')||model.getObjectByName('Weapon_Socket')).add(mount);
  const win={__STORYWORLD_HERO_WALK3D_R1310__:W,__STORYWORLD_PHASE1__:{controller:{state:{three:{T,scene}}}},
   __STORYWORLD_HWANDO3D_R1302__:{inspect:()=>({weights:{idle:0,walk:0,attack:1}})},player:{moving:false,attackAnim:.5},time:0};
  new Function('window','setInterval',data('hero-sword-combo-3d-r1347.js').toString())(win,cb=>cb());
  const combo=win.__STORYWORLD_SWORD_COMBO_R1347__;
  for(let j=0;j<8;j++)for(let i=0;i<33;i++){
   const p=i/33;win.time=(j+p)*.5;win.player.attackAnim=(1-p)*.5;combo.preview(j,p);
   errors.push(Math.abs(Math.min(...draw([0,0,1],p))));combos++;
  }
  assert.equal(combo.inspect().errors,0);
  assert.ok(combo.inspect().body>=8*30);
 }
 const n=W.inspect().fitted[id],worst=Math.max(...errors);
 assert.ok(n>0&&n<=78);
 assert.ok(worst<.003,id+' max ground error '+round(worst)+' mm');
 peak=Math.max(peak,worst);
 console.log(id,{probes:n,maxMm:round(worst),liftMm:lift.map(round),maxAngleDeg:+maxAngle.toFixed(2)});
}
assert.equal(W.inspect().errors,0);
assert.equal(frames+combos,W.inspect().frames);
// Movement clock uses rendered distance, keeps blocked, paused or teleported frames from striding.
const parent=new T.Group(),s={root:{parent},step:.5},w={time:0,enabled:true,getClip:()=>({duration:1})};
W.advance(s,w,0);parent.position.z=.1;W.advance(s,w,.1);assert.equal(w.time,.1);
w.time=.3;W.advance(s,w,.1);assert.equal(w.time,.1);
w.time=.4;W.advance(s,w,.2);assert.equal(w.time,.1);
parent.position.z=20;w.time=.45;W.advance(s,w,.25);assert.equal(w.time,.45);
console.log({frames,combos,peakMm:round(peak),errors:W.inspect().errors});
