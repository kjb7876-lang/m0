// Deterministic 8-direction movement and attack handoffs with the game's updateModel.
const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url');
const site=path.resolve('r96/hospital-three-pc/site');
const driver=fs.readFileSync('r96/client-source/hwando-3d-r1302.js','utf8');
const main=driver.slice(driver.indexOf('function updateModel('),driver.indexOf('const opacity=',driver.indexOf('function updateModel(')))+'}';
const action=driver.slice(driver.indexOf('function action(){'),driver.indexOf('\n',driver.indexOf('function action(){')));
const base=process.env.SW_URL||'http://127.0.0.1:4474/m0/';
const roster='persona,hwando,seoha,neon,lauren,michaela,slayer,hunter,gunner,ego';
const [out,source='r96/client-source/hero-walk-3d-r1310.js']=process.argv.slice(2);
const video=process.env.VIDEO;
fs.mkdirSync(out,{recursive:true});
async function replay({url,id,fps,main,action,bytes,video}){
 const T=await import(url+'vendor/three/build/three.module.js');
 const {GLTFLoader}=await import(url+'vendor/three/examples/jsm/loaders/GLTFLoader.js');
 const {MeshoptDecoder}=await import(url+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js');
 const W=window.__STORYWORLD_HERO_WALK3D_R1310__;W.install(T);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const {scene:model,animations}=await loader.parseAsync(bytes||await (await fetch(url+'sim.glb')).arrayBuffer(),'');
 const scene=new T.Scene(),group=new T.Group();scene.add(group);group.add(model);
 group.name='r1305-'+id+'-3d-shared';model.name='r1305-'+id+'-3d-model';
 model.position.y-=new T.Box3().setFromObject(model,true).min.y;
 const mixer=new T.AnimationMixer(model),actions={};
 for(const key of ['Idle','Walk','Attack']){
  const clip=animations.find(a=>a.name.startsWith(key));
  const clock=key==='Attack'?[clip.duration,...clip.tracks.flatMap(t=>Array.from(t.times))]:null;
  actions[key.toLowerCase()]={clip,act:mixer.clipAction(clip).play()};
  if(clock){
   const after=[clip.duration,...clip.tracks.flatMap(t=>Array.from(t.times))];
   if(clock.length!==after.length||clock.some((t,i)=>t!==after[i]))throw Error(id+' attack clock');
  }
 }
 const player={direction:'front',moving:false},owner={x:0,y:0};
 const drive=Function('player','group','mixer','actions','YAW_CAMERA',`
 const attach=()=>true,MODEL_H=1.75,SCALE=1.06,
 ATK_SEC=.5,FADE_SEC=.12,ATK_FADE_IN=.05,WALK_REF=4,YAW_RATE=9,DIR={front:0,right:Math.PI/2,left:-Math.PI/2,back:Math.PI};
 let yaw=0,yawTarget=0,lastAction='idle',lastT=NaN,lastDir=null,curAct=null,wts={idle:1,walk:0,attack:0},atkT=-1,lastAtk=0;
 `+action+'\nreturn '+main)(player,group,mixer,actions,Math.PI/4);
 const screen={projection:{tile:60*1.06/(1.75*Math.sqrt(1.5)),zoom:1}};
 const mesh=model.getObjectByProperty('isSkinnedMesh',true),sk=mesh.skeleton;
 const v=new T.Vector3(),Y=new T.Vector3(0,1,0),F=new T.Vector3(0,0,1);
 const bone=name=>sk.bones.find(b=>b.name===name);
 const leg=['Thigh_L','Thigh_R','Shin_L','Shin_R','Sole_L','Sole_R'].map(bone);
 const joints=[bone('Pelvis'),...leg,bone('Spine_Chest'),bone('Arm_L'),bone('Arm_R')];
 const geom=mesh.geometry,P=geom.attributes.position,I=geom.index;
 const rest=new Float32Array(P.count*3),pts=rest.slice();
 const distance=(p,i,j)=>Math.hypot(p[i]-p[j],p[i+1]-p[j+1],p[i+2]-p[j+2]);
 scene.updateMatrixWorld(true);
 for(let i=0;i<P.count;i++)v.fromBufferAttribute(P,i).applyMatrix4(mesh.matrixWorld).toArray(rest,3*i);
 let render,cam;
 if(video){
  const light=new T.DirectionalLight(0xffeed8,3.6);light.position.set(-1,3,2);
  const rim=new T.DirectionalLight(0xb9d6ff,3.8);rim.position.set(1,1,-2);
  scene.add(light,rim,new T.HemisphereLight(0xe1edff,0xdcc1be,2.8));
  render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});render.setSize(960,520);
  render.setClearColor(0x343e4b);render.autoClear=false;
  cam=new T.OrthographicCamera(-1,1,1.0833,-1.0833,.01,45);
  scene.add(new T.GridHelper(100,200,0x56677d,0x536173));
 }
 const rows=[];
 const forearm=actions.attack.clip.tracks.find(t=>t.name==='Forearm_R.quaternion');
 let elbowStep=0;
 if(forearm){
  const a=new T.Quaternion(),b=new T.Quaternion();
  for(let k=4;k<forearm.values.length;k+=4){
   a.fromArray(forearm.values,k-4).normalize();b.fromArray(forearm.values,k).normalize();
   elbowStep=Math.max(elbowStep,a.angleTo(b)*180/Math.PI);
  }
 }
 let prev,phase='',previousY;
 const turns=[0,45,90,135,180,-135,-90,-45];
 // Same sequence clocks at 30 and 60 fps. Attack begins while running;
 // resume while the cast fades, then interrupt again during a hard turn.
 const at=t=>Math.round(t*fps);
 for(let i=0;i<at(6.4);i++){
  const t=i/fps;
  const a=turns[Math.max(0,Math.min(7,Math.floor((i-at(.4))/at(.6))))];
  const heading=i<at(5.2)?a:i<at(5.6)?135:0;
  const firing=(i>=at(1.8)&&i<at(2.2))||(i>=at(3.6)&&i<at(4))||(i>=at(5.3)&&i<at(5.7));
  const speed=i<at(.4)||i>=at(6)?0:i<at(1)?1.5:i<at(1.6)?4:6.5;
  player.direction=['front','right','back','left'][(Math.round(heading/90)+4)%4];
  player.moving=speed>0;player.attackAnim=firing ? .4 : 0;
  const ang=Math.PI/4+heading*Math.PI/180;
  player.moveVX150=Math.sin(ang)*speed;player.moveVY150=Math.cos(ang)*speed;
  owner.x+=player.moveVX150/fps;owner.y+=player.moveVY150/fps;
  window.time=t;drive(screen,owner,1,{time:t});scene.updateMatrixWorld(true);
  const clean=joints.flatMap(b=>b.quaternion.toArray());
  const state=W.ground(scene);if(!state)throw Error(id+' no ground '+i);
  const attack=actions.attack.act.weight;
  const angles=joints.map(b=>b.quaternion.clone().normalize());
  const changes=angles.map((a,k)=>prev?a.angleTo(prev[k])*180/Math.PI:0);
  const y=joints[0].getWorldPosition(v).y;
  const atEdge=[1.8,2.2,3.6,4,5.3,5.7].some(s=>i>=at(s)&&i<at(s+.23));
  phase=atEdge?'blend':firing?'cast':!speed?'rest':'move';
  let stretch=0,peak=0;
  // Same 10 Hz pose samples for both frame rates. Count per triangle side.
  if(!video&&i%(fps/10)===0){
   for(let j=0;j<P.count;j++)mesh.getVertexPosition(j,v).applyMatrix4(mesh.matrixWorld).toArray(pts,3*j);
   for(let j=0;j<I.count;j++){
    const p=3*I.getX(j),k=3*I.getX(j%3===2?j-2:j+1);
    const e=distance(pts,p,k)-distance(rest,p,k);
    if(e>.06)stretch++;
    peak=Math.max(peak,e);
   }
  }
  const joint=Math.max(...changes.slice(1,7));
  const gap=state.legs.map(l=>l.gap);
  const height=previousY==null?0:Math.abs(y-previousY);
  if(!Number.isFinite(stretch+peak+joint+height)||Math.min(...gap)<-.002)throw Error(id+' invalid pose '+i);
  rows.push({i,phase,heading,x:owner.x,z:owner.y,yaw:group.rotation.y,attack,joint,torso:Math.max(...changes.slice(7)),height,stretch,peak,gap});
  prev=angles;previousY=y;
  if(video&&(video==='all'||(video==='stills'&&[.2,1.3,1.8,2.04,2.2,3.85,4.4,5.55].some(s=>i===at(s))))){
   render.clear();const target=group.position.clone();target.y+=.86;
   for(let j=0;j<2;j++){
    cam.position.copy(F).applyAxisAngle(Y,Math.PI/4+j*Math.PI/2).multiplyScalar(7).add(target);
    cam.position.y+=.9;cam.lookAt(target);render.setViewport(j*480,0,480,520);render.render(scene,cam);
   }
   await window.write(i,render.domElement.toDataURL('image/jpeg',.94).split(',')[1]);
  }
  W.restoreGround(state);
  if(joints.flatMap(b=>b.quaternion.toArray()).some((x,k)=>Math.abs(x-clean[k])>1e-7))throw Error(id+' restore '+i);
 }
 // Interrupt an attack by stopping. Repeat the exact frame in the mixer
 // while moving, then exercise an idle cast and a discontinuous clock.
 if(!video){
  const draw=()=>{
   drive(screen,owner,1,{time:window.time});scene.updateMatrixWorld(true);
   const r=W.ground(scene);if(!r)throw Error(id+' interrupted ground');
   const current=joints.flatMap(b=>b.quaternion.toArray()).concat(r.legs.map(l=>l.gap));
   W.restoreGround(r);
   if(!current.every(Number.isFinite)||Math.min(...current.slice(-2))<-.002)throw Error(id+' interrupted pose');
   return current;
  };
  rows[0].forearmKey=elbowStep;
  for(let i=0;i<2*fps;i++){
   window.time=6.4+i/fps;player.direction='front';
   player.attackAnim=(i>=at(.3)&&i<at(.7))||(i>=at(1.1)&&i<at(1.5)) ? .4 : 0;
   player.moving=i<at(.55);
   player.moveVX150=player.moveVY150=player.moving?3:0;
   owner.x+=player.moveVX150/fps;owner.y+=player.moveVY150/fps;
   const a=draw();
   if(i===at(.5)){
    const b=draw();
    let repeat=0;
    for(let k=0;k<joints.length*4;k+=4){
     const qa=new T.Quaternion().fromArray(a,k).normalize(),qb=new T.Quaternion().fromArray(b,k).normalize();
     repeat=Math.max(repeat,qa.angleTo(qb)*180/Math.PI);
    }
    rows[0].repeat=repeat;
    rows[0].repeatGap=Math.max(...b.slice(-2).map((x,k)=>Math.abs(x-a[a.length-2+k])));
   }
  }
  window.time+=1;owner.x+=10;draw();
  if(W.inspect().errors)throw Error(W.inspect().lastError);
 }
 render?.dispose();return rows;
}
(async()=>{
 const data=p=>fs.readFileSync(path.join(site,p));
 globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:1,height:1});
 require(path.join(site,'hwando-3d-r1302.js'));
 require(path.resolve(source));
 globalThis.window=globalThis;
 const graft=globalThis.__STORYWORLD_HERO_ATTACK_R1306__;
 let browser;
 try{
 if(video)browser=await require('playwright').chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const id of (process.env.IDS||roster).split(',')){
  const buf=data('assets/'+(id==='hwando'?'r1302':'r1305')+'/'+id+'-3d.glb');
  let bytes=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length);
  if(graft.path(id)){
   const a=JSON.parse(data(graft.path(id)));
   bytes=await graft.graft(bytes,a,id,a.animation.name);
  }
  const opts={id,main,action};
  if(browser){
   const page=await browser.newPage();
   await page.goto(base+'assets/spirit-beasts/index.json');
   await page.route(base+'sim.glb',r=>r.fulfill({body:Buffer.from(bytes),contentType:'model/gltf-binary'}));
   await page.addScriptTag({path:source});
   await page.exposeFunction('write',(i,b)=>fs.writeFileSync(out+'/'+id+String(i).padStart(3,'0')+'.jpg',Buffer.from(b,'base64')));
   await page.evaluate(replay,{...opts,url:base,video,fps:60});await page.close();
  }else for(const fps of [30,60]){
   const frames=await replay({...opts,url:pathToFileURL(site).href+'/',bytes,fps});
   fs.writeFileSync(out+'/'+id+fps+'.json',JSON.stringify(frames));
   const transitions=frames.filter(f=>f.phase==='blend');
   console.log(id,fps,frames.reduce((a,f)=>a+f.stretch,0),...['joint','height','peak'].map(k=>Math.max(...transitions.map(f=>f[k])).toFixed(4)));
  }
 }
 }finally{await browser?.close();}
})();
