// R1481 CPU 재생기: 실제 GLB·R1306 공격 클립·R1302 updateModel·R1314 몸 방향·R1310 접지를 게임과 같은 순서로 돌린다.
//  순서 = R1302 updateModel(묶음 자리·yaw·mixer.update(0) → R1310 plan/handoff) → 장면 onBeforeRender(R1314 step → R1310 ground) → 재기 → restoreGround.
//  GPU·브라우저 없음(Three.js r186 수학과 스키닝만). 무기 IK(R1347)·외곽선·정령은 빠져 있다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const ROOT=path.resolve(__dirname,'../../..'),SITE=path.join(ROOT,'r96/hospital-three-pc/site');
const SRC=n=>path.join(ROOT,'r96/client-source',n);
const DEG=180/Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// 엔진 4방향(화면 기준). R1302 DIR 표(front=0 → +카메라 45°)와 같은 뜻.
const facing=(dx,dy)=>{const sx=dx-dy,sy=(dx+dy)/2;return Math.abs(sx)>Math.abs(sy)?(sx>0?'right':'left'):(sy>0?'front':'back');};
let booted=null;
async function boot(walkSource){
 if(booted){if(booted.walkSource!==walkSource)throw Error('R1310 원본은 프로세스당 하나만 싣는다');return booted;}
 if(!fs.existsSync(path.join(SITE,'vendor/three/build/three.module.js')))throw Error('먼저 python3 scripts/build-r96.py 로 site 를 만든다');
 const G=globalThis;G.self=G;G.window=G;G.createImageBitmap=async()=>({width:1,height:1});
 const store={};G.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
 let raf=null;G.requestAnimationFrame=f=>{raf=f;};
 const url=pathToFileURL(SITE).href+'/';
 const T=await import(url+'vendor/three/build/three.module.js');
 const {GLTFLoader}=await import(url+'vendor/three/examples/jsm/loaders/GLTFLoader.js');
 const {MeshoptDecoder}=await import(url+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js');
 await MeshoptDecoder.ready;
 const driver=fs.readFileSync(SRC('hwando-3d-r1302.js'),'utf8');
 require(SRC('hwando-3d-r1302.js'));               // R1306 공격 클립 접붙이기만 쓴다
 require(path.resolve(walkSource));                // R1310(검사 대상)
 const W=G.__STORYWORLD_HERO_WALK3D_R1310__;W.install(T);
 // R1302 는 잠긴 파일: 모델 갱신 함수 글자만 그대로 잘라 쓴다(SW-0037 qa/sw37/motion.cjs 와 같은 방법).
 const a=driver.indexOf('function updateModel('),main=driver.slice(a,driver.indexOf('const opacity=',a))+'}';
 const b=driver.indexOf('function action(){'),action=driver.slice(b,driver.indexOf('\n',b));
 G.__STORYWORLD_HWANDO3D_R1302__={on:()=>true};
 G.HEROES={};G.room={enemies:[],engaged:true};G.target=null;G.clearLine=()=>true;G.time=0;G.player={};
 G.__STORYWORLD_PHASE1__={controller:{state:{three:{scene:null,T}}}};
 require(SRC('face-3d-r1314.js'));                 // R1314(실제 파일)
 booted={walkSource,T,GLTFLoader,MeshoptDecoder,W,main,action,store,hook:scene=>{G.__STORYWORLD_PHASE1__.controller.state.three.scene=scene;raf&&raf();},models:{}};
 return booted;
}
async function load(B,id){
 if(B.models[id])return B.models[id];
 const {T}=B,data=p=>fs.readFileSync(path.join(SITE,p)),graft=globalThis.__STORYWORLD_HERO_ATTACK_R1306__;
 const buf=data('assets/'+(id==='hwando'?'r1302':'r1305')+'/'+id+'-3d.glb');
 let bytes=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length);
 if(graft.path(id)){const extra=JSON.parse(data(graft.path(id)));bytes=await graft.graft(bytes,extra,id,extra.animation.name);}
 const {scene:model,animations}=await new B.GLTFLoader().setMeshoptDecoder(B.MeshoptDecoder).parseAsync(bytes,'');
 model.name='r1305-'+id+'-3d-model';model.updateMatrixWorld(true);
 model.position.y-=new T.Box3().setFromObject(model,true).min.y;
 const mixer=new T.AnimationMixer(model),actions={};
 for(const key of ['Idle','Walk','Attack']){const clip=animations.find(c=>c.name.startsWith(key));actions[key.toLowerCase()]={clip,act:mixer.clipAction(clip).play()};}
 const mesh=model.getObjectByProperty('isSkinnedMesh',true);
 // 발 표본: 휴지 자세에서 바닥 위 12cm 아래 정점 전부(렌더러가 쓰는 받침점이 아니라 메시 전체에서 고른다). 좌우는 모델 x 부호.
 const sc=new T.Scene(),gr=new T.Group();sc.add(gr);gr.add(model);sc.updateMatrixWorld(true);
 const v=new T.Vector3(),low=[];const P=mesh.geometry.attributes.position;
 for(let i=0;i<P.count;i++){mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);if(v.y<.12)low.push([i,v.x>0?1:0]);}
 gr.remove(model);
 return B.models[id]={id,model,mixer,actions,mesh,low,pelvis:model.getObjectByName('Pelvis')};
}
// 한 장면: 서 있기 → 앞으로 걷기 → turn 도 꺾어 hold 초 걷기 → 멈춤과 동시에 기본 공격.
//  opt: {id,fps,turn(도),hold(초),aim(도: 새 진행 방향 기준 적 각도, null 이면 적 없음),speed,walk(초)}
async function replay(B,opt){
 const {T,W}=B,G=globalThis,{id,fps,turn,hold}=opt,speed=opt.speed??1.5,walkSec=opt.walk??.51,aim=opt.aim===undefined?40:opt.aim;
 const M=await load(B,id),{model,mixer,actions,mesh,low,pelvis}=M;
 const scene=new T.Scene(),group=new T.Group();scene.add(group);group.add(model);
 group.name='r1305-'+id+'-3d-shared';
 const player=G.player={hero:id,x:0,y:0,direction:'front',moving:false,moveVX150:0,moveVY150:0,attackAnim:0},owner={x:0,y:0};
 G.HEROES={[id]:{range:3.15,melee:true}};G.room={enemies:[],engaged:true};G.target=null;
 for(const k in actions){actions[k].act.time=0;actions[k].act.enabled=true;actions[k].act.setEffectiveWeight(k==='idle'?1:0);}
 const drive=Function('player','group','mixer','actions','YAW_CAMERA',`
 const attach=()=>true,MODEL_H=1.75,SCALE=1.06,
 ATK_SEC=.5,FADE_SEC=.12,ATK_FADE_IN=.05,WALK_REF=4,YAW_RATE=9,DIR={front:0,right:Math.PI/2,left:-Math.PI/2,back:Math.PI};
 let yaw=0,yawTarget=0,lastAction='idle',lastT=NaN,lastDir=null,curAct=null,wts={idle:1,walk:0,attack:0},atkT=-1,lastAtk=0;
 `+B.action+'\nreturn '+B.main)(player,group,mixer,actions,Math.PI/4);
 const screen={projection:{tile:60*1.06/(1.75*Math.sqrt(1.5)),zoom:1}}; // 묶음 배율 1 → 모델 미터 = 월드
 B.hook(scene);                                    // R1314 가 이 장면의 onBeforeRender 를 감싼다
 const face=scene.onBeforeRender;
 const at=t=>Math.round(t*fps),n0=at(.4),n1=n0+at(walkSec),n2=n1+Math.max(1,at(hold)),n3=n2+at(.7);
 const base=100;                                   // 장면마다 같은 시각에서 시작(켬·끔 비교가 같은 부동소수 값을 쓰게). 앞 장면 끝보다 과거라 R1310·R1314 가 이어 걷지 않는다.
 const h0=0,h1=turn/DEG;                           // 월드 진행 방향(rotation.y 와 같은 각: atan2(x,z))
 const v=new T.Vector3(),q=new T.Quaternion(),fwd=new T.Vector3(),rows=[];
 const pts=[new Float32Array(low.length*3),new Float32Array(low.length*3),new Float32Array(low.length*3)];
 for(let i=0;i<n3;i++){
  const t=base+i/fps,walking=i>=n0&&i<n2,head=i<n1?h0:h1;
  player.moving=walking;player.moveVX150=walking?Math.sin(head)*speed:0;player.moveVY150=walking?Math.cos(head)*speed:0;
  if(walking){owner.x+=player.moveVX150/fps;owner.y+=player.moveVY150/fps;player.direction=facing(player.moveVX150,player.moveVY150);}
  player.x=owner.x;player.y=owner.y;
  if(i===n2){                                      // 멈춘 그 프레임에 기본 공격(엔진 basicAttack: attackAnim=.24, 방향 = 적 쪽 4방향)
   if(aim!==null){const a=h1+aim/DEG,e={id:'e1',x:owner.x+Math.sin(a)*1.25,y:owner.y+Math.cos(a)*1.25,hp:99};G.room.enemies=[e];player.direction=facing(e.x-owner.x,e.y-owner.y);}
   player.attackAnim=.24;
  }else if(i>n2)player.attackAnim=Math.max(0,player.attackAnim-1/fps);
  G.time=t;drive(screen,owner,1,{time:t});scene.updateMatrixWorld(true);
  const r1302=group.rotation.y;
  face.call(scene);                                // R1314
  const state=W.ground(scene);if(!state)throw Error(id+' 접지 실패 '+i);
  // 화면에 그려지는 몸 방향 = 모델 뿌리의 월드 yaw(묶음 yaw + R1310 보행 자세 보정)
  model.getWorldQuaternion(q);fwd.set(0,0,1).applyQuaternion(q);const shown=Math.atan2(fwd.x,fwd.z)+(id==='persona'?Math.PI:0);
  const cur=pts[i%3];for(let k=0;k<low.length;k++)mesh.getVertexPosition(low[k][0],v).applyMatrix4(mesh.matrixWorld).toArray(cur,3*k);
  const row={i,t:i/fps,phase:i<n0?'rest':i<n1?'walk':i<n2?'turn':'attack',x:owner.x,z:owner.y,r1302,group:group.rotation.y,shown:wrap(shown),
   pelvisY:pelvis.getWorldPosition(v).y,gap:state.legs.map(l=>l.gap),feet:[null,null],sole:[null,null]};
  // 조건 없는 발 움직임: 발마다 고정된 발 정점 전체의 중심(월드 XZ)과 가장 낮은 높이. 접지 조건에 안 걸리는 프레임의 순간 이동도 잡는다.
  for(const side of [0,1]){let n=0,cx=0,cz=0,lowY=Infinity;for(let k=0;k<low.length;k++){if(low[k][1]!==side)continue;n++;cx+=cur[3*k];cz+=cur[3*k+2];lowY=Math.min(lowY,cur[3*k+1]);}row.sole[side]={x:cx/n,z:cz/n,y:lowY};}
  // 디딘 발 밀림: 직전 두 프레임과 이번 프레임 내내 바닥 위 10mm 안에 있던 같은 정점(발마다 12점 이상·닿은 폭 35mm 이상).
  if(i>=2){const A=pts[(i+1)%3],Bf=pts[(i+2)%3];
   for(const side of [0,1]){let n=0,sum=0,max=0,minx=Infinity,maxx=-Infinity,minz=Infinity,maxz=-Infinity,rs=0;
    const cg=Math.cos(-row.shown),sg=Math.sin(-row.shown),cp=Math.cos(-rows[i-1].shown),sp=Math.sin(-rows[i-1].shown),px=rows[i-1].x,pz=rows[i-1].z;
    for(let k=0;k<low.length;k++){if(low[k][1]!==side)continue;const o=3*k;
     if(cur[o+1]>.01||Bf[o+1]>.01||A[o+1]>.01)continue;
     const dx=cur[o]-Bf[o],dz=cur[o+2]-Bf[o+2],d=Math.hypot(dx,dz);n++;sum+=d;if(d>max)max=d;
     // 몸 기준 잔차: 묶음 이동과 그려진 몸 yaw 를 뺀 뒤 같은 정점이 움직인 거리
     const ax=cur[o]-row.x,az=cur[o+2]-row.z,bx=Bf[o]-px,bz=Bf[o+2]-pz;
     const lx=ax*cg+az*sg,lz=-ax*sg+az*cg,mx=bx*cp+bz*sp,mz=-bx*sp+bz*cp;rs+=Math.hypot(lx-mx,lz-mz);
     minx=Math.min(minx,cur[o]);maxx=Math.max(maxx,cur[o]);minz=Math.min(minz,cur[o+2]);maxz=Math.max(maxz,cur[o+2]);}
    if(n>=12&&Math.hypot(maxx-minx,maxz-minz)>=.035)row.feet[side]={n,slide:sum/n,max,body:rs/n};}}
  rows.push(row);W.restoreGround(state);
 }
 scene.onBeforeRender=null;group.remove(model);
 if(W.inspect().errors)throw Error('R1310 오류 '+W.inspect().lastError);
 const fa=globalThis.__STORYWORLD_FACE3D_R1314__.inspect();if(fa.errors)throw Error('R1314 오류 '+fa.lastError);
 return {rows,n2,fps};
}
// 장면 요약. 창 = 꺾기 시작부터 공격 시작 뒤 0.3초.
function measure(run){
 const {rows,n2,fps}=run,d=(a,b)=>Math.abs(wrap(a-b))*DEG,win=rows.filter(r=>r.phase==='turn'||(r.i>=n2&&r.i<n2+Math.round(.3*fps)));
 const A=rows[n2],P=rows[n2-1];let slide=0,slideMax=0,body=0,path=0,bob=0,turnMax=0,samples=0,footStep=0,footPath=0,skim=0,skimPath=0;
 for(const r of win){const p=rows[r.i-1];bob=Math.max(bob,Math.abs(r.pelvisY-p.pelvisY));turnMax=Math.max(turnMax,d(r.shown,p.shown));
  for(const k of [0,1]){const a=r.sole[k],b=p.sole[k],m=Math.hypot(a.x-b.x,a.z-b.z);footStep=Math.max(footStep,m);footPath+=m;
   if(a.y<=.02&&b.y<=.02){skim=Math.max(skim,m);skimPath+=m;}}
  for(const f of r.feet)if(f){samples++;slide=Math.max(slide,f.slide);slideMax=Math.max(slideMax,f.max);if(r.i>=n2)body=Math.max(body,f.body);path+=f.slide;}}
 return {jump:d(A.shown,P.shown),group:d(A.group,P.group),offsetBefore:wrap(P.shown-P.group)*DEG,offsetAfter:wrap(A.shown-A.group)*DEG,
  moved:Math.hypot(A.x-P.x,A.z-P.z),turnMax,footStep:footStep*1000,footPath:footPath*1000,skim:skim*1000,skimPath:skimPath*1000,
  slide:slide*1000,slideMax:slideMax*1000,body:body*1000,path:path*1000,bob:bob*1000,samples,
  minGap:Math.min(...win.flatMap(r=>r.gap))*1000,
  settle:d(rows[rows.length-1].shown,rows[rows.length-1].group)};
}
const CASES=[];for(const fps of [30,60])for(const turn of [180,90,-90])for(const hold of [.033,.1])CASES.push({fps,turn,hold});
module.exports={boot,replay,measure,CASES,ROOT,SITE,DEG,wrap};
if(require.main===module)(async()=>{
 // node replay.cjs [R1310 원본 경로] [영웅,…] → JSON 표
 const src=process.argv[2]||SRC('hero-walk-3d-r1310.js'),ids=(process.argv[3]||'hwando').split(',');
 const B=await boot(src),out=[];
 for(const id of ids)for(const c of CASES)for(const aim of (process.env.AIM0?[40,0]:[40])){const m=measure(await replay(B,{...c,id,aim}));out.push({id,...c,aim,...Object.fromEntries(Object.entries(m).map(([k,x])=>[k,+x.toFixed(2)]))});}
 if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify(out,null,1));
 console.table(out);
})().catch(e=>{console.error(e);process.exit(1);});
