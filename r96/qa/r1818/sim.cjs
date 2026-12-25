// R1818 무대: 영웅 10명(환도·라우렌·미카엘라·헌터·EGO 는 새 몸과 예전 몸 둘 다)의 실제 모델·동작·걷기 코드를 게임과 같은 순서로 돌려(Node, GPU 없음) '몸은 가는데 다리가 멈춘 시간'을 잰다.
//  예전 몸(기억사수·페르소나, 새 몸을 끄면 나오는 old:라우렌·old:미카엘라·old:헌터·old:EGO) = qa/r1481 재생기의 R1302 updateModel + R1314 + R1310
//  환도 = qa/r1580 무대: 새 몸(R1583)은 검술 R1347 위에 온몸 동작 R1581 까지, old:환도(새 몸을 끄면 나오는 R1580 몸)는 R1347 까지. 나머지 새 몸(슬레이어·윤서하·네온·미카엘라·라우렌·헌터·EGO) = R1600 계산기
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {boot,ROOT,SITE}=require('../r1481/replay.cjs'),{stage,FILES,SCALE}=require('../r1580/stage.cjs');
const CLIENT=path.join(ROOT,'r96/client-source'),SRC=n=>path.join(process.env.R1818_SRC||CLIENT,n); // R1818_SRC: 고치기 전 파일 폴더로 실패를 다시 볼 때
const pick=n=>fs.existsSync(SRC(n))?SRC(n):path.join(CLIENT,n),V=6.47; // 게임 달리기 칸/초
const facing=(dx,dy)=>{const sx=dx-dy,sy=(dx+dy)/2;return Math.abs(sx)>Math.abs(sy)?(sx>0?'right':'left'):(sy>0?'front':'back');};
const OLD=['old:hwando','old:lauren','old:michaela','old:hunter','old:persona','old:ego','old:gunner'],NEW=['slayer','seoha','neon','michaela','lauren','hunter','persona','ego','gunner'];
// 한 장면 입력: {move:[x,y] 칸/초 | null, attack:이 장면에 때리기 시작, guard:막는 중(새 몸), signal:게임이 알리는 이동 여부가 실제 걸음과 다를 때, skill:'Q', dance:확률 군무 중, foe:[x,y] 적 자리(영웅 기준 칸)}. plan(t,i) 가 돌려준다. 결과 줄: {t,v,feet:{L:[x,y,z],R},body:[x,z],atk}
async function oldBody(id,fps,plan,T0){
 const B=await boot(pick('hero-walk-3d-r1310.js')),{T,W}=B,G=globalThis,data=p=>fs.readFileSync(path.join(SITE,p));
 let M=B.models['r1818:'+id];
 if(!M){const graft=G.__STORYWORLD_HERO_ATTACK_R1306__,buf=data('assets/r1305/'+id+'-3d.glb');let bytes=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length);
  if(graft.path(id)){const x=JSON.parse(data(graft.path(id)));bytes=await graft.graft(bytes,x,id,x.animation.name);}
  const {scene:model,animations}=await new B.GLTFLoader().setMeshoptDecoder(B.MeshoptDecoder).parseAsync(bytes,'');model.name='r1305-'+id+'-3d-model';model.updateMatrixWorld(true);model.position.y-=new T.Box3().setFromObject(model,true).min.y;
  const mixer=new T.AnimationMixer(model),actions={};for(const k of ['Idle','Walk','Attack']){const clip=animations.find(c=>c.name.startsWith(k));actions[k.toLowerCase()]={clip,act:mixer.clipAction(clip).play()};}
  M=B.models['r1818:'+id]={model,mixer,actions};}
 const {model,mixer,actions}=M,scene=new T.Scene(),group=new T.Group();group.name='r1305-'+id+'-3d-shared';scene.add(group);group.add(model);
 const player=G.player={hero:id,x:0,y:0,direction:'front',moving:false,moveVX150:0,moveVY150:0,attackAnim:0},owner={x:0,y:0};G.HEROES={[id]:{range:3.15,melee:true}};G.room={enemies:[],engaged:true};G.target=null;
 for(const k in actions){actions[k].act.time=0;actions[k].act.enabled=true;actions[k].act.setEffectiveWeight(k==='idle'?1:0);}
 const drive=Function('player','group','mixer','actions','YAW_CAMERA',`const attach=()=>true,MODEL_H=1.75,SCALE=1.06,ATK_SEC=.5,FADE_SEC=.12,ATK_FADE_IN=.05,WALK_REF=4,YAW_RATE=9,DIR={front:0,right:Math.PI/2,left:-Math.PI/2,back:Math.PI};
 let yaw=0,yawTarget=0,lastAction='idle',lastT=NaN,lastDir=null,curAct=null,wts={idle:1,walk:0,attack:0},atkT=-1,lastAtk=0;${B.action}\nreturn ${B.main}`)(player,group,mixer,actions,Math.PI/4);
 const screen={projection:{tile:60*1.06/(1.75*Math.sqrt(1.5)*SCALE),zoom:1}};B.hook(scene);const face=scene.onBeforeRender,rows=[],v=new T.Vector3(),q=new T.Quaternion();
 const ankle={};model.traverse(o=>{const m=o.isBone&&/^(?:Foot|SW30_Ankle|Ankle|Sole)_?([LR])$/.exec(o.name);if(m&&!ankle[m[1]])ankle[m[1]]=o;});if(!ankle.L||!ankle.R)throw Error(id+' 발목 뼈 없음');
 const joints=['Thigh_L','Shin_L','Thigh_R','Shin_R'].map(n=>model.getObjectByName(n)).filter(Boolean);
 for(let i=0;i<Math.round(T0*fps);i++){const t=i/fps,c=plan(t,i)||{},mv=c.move||null;player.moving=c.signal??!!mv;player.moveVX150=mv?mv[0]:0;player.moveVY150=mv?mv[1]:0;
  if(mv){owner.x+=mv[0]/fps;owner.y+=mv[1]/fps;player.direction=facing(...mv);}player.x=owner.x;player.y=owner.y;player.attackAnim=Math.max(0,player.attackAnim-1/fps);if(c.foe)G.room.enemies=[{id:'e1',x:owner.x+c.foe[0],y:owner.y+c.foe[1],hp:99}];
  if(c.attack){player.attackAnim=.24;if(c.foe&&!mv)player.direction=facing(...c.foe);}
  G.time=100+t;drive(screen,owner,1,{time:G.time});scene.updateMatrixWorld(true);face.call(scene);const st=W.ground(scene);if(!st)throw Error(id+' 접지 실패');
  const feet={};for(const k of 'LR'){ankle[k].getWorldPosition(v);feet[k]=[v.x/SCALE,v.y/SCALE,v.z/SCALE];}
  rows.push({t,v:mv?Math.hypot(...mv)/SCALE:0,feet,body:[owner.x/SCALE,owner.y/SCALE],atk:actions.attack.act.enabled?actions.attack.act.getEffectiveWeight():0,idle:actions.idle.act.enabled?actions.idle.act.getEffectiveWeight():0,legs:joints.map(b=>b.getWorldQuaternion(q).toArray())});W.restoreGround(st);}
 scene.onBeforeRender=null;group.remove(model);if(W.inspect().errors)throw Error('R1310 오류 '+W.inspect().lastError);return rows;}
const BODY83={files:[...FILES,'hwando-motion-r1581.js'],glb:path.join(ROOT,'r96/runtime-text/assets/r1583/hwando-3d.glb'),swordGlb:path.join(ROOT,'r96/runtime-text/assets/r1313/hwando-r1583.glb'),passes:true};
async function hwando(fps,plan,T0,old){const S=await stage({...(old?{glb:path.join(ROOT,'r96/runtime-text/assets/r1580/hwando-3d.glb')}:BODY83),src:Object.fromEntries(['hero-walk-3d-r1310.js','hero-sword-combo-3d-r1347.js','hwando-motion-r1581.js'].map(f=>[f,fs.readFileSync(pick(f),'utf8')]))}),rows=[];for(let i=0;i<40;i++)S.step(1/60,{});let sig=null,own=false;Object.defineProperty(S.player,'moving',{get:()=>sig??own,set:v=>{own=v;}});
 for(let i=0;i<Math.round(T0*fps);i++){const t=i/fps,c=plan(t,i)||{};sig=c.signal??null;S.step(1/fps,{move:c.move||null,attack:c.attack,foe:c.foe},s=>{const q=new s.T.Quaternion();
   rows.push({t,v:c.move?Math.hypot(...c.move)/SCALE:0,feet:{L:s.pos('Sole_L'),R:s.pos('Sole_R')},body:[s.group.position.x/SCALE,s.group.position.z/SCALE],atk:S.player.attackAnim>0?1:0,legs:['Thigh_L','Shin_L','Thigh_R','Shin_R'].map(b=>s.bone(b).getWorldQuaternion(q).toArray())});});}
 for(const k of ['__STORYWORLD_HERO_WALK3D_R1310__','__STORYWORLD_SWORD_COMBO_R1347__',...(old?[]:['__STORYWORLD_HWANDO_MOTION_R1581__'])])if(S.W[k].inspect().errors)throw Error(k+' 오류 '+S.W[k].inspect().lastError);return rows;}
let rigs=null;
function rigOf(id){if(!rigs){const g={console,Math,Object,Array,Float32Array,Float64Array,Int8Array,Int16Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,JSON,Number,String,Error,Map,Set,WeakMap,Symbol};g.window=g;for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInNewContext(fs.readFileSync(pick(f),'utf8'),g);rigs={...g.__STORYWORLD_HERO_RIG_R1600__,HEROES:g.__STORYWORLD_HERO_LOOK_R1600__.HEROES};}
 const b=fs.readFileSync(path.join(ROOT,'r96/runtime-text/assets/r1600/'+id+'-motion.bin')),m=rigs.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));return rigs.create(m.def,m,rigs.HEROES[id]?.body||{});}
function newBody(id,fps,plan,T0){const rig=rigOf(id),fwd=[0,0,0],I={x:0,y:0,z:0,yaw:Math.PI/2,moving:false},rows=[];let k=0,face=I.yaw;
 for(let i=0;i<Math.round(T0*fps);i++){const t=i/fps,c=plan(t,i)||{},mv=c.move||null;I.moving=c.dance?false:!!mv;I.stride=!!(c.dance&&mv);I.guard=!!c.guard;if(mv){I.x+=mv[0]/fps/SCALE;I.z+=mv[1]/fps/SCALE;face=Math.atan2(mv[0],mv[1]);}else if(c.attack&&c.foe)face=Math.atan2(...c.foe);
  {const d=face-I.yaw;I.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,9/fps);}
  if(c.attack)I.attack={id:++k,lead:c.lead||(c.dance?.06:.25),cd:c.cd||.69};if(c.skill)I.skill={id:++k,name:c.skill};rig.step(1/fps,I);const feet={};for(const f of rig.feet){const b=[0,0,0];rig.toWorld(b,0,[rig.GP[f.i*3],rig.GP[f.i*3+1],rig.GP[f.i*3+2]],0);feet[f.k]=b;}
  rows.push({t,v:mv?Math.hypot(...mv)/SCALE:0,feet,body:[I.x,I.z],atk:rig.state.kind==='run'?0:1,kind:rig.state.kind+':'+rig.state.clip+(rig.state.layered?'+run':''),legs:['Thigh_L','Shin_L','Thigh_R','Shin_R'].map(n=>Array.from(rig.GQ.slice(rig.ix[n]*4,rig.ix[n]*4+4))),pelvis:rig.GP[rig.ix.Pelvis*3+1],waist:Array.from(rig.LQ.slice(rig.ix.Spine_Low*4,rig.ix.Spine_Low*4+4)),chest:(rigs.math.rot(fwd,0,rig.GQ,rig.ix.Spine_Chest*4,[0,0,1],0),(I.yaw+Math.atan2(fwd[0],fwd[2]))*180/Math.PI)});}
 return rows;}
const run=(id,fps,plan,T0)=>id==='hwando'||id==='old:hwando'?hwando(fps,plan,T0,id!=='hwando'):NEW.includes(id)?newBody(id,fps,plan,T0):oldBody(id.replace('old:',''),fps,plan,T0);
// 굳음 = 몸은 달리는데 두 발 모두 몸에 붙어 같이 끌려가는(몸에서 본 발 빠르기가 몸 빠르기의 25% 아래) 시간. 활주 = 두 발 모두 땅에서 몸 빠르기의 55% 넘게 미끄러지는 시간(공중에 뜬 정상 구간 포함)
function measure(rows,fps){const o={stuck:0,glide:0,stuckAt:null,glideAt:null,travel:0};let a=0,b=0;
 for(let i=1;i<rows.length;i++){const r=rows[i],p=rows[i-1];if(!(r.v>1)){a=b=0;continue;}let rel=0,abs=9;
  for(const k of 'LR'){const dx=(r.feet[k][0]-p.feet[k][0])*fps,dz=(r.feet[k][2]-p.feet[k][2])*fps,vx=(r.body[0]-p.body[0])*fps,vz=(r.body[1]-p.body[1])*fps;abs=Math.min(abs,Math.hypot(dx,dz)/r.v);rel=Math.max(rel,Math.hypot(dx-vx,dz-vz,(r.feet[k][1]-p.feet[k][1])*fps)/r.v);}
  a=rel<.25?a+1:0;b=abs>.55?b+1:0;if(a/fps*1e3>o.stuck){o.stuck=Math.round(a/fps*1e3);o.stuckAt=+r.t.toFixed(3);}if(b/fps*1e3>o.glide){o.glide=Math.round(b/fps*1e3);o.glideAt=+r.t.toFixed(3);}}
 return o;}
// 다리가 한 장면에 가장 많이 돈 각(도, 60fps 로 환산)
function snap(rows,fps){let m=0,at=null;for(let i=1;i<rows.length;i++)rows[i].legs.forEach((q,k)=>{const p=rows[i-1].legs[k],a=2*Math.acos(Math.min(1,Math.abs(q[0]*p[0]+q[1]*p[1]+q[2]*p[2]+q[3]*p[3])))*180/Math.PI/Math.max(60/fps,1);if(a>m){m=a;at=rows[i].t;}});return{max:+m.toFixed(1),at:at&&+at.toFixed(3)};}
// 가슴이 t0 뒤에 돈 각(도): up·dn = 왼쪽·오른쪽으로 한 번에 가장 많이 돈 각(되돌아온 각이기도 하다)
function turned(rows,t0,t1=1e9){let p=null,y=0,hi=-1e9,lo=1e9,up=0,dn=0;for(const r of rows){const d=p===null?0:r.chest-p;y+=d-360*Math.round(d/360);p=r.chest;if(r.t<t0-1e-6||r.t>t1)continue;hi=Math.max(hi,y);lo=Math.min(lo,y);dn=Math.max(dn,hi-y);up=Math.max(up,y-lo);}return{up:Math.round(up),dn:Math.round(dn)};}
// 게임의 기본 공격 간격(초)과 누른 뒤 닿기까지(R1552·R1364)
const HERO=fs.readFileSync(path.join(ROOT,'r96/runtime-text/index.html'),'utf8'),interval=id=>+new RegExp('^ '+id.replace('old:','').replace('persona','lauren').replace(/^ego$/,'hwando')/* EGO 는 환도 틀의 간격을 쓴다 */+':\\{name:.*?interval:([\\d.]+)','m').exec(HERO)[1],lead=id=>({slayer:.25,hunter:.12,ego:.25})[id]||.16;
module.exports={run,measure,snap,turned,interval,lead,OLD,NEW,ALL:['hwando',...NEW,...OLD],V,pick,ROOT};
