// R2062 EGO: 등 뒤 광륜이 새 3D 몸(R1600)의 두건 앞으로 나와 머리를 뿌옇게 덮던 것.
//  R1048 은 2D 그림의 방향이 위쪽(n·ne·nw)이면 광륜을 몸 '앞'에 그린다. 새 3D 몸에서는 검은 두건이 회색으로 떴고, W 로 도는 동안에는 2D 방향만 위로 돌아
//  3D 몸은 이미 앞을 보는데도 얼굴 위에 빛살이 겹쳤다 → 새 3D 몸이 서 있을 때는 늘 몸 뒤에 둔다. 2D EGO·예전 3D 몸·배치한 EGO 는 예전 그대로다.
//  R2061_SRC=고치기 전 파일 폴더를 주면 그 파일로 잰다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),OLD=process.env.R2061_SRC;
const src=f=>{const o=OLD&&path.join(OLD,f);return fs.readFileSync(o&&fs.existsSync(o)?o:path.join(R,'client-source',f),'utf8');};
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,300)));};
const HW='assets/r283/hwando/r271/walk-e.webp',BP='assets/directions-v314rc5/hwando-walk-atlas.png';
function world({body='new',ego=true,neck={x:1.5,y:-52}}={}){
 const box={console,URL,WeakSet,WeakMap,Set,Map,Math,Number,String,Array,Object,JSON,RegExp,Date,Infinity,NaN,Symbol,isNaN,document:{baseURI:'https://x.test/m0/',querySelectorAll:()=>[]},setInterval(){},setTimeout(){},time:10,
  localStorage:{getItem:()=>null,setItem(){}},player:{hero:'hwando',id:2,hp:100,x:60,y:66,direction:'right'},room:{enemies:[]},ctx:{commands:[]},actorHeight:()=>64,project:(x,y)=>({x:480+(x-y)*48,y:270+(x+y-126)*24}),readyImage:p=>({image:{naturalWidth:2560,naturalHeight:256,src:p}}),addImage(){}};
 box.performance={now:()=>box.time*1000};box.window=box;vm.createContext(box);const go=s=>vm.runInContext(s,box);
 box.__STORYWORLD_EGO_SOVEREIGN_R1046__={formActive:()=>ego,inspect:()=>({})};const st=box.state={at:0,da:0,hu:0,mv:0};box.__STORYWORLD_HERO_MOTION_R895__={sample:()=>({...st})};
 // 새 3D 몸이 서 있으면 R1600 이 목 자리를 준다. 예전 3D 몸과 2D EGO 는 없다
 box.shown=body==='new';box.neck=neck;box.__STORYWORLD_HERO_R1600__={ownHero:id=>box.shown&&id==='ego',nape:()=>box.shown?box.neck:null};
 box.drawHero=function(){const p=box.player,q=box.project(p.x,p.y),o={kind:'hero',id:'hero:'+p.id,x:p.x,y:p.y,bodyPath:BP,alive:true,...(p.r720Ally?{r720Ally:true}:{})};box.ctx.commands.push({kind:'image',key:o.id+':12',sourcePath:'https://x.test/m0/'+HW,owner:o,points:[[q.x-30,q.y-66],[q.x+30,q.y-66],[q.x+30,q.y],[q.x-30,q.y]],sourceRect:[0,0,192,256],style:{globalAlpha:1},spatialRole:null,order:box.ctx.commands.length});};
 go(src('ego-motion-r1048-sheets.js'));go(src('ego-motion-r1048.js'));
 // 한 장면을 그리고 광륜이 몸의 앞(+1)·뒤(-1)·없음(0) 가운데 어디인지 잰다. 렌더러는 order 로 줄을 세운다
 box.frame=(dt=1/60)=>{box.time+=dt;box.ctx.commands=[];box.drawHero();const C=box.ctx.commands,h=C.find(c=>/:r1048h$/.test(c.key)),b=C.filter(c=>typeof c.r1048==='string'&&c.r1048!=='fx'&&!/:r1048[fg]/.test(c.key))[0];
  return h&&b?{side:Math.sign(h.order-b.order),dir:(b.sourcePath.match(/-(\w+)\.webp$/)||[])[1],a:+h.style.globalAlpha.toFixed(3),x:(h.points[0][0]+h.points[1][0])/2,y:(h.points[0][1]+h.points[2][1])/2,op:h.style.globalCompositeOperation}:{side:0};};
 return box;}
// 여덟 방향으로 달리기. 격자 (dx,dy) → 화면 방향
const D={s:[1,1],se:[1,0],e:[1,-1],ne:[0,-1],n:[-1,-1],nw:[-1,0],w:[-1,1],sw:[0,1]};
const run=(w,d,k=24,dt=1/60)=>{const out=[];w.state.mv=1;for(let i=0;i<k;i++){w.player.x+=D[d][0]*6.4*dt/Math.hypot(...D[d]);w.player.y+=D[d][1]*6.4*dt/Math.hypot(...D[d]);out.push(w.frame(dt));}w.state.mv=0;return out;};
const last=(r,k=10)=>r.slice(-k);
for(const d of Object.keys(D)){const r=last(run(world(),d));ok(r.every(f=>f.dir===d&&f.side===-1),`새 3D 몸: ${d} 로 달릴 때 광륜은 몸 뒤`,{방향:r[9].dir,자리:r.map(f=>f.side).join('')});}
{const w=world(),bad2=[];for(const fps of [20,30,60,144])for(const d of ['n','ne','nw']){const r=run(w,d,Math.round(fps*.5),1/fps);if(r.some(f=>f.side!==-1))bad2.push(fps+':'+d);}ok(!bad2.length,'새 3D 몸: 20·30·60·144fps 모두 위로 달려도 한 장면도 앞으로 나오지 않음',bad2);}
{const w=world();w.room.enemies=[{x:58,y:64,hp:9}];const r=[];for(let i=0;i<20;i++)r.push(w.frame());ok(r.every(f=>f.side===-1),'새 3D 몸: 위쪽 적을 보고 서 있을 때도 몸 뒤',{방향:r[19].dir});
 // 도는 동안: 2D 방향이 여덟 쪽을 다 거친다
 const q=[];for(let i=0;i<96;i++){const a=i/96*Math.PI*2;w.room.enemies=[{x:60+Math.cos(a),y:66+Math.sin(a),hp:9}];q.push(w.frame());}
 ok(new Set(q.map(f=>f.dir)).size>=6&&q.every(f=>f.side===-1),'새 3D 몸: 보는 쪽이 한 바퀴 도는 동안 두건 앞으로 나오지 않음',{본방향:new Set(q.map(f=>f.dir)).size,앞:q.filter(f=>f.side===1).length});
 ok(q.every(f=>f.a===q[0].a),'새 3D 몸: 도는 동안 빛의 진하기가 바뀌지 않음',[...new Set(q.map(f=>f.a))]);}
{const w=world(),r=last(run(w,'n')),b=last(run(w,'s'));ok(r.every(f=>f.op==='lighter')&&r[9].a===b[9].a&&r[9].a>.5,'새 3D 몸: 앞을 볼 때와 같은 빛(더하기, 같은 진하기)',{위:r[9].a,아래:b[9].a});}
// 예전 그대로여야 하는 것
for(const [nm,o] of [['2D EGO·예전 3D 몸',{body:'old'}]])for(const d of Object.keys(D)){const back=['n','ne','nw'].includes(d),r=last(run(world(o),d));ok(r.every(f=>f.dir===d&&f.side===(back?1:-1)&&f.a===(back?.5:.85)),`회귀: ${nm} ${d} — ${back?'몸 앞 옅게':'몸 뒤'}`,{자리:r[9].side,진하기:r[9].a});}
{const w=world();w.player.r720Ally=true;w.player.direction='up';const r=last(run(w,'n'));ok(r.every(f=>f.side===1&&f.a===.5),'회귀: 배치한 2D EGO 는 조종 영웅의 새 몸이 서 있어도 제 규칙대로',{자리:r[9].side,진하기:r[9].a});}
{const w=world(),a=last(run(w,'n'));w.shown=false;const b=last(run(w,'n'));w.shown=true;const c=last(run(w,'n'));ok(a[9].side===-1&&b[9].side===1&&c[9].side===-1,'경계: 새 몸이 꺼졌다 켜지면 그 장면부터 규칙이 따라감',[a[9].side,b[9].side,c[9].side]);}
{const w=world({neck:{x:NaN,y:NaN}});let e=null,r=[];try{r=run(w,'n');}catch(x){e=String(x);}ok(!e&&r.every(f=>Number.isFinite(f.x+f.y)),'경계: 목 자리 값이 이상해도 멈추지 않고 제자리에 그림',e||{y:r[5].y});}
{const w=world({ego:false}),r=last(run(w,'n'));ok(r.every(f=>f.side===0),'회귀: 환도에게는 광륜이 없음',r[9]);}
console.log(JSON.stringify({n,fail:bad}));process.exitCode=bad?1:0;
