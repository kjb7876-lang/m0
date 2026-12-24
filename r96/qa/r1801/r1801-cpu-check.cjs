// R1801 일흔두 번째 인장 잔류체(ep1b01) 새 3D CPU 검사.
//  ① 판정: 켬이면 새 모델 하나만(옛 r1317:seal 과 겹치지 않음). 끔·자동 검사·보스·다른 몹은 예전 그대로.
//  ② 눈높이·닿는 순간·바깥 테·돌려세우기 표에 이 몹이 들어 있고 R1791~R1800 의 값은 그대로.
//  ③ GLB: 뼈대, 동작 다섯, 크기, 삼각형, 투명 조각 없음, 바닥에 앉은 쐐기 모양 더미, 뒤 위로 솟은 망치, 닿는 순간 턱이 가장 크게 벌어짐, 기어갈 때 앞뒤가 번갈아 들림, 쓰러지면 납작해짐, 늘어남(R1339 기준).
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
 const N=w.win.__STORYWORLD_MOB3D_R1410__;return {old:asked.filter(x=>x==='r1317:seal').length,egg:asked.filter(x=>x==='r1410:eggKeeper').length,neu:N.inspect().stats.loads,kind:N.kindOf('t1'),api:N};}
const GLB='assets/r1801/ep1b01-signet-remnant.glb',OLD='assets/r1342/sw-r1342-01-seal-residual.glb',ART='assets/r1395/059-ep1b01-signet-remnant/walk_side6.webp',R380='assets/r380/mobs/ep1b-seal-residual-float-d1.webp',NAME='일흔두 번째 인장 잔류체';
(async()=>{
const home=x=>room0('ep1b01',x);
// ① 판정
for(const [label,name,src] of [['새 원화',NAME,ART],['예전 그림',NAME,R380],['외곽선 구운 그림',NAME,'r409:o:1'],['짙은 형상',NAME+' · 짙은 형상',ART],['증원',NAME+' 증원',ART],['우두머리',NAME+' 우두머리',R380],['중간보스 표시','중간보스 · '+NAME,R380]]){const q=await run({room:home()},{name},src);eq(q.kind,'sealHeap',label+' 종류');eq(q.neu,1,label+' 새 모델');eq(q.old,0,label+' 옛 모델과 겹치지 않음');}
{const q=await run({mode:'off',room:home()},{name:NAME},R380);eq(q.old+q.neu,0,'끔 2D 그대로');}
{const q=await run({mode:null,webdriver:true,room:home()},{name:NAME},R380);eq(q.neu,0,'자동 검사 기준 화면은 새 모델 없음');}
{const q=await run({room:home()},{name:NAME,boss:true},R380);eq(q.neu,0,'경계 보스 표시');}
{const q=await run({room:home({survivalR600:surv()})},{name:NAME},R380);eq(q.neu,1,'무한생존 켬');eq(q.old,0,'무한생존 겹침 없음');}
for(const name of ['인장 잔류체','검은 실의 외부 신호','이름 없던 공포','초자아 잠식체']){const q=await run({room:home()},{name},'assets/m/other.webp');const own=require('../mob3d/names.cjs').get(name);eq(q.old+q.neu,own?1:0,'회귀 다른 이름 '+name);if(own)eq(q.kind,own,'회귀 다른 이름은 자기 모델 '+name);}
{const q=await run({room:home()},{name:'재 나방'},'assets/r1395/048-dist01-ash-moth-1/walk_side6.webp');eq(q.kind,'ashMoth','회귀 R1792');eq(q.neu,1,'회귀 R1792 하나만');}
{const q=await run({room:home()},{name:'보랏빛 알집지기'},'assets/r1395/049-dist01-violet-eggnest-keeper/walk_side6.webp');eq(q.kind,'eggKeeper','회귀 R1793');eq(q.neu,1,'회귀 R1793 하나만');}
{const q=await run({room:room0('dist01')},{name:'기억 운반거미'},'assets/r1452/03-memory-carrier-spider/walk_side6.webp');eq(q.kind,'memoryCarrier','회귀 R1794');eq(q.neu,1,'회귀 R1794 하나만');}
{const q=await run({room:room0('dist02')},{name:'늪의 염소머리 악마'},'assets/r1395/050-dist02-swamp-ram-demon/walk_side6.webp');eq(q.kind,'ramDemon','회귀 R1795');eq(q.neu,1,'회귀 R1795 하나만');}
{const q=await run({room:room0('dist03')},{name:'피냄새 추적자'},'assets/r1395/052-dist03-scent-tracker/walk_side6.webp');eq(q.kind,'scentTracker','회귀 R1796');eq(q.neu,1,'회귀 R1796 하나만');}
{const q=await run({room:room0('dist00')},{name:'뿌리 추적자'},'assets/r1395/047-dist00-root-tracker/walk_side6.webp');eq(q.kind,'rootTracker','회귀 R1791');eq(q.neu,1,'회귀 R1791 하나만');}
{const q=await run({room:room0('ep1a09')},{name:'갈망의 약병핵'},'assets/r1395/055-ep1a09-vial-core/walk_side6.webp');eq(q.kind,'vialCarrier','회귀 R1798');eq(q.neu,1,'회귀 R1798 하나만');}
{const q=await run({room:room0('ep1a09')},{name:'주사실 감시환각'},'assets/r1395/054-ep1a09-injection-room-watcher/walk_side6.webp');eq(q.kind,'clothWatcher','회귀 R1797');eq(q.neu,1,'회귀 R1797 하나만');}
{const q=await run({room:room0('ep1a10')},{name:'중독의 폐허핵'},'assets/r1395/057-ep1a10-addiction-ruin-core/walk_side6.webp');eq(q.kind,'ruinCore','회귀 R1799');eq(q.neu,1,'회귀 R1799 하나만');}
{const q=await run({room:room0('ep1a11')},{name:'거짓천국 근위천사'},'assets/r1394/14-false-heaven-sentry-angel/walk_side6.webp');eq(q.kind,'sentryAngel','회귀 R1800');eq(q.neu,1,'회귀 R1800 하나만');}
// ①-2 쓰러지는 동안: 몹이 방 목록에서 빠져 이름을 못 찾아도 옛 모델로 바뀌지 않는다
for(const src of [ART,R380,'r409:o:1']){const w=world({room:home()}),D=w.win.__STORYWORLD_MOB_DIM_R1385__,asked=[],e={id:'t1',hp:9,name:NAME};w.win.__STORYWORLD_MOB_DIM_R1385__={...D,use:(t,k,b)=>{const v=D.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};w.draw(e,src);await settle();asked.length=0;w.gone(e,src);
 eq(asked.filter(x=>x==='r1317:seal').length,0,'쓰러질 때 옛 모델로 바뀌지 않음 '+src);ok(asked.includes('r1410:sealHeap'),'쓰러질 때도 새 모델 '+src);}
// ② 표
{const A=(await run({room:home()},{name:NAME},ART)).api,s=A.shells('sealHeap'),r=A.shells('rootTracker');eq(JSON.stringify(s),JSON.stringify(r),'R1791 과 같은 테');
 const src=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');
 ok(src.includes("sealHeap=['"+GLB+"',/(?!)/,'"+NAME+"',false]")&&/sealHeap=\/059-ep1b01-signet-remnant\//.test(src),'표와 크기 재기');ok(/STRIKE\.sealHeap=\.5;/.test(src)&&/EYE\.sealHeap=1[0-8];/.test(src),'닿는 순간·눈높이 표');
 ok(/const EYE=\{rootTracker:18\}/.test(src)&&/const STRIKE=\{rootTracker:\.5\}/.test(src)&&/EYE\.ashMoth=12;/.test(src)&&/EYE\.eggKeeper=12;/.test(src)&&/TURN=\{eggKeeper:28\}/.test(src)&&/EYE\.memoryCarrier=14;/.test(src)&&/TURN\.memoryCarrier=28;/.test(src)&&/EYE\.ramDemon=12;/.test(src)&&/TURN\.ramDemon=28;/.test(src)&&/EYE\.scentTracker=12;/.test(src)&&/TURN\.scentTracker=14;/.test(src)&&/EYE\.clothWatcher=12;/.test(src)&&/TURN\.clothWatcher=35;/.test(src)&&/EYE\.vialCarrier=12;/.test(src)&&/TURN\.vialCarrier=30;/.test(src)&&/EYE\.ruinCore=14;/.test(src)&&/TURN\.ruinCore=35;/.test(src)&&/EYE\.sentryAngel=12;/.test(src)&&/TURN\.sentryAngel=18;/.test(src),'회귀 R1791~R1800 값');
 // 돌려세우기: 원화의 옆 그림은 부리가 우리 쪽으로 조금 돌아서 있다. 앞·뒤에서는 0, 옆에서 가장 크고, 늘 카메라 쪽으로, 이어지게.
 const C=Math.PI/4,D=Math.PI/180,T=A.turn;ok(typeof T==='function','turn 있음');near(T('sealHeap',C),0,'앞에서 그대로');near(T('sealHeap',C+Math.PI),0,'뒤에서 그대로',1e-6);const a=T('sealHeap',C+Math.PI/2),b=T('sealHeap',C-Math.PI/2);near(a,-b,'왼오른 대칭');ok(a<-9*D&&a>-36*D,'옆에서 카메라 쪽으로 '+(a/D).toFixed(1));
 near(T('sealHeap',C+Math.PI/2+Math.PI*4),a,'몇 바퀴 돌아도 같음');for(let y=-7;y<7;y+=.05){const d=T('sealHeap',y+.05)-T('sealHeap',y);ok(Math.abs(d)<.05,'뚝 끊기지 않음 '+y.toFixed(2));}
 for(const k of ['rootTracker','ashMoth','networkChorus','없는것'])eq(T(k,1.9),0,'회귀 다른 몹은 돌리지 않음 '+k);eq(T('sealHeap',NaN),0,'깨진 방향');}
// ③ 파일
for(const f of [OLD,ART,R380])ok(fs.existsSync(RT+f),'원본 보존 '+f);
for(const f of ['mob-3d-hf-r1410.js','mob3d-master-r1396.js','mob-3d-r1317.js'])eq(fs.readFileSync(CS+f,'utf8'),fs.readFileSync(RT+f,'utf8'),'사본 같음 '+f);
ok(fs.existsSync(RT+GLB),'새 GLB 있음 '+GLB);const b=fs.readFileSync(RT+GLB);ok(b.length<=1.2e6,'1.2MB 이하 '+b.length);const j=JSON.parse(b.slice(20,20+b.readUInt32LE(12)).toString('utf8')),nm=a=>a.name.split('_')[0];
eq(j.skins.length,1,'뼈대 하나');eq((j.animations||[]).map(nm).sort().join(),'Attack,Death,Hit,Idle,Walk','동작 다섯');
const dur=Object.fromEntries(j.animations.map(a=>[nm(a),Math.max(...a.samplers.map(s=>j.accessors[s.input].max[0]))]));near(dur.Attack,1,'공격 1초',.01);ok(dur.Death<=1.7&&dur.Hit<=.5&&dur.Walk<=1.6,'동작 길이 '+JSON.stringify(dur));
const tri=j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0);ok(tri>=4000&&tri<=30000,'삼각형 '+tri);ok(j.materials.every(m=>(m.alphaMode||'OPAQUE')==='OPAQUE'),'투명 조각 없음');
const {pathToFileURL}=require('url'),imp=p=>import(pathToFileURL(RT+p).href);const {MeshoptDecoder}=await imp('vendor/three/examples/jsm/libs/meshopt_decoder.module.js');await MeshoptDecoder.ready;
const M=await require('../r1792/skin.cjs').open(b,MeshoptDecoder);
const range=(clip,f,n=20)=>{let v=[];for(let i=0;i<=n;i++)v.push(f(M.pose(clip,dur[clip]*i/n)));return v;},mm=(P,a,g=()=>true)=>{let lo=1e9,hi=-1e9;for(const p of P)if(g(p)){lo=Math.min(lo,p[a]);hi=Math.max(hi,p[a]);}return [lo,hi];};
const rest=M.pose('Idle',0),H=mm(rest,1)[1]-mm(rest,1)[0];ok(H>1.5&&H<1.7,'키(망치 끝까지) '+H.toFixed(2));
const wide=P=>{const w=mm(P,0);return w[1]-w[0];};
// 모습: 앞(+Z)으로 낮고 뾰족하게 빠지는 쐐기, 가장 높은 곳은 뒤쪽의 망치, 앞뒤로 길고 바닥에 넓게 앉음
{const d=mm(rest,2);ok(d[1]-d[0]>2.2&&d[1]-d[0]<2.8,'앞뒤로 긴 더미 '+(d[1]-d[0]).toFixed(2));ok(wide(rest)>1.3&&wide(rest)<1.8,'폭 '+wide(rest).toFixed(2));const top=rest.reduce((q,p)=>p[1]>q[1]?p:q);ok(top[2]<-.5,'망치는 뒤쪽 위 '+top[2].toFixed(2));ok(mm(rest,1,p=>p[2]>.95)[1]<.55,'부리는 낮음 '+mm(rest,1,p=>p[2]>.95)[1].toFixed(2));ok(rest.filter(p=>p[1]<.06).length>150,'바닥에 앉음');}
for(const c of ['Idle','Walk','Attack','Hit'])for(const lo of range(c,P=>mm(P,1)[0]))ok(lo>-.06&&lo<.05,'바닥을 뚫거나 뜨지 않음 '+c+' '+lo.toFixed(3));
// 기어가기: 앞쪽과 뒤쪽이 번갈아 들리고, 몸 길이가 늘었다 줄었다 한다
{const f=range('Walk',P=>mm(P,1,p=>p[2]>.8)[1]),r=range('Walk',P=>mm(P,1,p=>p[2]<-.5)[1]),sp=v=>Math.max(...v)-Math.min(...v);ok(sp(f)>.04&&sp(r)>.02,'앞뒤가 들썩임 '+sp(f).toFixed(3)+' '+sp(r).toFixed(3));const l=range('Walk',P=>{const d=mm(P,2);return d[1]-d[0];});ok(sp(l)>.05,'몸이 늘었다 줄었다 '+sp(l).toFixed(3));}
// 공격: 부리 윗판이 .50 에 가장 높이 벌어지고, 그 앞에 몸을 뒤로 뺐다가 앞으로 내민다
{const y=range('Attack',P=>mm(P,1,p=>p[2]>.8)[1]),m=Math.max(...y),k=y.findIndex(v=>v>m-.06);ok(k>=9&&k<=11,'턱이 가장 크게 벌어지는 닿는 순간 '+k/20);ok(m>y[0]+.45,'턱이 크게 벌어짐 '+(m-y[0]).toFixed(2));const z=range('Attack',P=>mm(P,2)[1]);ok(z[10]-Math.min(...z.slice(0,9))>.2,'뒤로 뺐다 앞으로 '+(z[10]-Math.min(...z.slice(0,9))).toFixed(2));ok(Math.abs(y[20]-y[0])<.05,'다시 다묾');}
{const lo=range('Death',P=>mm(P,1)[0]);ok(Math.min(...lo)>-.09,'죽을 때 바닥을 뚫지 않음 '+Math.min(...lo).toFixed(3));const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.95,'납작하게 무너짐 '+mm(E,1)[1].toFixed(2));ok(mm(E,1)[0]<.03,'바닥에 닿음');ok(mm(E,1)[1]<mm(rest,1)[1]*.62,'선 키의 62% 아래');}
{const a=M.pose('Walk',0),z=M.pose('Walk',dur.Walk);let d=0;for(let i=0;i<a.length;i++)d=Math.max(d,Math.hypot(a[i][0]-z[i][0],a[i][1]-z[i][1],a[i][2]-z[i][2]));ok(d<.02,'걷기 이음 '+d.toFixed(3));}
{const out=cp.execFileSync(process.execPath,[ROOT+'/r96/qa/r1339/stretch-check.mjs',RT+GLB],{encoding:'utf8'}),g=k=>Number(out.match(new RegExp(k.replace('.','\\.')+'=\\s*([\\d.]+)'))[1]);ok(g('slab%')<=.6&&g('p99.9')<=.05&&g('gap')<=.02,'늘어남 '+out.trim());}
console.log('R1801 cpu-check PASS',n);})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
