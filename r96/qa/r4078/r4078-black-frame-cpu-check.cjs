// R4078 나눠 그리기(R2091·R2092)에서 화질 단계가 바뀌는 장이 통째로 검게 깜박이던 것 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  원인: 앞 그림을 보여 준 뒤 같은 장 안에서 다음 그림을 조용히 미리 짓는데(plan 'early'), 그때 캔버스 크기를 바꾸면 브라우저가 방금 보여 준 그림을 지운다.
//  지켜야 할 것: 어떤 순간에 크기가 바뀌어도 화면 한 장이 끝났을 때 캔버스에 그림이 있다. 미룬 크기는 몇 화면 안에 꼭 바뀐다. 나눠 그리기는 이어진다.
//  쓰기: node r4078-black-frame-cpu-check.cjs   (PHASE1=파일 이면 그 엔진으로)
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.join(__dirname,'..','..'),PHASE=process.env.PHASE1||path.join(R,'runtime-text','dist','phase1.js');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
const guard=(name,fn)=>{try{fn();}catch(e){ok(name+' (오류 없이 끝남)',false,String(e.stack||e).slice(0,300));}};
(async()=>{
const three=await import(pathToFileURL(path.join(R,'hospital-three-pc','site','vendor','three','build','three.module.js')).href),T=three;
const element=()=>({style:{},children:[],width:0,height:0,appendChild(){},remove(){},addEventListener(){},removeEventListener(){},getContext:()=>({fillRect(){},clearRect(){},drawImage(){}})});
const canvas={w:0,h:0,ratio:1,vw:0,vh:0,ink:false,sizes:0},clock={t:0},cost={tick:2.8,gather:12.5,build:4,paint:7},log=[];let throwAt=0,mainScene=null;
class WebGLRenderer{constructor(){this.shadowMap={};this.info={render:{calls:0},memory:{geometries:0,textures:0}};this.capabilities={getMaxAnisotropy:()=>8};
  this.render=(scene,camera)=>{if(throwAt&&--throwAt===0)throw Error('WebGL context lost');scene.updateMatrixWorld();camera.updateMatrixWorld();if(scene!==mainScene){log.push({side:true});return;}
   const s={mask:camera.layers.mask,at:{}};if(s.mask===2)clock.t+=cost.paint;for(const o of scene.children)if(o.isMesh&&o.name&&o.geometry.getAttribute('position')){const a=o.geometry.getAttribute('position'),v=new T.Vector3(a.getX(0),a.getY(0),a.getZ(0)).applyMatrix4(o.matrixWorld).project(camera);s.at[o.name]=[(v.x+1)*640,(1-v.y)*360];}log.push(s);canvas.ink=true;};}
  setClearColor(){}setPixelRatio(r){canvas.ratio=r;this.resize();}setSize(w,h){canvas.vw=w;canvas.vh=h;this.resize();}resize(){canvas.w=Math.floor(canvas.vw*canvas.ratio);canvas.h=Math.floor(canvas.vh*canvas.ratio);canvas.ink=false;canvas.sizes++;log.push({size:canvas.w});}clear(){canvas.ink=false;log.push({clear:true});}clearDepth(){log.push({depth:true});}dispose(){}}
const w={},box=vm.createContext({window:w,document:{createElement:element},console,performance:{now:()=>clock.t},Float32Array,Float64Array});vm.runInContext(fs.readFileSync(PHASE,'utf8'),box);const P=w.StoryPhase1,pic={width:64,height:96,src:'body.webp'};

function world(costs={},V=1000/75){Object.assign(cost,{tick:2.8,gather:12.5,build:4,paint:7},costs);
 const g={player:{x:15,y:15},mob:{x:16,y:14},cam:{x:15,y:15},zoom:1,room:{id:'r1'},zone:'kair03',w:1280,h:720,dpr:1,scale:1,captures:0,builds:0,slides:[],frames:0,intervals:[]};
 const pen=new P.DrawCommands({canvas:{},makeCanvas:()=>({})}),prj=new P.Projection(),at=(x,y)=>{prj.configure({width:1280,height:720,zoom:g.zoom,camX:g.cam.x,camY:g.cam.y,tile:34});return prj.worldToScreen(x,y);};
 const put=(owner,x,y)=>pen.scope(owner,()=>pen.drawImage(pic,x-20,y-60,40,60));
 const hooks={read:()=>({ready:true,map:{},layer:'STORY',zone:g.zone,hero:'hwando',paused:false,time:0,settings:{lowFx:!!g.lowFx},viewport:{width:g.w,height:g.h,dpr:g.dpr,zoom:g.zoom},projection:{width:g.w,height:g.h,zoom:g.zoom,camX:g.cam.x,camY:g.cam.y,tile:34},entities:[],exploration:g.exploration||(g.exploration={entrance:{x:15,y:15}})}),draw(){},
  captureVisual(){g.captures++;clock.t+=cost.gather;pen.reset(1);const s=at(14,17);put({id:'stone',kind:'prop',x:14,y:17},s.x,s.y);const m=at(g.mob.x,g.mob.y);put({id:'enemy:a',kind:'enemy',x:g.mob.x,y:g.mob.y},m.x,m.y);const h=at(g.player.x,g.player.y);put({id:'hero',kind:'hero',x:g.player.x,y:g.player.y,bodyR2091:g.player},h.x,h.y);return pen.finish();},
  overlay(){},disposeOverlay(){},disposeVisual(){},notice(){},loadThree:async()=>({...three,WebGLRenderer}),webglCanvas:()=>({...element(),getContext:()=>({})}),loadImage:()=>new Promise(()=>{}),loadDescriptor:async()=>({}),readChunkState:()=>null,createLabelRoot:element,
  viewR2091:()=>({room:g.room,zone:g.zone,layer:'STORY',width:g.w,height:g.h,dpr:g.dpr,zoom:g.zoom,tile:34,camX:g.cam.x,camY:g.cam.y,paused:false,bodies:[g.player,g.mob]}),slideR2091:(...a)=>g.slides.push(a)};
 g.c=P.createController(hooks,{requested:'three',requiredThree:true});g.at=at;
 // 화면 한 장: 계산이 끝난 다음 박자에 보인다
 g.frame=()=>{const from=clock.t;log.length=0;clock.t+=cost.tick;g.c.frameR2091(()=>g.c.draw());const busy=clock.t-from;clock.t=from+Math.max(1,Math.ceil(busy/V-1e-9))*V;g.frames++;g.intervals.push(clock.t-from);
  for(const row of g.c.state.three?.commands.rows.values()||[]){const o=row.geometryState.owner;row.mesh.name=o.kind;}return log.slice();};
 g.play=n=>{for(let i=0;i<n;i++)g.frame();};g.rate=n=>{const a=clock.t,c=g.captures;g.play(n);return{fps:n/((clock.t-a)/1000),news:(g.captures-c)/n};};
 return g;}
const start=async(costs,V)=>{const g=world(costs,V);await g.c.initialize();const r=g.c.state.three;mainScene=r.scene;const base=r.commands.render;r.commands.render=function(L){g.builds++;clock.t+=cost.build;return base.call(this,L);};g.c.splitR2091.set({mode:'auto'});return g;};
const until=(g,held)=>{for(let i=0;i<8;i++){if(g.c.splitR2091.inspect().held===held)return;g.frame();}throw Error('기다린 때가 오지 않음 '+g.c.state.reason);};
const near=(a,b)=>Math.abs(a-b)<1.5,plan=g=>g.c.splitR2091.inspect().plan;

// perf-r97 처럼 render 를 감싸 화질 단계만큼 dpr 을 낮춘다(엔진 쪽 view 의 dpr 은 그대로라 '같은 자리인가' 로는 모른다)
const begin=async(costs,mode)=>{const g=await start(costs),r=g.c.state.three,base=r.render;if(mode)g.c.splitR2091.set({mode});r.render=function(f){if(g.scale!==1)f.viewport={...f.viewport,dpr:Math.min(f.viewport.dpr,f.settings.lowFx?1:1.5)*g.scale};return base.call(this,f);};
 g.black=0;g.cut=0;const go=g.frame;g.frame=()=>{const L=go();if(!canvas.ink)g.black++;/* 그린 뒤에 크기를 바꾸면 그 장은 사라진다 */const last=L.findLastIndex(q=>q.mask),size=L.findLastIndex(q=>q.size);if(size>last)g.cut++;return L;};
 g.want=()=>Math.floor(g.w*Math.min(g.dpr,g.lowFx?1:1.5)*g.scale);return g;};
const settle=(g,most)=>{for(let i=1;i<=most;i++){g.frame();if(canvas.w===g.want())return i;}return 99;};
const EARLY={},LATE={gather:19,build:4,paint:3,tick:2},WHOLE={gather:9,build:4,paint:12,tick:1.5};

// ---- 정상 ----
await (async()=>{const g=await begin(EARLY);g.play(500);ok('준비: 미리 옮기는 방식으로 돌고 있고 검은 장이 없다',plan(g)==='early'&&g.black===0,[plan(g),g.black]);
 for(const [from,to] of [[1,.85],[.85,1],[1,.85],[.85,.72],[.72,.85],[.85,1]])for(const held of [true,false]){g.scale=from;settle(g,6);g.play(7);until(g,held);const b=g.black,c=g.cut;g.scale=to;const n=settle(g,6);g.play(6);
  ok(`화질 ${from} → ${to} (${held?'둘째 화면을 앞둔 때':'새 그림을 앞둔 때'}): 검은 장 0, 네 화면 안에 새 크기`,g.black===b&&g.cut===c&&n<=4&&canvas.w===g.want(),[g.black-b,g.cut-c,n,canvas.w,g.want()]);}
 g.play(20);const f=g.c.splitR2091.inspect().first;g.play(40);ok('크기를 바꾼 뒤에도 나눠 그리기가 이어진다',g.c.splitR2091.inspect().first-f===20,g.c.splitR2091.inspect().first-f);ok('나눠 그리기가 실패로 떨어지지 않았다',!g.c.state.failed,g.c.state.reason);})();

// ---- 경계 ----
await (async()=>{const g=await begin(EARLY);g.play(500);let b=g.black;const S=[1,.85,.72,.85];for(let i=0;i<200;i++){g.scale=S[i%4];g.frame();}ok('화면마다 화질이 바뀌어도 검은 장이 없다',g.black===b&&g.cut===0,[g.black-b,g.cut]);
 g.scale=1;settle(g,6);g.play(6);until(g,false);b=g.black;const n=canvas.sizes;g.scale=.85;g.frame();g.scale=1;g.play(12);ok('바꾸려다 바로 되돌아오면 크기는 그대로이고 검은 장도 없다',g.black===b&&canvas.w===1280,[g.black-b,canvas.w,canvas.sizes-n]);
 const f=g.c.splitR2091.inspect().first;g.play(40);ok('되돌아온 뒤 남은 표시 때문에 통째로만 그리지 않는다',g.c.splitR2091.inspect().first-f===20,g.c.splitR2091.inspect().first-f);})();
await (async()=>{const g=await begin(EARLY);g.play(500);const b=g.black;for(const [w,h,d,l] of [[1100,700,1,false],[1280,720,1,false],[1280,720,1.5,false],[1280,720,1.5,true],[1280,720,1.5,false],[1280,720,1,false]])for(const held of [true,false]){until(g,held);g.w=w;g.h=h;g.dpr=d;g.lowFx=l;const n=settle(g,6);g.play(5);if(n>4||canvas.w!==g.want())ok(`창·dpr·저사양 ${[w,h,d,l]}`,false,[n,canvas.w,g.want()]);}ok('창 크기·dpr·저사양 설정이 바뀌어도 검은 장이 없고 네 화면 안에 맞는 크기',g.black===b&&g.cut===0,[g.black-b,g.cut]);})();
await (async()=>{const g=await begin(EARLY);g.play(500);const b=g.black;until(g,false);g.scale=.85;g.frame();g.room={id:'r2'};g.zone='kair04';g.exploration={entrance:{x:15,y:15}};g.frame();ok('크기를 미룬 채 방이 바뀌면 그 화면에서 통째로, 새 크기로 그린다',g.black===b&&canvas.w===g.want(),[g.black-b,canvas.w]);})();
await (async()=>{const g=await begin(EARLY);g.play(500);const b=g.black;until(g,false);g.scale=.85;g.frame();g.c.splitR2091.set({mode:'off'});g.frame();ok('크기를 미룬 채 나눠 그리기를 끄면 다음 화면에서 바로 바뀐다',g.black===b&&canvas.w===g.want(),[g.black-b,canvas.w]);})();

// ---- 회귀: 다른 방식은 예전 그대로 ----
await (async()=>{const g=await begin(LATE);g.play(500);ok('준비: 둘째 화면에서 옮기는 방식',plan(g)==='late',plan(g));for(const s of [.85,1,.72,1])for(const held of [true,false]){until(g,held);g.scale=s;const n=settle(g,4);g.play(5);if(n>2)ok('늦은 방식 '+s,false,n);}ok('둘째 화면에서 옮기는 방식은 두 화면 안에 크기가 바뀌고 검은 장이 없다',g.black===0&&g.cut===0,[g.black,g.cut]);})();
await (async()=>{const g=await begin(WHOLE);g.play(500);ok('준비: 통째로 그리는 방식',plan(g)==='whole',plan(g));let slow=0;for(const s of [.85,1,.72,1]){g.scale=s;if(settle(g,4)!==1)slow++;g.play(3);}ok('통째로 그리면 바로 그 화면에서 크기가 바뀐다',!slow&&g.black===0&&g.cut===0,[slow,g.black]);})();
await (async()=>{const g=await begin(EARLY,'off');g.play(100);let slow=0;for(const s of [.85,1,.72,1]){g.scale=s;if(settle(g,4)!==1)slow++;g.play(3);}ok('나눠 그리기를 꺼 두면 바로 그 화면에서 크기가 바뀐다',!slow&&g.black===0,[slow,g.black]);})();
await (async()=>{const g=await begin(EARLY);g.play(500);const n=canvas.sizes,b=g.black;g.play(400);ok('크기가 안 바뀌면 캔버스를 다시 정하지 않는다',canvas.sizes===n&&g.black===b,[canvas.sizes-n]);const r=g.rate(200);ok('빠르기는 예전 그대로(초당 50장, 새 그림은 두 화면에 한 번)',near(r.fps,50)&&Math.abs(r.news-.5)<.03,[r.fps,r.news]);})();

let bad=0;for(const c of checks){if(!c.pass)bad++;console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail)));}console.log(`R4078 ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL 검사 자체 오류 '+(e.stack||e));process.exit(1);});
