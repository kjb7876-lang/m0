// R1799 중독의 폐허핵(ep1a10) 새 3D CPU 검사.
//  ① 판정: 켬이면 새 모델 하나만(옛 r1329:addictionCore 과 겹치지 않음). 끔·자동 검사·보스·다른 몹은 예전 그대로.
//  ② 눈높이·닿는 순간·바깥 테·돌려세우기 표에 이 몹이 들어 있고 R1791·R1792 의 값은 그대로.
//  ③ GLB: 뼈대, 동작 다섯, 크기, 삼각형, 투명 조각 없음, 떠 있음, 분화구가 앞에 오목하게, 물러났다가 닿는 순간 앞으로 부딪음, 공격 때 건물이 벌어짐, 쓰러지면 바닥에 내려앉고 떠다니던 집도 바닥에, 늘어남(R1339 기준).
//  실제 파일을 vm 에서 돌린다(R1791 과 같은 무대). 화면은 따로(헤드리스), GPU 실기기는 미검증.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert'),cp=require('child_process');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/',KEY='storyworld.r1396.mob3d';
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;},near=(a,b,m,e=1e-6)=>ok(Math.abs(a-b)<=e,m+' '+a+' ≈ '+b);
const OVER=['mob-3d-r1312.js','mob-3d-r1315.js','mob-3d-r1316.js','mob-3d-r1317.js','mob-3d-r1322.js','mob-3d-r1322c.js','mob-3d-r1329.js','mob-3d-r1330.js','mob-3d-r1338.js','mob-3d-r1343.js','mob-3d-r1382.js','mob-3d-hf-r1410.js'];
const settle=()=>new Promise(r=>setTimeout(r,0)),room0=(id,x={})=>({id,layer:'STORY',enemies:[],...x}),surv=()=>({roster:{normal:[],boss:null,mid:null}});
function world({mode='on',room,webdriver=false}){
 const store=mode?{[KEY]:mode}:{},raf=[],win={__STORYWORLD_SURVIVAL_WINGS_R1430__:{duelSide:()=>null}};
 const three={scene:{add(){}},T:{Vector3:class{}},projection:{height:720},camera:null,commands:{render(){}}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three}}};
 const ctx={window:win,navigator:{webdriver},location:{search:''},room,player:{x:0,y:0},time:1,settings:{lowFx:false},matchMedia:()=>({matches:false}),console,performance:{now:()=>1},requestAnimationFrame:f=>{raf.push(f);return 1;},setInterval:()=>({unref(){}}),setTimeout,
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},fetch:()=>new Promise(()=>{}),URL,WeakSet,WeakMap};
 vm.createContext(ctx);for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js',...OVER])vm.runInContext(fs.readFileSync(CS+f,'utf8'),ctx,{filename:f});
 return {win,draw(e,src){room.enemies.push(e);raf.splice(0).forEach(g=>g());three.commands.render([{kind:'image',key:'k'+e.id,sourcePath:src,owner:{kind:'enemy',id:'enemy:'+e.id,x:0,y:0,boss:!!e.boss,alive:true},style:{globalAlpha:1},order:1}]);},gone(e,src){room.enemies.splice(room.enemies.indexOf(e),1);three.commands.render([{kind:'image',key:'k'+e.id,sourcePath:src,owner:{kind:'enemy',id:'enemy:'+e.id,x:0,y:0,boss:!!e.boss,alive:false},style:{globalAlpha:1},order:1}]);}};}
// 오버레이가 '이 몸은 내 것'이라며 지정표에 묻는 순간을 적는다
async function run(o,e,src){const w=world(o),D=w.win.__STORYWORLD_MOB_DIM_R1385__,asked=[];w.win.__STORYWORLD_MOB_DIM_R1385__={...D,use:(t,k,b)=>{const v=D.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};asked.length=0;w.draw({id:'t1',hp:9,...e},src);await settle();
 const N=w.win.__STORYWORLD_MOB3D_R1410__;return {old:asked.filter(x=>x==='r1329:addictionCore').length,egg:asked.filter(x=>x==='r1410:eggKeeper').length,neu:N.inspect().stats.loads,kind:N.kindOf('t1'),api:N};}
const GLB='assets/r1799/ep1a10-addiction-ruin-core.glb',OLD='assets/r1329/SW-R1329-08_addiction-ruin-core.glb',ART='assets/r1395/057-ep1a10-addiction-ruin-core/walk_side6.webp',R380='assets/r1029/float/addiction-ruin-core.webp',NAME='중독의 폐허핵';
(async()=>{
const home=x=>room0('ep1a10',x);
// ① 판정
for(const [label,name,src] of [['새 원화',NAME,ART],['예전 그림',NAME,R380],['외곽선 구운 그림',NAME,'r409:o:1'],['짙은 형상',NAME+' · 짙은 형상',ART],['증원',NAME+' 증원',ART],['우두머리',NAME+' 우두머리',R380],['중간보스 표시','중간보스 · '+NAME,R380]]){const q=await run({room:home()},{name},src);eq(q.kind,'ruinCore',label+' 종류');eq(q.neu,1,label+' 새 모델');eq(q.old,0,label+' 옛 모델과 겹치지 않음');}
{const q=await run({mode:'off',room:home()},{name:NAME},R380);eq(q.old+q.neu,0,'끔 2D 그대로');}
{const q=await run({mode:null,webdriver:true,room:home()},{name:NAME},R380);eq(q.neu,0,'자동 검사 기준 화면은 새 모델 없음');}
{const q=await run({room:home()},{name:NAME,boss:true},R380);eq(q.neu,0,'경계 보스 표시');}
{const q=await run({room:home({survivalR600:surv()})},{name:NAME},R380);eq(q.neu,1,'무한생존 켬');eq(q.old,0,'무한생존 겹침 없음');}
for(const name of ['폐허핵','중독의 폐허','부정의 잔영','약을 갈망하는 자']){const q=await run({room:home()},{name},'assets/m/other.webp');const own=require('../mob3d/names.cjs').get(name);eq(q.old+q.neu,own?1:0,'회귀 다른 이름 '+name);if(own)eq(q.kind,own,'회귀 다른 이름은 자기 모델 '+name);}
{const q=await run({room:home()},{name:'재 나방'},'assets/r1395/048-dist01-ash-moth-1/walk_side6.webp');eq(q.kind,'ashMoth','회귀 R1792');eq(q.neu,1,'회귀 R1792 하나만');}
{const q=await run({room:home()},{name:'보랏빛 알집지기'},'assets/r1395/049-dist01-violet-eggnest-keeper/walk_side6.webp');eq(q.kind,'eggKeeper','회귀 R1793');eq(q.neu,1,'회귀 R1793 하나만');}
{const q=await run({room:room0('dist01')},{name:'기억 운반거미'},'assets/r1452/03-memory-carrier-spider/walk_side6.webp');eq(q.kind,'memoryCarrier','회귀 R1794');eq(q.neu,1,'회귀 R1794 하나만');}
{const q=await run({room:room0('dist02')},{name:'늪의 염소머리 악마'},'assets/r1395/050-dist02-swamp-ram-demon/walk_side6.webp');eq(q.kind,'ramDemon','회귀 R1795');eq(q.neu,1,'회귀 R1795 하나만');}
{const q=await run({room:room0('dist03')},{name:'피냄새 추적자'},'assets/r1395/052-dist03-scent-tracker/walk_side6.webp');eq(q.kind,'scentTracker','회귀 R1796');eq(q.neu,1,'회귀 R1796 하나만');}
{const q=await run({room:room0('dist00')},{name:'뿌리 추적자'},'assets/r1395/047-dist00-root-tracker/walk_side6.webp');eq(q.kind,'rootTracker','회귀 R1791');eq(q.neu,1,'회귀 R1791 하나만');}
{const q=await run({room:room0('ep1a09')},{name:'갈망의 약병핵'},'assets/r1395/055-ep1a09-vial-core/walk_side6.webp');eq(q.kind,'vialCarrier','회귀 R1798');eq(q.neu,1,'회귀 R1798 하나만');}
{const q=await run({room:room0('ep1a09')},{name:'주사실 감시환각'},'assets/r1395/054-ep1a09-injection-room-watcher/walk_side6.webp');eq(q.kind,'clothWatcher','회귀 R1797');eq(q.neu,1,'회귀 R1797 하나만');}
// ①-2 쓰러지는 동안: 몹이 방 목록에서 빠져 이름을 못 찾아도 옛 모델로 바뀌지 않는다
for(const src of [ART,R380,'r409:o:1']){const w=world({room:home()}),D=w.win.__STORYWORLD_MOB_DIM_R1385__,asked=[],e={id:'t1',hp:9,name:NAME};w.win.__STORYWORLD_MOB_DIM_R1385__={...D,use:(t,k,b)=>{const v=D.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};w.draw(e,src);await settle();asked.length=0;w.gone(e,src);
 eq(asked.filter(x=>x==='r1329:addictionCore').length,0,'쓰러질 때 옛 모델로 바뀌지 않음 '+src);ok(asked.includes('r1410:ruinCore'),'쓰러질 때도 새 모델 '+src);}
// ② 표
{const A=(await run({room:home()},{name:NAME},ART)).api,s=A.shells('ruinCore'),r=A.shells('rootTracker');eq(JSON.stringify(s),JSON.stringify(r),'R1791 과 같은 테');
 const src=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');
 ok(src.includes("ruinCore=['"+GLB+"',/(?!)/,'"+NAME+"',false]")&&/ruinCore=\/057-ep1a10-addiction-ruin-core\//.test(src),'표와 크기 재기');ok(/STRIKE\.ruinCore=\.5;/.test(src)&&/EYE\.ruinCore=1[0-8];/.test(src),'닿는 순간·눈높이 표');
 ok(/const EYE=\{rootTracker:18\}/.test(src)&&/const STRIKE=\{rootTracker:\.5\}/.test(src)&&/EYE\.ashMoth=12;/.test(src)&&/EYE\.eggKeeper=12;/.test(src)&&/TURN=\{eggKeeper:28\}/.test(src)&&/EYE\.memoryCarrier=14;/.test(src)&&/TURN\.memoryCarrier=28;/.test(src)&&/EYE\.ramDemon=12;/.test(src)&&/TURN\.ramDemon=28;/.test(src)&&/EYE\.scentTracker=12;/.test(src)&&/TURN\.scentTracker=14;/.test(src)&&/EYE\.clothWatcher=12;/.test(src)&&/TURN\.clothWatcher=35;/.test(src)&&/EYE\.vialCarrier=12;/.test(src)&&/TURN\.vialCarrier=30;/.test(src),'회귀 R1791~R1798 값');
 // 돌려세우기: 원화의 옆 그림은 분화구가 우리 쪽으로 돌아서 있다. 앞·뒤에서는 0, 옆에서 가장 크고, 늘 카메라 쪽으로, 이어지게.
 const C=Math.PI/4,D=Math.PI/180,T=A.turn;ok(typeof T==='function','turn 있음');near(T('ruinCore',C),0,'앞에서 그대로');near(T('ruinCore',C+Math.PI),0,'뒤에서 그대로',1e-6);const a=T('ruinCore',C+Math.PI/2),b=T('ruinCore',C-Math.PI/2);near(a,-b,'왼오른 대칭');ok(a<-14*D&&a>-36*D,'옆에서 카메라 쪽으로 '+(a/D).toFixed(1));
 near(T('ruinCore',C+Math.PI/2+Math.PI*4),a,'몇 바퀴 돌아도 같음');for(let y=-7;y<7;y+=.05){const d=T('ruinCore',y+.05)-T('ruinCore',y);ok(Math.abs(d)<.05,'뚝 끊기지 않음 '+y.toFixed(2));}
 for(const k of ['rootTracker','ashMoth','networkChorus','없는것'])eq(T(k,1.9),0,'회귀 다른 몹은 돌리지 않음 '+k);eq(T('ruinCore',NaN),0,'깨진 방향');}
// ③ 파일
for(const f of [OLD,ART,R380])ok(fs.existsSync(RT+f),'원본 보존 '+f);
for(const f of ['mob-3d-hf-r1410.js','mob3d-master-r1396.js','mob-3d-r1329.js'])eq(fs.readFileSync(CS+f,'utf8'),fs.readFileSync(RT+f,'utf8'),'사본 같음 '+f);
ok(fs.existsSync(RT+GLB),'새 GLB 있음 '+GLB);const b=fs.readFileSync(RT+GLB);ok(b.length<=1.2e6,'1.2MB 이하 '+b.length);const j=JSON.parse(b.slice(20,20+b.readUInt32LE(12)).toString('utf8')),nm=a=>a.name.split('_')[0];
eq(j.skins.length,1,'뼈대 하나');eq((j.animations||[]).map(nm).sort().join(),'Attack,Death,Hit,Idle,Walk','동작 다섯');
const dur=Object.fromEntries(j.animations.map(a=>[nm(a),Math.max(...a.samplers.map(s=>j.accessors[s.input].max[0]))]));near(dur.Attack,1,'공격 1초',.01);ok(dur.Death<=1.7&&dur.Hit<=.5&&dur.Walk<=1.6,'동작 길이 '+JSON.stringify(dur));
const tri=j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0);ok(tri>=4000&&tri<=30000,'삼각형 '+tri);ok(j.materials.every(m=>(m.alphaMode||'OPAQUE')==='OPAQUE'),'투명 조각 없음');
const {pathToFileURL}=require('url'),imp=p=>import(pathToFileURL(RT+p).href);const {MeshoptDecoder}=await imp('vendor/three/examples/jsm/libs/meshopt_decoder.module.js');await MeshoptDecoder.ready;
const M=await require('../r1792/skin.cjs').open(b,MeshoptDecoder);
const range=(clip,f,n=20)=>{let v=[];for(let i=0;i<=n;i++)v.push(f(M.pose(clip,dur[clip]*i/n)));return v;},mm=(P,a,g=()=>true)=>{let lo=1e9,hi=-1e9;for(const p of P)if(g(p)){lo=Math.min(lo,p[a]);hi=Math.max(hi,p[a]);}return [lo,hi];};
const rest=M.pose('Idle',0),H=mm(rest,1)[1]-mm(rest,1)[0];ok(H>1.6&&H<2.0,'키 '+H.toFixed(2));
const mean=(P,a)=>P.reduce((q,p)=>q+p[a],0)/P.length,wide=P=>{const w=mm(P,0,p=>p[1]>mean(P,1));return w[1]-w[0];};
// 분화구: 가운데 앞이 둘레보다 뒤로 들어감(오목함)
{const mid=mm(rest,2,p=>Math.abs(p[0])<.09&&Math.abs(p[1]-.985)<.09)[1],lip=mm(rest,2,p=>Math.hypot(p[0],p[1]-.985)>.32&&Math.hypot(p[0],p[1]-.985)<.45)[1];ok(lip-mid>.2,'분화구가 오목함 '+(lip-mid).toFixed(2));ok(mm(rest,0,p=>p[1]<.2)[1]<.16&&mm(rest,0,p=>p[1]>.7&&p[1]<1.2)[1]>.45,'아래로 뾰족하게 모임');}
for(const c of ['Idle','Walk','Attack','Hit'])for(const lo of range(c,P=>mm(P,1)[0]))ok(lo>-.012,'바닥을 뚫지 않음 '+c+' '+lo.toFixed(3));
{const y=range('Idle',P=>mean(P,1));ok(Math.max(...y)-Math.min(...y)>.03,'서 있을 때도 오르내림 '+(Math.max(...y)-Math.min(...y)).toFixed(3));}
{const z=range('Attack',P=>mean(P,2)),w=range('Attack',wide),k=z.indexOf(Math.max(...z));ok(k>=10&&k<=12,'가장 앞으로 나가는 순간 '+k/20);ok(z[10]-Math.min(...z.slice(4,9))>.3,'물러났다가 부딪음 '+(z[10]-Math.min(...z.slice(4,9))).toFixed(2));ok(Math.min(...z.slice(4,9))<z[0]-.08,'먼저 뒤로 뺌');ok(w[11]>w[7]+.12,'부딪을 때 건물이 벌어짐 '+(w[11]-w[7]).toFixed(2));}
{const lo=range('Death',P=>mm(P,1)[0]);ok(Math.min(...lo)>-.06,'죽을 때 바닥을 뚫지 않음 '+Math.min(...lo).toFixed(3));const E=M.pose('Death',dur.Death*.99);ok(mean(E,1)<mean(rest,1)-.25,'바닥으로 내려앉음 '+(mean(rest,1)-mean(E,1)).toFixed(2));ok(mm(E,1)[0]<.03,'누운 몸이 바닥에 닿음 '+mm(E,1)[0].toFixed(3));ok(wide(E)>wide(rest)+.2,'건물이 바깥으로 무너짐 '+(wide(E)-wide(rest)).toFixed(2));}
{const a=M.pose('Walk',0),z=M.pose('Walk',dur.Walk);let d=0;for(let i=0;i<a.length;i++)d=Math.max(d,Math.hypot(a[i][0]-z[i][0],a[i][1]-z[i][1],a[i][2]-z[i][2]));ok(d<.02,'걷기 이음 '+d.toFixed(3));}
{const out=cp.execFileSync(process.execPath,[ROOT+'/r96/qa/r1339/stretch-check.mjs',RT+GLB],{encoding:'utf8'}),g=k=>Number(out.match(new RegExp(k.replace('.','\\.')+'=\\s*([\\d.]+)'))[1]);ok(g('slab%')<=.6&&g('p99.9')<=.05&&g('gap')<=.02,'늘어남 '+out.trim());}
console.log('R1799 cpu-check PASS',n);})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
