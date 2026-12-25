// 무한의 탑 완전 3D 의 환도를 게임과 같은 순서로 돌리는 Node 무대(GPU·브라우저 없음). R1586 검사와 손질 도구가 같이 쓴다.
//  진짜 탑 파일(tower-full3d-r1487.js)을 통째로 돌리고, 그 안의 step·placeActors·placeCamera·hurtHero 를 게임이 부르는 순서 그대로 부른다(render3d 와 같은 차례).
//  영웅은 진짜 GLB·진짜 칼, 자세는 진짜 R1503·R1580·R1347·R1585·R1581·R1586 이 정한다. 보스는 자리만 있는 빈 몸, 방은 네 벽, 이펙트·소리·HUD 는 없다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{modules,ROOT,SRC}=require('../r1580/stage.cjs');
const RT=path.join(ROOT,'r96/runtime-text'),TOWER='tower-full3d-r1487.js',OWN='hwando-tower-r1586.js',HAS=fs.existsSync(SRC(OWN));
const FILES=['hwando-body-r1580.js','hero-stance-3d-r1320.js','hero-sword-combo-3d-r1347.js','hwando-acts-r1585.js','hwando-motion-r1581.js',TOWER,'tower-motion-r1503.js','tower-hero-model-r1509.js','tower-herofx-r1511.js','hero-tower-r1600.js'];
const BONES=['Pelvis','Spine_Chest','Head_Hood','Arm_L','Arm_R','Forearm_L','Forearm_R','Weapon_SocketHand_L','Weapon_SocketHand_R','Thigh_L','Thigh_R','Shin_L','Shin_R','Sole_L','Sole_R'];
// opt: {files, src(파일 이름 → 바꿔 끼울 글자), storage, search, hero('hwando'), glb·sword(다른 몸), own(false = 새 덧씌우기 없이: 고치기 전 탑), hz, late(칼이 늦게 붙는 장면 수), at·boss(처음 자리), lock(보스 고정 시점)}
async function tower(opt={}){
 const M0=await modules(),{GLTFLoader,MeshoptDecoder,T}=M0,store={...(opt.storage||{})};
 const W={console,Math,Date,JSON,Object,Number,String,Array,Map,Set,WeakMap,WeakSet,WeakRef,Promise,Float32Array,Float64Array,Uint16Array,Uint8Array,Int32Array,Int16Array,Int8Array,Uint32Array,Symbol,Error,Reflect,RegExp,URL,isFinite,parseFloat,Infinity,NaN};
 let rafs=[],ivs=[];const none=()=>{},el=()=>({style:{},dataset:{},getContext:()=>null,appendChild:none,setAttribute:none,addEventListener:none,querySelector:()=>null,querySelectorAll:()=>[],classList:{add:none,remove:none,toggle:none,contains:()=>true}});
 W.window=W;W.globalThis=W;W.self=W;W.clock=100;W.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
 Object.assign(W,{navigator:{webdriver:false,maxTouchPoints:0},location:{search:opt.search||''},performance:{now:()=>W.clock*1000},requestAnimationFrame:f=>{rafs.push(f);return rafs.length;},cancelAnimationFrame:none,setInterval:f=>{ivs.push(f);return ivs.length;},clearInterval:none,setTimeout:()=>0,clearTimeout:none,addEventListener:none,removeEventListener:none,matchMedia:()=>({matches:false,addEventListener:none}),getComputedStyle:()=>({display:'none'}),fetch:async()=>({ok:true,status:200}),innerWidth:1280,innerHeight:720,
  document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:el,addEventListener:none,removeEventListener:none,baseURI:'http://x/',head:null,body:null,documentElement:null,hidden:false,pointerLockElement:null}});
 W.HEROES={hwando:{name:'환도',range:3.15,interval:.48,melee:true},ego:{name:'EGO',range:3.15,interval:.48,melee:true}};W.player={hero:opt.hero||'hwando',hp:100,maxHp:100,x:0,y:0};W.room={difficultyR63:'normal',enemies:[]};W.time=5;W.maxHP=()=>100;W.settings={};
 const main=new T.Scene();W.__STORYWORLD_PHASE1__={controller:{state:{three:{scene:main,T,renderer:null,camera:new T.OrthographicCamera()}}}};
 vm.createContext(W);const run=n=>{let s=opt.src?.[n]??fs.readFileSync(SRC(n),'utf8');
  // 탑 파일은 안쪽 함수를 밖으로 내보내지 않는다 → 맨 끝에 꺼내는 한 줄만 붙인다(판정·이동·순서는 원문 그대로)
  if(n===TOWER){const e=s.lastIndexOf('})();');s=s.slice(0,e)+';window.__T87__={R,step,camKeys,placeActors,placeCamera,actor,centreBody,play,hurtHero,hurtBoss,parry,arenaBoxes,openBoxes,SIZE,GUARD,SKILLS,lockOn};\n'+s.slice(e);}
  vm.runInContext(s,W,{filename:n});};
 for(const n of opt.files||FILES)run(n);const own=opt.own!==false&&HAS&&!(opt.files||[]).includes(OWN);if(own)run(OWN);
 const pump=()=>{const q=rafs;rafs=[];for(const f of q)f(W.clock*1000);for(const f of ivs)f();};for(let i=0;i<4;i++)pump();
 const K=W.__T87__,R=K.R,load=async f=>{const b=fs.readFileSync(f);return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');};
 // ── 들어가기(ensureScene·syncFromEngine·enter3d 가 하는 일 가운데 몸과 자리에 걸리는 것)
 const scene=new T.Scene(),id=opt.hero||'hwando';R.T=T;R.scene=scene;R.heroId=id;R.cam=new T.PerspectiveCamera(70,1280/720,.08,90);R.boxes=K.arenaBoxes(null,null);R.camBoxes=K.openBoxes(R.boxes);R.lockOn=opt.lock!==false;
 const at=opt.at||[0,4],foe=opt.boss||[0,-1.6];R.H={x:at[0],z:at[1],yaw:0,hp:1,max:100,iframe:0,cd:{atk:0,skill:0,dodge:0,guard:0,w:0,e:0,r:0,ego:0},guardT:-1,atkT:-1,combo:0,dash:null,moving:false,dead:false,kind:'melee'};
 R.B={x:foe[0],z:foe[1],yaw:Math.PI,hp:1,enr:false,st:'chase',t:0,pat:null,cd:{swing:9,slam:9,meteor:9,volley:9},think:9,scale:1,dead:false,deadT:0,flinch:0};R.qaFreeze=true;
 const g=await load(opt.glb||path.join(RT,'assets/r1583/hwando-3d.glb')),hero=K.actor(T,g,K.SIZE.hero,{idle:/^idle$/i,walk:/^walk/i,attack:/^attack/i});hero.T=T;hero.shift=K.centreBody(T,hero);scene.add(hero.obj);
 const inner0=new T.Group(),boss=K.actor(T,{scene:inner0,animations:[]},3.1,{});inner0.scale.setScalar(1);inner0.position.set(0,0,0);boss.T=T;scene.add(boss.obj);R.hero3d=hero;R.boss3d=boss;
 const MO=()=>W.__STORYWORLD_TOWER_MOTION_R1503__,HM=()=>W.__STORYWORLD_TOWER_HERO_R1509__;MO().prep(T,hero,'hero',{h:K.SIZE.hero});MO().prep(T,boss,'boss',{h:3.1});
 // 칼: arm() 이 붙이는 것과 같은 묶음
 const model=hero.inner;let mesh=null;model.traverse(o=>{if(!mesh&&o.isSkinnedMesh)mesh=o;});const sw=opt.sword===false?null:await load(opt.sword||path.join(RT,'assets/r1313/hwando-r1583.glb'));let wait=opt.late||0;
 const arm=()=>{if(!sw)return;const m=new T.Group(),roll=new T.Group();m.name='r1509-'+id+'-weapon';m.quaternion.set(-.1027,-.5314,-.1042,.8344).normalize();m.scale.setScalar(.8755);m.add(roll);roll.add(sw.scene);model.getObjectByName('Weapon_Socket').add(m);};if(!wait)arm();
 const k=hero.inner.scale.x,v=new T.Vector3(),basis=new T.Matrix4(),sole={L:[],R:[]};model.updateMatrixWorld(true);basis.copy(model.matrixWorld).invert().multiply(mesh.matrixWorld);{const P=mesh.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(basis);if(v.y<.025)sole[v.x>0?'L':'R'].push(i);}}
 Object.assign(R,{t:0,last:0,hitstop:0,shake:0,paused:false,active:true,phase:'fight'});R.look.yaw=0;K.placeActors();K.play(hero,'idle');
 const hz=opt.hz||60,S={T,W,K,R,scene,hero,boss,model,mesh,group:hero.obj,scale:k,sole,frame:0,pump,player:{get x(){return R.H.x;},get y(){return R.H.z;}},api:()=>W.__STORYWORLD_HWANDO_TOWER_R1586__||null,MO,HM,sword:arm,
  // in: {keys:['up'|'down'|'left'|'right'] 누르고 있는 이동(카메라 기준), atk:공격 누르고 있음, q·w·e·r·ego·dodge: 이번 장면에 누름, guard: 누르고 있음, hurt: 피해 비율(보스 쪽에서), parry, foe:[x,z] 보스 자리, look: 시점 각(보스 고정 끔), hold: 멈춤(장면만 다시 그림), at:[x,z] 영웅 자리}
  step(dt=1/hz,inp={},look){const I=R.input,H=R.H;W.clock+=dt;R.dtLast=dt;if(wait&&--wait===0)arm();
   I.keys=new Set(inp.keys||[]);I.atk=!!inp.atk;I.guard=!!inp.guard;if(inp.dodge)I.dodge=true;if(inp.q)I.skill=true;for(const n of ['w','e','r','ego'])if(inp[n])I[n]=true;
   if(inp.foe){R.B.x=inp.foe[0];R.B.z=inp.foe[1];}if(inp.at){H.x=inp.at[0];H.z=inp.at[1];}if(inp.look!==undefined){R.lockOn=false;R.look.yaw=inp.look;}
   if(!inp.hold)K.step(dt);if(inp.hurt){H.iframe=0;K.hurtHero(inp.hurt);}
   if(!inp.hold)K.camKeys(dt);K.placeActors();K.placeCamera(dt);if(S.frame%6===0||S.frame<8)pump();else{const q=rafs;rafs=[];for(const f of q)f(W.clock*1000);}
   scene.updateMatrixWorld(true);scene.onBeforeRender(null,scene,R.cam,null);for(const o of [mesh])o.onBeforeRender?.(null,scene,R.cam,o.geometry,o.material,null);if(look)look(S);scene.onAfterRender(null,scene,R.cam,null);S.frame++;return S;},
  soles(){const o={L:[],R:[]};for(const s of 'LR')for(const i of sole[s]){mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);o[s].push([v.x/k,(v.y-(R.H.gy||0))/k,v.z/k]);}return o;},
  bone:n=>model.getObjectByName(n),pos(n){const o=typeof n==='string'?model.getObjectByName(n):n;o.getWorldPosition(v);return [v.x/k,(v.y-(R.H.gy||0))/k,v.z/k];}};
 return S;}
module.exports={tower,FILES,OWN,HAS,BONES,ROOT,SRC,TOWER};
