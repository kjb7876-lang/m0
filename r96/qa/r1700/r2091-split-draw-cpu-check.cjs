// R2091 한 장면을 두 화면에 나눠 그리기(dist/phase1.js createController·ThreeRenderer, index.html frame) — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  싸움 한 장면은 '모으기(captureVisual) → 3D 조각으로 옮기기 → 그리기' 를 한 화면 안에 다 해서 40ms 가 든다.
//  첫 화면: 새 명령을 모아 두고, 이미 있는 조각을 지금 카메라와 지금 몸 자리로 옮겨 그린다. 둘째 화면: 모아 둔 명령을 조각으로 옮기고 지금 자리로 그린다.
//  지켜야 할 것: 화면마다 카메라·영웅·몹은 지금 자리, 화면에 붙은 그림(가장자리까지 덮는 것)은 화면에 그대로, 끝나면 모든 조각이 제자리,
//  느리지 않은 기기·메뉴·방 바뀜·협동 없는 부름(draw 직접)에서는 예전 그대로.
const fs=require('fs'),path=require('path'),vm=require('vm'),{pathToFileURL}=require('url');
const R=path.join(__dirname,'..','..'),PHASE=process.env.PHASE1||path.join(R,'runtime-text','dist','phase1.js'),INDEX=process.env.INDEX||path.join(R,'runtime-text','index.html');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
const guard=(name,fn)=>{try{fn();}catch(e){ok(name+' (오류 없이 끝남)',false,String(e.stack||e).slice(0,300));}};
(async()=>{
const three=await import(pathToFileURL(path.join(R,'hospital-three-pc','site','vendor','three','build','three.module.js')).href),T=three;
const element=()=>({style:{},children:[],width:0,height:0,appendChild(){},remove(){},addEventListener(){},removeEventListener(){},getContext:()=>({fillRect(){},clearRect(){},drawImage(){}})});
// 그리는 순간마다 조각의 화면 자리를 적는다
const shots=[];let throwAt=0;
class WebGLRenderer{constructor(){this.shadowMap={};this.info={render:{calls:0},memory:{geometries:0,textures:0}};this.capabilities={getMaxAnisotropy:()=>8};}
  setClearColor(){}setPixelRatio(){}setSize(){}clear(){}clearDepth(){}dispose(){}
  render(scene,camera){if(throwAt&&--throwAt===0)throw Error('WebGL context lost');scene.updateMatrixWorld();camera.updateMatrixWorld();if(camera.layers.mask!==2)return;const s={};
   for(const o of scene.children){if(o.isMesh&&o.geometry.getAttribute('position')){const a=o.geometry.getAttribute('position'),v=new T.Vector3(a.getX(0),a.getY(0),a.getZ(0)).applyMatrix4(o.matrixWorld).project(camera);s[o.name||o.uuid]=[(v.x+1)*640,(1-v.y)*360];}
    else if(o.name){const v=new T.Vector3().setFromMatrixPosition(o.matrixWorld).project(camera);s[o.name]=[(v.x+1)*640,(1-v.y)*360];}}shots.push(s);}}
const w={},clock={t:0},box=vm.createContext({window:w,document:{createElement:element},console,performance:{now:()=>clock.t},Float32Array,Float64Array});vm.runInContext(fs.readFileSync(PHASE,'utf8'),box);const P=w.StoryPhase1;
const pic={width:64,height:96,src:'body.webp'},wide={width:1280,height:720,src:'ground.webp'};

// 작은 세계: 영웅 하나, 몹 셋, 바닥 무늬(땅에 붙음), 화면을 덮는 그림(화면에 붙음), 영웅을 따라가는 이펙트(주인 자리 = 영웅 자리), 주인 없는 발밑 고리
function world({zoom=1,heavy=20}={}){
 const g={player:{x:15,y:15},mobs:[{id:'a',x:16,y:14},{id:'b',x:13,y:15.5},{id:'c',x:17.25,y:17}],cam:{x:15,y:15},zoom,room:{id:'r1'},zone:'kair03',layer:'STORY',paused:false,W:1280,H:720,bump:null,heavy,captures:0,overlay:[],slides:[],reads:0,shotsFired:[]};
 const pen=new P.DrawCommands({canvas:{},makeCanvas:()=>({})}),prj=new P.Projection();
 const at=(x,y)=>{prj.configure({width:g.W,height:g.H,zoom:g.zoom,camX:g.cam.x,camY:g.cam.y,tile:34});return prj.worldToScreen(x,y);};
 const box=(owner,im,x,y,W=40,H=60)=>pen.scope(owner,()=>pen.drawImage(im,x-W/2,y-H,W,H));
 const hooks={read:()=>{g.reads++;return{ready:true,map:{},layer:g.layer,zone:g.zone,hero:'hwando',paused:g.paused,time:0,settings:{lowFx:false},viewport:{width:g.W,height:g.H,dpr:1,zoom:g.zoom},projection:{width:g.W,height:g.H,zoom:g.zoom,camX:g.cam.x,camY:g.cam.y,tile:34},entities:[],exploration:g.exploration||(g.exploration={entrance:{x:15,y:15}})};},
  draw(){g.legacy=(g.legacy||0)+1;},
  captureVisual(){g.captures++;clock.t+=g.heavy;pen.reset(1);
   pen.scope({id:'ground',kind:'ground'},()=>pen.drawImage(wide,0,0,g.W,g.H));
   const stone=at(14,17);box({id:'stone',kind:'prop',x:14,y:17},pic,stone.x,stone.y);
   for(const e of g.mobs){const q=at(e.x,e.y);box({id:'enemy:'+e.id,kind:'enemy',x:e.x,y:e.y},pic,q.x,q.y);}
   const h=at(g.player.x,g.player.y);if(g.lunge){const L=at(g.player.x+g.lunge,g.player.y);box({id:'hero',kind:'hero',x:g.player.x+g.lunge,y:g.player.y,bodyR2091:g.player},pic,L.x,L.y);if(g.clone){const C=at(g.clone.x,g.clone.y);box({id:'clone',kind:'hero',x:g.clone.x,y:g.clone.y,bodyR2091:g.player},pic,C.x,C.y);}}else box({id:'hero',kind:'hero',x:g.player.x,y:g.player.y,bodyR2091:g.player},pic,h.x,h.y);box({id:'aura:hero',kind:'effect',x:g.player.x,y:g.player.y},pic,h.x,h.y+8,90,90);
   pen.scope({id:'scene',kind:'contact'},()=>{pen.strokeStyle='#ffcc66';pen.beginPath();pen.arc(h.x,h.y,14,0,Math.PI*2);pen.stroke();});
   for(const s of g.shotsFired){const q=at(s.x,s.y);box({id:s.id,kind:'projectile',x:s.x,y:s.y},pic,q.x,q.y,20,20);}
   const L=pen.finish();return L;},
  overlay(on){g.overlay.push(on);},disposeOverlay(){},disposeVisual(){},notice(m){g.notice=m;},loadThree:async()=>({...three,WebGLRenderer}),webglCanvas:()=>({...element(),getContext:()=>({})}),loadImage:()=>new Promise(()=>{}),loadDescriptor:async()=>({}),readChunkState:()=>null,createLabelRoot:element,
  viewR2091:()=>({room:g.room,zone:g.zone,layer:g.layer,width:g.W,height:g.H,dpr:1,zoom:g.zoom,tile:34,camX:g.cam.x,camY:g.cam.y,paused:g.paused,bodies:[g.player,...g.mobs,...g.shotsFired]}),
  slideR2091:(x,y)=>g.slides.push([x,y])};
 g.c=P.createController(hooks,{requested:'three',requiredThree:true});g.at=at;
 // 바깥 draw 사슬(오버레이 자리): 필요하면 그리는 동안만 카메라·영웅을 다른 곳에 둔다
 g.draw=()=>{const k=g.bump&&{cx:g.cam.x,px:g.player.x};if(k){g.cam.x+=g.bump.cam||0;g.player.x+=g.bump.hero||0;}try{g.c.draw();}finally{if(k){g.cam.x=k.cx;g.player.x=k.px;}}};
 g.frame=()=>{const n=shots.length;if(g.c.frameR2091)g.c.frameR2091(g.draw);else g.draw();return shots.length>n?shots[shots.length-1]:null;};
 return g;}
const start=async(o)=>{const g=world(o);await g.c.initialize();g.c.splitR2091?.set?.({mode:'auto'});for(let i=0;i<40;i++)g.frame();
 // 이름 붙이기: 주인 id 로 조각을 찾는다
 g.find=()=>{const m={};for(const[k,row]of g.c.state.three.commands.rows)m[String(k).replace(/:[^:]*$/,'')]??=row;return m;};return g;};
// 지금 자리에서 새로 다 그렸다면 있어야 할 화면 자리
const want=g=>{const n={};const q=(x,y,W=40,H=60)=>{const p=g.at(x,y);return[p.x-W/2,p.y-H];};n.stone=q(14,17);for(const e of g.mobs)n['enemy:'+e.id]=q(e.x,e.y);n.hero=q(g.player.x,g.player.y);const h=g.at(g.player.x,g.player.y);n['aura:hero']=[h.x-45,h.y+8-90];n.ground=[0,0];n.ring=[h.x,h.y];return n;};
const tag=g=>{for(const row of g.c.state.three.commands.rows.values()){const o=row.geometryState.owner,k=row.geometryState.kind;let name=null;
  if(o.kind==='ground')name='ground';else if(o.kind==='prop')name='stone';else if(o.kind==='hero')name='hero';else if(o.kind==='effect')name='aura:hero';else if(o.kind==='contact')name='ring';else if(o.kind==='enemy')name='enemy:'+'abc'[g.order=(g.order||0)%3],g.order++;if(name)row.mesh.name=name;void k;}g.order=0;};
const gap=(g,s,skip=[])=>{const W=want(g);let worst=0,who='';for(const k of Object.keys(W)){if(skip.includes(k)||k==='ring'||!s?.[k])continue;const d=Math.hypot(s[k][0]-W[k][0],s[k][1]-W[k][1]);if(d>worst){worst=d;who=k;}}return[worst,who];};
const step=(g,i)=>{g.player.x+=.08;g.player.y-=.03;g.cam.x+=.07;g.cam.y-=.03;g.mobs[0].x-=.04;g.mobs[1].y+=.05;g.mobs[2].x+=.02*(i%3);};

const g0=await start();ok('나눠 그리기 길이 있다(controller.frameR2091)',typeof g0.c.frameR2091==='function'&&!!g0.c.splitR2091);
guard('기본',()=>{const g=g0,c0=g.captures,s0=shots.length;for(let i=0;i<20;i++){step(g,i);g.frame();}
 ok('일의 양: 무거운 싸움에서 화면 20장에 새로 모으기는 10번',g.captures-c0===10,[g.captures-c0]);ok('화면은 20장 모두 새로 그린다',shots.length-s0===20,[shots.length-s0]);
 let worst=0,who='',n=0;for(let i=0;i<20;i++){step(g,i);tag(g);const s=g.frame();tag(g);const s2=s;if(!s2)continue;const[d,k]=gap(g,s2);n++;if(d>worst){worst=d;who=k;}}
 ok('화면마다 바닥·조형물·영웅·영웅에 붙은 이펙트·몹이 지금 자리에서 새로 그린 것과 같다(0.05px 안)',n===20&&worst<.05,[n,worst,who]);
 // 안정된 이름: 조각은 되쓰이므로 두 번째 화면부터 이름이 유지된다
 const p=g.c.state.three.projection,rows=[...g.c.state.three.commands.rows.values()];ok('그린 뒤 모든 조각은 제자리(항등 행렬)로 돌아온다',rows.length>6&&rows.every(r=>{const a=new T.Matrix4();return r.mesh.matrix.equals(a);}),rows.length);void p;
});
await (async()=>{const g=await start();guard('발밑 고리',()=>{let worst=0;for(let i=0;i<8;i++){step(g,i);tag(g);const s=g.frame();const h=g.at(g.player.x,g.player.y);if(s?.ring){const row=[...g.c.state.three.commands.rows.values()].find(r=>r.mesh.name==='ring');void row;worst=Math.max(worst,Math.abs(Math.hypot(s.ring[0]-h.x,s.ring[1]-h.y)-14));}}ok('주인 자리가 없는 영웅 발밑 고리도 영웅을 따라간다(반지름 14 둘레, 1.5px 안)',worst<1.5,worst);});})();
await (async()=>{const g=await start();guard('3D 몸',()=>{const body=new T.Group();body.name='body3d';const inner=new T.Group();inner.position.set(1,2,3);body.add(inner);const far=new T.Group();far.name='far3d';far.position.set(3,0,3);const r=g.c.state.three;r.scene.add(body,far);
 // 3D 영웅처럼: 조각으로 옮길 때 명령의 주인 자리에 몸을 놓는다
 const base=r.commands.render;r.commands.render=function(L){const c=L.find(q=>q.owner.kind==='hero');body.position.set(c.owner.x,.25,c.owner.y);return base.call(this,L);};
 g.frame();g.frame();let worst=0,still=0;for(let i=0;i<10;i++){step(g,i);const s=g.frame(),q=g.at(g.player.x,g.player.y),pp=g.at(3,3);worst=Math.max(worst,Math.hypot(s.body3d[0]-q.x,s.body3d[1]-(q.y-.25*Math.sqrt(3)/2*34*Math.SQRT2)));still=Math.max(still,Math.hypot(s.far3d[0]-pp.x,s.far3d[1]-pp.y));}
 ok('명령 자리에 놓인 3D 몸도 지금 자리로 옮겨 그린다',worst<.05,worst);ok('다른 곳의 3D 물건은 땅에 그대로',still<.05,still);ok('그린 뒤 3D 몸의 자리는 놓았던 값 그대로',body.position.y===.25&&inner.position.x===1&&g.captures>0&&Math.abs(body.position.x-g.player.x)<.4,[body.position.x,g.player.x]);});})();
await (async()=>{const g=await start();guard('화살',()=>{g.shotsFired.push({id:'s1',x:15,y:15});g.frame();g.frame();let worst=0;for(let i=0;i<6;i++){g.shotsFired[0].x+=.3;const s=g.frame();void s;const row=[...g.c.state.three.commands.rows.values()].find(r=>r.geometryState.owner.kind==='projectile');if(row)row.mesh.name='shot';if(i>1){const q=g.at(g.shotsFired[0].x,g.shotsFired[0].y);worst=Math.max(worst,Math.hypot(s.shot[0]-(q.x-10),s.shot[1]-(q.y-20)));}}ok('빠른 화살도 화면마다 나아간다',worst<.05,worst);});})();
await (async()=>{const g=await start();guard('순간 이동',()=>{while(!g.c.splitR2091.inspect().held)g.frame();const from={...g.player};g.player.x+=4;tag(g);const s=g.frame();const q=g.at(from.x,from.y);ok('블링크처럼 한 번에 멀리 간 몸은 옛 자세를 끌고 가지 않는다(새로 모을 때 옮김)',Math.hypot(s.hero[0]-(q.x-20),s.hero[1]-(q.y-60))<.05,s.hero);});})();

await (async()=>{const g=await start();guard('내딛기',()=>{g.lunge=.26;g.clone={x:18,y:13};const body=new T.Group();body.name='body3d';const r=g.c.state.three;r.scene.add(body);const base=r.commands.render;r.commands.render=function(L){const c=L.find(q=>q.owner.id==='hero');if(c)body.position.set(c.owner.x,0,c.owner.y);return base.call(this,L);};
 g.frame();g.frame();let worst=0,stay=0,solid=0;for(let i=0;i<10;i++){g.player.x+=.09;g.cam.x+=.05;for(const row of r.commands.rows.values()){const o=row.geometryState.owner;if(o.kind==='hero')row.mesh.name=o.x===18?'clone':'hero';}const s=g.frame(),q=g.at(g.player.x+.26,g.player.y),c=g.at(18,13);if(i<2)continue;worst=Math.max(worst,Math.hypot(s.hero[0]-(q.x-20),s.hero[1]-(q.y-60)));solid=Math.max(solid,Math.hypot(s.body3d[0]-q.x,s.body3d[1]-q.y));stay=Math.max(stay,Math.hypot(s.clone[0]-(c.x-20),s.clone[1]-(c.y-60)));}
 ok('공격하며 내디딘 자리에 그린 몸도 영웅이 움직인 만큼 함께 간다',worst<.05,worst);ok('그 자리에 선 3D 몸도 같다',solid<.05,solid);ok('멀리 세운 분신은 영웅을 따라가지 않는다',stay<.05,stay);});})();

await (async()=>{const g=await start();guard('그리는 동안만',()=>{const r=g.c.state.three,wall=new T.Group();wall.name='wall';r.scene.add(wall);const seen=[];
 // 실제 덧씌우기 둘의 모양: R287(먼 벽을 그리는 동안만 레이어에서 뺌, 첫 그리기에서 뺀다) · R89(벽 비침 계획을 그리는 동안만 렌더러에 둠, 명령 목록도 읽음)
 let pending=false;const base=r.render,gl=r.renderer,paint=gl.render;gl.render=function(...a){if(pending){pending=false;wall.layers.mask=0;}seen.push([wall.layers.mask,wall.visible,r.r89Plan?.id||0,r.r90Frame?.commands?.length||0]);return paint.apply(this,a);};
 r.render=function(f){pending=true;wall.visible=false;this.r89Plan={id:7};this.r90Frame=f;try{return base.call(this,f);}finally{this.r89Plan=null;this.r90Frame=null;wall.layers.mask=4;wall.visible=true;}};
 g.frame();g.frame();g.frame();seen.length=0;const s0={...g.c.splitR2091.inspect()};for(let i=0;i<8;i++){step(g,i);g.frame();if(wall.layers.mask!==4||wall.visible!==true||r.r89Plan||r.r90Frame)seen.push('그린 뒤 되돌리지 않음');}const s1=g.c.splitR2091.inspect();
 ok('그리는 동안만 숨기는 벽과 비침 계획이 두 화면에서 똑같다(번갈아 깜빡이지 않음)',s1.first-s0.first===4&&s1.second-s0.second===4&&seen.length===24&&seen.every(q=>q[0]===0&&q[1]===false&&q[2]===7&&q[3]>5),seen.slice(0,8));});})();
await (async()=>{const g=await start();guard('그리다 실패',()=>{const r=g.c.state.three,wall=new T.Group();r.scene.add(wall);const base=r.render;r.render=function(f){wall.visible=false;try{return base.call(this,f);}finally{wall.visible=true;}};g.frame();g.frame();while(g.c.splitR2091.inspect().held)g.frame();throwAt=1;g.frame();throwAt=0;ok('다시 보여 주다 실패해도 잠깐 숨긴 것은 되돌린다',wall.visible===true&&g.c.state.failed===true,[wall.visible,g.c.state.failed]);});})();

// ---- 예전 그대로여야 하는 때 ----
await (async()=>{const g=await start({heavy:3}),c0=g.captures;for(let i=0;i<20;i++){step(g,i);g.frame();}ok('가벼운 장면(모으기 3ms)은 나누지 않는다: 화면마다 새로 모은다',g.captures-c0===20,[g.captures-c0]);
 g.heavy=20;for(let i=0;i<40;i++)g.frame();const c1=g.captures;for(let i=0;i<20;i++)g.frame();ok('무거워지면 나누고',g.captures-c1===10,[g.captures-c1]);g.heavy=2;for(let i=0;i<80;i++)g.frame();const c2=g.captures;for(let i=0;i<20;i++)g.frame();ok('가벼워지면 되돌아온다',g.captures-c2===20,[g.captures-c2]);})();
await (async()=>{const g=await start();guard('끄기',()=>{g.c.splitR2091.set({mode:'off'});const c0=g.captures;for(let i=0;i<10;i++)g.frame();ok('끄면 예전 그대로 화면마다 새로 모은다',g.captures-c0===10,[g.captures-c0]);});})();
await (async()=>{const g=await start(),c0=g.captures;g.paused=true;for(let i=0;i<10;i++)g.frame();ok('메뉴·이야기로 멈춘 동안은 나누지 않는다',g.captures-c0>=9,[g.captures-c0]);})();
await (async()=>{const g=await start();guard('방 바뀜',()=>{while(!g.c.splitR2091.inspect().held)g.frame();const c0=g.captures;g.room={id:'r2'};g.zone='kair04';g.exploration={entrance:{x:15,y:15}};g.player.x=22;g.cam.x=22;tag(g);g.frame();ok('모아 둔 사이 방이 바뀌면 버리고 그 화면에서 바로 새로 모아 그린다',g.captures-c0===1&&!g.c.splitR2091.inspect().held,[g.captures-c0]);const s=shots[shots.length-1],q=g.at(22,15);const hero=[...g.c.state.three.commands.rows.values()].find(r=>r.geometryState.owner.kind==='hero');ok('새 방의 조각은 새 자리',hero.geometryState.owner.x===22,hero.geometryState.owner.x);void s;void q;});})();
await (async()=>{const g=await start(),c0=g.captures,n=shots.length;for(let i=0;i<6;i++){step(g,i);g.draw();}ok('화면 고리 밖에서 바로 부른 draw() 는 언제나 통째로 그린다',g.captures-c0===6&&shots.length-n===6,[g.captures-c0,shots.length-n]);})();
await (async()=>{const g=await start();guard('그리는 동안 카메라',()=>{g.bump={cam:.5};const c0=g.captures;for(let i=0;i<10;i++)g.frame();ok('그리는 동안만 카메라를 옮기는 덧씌우기가 있으면 나누지 않는다(둘째 화면이 튀지 않게)',g.captures-c0>=9,[g.captures-c0]);});})();
await (async()=>{const g=await start();guard('실검무',()=>{g.bump={hero:-.6};for(let i=0;i<4;i++)g.frame();let worst=0;for(let i=0;i<8;i++){g.player.x+=.1;tag(g);const s=g.frame(),shown=s.hero;const a=g.lastHero||shown;worst=Math.max(worst,Math.abs(shown[0]-a[0]));g.lastHero=null;const row=[...g.c.state.three.commands.rows.values()].find(r=>r.geometryState.owner.kind==='hero'),q=g.at(row.geometryState.owner.x,row.geometryState.owner.y);if(!g.c.splitR2091.inspect().held)worst=Math.max(worst,Math.hypot(shown[0]-(q.x-20),shown[1]-(q.y-60)));}ok('그리는 동안만 다른 자리에 세운 영웅(실검무)은 둘째 화면에서 그 자리에 둔다',worst<.05,worst);});})();
await (async()=>{const g=await start();guard('글씨 층',()=>{while(!g.c.splitR2091.inspect().held)g.frame();g.slides.length=0;const a=g.at(10,10);g.cam.x+=.1;const b=g.at(10,10);g.frame();const last=g.slides[g.slides.length-1];ok('둘째 화면에서 글씨·체력 막대 층은 카메라가 움직인 만큼만 민다',last&&Math.abs(last[0]-(b.x-a.x))<1e-6&&Math.abs(last[1]-(b.y-a.y))<1e-6,[last,b.x-a.x,b.y-a.y]);});})();
await (async()=>{const g=await start();guard('확대',()=>{let worst=0,who='';for(let i=0;i<10;i++){g.zoom*=1.004;step(g,i);tag(g);const s=g.frame(),W=want(g);for(const k of['ground']){const d=Math.hypot(s[k][0]-W[k][0],s[k][1]-W[k][1]);if(d>worst){worst=d;who=k;}}const foot=g.at(14,17),h=s.stone;void h;void foot;}ok('확대가 천천히 바뀌는 동안에도 화면을 덮는 그림은 가장자리까지 덮는다',worst<.05,[worst,who]);const c0=g.captures;g.zoom*=1.2;g.frame();g.frame();ok('확대가 크게 바뀌면 통째로 그린다',g.captures-c0>=1);});})();
await (async()=>{const g=await start();guard('GPU 잃음',()=>{while(!g.c.splitR2091.inspect().held)g.frame();throwAt=1;g.frame();throwAt=0;ok('둘째 화면에서 GPU 를 잃으면 예전처럼 실패를 알리고 모아 둔 것을 버린다',g.c.state.failed===true&&g.c.splitR2091.inspect().held===false&&/WebGL context lost/.test(g.c.state.reason),g.c.state.reason);g.frame();ok('그 뒤에도 오류로 멈추지 않는다',true);});})();
await (async()=>{const g=await start();guard('첫 화면 GPU 잃음',()=>{while(g.c.splitR2091.inspect().held)g.frame();throwAt=1;g.frame();throwAt=0;ok('첫 화면에서 GPU 를 잃어도 같다',g.c.state.failed===true&&g.c.splitR2091.inspect().held===false);});})();
{// viewR2091 이 없는 옛 갈고리(다른 검사·복구 덧씌우기)
 let n=0;const c=P.createController({read:()=>({ready:true,map:{},layer:'STORY',zone:'kair03',time:0,settings:{},viewport:{width:1280,height:720,dpr:1},projection:{},entities:[]}),draw(){},captureVisual:()=>{n++;return[];},overlay(){},notice(){},loadThree:async()=>({})},{requested:'three',requiredThree:true});c.state.three={supported:()=>true,render(){clock.t+=50;},dispose(){}};c.splitR2091?.set({mode:'on'});for(let i=0;i<30;i++)c.frameR2091?.(()=>c.draw());ok('viewR2091 갈고리가 없으면 나누지 않는다',n===30,n);}
{const s=fs.readFileSync(INDEX,'utf8'),f=s.match(/function frame\(stamp\)\{.*\}/)?.[0]||'';
 ok('화면 고리(frame)는 나눠 그리기를 거쳐 draw 를 부른다',/cameraTick\(elapsed\);.{0,160}R2091.{0,120}draw/.test(f));ok('나눠 그리기가 없으면 draw() 를 그대로 부른다',/else draw\(\)/.test(f)||/\?\?draw\(\)/.test(f));
 ok('그림 주인에 어느 몸인지 적는다(내딛기·밀림으로 그리는 자리가 달라도 알아보게)',/owner=\{id:o\?objectId\(o,kind\):kind,kind,x:o\?\.x,y:o\?\.y,bodyR2091:/.test(s));ok('저장 키로 끌 수 있다(storyworld.r2091.split)',s.includes('storyworld.r2091.split'));ok('검사용 브라우저에서는 저장 키로 켤 때만 나눈다',/webdriver/.test(s.slice(s.indexOf('storyworld.r2091.split')-600,s.indexOf('storyworld.r2091.split')+600)));}
let bad=0;for(const c of checks){if(!c.pass)bad++;console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail)));}console.log(`R2091 ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL 검사 자체 오류 '+(e.stack||e));process.exit(1);});
