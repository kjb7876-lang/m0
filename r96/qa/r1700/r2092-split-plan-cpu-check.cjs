// R2092 두 화면에 일을 고르게 나누기(dist/phase1.js createController·ThreeRenderer) — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  화면은 정해진 박자(75Hz 면 13.3ms)로만 바뀐다. R2091 은 첫 화면이 '모으기+그리기', 둘째 화면이 '옮기기+그리기' 라서
//  둘째 화면이 13.3ms 를 조금만 넘어도 두 박자를 쓴다. 첫 화면에 시간이 남으면 옮기기를 첫 화면 끝에서 미리 해 두는 편이 빠르다.
//  지켜야 할 것: 어느 쪽이 빠른지는 실제 화면 간격으로 고른다. 나눠서 얻는 것이 없으면 통째로 그린다(새 자세가 매번 보이는 쪽).
//  미리 옮길 때도 화면마다 카메라·몸은 지금 자리이고, 미리 옮기는 동안 화면을 지우거나 칠하지 않는다.
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.join(__dirname,'..','..'),PHASE=process.env.PHASE1||path.join(R,'runtime-text','dist','phase1.js');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
const guard=(name,fn)=>{try{fn();}catch(e){ok(name+' (오류 없이 끝남)',false,String(e.stack||e).slice(0,300));}};
(async()=>{
const three=await import(pathToFileURL(path.join(R,'hospital-three-pc','site','vendor','three','build','three.module.js')).href),T=three;
const element=()=>({style:{},children:[],width:0,height:0,appendChild(){},remove(){},addEventListener(){},removeEventListener(){},getContext:()=>({fillRect(){},clearRect(){},drawImage(){}})});
const clock={t:0},cost={tick:2.8,gather:12.5,build:4,paint:7},log=[];let throwAt=0,mainScene=null;
class WebGLRenderer{constructor(){this.shadowMap={};this.info={render:{calls:0},memory:{geometries:0,textures:0}};this.capabilities={getMaxAnisotropy:()=>8};
  this.render=(scene,camera)=>{if(throwAt&&--throwAt===0)throw Error('WebGL context lost');scene.updateMatrixWorld();camera.updateMatrixWorld();if(scene!==mainScene){log.push({side:true});return;}
   const s={mask:camera.layers.mask,at:{}};if(s.mask===2)clock.t+=cost.paint;for(const o of scene.children)if(o.isMesh&&o.name&&o.geometry.getAttribute('position')){const a=o.geometry.getAttribute('position'),v=new T.Vector3(a.getX(0),a.getY(0),a.getZ(0)).applyMatrix4(o.matrixWorld).project(camera);s.at[o.name]=[(v.x+1)*640,(1-v.y)*360];}log.push(s);};}
  setClearColor(){}setPixelRatio(){}setSize(){}clear(){log.push({clear:true});}clearDepth(){log.push({depth:true});}dispose(){}}
const w={},box=vm.createContext({window:w,document:{createElement:element},console,performance:{now:()=>clock.t},Float32Array,Float64Array});vm.runInContext(fs.readFileSync(PHASE,'utf8'),box);const P=w.StoryPhase1,pic={width:64,height:96,src:'body.webp'};

function world(costs={},V=1000/75){Object.assign(cost,{tick:2.8,gather:12.5,build:4,paint:7},costs);
 const g={player:{x:15,y:15},mob:{x:16,y:14},cam:{x:15,y:15},zoom:1,room:{id:'r1'},zone:'kair03',captures:0,builds:0,slides:[],frames:0,intervals:[]};
 const pen=new P.DrawCommands({canvas:{},makeCanvas:()=>({})}),prj=new P.Projection(),at=(x,y)=>{prj.configure({width:1280,height:720,zoom:g.zoom,camX:g.cam.x,camY:g.cam.y,tile:34});return prj.worldToScreen(x,y);};
 const put=(owner,x,y)=>pen.scope(owner,()=>pen.drawImage(pic,x-20,y-60,40,60));
 const hooks={read:()=>({ready:true,map:{},layer:'STORY',zone:g.zone,hero:'hwando',paused:false,time:0,settings:{lowFx:false},viewport:{width:1280,height:720,dpr:1,zoom:g.zoom},projection:{width:1280,height:720,zoom:g.zoom,camX:g.cam.x,camY:g.cam.y,tile:34},entities:[],exploration:g.exploration||(g.exploration={entrance:{x:15,y:15}})}),draw(){},
  captureVisual(){g.captures++;clock.t+=cost.gather;pen.reset(1);const s=at(14,17);put({id:'stone',kind:'prop',x:14,y:17},s.x,s.y);const m=at(g.mob.x,g.mob.y);put({id:'enemy:a',kind:'enemy',x:g.mob.x,y:g.mob.y},m.x,m.y);const h=at(g.player.x,g.player.y);put({id:'hero',kind:'hero',x:g.player.x,y:g.player.y,bodyR2091:g.player},h.x,h.y);return pen.finish();},
  overlay(){},disposeOverlay(){},disposeVisual(){},notice(){},loadThree:async()=>({...three,WebGLRenderer}),webglCanvas:()=>({...element(),getContext:()=>({})}),loadImage:()=>new Promise(()=>{}),loadDescriptor:async()=>({}),readChunkState:()=>null,createLabelRoot:element,
  viewR2091:()=>({room:g.room,zone:g.zone,layer:'STORY',width:1280,height:720,dpr:1,zoom:g.zoom,tile:34,camX:g.cam.x,camY:g.cam.y,paused:false,bodies:[g.player,g.mob]}),slideR2091:(...a)=>g.slides.push(a)};
 g.c=P.createController(hooks,{requested:'three',requiredThree:true});g.at=at;
 // 화면 한 장: 계산이 끝난 다음 박자에 보인다
 g.frame=()=>{const from=clock.t;log.length=0;clock.t+=cost.tick;g.c.frameR2091(()=>g.c.draw());const busy=clock.t-from;clock.t=from+Math.max(1,Math.ceil(busy/V-1e-9))*V;g.frames++;g.intervals.push(clock.t-from);
  for(const row of g.c.state.three?.commands.rows.values()||[]){const o=row.geometryState.owner;row.mesh.name=o.kind;}return log.slice();};
 g.play=n=>{for(let i=0;i<n;i++)g.frame();};g.rate=n=>{const a=clock.t,c=g.captures;g.play(n);return{fps:n/((clock.t-a)/1000),news:(g.captures-c)/n};};
 return g;}
const start=async(costs,V)=>{const g=world(costs,V);await g.c.initialize();const r=g.c.state.three;mainScene=r.scene;const base=r.commands.render;r.commands.render=function(L){g.builds++;clock.t+=cost.build;return base.call(this,L);};g.c.splitR2091.set({mode:'auto'});return g;};
const until=(g,held)=>{for(let i=0;i<8;i++){if(g.c.splitR2091.inspect().held===held)return;g.frame();}throw Error('기다린 때가 오지 않음 '+g.c.state.reason);};
const near=(a,b)=>Math.abs(a-b)<1.5,plan=g=>g.c.splitR2091.inspect().plan;

// ---- 고르기 ----
await (async()=>{const g=await start();g.play(500);const r=g.rate(200);ok('둘째 화면이 13.3ms 를 조금 넘는 장면(모으기 12.5·옮기기 4·그리기 7·계산 2.8): 옮기기를 첫 화면으로 당겨 초당 50장(당기지 않으면 37.5장)',plan(g)==='early'&&near(r.fps,50),[plan(g),r.fps,r.news]);
 ok('당겨도 새로 모으기는 두 화면에 한 번',Math.abs(r.news-.5)<.03,r.news);})();
await (async()=>{const g=await start({gather:19,build:4,paint:3,tick:2});g.play(500);const r=g.rate(200);ok('첫 화면에 남는 시간이 없으면(당기면 세 박자) 예전처럼 둘째 화면에서 옮긴다',plan(g)==='late'&&near(r.fps,50),[plan(g),r.fps]);})();
await (async()=>{const g=await start({gather:10,build:6,paint:4,tick:2});g.play(500);const r=g.rate(200);ok('둘이 같으면 예전 쪽을 쓴다',plan(g)==='late'&&near(r.fps,50),[plan(g),r.fps]);})();
await (async()=>{const g=await start({gather:9,build:4,paint:12,tick:1.5});g.play(500);const r=g.rate(200);ok('나눠도 화면 수가 늘지 않으면 통째로 그린다(37.5장, 새 자세는 화면마다)',plan(g)==='whole'&&near(r.fps,37.5)&&r.news>.95,[plan(g),r.fps,r.news]);
 Object.assign(cost,{gather:12.5,build:4,paint:7,tick:2.8});g.play(1500);const q=g.rate(200);ok('장면이 바뀌면 얼마 뒤 다시 재서 갈아탄다',plan(g)==='early'&&near(q.fps,50),[plan(g),q.fps]);})();
await (async()=>{const g=await start({gather:4,build:2,paint:4,tick:2});g.play(400);const c=g.captures;g.play(100);ok('가벼운 장면은 재지도 나누지도 않는다',g.captures-c===100&&near(g.rate(50).fps,75),[g.captures-c]);})();
await (async()=>{const g=await start();g.play(400);let worst=0;const T0=g.c.splitR2091.inspect();g.play(3000);const r=g.intervals.slice(400),avg=1000/(r.reduce((a,b)=>a+b,0)/r.length);void worst;void T0;ok('다시 재 보는 동안까지 넣어도 초당 48장 넘게 남는다',avg>48,avg);})();
await (async()=>{const g=await start();g.c.splitR2091.set({mode:'on'});cost.tick=cost.gather=cost.build=cost.paint=0;const hold=g.frame;g.frame=()=>{const t=clock.t,r=hold();clock.t=t;return r;};const c=g.captures;g.play(600);ok("시간이 흐르지 않는 시계(검사용)에서 'on' 이면 늘 예전 쪽으로 나눈다",plan(g)==='late'&&Math.abs(g.captures-c-300)<=2,[plan(g),g.captures-c]);})();
await (async()=>{const g=await start({gather:9,build:4,paint:12,tick:1.5});g.c.splitR2091.set({mode:'on'});g.play(500);const c=g.captures;g.play(100);ok("'on' 이면 이득이 없어도 나눈다",g.captures-c===50,g.captures-c);})();
await (async()=>{const g=await start();g.play(300);let n=0;const hold=g.frame;g.frame=()=>{const r=hold();if(++n%9===0)clock.t+=400;return r;};g.play(1200);g.frame=hold;const r=g.rate(200);ok('가끔 튀는 멈춤(400ms)이 있어도 고르기가 흔들리지 않는다',plan(g)==='early'&&near(r.fps,50),[plan(g),r.fps]);})();

// ---- 미리 옮길 때의 그림 ----
const early=async()=>{const g=await start();g.play(500);return g;};
await (async()=>{const g=await early();guard('자리',()=>{let worst=0,n=0,who='',paints=new Set(),clears=new Set();for(let i=0;i<40;i++){g.player.x+=.08;g.cam.x+=.07;g.cam.y-=.03;g.mob.y+=.05;const L=g.frame(),s=L.find(q=>q.mask===2);paints.add(L.filter(q=>q.mask).length);clears.add(L.filter(q=>q.clear).length);if(!s)continue;n++;
   for(const[k,x,y]of[['hero',g.player.x,g.player.y],['enemy',g.mob.x,g.mob.y],['prop',14,17]]){const q=g.at(x,y),a=s.at[k],d=a?Math.hypot(a[0]-q.x+20,a[1]-q.y+60):99;if(d>worst){worst=d;who=k;}}}
  ok('화면마다 영웅·몹·조형물이 지금 자리(0.05px 안)',n===40&&worst<.05,[n,worst,who]);ok('화면 한 장에 지우기 한 번, 칠하기 세 번뿐(미리 옮기는 동안 화면을 건드리지 않음)',[...paints].join()==='3'&&[...clears].join()==='1',[[...paints],[...clears]]);});})();
await (async()=>{const g=await early();guard('겉 그리기',()=>{const r=g.c.state.three,gl=r.renderer,wall=new T.Group(),side=new T.Scene();r.scene.add(wall);let pending=false;const seen=[],base=r.render,paint=gl.render;let real=null;
  // R287(첫 그리기에서 벽을 잠깐 뺌) · 3D 보스처럼 따로 둔 장면을 미리 찍는 덧씌우기
  gl.render=function(s,c){if(s===r.scene){if(pending){pending=false;wall.layers.mask=0;gl.render(side,c);}real=[wall.layers.mask,r.plan?.id||0];}return paint.apply(this,arguments);};
  r.render=function(f){pending=true;this.plan={id:7};try{return base.call(this,f);}finally{this.plan=null;wall.layers.mask=1;}};
  g.play(6);let sides=0,c0=g.captures;for(let i=0;i<20;i++){real=null;const L=g.frame();sides+=L.filter(q=>q.side).length;seen.push(real);}
  ok('그리는 동안만 바뀌는 것이 두 화면에서 같다',plan(g)==='early'&&seen.every(q=>q&&q[0]===0&&q[1]===7),seen.slice(0,4));ok('따로 둔 장면(3D 보스 사진)은 미리 옮기는 동안에도 찍힌다',sides===g.captures-c0&&sides===10,[sides,g.captures-c0]);ok('끝나면 벽은 원래대로',wall.layers.mask===1);});})();
await (async()=>{const g=await early();guard('글씨 층',()=>{until(g,false);g.slides.length=0;g.cam.x+=.1;g.frame();const a=g.slides.at(-1);const p=g.at(10,10);g.cam.x+=.1;const q=g.at(10,10);g.frame();const b=g.slides.at(-1);
  ok('첫 화면 끝에서 새 글씨를 이미 지금 자리에 놓았으니 밀지 않는다',a.every(v=>Math.abs(v)<1e-9),a);ok('둘째 화면에서는 글씨와 체력 막대를 카메라만큼 민다',Math.abs(b[0]-(q.x-p.x))<1e-6&&Math.abs(b[2]-(q.x-p.x))<1e-6&&Math.abs(b[1]-(q.y-p.y))<1e-6,[b,q.x-p.x,q.y-p.y]);});})();
await (async()=>{const g=await early();guard('방 바뀜',()=>{until(g,true);const c=g.captures;g.room={id:'r2'};g.zone='kair04';g.exploration={entrance:{x:15,y:15}};g.player.x=22;g.cam.x=22;const L=g.frame(),s=L.find(q=>q.mask===2),q=g.at(22,15);void q;ok('미리 옮긴 뒤 방이 바뀌면 버리고 그 화면에서 새로 모아 그린다',g.captures-c===1&&!g.c.splitR2091.inspect().held&&!!s,[g.captures-c]);});})();
await (async()=>{const g=await early();guard('GPU 잃음',()=>{until(g,true);throwAt=1;g.frame();throwAt=0;ok('둘째 화면에서 GPU 를 잃으면 실패를 알리고 모아 둔 것을 버린다',g.c.state.failed===true&&!g.c.splitR2091.inspect().held);g.frame();ok('그 뒤에도 멈추지 않는다',true);});})();
await (async()=>{const g=await early();guard('옮기다 실패',()=>{until(g,false);const r=g.c.state.three,base=r.commands.render;r.commands.render=()=>{throw Error('옮기기 실패');};g.frame();ok('미리 옮기다 실패해도 예전처럼 실패를 알린다',g.c.state.failed===true&&/옮기기 실패/.test(g.c.state.reason),g.c.state.reason);void base;});})();
await (async()=>{const g=await early();guard('끄기',()=>{g.c.splitR2091.set({mode:'off'});const c=g.captures;let bad=0;for(let i=0;i<20;i++){const L=g.frame();if(L.filter(q=>q.mask).length!==3||L.filter(q=>q.clear).length!==1)bad++;}ok('끄면 화면마다 통째로 그린다',g.captures-c===20&&!bad,[g.captures-c,bad]);});})();

let bad=0;for(const c of checks){if(!c.pass)bad++;console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail)));}console.log(`R2092 ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL 검사 자체 오류 '+(e.stack||e));process.exit(1);});
