// R1796 피냄새 추적자(dist03, ep1a09b) 새 3D CPU 검사.
//  ① 판정: 켬이면 새 모델 하나만(옛 r1329:bloodHound 와 겹치지 않음). 끔·자동 검사·보스·다른 몹(같은 사냥개 그림을 쓰는 다른 이름 포함)은 예전 그대로.
//  ② 눈높이·닿는 순간·바깥 테·돌려세우기 표에 이 몹이 들어 있고 R1791·R1792 의 값은 그대로.
//  ③ GLB: 뼈대, 동작 다섯, 크기, 삼각형, 투명 조각 없음, 디딘 발이 바닥에, 목을 뒤로 감았다가 닿는 순간 나팔 코가 가장 앞에 옴, 왼오른 대칭, 늘어남(R1339 기준).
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
 const N=w.win.__STORYWORLD_MOB3D_R1410__;return {old:asked.filter(x=>x==='r1329:bloodHound').length,egg:asked.filter(x=>x==='r1410:eggKeeper').length,neu:N.inspect().stats.loads,kind:N.kindOf('t1'),api:N};}
const GLB='assets/r1796/dist03-scent-tracker.glb',OLD='assets/r1329/SW-R1329-06_blood-scent-hound.glb',ART='assets/r1395/052-dist03-scent-tracker/walk_side6.webp',R380='assets/r275/mobs/ember-hound.webp',NAME='피냄새 추적자';
(async()=>{
const home=x=>room0('dist03',x);
// ① 판정
for(const [label,name,src] of [['새 원화',NAME,ART],['예전 그림',NAME,R380],['외곽선 구운 그림',NAME,'r409:o:1'],['짙은 형상',NAME+' · 짙은 형상',ART],['증원',NAME+' 증원',ART],['번호',NAME+' 3',R380],['우두머리',NAME+' 우두머리',R380],['중간보스 표시','중간보스 · '+NAME,R380]]){const q=await run({room:home()},{name},src);eq(q.kind,'scentTracker',label+' 종류');eq(q.neu,1,label+' 새 모델');eq(q.old,0,label+' 옛 모델과 겹치지 않음');}
{const q=await run({mode:'off',room:home()},{name:NAME},R380);eq(q.old+q.neu,0,'끔 2D 그대로');}
{const q=await run({mode:null,webdriver:true,room:home()},{name:NAME},R380);eq(q.neu,0,'자동 검사 기준 화면은 새 모델 없음');}
{const q=await run({room:home()},{name:NAME,boss:true},R380);eq(q.neu,0,'경계 보스 표시');ok(q.old>=1,'보스 표시면 예전 길 그대로');}
{const q=await run({room:home({survivalR600:surv()})},{name:NAME},R380);eq(q.neu,1,'무한생존 켬');eq(q.old,0,'무한생존 겹침 없음');}
{const q=await run({room:room0('ep1a09b')},{name:NAME},ART);eq(q.neu,1,'결전의 날 새 모델');eq(q.old,0,'결전의 날 겹침 없음');}
{const q=await run({room:home()},{name:'불씨 사냥개'},R380);eq(q.neu,0,'회귀 같은 그림 다른 이름은 새 모델 아님');ok(q.old>=1,'회귀 같은 그림 다른 이름은 예전 모델 그대로');}
for(const name of ['뿌리 냄새 추적자','피로 꿰맨 전령','핏빛 수호로 추격자','피냄새']){const q=await run({room:home()},{name},'assets/m/other.webp');const own=require('../mob3d/names.cjs').get(name);eq(q.old+q.neu,own?1:0,'회귀 다른 이름 '+name);if(own)eq(q.kind,own,'회귀 다른 이름은 자기 모델 '+name);}
{const q=await run({room:home()},{name:'재 나방'},'assets/r1395/048-dist01-ash-moth-1/walk_side6.webp');eq(q.kind,'ashMoth','회귀 R1792');eq(q.neu,1,'회귀 R1792 하나만');}
{const q=await run({room:home()},{name:'보랏빛 알집지기'},'assets/r1395/049-dist01-violet-eggnest-keeper/walk_side6.webp');eq(q.kind,'eggKeeper','회귀 R1793');eq(q.neu,1,'회귀 R1793 하나만');}
{const q=await run({room:room0('dist01')},{name:'기억 운반거미'},'assets/r1452/03-memory-carrier-spider/walk_side6.webp');eq(q.kind,'memoryCarrier','회귀 R1794');eq(q.neu,1,'회귀 R1794 하나만');}
{const q=await run({room:room0('dist02')},{name:'늪의 염소머리 악마'},'assets/r1395/050-dist02-swamp-ram-demon/walk_side6.webp');eq(q.kind,'ramDemon','회귀 R1795');eq(q.neu,1,'회귀 R1795 하나만');}
{const q=await run({room:room0('dist00')},{name:'뿌리 추적자'},'assets/r1395/047-dist00-root-tracker/walk_side6.webp');eq(q.kind,'rootTracker','회귀 R1791');eq(q.neu,1,'회귀 R1791 하나만');}
// ①-2 쓰러지는 동안: 몹이 방 목록에서 빠져 이름을 못 찾아도 옛 모델로 바뀌지 않는다
for(const src of [ART,R380,'r409:o:1']){const w=world({room:home()}),D=w.win.__STORYWORLD_MOB_DIM_R1385__,asked=[],e={id:'t1',hp:9,name:NAME};w.win.__STORYWORLD_MOB_DIM_R1385__={...D,use:(t,k,b)=>{const v=D.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};w.draw(e,src);await settle();asked.length=0;w.gone(e,src);
 eq(asked.filter(x=>x==='r1329:bloodHound').length,0,'쓰러질 때 옛 모델로 바뀌지 않음 '+src);ok(asked.includes('r1410:scentTracker'),'쓰러질 때도 새 모델 '+src);}
// ② 표
{const A=(await run({room:home()},{name:NAME},ART)).api,s=A.shells('scentTracker'),r=A.shells('rootTracker');eq(JSON.stringify(s),JSON.stringify(r),'R1791 과 같은 테');
 const src=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');
 ok(src.includes("scentTracker=['"+GLB+"',/(?!)/,'"+NAME+"',false]")&&/scentTracker=\/052-dist03-scent-tracker\//.test(src),'표와 크기 재기');ok(/STRIKE\.scentTracker=\.5;/.test(src)&&/EYE\.scentTracker=1[0-8];/.test(src),'닿는 순간·눈높이 표');
 ok(/const EYE=\{rootTracker:18\}/.test(src)&&/const STRIKE=\{rootTracker:\.5\}/.test(src)&&/EYE\.ashMoth=12;/.test(src)&&/EYE\.eggKeeper=12;/.test(src)&&/TURN=\{eggKeeper:28\}/.test(src)&&/EYE\.memoryCarrier=14;/.test(src)&&/TURN\.memoryCarrier=28;/.test(src)&&/EYE\.ramDemon=12;/.test(src)&&/TURN\.ramDemon=28;/.test(src),'회귀 R1791~R1795 값');
 // 돌려세우기: 원화의 옆 그림은 거의 옆모습이라 조금만 돌린다. 앞·뒤에서는 0, 옆에서 가장 크고, 늘 카메라 쪽으로, 이어지게.
 const C=Math.PI/4,D=Math.PI/180,T=A.turn;ok(typeof T==='function','turn 있음');near(T('scentTracker',C),0,'앞에서 그대로');near(T('scentTracker',C+Math.PI),0,'뒤에서 그대로',1e-6);const a=T('scentTracker',C+Math.PI/2),b=T('scentTracker',C-Math.PI/2);near(a,-b,'왼오른 대칭');ok(a<-8*D&&a>-20*D,'옆에서 카메라 쪽으로 '+(a/D).toFixed(1));
 near(T('scentTracker',C+Math.PI/2+Math.PI*4),a,'몇 바퀴 돌아도 같음');for(let y=-7;y<7;y+=.05){const d=T('scentTracker',y+.05)-T('scentTracker',y);ok(Math.abs(d)<.05,'뚝 끊기지 않음 '+y.toFixed(2));}
 for(const k of ['rootTracker','ashMoth','networkChorus','없는것'])eq(T(k,1.9),0,'회귀 다른 몹은 돌리지 않음 '+k);eq(T('scentTracker',NaN),0,'깨진 방향');}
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
const rest=M.pose('Idle',0),H=mm(rest,1)[1]-mm(rest,1)[0];ok(H>1.1&&H<1.35,'키 '+H.toFixed(2));
{const w=mm(rest,0,p=>p[1]>.65&&p[2]<.2),z=mm(rest,2);near(w[0],-w[1],'껍질 왼오른 대칭(발은 어긋나게 딛는다)',.08);ok((z[1]-z[0])/H>1.5&&(z[1]-z[0])/H<2,'길이/키 '+((z[1]-z[0])/H).toFixed(2));const neck=mm(rest,1,p=>p[2]>.36&&p[2]<.52&&Math.abs(p[0])<.14);ok(neck[1]<H*.62,'목이 껍질보다 낮게 처짐 '+neck[1].toFixed(2));
 const nose=mm(rest,1,p=>p[2]>.80);ok(nose[1]>neck[1]+.12,'나팔이 목보다 높이 들림 '+nose[1].toFixed(2));}
for(const c of ['Idle','Walk','Attack','Hit'])for(const lo of range(c,P=>mm(P,1)[0]))ok(lo>-.03&&lo<.03,'디딘 발이 바닥에 '+c+' '+lo.toFixed(3));
{const lo=range('Death',P=>mm(P,1)[0]);ok(Math.min(...lo)>-.05,'죽을 때 바닥을 뚫지 않음 '+Math.min(...lo).toFixed(3));ok(mm(M.pose('Death',dur.Death*.99),1)[1]<H*.85,'주저앉음 '+(mm(M.pose('Death',dur.Death*.99),1)[1]/H).toFixed(2));ok(mm(M.pose('Death',dur.Death*.99),1,p=>p[2]>.70)[1]<H*.45,'머리도 땅으로 떨어짐');}
{const z=range('Attack',P=>mm(P,2)[1]),y=range('Attack',P=>mm(P,1,p=>p[2]>.45)[1]);const k=z.indexOf(Math.max(...z));ok(k>=10&&k<=12,'나팔이 가장 앞에 닿는 순간 '+k/20);ok(z[10]-z[0]>.12,'앞으로 내지름 '+(z[10]-z[0]).toFixed(2));
 ok(Math.min(...z.slice(5,9))<z[0]-.1,'먼저 목을 뒤로 감음 '+Math.min(...z.slice(5,9)).toFixed(2)+' < '+z[0].toFixed(2));ok(Math.max(...y.slice(5,9))-y[10]>H*.25,'고개를 들었다 내리꽂음 '+(Math.max(...y.slice(5,9))-y[10]).toFixed(2));}
{const w=[0,.25,.5,.75].map(f=>{const P=M.pose('Walk',dur.Walk*f);return ['L','R'].map((s,i)=>mm(P,2,p=>p[1]<.12&&p[2]>.1&&(i?p[0]<-.3:p[0]>.3)));});ok(w.some(a=>Math.abs(a[0][1]-a[1][1])>.2),'앞발이 번갈아 나감');}
{const a=M.pose('Walk',0),z=M.pose('Walk',dur.Walk);let d=0;for(let i=0;i<a.length;i++)d=Math.max(d,Math.hypot(a[i][0]-z[i][0],a[i][1]-z[i][1],a[i][2]-z[i][2]));ok(d<.02,'걷기 이음 '+d.toFixed(3));}
{const out=cp.execFileSync(process.execPath,[ROOT+'/r96/qa/r1339/stretch-check.mjs',RT+GLB],{encoding:'utf8'}),g=k=>Number(out.match(new RegExp(k.replace('.','\\.')+'=\\s*([\\d.]+)'))[1]);ok(g('slab%')<=.6&&g('p99.9')<=.05&&g('gap')<=.02,'늘어남 '+out.trim());}
console.log('R1796 cpu-check PASS',n);})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
