// Replay the shipping pose driver with a deterministic world-space input trace.
// No player, camera, wall, gameplay clock or collision code is patched in the site.
const fs=require('node:fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.SW_URL||'http://127.0.0.1:4474/m0/';
const driver=fs.readFileSync('r96/client-source/hwando-3d-r1302.js','utf8');
const main=driver.slice(driver.indexOf('function updateModel('),driver.indexOf('const opacity=',driver.indexOf('function updateModel(')))+'}';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
async function simulate({url,main,fps,speed,offset,draw}){
 const T=await import(url+'vendor/three/build/three.module.js');
 const {GLTFLoader}=await import(url+'vendor/three/examples/jsm/loaders/GLTFLoader.js');
 const {MeshoptDecoder}=await import(url+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js');
 const W=window.__STORYWORLD_HERO_WALK3D_R1310__;W.install(T);
 const {scene:model,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url+'assets/r1302/hwando-3d.glb');
 const scene=new T.Scene(),group=new T.Group();scene.add(group);group.add(model);
 group.name='r1305-hwando-3d-shared';model.name='r1305-hwando-3d-model';
 model.position.y-=new T.Box3().setFromObject(model,true).min.y;
 const mixer=new T.AnimationMixer(model),actions={};
 for(const key of ['Idle','Walk','Attack']){
  const clip=animations.find(a=>a.name.startsWith(key));actions[key.toLowerCase()]={clip,act:mixer.clipAction(clip).play()};
 }
 const player={direction:'front',moving:false},owner={x:0,y:0},scale=1;
 const drive=Function('player','group','mixer','actions',`
 const attach=()=>true,action=()=>player.moving?'walk':'idle',MODEL_H=1.75,SCALE=1.06,YAW_CAMERA=Math.PI/4,
 ATK_SEC=.5,FADE_SEC=.12,ATK_FADE_IN=.05,WALK_REF=4,YAW_RATE=9,DIR={front:0,right:Math.PI/2,left:-Math.PI/2};
 let yaw=0,yawTarget=0,lastAction='idle',lastT=NaN,lastDir=null,curAct=null,wts={idle:1,walk:0,attack:0},atkT=-1;
 return `+main)(player,group,mixer,actions);
 const r={projection:{tile:60*1.06/(1.75*Math.sqrt(1.5)*scale),zoom:1}};
 const mesh=model.getObjectByProperty('isSkinnedMesh',true),sk=mesh.skeleton,bone=name=>sk.bones.find(b=>b.name===name);
 const sole=[],v=new T.Vector3(),pelvis=bone('Pelvis'),ankles=['Sole_L','Sole_R'].map(bone);
 scene.updateMatrixWorld(true);
 for(let i=0;i<mesh.geometry.attributes.position.count;i++){
  mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
  if(v.y<.20)sole.push({i,side:v.x>0?0:1,last:null});
 }
 let renderer,camera;
 if(draw){
  const key=new T.DirectionalLight(0xffeddd,2.35);key.position.set(-2,4,3);
  scene.add(key,new T.HemisphereLight(0xfffaff,0xa6bdd7,1.8));
  const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:0x242a37}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.003;scene.add(floor);
  const grid=new T.GridHelper(60,120,0x8996a8,0x536172);scene.add(grid);
  renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(960,456);renderer.setClearColor(0x19212f);
  renderer.autoClear=false;camera=new T.OrthographicCamera(-1.12,1.12,1.064,-1.064,.01,45);
 }
 const rows=[],orig=new T.Vector3(),Y=new T.Vector3(0,1,0),F=new T.Vector3(0,0,1);
 const checkBones=[model,pelvis,...ankles,...['Thigh_L','Thigh_R','Shin_L','Shin_R'].map(bone)];
 const snapshot=()=>checkBones.flatMap(b=>b.matrixWorld.toArray()).concat(group.matrixWorld.toArray());
 const verify=(a,b)=>{if(a.some((x,j)=>!(Math.abs(x-b[j])<1e-7)))throw Error('Pose leaked after restore');};
 const times=[.5,1.7+offset,2.9+offset,4.1+offset].map(t=>Math.round(t*fps));
 for(let i=0;i<Math.round((5.3+offset)*fps);i++){
  const seg=times.filter(t=>i>=t).length,a=[0,0,90,-90,0][seg],ang=Math.PI/4+a*Math.PI/180;
  const active=seg>=1&&seg<=3,dx=active?Math.sin(ang)*speed:0,dz=active?Math.cos(ang)*speed:0;
  player.moving=active;player.moveVX150=dx;player.moveVY150=dz;
  if(active)player.direction=a===90?'right':a===-90?'left':'front';
  owner.x+=dx/fps;owner.y+=dz/fps;window.time=i/fps;
  drive(r,owner,1,{time:window.time});scene.updateMatrixWorld(true);
  const clean=snapshot();
  const state=W.ground(scene);if(!state)throw Error('ground skipped at '+i);
  const lo=[Infinity,Infinity],n=[0,0],dist=[0,0];
  for(const sample of sole){
   mesh.getVertexPosition(sample.i,v).applyMatrix4(mesh.matrixWorld);
   const {side,last}=sample;lo[side]=Math.min(lo[side],v.y);
   if(last&&last.y<=.01&&v.y<=.01){n[side]++;dist[side]+=Math.hypot(last.x-v.x,last.z-v.z);}
   (sample.last??=new T.Vector3()).copy(v);
  }
  const rot=pelvis.getWorldQuaternion(new T.Quaternion()),pos=pelvis.getWorldPosition(v).sub(group.position).toArray();
  const w=actions.walk.act;
  rows.push({i,seg,lo,n,slip:n.map((k,j)=>k?dist[j]/k:null),pos,rot:rot.toArray(),yaw:group.rotation.y,flight:state.flight||0,
   phase:w.time/w.getClip().duration,weight:w.weight,mix:state.mix,feet:ankles.map(b=>b.getWorldPosition(v).sub(group.position).toArray()),root:[owner.x,owner.y]});
  if(draw){
   renderer.clear();orig.copy(group.position);orig.y+=.88;
   for(let j=0;j<2;j++){
    camera.position.copy(F).applyAxisAngle(Y,Math.PI/4+j*Math.PI/2).multiplyScalar(6).add(orig);
    camera.position.y+=1.3;camera.lookAt(orig);
    renderer.setViewport(j*480,0,480,456);renderer.render(scene,camera);
   }
   await window.write(i,renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]);
  }
  W.restoreGround(state);verify(clean,snapshot());
 }
 // Interrupt a moving turn with an attack, a duplicate draw and a clock discontinuity.
 // The mixer pose must survive each draw. During the attack only height may be corrected.
 for(const [dt,dx,attack] of [[1/fps,.08,0],[1/fps,-.08,0],[0,0,0],[1/fps,-.08,.3],[1/fps,0,1],[.5,5,0]]){
  window.time+=dt;group.position.x+=dx;group.rotation.y+=dt*2;
  for(const [key,weight] of [['walk',1-attack],['attack',attack],['idle',0]]){
   const a=actions[key].act;a.enabled=weight>0;a.setEffectiveWeight(weight);
  }
  mixer.update(0);scene.updateMatrixWorld(true);
  const pose=snapshot(),angles=checkBones.flatMap(b=>b.quaternion.toArray());
  const state=W.ground(scene);if(!state)throw Error('No support on interruption');
  if(attack)verify(angles,checkBones.flatMap(b=>b.quaternion.toArray()));
  W.restoreGround(state);verify(pose,snapshot());
 }
 renderer?.dispose();
 return rows;
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage();
 await p.goto(url+'assets/spirit-beasts/index.json');
 await p.addScriptTag({path:process.argv[3]||'r96/client-source/hero-walk-3d-r1310.js'});
 await p.exposeFunction('write',(i,b64)=>fs.writeFileSync(out+'/'+('000'+i).slice(-3)+'.jpg',Buffer.from(b64,'base64')));
 for(const fps of [30,60])for(const [speed,offset] of [[6.5,0],[4,.1],[6.5,.1],[6.5,.2],[6.5,.3],[6.5,.4]]){
  const draw=fps===60&&!offset&&process.env.VIDEO==='1';
  const frames=await p.evaluate(simulate,{url,main,fps,speed,offset,draw});
  assert.equal(frames.length,Math.round(fps*(5.3+offset)));
  fs.writeFileSync(out+'/'+fps+'-'+speed+'-'+offset+'.json',JSON.stringify(frames));console.log(out,fps,speed,offset);
 }
 }finally{await b.close();}
})();
