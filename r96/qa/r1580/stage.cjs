// 3D 환도를 게임과 같은 순서로 돌리는 Node 무대(GPU·브라우저 없음). R1580 걷기 검사와 R1581 동작 검사가 같이 쓴다.
//  한 장면 = R1302 updateModel(묶음 자리·방향·섞기 → R1310 걷기 계획) → 장면 onBeforeRender(R1314 → R1313 → R1320 → R1347 → 뒤에 붙은 덧씌우기) → 재기 → onAfterRender.
//  R1302 는 해시가 잠긴 파일이라 qa/r1481 과 같이 updateModel·action 글자만 잘라 쓴다. three 와 읽는 도구는 빌드된 site 것을 쓴다(먼저 python3 scripts/build-r96.py).
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{pathToFileURL}=require('node:url');
const ROOT=path.resolve(__dirname,'../../..'),SITE=path.join(ROOT,'r96/hospital-three-pc/site'),RT=path.join(ROOT,'r96/runtime-text'),SRC=n=>path.join(ROOT,'r96/client-source',n);
// 게임 배율(칸/모델 m), 쿼터뷰 카메라 방향, 조선 환도 07 의 칼끝(R1313 칼 묶음 안 자리) — 1280×720 게임 화면에서 잰 값
const SCALE=.96,CAM=[-.6124,-.5,-.6124],TIP=[.1078,1.1352,0];
const facing=(dx,dy)=>{const sx=dx-dy,sy=(dx+dy)/2;return Math.abs(sx)>Math.abs(sy)?(sx>0?'right':'left'):(sy>0?'front':'back');};
// 어느 몸으로 돌리나: 기본은 예전 몸(R1580), HWANDO_BODY=r1583 이면 새 몸과 새 칼. 같은 검사를 두 몸에 그대로 쓴다
const BODY=process.env.HWANDO_BODY||'r1580',SWORD=BODY==='r1583'?path.join(RT,'assets/r1313/hwando-r1583.glb'):null;
let mods=null;
async function modules(){if(mods)return mods;const url=pathToFileURL(SITE).href+'/';if(!fs.existsSync(path.join(SITE,'vendor/three/build/three.module.js')))throw Error('먼저 python3 scripts/build-r96.py 로 site 를 만든다');
 globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
 const T=await import(url+'vendor/three/build/three.module.js'),{GLTFLoader}=await import(url+'vendor/three/examples/jsm/loaders/GLTFLoader.js'),{MeshoptDecoder}=await import(url+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js');await MeshoptDecoder.ready;
 return mods={T,GLTFLoader,MeshoptDecoder};}
const FILES=['hero-walk-3d-r1310.js','hwando-body-r1580.js','face-3d-r1314.js','slayer-blade-3d-r1309.js','hero-stance-3d-r1320.js','hero-sword-combo-3d-r1347.js'];
// opt: {glb, files(덧씌우기 순서), storage(저장값), sword(칼 붙이기), src(파일 이름 → 바꿔 끼울 글자), lunge(R1553 의 내딛기: 영웅을 그리는 동안만 자리를 옮긴다), interval(공격 간격 초, R1552 가 닿는 때를 정하는 값),
//  swordGlb(칼 GLB 를 실제로 붙인다: 칼끝 BladeTip·술 TasselPivot),
//  passes(게임처럼 한 화면을 세 번에 나눠 그림: 바닥 → 영웅이 든 층 → 맨 앞 층. 영웅은 둘째에만 보이고, R1347 의 칼 시계는 첫째에서 아직 앞 장면 값이다)}
async function stage(opt={}){
 const M0=await modules(),{GLTFLoader,MeshoptDecoder}=M0,store={...(opt.storage||{})};
 // R1310 은 섞기 함수를 한 번만 감싼다 → 무대마다 따로 감싸게 섞기 클래스만 새로 만든다
 const T={...M0.T,AnimationMixer:class extends M0.T.AnimationMixer{}};
 const W={console,Math,Date,JSON,Object,Number,String,Array,Map,Set,WeakMap,WeakSet,Promise,Float32Array,Float64Array,Uint16Array,Uint8Array,Int32Array,Int16Array,Int8Array,Uint32Array,Symbol,Error,Reflect,isFinite,parseFloat,Infinity,NaN};
 let rafs=[],ivs=[];W.window=W;W.globalThis=W;W.self=W;W.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
 W.requestAnimationFrame=f=>{rafs.push(f);return rafs.length;};W.setInterval=f=>{ivs.push(f);return ivs.length;};W.clearInterval=()=>{};W.setTimeout=()=>0;W.clearTimeout=()=>{};let idle=0;W.performance={now:()=>(W.time+idle)*1000};W.location={search:opt.search||''};W.document={baseURI:'file:///'};W.fetch=async()=>({ok:true,status:200});
 const scene=new T.Scene(),group=new T.Group(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,200);camera.position.set(...CAM.map(v=>-v*40));camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
 const three={scene,camera,T};W.__STORYWORLD_PHASE1__={controller:{state:{three}}};
 const player=W.player={hero:'hwando',x:0,y:0,direction:'front',moving:false,moveVX150:0,moveVY150:0,attackAnim:0,hurtAnim:0,skillAnim:0,dashAnim:0,specialCD:0,blinkCD:0,guard:false,storyWER:{ready:{}},hp:100,maxHp:100};
 W.time=100;W.room={enemies:[],engaged:true};W.target=null;W.HEROES={hwando:{range:3.15,melee:true}};W.hurt=(d,s)=>{const r=s?.result||'hit';player.hp-=d;if(r==='hit'){player.hurtAnim=.34;player.attackAnim=0;player.skillAnim=0;}return r;};W.clearLine=()=>true;W.auto=false;
 // 기술 시전 기록(게임의 __STORYWORLD_CURRENT_HERO__.actions)과 겨누는 각. 시전하면 게임은 기술 대기 시간·자세 값을 올리고, E 는 .14초 뒤·점멸은 바로 3.8칸 옮긴다
 const casts=[],leaps=[];W.__STORYWORLD_CURRENT_HERO__={actions:()=>casts};W.storyAim22=()=>({right:0,front:Math.PI/2,left:Math.PI,back:-Math.PI/2})[player.direction]??0;
 const wts={idle:1,walk:0,attack:0};const shown={hero:'hwando',shown:true};W.__STORYWORLD_HWANDO3D_R1302__=Object.freeze({on:()=>true,inspect:()=>({...shown,weights:{...st.weights()},action:st.last(),glbPath:'assets/r1302/hwando-3d.glb'})});
 vm.createContext(W);const run=n=>vm.runInContext(opt.src?.[n]??fs.readFileSync(SRC(n),'utf8'),W,{filename:n});
 for(const n of opt.files||FILES)run(n);
 // 내딛기: 진짜 R1553 이 감싼 drawHero 를 부른다. 휘두른 때·닿는 때는 R1552 의 규칙(leadFor)으로 적어 준다. 확대율은 1280×720 게임의 값(12px ≒ .4m)
 const owner={x:0,y:0};let swing=null,bossy=false;W.drawHero=()=>{owner.x=player.x;owner.y=player.y;};
 if(opt.lunge){Object.assign(W,{TILE:34,zoom:opt.zoom||.8,started:true,loading:false,modal:false,hitEnemy:()=>true,tick:()=>{}});run('hit-sync-r1552.js');W.__STORYWORLD_HIT_SYNC_R1552__={...W.__STORYWORLD_HIT_SYNC_R1552__,swing:()=>swing&&{...swing}};run('hit-impact-r1553.js');W.__STORYWORLD_HIT_IMPACT_R1553__.install();}
 const pump=()=>{const q=rafs;rafs=[];for(const f of q)f(W.time*1000);for(const f of ivs)f();};pump();// R1310 이 섞기 함수에 붙는다 → 그다음 덧씌우기
 pump();
 const buf=fs.readFileSync(opt.glb||path.join(RT,'assets/'+BODY+'/hwando-3d.glb')),bytes=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length);
 const {scene:model,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes,'');
 model.name='r1305-hwando-3d-model';group.name='r1305-hwando-3d-shared';group.add(model);model.updateMatrixWorld(true);model.position.y-=new T.Box3().setFromObject(model,true).min.y;
 const mesh=model.getObjectByProperty('isSkinnedMesh',true),g0=mesh.geometry.attributes,baked={I:g0.skinIndex.array.slice(),W:g0.skinWeight.array.slice()};
 // 쉬는 자세 밑창 꼭짓점(바닥 2.5cm 안), 좌우는 모델 x 부호
 const v=new T.Vector3(),sole={L:[],R:[]},basis=new T.Matrix4().copy(model.matrixWorld).invert().multiply(mesh.matrixWorld),P=g0.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(basis);if(v.y<.025)sole[v.x>0?'L':'R'].push(i);}
 const mixer=new T.AnimationMixer(model),actions={};for(const key of ['Idle','Walk','Attack']){const clip=animations.find(c=>c.name.startsWith(key));actions[key.toLowerCase()]={clip,act:mixer.clipAction(clip).play()};}
 if(opt.sword!==false){// 칼: R1313 이 놓는 것과 같은 묶음(이름·회전·크기)과 칼끝 표시만
  const m=new T.Group(),roll=new T.Group(),tip=new T.Object3D();m.name='r1313-hwando-weapon';m.quaternion.set(-.1027,-.5314,-.1042,.8344).normalize();m.scale.setScalar(.8755);tip.name='BladeTip';tip.position.fromArray(TIP);roll.add(tip);m.add(roll);model.getObjectByName('Weapon_Socket').add(m);
  const own=opt.swordGlb??(opt.glb?null:SWORD);if(own){const sb=fs.readFileSync(own),sw=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(sb.buffer.slice(sb.byteOffset,sb.byteOffset+sb.length),'');roll.remove(tip);roll.add(sw.scene);}}
 if(opt.passes)group.traverse(o=>o.layers.set(2));// R1302 의 HOST_LAYER
 scene.add(group);
 const drv=fs.readFileSync(SRC('hwando-3d-r1302.js'),'utf8'),a=drv.indexOf('function updateModel('),main=drv.slice(a,drv.indexOf('const opacity=',a))+'}',b=drv.indexOf('function action(){'),action=drv.slice(b,drv.indexOf('\n',b));
 const st=vm.runInContext(`(player,group,mixer,actions,YAW_CAMERA)=>{const attach=()=>true,MODEL_H=1.75,SCALE=1.06,ATK_SEC=.5,FADE_SEC=.12,ATK_FADE_IN=.05,WALK_REF=4,YAW_RATE=9,DIR={front:0,down:0,right:Math.PI/2,back:Math.PI,up:Math.PI,left:-Math.PI/2};
 let yaw=0,yawTarget=0,lastAction='idle',lastT=NaN,lastDir=null,curAct=null,wts={idle:1,walk:0,attack:0},atkT=-1,lastAtk=0;${action}\n${main}\nreturn {drive:updateModel,weights:()=>wts,last:()=>lastAction};}`,W)(player,group,mixer,actions,Math.PI/4);
 const screen={projection:{tile:60*1.06/(1.75*Math.sqrt(1.5)*SCALE),zoom:1}};
 const S={T,W,scene,group,model,mesh,camera,player,owner,store,baked,sole,pump,scale:SCALE,frame:0,
  // in: {move:[칸/초 x,y], attack:공격 시작, foe:[x,y](영웅 기준 칸), hurt:{x,y,damage,result}(때린 쪽 자리, 영웅 기준 칸, 게임 hurt 의 결과 글자 — 없으면 'hit'), draws:한 시각에 그리는 횟수,
  //  cast:'q'|'w'|'e'|'r'|'f'(점멸)|{k,boss,still(유영보가 몸을 옮기지 않는 기본 설정),free(해방 중 점멸)}, guard:막고 있음, dead:쓰러짐(게임 시간이 멈추고 실제 시간만 dt 만큼 감), alive:되살아남}
  step(dt,inp={},look){if(inp.cast)bossy=!!inp.cast.boss;if(inp.dead){player.hp=0;idle+=dt;dt=0;}else if(inp.freeze){/* 멈칫: 게임 시간은 서고 실제 시간만 간다(R4151) */idle+=dt;dt=0;}else if(inp.alive)player.hp=player.maxHp;const mv=inp.move&&Math.hypot(...inp.move)>1e-6?inp.move:null;W.time+=dt;for(const k of ['skillAnim','dashAnim','specialCD','blinkCD'])player[k]=Math.max(0,player[k]-dt);player.guard=!!inp.guard;
   player.moving=!!mv;player.moveVX150=mv?mv[0]:0;player.moveVY150=mv?mv[1]:0;if(mv){player.x+=mv[0]*dt;player.y+=mv[1]*dt;player.direction=facing(mv[0],mv[1]);}
   if(inp.jump){player.x+=inp.jump[0];player.y+=inp.jump[1];}
   if(inp.foe){const e={id:'e1',x:player.x+inp.foe[0],y:player.y+inp.foe[1],hp:99,...(bossy?{boss:true}:{})};W.room.enemies=[e];}else if(inp.foe===null)W.room.enemies=[];
   if(inp.cast){const k=inp.cast.k||inp.cast,e=W.room.enemies[0]||null,a=e?Math.atan2(e.y-player.y,e.x-player.x):W.storyAim22(),c=Math.cos(a),n=Math.sin(a);if(e){player.direction=facing(c,n);}
    if(k==='f'){const free=!!inp.cast.free;/* EGO 해방 중: 게임(R767)이 대기 시간을 같은 장면에 0 으로 되돌린다 */player.blinkCD=free?0:4;player.dashAnim=.21;player.skillAnim=.18;leaps.push([W.time,c*3.8,n*3.8,null,false,free]);}else{casts.push({state:'skill',at:W.time,origin:{x:player.x,y:player.y},target:e?{id:e.id,x:e.x,y:e.y}:null});player.skillAnim=.6;if(k==='q')player.specialCD=10;else player.storyWER.ready['hwando:'+k]=W.time+({w:6,e:5,r:16})[k];if(k==='e')leaps.push([W.time+.14,c*3.8,n*3.8,casts[casts.length-1],!!inp.cast.still]);}}
   while(leaps.length&&W.time>=leaps[0][0]-1e-9){const [,x,y,c,still,free]=leaps.shift();/* 유영보가 뛰면 게임은 시전 기록을 뛴 끝점으로 바꿔 적는다(recordAction). still = '기술이 영웅을 순간이동시키기' 끔(R1194, 게임의 기본값): 끝점까지 피해를 내고 몸은 제자리로 되돌린다 */if(c)casts[casts.indexOf(c)]={...c,target:{x:player.x+x,y:player.y+y}};if(!still){player.x+=x;player.y+=y;}player.dashAnim=free?.26:.18;}
   player.attackAnim=Math.max(0,player.attackAnim-dt);player.hurtAnim=Math.max(0,player.hurtAnim-dt);if(inp.attack){player.attackAnim=.24;if(W.room.enemies[0])player.direction=facing(W.room.enemies[0].x-player.x,W.room.enemies[0].y-player.y);
    const e=W.room.enemies[0]||null;if(opt.lunge)swing={hero:'hwando',at:W.time,lead:W.__STORYWORLD_HIT_SYNC_R1552__.pure.leadFor('hwando',opt.interval??.48),angle:e?Math.atan2(e.y-player.y,e.x-player.x):0,target:e};}
   if(inp.hurt)W.hurt(inp.hurt.damage??10,{...(inp.hurt.r87ThornDot?{r87ThornDot:true}:{}),x:player.x+inp.hurt.x,y:player.y+inp.hurt.y,result:inp.hurt.result});
   if(S.frame%6===0||S.frame<8)pump();else{const q=rafs;rafs=[];for(const f of q)f(W.time*1000);}
   for(let k=0;k<(inp.draws||1);k++){W.drawHero();st.drive(screen,owner,1,{time:W.time});opt.dressed?.(S);/* 공용 3D 영웅(R1302)이 자세를 놓은 바로 뒤 — 어깨 빛을 적는 때(qa/r1587) */for(const m of opt.passes?[2,4,8]:[0]){if(m)camera.layers.mask=m;scene.updateMatrixWorld(true);scene.onBeforeRender(null,scene,camera,null);scene.updateMatrixWorld(true);if(look&&(!m||m===4))look(S,k);scene.onAfterRender(null,scene,camera,null);}}
   S.frame++;return S;},
  // 그려지는 순간의 밑창 꼭짓점(세계, 모델 m)
  soles(){const o={L:[],R:[]};for(const k of 'LR')for(const i of sole[k]){mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);o[k].push([v.x/SCALE,(v.y-group.position.y)/SCALE,v.z/SCALE]);}return o;},
  bone(n){return model.getObjectByName(n);},pos(n){const o=typeof n==='string'?model.getObjectByName(n):n;o.getWorldPosition(v);return [v.x/SCALE,(v.y-group.position.y)/SCALE,v.z/SCALE];}};
 return S;}
// 바닥에 1.5cm 안으로 닿아 있는 밑창 꼭짓점이 세계에서 움직인 빠르기(m/초). 닿은 장면이 이어진 길이도 센다.
function skate(F,dt){const R={};for(const k of 'LR'){const sl=[],runs=[];let c=0;for(let i=1;i<F.length;i++){const A=F[i-1][k],B=F[i][k],V=[];for(let j=0;j<A.length;j++)if(A[j][1]<.015&&B[j][1]<.015)V.push(Math.hypot(B[j][0]-A[j][0],B[j][2]-A[j][2])/dt);
  if(V.length>=3){V.sort((x,y)=>x-y);sl.push(V[V.length>>1]);c++;}else if(c){runs.push(c);c=0;}}if(c)runs.push(c);R[k]={contact:sl.length,mean:sl.length?sl.reduce((x,y)=>x+y,0)/sl.length:Infinity,max:sl.length?Math.max(...sl):Infinity,runs};}return R;}
module.exports={stage,skate,modules,FILES,BODY,ROOT,SITE,SRC,SCALE,CAM};
