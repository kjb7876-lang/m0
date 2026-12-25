// R2552 CPU 검사 — 염소머리 악마가 들이받을 때 영웅이 보이는가, 물러난 몸을 발밑 그림자가 따라가는가
//  R2551 심사 권고(12-25): "염소머리 악마: 닿는 순간 영웅의 가슴 위가 아직 뿔에 가려요", "바닥의 짙은 그림자는 제자리에 남아, 몸보다 조금 앞에 있어요".
//  ① 닿는 자세: 몸통과 뿔은 영웅 앞에서 멈추고 두 손톱이 앞으로 뻗어 닿는다. 겨눔·내리꽂음·바닥은 그대로.  ② 다른 동작 넷은 안 바뀐다.  ③ 그림자: 물러난 만큼 알려 준다.  ④ 연결.
//  실행: node r96/qa/r2552/r2552-cpu-check.cjs (빌드된 site 필요). 화면·실기기 검증이 아니다.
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

const KEEP=[["Idle",0,[-0.013,0.5984,0.688,1.484,0.1388,0.7676]],["Idle",1.1,[0.009,0.7132,0.709,1.5108,0.1526,0.7737]],["Walk",0.2,[-0.0278,0.559,0.6978,1.4792,0.1644,0.7862]],["Walk",0.6,[0.0243,0.6673,0.7004,1.4826,0.1658,0.7861]],["Hit",0.1,[0.0236,0.943,0.7855,1.6204,0.0211,0.7767]],["Hit",0.3,[0.004,0.6405,0.6789,1.4989,0.131,0.7494]],["Death",0.5,[-0.0171,0.6408,0.5927,1.4951,0.1334,0.7479]],["Death",1.5,[-0.0071,0.9723,0.392,0.8847,0.288,1.176]]];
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
/** 뼈마다 땅 위 자리(몹 자리 기준) → 위쪽 끝과 아래쪽 끝의 평균 */
function spots(i){const v=new T.Vector3(),P=[];i.model.traverse(o=>{if(o.isBone&&o.name!=='root'&&o.name!=='Root'){v.setFromMatrixPosition(o.matrixWorld);P.push([o.name,v.x-i.g.position.x,v.y,v.z-i.g.position.z]);}});return P;}
// (고르는 뼈는 예전 자세(Q)로 정한다: 몸이 휘면 '가장 높은 뼈'가 바뀌어 엉뚱한 뼈를 견주게 된다)
const ends=(P,Q=P)=>{const y=Q.map(p=>p[2]),lo=Math.min(...y),hi=Math.max(...y),m=f=>{const q=P.filter((_,k)=>f(Q[k]));return [1,3].map(k=>q.reduce((s,p)=>s+p[k],0)/q.length);};return {h:hi-lo,top:m(p=>p[2]>hi-(hi-lo)*.12),foot:m(p=>p[2]<lo+(hi-lo)*.06)};};
const E=(o={})=>({id:'m1',name:'몹',x:2,y:0,hp:100,maxHp:100,flash:0,state:'idle',...o});
/** 같은 순서를 새 파일이 있는 세계와 없는 세계(예전)에서 나란히 돌려 차이만 본다 */
async function pair(f,run,hz=60,x={}){const out=[],w=world(x),b=world(x,true);
 const A=await mob(f),B=await mob(f),ea=E(),eb=E();for(let n=0;;n++){const t=n/hz;const s=run(t,n);if(!s)break;for(const [W,i,e] of [[w,A,ea],[b,B,eb]]){W.time=t;Object.assign(e,s.e||{});frame(W,i,e,{at:0,...s});}
  const p=spots(A),q=spots(B),a=ends(p,q),c=ends(q);out.push({t,h:c.h,top:[(a.top[0]-c.top[0])/c.h,(a.top[1]-c.top[1])/c.h],foot:ys([a.foot[0]-c.foot[0],a.foot[1]-c.foot[1]])/c.h,dy:(ends(p).h-c.h)/c.h,any:Math.max(...p.map((v,k)=>Math.hypot(v[1]-q[k][1],v[2]-q[k][2],v[3]-q[k][3])))/c.h});}
 return Object.assign(out,{w,A,B});}
const hitAt=(ts,ex={},o={})=>(t,n)=>t>(o.end||1.4)?null:({e:{flash:ts.some(q=>t>=q-1e-9&&t<q+.05)?.2:0,...ex},...o});

const RT=path.join(R,'runtime-text');
await part('① 닿는 자세',async()=>{const M=await require('../r1792/skin.cjs').open(fs.readFileSync(path.join(RT,'assets',RAM)),MeshoptDecoder),q=(P,f,g=()=>true)=>{const a=P.filter(g).map(p=>p[2]).sort((x,y)=>x-y);return a[Math.min(a.length-1,a.length*f|0)];},high=p=>p[1]>.7;
 const idle=q(M.pose('Attack',0),1);for(const t of [.5,.533,.567]){const P=M.pose('Attack',t);ok(q(P,.98,high)<=.85,t+'초: 가슴 높이 위(뿔·머리)는 영웅 앞에서 멈춤(예전 1.05~1.10)',q(P,.98,high));ok(q(P,1)>=idle+.2,t+'초: 손톱은 영웅에게 닿음',q(P,1));}
 const rear=M.pose('Attack',.4);ok(q(rear,.98)<.3,'겨눌 때는 몸을 뒤로 젖힘',q(rear,.98));let lo=1;for(let k=0;k<=30;k++)lo=Math.min(lo,...M.pose('Attack',k/30).map(p=>p[1]));ok(lo>-.03,'손이 바닥을 안 뚫음',lo);
 let jump=0;for(let k=0;k<60;k++){const a=M.pose('Attack',k/60),b=M.pose('Attack',(k+1)/60);let s=0;for(let n=0;n<a.length;n+=7)s=Math.max(s,Math.hypot(a[n][0]-b[n][0],a[n][1]-b[n][1],a[n][2]-b[n][2]));jump=Math.max(jump,s);}ok(jump<.45,'한 장면에 튀는 곳 없음',jump);
 const a=M.pose('Attack',0),z=M.pose('Attack',1);ok(Math.max(...a.map((p,n)=>Math.hypot(p[0]-z[n][0],p[1]-z[n][1],p[2]-z[n][2])))<.03,'처음과 끝이 이어짐');
 for(const [c,t,w] of KEEP){const P=M.pose(c,t),g=[0,1,2].flatMap(k=>{const v=P.map(p=>p[k]);return [v.reduce((x,y)=>x+y,0)/v.length,Math.max(...v)];});ok(g.every((v,k)=>Math.abs(v-w[k])<.004),c+' '+t+'초: 예전 그대로',g.map(v=>+v.toFixed(3)));}});

await part('③ 그림자',async()=>{const w=world({player:{x:1.1,y:0}}),X=w[NAME],i=await mob(RAM),e=E();i.kind='r';const d=i.actions.attack.clip.duration;ok(typeof X.shift==='function','물러난 거리를 알려 주는 길이 있다');const sh=X.shift||(()=>null);ok(sh(i)===null,'처음 보는 몹은 없음');
 let at=null;for(let k=0;k<=140;k++){const t=k/60,q=t-.2;w.time=t;const on=q>=0&&q<1;i.strikeLeft=on?.6-q:NaN;i.strikeWind=.6;i.strikeHit=d*.5;frame(w,i,e,{pose:on?'attack':'idle',at:on?Math.min(d*.99,q):0,yaw:-Math.PI/2});const v=sh(i),bx=i.g.position.x-e.x,bz=i.g.position.z-e.y;if(k===48)at=[v,bx];
  if(Math.hypot(bx,bz)>1e-3)ok(!!v&&Math.abs(v.x-bx)<1e-9&&Math.abs(v.y-bz)<1e-9,'몸이 옮겨 간 만큼과 같음 '+k,[v,bx,bz]);else ok(v===null,'제자리면 없음 '+k,v);}ok(at[1]>.1,'물러난 장면을 쟀음',at);X.set(false);ok(sh(i)===null,'끄면 없음');ok(sh(null)===null&&sh({})===null,'모르는 몹이면 없음');
 const s=read('mob-3d-hf-r1410.js'),n=s.indexOf('function movedOf(i)'),c={window:{[NAME]:{shift:i=>i.sh}},T:{}};vm.createContext(c);vm.runInContext('const stepOf=()=>null;'+(n<0?'const movedOf=()=>0':s.slice(n,s.indexOf('\n',n)))+';this.f=movedOf',c);
 ok(/step:id=>movedOf\(inst\.get/.test(s),'그림자가 묻는 길에 이어짐');ok(JSON.stringify(c.f({visible:true,sh:{x:.2,y:.1}}))==='{"x":0.2,"y":0.1}','R1410 이 뼈대 몹의 그림자에 전한다');ok(c.f({visible:false,sh:{x:1,y:1}})===null,'안 보이는 몹은 없음');ok(c.f(undefined)===null,'없는 몹');ok(c.f({visible:true,card:{},sh:{x:1,y:1}})===null,'부조 인형은 예전 길');delete c.window[NAME];ok(c.f({visible:true})===null,'R2550 이 없어도 됨');});

await part('④ 연결',()=>{ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('qa/r2552/r2552-cpu-check.cjs'),'자동 검사에 들어 있다');for(const f of ['mob-motion-r2550.js','mob-3d-hf-r1410.js'])ok(read(f)===fs.readFileSync(path.join(RT,f),'utf8'),f+' 두 벌이 같다');});
console.log(`R2552: ${pass} 통과, ${bad} 실패`);process.exit(bad?1:0);
})();
