// R1806 뿌리에 묶인 근위의 기억 · R1807 악마화 나무의 침식 근위 3D CPU 검사.
//  ① GLB: 해시, 뼈대, 동작 다섯, 크기, 바닥, 동작 중 늘어남(R1339 기준)  ② 켬이면 새 모델, 두 근위가 서로·옛 모델과 겹치지 않음, 끔·자동 검사 기준은 예전 그대로.
//  실제 파일을 vm 에서 돌린다(R1781 과 같은 무대). 화면은 r1806-shots.mjs(헤드리스), GPU 실기기는 미검증.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert'),crypto=require('crypto'),cp=require('child_process');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/',KEY='storyworld.r1396.mob3d';
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;};
const OVER={r1312:'mob-3d-r1312.js',r1315:'mob-3d-r1315.js',r1316:'mob-3d-r1316.js',r1317:'mob-3d-r1317.js',r1322:'mob-3d-r1322.js',r1322c:'mob-3d-r1322c.js',r1329:'mob-3d-r1329.js',r1330:'mob-3d-r1330.js',r1338:'mob-3d-r1338.js',r1343:'mob-3d-r1343.js',r1382:'mob-3d-r1382.js',r1410:'mob-3d-hf-r1410.js'};
const API={r1312:'MOB3D_R1312',r1315:'MOB3D_R1315',r1316:'MOB3D_R1316',r1317:'MOB3D_R1317',r1322:'MOB3D_R1322',r1322c:'BOSS3D_R1322C',r1329:'MOB3D_R1329',r1330:'MOB3D_R1330',r1338:'BALROG3D_R1338',r1343:'MOB3D_R1343',r1382:'MOB3D_R1382',r1410:'MOB3D_R1410'};
const surv=(x={})=>({roster:{normal:[],boss:null,mid:null},...x}),room0=(id,x={})=>({id,layer:'STORY',enemies:[],...x});
const settle=()=>new Promise(r=>setTimeout(r,0));

function world({mode='on',room,duel=null,webdriver=false,overlays=false,coarse=false,lowFx=false}={}){
 const store=mode?{[KEY]:mode}:{},raf=[],fetched=[],win={__STORYWORLD_SURVIVAL_WINGS_R1430__:{duelSide:()=>duel}};
 const scene={add(){}},three={scene,T:{Vector3:class{}},projection:{height:720},camera:null,commands:{render(){}}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three}}};
 const ctx={window:win,navigator:{webdriver},location:{search:''},room,player:{x:0,y:0},time:1,settings:{lowFx},matchMedia:()=>({matches:coarse}),console,performance:{now:()=>1},requestAnimationFrame:f=>{raf.push(f);return 1;},setInterval:()=>({unref(){}}),setTimeout,
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},fetch:u=>{fetched.push(String(u));return new Promise(()=>{});},URL,WeakSet,WeakMap};
 const files=['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js',...(overlays?Object.values(OVER):[])];
 vm.createContext(ctx);for(const f of files)vm.runInContext(fs.readFileSync(CS+f,'utf8'),ctx,{filename:f});
 const D=()=>win.__STORYWORLD_MOB_DIM_R1385__;
 return {ctx,win,D,M:win.__STORYWORLD_MOB3D_MASTER_R1396__,fetched,use:(t,k)=>D().use(t,k,false),
  // 몹 한 마리의 몸 그림 명령을 장면에 넣고, 새로 부른 GLB 를 돌려준다
  draw(e,src='assets/x/none.webp'){room.enemies.push(e);const f=raf.splice(0);f.forEach(g=>g());const at=fetched.length;three.commands.render([{kind:'image',key:'k'+e.id,sourcePath:src,owner:{kind:'enemy',id:'enemy:'+e.id,x:0,y:0,boss:!!e.boss,alive:true},style:{globalAlpha:1},order:1}]);return fetched.slice(at);},
  // 쓰러져 목록에서 빠진 뒤의 한 장면
  gone(e,src){room.enemies.splice(room.enemies.indexOf(e),1);raf.splice(0).forEach(g=>g());three.commands.render([{kind:'image',key:'k'+e.id,sourcePath:src,owner:{kind:'enemy',id:'enemy:'+e.id,x:0,y:0,boss:false,alive:false},style:{globalAlpha:1},order:1}]);}};}

const GLB='assets/r1806/dist00-root-retainer.glb',OLD='assets/r1312/mob-root-bound-guard-3d.glb',SHA='3f9d60adf1aa2ce93b8410235daeb0fc404a9a843ea951dfe5f8009030dd4db5';
const GLB2='assets/r1807/dist00-erosion-sentry.glb',NAME2='악마화 나무의 침식 근위',ART2='assets/r1395/046-dist00-demon-tree-erosion-sentry/walk_side6.webp',FILES=[[GLB,SHA],[GLB2,'60a97ea04a84b38de6d72d6cffb0761c27436b0166f8e320ba05921ddb2c702a']];
const ART='assets/r1452/01-rootbound-retainer-memory/walk_side6.webp',GHOUL='assets/m/root-bound-ghoul-1.webp',NAME='뿌리에 묶인 근위의 기억';
(async()=>{
// ① 파일(두 근위 모두)
for(const [GLB,SHA] of FILES){const b=fs.readFileSync(RT+GLB);eq(crypto.createHash('sha256').update(b).digest('hex'),SHA,'해시');ok(b.length<=1.8e6,'1.8MB 이하 '+b.length);const j=JSON.parse(b.slice(20,20+b.readUInt32LE(12)).toString('utf8'));
 eq(j.skins.length,1,'뼈대 하나');eq((j.animations||[]).map(a=>a.name).sort().join(),'Attack_Claw,Death,Hit,Idle,Walk','동작 다섯');
 const dur=a=>Math.max(...a.samplers.map(s=>j.accessors[s.input].max[0])),D=Object.fromEntries(j.animations.map(a=>[a.name,dur(a)]));ok(D.Attack_Claw>1&&D.Attack_Claw<1.4&&D.Death<=1.7&&D.Hit<=.5,'동작 길이 '+JSON.stringify(D));
 const tri=j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0);ok(tri<=30000,'삼각형 '+tri);ok(j.materials.every(m=>(m.alphaMode||'OPAQUE')==='OPAQUE'),'투명 조각 없음');
 const out=cp.execFileSync(process.execPath,[ROOT+'/r96/qa/r1339/stretch-check.mjs',RT+GLB],{encoding:'utf8'}),g=k=>Number(out.match(new RegExp(k.replace('.','\\.')+'=\\s*([\\d.]+)'))[1]);ok(g('slab%')<=.6&&g('p99.9')<=.05&&g('gap')<=.02,'늘어남 '+out.trim());}
// ② 판정
// 3D 두 벌이 같은 몸을 가져가지 않는지: 각 오버레이가 '이 몸은 내 것'이라며 지정표에 묻는 순간을 적는다(첫 맵은 모델을 미리 받아 두므로 받은 횟수로는 못 가른다)
const run=async(o,e,src)=>{const w=world({overlays:true,...o}),D=w.D(),asked=[];w.win.__STORYWORLD_MOB_DIM_R1385__={...D,use:(t,k,b)=>{const v=D.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};w.draw({id:'t1',hp:9,...e},src);await settle();
 return {w,r1312:asked.filter(x=>x.startsWith('r1312:')).length,r1410:w.win.__STORYWORLD_MOB3D_R1410__.inspect().stats.loads,asked};};
const home=x=>room0('dist00',x);
for(const [label,name,src] of [['새 원화',NAME,ART],['외곽선 구운 그림',NAME,'r409:o:1'],['옛 대체 그림',NAME,GHOUL],['짙은 형상',NAME+' · 짙은 형상',ART],['증원',NAME+' 증원',ART]]){const q=await run({room:home()},{name},src);eq(q.r1410,1,'켬: 새 모델을 부름 '+label);eq(q.r1312,0,'켬: 침식 근위 모델을 부르지 않음 '+label);eq(q.w.win.__STORYWORLD_MOB3D_R1410__.kindOf('t1'),'rootRetainer','종류 '+label);}
for(const [label,name,src] of [['새 원화',NAME2,ART2],['외곽선 구운 그림',NAME2,'r409:o:2'],['옛 대체 그림',NAME2,GHOUL],['짙은 형상',NAME2+' · 짙은 형상',ART2]]){const q=await run({room:home()},{name},src);eq(q.r1410,1,'침식 근위 새 모델: '+label);eq(q.r1312,0,'침식 근위가 옛 모델과 겹치지 않음: '+label);ok(q.asked.includes('r1410:erosionSentry')&&!q.asked.includes('r1410:rootRetainer'),'침식 근위는 제 모델: '+q.asked.join());}
// 쓰러진 뒤: 몹이 목록에서 빠져 이름을 못 찾아도 옛 모델로 바뀌지 않는다(심사에서 나온 버그)
for(const [name,src] of [[NAME,GHOUL],[NAME2,GHOUL],[NAME2+' 우두머리',ART2]]){const room=home(),w=world({overlays:true,room}),D=w.D(),asked=[];w.win.__STORYWORLD_MOB_DIM_R1385__={...D,use:(t,k,b)=>{const v=D.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};
 const e={id:'t1',hp:9,name};w.draw(e,src);await settle();asked.length=0;w.gone(e,src);await settle();ok(asked.length>0,'쓰러진 몸도 그리기를 거침 '+name);ok(!asked.some(x=>x.startsWith('r1312:')),'쓰러져도 옛 모델이 아님 '+name+': '+asked.join());}
{const q=await run({mode:'off',room:home()},{name:NAME2},ART2);eq(q.r1312+q.r1410,0,'침식 근위 끔: 2D 그대로');}
{const q=await run({mode:null,webdriver:true,room:home()},{name:NAME2},GHOUL);eq(q.r1410,0,'침식 근위: 자동 검사 기준 화면은 새 모델을 부르지 않음');}
{const q=await run({room:home()},{name:'뿌리 추적자'},'assets/m/root-stalker-r74.webp');eq(q.r1312,0,'회귀: 뿌리 추적자는 R1791 새 모델');ok(q.asked.includes('r1410:rootTracker')&&!q.asked.some(x=>/rootRetainer|erosionSentry/.test(x)),'회귀: 뿌리 추적자가 근위 모델을 쓰지 않음');}
{const q=await run({mode:'off',room:home()},{name:NAME},ART);eq(q.r1312+q.r1410,0,'끔: 2D 그대로');}
{const q=await run({mode:null,webdriver:true,room:home()},{name:NAME},ART);eq(q.r1410,0,'자동 검사 기준 화면은 새 모델을 부르지 않음');}
{const q=await run({room:room0('dist01',{survivalR600:surv()})},{name:NAME},ART);eq(q.r1410,1,'무한생존 켬');eq(q.r1312,0,'무한생존: 두 3D 가 겹치지 않음');}
{const q=await run({room:home()},{name:NAME,boss:true},ART);eq(q.r1410,0,'경계: 보스 표시가 있으면 쓰지 않음');}
{const s=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');ok(s.includes("rootRetainer:['"+GLB+"',/(?!)/,'"+NAME+"',false]")&&s.includes('rootRetainer:/01-rootbound-retainer-memory/'),'표와 크기 재기');ok(s.includes("erosionSentry:['"+GLB2+"',/(?!)/,'"+NAME2+"',false]")&&s.includes('erosionSentry:/046-dist00-demon-tree-erosion-sentry/'),'표와 크기 재기(침식 근위)');ok(fs.existsSync(RT+OLD),'옛 GLB 보존');ok(fs.existsSync(RT+ART),'2D 원화 보존');}
for(const f of ['mob-3d-hf-r1410.js','mob3d-master-r1396.js','mob-3d-r1312.js'])eq(fs.readFileSync(CS+f,'utf8'),fs.readFileSync(RT+f,'utf8'),'사본 같음 '+f);
console.log('R1806 cpu-check PASS',n);})().catch(e=>{console.error(e);process.exit(1);});
