// R1686 길을 못 받은 적부터 길을 준다 — 화면 없이 도는 검사.
//  엔진(index.html moveAI3 1113, R74 길 찾기 몫 12744)의 규칙을 그대로 옮긴 작은 엔진: 0.25초에 둘까지만 길을 찾고, 몫이 다하면 빈 길을 받아 벽으로 곧장 민다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),F=path.join(R,'client-source','path-fair-r1686.js'),read=f=>fs.readFileSync(f,'utf8');
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
function world({n=14,mod=true,store={},open=[]}={}){const S=new Map(Object.entries(store)),w={console,Math,JSON,Map,WeakMap,Set,Number,window:{},localStorage:{getItem:k=>S.get(k)??null,setItem:(k,v)=>S.set(k,v)}};vm.createContext(w);
 vm.runInContext(`var time=0,room={enemies:[]},pathActor=null,pathAt=0,pathBudget=0,found=0,deferred=0;const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),OPEN=new Set(${JSON.stringify(open)});
  var findPath=function(e,g){if(time>=pathAt){pathAt=time+.25;pathBudget=2;}if(pathBudget<=0){pathActor.navAt=time-.4;deferred++;return pathActor.nav||[];}pathBudget--;found++;return[{x:e.x+30,y:e.y},{x:g.x,y:g.y}];};
  var moveAI3=function(e,goal,dt){pathActor=e;if(!OPEN.has(e.id)){if(time-e.navAt>.55){e.nav=findPath(e,goal);e.navAt=time;}if(e.nav.length){goal=e.nav[0];}}e.bare=OPEN.has(e.id)||e.nav.length?0:(e.bare||0)+dt;e.worst=Math.max(e.worst||0,e.bare);e.goal=goal;return e.id;};
  for(let i=0;i<${n};i++)room.enemies.push({id:i,x:i,y:0,hp:10,nav:[],navAt:-9});`,w);
 if(mod)vm.runInContext(read(F),w);const go=(s,each)=>{for(let i=0;i<Math.round(s*30);i++){vm.runInContext('time+=1/30;for(const e of room.enemies)moveAI3(e,{x:e.x,y:9},1/30);',w);each&&each();}};return{w,go,L:()=>vm.runInContext('room.enemies',w),v:s=>vm.runInContext(s,w),S};}
{const w=world({mod:false});w.go(8);const m=Math.max(...w.L().map(e=>e.worst));ok('고치기 전 규칙에서는 몇몇이 끝내 길을 받지 못한다(검사가 재는지)',m>6,m);}
ok('파일이 있다',fs.existsSync(F));if(!fs.existsSync(F)){console.log('R1686 CPU 1/2');process.exit(1);}
{const w=world();w.go(8);const m=Math.max(...w.L().map(e=>e.worst));ok('열넷이 한꺼번에 돌아가도 모두 2.2초 안에 길을 받는다',m<=2.2,m);ok('엔진이 정한 길 찾기 몫(0.25초에 둘)을 넘지 않는다(렉)',w.v('found')<=8/.25*2+2,w.v('found'));}
{const w=world({n:2});const a=world({n:2,mod:false});w.go(5);a.go(5);ok('몫이 넉넉하면 예전과 똑같다',w.v('found')===a.v('found')&&w.v('deferred')===a.v('deferred')&&JSON.stringify(w.L())===JSON.stringify(a.L()));}
{const w=world({n:14});let old=0;const seen=new Map();w.go(10,()=>{const t=w.v('time');for(const e of w.L()){const k=e.nav[0];if(seen.get(e.id)?.k!==k)seen.set(e.id,{k,t});else if(k)old=Math.max(old,t-seen.get(e.id).t);}});ok('이미 길이 있는 적도 4초 안에는 새 길을 받는다',old<=4,old);}
{const w=world({n:14,open:[0,1,2,3,4,5,6,7,8,9]});w.go(4);ok('앞이 트인 적은 상관없다',Math.max(...w.L().map(e=>e.worst))<=1&&w.L().slice(0,10).every(e=>e.nav.length===0));}
{const w=world();ok('돌려주는 값을 그대로 잇는다',w.v('moveAI3(room.enemies[3],{x:1,y:1},.03)')===3);w.v('time=50');w.go(1);w.v('time=0');w.go(4);w.v('room.enemies.push({id:99,x:0,y:0,hp:1})');let threw=false;try{w.go(.2);}catch(_){threw=true;}ok('시간이 되감겨도 이어진다',w.w.window.__STORYWORLD_PATH_FAIR_R1686__.inspect().stats.errors===0);}
{const w=world({store:{'storyworld.r1686.pathfair':'{"on":false}'}});w.go(8);ok('끄면 예전 규칙이다',Math.max(...w.L().map(e=>e.worst))>6);}
{const H=read(path.join(R,'runtime-text','index.html'));ok('게임에 실려 있다',H.includes('<script src="./path-fair-r1686.js"></script>')&&read(path.join(R,'..','scripts','verify-r96-public.py')).includes("'path-fair-r1686.js'")&&/r1686-cpu-check\.cjs/.test(read(path.join(R,'..','.github','workflows','pages.yml'))));
 ok('엔진의 몫 규칙이 그대로다(바뀌면 이 고침을 다시 볼 것)',H.includes('pathActor.navAt=time-.4;metrics.pathDeferred++;return pathActor.nav||[];')&&H.includes('if(time-e.navAt>.55){e.nav=findPath(e,goal,room,r);e.navAt=time;}'));}
const bad=checks.filter(c=>!c.p).length;console.log(`R1686 CPU ${checks.length-bad}/${checks.length}`);process.exit(bad?1:0);
