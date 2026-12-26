// R2551 CPU 검사 — 때리는 순간 몹 몸통이 영웅을 덮지 않는가
//  R2550 심사 권고(12-25): "염소머리 악마의 들이받기가 영웅을 0.2초쯤 거의 가려요", "침식 근위 찌르기는 예전부터 영웅 몸과 겹쳐요".
//  ① 물림: 겨누는 동안 몸을 영웅 반대쪽으로 물려, 닿는 순간 몸통 앞이 영웅 앞에서 멈춘다. 무기 끝은 여전히 영웅에게 닿는다.
//  ② 경계: 멀리 있으면·부조 인형·보스·끔·깨진 값·벽 앞에서는 물리지 않는다.  ③ 끝나면 제자리.  ④ 자세를 재느라 화면 자세가 바뀌지 않는다.  ⑤ 비용·연결.
//  진짜 three 와 진짜 모델로 잰다. 실행: node r96/qa/r2551/r2551-cpu-check.cjs (빌드된 site 필요). 화면·실기기 검증이 아니다.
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

const HALF=.35,MAX=.34;
/** 몸통 앞(꼭짓점 90%)과 끝(98%)이 몹 자리에서 영웅 쪽으로 얼마나 나갔나(칸) */
function front(i,e,p){const d=Math.hypot(p.x-e.x,p.y-e.y),ux=(p.x-e.x)/d,uz=(p.y-e.y)/d,v=new T.Vector3(),a=[];i.model.traverse(o=>{if(!o.isSkinnedMesh)return;const n=o.geometry.attributes.position.count,k=Math.max(1,Math.floor(n/3000));for(let q=0;q<n;q+=k){o.getVertexPosition(q,v);v.applyMatrix4(o.matrixWorld);a.push((v.x-e.x)*ux+(v.z-e.y)*uz);}});a.sort((x,y)=>x-y);return [a[a.length*.9|0],a[a.length*.98|0]];}
/** 공격 한 번: 준비 wind 초 뒤에 닿는다. 몹은 (2,0), 영웅은 dist 칸 옆 */
async function hit(f,o={}){const w=world({player:{x:2-(o.dist??1.1),y:0},...o.x},!!o.old),i=await mob(f),e=E(o.e),wind=o.wind||.6,d=i.actions.attack.clip.duration,out=[];if(o.off)w[NAME]?.set(false);i.kind=o.kind||f;const hz=o.hz||60;
 for(let n=0;n<=(wind+1.3+.3)*hz;n++){const t=n/hz,q=t-.3,left=wind-q,at=q>=0&&q<wind+.5;w.time=t;i.strikeLeft=at?(o.left!==undefined?o.left:left):NaN;i.strikeWind=wind;i.strikeHit=o.bad?NaN:d*.5;
  frame(w,i,e,{pose:o.pose||(at?'attack':'idle'),at:at?Math.min(d*.999,Math.max(0,left>0?d*.5*(1-left/wind):d*.5-left)):0,yaw:-Math.PI/2,dead:!!o.dead});out.push({q,back:i.g.position.x-e.x,z:i.g.position.z-e.y,f:front(i,e,w.player)});}
 return Object.assign(out,{w,i,e,at:out.reduce((b,r)=>Math.abs(r.q-wind)<Math.abs(b.q-wind)?r:b),wind});}

await part('① 물림',async()=>{for(const [f,n] of [[RAM,'염소머리 악마'],[SEN,'침식 근위']])for(const dist of [.9,1.1]){const m=x=>`${n}·${dist}칸: ${x}`,a=await hit(f,{dist}),b=await hit(f,{dist,old:true}),need=Math.min(MAX,Math.max(0,b.at.f[0]-(dist-HALF)));
  ok(Math.abs(b.at.back)<1e-9,m('예전에는 안 물림'));ok(a.at.back>=need*.93-1e-6&&a.at.back<=MAX+1e-6,m('닿는 순간 필요한 만큼 물러나 있음'),[a.at.back,need]);
  ok(a.at.f[1]>=dist-HALF-.05,m('무기 끝은 여전히 영웅에게 닿음'),a.at.f[1]);ok(Math.abs(a.at.z)<1e-6,m('옆으로는 안 움직임'));
  ok(a[a.length-1].back<.01,m('끝나면 제자리'),a[a.length-1].back);let v=0,late=0;for(let k=1;k<a.length;k++)v=Math.max(v,Math.abs(a[k].back-a[k-1].back)*60);const s=a.find(r=>r.q>=a.wind-.1);late=a.at.back-s.back;
  ok(v<=4.2,m('한 번에 튀지 않음(초당 4.2칸 안)'),v);ok(late<=.06,m('휘두르는 .1초 동안에는 거의 안 미끄러짐'),late);}
 const a=await hit(RAM,{dist:.9}),b=await hit(RAM,{dist:.9,old:true});ok(a.at.back>.12,'가까이 붙은 염소머리 악마는 눈에 보이게 물러남',a.at.back);
 const s=await hit(RAM,{dist:.9,wind:.25});ok(s.at.back>a.at.back*.75,'준비가 .25초여도 대부분 물러남',[s.at.back,a.at.back]);});

await part('② 하지 않는 것',async()=>{const zero=async(n,o,f=RAM)=>{const a=await hit(f,{dist:.9,...o}),m=Math.max(...a.map(r=>Math.abs(r.back)+Math.abs(r.z)));ok(m<1e-9,n,m);ok(a.every(r=>Number.isFinite(r.back)),n+': 숫자');};
 await zero('영웅이 멀면 그대로',{dist:3});await zero('부조 인형은 그대로',{},CARD);await zero('보스는 그대로',{e:{boss:true}});await zero('끄면 그대로',{off:true});await zero('탑은 그대로',{x:{room:{id:'t',towerR1431:true}}});
 await zero('남은 시간을 모르면 그대로',{left:NaN});await zero('닿는 시각을 모르면 그대로',{bad:true});await zero('영웅 자리가 깨져 있으면 그대로',{x:{player:{x:NaN,y:0}}});await zero('영웅과 같은 자리면 그대로',{x:{player:{x:2,y:0}}});await zero('공격이 아니면 그대로',{pose:'idle'});
 await zero('뒤가 벽이면 그대로',{x:{blocked:x=>x>2.05}});const a=await hit(RAM,{dist:.9,x:{blocked:()=>false}});ok(a.at.back>.12,'뒤가 비어 있으면 물러남',a.at.back);
 const c=await hit(RAM,{dist:.9,x:{blocked:()=>{throw Error('x');}}});ok(c.every(r=>Number.isFinite(r.back)),'벽을 못 물어도 멈추지 않음');});

await part('③ 자세는 그대로',async()=>{for(const f of [RAM,SEN]){const a=await hit(f,{dist:.9}),b=await hit(f,{dist:.9,old:true});let m=0;for(let k=0;k<a.length;k++)m=Math.max(m,Math.abs(a[k].f[0]+a[k].back-b[k].f[0]));ok(m<.02,f+' 물러난 것 말고는 자세가 같음(재는 자세가 새지 않음)',m);}
 const w=world({player:{x:1.1,y:0}}),i=await mob(RAM),e=E();i.kind='r';let n=0;const u=i.mixer.update.bind(i.mixer);i.mixer.update=d=>{n++;return u(d);};const d=i.actions.attack.clip.duration;for(let k=0;k<600;k++){const t=k/60,q=t%1.2;w.time=t;i.strikeLeft=.6-q;i.strikeWind=.6;i.strikeHit=d*.5;frame(w,i,e,{pose:'attack',at:Math.min(d*.99,q),yaw:-Math.PI/2});}
 ok(n<=602+1,'자세를 재는 것은 몹 종류마다 한 번뿐',n);ok((w[NAME].inspect().stats.errors||0)===0,'오류 없음',w[NAME].inspect());});

await part('④ 연결',()=>{const s=read('mob-3d-hf-r1410.js');ok(/i\.strikeHit=/.test(s),'R1410 이 닿는 시각을 알려 준다');ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('qa/r2551/r2551-cpu-check.cjs'),'자동 검사에 들어 있다');
 for(const f of ['mob-motion-r2550.js','mob-3d-hf-r1410.js'])ok(read(f)===fs.readFileSync(path.join(R,'runtime-text',f),'utf8'),f+' 두 벌이 같다');});
console.log(`R2551: ${pass} 통과, ${bad} 실패`);process.exit(bad?1:0);
})();
