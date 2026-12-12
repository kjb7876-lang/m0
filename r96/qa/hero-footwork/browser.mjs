// SW-0030. 헤드리스 Chromium + SwiftShader. 로컬 테스트 슬롯에서 입력 상태와 게임 시각을 고정한다.
// SW_URL=http://127.0.0.1:4471/m0/ OUT=/tmp/footwork CHROMIUM=/usr/bin/chromium node r96/qa/hero-footwork/browser.mjs
// 수정판은 FOOT_MM=10 등 지정 시 양쪽 발목과 보정 상태, 발 높이 오차 상한까지 검사한다.
// 모바일은 812×375 DPR3 에뮬레이션. 직접 조작·실기기·실제 GPU 성능 검증은 별도.
import {createRequire} from 'node:module';
import {strict as assert} from 'node:assert';
import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const env=process.env,url=env.SW_URL||'http://127.0.0.1:4471/m0/',out=env.OUT||'/tmp/footwork';
const ids=(env.HEROES||'hwando,slayer,michaela,lauren,gunner,neon,seoha,hunter,persona,ego').split(',');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:env.CHROMIUM||undefined,args:[
 '--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'
]});

async function boot(p){
 const res=await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 assert.equal(res.status(),200);
 await p.locator('#campaignNew54').click({timeout:90000});
 await p.locator('#slotConfirmR73').click({timeout:60000});
 await p.waitForFunction(()=>started&&!loading&&!window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().busy,null,{timeout:120000});
 await p.evaluate(()=>{
  for(let i=0;i<100&&storyScene;i++)advanceScene();
  if(modal)closePanel(true);
  auto=false;guide=false;settings.autoSkill=false;player.hp=player.maxHp=99999;
  room.enemies.length=0;
 });
 await p.waitForFunction(()=>window.__STORYWORLD_PHASE1__?.controller?.inspect().active==='three'
  &&window.__STORYWORLD_HWANDO3D_R1302__?.inspect().shown,null,{timeout:90000});
 return p.evaluate(()=>{
  modal=true;
  const home={x:player.x,y:player.y};
  Object.assign(cam,home);
  return {...home,zone:room.id,dpr:devicePixelRatio,width:innerWidth,height:innerHeight};
 });
}
async function choose(p,id){
 await p.evaluate(async id=>{
  const hero=id==='persona'?'lauren':id==='ego'?'hwando':id;
  await ensureImages(heroPaths(hero));
  const persona=window.__STORYWORLD_PERSONA_HERO_R1113__,ego=window.__STORYWORLD_EGO_SOVEREIGN_R1046__;
  persona.setForm(false);ego.setForm(false);
  Object.assign(player,{hero,moving:false,attackAnim:0,direction:'right',moveVX150:0,moveVY150:0});
  if(id==='persona'){persona.unlock('silent');persona.setForm(true);}
  if(id==='ego'){ego.unlock('rc151');ego.setForm(true);}
  refreshIcons();
 },id);
 await p.waitForFunction(id=>{
  const v=window.__STORYWORLD_HWANDO3D_R1302__.inspect();
  if(v.hero!==id||!v.ready||!v.shown||!v.sharedScene)return false;
  const g=window.__STORYWORLD_PHASE1__.controller.state.three.scene.getObjectByName('r1305-'+id+'-3d-shared');
  if(!g?.visible)return false;
  if(id==='slayer')return !!g.getObjectByName('r1309-slayer-greatsword');
  return !window.__STORYWORLD_HERO_WEAPONS_R1313__.heroes().includes(id)||!!g.getObjectByName('r1313-'+id+'-weapon');
 },id,{timeout:150000});
}

// 같은 시각·카메라에서 세로 접지 오차를 읽는다. 그룹 바닥=0, 자세 보정이 복원되기 전 스킨을 측정한다.
async function sample(p,id,phase,home){
 const snap=await p.evaluate(async ({id,phase,home})=>{
  const host=window.__STORYWORLD_PHASE1__.controller.state.three;
  const {scene,T}=host;
  const g=scene.getObjectByName('r1305-'+id+'-3d-shared');
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  const walk=phase==='walk',vx=Math.SQRT1_2*4;
  Object.assign(player,{moving:walk,direction:'right',moveVX150:walk?vx:0,moveVY150:walk?-vx:0});
  const steps=walk?7:6;
  for(let i=0;i<steps;i++){
   const d=walk?(steps-i-1)*vx*.05:0;
   player.x=home.x-d;player.y=home.y+d;
   player.attackAnim=walk?0:Math.max(0,.24-i*.05);
   time+=.05;
   await frame();
  }
  await frame();
  const read=()=>{
   let low=Infinity,points=0;
   const pt=new T.Vector3();
   g.traverse(o=>{
    if(!o.isSkinnedMesh||o.material?.userData?.r1305Ink)return;
    const matrix=g.matrixWorld.clone().invert().multiply(o.matrixWorld);
    const count=o.geometry.attributes.position.count;
    for(let i=0;i<count;i++){
     o.getVertexPosition(i,pt).applyMatrix4(matrix);
     low=Math.min(low,pt.y);
    }
    points+=count;
   });
   const state=window.__STORYWORLD_HWANDO3D_R1302__.inspect();
   const walkInfo=window.__STORYWORLD_HERO_WALK3D_R1310__.inspect();
   const ankles=['Sole_L','Sole_R'].filter(n=>g.getObjectByName(n)?.isBone).length;
   return {id,phase,points,ankles,probes:walkInfo.fitted?.[id],offsetMm:walkInfo.offsetMm,lowMm:Math.round(low*10000)/10,weights:state.weights,action:state.action,
    visible:g.visible,hero:state.hero,anchor:project(player.x,player.y),yaw:g.rotation.y};
  };
  const before=scene.onAfterRender;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{scene.onAfterRender=before;reject(new Error(id+' '+phase+' render timeout'));},30000);
   scene.onAfterRender=function(...args){
    // 지형·효과 패스를 건너뛰고 영웅이 그려지는 카메라 레이어 2만 측정한다.
    if(!host.camera.layers.isEnabled(2))return before?.apply(this,args);
    clearTimeout(timer);
    scene.onAfterRender=before;
    try{resolve(read());}catch(e){reject(e);}finally{before?.apply(this,args);}
   };
  });
 },{id,phase,home});
 assert.equal(snap.hero,id);assert.equal(snap.action,phase);
 assert.ok(snap.visible&&snap.points>1000&&Number.isFinite(snap.lowMm)&&snap.weights[phase]>.95,JSON.stringify(snap));
 return snap;
}

async function check(view){
 const phone=view==='mobile';
 const ctx=await browser.newContext({viewport:phone?{width:812,height:375}:{width:1280,height:720},
  deviceScaleFactor:phone?3:1,isMobile:phone,hasTouch:phone});
 const p=await ctx.newPage(),errors=[],rows=[];
 p.on('pageerror',e=>errors.push(e.message.slice(0,300)));
 p.on('console',m=>{if(/Shader Error|WebGLProgram|GL_INVALID|WebGL: INVALID/.test(m.text()))errors.push(m.text().slice(0,300));});
 p.on('response',r=>{if(!r.ok()&&r.status()!==304&&/\.glb(?:\?|$)/.test(r.url()))errors.push(r.url()+' '+r.status());});
 try{
  const home=await boot(p);
  console.log(view,home);
  for(const id of ids){
   await choose(p,id);
   for(const phase of ['walk','attack']){
    const row=await sample(p,id,phase,home);
    await p.screenshot({path:out+'/'+view+'-'+id+'-'+phase+'.png',timeout:30000});
    console.log(view,JSON.stringify(row));
    rows.push(row);
    fs.writeFileSync(out+'/'+view+'.json',JSON.stringify({home,rows,errors,complete:false},null,2)+'\n');
   }
  }
  const debug=await p.evaluate(()=>{
   const info={renderer:window.__STORYWORLD_PHASE1__.controller.inspect().active};
   for(const k of ['HWANDO3D_R1302','HERO_WALK3D_R1310','HERO_POLISH_R1320','HERO_STANCE_R1320','SWORD_COMBO_R1347','HERO_WEAPONS_R1313']){
    const v=window['__STORYWORLD_'+k+'__'].inspect();
    info[k]={errors:v.errors,lastError:v.lastError,revision:v.revision};
   }
   return info;
  });
  fs.writeFileSync(out+'/'+view+'.json',JSON.stringify({home,rows,errors,debug,complete:true},null,2)+'\n');
  assert.equal(debug.renderer,'three');assert.deepEqual(errors,[]);
  if(env.FOOT_MM)for(const row of rows){
   assert.ok(row.ankles===2&&row.probes>0&&Number.isFinite(row.offsetMm),JSON.stringify(row));
   assert.ok(Math.abs(row.lowMm)<=Number(env.FOOT_MM),JSON.stringify(row));
  }
  for(const v of Object.values(debug))assert.ok(!v.errors,JSON.stringify(v));
 }catch(e){
  await p.screenshot({path:out+'/'+view+'-failure.jpg'}).catch(()=>{});
  console.error(view,errors);
  throw e;
 }finally{await ctx.close();}
}
try{for(const v of (env.VIEWS||'desktop,mobile').split(','))await check(v);}
finally{await browser.close();}
