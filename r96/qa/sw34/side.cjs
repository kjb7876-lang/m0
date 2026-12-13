// From the built site. Render one full running cycle on both sides without the HUD.
const {chromium}=require('playwright'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage();
 const url=process.env.SW_URL||'http://127.0.0.1:4474/m0/';
 await p.goto(url+'web-manifest-r62.json',{waitUntil:'commit'});
 await p.waitForLoadState('domcontentloaded');
 await p.addScriptTag({url:url+'hero-walk-3d-r1310.js'});
 const result=await p.evaluate(async ({url,speed,id})=>{
  const T=await import(url+'vendor/three/build/three.module.js');
  const {GLTFLoader}=await import(url+'vendor/three/examples/jsm/loaders/GLTFLoader.js');
  const {MeshoptDecoder}=await import(url+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js');
  const {scene:model,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url+'assets/'+(id==='hwando'?'r1302':'r1305')+'/'+id+'-3d.glb');
  const W=window.__STORYWORLD_HERO_WALK3D_R1310__;W.install(T);
  const scene=new T.Scene(),g=new T.Group();scene.add(g);g.add(model);
  g.name='r1305-'+id+'-3d-shared';model.name='r1305-'+id+'-3d-model';
  model.position.y-=new T.Box3().setFromObject(model,true).min.y;
  const mixer=new T.AnimationMixer(model),walk=mixer.clipAction(animations.find(c=>c.name==='Walk')).play();
  const light=new T.DirectionalLight(0xfff0df,2);light.position.set(5,3,3);
  scene.add(light,new T.HemisphereLight(0xffffff,0xccccff,2));
  const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(156,218);renderer.setClearColor(0x33323a);
  const cam=new T.OrthographicCamera(-.78,.78,1.09,-1.09,.01,50);
  const out=document.createElement('canvas');out.width=156*8;out.height=436;
  let next=0,prior=1,ready=false;
  for(let j=0;j<300&&next<8;j++){
   window.time=j/120;g.position.z=speed*time;mixer.update(0);scene.updateMatrixWorld(true);
   const u=walk.time/walk.getClip().duration;if(j>80&&u<prior)ready=true;prior=u;
   if(!ready||u<next/8)continue;
   const st=W.ground(scene);if(!st)throw Error('ground');
   for(const [i,side] of [1,-1].entries()){
    cam.position.set(side*6,2.1,g.position.z);cam.lookAt(0,.92,g.position.z);
    renderer.render(scene,cam);out.getContext('2d').drawImage(renderer.domElement,next*156,i*218);
   }
   W.restoreGround(st);next++;
  }
  if(next!==8)throw Error('run frames '+next);
  return out.toDataURL('image/jpeg',.96);
 },{url,speed:+process.env.SPEED||6.5,id:process.env.HERO||'hwando'});
 fs.writeFileSync(process.argv[2],Buffer.from(result.split(',')[1],'base64'));
 }finally{await b.close()}
})();
