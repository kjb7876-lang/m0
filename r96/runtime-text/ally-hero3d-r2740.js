// R2740 — 무한생존에 배치한 영웅과, 영웅이 불러낸 영웅(윤서하 R949·헌터 R952·EGO R1157)을 지금의 최신 3D 몸으로 세운다.
//  · 사용자 2026-12-26 01:28Z "무한생존배치 및 ego가 영웅소환, 여러 영웅들이 영웅을 소환하는 스킬사용하면 최신고품질3d영웅으로 소환해주고 …".
//  · 배치·소환 영웅은 player 사본인 '몸'(r720Ally)이 제 차례에 drawHero 로 그려진다. 그 부름은 그대로 두고(이펙트·판정·소리 불변),
//    거기서 나온 2D 몸 그림에만 표지(c.r2740)를 달아 화면에 넘기기 직전에 빼고, 같은 자리에 3D 몸을 세운다.
//  · 3D 몸은 조종 영웅과 같은 파일(assets/r1600·r1583)과 같은 몸놀림(R1600 rig·look, 환도는 R1581 kit + R1585 기술 + R1583 겉칠)을 쓴다.
//    모델은 영웅마다 한 번만 받고, 몸이 여럿이면 뼈대만 나눠 가진다(도형·그림은 함께 씀).
//  · 모델이 아직 안 왔거나 받지 못했거나, 3D 영웅을 끈 사람에게는 예전 2D 그대로 보인다. 어깨 혼불과 먹그림자 거인은 조종 영웅만의 표시라 붙이지 않는다.
//  · 끄기: localStorage storyworld.r2740.ally3d='off' 또는 주소 ?ally3d=0. 점검: window.__STORYWORLD_ALLY_HERO3D_R2740__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_ALLY_HERO3D_R2740__)return;
const REV='R2740-ally-hero3d-1',KEY='storyworld.r2740.ally3d',LAYER=2,SCALE=1.06,TALL=1.75,D=Math.PI/180,HW='hwando';
const fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={loads:0,failed:0,builds:0,frames:0,shown:0,taken:0,errors:0,ms:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]ally3d=([01])\b/.exec(G(()=>location.search,'')||'');if(m)on=m[1]==='1';}
const R16=()=>window.__STORYWORLD_HERO_R1600__,LOOK=()=>window.__STORYWORLD_HERO_LOOK_R1600__,H13=()=>window.__STORYWORLD_HWANDO3D_R1302__,KIT=()=>window.__STORYWORLD_HWANDO_MOTION_R1581__?.kit||null,ACT=()=>window.__STORYWORLD_HWANDO_ACTS_R1585__?.pure||null,BODY=()=>window.__STORYWORLD_HWANDO_BODY_R1583__,TOWER=()=>window.__STORYWORLD_TOWER_HERO_R1509__,COMBO=()=>window.__STORYWORLD_SWORD_COMBO_R1347__?.pure||null;
const host=()=>{const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);return r&&r.scene&&r.T&&r.projection&&r.renderer?r:null;};
const clock=()=>{const t=G(()=>time,NaN);return fin(t)?t:0;};

// ── 누구인가 ── EGO·페르소나는 영웅 이름이 아니라 형상 표시로 안다
const idOf=p=>!p?null:p.hero==='hwando'&&p.egoSovereignR1046===true?'ego':p.hero==='lauren'&&p.personaHeroR1113===true?'persona':p.hero;
// ── 무엇이 몸 그림인가 ── 영웅 것으로 적힌 그림 가운데 방패·빛·문양·참격은 이펙트라 남긴다. 2D 그림의 등·창끝 자리에 붙던 망토와 불씨는 몸과 함께 뺀다(3D 몸에는 제 것이 있다)
const FX=/barrier|shield|aura|glow|\/fx\/|sigil|veil|halo|ring/i,WORN=/^r(953:cloak|425:spear-tip)/;
const isBody=c=>!!c&&c.kind==='image'&&!!c.owner&&(c.owner.kind==='hero'?c.owner.groundAligned!==true&&!c.r1113tint&&!FX.test(String(c.sourcePath||'')):WORN.test(String(c.owner.id||'')));
// 2D 몸의 발밑 그림자: 3D 몸은 제 그늘을 깐다
const isFoot=c=>!!c&&c.kind==='image'&&c.owner?.kind==='contact'||!!c&&c.kind==='fill'&&c.owner?.kind==='hero'&&/^rgba?\(\s*(\d|1[0-2])\s*,\s*(\d|1[0-2])\s*,\s*(\d|1[0-2])\s*[,)]/.test(String(c.style?.fillStyle||''));

// ── 모델 ──
const models=Object.create(null);let forced=null,queue=Promise.resolve();
const glb=id=>id===HW?'assets/r1302/hwando-3d.glb':'assets/r1305/'+id+'-3d.glb';/* 새 파일로 바꿔 받기는 R1600·R1583 이 맡는다 */
// 조종 영웅(R1302)과 배치·소환 영웅이 같은 모델 파일을 쓴다. 한 번 받은 바이트를 나눠 써서 같은 파일을 두 번 내려받지 않는다(열 영웅을 모두 받아도 14MB). 못 받은 것은 기억하지 않는다
const GLBS=/(?:^|\/)assets\/r130[25]\/[a-z]+-3d\.glb$/,bytes=new Map();
function shareFetch(){const prev=window.fetch;if(typeof prev!=='function'||prev.__r2740)return;const f=function(u,...a){if(typeof u!=='string'||!GLBS.test(u))return prev.call(this,u,...a);let d=bytes.get(u);
  if(!d){d=Promise.resolve(prev.call(this,u,...a)).then(async q=>q&&q.ok?{buf:await q.arrayBuffer()}:{q});bytes.set(u,d);const drop=()=>{bytes.delete(u);};d.then(x=>{if(!x.buf)drop();},drop);}
  return d.then(x=>x.buf?{ok:true,status:200,arrayBuffer:()=>Promise.resolve(x.buf)}:x.q);};
 for(const k of Object.keys(prev))f[k]=prev[k];f.__r2740=true;window.fetch=f;}
shareFetch();
// 가벼운 삼각형 목록(tools/r2740/lod.mjs): 배치 영웅은 화면에서 작고 여럿이라 몸·테두리 두 겹을 원본(영웅 하나에 약 18만)대로 그리면 무겁다. 꼭짓점·뼈·그림은 원본 그대로이고, 원본 파일이 바뀌어 수가 안 맞으면 쓰지 않는다
// 도형마다 맞는 목록을 찾아 돌려준다(분신 R2862 도 쓴다)
function thin(T,geo,buf,dec){const V=new DataView(buf),n=V.getUint32(0,true),out=new Map();let at=4+n*12;
 for(let i=0;i<n;i++){const nv=V.getUint32(4+i*12,true),count=V.getUint32(8+i*12,true),len=V.getUint32(12+i*12,true),g=geo.find(q=>!out.has(q)&&q.attributes.position.count===nv);if(g){const b=new Uint8Array(count*4);dec.decodeGltfBuffer(b,count,4,new Uint8Array(buf,at,len),'TRIANGLES');out.set(g,new T.BufferAttribute(new Uint32Array(b.buffer),1));}at+=len+3&~3;}return out;}
function lighten(T,scene,buf,dec){const geo=[];scene.traverse(o=>{if(o.isMesh&&o.geometry.index)geo.push(o.geometry);});const cuts=thin(T,geo,buf,dec);for(const [g,x] of cuts)g.setIndex(x);return cuts.size;}
const known=id=>G(()=>H13().heroes().includes(id),false);
function load(id){const r=host();if(!on||!id||!r||!known(id))return null;let m=models[id];if(m&&(m.phase!=='old'||m.tries>=3||performance.now()<m.again))return m;
 if(HEROES[id])G(()=>ensureImages(heroPaths(id)));/* 윤서하·EGO 는 2D 그림이 온 영웅만 부른다 */
 m=models[id]={phase:'wait',tries:(m?.tries||0)+1,scene:null,pool:[],again:0};stats.loads++;
 // 하나씩: 모델 여러 개를 한꺼번에 풀면 화면이 멈칫한다
 queue=queue.then(async()=>{const url=glb(id),lod=fetch('assets/r2740/'+id+'-lod.bin',{credentials:'same-origin'}).then(q=>q.ok?q.arrayBuffer():null).catch(()=>null),[{GLTFLoader},{MeshoptDecoder},{clone},data]=await Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js'),import('./vendor/three/examples/jsm/utils/SkeletonUtils.js'),fetch(url,{credentials:'same-origin'}).then(q=>{if(!q.ok)throw Error('HTTP '+q.status+' '+url);return q.arrayBuffer();})]);
  if(id===HW?!(BODY()?.on()&&BODY().dress&&KIT()?.ready()&&ACT()&&TOWER()?.arm):!(R16()?.on()&&R16().motion(id)))throw Error('R2740 new body is off '+id);
  await MeshoptDecoder.ready;const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);if(id===HW)TOWER().prefetchWeapon(HW,loader);const g=await loader.parseAsync(data,new URL('.',new URL(url,document.baseURI)).href);
  if(id===HW&&!g.scene.getObjectByName('Grip_R'))throw Error('R2740 hwando body');const thin=await lod;if(thin)try{m.light=lighten(r.T,g.scene,thin,MeshoptDecoder);}catch(e){fail(e);}m.scene=g.scene;m.clone=clone;
  // 첫 몸을 미리 만들어 셰이더까지 준비해 둔다 → 불러낸 순간 멈칫하지 않는다
  const A=await build(host()||r,id,m);m.pool.push(A);const q=host();if(q)await prewarm(q,[A.g]);
  m.phase='ready';}).catch(e=>{m.phase='old';m.again=performance.now()+15000;stats.failed++;fail(e);});return m;}
const ready=id=>forced?forced.has(id):models[id]?.phase==='ready';
// 이 몸을 3D 로 보일 수 있는가(R1374 가 2D 규칙을 걸지 말지도 이것으로 정한다)
function can(p){return on&&!!p&&p.r720Ally===true&&(!!forced||G(()=>H13().on(),false)===true&&!!host())&&ready(idOf(p));}

// ── 배우 ──
const SHADE_V='varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',SHADE_F='uniform float uA;varying vec2 vU;void main(){float d=length(vU);gl_FragColor=vec4(.02,.015,.02,uA*(1.-smoothstep(.15,1.,d)));}';
// 배치 몸은 화면에서 작다: 네온은 옷이 어두워 바닥에 묻히므로 조금 밝게, 슬레이어·페르소나는 가는 먹선이 끊기므로 조금 굵게(조종 영웅은 그대로)
const LIT={neon:1.12},LINE={slayer:1.15,persona:1.15};
async function build(r,id,m){const T=r.T,model=m.clone(m.scene),g=new T.Group();g.name='r2740-ally-'+id;model.name='r2740-'+id+'-model';g.add(model);g.visible=false;
 const A={id,T,g,model,p:null,t:NaN,x:0,z:0,X:0,Z:0,body:NaN,yv:0,dir:NaN,seen:0,room:null,I:{x:0,y:0,z:0,yaw:0,moving:false}};stats.builds++;
 if(id===HW){model.traverse(o=>{if(o.isMesh)o.material=o.material.clone();});const mount=await TOWER().arm(T,model,HW);if(!mount)throw Error('R2740 hwando sword');
  A.M=KIT().build(T,g,{model,mount,carry:undefined,cuts:B=>B,lift:0});if(!A.M||!A.M.rig.mouth)throw Error('R2740 hwando kit');A.M.baseY=model.position.y;A.M.extra=0;A.k=BODY().dress(T,model);A.mem=ACT().memory();A.idx=-1;A.v=new T.Vector3();
  const s=A.shade=new T.Mesh(new T.PlaneGeometry(1.15,.95).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uA:{value:.5}},vertexShader:SHADE_V,fragmentShader:SHADE_F}));s.position.y=.014;s.renderOrder=LOOK().ORDER.shade;s.frustumCulled=false;g.add(s);}
 else{A.look=LOOK().mount(T,model,R16().motion(id),id,{half:true,over:true});const lit=LIT[id];if(lit)for(const u of ['uLit','uShade'])A.look.uniforms[u].value.multiplyScalar(lit);A.mem=R16().pure.memory();}
 g.traverse(o=>{o.layers.set(LAYER);o.userData.r1055Skip=o.userData.r451=true;if(o.isMesh){o.castShadow=o.receiveShadow=false;}});return A;}
// 셰이더를 미리 짓는다. 따로 둔 장면에 담아 지으므로 짓는 몇 초 동안 지도 원점에 몸이 비치지 않는다(빛은 진짜 장면의 것)
async function prewarm(q,gs){const s=new q.T.Scene();for(const g of gs){s.add(g);g.visible=true;}try{const c=q.renderer.compileAsync?.(s,q.camera,q.scene);if(c)await Promise.race([c.catch(()=>{}),new Promise(f=>setTimeout(f,4000))]);}catch(_){}finally{for(const g of gs)if(g.parent===s){g.visible=false;s.remove(g);}}}
const extra=A=>A.look?[A.look.trail.mesh,A.look.shade.mesh]:[];
function hideA(A){A.g.visible=false;for(const o of extra(A))o.visible=false;}
function restart(A){A.body=NaN;A.yv=0;A.act=A.cut=null;A.was=null;if(A.look){A.look.rig.reset();A.look.trail.clear();A.mem=Object.assign(R16().pure.memory(),{n:A.mem.n});}else{A.M.core.forget();A.mem=ACT().memory();A.pose=null;/* 옛 자세가 남아 있으면 driveHwando 가 첫 장면을 건너뛰어 그대로 굳는다(R2866) */}}
function release(A){hideA(A);A.p=null;A.t=NaN;models[A.id]?.pool.push(A);}
// 한꺼번에 여럿 나오는 몸(헌터의 분신 넷)은 배우를 미리 채워 둔다: 한 번에 하나씩, 나오는 순간에 만들면 한두 장면 비어 보인다
function spare(id,n){const m=models[id],r=host();if(!r||m?.phase!=='ready'||m.making||m.pool.length+cast.filter(a=>a.id===id).length>=n)return false;m.making=true;build(r,id,m).then(a=>{m.pool.push(a);},fail).finally(()=>{m.making=false;});return true;}
// 몸 하나에 배우 하나. 같은 몸이 한 장면에 다른 자리에 또 그려지면(슬레이어의 그림자 베기) 둘째부터는 첫 배우의 자세를 베낀다
const cast=[];let frame=0;
function actorFor(r,p,id,nth){let A=cast.find(a=>a.p===p&&a.nth===nth&&a.id===id);if(A)return A;const m=models[id];if(!m||m.phase!=='ready')return null;A=m.pool.pop();
 if(!A){if(!m.making){m.making=true;build(r,id,m).then(a=>{m.pool.push(a);},e=>{fail(e);m.phase='old';m.tries=3;}).finally(()=>{m.making=false;});}return null;}
 A.p=p;A.nth=nth;A.t=NaN;restart(A);cast.push(A);return A;}

// ── 몸놀림 ──
const foes=()=>G(()=>room.enemies,null)||[];
function foeOf(p,far){const t=p.targetR720??p.targetR1157??p.targetR952??null,L=foes();if(t!==null){const id=typeof t==='object'?t.id:t,e=L.find(q=>q&&q.id===id&&q.hp>0);if(e&&Math.hypot(e.x-p.x,e.y-p.y)<far)return e;}let b=null,d=far;for(const e of L)if(e&&e.hp>0){const q=Math.hypot(e.x-p.x,e.y-p.y);if(q<d){d=q;b=e;}}return b;}
const lastCast=(p,now)=>{const c=G(()=>window.__STORYWORLD_WER__.inspect().casts,null),l=c&&c[c.length-1];return l&&l.hero===p.hero&&Math.abs(l.at-now)<.12?String(l.slot).toLowerCase():null;};
const num=(p,k)=>+p[k]||0,slots=p=>{const r=p.storyWER?.ready||{},k=s=>+r[p.hero+':'+s]||0;return{w:k('w'),e:k('e'),r:k('r')};};
const DIR={right:Math.PI/4,left:-Math.PI*3/4};
// 볼 쪽(세계 각): 걷는 동안은 가는 쪽, 싸우는 동안은 표적 쪽, 아니면 보던 쪽
function goalOf(A,p,dx,dy,dt,foe,fighting){const v=dt>0?Math.hypot(dx,dy)/dt:0;if(foe&&(fighting||!p.moving))return Math.atan2(foe.x-A.e.x,foe.y-A.e.y);if(p.moving&&v>.4)return Math.atan2(dx,dy);return fin(A.dir)?A.dir:DIR[p.direction]??Math.PI/4;}
function drive(A,e,now,k){const p=e.p,q=A.look,U=R16().pure;let dt=fin(A.t)?now-A.t:0;const rm=G(()=>room,null);if(dt<0||dt>.5||rm!==A.room){restart(A);A.room=rm;A.x=e.x;A.z=e.y;dt=0;}
 if(dt===0&&fin(A.body))return;dt=Math.min(dt,.1);A.t=now;const dx=e.x-A.x,dy=e.y-A.z,leapt=Math.hypot(dx,dy)>2.5;A.x=e.x;A.z=e.y;if(!leapt){A.X+=dx/k;A.Z+=dy/k;}else q.trail.clear();
 const range=G(()=>HEROES[p.hero].range,6),foe=foeOf(p,Math.max(range+1.5,4)),n0=A.mem.n,s={hero:A.id,key:p.hero,egoLeft:num(p,'ego'),arts:q.rig.motion.clips.F?['F']:null,kit:null,combo:num(p,'combo'),now,x:e.x,y:e.y,hp:+p.hp,moving:!!p.moving,onRoute:false,guard:!!p.guard,attackAnim:num(p,'attackAnim'),attackCD:num(p,'attackCD'),skillAnim:num(p,'skillAnim'),specialCD:num(p,'specialCD'),blinkCD:num(p,'blinkCD'),dashAnim:num(p,'dashAnim'),hurtAnim:num(p,'hurtAnim'),ready:slots(p),swing:null,dancing:false,interval:G(()=>HEROES[p.hero].interval,.6),foe:()=>foe,threat:()=>!!foe,casts:()=>lastCast(p,now),sure:false,gun:U.gunShot(p,A.id)},I0=U.sense(A.mem,s),I=A.I;
 const hit=I0.attack&&I0.attack.id>n0,skill=I0.skill&&I0.skill.id>n0;if(hit||skill)A.at=now;const busy=now-(A.at??-9)<.45,goal=goalOf(A,p,dx,dy,leapt?0:dt,foe,busy);A.dir=goal;
 const w=I0.casting?U.TURN.skill:Math.max(I0.moving?U.TURN.walk:U.TURN.rest,busy&&I0.attack?U.SETTLE/Math.max(.05,I0.attack.lead||.1):0);A.body=U.turnTo(A,goal,w,dt);
 I.x=A.X;I.z=A.Z;I.y=(e.h||0)/k;I.yaw=A.body;I.turn=w;I.moving=I0.moving;I.stride=false;I.calm=I0.calm;I.guard=I0.guard;I.dead=I0.dead;I.attack=I0.attack;I.skill=I0.skill;I.cast=null;if(I0.hurt&&I0.hurt.id>n0)I.hurt={id:I0.hurt.id,dx:0,dz:-1,k:I0.hurt.k};q.update(dt,I);}
// 환도: 기술은 R1585 의 표, 기본 공격은 검술(R1347)의 차례를 그대로 잇는다. lead = 칼이 닿을 때를 피해가 들어간 때에 가깝게 당긴 몫
const LEAD=.12,CUTLEN=.62,CHAIN=1.6;
function driveHwando(A,e,now,k,r){const p=e.p,M=A.M,K=KIT(),X=ACT(),P=COMBO();let dt=fin(A.t)?now-A.t:0;const rm=G(()=>room,null);if(dt<0||dt>.5||rm!==A.room){restart(A);A.room=rm;A.x=e.x;A.z=e.y;dt=0;}
 if(dt===0&&A.pose)return;A.t=now;const dx=e.x-A.x,dy=e.y-A.z,leapt=Math.hypot(dx,dy)>2.5;A.x=e.x;A.z=e.y;if(leapt)M.core.forget();
 const foe=foeOf(p,Math.max(G(()=>HEROES.hwando.range,3)+1.5,4.5)),aa=num(p,'attackAnim'),n=X.sense(A.mem,{now,hero:p.hero,hp:+p.hp,skillAnim:num(p,'skillAnim'),specialCD:num(p,'specialCD'),blinkCD:num(p,'blinkCD'),dashAnim:num(p,'dashAnim'),ready:slots(p),cast:lastCast(p,now)}),up=A.was!==null&&A.was!==undefined&&aa>A.was+.005;A.was=aa;
 if(n&&X.ACTS[n])A.act={A:X.ACTS[n],id:n+(++A.seen2||(A.seen2=1)),at:now,yaw:0};
 if(up){A.idx=A.cut&&now-A.cut.at<CHAIN?(A.idx+1)%P.MOVES.length:0;A.cut={id:'b'+(++A.seen2||(A.seen2=1)),move:P.MOVES[A.idx].id,at:now};}
 let act=null,spin=0;if(A.act){const t=now-A.act.at,q=A.act.A;if(t>=q.len||q.lock&&t>=q.lock&&(p.moving||A.cut&&A.cut.at>A.act.at+q.lock-.12))A.act=null;else{if(p.moving)A.act.run=true;const turn=u=>A.act&&A.act.run||!q.yaw?0:X.curve(q.yaw,u)*D;spin=turn(t);act={id:A.act.id,tau:t,yawAt:q.yaw&&!A.act.run?turn:null,feet:q.feet,base:q.base,stand:!!q.stand,gap:q.gap,...X.pick(q,t,A.act.id)};if(act.cut)act.cut=K.beat(act.cut);}}
 const c=!act&&A.cut&&now-A.cut.at<CUTLEN?K.beat({id:A.cut.id,move:A.cut.move,tau:now-A.cut.at+LEAD,stay:P.HOLD*.5}):null,near=!!foe;let next=null;if(!act&&A.cut&&now-A.cut.at<CHAIN){const mv=P.MOVES[(A.idx+1)%P.MOVES.length].id;if(!A.next||A.next.move!==mv)A.next={move:mv,ready:K.poise(mv)};A.next.on=near;next=A.next;}
 const busy=!!act||!!c,goal=goalOf(A,p,dx,dy,leapt?0:dt,foe,busy);A.dir=goal;const U=R16().pure;A.body=U.turnTo(A,goal,act?U.TURN.skill:p.moving?U.TURN.walk:c?U.SETTLE/.1:U.TURN.rest,Math.min(dt,.1));const yaw=A.body+spin,turned=leapt?0:wrapA(spin-(A.spin||0));A.spin=spin;
 const v=r.camera.getWorldDirection(A.v),sn=Math.sin(-yaw),cs=Math.cos(-yaw),ax=K.math.unit([v.x*cs+v.z*sn,v.y,v.z*cs-v.x*sn]),f=window.__STORYWORLD_HERO_STANCE_R1320__?.pure?.follow;
 A.pose=M.core.step({now,push:null,skid:null,kick:null,later:null,root:[e.x/k,e.y/k],yaw,turned,act,rest:!!A.acted&&!act,cut:c,next,aim:foe&&Math.abs(wrapA(goal-yaw))<110*D?goal:null,calm:!near,view:ax,clear:f?(d,fore)=>f(d,ax,35*D,null,0,{ax:fore,min:33*D}):null});A.acted=!!act;A.yaw=yaw;K.tassel(M);}
function copyFrom(A,B,e){A.look.rig.LQ.set(B.look.rig.LQ);A.look.rig.LT.set(B.look.rig.LT);A.look.apply();const f=foeOf({...B.p,x:e.x,y:e.y,targetR952:null},4);A.body=f?Math.atan2(f.x-e.x,f.y-e.y):B.body;A.I.x=A.I.z=A.I.y=0;}

// ── 세우기 ──
function stage(r,L){const t0=performance.now(),q=r.projection,S=r.scene,now=clock(),h=Math.max(16,G(()=>actorHeight(),60)),k=h*SCALE/(TALL*q.tile*q.zoom*Math.sqrt(1.5)),px=k*TALL*q.tile*q.zoom*Math.sqrt(1.5),nth=new Map();frame++;
 for(const e of L){const n=nth.get(e.p)||0;nth.set(e.p,n+1);const at=q.worldToScreen(e.x,e.y),far=!(at.x>-px&&at.x<q.width+px&&at.y>-px*.4&&at.y<q.height+px*1.4),A=actorFor(r,e.p,e.id,n);if(!A)continue;A.seen=frame;A.e=e;if(far||!(e.a>.01)){hideA(A);continue;}/* 화면 밖의 몸은 셈하지 않는다 */
  try{const g=A.g;if(g.parent!==S)S.add(g);g.visible=true;g.scale.setScalar(k);g.position.set(e.x,e.h||0,e.y);
   if(A.id===HW){if(n&&!A.pose)A.t=NaN;driveHwando(A,e,now,k,r);g.rotation.y=A.yaw;KIT().write(A.M,A.pose);A.shade.material.uniforms.uA.value=.5*e.a;for(const m of A.k.mats)m.src.opacity=e.a;g.updateMatrixWorld(true);BODY().tend(A.k,now,g,q.width,q.height,px,g.position.y,k);}
   else{const B=n?cast.find(a=>a.p===e.p&&a.nth===0&&a.id===A.id):null;if(n&&B)copyFrom(A,B,e);else drive(A,e,now,k);g.rotation.y=A.body;const K=A.look;for(const o of extra(A)){if(o.parent!==S)S.add(o);o.layers.mask=1<<LAYER;o.scale.setScalar(k);}
    const tm=K.trail.mesh,sm=K.shade.mesh;if(n)tm.visible=false;tm.position.set(e.x-A.I.x*k,g.position.y-A.I.y*k,e.y-A.I.z*k);sm.visible=true;sm.position.set(e.x,g.position.y+.014,e.y);K.screen(q.width,q.height,clamp(px/200,.95,1.6)*(LINE[A.id]||1));K.fade(e.a);K.uniforms.uTone.value.w=g.position.y;g.updateMatrixWorld(true);tm.updateMatrixWorld(true);sm.updateMatrixWorld(true);}
   stats.shown++;A.bad=0;}catch(x){fail(x);hideA(A);if((A.bad=(A.bad||0)+1)>=5){const m=models[A.id];if(m){m.phase='old';m.tries=3;}}}}
 for(let i=cast.length-1;i>=0;i--)if(cast[i].seen!==frame)release(cast.splice(i,1)[0]);stats.frames++;stats.ms+=performance.now()-t0;}

// ── 그리는 차례에 적어 두기 ──
let depth=0,skips=null,drawn=[],draws=0,last=[],gen=0;
// 다른 파일이 뒤늦게 또 감싸면 맨 바깥에서 다시 감싼다. 앞서 감싼 겹은 그냥 지나가게 한다(겹이 둘 다 일하면 안쪽 몸이 분신으로 읽힌다)
function wrapHero(){if(typeof drawHero!=='function'||drawHero.__r2740||gen>=8)return;const base=drawHero,mine=++gen,w=function(...a){if(mine!==gen)return base.apply(this,a);const p=G(()=>player,null),rec=G(()=>ctx,null),L=rec&&Array.isArray(rec.commands)?rec.commands:null;
  if(depth){/* 몸 안에서 다시 부른 그리기(분신)는 예전 2D 그대로 */const s=L?L.length:0;try{return base.apply(this,a);}finally{if(skips&&L)for(let i=s;i<L.length;i++)skips.add(bare(L[i]));}}
  draws++;if(!L||!can(p))return base.apply(this,a);const s=L.length,al=fin(rec.globalAlpha)?rec.globalAlpha:1,keep=skips;depth++;skips=new Set();try{return base.apply(this,a);}finally{depth--;const cut=skips;skips=keep;try{mark(p,L,s,al,cut);}catch(e){fail(e);}}};
 for(const k of Object.keys(base))G(()=>{w[k]=base[k];});w.__r2740=true;drawHero=w;G(()=>{if(window.drawHero!==w)window.drawHero=w;});}
// 분신은 '몇 번째 명령'이 아니라 명령 자체와 주인의 표지로 가린다: 바깥 덧씌우기가 명령을 끼워 넣거나 빼면 차례가 밀리고, 되풀이 분신(R1524)은 drawHero 를 다시 부르지 않는다. 예전에는 분신이 본체로 읽혀 사라지고 하나만 2D 로 남았다
const bare=c=>c?.kind==='r1785'?c.r1785:c,isEcho=c=>c?.owner?.r945Clone===true||c?.owner?.r767Clone===true;
function mark(p,L,s,al,cut){const e={p,id:idOf(p),x:p.x,y:p.y,h:+p.renderHeight||0,a:0};let n=0;for(let i=s;i<L.length;i++){const c=bare(L[i]);if(isEcho(c)){if(isBody(c))c.r2862A=e;/* 이 몸의 분신: R2862 가 3D 로 세운다 */continue;}if(cut.has(c))continue;if(isBody(c)){c.r2740=e;if(c.owner.kind==='hero'){n++;e.a=Math.max(e.a,fin(c.style?.globalAlpha)?c.style.globalAlpha:1);}}else if(isFoot(c))c.r2740=e;}
 if(!n)e.a=al;/* 2D 그림이 아직 안 온 몸 */e.a=clamp(e.a,0,1);drawn.push(e);}
// 화면에 넘길 목록에서 2D 몸과 그 비침(유령)을 빼고, 3D 로 세울 몸들을 돌려준다. 새로 그린 것이 없는 목록(멈춘 장면을 다시 보임)이면 앞 장면의 것을 그대로 쓴다
function take(list){const S=new Set(drawn),keys=new Set();let w=0;for(let i=0;i<list.length;i++){const c=list[i];if(c&&c.r2740){S.add(c.r2740);if(c.key!=null)keys.add(String(c.key));stats.taken++;continue;}list[w++]=c;}list.length=w;
 if(keys.size){w=0;for(const c of list){if(c?.owner?.r350&&c.key!=null&&keys.has(String(c.key).replace(/^r\d+:(ghost|over):/,'')))continue;list[w++]=c;}list.length=w;}
 if(S.size||draws)last=[...S];drawn=[];draws=0;return last;}
const standing=()=>drawn.length||draws?drawn:last;/* 이번 장면에 3D 로 서는 몸들의 자리(몹과의 앞뒤를 정하는 R1689 가 읽는다) */
const done=new WeakSet();function wrapCommands(){const s=host()?.commands;if(!s||typeof s.render!=='function'||done.has(s)||!s.render.__r1304)return;const base=s.render,w=function(list){try{if(Array.isArray(list)){const L=take(list),r=host();if(r&&!forced&&(L.length||cast.length))stage(r,L);}}catch(e){fail(e);}return base.apply(this,arguments);};
 for(const k of Object.keys(base))w[k]=base[k];w.__r2740=true;s.render=w;done.add(s);}

// ── 미리 받기 ── 부르고 나서 받으면 2D 로 나왔다가 3D 로 바뀐다. 배치한 영웅은 놓자마자, 부르는 영웅을 조종하면 부를 영웅을 하나씩
function wanted(){const p=G(()=>player,null),W=[];if(!p)return W;for(const b of [...G(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.allies().map(a=>a.hero),[]),...G(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.bodies().map(idOf),[]),...G(()=>window.__STORYWORLD_EGO_SUMMON_R1157__.bodies().map(idOf),[]),...G(()=>window.__STORYWORLD_HUNTER_SQUAD_R952__.bodies().map(idOf),[])])W.push(b);
 // 부를 수 있는 영웅도 미리: 조종 영웅뿐 아니라 배치한 헌터·윤서하·EGO 가 부를 영웅까지(배치한 몸들을 다 받은 다음에)
 const U=window.__STORYWORLD_PASSIVE_UNLOCK_R1025__;for(const id of new Set([idOf(p),...W])){if(id==='hunter'&&G(()=>U.summonOpen('slayer'),true))W.push('slayer','hunter');if(id==='seoha')W.push(...G(()=>U.summonList('seoha',['seoha']),[]));if(id==='ego')W.push(...G(()=>Object.keys(HEROES).filter(h=>h!=='hwando'),[]));}return [...new Set(W)].filter(h=>typeof h==='string'&&known(h));}
let mainAt=0;function warm(){if(!on||!G(()=>H13().on()&&H13().inspect().ready,false)||!G(()=>!loading&&!!room,false))return;if(!mainAt)mainAt=performance.now();if(performance.now()-mainAt<1500)return;if(Object.values(models).some(m=>m.phase==='wait'))return;for(const id of wanted())if(!models[id]||models[id].phase==='old'){const m=load(id);if(m&&m.phase==='wait')return;}if(idOf(player)==='hunter')spare('hunter',4);}
setInterval(()=>{try{wrapHero();wrapCommands();warm();}catch(e){fail(e);}},400);wrapHero();if(typeof addEventListener==='function')addEventListener('load',()=>{try{wrapHero();}catch(e){fail(e);}});
window.__STORYWORLD_ALLY_HERO3D_R2740__=Object.freeze({revision:REV,on:()=>on,set(v){on=v!==false;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on){for(const A of cast.splice(0))release(A);drawn=[];last=[];}return on;},can,ready,load,standing,hook:()=>{wrapHero();wrapCommands();},actors:()=>cast.map(A=>({id:A.id,p:A.p,g:A.g,look:A.look||null})),
 qaReady(v){forced=Array.isArray(v)?new Set(v):null;return !!forced;},pure:Object.freeze({idOf,isBody,isFoot,take,thin,shareFetch}),
 inspect:()=>({revision:REV,on,models:Object.fromEntries(Object.entries(models).map(([k,m])=>[k,m.phase])),light:Object.fromEntries(Object.entries(models).map(([k,m])=>[k,m.light||0])),actors:cast.map(A=>({id:A.id,x:A.e?.x,y:A.e?.y,a:A.e?.a,shown:A.g.visible,pose:A.look?{...A.look.rig.state}:A.act?A.act.id:A.cut?A.cut.move:'stand'})),...stats,ms:+(stats.ms/Math.max(1,stats.frames)).toFixed(3),lastError})});
})();
