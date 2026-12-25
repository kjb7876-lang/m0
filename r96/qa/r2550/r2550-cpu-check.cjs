// R2550 CPU 검사 — 일반 몹 3D 동작에 무게가 실리는가
//  사용자 2026-12-25 "특히 모션들 영웅 보스 몹들 최대한 aaa급에 가깝게 … 렉이랑 버그만 없게 … 타격감이랑조작감 전투연출등!"
//  ① 공격 박자: 겨눔 자세가 빨리 나와 버티다가, 닿기 직전 짧은 순간에 휘두르고, 닿은 자세를 잠깐 버틴다. 닿는 순간(판정)은 그대로.
//  ② 맞으면: 발은 땅에 붙은 채 윗몸이 때린 반대쪽으로 휘었다 돌아온다. 걷는 중·공격 중·연타에도. 뼈에 값이 쌓이지 않는다.
//  ③ 걷기 시작·멈춤: 윗몸이 늦게 따라오고, 걷는 동안 가는 쪽으로 조금 숙인다.
//  ④ 무리: 같은 몹이 여럿 서 있어도 숨쉬기 박자가 다르다.
//  ⑤ 멈칫: 맞은 순간 자세가 잠깐 멈춘다(공격 중·보스는 아님).
//  ⑥ 하지 않는 것: 보스·탑·끔·깨진 값에서는 예전과 같다.  ⑦ 비용.  ⑧ 연결.
//  진짜 three 와 진짜 모델(부조 인형·사람 뼈대·젤리)로 잰다. 실행: node r96/qa/r2550/r2550-cpu-check.cjs (빌드된 site 필요). 화면·실기기 검증이 아니다.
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
const CARD='mob3d/r2014-ep1b06-stuffed-fox-demon.glb',MAN='r1806/dist00-root-retainer.glb',EGG='r1793/dist01-violet-eggkeeper.glb',GEL='r1322/mob-slime-id-culture-3d.glb';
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

await part('① 공격 박자',()=>{const S=world()[NAME]?.strike;ok(typeof S==='function','공격 박자 함수가 있다');const f=S||((t)=>t);
 for(const d of [1,1.6])for(const W of [.2,.45,.8,1.5]){const s=d*.5,raw=el=>el<W?s*el/W:s+(el-W)*1.1,at=el=>f(raw(el),d,.5,W-el,W)/s,N=Math.round((W+.9)*240),n=m=>`동작 ${d}초·준비 ${W}초: ${m}`;let prev=-1,mono=true,fin=true;
  for(let k=0;k<=N;k++){const v=at(k/240);if(!(v>=prev-1e-9))mono=false;if(!Number.isFinite(v)||v<0||v*s>d+1)fin=false;prev=v;}ok(mono,n('되감지 않음'));ok(fin,n('끝까지 숫자'));
  ok(Math.abs(at(W)-1)<.01,n('판정 순간에 정확히 닿음'),at(W));ok(Math.abs(at(0))<.02,n('처음은 처음'),at(0));
  if(W>=.45){ok(at(W*.5)>=.54,n('준비 절반이면 겨눔 자세가 다 나옴'),at(W*.5));let a=0;for(let k=0;k<W*240;k++)if(at(k/240)<=.78)a=k/240;ok(W-a<=.13&&W-a>=.05,n('휘두르는 순간은 .05~.13초'),W-a);}
  ok(at(W+.05)<=1.08,n('닿은 자세를 .05초 버팀'),at(W+.05));ok(Math.abs(at(W+.45)-raw(W+.45)/s)<.02,n('그 뒤에는 예전 시각을 따라잡음'),[at(W+.45),raw(W+.45)/s]);}
 for(const v of [undefined,NaN,Infinity,null])ok(f(.3,1,.5,v,v)===.3,'남은 시간을 모르면 예전 시각 그대로 '+v);ok(Number.isFinite(f(.5,1,.5,0,0)),'준비 시간 0 도 숫자');});

await part('② 맞으면 휨',async()=>{
 for(const [f,n] of [[CARD,'부조 인형'],[MAN,'사람 뼈대'],[GEL,'젤리']]){
  for(const pose of ['idle','walk','attack']){const r=await pair(f,hitAt([.2],{},{pose})),pk=Math.max(...r.map(q=>q.top[0])),tp=r.find(q=>q.top[0]===pk).t-.2,low=pose==='attack'?.03:.07;ok(pk>=low&&pk<=.24,`${n}·${pose}: 윗몸이 영웅 반대쪽(+x)으로 휨`,pk);ok(tp<=.13,`${n}·${pose}: .13초 안에 가장 크게`,tp);ok(Math.max(...r.map(q=>q.foot))<=(f===GEL?.05:.03),`${n}·${pose}: 발은 그 자리`,Math.max(...r.map(q=>q.foot)));
   ok(Math.max(...r.filter(q=>q.t>.85).map(q=>q.any))<.015,`${n}·${pose}: .65초 뒤 제자리`,Math.max(...r.filter(q=>q.t>.85).map(q=>q.any)));ok(-Math.min(...r.map(q=>q.top[0]))<pk*.35,`${n}·${pose}: 되돌이는 작게(출렁이지 않음)`,Math.min(...r.map(q=>q.top[0])));ok(Math.max(...r.filter(q=>q.t>.05&&q.t<.2).map(q=>q.any))<1e-6,`${n}·${pose}: 맞기 전에는 예전 그대로`);}
  {const r=await pair(f,hitAt([.2],{x:-2})),m=Math.min(...r.map(q=>q.top[0]));ok(m<=-.07,n+': 반대쪽에서 맞으면 반대로',m);}
  if(f!==CARD)for(const [x,y] of [[0,2],[0,-2],[1.4,1.4],[-1.4,1.4]]){const r=await pair(f,hitAt([.2],{x,y},{yaw:.8})),d=Math.max(...r.map(q=>(q.top[0]*x+q.top[1]*y)/ys([x,y])));ok(d>=.06,n+': 땅 위 어느 쪽이든 때린 반대로 '+[x,y],d);}
  {const every=[];for(let t=.1;t<2;t+=1/12)every.push(+t.toFixed(4));const r=await pair(f,(t)=>t>2.8?null:({e:{flash:every.some(q=>t>=q-1e-9&&t<q+.04)?.2:0}}));ok(Math.max(...r.map(q=>Math.abs(q.top[0])))<=.27,n+': 연타에도 한계 안',Math.max(...r.map(q=>Math.abs(q.top[0]))));ok(Math.max(...r.filter(q=>q.t>2.7).map(q=>q.any))<.01,n+': 연타가 끝나면 제자리(쌓이지 않음)',Math.max(...r.filter(q=>q.t>2.7).map(q=>q.any)));}
  {const p=[];for(const hz of [30,144]){const r=await pair(f,hitAt([.2]),hz);p.push(Math.max(...r.map(q=>q.top[0])));}ok(Math.abs(p[0]-p[1])<=.2*p[1],n+': 30장과 144장이 비슷',p);}
  {const a=await pair(f,(t)=>t>1?null:({e:{flash:t>=.2&&t<.25?.2:0,hp:t>=.2?99:100}})),b=await pair(f,(t)=>t>1?null:({e:{flash:t>=.2&&t<.25?.2:0,hp:t>=.2?55:100}})),m=r=>Math.max(...r.map(q=>q.top[0]));ok(m(b)>m(a)*1.2,n+': 세게 맞으면 더 크게',[m(a),m(b)]);}
  {const r=await pair(f,(t)=>t>2.6?null:({pose:t<.2?'idle':'death',at:null,dead:t>=.2,e:{flash:t>=.2&&t<.25?.2:0,hp:t<.2?100:0}}));ok(Math.max(...r.map(q=>q.top[0]))>=.09,n+': 쓰러지는 한 방은 반대쪽으로 크게',Math.max(...r.map(q=>q.top[0])));ok(Math.max(...r.filter(q=>q.t>2.4).map(q=>q.any))<.01,n+': 다 쓰러져 누운 자세는 예전과 같음',Math.max(...r.filter(q=>q.t>2.4).map(q=>q.any)));}
 }
 // 부조 인형: 왼쪽을 볼 때는 판을 뒤집어 그린다 → 화면에서 휘는 쪽은 그대로여야 한다
 {const w=world(),i=await mob(CARD),e=E(),v=new T.Vector3();const node=i.model.getObjectByName('card');let best=0,b0=null;for(let n=0;n<40;n++){w.time=n/60;e.flash=n>=10&&n<13?.2:0;i.card.view.m=-1;node.scale.x=-1;frame(w,i,e,{at:0});const P0=spots(i);b0??=P0;const p=ends(P0,b0);p.top[0]-=ends(b0).top[0];best=Math.max(best,p.top[0]/p.h);}ok(best>=.07,'뒤집힌 판도 영웅 반대쪽으로 휨',best);}
});

await part('③ 걷기 시작·멈춤',async()=>{for(const [f,n] of [[CARD,'부조 인형'],[MAN,'사람 뼈대']]){let x=2;const v=1.4,r=await pair(f,(t)=>{if(t>2.4)return null;const go=t>.4&&t<=1.5;if(go)x+=v/60;return{pose:go?'walk':'idle',e:{x,moving:go,moveDX:go?v/60:0,moveDY:0}};});const A=(a,b)=>r.filter(q=>q.t>a&&q.t<=b).map(q=>q.top[0]);
  ok(Math.min(...A(.4,.75))<=-.012,n+': 걷기 시작에 윗몸이 늦게 따라옴',Math.min(...A(.4,.75)));const mid=A(1.2,1.5).reduce((s,q)=>s+q,0)/A(1.2,1.5).length;ok(mid>=.015&&mid<=.09,n+': 걷는 동안 가는 쪽으로 조금 숙임',mid);ok(Math.max(...A(1.5,1.85))>=mid+.012,n+': 멈추면 윗몸이 앞으로 쏠림',[Math.max(...A(1.5,1.85)),mid]);ok(Math.max(...A(2.25,2.4).map(Math.abs))<.012,n+': 선 뒤 제자리',Math.max(...A(2.25,2.4).map(Math.abs)));ok(Math.max(...r.map(q=>q.foot))<.03,n+': 발은 끌리지 않음');}});

await part('③-2 쓰러짐 박자',async()=>{for(const [f,n] of [[CARD,'부조 인형'],[MAN,'사람 뼈대']]){const run=async(ex={},x={})=>{const w=world(x),i=await mob(f),e=E(ex),Q=[];for(let k=0;k<30;k++){w.time=k/60;frame(w,i,e);}for(let k=0;k<=150;k++){w.time=.5+k/60;e.hp=0;frame(w,i,e,{pose:'death',dead:true});Q.push([k/60,i.actions.death.a.time,Math.max(...spots(i).map(p=>p[2]))]);}return Object.assign(Q,{d:i.actions.death.clip.duration});},Q=await run(),B=await run({boss:true});
  const lo=Q[150][2],hi=Q[0][2],land=q=>q.find(v=>v[2]<=hi-(hi-lo)*.9)[0];ok(land(Q)<=land(B)*.76,n+': 예전보다 4분의 1 넘게 빨리 바닥에 닿음',[land(Q),land(B)]);ok(Q.every((v,k)=>!k||v[1]>=Q[k-1][1]-1e-9),n+': 되감지 않음');ok(Math.max(...Q.map((v,k)=>k?v[1]-Q[k-1][1]:0))<=1.75/60,n+': 갑자기 건너뛰지 않음');ok(Math.abs(Q[150][1]-B[150][1])<1e-6&&Q.find(v=>v[1]>=Q.d*.99)[0]<=Q.d,n+': 예전 길이 안에 끝까지 쓰러지고 그 자세로 남음');}});

await part('③-3 뒤집혀 죽는 거미',async()=>{// 알집지기의 쓰러짐 동작은 몸 높이가 3%만 낮아져 죽어도 서 있는 것처럼 보였다 → 뒤집혀 다리를 오므린다
 const H=i=>{const b=new T.Box3().setFromObject(i.g,true);return [b.min.y,b.max.y];},up=i=>new T.Vector3(0,1,0).applyQuaternion(i.g.quaternion).y,go=async(kind,x={},ex={},yaw=.8)=>{const w=world(x),i=await mob(EGG),e=E(ex),Q=[];i.kind=kind;for(let k=0;k<20;k++){w.time=k/60;frame(w,i,e,{yaw});}const h0=H(i);for(let k=0;k<=110;k++){w.time=20/60+k/60;e.hp=0;frame(w,i,e,{pose:'death',dead:true,yaw});Q.push([k/60,up(i),...(k%6?[0,0]:H(i))]);}const v=new T.Vector3(0,1,0).applyQuaternion(i.g.quaternion),cam=(v.x+v.z)/Math.SQRT2;e.hp=100;w.time+=1/60;frame(w,i,e,{yaw});return {cam,Q,h0,back:up(i),i};};
 const r=await go('eggKeeper'),h=r.h0[1]-r.h0[0],u=t=>r.Q.find(q=>q[0]>=t)[1];ok(u(1.8)<-.45,'옆으로 넘어가 등을 대고 누움',u(1.8));ok(u(.1)>.8,'맞은 순간 바로 뒤집히지 않음',u(.1));ok(u(.6)<-.35,'.6초면 거의 뒤집힘',u(.6));for(const y of [-2.36,-.785,0,1.57,2.3,3.9]){const q=await go('eggKeeper',{},{},y);ok(q.cam>(Math.abs(Math.sin(y)-Math.cos(y))<.1?-.01:.1),'어느 쪽을 보다 죽어도 검은 배가 아니라 등(앞뒤를 볼 때는 옆)이 보임 '+y,q.cam);};
 const F=r.Q.filter((q,k)=>k%6===0),L=F[F.length-1];ok(F.every(q=>q[2]>-.12*h),'바닥을 뚫지 않음',F.map(q=>+(q[2]/h).toFixed(2)));ok(Math.abs(L[2]-r.h0[0])<.1*h,'뜨지 않고 바닥에 닿음',L[2]/h);ok(r.Q.every((q,k)=>!k||Math.abs(Math.acos(Math.max(-1,Math.min(1,q[1])))-Math.acos(Math.max(-1,Math.min(1,r.Q[k-1][1]))))<.3),'한 장면에 갑자기 돌지 않음');ok(r.back>.99,'되살아나면 바로 섬',r.back);
 for(const [n,a] of [['다른 몹',['t']],['끈 상태',['eggKeeper',{localStorage:{getItem:k=>k==='storyworld.r2550.motion'?'off':null,setItem(){}}}]],['보스',['eggKeeper',{},{boss:true}]]]){const q=await go(...a);ok(Math.min(...q.Q.map(v=>v[1]))>.7,n+'은 뒤집히지 않음');}});

await part('④ 무리 엇박',async()=>{const w=world(),P=[];for(let k=0;k<10;k++){const i=await mob(CARD,'e'+k),e=E({id:'e'+k});w.time=0;frame(w,i,e);w.time=.5;frame(w,i,e);P.push(i.actions.idle.a.time/i.actions.idle.clip.duration);}const m=ys([P.reduce((s,p)=>s+Math.cos(p*2*Math.PI),0),P.reduce((s,p)=>s+Math.sin(p*2*Math.PI),0)])/P.length;ok(m<.6,'열 마리의 숨쉬기 박자가 흩어짐(1 = 모두 같음)',m);
 const again=await mob(CARD,'e3'),e=E({id:'e3'}),q=world();q.time=0;frame(q,again,e);q.time=.5;frame(q,again,e);ok(Math.abs(again.actions.idle.a.time/again.actions.idle.clip.duration-P[3])<1e-6,'같은 몹은 다시 봐도 같은 박자');});

await part('⑤ 멈칫',async()=>{const still=async(o,ex={})=>{const w=world(),i=await mob(MAN),e=E(ex);let n=0,p=null;for(let k=0;k<60;k++){w.time=k/120;e.flash=k>=24&&k<30?.2:0;frame(w,i,e,{...o,at:k/120});const b=i.actions[o.pose||'idle'].a,s=w.__STORYWORLD_MOB3D_STYLE_R1325__.hold(i,w.time);if(k>=24&&s===true)n++;}return n/120;};
 const a=await still({pose:'walk'});ok(a>=.03&&a<=.08,'맞은 순간 자세가 .03~.08초 멈춤',a);const b=await still({pose:'attack'});ok(b===0,'공격 중에는 멈추지 않음(닿는 순간이 밀리면 안 됨)',b);const c=await still({pose:'idle'},{boss:true});ok(c===0,'보스는 멈추지 않음',c);
 // 부조 인형은 그림마다 뼈 값의 뜻이 달라 자세를 통째로 얼리면 그림이 구겨진다 → 피격 동작의 가장 센 자세(.07초)를 바로 보이고 그 자리에서 붙든다
 {const w=world(),i=await mob(CARD),e=E(),q=[];for(let k=0;k<70;k++){w.time=k/120;const h=k>=24;e.flash=h&&k<30?.2:0;frame(w,i,e,{pose:h&&k<24+.34*120?'hit':'idle'});if(h&&k<24+40)q.push([(k-24)/120,i.actions.hit.a.time]);}ok(q[0][1]>=.06&&q[0][1]<=.08,'부조 인형: 맞은 첫 장면이 가장 센 자세',q[0]);ok(q.filter(v=>Math.abs(v[1]-q[0][1])<1e-6).length/120>=.03,'부조 인형: 그 자세를 붙듦');ok(q.every((v,k)=>!k||v[1]>=q[k-1][1]-1e-9)&&q[q.length-1][1]>.3,'부조 인형: 피격 동작을 끝까지 이어 감',q[q.length-1]);}
 {const w=world(),i=await mob(CARD),e=E();w.time=0;frame(w,i,e);let u=0;w.__STORYWORLD_MOB3D_STYLE_R1325__=Object.freeze({hold:()=>{u++;return true;}});w.time=.1;frame(w,i,e);ok(u===1&&w.__STORYWORLD_MOB3D_STYLE_R1325__.hold(i,.1)===true,'원래 자세 끊기(R1325)도 그대로 따름',u);}});

await part('⑤-2 쏘거나 내리친 뒤',()=>{// 준비가 끝나는 순간 공격 상태가 사라지는 공격(rangedWindup): 닿은 자세와 거두는 동작이 보여야 한다. 예전에는 표의 앞쪽 몹이 한 장면도 못 보이고 등을 돌려 걸었다
 const go=(offed)=>{const three={scene:{add(){}},T:{Vector3:class{}},projection:{height:720},camera:null,commands:{render(){}}},w={console,URL,setTimeout,navigator:{webdriver:false},location:{search:''},room:{id:'dist02',layer:'STORY',enemies:[]},player:{x:0,y:0},time:1,settings:{lowFx:false},matchMedia:()=>({matches:false}),performance:{now:()=>1},requestAnimationFrame:()=>1,setInterval:()=>({unref(){}}),fetch:()=>new Promise(()=>{}),
   localStorage:{getItem:k=>k==='storyworld.r2550.motion'&&offed?'off':k==='storyworld.r1396.mob3d'?'on':null,setItem(){}},__STORYWORLD_PHASE1__:{controller:{state:{three}}}};w.window=w;vm.createContext(w);
  for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js','walk-pace-r2380.js','boss-life-r1484.js',FILE,'mob-3d-hf-r1410.js']){const s=read(f);if(s)vm.runInContext(s,w,{filename:f});}return w;};
 /** 준비 .68초를 끝낸 몹이 곧바로 뒤로 걷는다. 장면마다 [닿은 뒤 시간, 자세, 동작 시각(닿는 순간=1)] */
 const run=(w,kind,o={})=>{const A=w.__STORYWORLD_MOB3D_R1410__,d=1.6,i={kind,pose:'idle',flash:0,hitAt:NaN,shotUntil:0,w:{},poseT:0,strikeT:0,strikeRw:0,actions:{hit:{clip:{duration:.44}},attack:{clip:{duration:d}}}},e={id:'m1',hp:9,x:1,y:0,flash:0,speed:1,state:'attack',attack:null,rangedWindup:.68},out=[];
  for(let k=0;k<100;k++){w.time=1+k/60;const el=k/60,cut=o.cut!=null&&el>=o.cut;if(el>=.68||cut){e.rangedWindup=0;e.state='move';e.moving=true;e.moveDX=1/60;}else e.rangedWindup=.68-el;const dead=o.dead!=null&&el>=o.dead,p=A.choosePose(i,e,dead,w.time);if(p!==i.pose){i.pose=p;i.strikeT=0;i.strikeRw=0;}let t=null;if(p==='attack')t=w[NAME].strike(A.strikeTime(i,e,d,.5,1/60),d,.5,i.strikeLeft,i.strikeWind)/(d*.5);out.push([el-.68,p,t]);}return out;};
 for(const kind of ['ramDemon','rootTracker','eggKeeper','seal_none']){const r=run(go(false),kind),H=r.filter(q=>q[0]>=0&&q[1]==='attack'),end=H.length?H[H.length-1][0]:0;if(kind==='seal_none'){ok(H.length===0,'표에 없는 몹은 예전 그대로',end);continue;}
  ok(end>=.22&&end<=.36,kind+': 닿은 뒤 .22~.36초 자세를 잇는다',end);ok(H.every((q,k)=>q[2]>=.99&&(!k||q[2]>=H[k-1][2]-1e-9)),kind+': 이어지는 동안 닿은 자세에서 앞으로만',H.map(q=>q[2]).slice(0,4));ok(H.filter(q=>q[0]<=.05).every(q=>q[2]<=1.08),kind+': 닿은 자세를 버틴다');ok(r[r.length-1][1]!=='attack',kind+': 끝나면 걷는다');
  ok(run(go(false),kind,{cut:.3}).filter(q=>q[0]+.68>=.3&&q[1]==='attack').length===0,kind+': 끊긴 준비는 잇지 않는다');ok(run(go(false),kind,{dead:.75}).filter(q=>q[0]+.68>=.75).every(q=>q[1]==='death'),kind+': 죽으면 바로 쓰러진다');ok(run(go(true),kind).filter(q=>q[0]>=0&&q[1]==='attack').length===0,kind+': 끄면 예전 그대로');}});

await part('⑥ 하지 않는 것',async()=>{const same=async(n,ex,x)=>{const r=await pair(CARD,hitAt([.2],ex),60,x||{});ok(Math.max(...r.map(q=>q.any))<1e-9,n+'은 예전 그대로',Math.max(...r.map(q=>q.any)));};
 await same('보스',{boss:true});await same('탑',{}, {room:{id:'x',towerR1431:true}});await same('끈 상태',{}, {localStorage:{getItem:k=>k==='storyworld.r2550.motion'?'off':null,setItem(){}}});
 {const m=await pair(CARD,hitAt([.2],{midboss:true})),n=await pair(CARD,hitAt([.2])),p=r=>Math.max(...r.map(q=>q.top[0]));ok(p(m)>.015&&p(m)<p(n)*.7,'중간보스는 무겁게(작게) 휨',[p(m),p(n)]);}
 for(const ex of [{x:NaN},{x:0,y:0},{maxHp:0},{hp:NaN},{flash:NaN},{x:Infinity}]){const w=world(),i=await mob(CARD),e=E();let fin=true;for(let k=0;k<40;k++){w.time=k/60;Object.assign(e,ex);if(!('flash' in ex))e.flash=k>10&&k<14?.2:0;try{frame(w,i,e,{at:0});}catch(q){fin=String(q);}}const y=[];i.model.traverse(o=>{if(o.isBone)y.push(o.position.x,o.position.y,o.position.z,o.quaternion.x);});ok(fin===true&&y.every(Number.isFinite),'깨진 값에도 뼈가 숫자 '+Object.keys(ex)+'='+Object.values(ex),fin);}
 {const w=world(),i=await mob(CARD);let r=null;for(let k=0;k<5;k++){w.time=k/60;try{w.__STORYWORLD_WALK_PACE_R2380__.flinch(i,'idle',w.time);w.__STORYWORLD_BOSS_LIFE_R1484__.apply(i,null,true,w.time);}catch(q){r=String(q);}}ok(r===null,'몹 정보가 사라져도 오류 없음',r);}
 {const w=world(),i=await mob(CARD),e=E();for(let k=0;k<30;k++){w.time=k/60;e.flash=k>5&&k<9?.2:0;frame(w,i,e);}w.time=0;frame(w,i,e);w.time=99;frame(w,i,e);const r=ends(spots(i));ok(Number.isFinite(r.h)&&r.h<5,'시간이 되돌아가거나 건너뛰어도 멀쩡',r);}});

await part('⑦ 비용',async()=>{const w=world(),M=[];for(let k=0;k<16;k++)M.push([await mob(k%2?CARD:MAN,'c'+k),E({id:'c'+k})]);const go=(on)=>{let s=0;for(let n=0;n<400;n++){w.time+=1/60;for(const [i,e] of M){e.flash=n%20<3?.2:0;const t0=performance.now();w.__STORYWORLD_WALK_PACE_R2380__.flinch(i,'walk',w.time);w.__STORYWORLD_BOSS_LIFE_R1484__.apply(i,e,false,w.time);s+=performance.now()-t0;}}return s/400;};go();const a=go();ok(a<.5,'몹 16마리에 한 장면 .5밀리초 아래(이 기계 CPU)',a);console.log('  몹 16마리 한 장면 '+a.toFixed(3)+'밀리초');});

await part('⑧ 연결',()=>{const src=read('mob-3d-hf-r1410.js');ok(/MOB_MOTION_R2550__\?\.strike\?\./.test(src),'R1410 공격 시각이 새 박자를 묻는다');
 for(const f of ['r1312','r1315','r1316','r1317','r1322','r1322c','r1329','r1330','r1338','r1343','r1382','hf-r1410']){const s=read('mob-3d-'+f+'.js');ok(/WALK_PACE_R2380__\?\.flinch\?\.\(i,pose,t\)/.test(s)&&/BOSS_LIFE_R1484__\?\.apply\?\.\(i,e,dead,t\)/.test(s),f+' 이 두 자리를 부른다');}
 const idx=fs.readFileSync(path.join(R,'runtime-text/index.html'),'utf8'),p=n=>idx.indexOf('./'+n+'"');ok(p(FILE)>p('walk-pace-r2380.js')&&p(FILE)>p('boss-life-r1484.js')&&p(FILE)<p('mob-3d-hf-r1410.js'),'걸음 재기·보스 생동감 뒤, 3D 몹 앞에 읽는다');
 for(const f of ['runtime-inputs.json','runtime-manifest.json'])ok(fs.readFileSync(path.join(R,f),'utf8').includes(FILE),f+' 에 있음');ok(fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8').includes(FILE),'공개판 확인 목록에 있음');ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('qa/r2550/r2550-cpu-check.cjs'),'CI 에 있음');});
console.log(`R2550: ${pass} 통과, ${bad} 실패`);process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
