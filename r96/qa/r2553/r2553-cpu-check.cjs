// R2553 CPU 검사 — 물러난 몹이 벽 속으로 들어가지 않는가
//  교차 검수 지적(12-25): 뒤가 비었는지를 겨누기 시작할 때 한 번만 물어, 겨누는 동안 영웅이 옆으로 돌아가면 물러나는 쪽이 벽으로 바뀌어도 그대로 들어갔다(40장면).
//  ① 영웅이 돌아가 뒤가 벽이 되면 벽에 들어가지 않는다.  ② 뒤가 트이면 다시 물러난다.  ③ 모서리·밀린 몹·깨진 값.  ④ 튀지 않는다.  ⑤ 벽을 묻는 횟수.
//  실행: node r96/qa/r2553/r2553-cpu-check.cjs (빌드된 site 필요). 화면·실기기 검증이 아니다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.resolve(__dirname,'../..'),CS=path.join(R,'client-source'),SITE=path.join(R,'hospital-three-pc/site');
const read=f=>{try{return fs.readFileSync(path.join(CS,f),'utf8');}catch(_){return '';}};
let pass=0,bad=0;const ok=(c,m,v)=>{if(c===true)pass++;else{bad++;console.log('FAIL '+m+(v===undefined?'':'  → '+JSON.stringify(v)));}};
const part=async(name,f)=>{const b=bad,p=pass;try{await f();}catch(e){bad++;console.log('FAIL '+name+': '+String(e&&e.stack||e).slice(0,300));}console.log(`${name}: ${pass-p} 통과, ${bad-b} 실패`);};
const FILE='mob-motion-r2550.js',NAME='__STORYWORLD_MOB_MOTION_R2550__';
const world=(x={},old=false)=>{const w={Math:Object.assign(Object.create(Math),{random:()=>.5}),Number,JSON,WeakMap,WeakSet,Map,Set,Object,String,Array,RegExp,Infinity,NaN,isFinite,console,performance,time:0,player:{x:0,y:0},room:{id:'dist00'},...x};w.window=w;w.localStorage=w.localStorage||{getItem:()=>null,setItem(){}};vm.createContext(w);
 for(const f of ['walk-pace-r2380.js','boss-life-r1484.js',...(old?[]:[FILE])]){const s=read(f);if(s)vm.runInContext(s,w,{filename:f});}
 w.__STORYWORLD_MOB3D_STYLE_R1325__=Object.freeze({hold:()=>false});return w;};
const ys=a=>Math.hypot(...a);

(async()=>{
const u=p=>pathToFileURL(path.join(SITE,p)).href;
const T=await import(u('vendor/three/build/three.module.js')),{GLTFLoader}=await import(u('vendor/three/examples/jsm/loaders/GLTFLoader.js')),{MeshoptDecoder}=await import(u('vendor/three/examples/jsm/libs/meshopt_decoder.module.js'));await MeshoptDecoder.ready;
globalThis.self=globalThis;globalThis.createImageBitmap??=async()=>({width:1,height:1,close(){}});globalThis.document??={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}})};
const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
const cache={};const load=async f=>cache[f]??=await new Promise((res,rej)=>{const b=fs.readFileSync(path.join(R,'runtime-text/assets',f));L.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',res,rej);});
const SU=await import(u('vendor/three/examples/jsm/utils/SkeletonUtils.js')).catch(()=>null);
const RAM='r1795/dist02-ram-demon.glb',SEN='r1807/dist00-erosion-sentry.glb',CARD='mob3d/r2014-ep1b06-stuffed-fox-demon.glb',MAN='r1806/dist00-root-retainer.glb',EGG='r1793/dist01-violet-eggkeeper.glb',GEL='r1322/mob-slime-id-culture-3d.glb';
/** 덧씌우기가 만드는 것과 같은 모양의 몹 하나 */
async function mob(f,id='m1'){const q=await load(f),model=SU?SU.clone(q.scene):q.scene.clone(true),g=new T.Group();g.add(model);const mixer=new T.AnimationMixer(model),card=f===CARD,pick=n=>q.animations.find(a=>new RegExp('^'+n+(card?'S':'')+'$','i').test(a.name))||q.animations.find(a=>new RegExp(n,'i').test(a.name));
 const actions={};for(const n of ['idle','walk','attack','hit','death']){const c=pick(n),a=mixer.clipAction(c);a.play();a.enabled=false;a.setEffectiveWeight(0);actions[n]={a,clip:c};}const i={id,kind:'t',g,model,mixer,actions,pose:'idle',poseT:0,w:{idle:1},yaw:0,flash:0,hitAt:NaN,deadAt:null,x:0,y:0};if(card)i.card={view:{v:'S',m:1,off:0}};return i;}
/** 덧씌우기의 한 장면(순서 그대로): 동작 무게·시각 → flinch → hold → mixer → 자리 → apply */
function frame(w,i,e,o={}){const t=w.time,dt=Number.isFinite(i.lastT)?Math.max(0,Math.min(.1,t-i.lastT)):0;i.lastT=t;const pose=o.pose||'idle';if(pose!==i.pose){i.pose=pose;i.poseT=0;}else i.poseT+=dt;
 const fl=+e.flash||0;if(fl>0&&fl>i.flash+1e-6&&w.__STORYWORLD_BOSS_LIFE_R1484__.retrigger(i,t))i.hitAt=t;i.flash=fl;
 i.g.rotation.y=o.yaw||0;for(const k in i.actions){const A=i.actions[k];A.a.enabled=k===pose;A.a.setEffectiveWeight(k===pose?1:0);}
 const A=i.actions[pose],d=A.clip.duration;if(o.at!=null)A.a.time=o.at;else if(pose==='idle'||pose==='walk')A.a.time=(A.a.time+dt)%d;else A.a.time=Math.min(d*.999,i.poseT);
 w.__STORYWORLD_WALK_PACE_R2380__.flinch(i,pose,t);if(!w.__STORYWORLD_MOB3D_STYLE_R1325__.hold(i,t))i.mixer.update(0);
 i.g.position.set(e.x,0,e.y);i.g.scale.setScalar(1);w.__STORYWORLD_BOSS_LIFE_R1484__.apply(i,e,!!o.dead,t);i.g.updateMatrixWorld(true);}
const E=(o={})=>({id:'m1',name:'몹',x:2,y:0,hp:100,maxHp:100,flash:0,state:'idle',...o});
const R0=.2;// 게임이 몹 발밑을 묻는 반지름
/** 벽 하나: 안쪽이면 true. blocked(x,y,r) 는 원이 닿기만 해도 막힘 */
const box=(x0,y0,x1,y1)=>(x,y,r=0)=>Math.hypot(Math.max(x0-x,0,x-x1),Math.max(y0-y,0,y-y1))<r||(x>x0&&x<x1&&y>y0&&y<y1);
/** 공격 한 번. hero(q)·mobAt(q) = 겨눈 지 q 초에 서 있는 자리 */
async function hit(f,o={}){let calls=0;const wall=o.wall||(()=>false),w=world({player:{x:1.1,y:0},...(o.none?{}:{blocked:(x,y,r)=>{calls++;if(o.boom)throw Error('x');return wall(x,y,r);}})}),i=await mob(f),e=E(),wind=o.wind||.6,d=i.actions.attack.clip.duration,out=[],hz=o.hz||60;i.kind=f;
 for(let n=0;n<=(wind+1.6)*hz;n++){const t=n/hz,q=t-.3,left=wind-q,at=q>=0&&q<wind+.5;w.time=t;Object.assign(w.player,(o.hero||(()=>({x:1.1,y:0})))(q));if(o.mobAt)Object.assign(e,o.mobAt(q));i.strikeLeft=at?left:NaN;i.strikeWind=wind;i.strikeHit=d*.5;
  frame(w,i,e,{pose:at?'attack':'idle',at:at?Math.min(d*.999,Math.max(0,left>0?d*.5*(1-left/wind):d*.5-left)):0,yaw:-Math.PI/2});const x=i.g.position.x,z=i.g.position.z;out.push({q,x:x-e.x,z:z-e.y,back:Math.hypot(x-e.x,z-e.y),bad:wall(x,z,.12)});}
 let v=0;for(let k=1;k<out.length;k++)v=Math.max(v,Math.hypot(out[k].x-out[k-1].x,out[k].z-out[k-1].z)*hz);
 return Object.assign(out,{calls,v,errs:w[NAME].inspect().stats.errors,inWall:out.filter(r=>r.bad).length,at:out.reduce((b,r)=>Math.abs(r.q-wind)<Math.abs(b.q-wind)?r:b)});}
const jump=(at,a,b)=>q=>q<at?a:b,W0={x:1.1,y:0},N={x:2,y:-.9};
const turn=(a0,a1,t0,t1,r=.9)=>q=>{const k=Math.max(0,Math.min(1,(q-t0)/(t1-t0))),a=a0+(a1-a0)*k;return {x:2+r*Math.cos(a),y:r*Math.sin(a)};};

const SOUTH=box(-9,.3,9,2);// 몹 남쪽의 벽. 몹(반지름 .2)은 벽에 닿지 않게 서 있다
await part('① 겨누는 동안 뒤가 벽으로 바뀜',async()=>{for(const [f,n] of [[RAM,'염소머리 악마'],[SEN,'침식 근위']]){for(const hz of [24,60,144]){const a=await hit(f,{wall:SOUTH,hero:jump(.1,W0,N),hz});ok(a.inWall===0,`${n}·${hz}Hz: 영웅이 북쪽으로 건너가도 벽에 안 들어감`,a.inWall);ok(a.at.back<.03,`${n}·${hz}Hz: 닿는 순간에는 제자리`,a.at.back);}
  const b=await hit(f,{wall:SOUTH,hero:turn(Math.PI,Math.PI*1.5,.05,.5)});ok(b.inWall===0,n+': 영웅이 걸어서 돌아가도 벽에 안 들어감',b.inWall);
  const c=await hit(f,{hero:jump(.1,W0,N)});ok(c.at.z>.12&&Math.abs(c.at.x)<.03,n+': 벽이 없으면 새 방향으로 물러남',[c.at.x,c.at.z]);
  const d=await hit(f,{wall:SOUTH});ok(d.at.x>.12&&d.inWall===0,n+': 영웅이 가만있으면 열린 쪽으로 그대로 물러남',d.at.x);}});

await part('② 뒤가 트임',async()=>{const a=await hit(RAM,{wall:SOUTH,hero:jump(.1,N,W0)});ok(a.at.x>.12,'벽을 등졌다가 영웅이 돌아가 뒤가 트이면 물러남',a.at.x);ok(a.inWall===0,'그동안 벽에 안 들어감',a.inWall);});

await part('③ 경계',async()=>{// 모서리: 동쪽과 남쪽은 비었지만 그 사이(남동)에 기둥이 있다
 const post=box(2.2,.2,3,3),east={x:2-.9*Math.cos(.35),y:.9*Math.sin(.35)},cor=await hit(RAM,{wall:(x,y,r)=>box(2.19,.19,2.22,.22)(x,y,Math.min(r,.12)),hero:jump(.15,W0,N)});ok(cor.inWall===0,'모서리를 가로질러 옮겨 가도 기둥에 안 들어감',cor.inWall);
 const psh=await hit(RAM,{wall:box(2.5,-9,9,9),mobAt:q=>({x:q<.3?1.9:2.25,y:0}),hero:q=>({x:q<.3?1:1.35,y:0})});ok(psh.inWall===0,'겨누는 중에 벽 쪽으로 밀려도 벽에 안 들어감',psh.inWall);
 for(const [m,o] of [['벽을 못 물어도',{boom:true}],['blocked 가 없어도',{none:true}],['영웅 자리가 깨져도',{hero:jump(.1,W0,{x:NaN,y:0})}]]){const a=await hit(RAM,o);ok(a.every(r=>Number.isFinite(r.back))&&a.errs===0,m+' 멈추지 않음',a.errs);}
 const s=await hit(RAM,{wall:()=>true});ok(Math.max(...s.map(r=>r.back))<1e-9,'사방이 벽이면 그대로');ok(s.every((r,k)=>!(k&&r.back>0)),'처음부터 벽이면 한 번도 안 움직임');
 const l=await hit(RAM,{wall:SOUTH,hero:jump(.62,W0,N)});ok(l.inWall===0,'닿은 바로 뒤에 돌아가도 벽에 안 들어감',l.inWall);});

await part('④ 튀지 않음',async()=>{for(const hz of [60,144]){const a=await hit(RAM,{wall:SOUTH,hero:jump(.3,W0,N),hz});ok(a.v<=4.2,`${hz}Hz: 돌아올 때 초당 4.2칸 안`,a.v);const b=await hit(RAM,{hero:jump(.3,W0,N),hz});ok(b.v<=5.9,`${hz}Hz: 방향이 바뀔 때도 초당 5.9칸 안`,b.v);}
 const a=await hit(RAM,{wall:SOUTH,hero:jump(.3,W0,N)});ok(a[a.length-1].back<.01,'끝나면 제자리',a[a.length-1].back);});

await part('⑤ 비용',async()=>{const a=await hit(RAM,{wall:SOUTH});ok(a.calls>=1&&a.calls<=2,'영웅이 가만있으면 공격 한 번에 벽을 두 번 안으로 묻는다',a.calls);const b=await hit(RAM,{wall:SOUTH,hero:turn(Math.PI,Math.PI*1.5,0,1.1)});ok(b.calls<=70,'영웅이 내내 돌아도 장면마다 한 번 안쪽',b.calls);
 const c=await hit(RAM,{hero:()=>({x:-5,y:0})});ok(c.calls===0,'영웅이 멀면 묻지 않는다',c.calls);});

await part('⑥ 연결',()=>{ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('qa/r2553/r2553-cpu-check.cjs'),'자동 검사에 들어 있다');ok(read(FILE)===fs.readFileSync(path.join(R,'runtime-text',FILE),'utf8'),'빌드 입력과 원본이 같다');});
console.log(`\nR2553: ${pass} 통과, ${bad} 실패`);process.exit(bad?1:0);
})();
