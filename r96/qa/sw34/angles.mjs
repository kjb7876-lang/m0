// Measure the largest local joint angle delta over 96 adjacent pairs of run keys on each side.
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
await import(process.argv[2]||'../../client-source/hero-walk-3d-r1310.js');
const W=globalThis.__STORYWORLD_HERO_WALK3D_R1310__,graft=globalThis.__STORYWORLD_HERO_ATTACK_R1306__;
const ids=['hwando','seoha','neon','lauren','michaela','slayer','hunter','gunner','persona','ego'];
assert.equal(W.install(T),true);
assert.equal(W.install(T),false);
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

 const run=mixer._actions.find(a=>a.getClip().name==='SW31_Run').getClip();
 const res=[];
 for(const k of ['Shin_L','Sole_L','Thigh_L','Shin_R','Sole_R','Thigh_R']){
  const q=run.tracks.find(t=>t.name===k+'.quaternion');
  const rot=Array.from(q.times,(_,j)=>new T.Quaternion().fromArray(q.values,j*4).normalize());
  const d=rot.slice(1).map((r,i)=>rot[i].angleTo(r)*180/Math.PI);
  res.push(Math.max(...d).toFixed(1));
 }
 if(!process.argv[2])assert.ok(res.every(v=>Number(v)<9),id+' joint jump '+res);
 console.log(id,res.join(' '));
}
