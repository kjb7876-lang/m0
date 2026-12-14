// Replay the shipping pose driver with a deterministic world-space input trace.
// No player, camera, wall, gameplay clock or collision code is patched in the site.
const fs=require('node:fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.SW_URL||'http://127.0.0.1:4474/m0/';
const driver=fs.readFileSync('r96/client-source/hwando-3d-r1302.js','utf8');
const main=driver.slice(driver.indexOf('function updateModel('),driver.indexOf('const opacity=',driver.indexOf('function updateModel(')))+'}';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const heroes=['hwando','seoha','neon','lauren','michaela','slayer','hunter','gunner','persona','ego'];
async function simulate({url,main,id='hwando',bytes,fps,speed,offset,draw,close,rapid,strip=false,rotation=0}){
 const T=await import(url+'vendor/three/build/three.module.js');
 const {GLTFLoader}=await import(url+'vendor/three/examples/jsm/loaders/GLTFLoader.js');
 const {MeshoptDecoder}=await import(url+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js');
 const W=window.__STORYWORLD_HERO_WALK3D_R1310__;W.install(T);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const path='assets/'+(id==='hwando'?'r1302':'r1305')+'/'+id+'-3d.glb';
 const {scene:model,animations}=bytes?await loader.parseAsync(bytes,''):await loader.loadAsync(url+path);
 const scene=new T.Scene(),group=new T.Group();scene.add(group);group.add(model);
 group.name='r1305-'+id+'-3d-shared';model.name='r1305-'+id+'-3d-model';
 model.position.y-=new T.Box3().setFromObject(model,true).min.y;
 const mixer=new T.AnimationMixer(model),actions={};
 for(const key of ['Idle','Walk','Attack']){
  const clip=animations.find(a=>a.name.startsWith(key));actions[key.toLowerCase()]={clip,act:mixer.clipAction(clip).play()};
 }
 const player={direction:'front',moving:false},owner={x:0,y:0},scale=1;
 const drive=Function('player','group','mixer','actions','YAW_CAMERA',`
 const attach=()=>true,action=()=>player.moving?'walk':'idle',MODEL_H=1.75,SCALE=1.06,
 ATK_SEC=.5,FADE_SEC=.12,ATK_FADE_IN=.05,WALK_REF=4,YAW_RATE=9,DIR={front:0,right:Math.PI/2,left:-Math.PI/2};
 let yaw=0,yawTarget=0,lastAction='idle',lastT=NaN,lastDir=null,curAct=null,wts={idle:1,walk:0,attack:0},atkT=-1;
 return `+main)(player,group,mixer,actions,Math.PI/4+rotation);
 const r={projection:{tile:60*1.06/(1.75*Math.sqrt(1.5)*scale),zoom:1}};
 const mesh=model.getObjectByProperty('isSkinnedMesh',true),sk=mesh.skeleton,bone=name=>sk.bones.find(b=>b.name===name);
 const sole=[],v=new T.Vector3(),pelvis=bone('Pelvis'),ankles=['Sole_L','Sole_R'].map(bone);
 scene.updateMatrixWorld(true);
 for(let i=0;i<mesh.geometry.attributes.position.count;i++){
  mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
  if(v.y<.20)sole.push({i,side:v.x>0?0:1,last:null,bind:v.clone()});
 }
 // Track joint rotations relative to the GLB bind pose, not the authored bone axes.
 const orientation=b=>b.getWorldQuaternion(new T.Quaternion());
 const reverse=id==='persona';
 const legs=(reverse?['R','L']:['L','R']).map((side,index)=>{
  // Compare the same inner/outer boot vertices in all frames. Pairs span
  // the mixed shin/sole band and are nearly horizontal in the bind pose.
  const ring=sole.filter(s=>s.side===index&&(id==='persona'?s.bind.y>.065&&s.bind.y<.16:s.bind.y>.106&&s.bind.y<.134));
  const pairs=[];
  // Boots differ in width and vertex density. Pick one fixed band per foot.
  for(const [width,eps] of [[.066,.004],[.05,.006],[.035,.009],[.02,.012]]){
   pairs.length=0;
   for(const a of ring)for(const b of ring){
    const d=a.bind.clone().sub(b.bind);
    if(d.x>width&&Math.hypot(d.y,d.z)<eps)pairs.push([a,b,d.length()]);
   }
   if(pairs.length>=10)break;
  }
  if(!pairs.length)throw Error('No landmarks '+id+' '+side+' ring '+ring.length+' y '+Math.min(...sole.filter(s=>s.side===index).map(s=>s.bind.y)));
  const bones=['Thigh','Shin','Sole'].map(name=>bone(name+'_'+side));
  const inverses=bones.map(b=>orientation(b).invert());
  const lengths=bones.slice(1).map(b=>b.position.length());
  const xAxis=new T.Vector3(1,0,0);
  return ()=>{
   const [thigh,shin,sole]=bones.map((b,i)=>orientation(b).multiply(inverses[i]).normalize());
   const [hip,knee,ankle]=bones.map(b=>b.getWorldPosition(new T.Vector3()));
   const error=Math.max(Math.abs(hip.distanceTo(knee)-lengths[0]),Math.abs(knee.distanceTo(ankle)-lengths[1]));
   const relative=(a,b)=>a.clone().invert().multiply(b);
   const bend=relative(thigh,shin),boot=relative(shin,sole);
   const deviation=q=>xAxis.angleTo(xAxis.clone().applyQuaternion(q))*180/Math.PI;
   const pitch=q=>new T.Euler().setFromQuaternion(q,'YXZ').x*180/Math.PI;
   // Project the hip-to-knee vector on the avatar's forward axis.
   // Use the actual skinned joint centres after the render correction.
   const axis=new T.Vector3(0,0,1).applyQuaternion(orientation(model));
   const kneeForward=(reverse?-1:1)*knee.clone().sub(hip).dot(axis);
   const width=pairs.reduce((sum,[a,b,rest])=>sum+a.last.distanceTo(b.last)/rest,0)/pairs.length;
   return {kneeForward,width,pairs:pairs.length,knee:Math.atan2(2*(bend.w*bend.x+bend.y*bend.z),1-2*(bend.x**2+bend.y**2))*180/Math.PI,
    kneeOff:deviation(bend),ankle:pitch(boot),ankleOff:deviation(boot),lengthError:error,
    thigh:thigh.toArray(),shin:shin.toArray(),sole:sole.toArray()};
  };
 });
 let renderer,camera;
 if(draw){
  const key=new T.DirectionalLight(0xffeddd,2.35);key.position.set(-2,4,3);
  scene.add(key,new T.HemisphereLight(0xfffaff,0xa6bdd7,1.8));
  const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:0x242a37}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.003;scene.add(floor);
  const grid=new T.GridHelper(60,120,0x8996a8,0x536172);scene.add(grid);
  renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(strip?320:960,strip?304:456);renderer.setClearColor(0x19212f);
  renderer.autoClear=false;camera=close?new T.OrthographicCamera(-.69,.69,.6555,-.6555,.01,45):new T.OrthographicCamera(-1.12,1.12,1.064,-1.064,.01,45);
 }
 const rows=[],orig=new T.Vector3(),Y=new T.Vector3(0,1,0),F=new T.Vector3(0,0,1);
 const checkBones=[model,pelvis,...ankles,...['Thigh_L','Thigh_R','Shin_L','Shin_R'].map(bone)];
 const snapshot=()=>checkBones.flatMap(b=>b.matrixWorld.toArray()).concat(group.matrixWorld.toArray());
 const verify=(a,b)=>{if(a.some((x,j)=>!(Math.abs(x-b[j])<1e-7)))throw Error('Pose leaked after restore');};
 // Turn again before the first step finishes, then stop mid-recovery.
 const times=(rapid?[.5,.7+offset,.8+offset,.95+offset]:[.5,1.7+offset,2.9+offset,4.1+offset]).map(t=>Math.round(t*fps));
 for(let i=0;i<Math.round(((rapid?1.5:5.3)+offset)*fps);i++){
  const seg=times.filter(t=>i>=t).length,a=[0,0,90,-90,0][seg],ang=Math.PI/4+a*Math.PI/180;
  const active=seg>=1&&seg<=3,dx=active?Math.sin(ang)*speed:0,dz=active?Math.cos(ang)*speed:0;
  player.moving=active;player.moveVX150=dx;player.moveVY150=dz;
  if(active)player.direction=a===90?'right':a===-90?'left':'front';
  // Rotate both the ground track and the scene basis for the axis regression.
  owner.x+=(dx*Math.cos(rotation)+dz*Math.sin(rotation))/fps;
  owner.y+=(dz*Math.cos(rotation)-dx*Math.sin(rotation))/fps;
  window.time=i/fps;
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
  rows.push({i,seg,joints:legs.map(read=>read()),lo,n,slip:n.map((k,j)=>k?dist[j]/k:null),pos,rot:rot.toArray(),yaw:group.rotation.y,flight:state.flight||0,
   phase:w.time/w.getClip().duration,weight:w.weight,mix:state.mix,feet:ankles.map(b=>b.getWorldPosition(v).sub(group.position).toArray()),root:[owner.x,owner.y]});
  if(draw&&(!strip||i>=126&&i<174)){
   renderer.clear();orig.copy(group.position);orig.y+=close ? .53 : .88;
   for(let j=0;j<(strip?1:2);j++){
    camera.position.copy(F).applyAxisAngle(Y,Math.PI/4+j*Math.PI/2).multiplyScalar(6).add(orig);
    camera.position.y+=close ? .74 : 1.3;camera.lookAt(orig);
    renderer.setViewport(j*480,0,strip?320:480,strip?304:456);renderer.render(scene,camera);
   }
   await window.write(i,strip?id:'',renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]);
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
// CPU replay uses the same game driver and actual mesh with the shipped attack graft.
async function roster(page){
 const {pathToFileURL}=require('node:url'),path=require('node:path');
 const base=path.resolve('r96/hospital-three-pc/site');
 const url=pathToFileURL(base).href+'/';
 globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:1,height:1});
 require(path.join(base,'hwando-3d-r1302.js'));
 require(path.resolve(process.argv[3]||'r96/client-source/hero-walk-3d-r1310.js'));
 globalThis.window=globalThis;
 const graft=globalThis.__STORYWORLD_HERO_ATTACK_R1306__;
 for(const id of process.env.ROSTER==='1'?heroes:process.env.ROSTER.split(',')){
  const data=p=>fs.readFileSync(path.join(base,p));
  const buf=data('assets/'+(id==='hwando'?'r1302':'r1305')+'/'+id+'-3d.glb');
  let bytes=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length);
  if(graft.path(id)){
   const extra=JSON.parse(data(graft.path(id)));
   bytes=await graft.graft(bytes,extra,id,extra.animation.name);
  }
  if(page){
   // Route only the test model request to an in-memory copy with the game's attack tracks.
   const path=urlForModel(id);
   await page.route(path,r=>r.fulfill({body:Buffer.from(bytes),contentType:'model/gltf-binary'}));
   const frames=await page.evaluate(simulate,{url:browserUrl,main,id,fps:60,speed:6.5,offset:0,draw:true,strip:true});
   await page.unroute(path);
   fs.writeFileSync(out+'/'+id+'-60-6.5.json',JSON.stringify(frames));
  }else for(const fps of [60,30])for(const speed of [6.5,4,1.5]){
   if(process.env.QUICK&&(fps!==60||speed!==6.5))continue;
   const rapid=!!process.env.RAPID;
   const frames=await simulate({url,main,id,bytes,fps,speed,rapid,offset:0});
   fs.writeFileSync(out+'/'+id+'-'+fps+'-'+speed+'.json',JSON.stringify(frames));
  }
  console.log(id);
 }
}
const browserUrl=url;
const urlForModel=id=>url+'assets/'+(id==='hwando'?'r1302':'r1305')+'/'+id+'-3d.glb';
if(process.env.ROSTER&&!process.env.STRIP)roster();else (async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage();
 await p.goto(url+'assets/spirit-beasts/index.json');
 await p.addScriptTag({path:process.argv[3]||'r96/client-source/hero-walk-3d-r1310.js'});
 await p.exposeFunction('write',(i,id,b64)=>fs.writeFileSync(out+'/'+id+('000'+i).slice(-3)+'.jpg',Buffer.from(b64,'base64')));
 if(process.env.STRIP)return await roster(p);
 for(const fps of [30,60])for(const [speed,offset] of [[1.5,.1],[6.5,0],[4,.1],[6.5,.1],[6.5,.2],[6.5,.3],[6.5,.4]]){
  if((process.env.QUICK||process.env.AXES) && (offset||fps===30))continue;
  const rapid=process.env.RAPID==='1';
  const draw=!rapid&&fps===60&&!offset&&process.env.VIDEO==='1';
  const close=process.env.CLOSE==='1';
  const frames=await p.evaluate(simulate,{url,main,fps,speed,offset,draw,close,rapid});
  assert.equal(frames.length,Math.round(fps*((rapid?1.5:5.3)+offset)));
  if(rapid)for(const frame of frames){
   assert.ok(Math.min(...frame.lo)>=-.002);
   for(const j of frame.joints){
    assert.ok(j.knee>=0 && j.knee<=125 && j.kneeOff<.01 && j.lengthError<1e-5);
    assert.ok(j.ankle>=-21 && j.ankle<=37 && j.ankleOff<9 && Math.abs(j.width-1)<.03);
   }
  }
  if(process.env.AXES){
   for(let step=1;step<8;step++){
    const rotation=step*Math.PI/4;
    const rotated=await p.evaluate(simulate,{url,main,fps,speed,offset,rapid,rotation});
    let error=0;
    for(const [i,row] of rotated.entries())for(const [side,[x,y,z]] of frames[i].feet.entries()){
     const actual=row.feet[side];
     const expected=[x*Math.cos(rotation)+z*Math.sin(rotation),y,z*Math.cos(rotation)-x*Math.sin(rotation)];
     error=Math.max(error,Math.hypot(...actual.map((x,j)=>x-expected[j])));
     assert.ok(row.joints[side].ankleOff<9 && row.joints[side].kneeOff<.01);
    }
    console.log('rotated',step*45,'max deviation (mm)',error*1000);
    assert.ok(error<.001);
   }
  }
  fs.writeFileSync(out+'/'+fps+'-'+speed+'-'+offset+'.json',JSON.stringify(frames));console.log(out,fps,speed,offset);
 }
 }finally{await b.close();}
})();
