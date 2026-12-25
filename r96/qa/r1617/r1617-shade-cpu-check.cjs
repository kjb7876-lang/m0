'use strict';
// R1617 먹그림자 거인 완료 조건 — R 을 쓰면 영웅 뒤에 키의 두 배가 넘는 먹 형상이 일어나 같은 동작을 늦게 따라 한다. node r96/qa/r1617/r1617-shade-cpu-check.cjs
//  ① 열 영웅 모두 R 에서만 한 번 뜬다(기본 공격·Q·W·E·점멸·막기에서는 안 뜬다) ② 바닥 그림자 다음, 영웅·몹 앞에 그려 아무것도 가리지 않는다
//  ③ 불투명도는 사용자가 정한 이펙트 값(R1475)을 넘지 않는다 ④ 끝나면·죽으면·방이 바뀌면·끄면 사라진다 ⑤ 그림판을 쓴 뒤 렌더러를 되돌리고, 오류가 나도 게임은 그대로 간다
//  ⑥ 영웅 뼈와 게임 값은 읽기만 한다 ⑦ 24·60·144장면에서 같은 자세를 같은 시간만큼 늦게 따라 한다 ⑧ 약한 기기에서는 가볍게 ⑨ 첫 R 때 멈칫하지 않게 미리 준비하고, 여러 번 써도 자원이 늘지 않는다
//  화면은 그리지 않는다(렌더러는 흉내). 실제 그림은 qa/r1617 촬영으로 본다. R1617_SRC=폴더 로 다른 파일을 넣어 견줄 수 있다. three 는 빌드된 site 것을 쓴다.
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.resolve(__dirname,'../..'),ROOT=path.resolve(R,'..'),{abs,max,min}=Math,FILE='hero-shade-r1617.js',HEROES=['slayer','hwando','ego','lauren','neon','persona','seoha','michaela','hunter','gunner'];
let n=0,fail=0;const ok=(c,m,v)=>{n++;if(!c)fail++;console.log((c?'ok   ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)));};
const rd=f=>{try{return fs.readFileSync(path.join(R,f));}catch(_){return null;}},src=(()=>{try{return fs.readFileSync(path.join(process.env.R1617_SRC||path.join(R,'client-source'),FILE),'utf8');}catch(_){return null;}})();
(async()=>{
const T=await import(pathToFileURL(path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js')).href);
const near=(a,b,e=1e-4)=>abs(a-b)<=e;
// 흉내 낸 게임: 뼈 넷(머리 포함)짜리 몸 하나와 무기 하나, 부르면 적어 두는 렌더러
function world({id='slayer',tier=null,lowFx=false,level=.666,store={},throws=false,parts=true}={}){
 const log=[],made={rt:0,mat:0},scene=new T.Scene(),calls={game:0,compile:[],render:[]};scene.onBeforeRender=()=>{calls.game++;};
 class RT extends T.WebGLRenderTarget{constructor(...a){super(...a);made.rt++;this.addEventListener('dispose',()=>made.rt--);}}class SM extends T.ShaderMaterial{constructor(...a){super(...a);made.mat++;this.addEventListener('dispose',()=>made.mat--);}}
 const T2={...T,WebGLRenderTarget:RT,ShaderMaterial:SM};
 const st={rt:null,color:new T.Color(.1,.2,.3),alpha:.4,ac:false},ren={get autoClear(){return st.ac;},set autoClear(v){st.ac=v;},getRenderTarget:()=>st.rt,setRenderTarget:v=>{st.rt=v;},getClearColor:c=>c.copy(st.color),getClearAlpha:()=>st.alpha,setClearColor:(c,a)=>{st.color.set(c);st.alpha=a===undefined?1:a;},clear(){},getPixelRatio:()=>1,capabilities:{maxSamples:4},
  render(s,c){if(throws)throw Error('흉내 오류');const V=[];s.traverse(o=>{if(o.isMesh&&o.visible)V.push({o,lag:o.material.uniforms?.uK?.value,m:o.matrixWorld.clone(),b:o.skeleton&&Array.from(o.skeleton.boneMatrices)});});calls.render.push({target:st.rt,V,cam:c,t:w.time});},compile(s,c){const mats=[];s.traverse(o=>{if(o.material)mats.push(o.material);});calls.compile.push({t:w.time,mats:mats.length});return new Set(mats);},compileAsync(s,c){this.compile(s,c);return Promise.resolve(s);}};
 const cam=new T.PerspectiveCamera(30,1.6,.1,200);cam.position.set(20*Math.sqrt(1.5),20,20*Math.sqrt(1.5));cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
 const bones=['Hips','Spine','Head','Hand_R'].map(k=>{const b=new T.Bone();b.name=k;return b;});bones[0].add(bones[1]);bones[1].position.y=.9;bones[1].add(bones[2]);bones[2].position.y=.7;bones[1].add(bones[3]);bones[3].position.set(-.4,.4,0);
 const root=new T.Group(),g=new T.Group();root.add(bones[0]);const geo=new T.SphereGeometry(.4,12,12),cnt=geo.attributes.position.count;geo.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(cnt*4),4));{const W=new Float32Array(cnt*4);for(let i=0;i<cnt;i++)W[i*4]=1;geo.setAttribute('skinWeight',new T.BufferAttribute(W,4));}
 const body=new T.SkinnedMesh(geo,new T.MeshStandardMaterial());body.name=id+'-body';root.add(body);root.updateMatrixWorld(true);body.bind(new T.Skeleton(bones));const blade=new T.Mesh(new T.BoxGeometry(.1,1.4,.1,4,4,4),new T.MeshStandardMaterial());blade.name=id+'-blade';bones[3].add(blade);
 const ink=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.BackSide}));ink.name='r1600-ink';if(parts)root.add(ink);g.add(root);g.name=`r1305-${id}-3d-shared`;g.scale.setScalar(.83);scene.add(g);
 const state={kind:'idle',clip:'idle',t:0,stroke:-1},rig={state,motion:{clips:{R:{T:1.4}}}},A={id,g,dead:false,look:{rig}};let act=null,seq=0;const rafs=[];
 const w={console,Math,Number,JSON,Object,Array,Set,Map,WeakMap,Float32Array,Uint8Array,Promise,URLSearchParams,setTimeout:()=>0,performance:{now:()=>w.time*1000},requestAnimationFrame:f=>{rafs.push(f);return rafs.length;},location:{search:''},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},time:10,room:{id:'dist00'},settings:{lowFx},player:{hero:id==='ego'?'hwando':id==='persona'?'lauren':id,x:5,y:7,hp:100,maxHp:100}};w.window=w;w.globalThis=w;
 w.__STORYWORLD_PHASE1__={controller:{state:{three:{scene,T:T2,camera:cam,renderer:ren,commands:{render(){}}}}}};if(id!=='hwando')w.__STORYWORLD_HERO_R1600__={actor:()=>A};w.__STORYWORLD_HWANDO_ACTS_R1585__={inspect:()=>({act})};w.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>w.LEVEL};w.LEVEL=level;if(tier!==null)w.__STORYWORLD_MOBILE_TIER_R1023__={active:()=>true,tier:()=>tier};
 vm.createContext(w);if(src)vm.runInContext(src,w,{filename:FILE});const flush=()=>{for(const f of rafs.splice(0))f(0);};flush();
 const S={w,g,root,bones,scene,calls,st,made,store,A,state,cam,body,get act(){return act;},api:()=>w.__STORYWORLD_HERO_SHADE_R1617__,quad:()=>{let q=null;scene.traverse(o=>{if(o.name==='r1617-hero-shade')q=o;});return q;},shown:()=>{const q=S.quad();return!!(q&&q.visible);},
  cast(clip,kind='skill'){seq++;if(id==='hwando'){act=kind==='skill'?{id:seq,name:clip.toLowerCase(),at:w.time}:null;}else Object.assign(state,{kind,clip,t:0});S.at=w.time;},idle(){act=null;Object.assign(state,{kind:'idle',clip:'idle',t:0});},
  pose(t){bones[1].rotation.z=Math.sin(t*3);bones[3].rotation.x=t;},frame(dt=1/60,draws=1){w.time+=dt;state.t+=dt;if(state.kind==='skill'&&state.t>=1.4||act&&w.time-act.at>=1.62)S.idle();S.pose(w.time);g.position.set(5+w.time*.1,0,7);g.updateMatrixWorld(true);flush();for(let i=0;i<draws;i++)scene.onBeforeRender(ren,scene,cam,null);},run(s,fps=60,f){for(let i=0;i<Math.round(s*fps);i++){S.frame(1/fps);f?.(i);}}};return S;}
if(!src){ok(false,`새 파일이 있음(client-source/${FILE})`);}
else{
// ── ① 언제 뜨는가 ──
{const T0={},none=[];for(const id of HEROES){const s=world({id});s.run(1);let first=null,last=null;s.cast('R');s.run(2.4,60,()=>{if(s.shown()){first??=s.w.time-s.at;last=s.w.time-s.at;}});T0[id]=[+(first??9).toFixed(3),+(last??0).toFixed(2),s.api().inspect().shown,s.api().inspect().errors];
  const q=world({id});q.run(1);for(const [c,k] of [['Q','skill'],['W','skill'],['E','skill'],['Dash','skill'],['A1','attack'],['Guard','guard'],['run','run']]){q.cast(c,k);q.run(.5);if(q.api().inspect().shown||q.shown())none.push(id+':'+c);q.idle();}}
 ok(HEROES.every(k=>T0[k][0]<=.034&&T0[k][2]===1&&!T0[k][3]),'열 영웅 모두 R 을 누르면 두 장면 안에 한 번 뜬다 [처음 보인 때, 마지막으로 보인 때, 뜬 번수, 오류]',T0);ok(HEROES.every(k=>T0[k][1]>=1.3&&T0[k][1]<=2.05),'R 동작이 끝날 때까지 있다가 .45초 안에 사라진다',HEROES.map(k=>T0[k][1]));ok(!none.length,'기본 공격·Q·W·E·점멸·막기·달리기에서는 뜨지 않는다',none);
 const s=world();s.run(1);s.cast('R');s.run(.6);s.cast('R');s.run(.1);ok(s.api().inspect().shown===2&&s.shown(),'R 을 잇달아 쓰면 새로 일어난다',s.api().inspect().shown);}
// ── ② 그리는 차례와 크기 ──
{const rows=[];for(const id of HEROES){const s=world({id});s.run(1);s.cast('R');s.run(.7);const q=s.quad(),m=q.material,box=new T.Box3().setFromObject(s.body),V=new T.Vector3(),up=new T.Vector3(0,1,0),e=q.matrixWorld.elements,H=Math.hypot(e[4],e[5],e[6]),W=Math.hypot(e[0],e[1],e[2]),rt=s.calls.render.at(-1).cam,span=(rt.top-rt.bottom);rows.push([id,q.renderOrder,m.transparent&&!m.depthWrite&&m.depthTest,+(W/span).toFixed(2),q.layers.mask===s.quad().layers.mask]);}
 ok(rows.every(r=>r[1]>-12&&r[1]<-9&&r[2]),'바닥 그림자(-12) 다음, 영웅 몸(-9) 앞에 그리고 깊이를 남기지 않는다 → 영웅·몹·위험 표시를 가리지 않는다',rows.map(r=>[r[0],r[1]]));ok(rows.every(r=>r[3]>=2.4&&r[3]<=3.3),'키가 영웅의 2.4~3.3배다',rows.map(r=>[r[0],r[3]]));
 const s=world();s.run(1);s.cast('R');s.run(.7);const V=new T.Vector3(),q=s.quad(),put=(x,y,z)=>V.set(x,y,z).applyMatrix4(q.matrixWorld).project(s.cam).clone(),foot=s.g.position.clone().project(s.cam),a=put(0,-.5,0),b=put(0,.5,0);ok(near(a.x,foot.x,.01)&&near(b.x,foot.x,.01)&&foot.y>a.y&&foot.y<a.y+(b.y-a.y)*.32,'영웅 발밑에서 곧게 일어선다 [발 자리, 판 아래, 판 위]',[foot.y,a.y,b.y].map(v=>+v.toFixed(3)));
 const v=s.calls.render.at(-1).V;ok(v.length===6&&!v.some(x=>/ink/.test(x.o.name)),'몸과 무기만 세 벌(지금·늦은 둘) 그린다. 먹선 껍데기는 빼고',v.length);}
// ── ②-2 방의 납작한 바닥 그림(수술실 바닥 무늬, 이어 붙인 바닥)은 형상보다 먼저 ──
{const s=world(),three=s.w.__STORYWORLD_PHASE1__.controller.state.three,root=new T.Group(),mk=(name,h,y,order,o={},to=root)=>{const m=new T.Mesh(new T.BoxGeometry(4,h,4),new T.MeshBasicMaterial({transparent:true,depthWrite:false,...o}));m.name=name;m.position.y=y;m.renderOrder=order;to.add(m);return m;};three.spatialRoot=root;s.scene.add(root);
 const apron=mk('이어 붙인 바닥',.002,.002,0),edge=mk('벽 밑 선',.004,.01,1),ring=mk('바닥 무늬',.025,.012,2),mark=mk('바닥 무늬 위 표시',.012,.06,2),keep=[mk('얼룩(원래 먼저)',.002,.002,-20),mk('낮은 상자',.5,.25,0),mk('허공의 빛',.01,1.4,0),mk('깊이 남기는 그림',.02,.01,0,{depthWrite:true}),mk('불투명 바닥',.02,0,0,{transparent:false,depthWrite:true}),mk('위험 표시',.01,.02,7),mk('방 밖 이펙트',.01,.02,1,{},s.scene)],was=keep.map(o=>o.renderOrder);
 s.scene.updateMatrixWorld(true);s.run(1);s.cast('R');s.run(.3);const q=s.quad().renderOrder,F=[apron,edge,ring,mark].map(o=>o.renderOrder);
 ok(F.every(v=>v<q&&v>-11),'납작한 바닥 그림은 형상보다 먼저, 바닥 그림자(-12) 다음에 그린다 → 형상이 바닥에 덮이지 않는다 [형상, 바닥 그림들]',[q,...F]);ok(F[0]<F[1]&&F[1]<F[2]&&F[2]===F[3],'바닥 그림끼리의 차례는 그대로',F);
 ok(keep.every((o,i)=>o.renderOrder===was[i]),'높이가 있는 것·허공의 빛·깊이를 남기는 것·위험 표시·방 밖의 것은 건드리지 않는다',keep.map(o=>o.renderOrder));
 const late=mk('나중에 들어온 바닥',.002,.002,0);late.updateMatrixWorld(true);s.run(2);s.cast('R');s.run(.1);ok(late.renderOrder<q&&F.every((v,i)=>v===[apron,edge,ring,mark][i].renderOrder),'R 을 다시 써도 한 번 옮긴 것은 그대로, 나중에 들어온 바닥만 더 옮긴다',late.renderOrder);}
{// 게임이 2D 로 그리는 방 바닥 무늬(수술실의 큰 원과 줄, 차례 7~37)도 형상보다 먼저. 위험 표시·발밑 그림자·이펙트는 그대로 형상 위에
 const s=world(),mk=(kind,order,mask=4)=>{const m=new T.Mesh(new T.PlaneGeometry(4,4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));m.renderOrder=order;m.layers.mask=mask;m.userData.owner={kind,groundAligned:true};s.scene.add(m);return m;},A=[mk('hospital-architecture',7),mk('hospital-architecture',8),mk('ground',23)],keep=[mk('hazard',30),mk('contact',72),mk('effect',84),mk('scene',12),mk('ground',5,2)],was=keep.map(o=>o.renderOrder);
 s.run(1);ok(A.map(o=>o.renderOrder).join()==='7,8,23','서 있는 동안에는 바닥 무늬의 차례를 건드리지 않는다');s.cast('R');s.run(.3);const q=s.quad().renderOrder,F=A.map(o=>o.renderOrder);ok(F.every(v=>v<q&&v>-11)&&F[0]<F[1]&&F[1]<F[2],'게임이 그리는 방 바닥 무늬도 저희끼리의 차례를 지킨 채 형상보다 먼저 [형상, 바닥 무늬들]',[q,...F]);
 ok(keep.every((o,i)=>o.renderOrder===was[i]),'위험 표시·발밑 그림자·이펙트는 형상 위에 그대로',keep.map(o=>o.renderOrder));A[0].renderOrder=9;s.frame();ok(A[0].renderOrder<q,'게임이 장면마다 차례를 다시 매겨도 형상보다 먼저',A[0].renderOrder);}
// ── ③ 불투명도 ──
{const A={};for(const lv of [.333,.666,.777,1]){const s=world({level:lv});s.run(1);s.cast('R');let m=0;s.run(1.6,60,()=>{if(s.shown())m=max(m,s.quad().material.uniforms.uA.value);});A[lv]=+m.toFixed(3);}ok(A[.333]<=.3331&&A[.666]<=.6661&&A[.777]<=.7771&&A[1]<=.7771,'사용자가 정한 이펙트 불투명도를 넘지 않는다(가장 진해도 .777)',A);ok(A[.666]>=.6&&A[.333]>=.3,'값만큼은 진하게 보인다',A);const s=world();delete s.w.__STORYWORLD_HIT_TRANSLUCENT_R1271__;s.run(1);s.cast('R');s.run(.5);ok(s.quad().material.uniforms.uA.value<=.6661,'값을 못 읽으면 기본값 .666',s.quad().material.uniforms.uA.value);}
// ── ④ 사라져야 할 때 ──
{const now=(name,f,opt)=>{const s=world(opt);s.run(1);s.cast('R');s.run(.5);const was=s.shown();f(s);s.frame();s.frame();return[name,was,s.shown()];};
 const rows=[now('영웅이 안 보임',s=>{s.g.visible=false;}),now('설정을 끔',s=>s.api().set(false)),now('방이 바뀜',s=>{s.w.room={id:'dist01'};}),now('영웅이 바뀜',s=>{s.A.id='gunner';s.A.g=new T.Group();s.idle();}),now('쓰러짐',s=>{s.A.dead=true;s.w.player.hp=0;})];ok(rows.every(r=>r[1]&&!r[2]),'안 보임·끔·방 바뀜·영웅 바뀜·쓰러짐: 두 장면 안에 사라진다 [무엇, 전, 뒤]',rows);
 const s=world();s.api().set(false);s.run(1);s.cast('R');s.run(1);ok(!s.shown()&&s.api().inspect().shown===0&&!s.calls.render.length,'꺼 두면 아무것도 그리지 않는다');const t=world({store:s.store});t.run(1);t.cast('R');t.run(.5);ok(!t.shown(),'끈 것은 다시 켤 때까지 기억한다',s.store);t.api().set(true);t.cast('R');t.run(.5);ok(t.shown(),'다시 켜면 뜬다');
 const u=world({id:'hunter'});u.run(1);u.cast('R');u.run(.4);u.idle();u.run(.6);ok(!u.shown(),'R 이 도중에 끊기면 .6초 안에 사라진다');}
// ── ⑤ 렌더러 되돌리기·오류 ──
{for(const throws of [false,true]){const s=world({throws});const T0=new T.WebGLRenderTarget(4,4);s.st.rt=T0;s.st.ac=false;s.run(1);const g0=s.calls.game;s.cast('R');s.run(.5);const c=s.st.color;ok(s.st.rt===T0&&s.st.ac===false&&near(s.st.alpha,.4)&&near(c.r,.1)&&near(c.g,.2)&&near(c.b,.3),throws?'그리다 오류가 나도 그림판·지움색·자동 지움을 되돌린다':'그림판·지움색·자동 지움을 되돌린다',[s.st.rt===T0,s.st.ac,+s.st.alpha.toFixed(2)]);ok(s.calls.game-g0===30,'게임이 걸어 둔 일은 장면마다 꼭 한 번',s.calls.game-g0);if(throws)ok(!s.shown()&&s.api().inspect().errors>0&&s.api().inspect().errors<=3,'오류가 거듭 나면 형상만 접고 게임은 이어 간다(세 번까지만 해 본다)',s.api().inspect().errors);}
 const s=world();s.run(1);s.w.time=NaN;s.scene.onBeforeRender(null,s.scene,s.cam,null);s.w.time=12;delete s.w.__STORYWORLD_HERO_R1600__;s.run(.2);ok(!s.api().inspect().errors&&!s.shown(),'시계가 비거나 영웅 자료가 없어도 조용히 넘어간다',s.api().inspect().lastError);}
// ── ⑥ 읽기만 ──
{const s=world(),snap=()=>JSON.stringify([s.w.player,s.w.room,s.w.settings,s.bones.map(b=>[b.position.toArray(),b.quaternion.toArray()]),s.g.position.toArray(),s.g.scale.toArray(),s.body.skeleton.boneInverses.map(m=>m.elements),s.body.visible,s.body.layers.mask]);s.run(1);s.cast('R');let same=true;for(let i=0;i<120;i++){s.frame();const a=snap();s.scene.onBeforeRender(null,s.scene,s.cam,null);if(snap()!==a)same=false;}ok(same,'영웅의 뼈·자리와 게임 값은 하나도 바뀌지 않는다');}
// ── ⑦ 늦게 따라 하기 ──
{const rows=[];for(const fps of [24,60,144]){const s=world(),H=[];s.run(1);s.cast('R');s.run(.9,fps,()=>{H.push([s.w.time,Array.from(s.body.skeleton.boneMatrices)]);});const v=s.calls.render.at(-1),L=[1,.5,.28],lag=L.map(k=>{const x=v.V.find(q=>q.b&&near(q.lag,k,.01));let best=9,at=0;for(const [t,b] of H){const d=max(...b.map((q,i)=>abs(q-x.b[i])));if(d<best){best=d;at=s.w.time-t;}}return best<1e-4?+at.toFixed(3):null;});rows.push([fps,...lag]);}
 ok(rows.every(r=>r[1]!==null&&r[1]>=.04&&r[1]<=.1&&r[2]>r[1]&&r[3]>r[2]&&r[3]<=.25),'같은 동작을 반 박 늦게, 두 벌은 더 늦게 따라 한다 [초당 장면, 첫째, 둘째, 셋째 늦음]',rows);
 const s=world();s.run(1);s.cast('R');s.run(.3);const k=s.calls.render.length;s.frame(0,3);ok(s.shown()&&s.calls.render.length-k<=3,'한 순간을 여러 번 그려도(멈춤) 그대로 서 있다',s.calls.render.length-k);}
// ── ⑧ 약한 기기 ──
{const size=s=>{const r=s.calls.render.at(-1);return[r.V.length,r.target.width];},a=world();a.run(1);a.cast('R');a.run(.5);const rows=[['기본',...size(a)]];for(const [k,o] of [['모바일 낮음',{tier:0}],['가벼운 화면',{lowFx:true}]]){const s=world(o);s.run(1);s.cast('R');s.run(.5);rows.push([k,...size(s)]);}ok(rows[0][1]===6&&rows.slice(1).every(r=>r[1]===2&&r[2]<=256),'약한 기기와 가벼운 화면 설정에서는 한 벌만, 작은 그림판에 그린다 [무엇, 그린 수, 그림판 크기]',rows);const s=world({tier:3});s.run(1);s.cast('R');s.run(.5);ok(size(s)[0]===6,'모바일도 높은 단계면 모두 그린다',size(s));}
// ── ⑨ 미리 준비·자원 ──
{const s=world();s.run(1.5);const c=s.calls.compile.length,m={...s.made};s.cast('R');s.run(2.4);ok(c>=1&&s.calls.compile.length===c,'서 있을 때 셰이더를 미리 만들어 두고, R 을 누른 순간에는 새로 만들지 않는다 [미리, R 뒤]',[c,s.calls.compile.length]);for(let i=0;i<20;i++){s.cast('R');s.run(2);}ok(s.made.rt===m.rt&&s.made.mat===m.mat&&s.made.rt===1,'스무 번 써도 그림판과 재질이 늘지 않는다',[m,s.made]);
 const draws=s.calls.render.length;s.run(2);ok(s.calls.render.length===draws,'안 쓰는 동안은 아무것도 그리지 않는다',s.calls.render.length-draws);
 s.A.id='gunner';const g2=s.g.clone(true);s.A.g=s.g;s.run(1.5);ok(s.made.rt<=1,'영웅을 바꾸면 앞 영웅 것은 버린다',s.made);}
// ── ⑩ 시간 ──
{const s=world();s.run(1);s.cast('R');const t0=process.hrtime.bigint();s.run(1.3);const ms=Number(process.hrtime.bigint()-t0)/1e6/78;ok(ms<=1.5,'계산 시간(그리기 빼고) 한 장면 1.5ms 안(보통 .1ms)',+ms.toFixed(3));}
}
// ── ⑪ 연결 ──
{const h=String(rd('runtime-text/index.html')||''),at=k=>h.indexOf(`<script src="./${k}"></script>`),me=at(FILE);ok(me>0&&['hero-motion-r1600.js','hwando-acts-r1585.js','hwando-motion-r1581.js'].every(k=>at(k)>0&&at(k)<me)&&h.split(FILE).length===2,'게임에 한 번만, 영웅·환도 동작 다음에 이어짐',me);const run=rd('runtime-text/'+FILE);ok(!!run&&!!src&&String(run)===src||!!process.env.R1617_SRC,'게임에 실린 사본이 원본과 같음');for(const f of ['runtime-inputs.json','runtime-manifest.json'])ok(String(rd(f)||'').includes(FILE),f+' 목록에 있음');
 const y=fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8');ok(y.includes('r96/qa/r1617/r1617-shade-cpu-check.cjs'),'CI 가 이 검사를 돈다');}
console.log(fail?`실패 ${fail}/${n}`:`통과 ${n}/${n}`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
