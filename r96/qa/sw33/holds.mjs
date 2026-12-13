// Actual GLB and mixer. Compare model-local grip and blade direction throughout both stops.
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
const ids=['hwando','ego','slayer'];
assert.equal(W.install(T),true);
assert.equal(W.install(T),false);

let peak=0;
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
 const mixer=new T.AnimationMixer(model);
 const acts=['Idle','Walk','Attack'].map(key=>mixer.clipAction(animations.find(a=>a.name.startsWith(key))).play());
  const mount=new T.Group();
  mount.name=id==='slayer'?'r1309-slayer-greatsword':'r1313-'+id+'-weapon';
  (model.getObjectByName('Weapon_Socket_R')||model.getObjectByName('Weapon_Socket')).add(mount);
  const win={__STORYWORLD_HERO_WALK3D_R1310__:W,__STORYWORLD_PHASE1__:{controller:{state:{three:{T,scene}}}},
   __STORYWORLD_HWANDO3D_R1302__:{inspect:()=>({weights:{idle:0,walk:0,attack:1}})},player:{moving:false,attackAnim:.5},time:0};
  new Function('window','setInterval',(process.argv[2]?fs.readFileSync(process.argv[2]):data('hero-sword-combo-3d-r1347.js')).toString())(win,cb=>cb());
  const combo=win.__STORYWORLD_SWORD_COMBO_R1347__;
 const P=combo.pure;
 // Drive eight uninterrupted attacks through the normal tracker before sampling preview boundaries.
 const stops=new Map();
 for(let n=0;n<480;n++){
  const p=(n%60)/60;
  win.time=n/120;win.player.attackAnim=(1-p)*.5;
  acts.forEach((a,i)=>{a.time=p*a.getClip().duration;a.setEffectiveWeight(i===2?1:0);});
  mixer.update(0);scene.updateMatrixWorld(true);scene.onBeforeRender();
  const pose=combo.inspect().last[id],mv=P.MOVES[pose?.idx];
  if(mv){
   const d=pose.t-mv.strike;
   if(d>-.244&&d<-.141||d>.001&&d<.099){
    const key=mv.id+(d<0?'-ready':'-hit');
    const tip=mount.localToWorld(new T.Vector3(0,1,0));
    if(!stops.has(key))stops.set(key,{tip,frames:0});
    const stop=stops.get(key);stop.frames++;peak=Math.max(peak,tip.distanceTo(stop.tip));
   }
  }
  scene.onAfterRender();
 }
 assert.equal(stops.size,16);
 for(const stop of stops.values())assert.ok(stop.frames>=4);
 for(let j=0;j<8;j++){
  const mv=P.MOVES[j];
  for(const [lo,hi] of [[mv.strike-.245,mv.strike-.14],[mv.strike,mv.strike+.10]]){
   let start,tip;
   for(let k=0;k<=10;k++){
    const p=lo+(hi-lo)*k/10;
    win.time=4+(j+p)*.5;win.player.attackAnim=(1-p)*.5;combo.preview(j,p);
    acts.forEach((a,i)=>{a.time=p*a.getClip().duration;a.setEffectiveWeight(i===2?1:0);});
    mixer.update(0);scene.updateMatrixWorld(true);scene.onBeforeRender();
    const x=mount.getWorldPosition(new T.Vector3()),y=mount.localToWorld(new T.Vector3(0,1,0));
    start??=x;tip??=y;peak=Math.max(peak,x.distanceTo(start),y.distanceTo(tip));
    scene.onAfterRender();
   }
  }
 }
 assert.equal(combo.inspect().errors,0);assert.ok(combo.inspect().freeze>0);
 console.log(id,peak);
}
if(!process.argv[2])assert.ok(peak<.001,'max pose drift '+peak);
