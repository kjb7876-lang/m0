// R1707 화면 밖 몹은 쉰다(mob-fix-r275.js resting + 엔진 그리기 순서) — CPU 검사(화면 검증 아님).
//  R275 는 화면 밖 몹을 자기 안쪽(엔진·덧씌우기 27겹)에서만 건너뛰었다. 그 뒤에 실린 바깥 약 25겹은 화면 밖 몹마다 매 장면 돌았다
//  (교단 dist06: 46마리 중 32마리, 한 장면 7.3ms). 바깥 겹은 게임 시간으로 이어 가는 상태뿐이라 0.15초에 한 번이면 느린 기기가 이미 겪는 간격과 같다.
//  ① 화면 안·보스·공격 중인 몹은 한 장면도 거르지 않는다 ② 화면 밖 몹은 .15초마다 한 번, 처음 한 번은 바로 ③ 한 장면에 몰리지 않는다 ④ 끄기
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),RT=path.join(R,'runtime-text'),FILE='mob-fix-r275.js',src=fs.readFileSync(process.env.R275||path.join(R,'client-source',FILE),'utf8');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
const engine=fs.readFileSync(process.env.INDEX||path.join(RT,'index.html'),'utf8').split('\n').filter(l=>l.startsWith("draw=function(){ctx.setTransform(dpr,0,0,dpr,0,0);")&&l.includes('const stack='));
const REST=.15,store0={};
function world(store=store0){
 const outer=[],inner=[],c={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,Promise,RegExp,isFinite,console,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}}};c.window=c;vm.createContext(c);
 vm.runInContext(`var time=100,W=1280,H=504,innerWidth=1280,innerHeight=504,dpr=1,booted=true,shake=0,flash=0,settings={},hazards=[],effects=[],projectiles=[],VFX={},zoom=1;
  var ctx={setTransform(){},fillRect(){},save(){},restore(){},translate(){},commands:[]};var player={x:6,y:2,samong:0},room={id:'t',props:[],enemies:[]};
  function groundImage(){} function drawExits(){} function drawObjective(){} function drawProp(){} function drawHazard(){} function drawBurnDeath3(){} function drawProjectile(){} function drawEffect(){} function texture(){} function drawHero(){}
  function project(x,y){return{x:x*100,y:y*100};} function actorHeight(){return 54;} function readyImage(){return null;} function ensureImages(){return Promise.resolve();} var draw,drawEnemy=e=>{__inner.push(e.id);};`,c);
 c.__inner=inner;vm.runInContext(engine[0],c);vm.runInContext(src,c);
 c.__outer=outer;vm.runInContext('{const b=drawEnemy;drawEnemy=function(e,...a){__outer.push(e.id);return b.call(this,e,...a);};}',c);// 뒤에 실린 바깥 겹
 const frame=(dt=1/60)=>{c.time+=dt;outer.length=inner.length=0;c.draw();return outer.slice();};
 const run=(sec,dt=1/60)=>{const n={},peak=[];for(let t=0;t<sec-1e-9;t+=dt){const o=frame(dt);peak.push(o.length);for(const id of o)(n[id]??=[]).push(c.time);}return{n,peak};};
 return{c,frame,run,outer,inner,store,add:(...l)=>{c.room.enemies.push(...l);return l;}};}
const mob=(id,o={})=>({id,hp:5,maxHp:9,x:6,y:2,name:'재 나방',...o}),far=(id,o={})=>mob(id,{x:40,...o});
ok('엔진 그리기 순서 줄을 찾았다',engine.length===1,engine.length);
{const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256])),out=fs.readFileSync(path.join(RT,FILE));
 ok(FILE+' 배포 사본·목록 해시가 원본과 같다',out.toString('utf8')===fs.readFileSync(path.join(R,'client-source',FILE),'utf8')&&man.get(FILE)===crypto.createHash('sha256').update(out).digest('hex'));
 ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1700/r1707-offscreen-rest-cpu-check.cjs'));}
{const w=world(),always=[mob('on'),mob('edge',{x:13.5}),far('boss',{boss:true}),far('mid',{name:'중간보스 · 거미'}),far('persona',{persona:true}),far('atk',{attack:{elapsed:.1}}),far('act',{r61Action:{}}),far('aim',{rangedWindup:.3}),far('dying',{hp:0}),far('gone',{spawnState:'dead'}),far('circle',{r251Circle:true}),far('tower',{r170Tower:true})];
 w.add(...always,far('far'));const {n}=w.run(2);ok('화면 안·여백 안·보스·중간보스·페르소나·공격·조준·죽는 중·시전 원·탑은 한 장면도 거르지 않는다',always.every(e=>n[e.id]?.length===120),Object.fromEntries(Object.entries(n).map(([k,v])=>[k,v.length])));
 ok('일의 양: 화면 밖 보통 몹의 바깥 겹은 2초에 14번까지(예전 120번)',n.far.length<=14&&n.far.length>=12,n.far.length);
 const gap=n.far.slice(1).map((t,i)=>t-n.far[i]);ok('화면 밖 몹도 .15초 + 한 장면 안에는 꼭 한 번 돈다',Math.max(...gap)<=REST+1/60+1e-6,Math.max(...gap));}
{const w=world();w.add(far('a'),far('b'),far('c'));ok('처음 본 장면에는 모두 바로 돈다(방향·자리 기억이 생기게)',w.frame().join()==='a,b,c',w.outer.join());}
{const w=world(),crowd=Array.from({length:45},(_,i)=>far('m'+i));w.add(...crowd);w.frame();const {n,peak}=w.run(3);ok('일의 양: 화면 밖 45마리가 한 장면에 몰리지 않는다(60장면/초에서 12번까지)',Math.max(...peak)<=12,Math.max(...peak));
 ok('45마리 모두 빠짐없이 돈다',crowd.every(e=>n[e.id]?.length>=19),Math.min(...crowd.map(e=>n[e.id]?.length||0)));
 const late=w.run(4,.1).peak.slice(5);w.run(.3,.05);const after=w.run(3).peak;ok('끊긴 장면(0.1초씩)이 이어진 뒤에도 한 장면에 몰리지 않는다',Math.max(...after)<=12,{느림:Math.max(...late),뒤:Math.max(...after)});}
{const w=world(),[e]=w.add(far('slow'));const {n}=w.run(5,.1),gap=n.slow.slice(1).map((t,i)=>t-n.slow[i]);ok('느린 기기(초당 10장면)에서도 .25초 안에 한 번 돈다',Math.max(...gap)<=.25+1e-6,Math.max(...gap));}
{const w=world(),[e]=w.add(far('back'));w.run(1);e.x=13.5;const got=[];for(let i=0;i<30;i++)got.push(w.frame().length);ok('화면 둘레 여백에 들어오는 첫 장면부터 매 장면 돈다',got.every(v=>v===1),got.join(''));
 e.x=40;e.attack={elapsed:0};ok('화면 밖에서 공격을 시작한 장면부터 바로 돈다',w.frame().length===1&&w.frame().length===1);e.attack=null;w.run(.5);e.hp=0;ok('화면 밖에서 죽는 장면도 바로 돈다',w.frame().length===1);}
// 바깥 겹 가운데 몸 흔들림 잡기(R1234)는 지난 .8초의 걸음으로 그릴 자리를 정한다 → 보이기 전에 그 기억이 매 장면 채워져 있어야 옛 판과 같은 자리에 그린다.
{const near={left:{x:-3,y:2},right:{x:15.5,y:2},top:{y:-2.5},bottom:{y:9}},away={left:{x:-4.5,y:2},right:{x:17.5,y:2},top:{y:-4},bottom:{y:11}};
 const w=world();w.add(...Object.entries(near).map(([k,v])=>mob('near-'+k,v)),...Object.entries(away).map(([k,v])=>mob('away-'+k,v)));w.frame();const {n}=w.run(1),O=w.c.__STORYWORLD_MOB_FIX_R275__.offscreen;
 ok('네 방향의 몹이 모두 여백 밖이다(검사 준비)',w.c.room.enemies.every(e=>O(e)));
 ok('화면 여백 바로 바깥(200px 안)의 몹은 미리 매 장면 돈다',Object.keys(near).every(k=>n['near-'+k]?.length===60),Object.fromEntries(Object.keys(near).map(k=>[k,n['near-'+k]?.length])));
 ok('그보다 먼 몹만 쉰다',Object.keys(away).every(k=>n['away-'+k]?.length<=7),Object.fromEntries(Object.keys(away).map(k=>[k,n['away-'+k]?.length])));}
for(const [name,from,v] of [['오른쪽',{x:30,y:2},[-1.5,0]],['왼쪽',{x:-18,y:2},[1.5,0]],['위',{y:-16},[0,1.5]],['아래',{y:20},[0,-1.5]]]){const w=world(),[e]=w.add(mob('come',from));let streak=0,at=null;
 for(let i=0;i<1500&&at===null;i++){e.x+=v[0]/60;e.y+=v[1]/60;const o=w.frame();streak=o.length?streak+1:0;if(w.inner.length)at=streak;}
 ok(name+'에서 다가오는 몹(150px/초)은 엔진이 그리기 1.2초 전부터 매 장면 돈다',at>=72,at);}
{const w=world(),[e]=w.add(far('z'));w.run(1);w.c.time=3;ok('게임 시간이 되감겨도(새 판) 멈춰 있지 않는다',w.run(.4).n.z?.length>=2);
 w.run(1);const t=w.c.time;for(let i=0;i<40;i++)w.frame(0);ok('시간이 멈춘 창에서는 화면 밖 몹이 더 돌지 않는다',w.outer.length===0);e.x=6;ok('멈춘 창에서도 화면 안 몹은 그린다',w.frame(0).length===1&&w.c.time===t);}
{const w=world();w.add(far('far'));w.run(.5);ok('안쪽 겹(엔진)은 예전처럼 화면 밖 몹을 한 번도 그리지 않는다',w.inner.length===0);const s=w.c.__STORYWORLD_MOB_FIX_R275__.inspect().stats;ok('쉰 횟수를 센다',s.rested>0&&s.culled>=30,s);
 for(const [name,v] of [['{"rest":false}',{rest:false}],['{"cull":false}',{rest:true,cull:false}],['{"on":false}',{cull:true,on:false}]]){w.c.__STORYWORLD_MOB_FIX_R275__.set(v);ok('끄기 '+name+' → 매 장면',w.run(1).n.far.length===60);}
 w.c.__STORYWORLD_MOB_FIX_R275__.set({on:true,cull:true,rest:true});ok('다시 켜기',w.run(1).n.far.length<=8);}
{const w=world({'storyworld.hospital-three-pc.maze.v11:r119.perf':JSON.stringify({cull:false})});w.add(far('far'));ok('사용자가 R119 에서 화면 밖 건너뛰기를 끄면 쉬지 않는다',w.run(1).n.far.length===60);}
{const w=world();w.add(mob('a',{x:3}),far('f'),mob('b',{x:9}));w.run(.05);ok('그리는 차례(x+y)는 그대로',w.inner.join()==='a,b',w.inner.join());vm.runInContext('delete window.__STORYWORLD_MOB_FIX_R275__;',w.c);ok('R275 가 없어도 엔진은 모두 그린다',w.frame().join()==='a,b,f',w.outer.join());}
const failed=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.pass||c.detail===undefined?'':' '+JSON.stringify(c.detail)));
console.log('R1707 CPU '+(checks.length-failed.length)+'/'+checks.length);process.exitCode=failed.length?1:0;
