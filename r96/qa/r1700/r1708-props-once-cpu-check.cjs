// R1708 조형물은 한 장면에 한 번만 훑는다(perf-groups-r266.js mainTurn·엔진 그리기 순서·벽 소품) — CPU 검사(화면 검증 아님).
//  R266 이 조형물을 몹보다 먼저 다 그린 뒤, 엔진이 원래 차례에 같은 조형물을 또 불렀다. 그 부름은 바깥 17겹을 지나 R266 에서 돌아오므로 그리는 것이 없었다.
//  또 엔진은 화면 둘레 벽을 장면마다 소품으로 복사해 넣는데(34~84개), 3D 기록기로 그릴 때 벽 소품은 아무것도 그리지 않는다.
//  ① 보통 조형물은 한 번 ② 원래 차례에 정말 그리는 여섯 종류는 예전처럼 두 번 ③ 모르는 새 겹이 원래 차례에 그리면 곧 알아채고 계속 부른다 ④ 기록되는 명령은 그대로
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),RT=path.join(R,'runtime-text'),src=fs.readFileSync(process.env.R266||path.join(R,'client-source','perf-groups-r266.js'),'utf8');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
const html=fs.readFileSync(process.env.INDEX||path.join(RT,'index.html'),'utf8').split('\n');
const engine=html.find(l=>l.startsWith("draw=function(){ctx.setTransform(dpr,0,0,dpr,0,0);")&&l.includes('const stack=')),annex=html.find(l=>l.startsWith(' const drawBase=draw;draw=function(){if(!room?.exploration?.expanded)return drawBase();'));
const at=html.findIndex(l=>l.includes('l=r.exploration.regional55,')&&l.includes('rows=[...l.dress')),regional=at>0?html.slice(at-2,at+3).join('\n'):'';
{const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
 for(const f of ['perf-groups-r266.js','perf-r180.js']){const out=fs.readFileSync(path.join(RT,f));ok(f+' 배포 사본·목록 해시가 원본과 같다',out.equals(fs.readFileSync(path.join(R,'client-source',f)))&&man.get(f)===crypto.createHash('sha256').update(out).digest('hex'));}
 ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1700/r1708-props-once-cpu-check.cjs'));}
function world({r266=true,recorder=true,outer=''}={}){
 const calls=[],c={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,console,localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>0};c.window=c;vm.createContext(c);c.__calls=calls;
 vm.runInContext(`var time=100,W=1280,H=504,dpr=1,booted=true,shake=0,flash=0,settings={},hazards=[],effects=[],projectiles=[],VFX={},zoom=1,log=[];
  var ctx={setTransform(){},fillRect(){},save(){},restore(){},translate(){}${recorder?',commands:log':''}};var put=s=>log.push(s);
  var player={x:6,y:2,samong:0},room={id:'t',props:[],enemies:[]};
  function groundImage(){} function drawExits(){} function drawObjective(){} function drawHazard(){} function drawBurnDeath3(){} function drawProjectile(){} function drawEffect(){} function texture(){} function drawHero(){put('영웅');}
  function drawEnemy(e){put('몹 '+e.id);} function project(x,y){return{x:x*100,y:y*100};} function readyImage(){return null;} function drawProp(p){if(p.visible===false)return;put('몸 '+p.id);} var draw;`,c);
 vm.runInContext(engine,c);if(r266)vm.runInContext(src,c);if(outer)vm.runInContext(outer,c);
 vm.runInContext('{const b=drawProp;drawProp=function(p,...a){__calls.push(p.id);return b.call(this,p,...a);};}',c);
 return{c,calls,frame:()=>{calls.length=0;c.log.length=0;c.time+=1/60;c.draw();return c.log.slice();},count:()=>calls.reduce((n,id)=>(n[id]=(n[id]||0)+1,n),{})};}
const prop=(id,o={})=>({id,x:3,y:3,...o});
// 실제 바깥 겹들이 원래 차례에 그리는 꼴(문 윗대 R413·매듭 R1010·정화 구슬 R600·조각 R511·교만의 방 그림·오르골 R378)
const REAL=`{const b=drawProp;drawProp=function(p,...a){const pre=!!window.__STORYWORLD_PERF_GROUPS_R266__?.prePassing();
 if(p.r1010Knot!=null){put('매듭 '+p.id);return;} if(p.r600CoreProp){if(pre)return;put('구슬 '+p.id);return;} if(p.r511Shard){put('조각 '+p.id);return;} if(p.sinPrideArt){put('방그림 '+p.id);return;}
 if(p.r378Orgel)put('빛 '+p.id);const r=b.call(this,p,...a);if(p.r74Door)put('윗대 '+p.id);return r;};}`;
const SPECIAL=[prop('door',{r74Door:{id:'d'}}),prop('knot',{r1010Knot:0}),prop('core',{r600CoreProp:true}),prop('shard',{r511Shard:true}),prop('pride',{sinPrideArt:{}}),prop('orgel',{r378Orgel:true})];
{const w=world();w.c.room.props.push(prop('a',{x:1}),prop('b',{x:9}),prop('hid',{visible:false}));w.c.room.enemies.push({id:'m',x:2,y:2});
 for(let i=0;i<3;i++)w.frame();const log=w.frame();ok('보통 조형물은 몹·영웅보다 먼저, 한 번만 그린다',log.join()==='몸 a,몸 b,몹 m,영웅',log);ok('일의 양: 보통 조형물의 바깥 겹은 한 장면에 한 번',['a','b','hid'].every(id=>w.count()[id]===1),w.count());}
{const w=world({outer:REAL}),mk=()=>[prop('p1'),...SPECIAL.map(p=>({...p})),prop('p2')];w.c.room.props.push(...mk());const got=[];for(let i=0;i<4;i++)got.push(w.frame().join());
 const want='몸 p1,몸 door,윗대 door,매듭 knot,조각 shard,방그림 pride,빛 orgel,몸 orgel,몸 p2,윗대 door,매듭 knot,구슬 core,조각 shard,방그림 pride,빛 orgel,영웅';
 ok('원래 차례에 그리는 여섯 종류는 첫 장면부터 빠짐없이 두 번 부른다(예전과 같은 명령)',got.every(g=>g===want),got);}
{// 옛 엔진 줄(조형물마다 그냥 drawProp)과 새 줄이 남기는 명령을 무작위 방 40개에서 대조
 const old=engine.replace(/if\(d\.kind==='prop'\)\{.*?\}else if\(d\.kind==='enemy'\)\{.*?\}else if/,"if(d.kind==='prop')drawProp(d.a);else if(d.kind==='enemy')drawEnemy(d.a);else if");let seed=7,bad=null;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let k=0;k<40&&!bad;k++){const props=[],n=3+Math.floor(rnd()*12);for(let i=0;i<n;i++){const o={x:rnd()*12,y:rnd()*9};if(rnd()<.15)o.visible=false;if(rnd()<.05)o.x=NaN;const s=rnd()<.35?SPECIAL[Math.floor(rnd()*SPECIAL.length)]:{};props.push(prop('q'+i,{...s,...o,id:'q'+i}));}if(rnd()<.2)props.push(props[0]);/* 같은 소품이 두 번 */
  const mobs=Array.from({length:4},(_,i)=>({id:'m'+i,x:rnd()*12,y:rnd()*9})),go=line=>{const w=world({outer:REAL});vm.runInContext(line,w.c);vm.runInContext('{const f=draw;draw=function(){return f.apply(this,arguments);};}',w.c);w.c.room.props.push(...props);w.c.room.enemies.push(...mobs);const out=[];for(let f=0;f<5;f++)out.push(w.frame().join());return out;};
  const a=go(old),b=go(engine);if(a.join('|')!==b.join('|'))bad={k,a:a[0],b:b[0]};}
 ok('무작위 방 40개·5장면: 옛 엔진 줄과 남기는 명령이 글자까지 같다',!bad,bad);}
{// 나중에 실릴 모르는 겹: 원래 차례에만 그리고, 조건이 켜져야 그린다
 const w=world({outer:`var glow=false;{const b=drawProp;drawProp=function(p,...a){if(p.newThing&&!window.__STORYWORLD_PERF_GROUPS_R266__.prePassing()&&glow)put('새것 '+p.id);return b.call(this,p,...a);};}`});
 w.c.room.props.push(prop('n1',{newThing:true}),prop('n2',{newThing:true}),prop('p'));for(let i=0;i<50;i++)w.frame();w.c.glow=true;let first=-1;for(let i=0;i<60&&first<0;i++)if(w.frame().includes('새것 n1'))first=i;
 ok('모르는 겹이 원래 차례에 그리기 시작하면 32장면 안에 알아챈다',first>=0&&first<32,first);for(let i=0;i<32;i++)w.frame();let miss=0;for(let i=0;i<100;i++){const g=w.frame();if(!g.includes('새것 n1')||!g.includes('새것 n2'))miss++;}ok('알아챈 뒤에는 한 장면도 거르지 않는다',miss===0,miss);
 w.frame();ok('그동안에도 보통 조형물은 한 번',w.count().p<=2);let extra=0;for(let i=0;i<320;i++){w.frame();extra+=w.count().p-1;}ok('일의 양: 알아채려고 더 부르는 것은 32장면에 한 번뿐',extra<=10,extra);}
{const w=world();for(let i=0;i<64;i++)w.c.room.props.push(prop('c'+i));w.frame();let peak=0;for(let i=0;i<96;i++){w.frame();peak=Math.max(peak,w.calls.length-64);}ok('확인하는 부름이 한 장면에 몰리지 않는다(64개에서 4번까지)',peak<=4,peak);}
{const w=world();w.c.room.props.push(prop('a'));vm.runInContext("window.__STORYWORLD_PERF_GROUPS_R266__.actorsOnTop(false)",w.c);w.c.room.enemies.push({id:'back',x:1,y:1},{id:'front',x:5,y:5});ok("'배우 먼저'를 끄면 예전처럼 깊이 차례에 그린다",w.frame().join()==='몹 back,몸 a,영웅,몹 front'&&w.frame().join()==='몹 back,몸 a,영웅,몹 front',w.c.log);}
{const w=world({recorder:false});w.c.room.props.push(prop('a'));w.frame();w.frame();ok('그린 것을 셀 수 없는 2D 화면에서는 예전처럼 두 번 부른다',w.count().a===2,w.count());}
{const w=world({r266:false});w.c.room.props.push(prop('a'));ok('R266 이 없어도 엔진은 조형물을 그린다',w.frame().join()==='몸 a,영웅');}
{const w=world();w.c.room.props.push(prop('a'));w.frame();w.frame();w.c.log.length=0;w.c.drawProp(w.c.room.props[0]);ok('장면이 끝난 뒤 따로 부르면(R412 몸 재기) 예전처럼 그린다',w.c.log.join()==='몸 a',w.c.log);
 const base=w.c.drawObjective;w.c.drawObjective=function(){base();w.c.room.props.push(prop('late'));};const log=w.frame();ok('먼저 그린 뒤에 늘어난 조형물은 원래 차례에 그린다',log.filter(s=>s==='몸 late').length===1,log);}
// ---- 벽 소품 ----
ok('벽을 소품으로 넣는 엔진 줄 둘을 찾았다',!!annex&&/l\.visualWalls/.test(regional),{annex:!!annex,regional:regional.slice(0,80)});
{const make=({rec=true,hair=false,r180=true,id='dist06'}={})=>{const c={Math,Object,Array};c.window=c;vm.createContext(c);vm.runInContext(`class DrawCommands{} var api={DrawCommands},ctx=${rec}?new DrawCommands():{},W=1280,H=504,TILE=34,seen=null,asset='a.png';function project(x,y){return{x:x*10,y:y*10};}var enabled=()=>true;
   var walls=[{id:'w1',annex:true,x:5,y:5,height:2},{id:'w2',annex:true,x:900,y:5,height:2},{id:'core',x:5,y:5,height:2}],props=[{id:'p'}],room={id:'${id}',props,exploration:{expanded:true,walls,regional55:{dress:[{id:'dress',x:5,y:5}],visualWalls:[{id:'vw',x:5,y:5,height:2}],arches:[{id:'arch',x:5,y:5,height:2}]}}};var draw=()=>{seen=room.props.map(p=>p.id);};${r180?`window.__STORYWORLD_PERF_R180__={hairlines:()=>${hair}};`:''}`,c);return c;};
 const run=(line,o)=>{const c=make(o);vm.runInContext('{'+line+'}',c);c.draw();return{seen:[...c.seen].join(),back:c.room.props===c.props&&c.props.length===1};};
 const reg=regional.slice(regional.indexOf(' const drawBase=draw;draw='));
 ok('3D 기록기로 그릴 때는 벽을 소품으로 복사하지 않는다',run(annex,{}).seen==='p',run(annex,{}));ok('2D 화면(Legacy)에서는 예전처럼 화면 둘레 벽만 넣는다',run(annex,{rec:false}).seen==='p,w1');ok('벽 윗면 실선을 켠 설정(R180 wallHairlines)·R180 이 없을 때는 예전처럼 넣는다',run(annex,{hair:true}).seen==='p,w1'&&run(annex,{r180:false}).seen==='p,w1');
 ok('지역 벽·아치: 3D 기록기에서는 장식(dress)만 넣는다',run(reg,{}).seen==='p,dress',run(reg,{}).seen);ok('지역 벽·아치: 2D 화면·실선 설정에서는 예전처럼',run(reg,{rec:false}).seen==='p,dress,vw,arch'&&run(reg,{hair:true}).seen==='p,dress,vw,arch',run(reg,{rec:false}).seen);
 ok('그린 뒤 방의 소품 목록은 그대로 돌아온다',[annex,reg].every(l=>[{},{rec:false}].every(o=>run(l,o).back)));}
{const c={Math,Object,JSON,localStorage:{getItem:()=>null,setItem(){}},WeakMap,WeakSet,Map,Set,String,Number,Array};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(R,'client-source','perf-r180.js'),'utf8'),c);const P=c.__STORYWORLD_PERF_R180__;
 ok('R180 이 벽 윗면 실선 설정을 알려 준다',P?.hairlines?.()===false&&(P.set({wallHairlines:true}),P.hairlines()===true));}
const failed=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.pass||c.detail===undefined?'':' '+JSON.stringify(c.detail)));
console.log('R1708 CPU '+(checks.length-failed.length)+'/'+checks.length);process.exitCode=failed.length?1:0;
