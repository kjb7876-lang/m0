// R1810 피로 꿰맨 전령 3D CPU 검사.
//  ① GLB: 해시, 뼈대, 동작 다섯, 크기, 바닥, 동작 중 늘어남(R1339 기준)  ② 켬이면 새 모델만 그리고 옛 전령(r1317:twinned)와 겹치지 않음, 끔·자동 검사 기준은 예전 그대로.
//  실제 파일을 vm 에서 돌린다(R1806 과 같은 무대). 화면은 r1806-shots.mjs WHO=herald(헤드리스), GPU 실기기는 미검증.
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

const GLB='assets/r1810/stitched-herald.glb',OLD='assets/r1317/mob-twinned-messenger-3d.glb',SHA='5e7eb624b54ad7fa8fb15b92de0ed833b40db8aca6122a3007878ddd4d2e48d7',ART='assets/r1395/053-dist04-stitched-herald/walk_side6.webp',OLDART='assets/r208/twin-head-corpse.webp',NAME='피로 꿰맨 전령';
(async()=>{
{const b=fs.readFileSync(RT+GLB);eq(crypto.createHash('sha256').update(b).digest('hex'),SHA,'해시');ok(b.length<=1.8e6,'1.8MB 이하 '+b.length);const j=JSON.parse(b.slice(20,20+b.readUInt32LE(12)).toString('utf8'));
 eq(j.skins.length,1,'뼈대 하나');eq((j.animations||[]).map(a=>a.name).sort().join(),'Attack_Claw,Death,Hit,Idle,Walk','동작 다섯');
 const dur=a=>Math.max(...a.samplers.map(s=>j.accessors[s.input].max[0])),D=Object.fromEntries(j.animations.map(a=>[a.name,dur(a)]));ok(D.Attack_Claw>=1&&D.Attack_Claw<=1.2&&D.Death<=1.75&&D.Hit<=.5,'동작 길이 '+JSON.stringify(D));
 const tri=j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0);ok(tri<=30000,'삼각형 '+tri);ok(j.materials.every(m=>(m.alphaMode||'OPAQUE')==='OPAQUE'),'투명 조각 없음');
 const nm=new Set(j.nodes.map(n=>n.name));for(let i=0;i<6;i++)ok([0,1].every(k=>nm.has('sk'+i+k)),'치마 '+i+' 두 마디');ok(nm.has('head')&&nm.has('hdL')&&nm.has('hdR'),'머리 셋 뼈');
 const out=cp.execFileSync(process.execPath,[ROOT+'/r96/qa/r1339/stretch-check.mjs',RT+GLB],{encoding:'utf8'}),g=k=>Number(out.match(new RegExp(k.replace('.','\\.')+'=\\s*([\\d.]+)'))[1]);ok(g('slab%')<=.6&&g('p99.9')<=.05&&g('gap')<=.02,'늘어남 '+out.trim());}
// 겹침: 새 모델이 켜졌을 때 옛 r1329 이 이 몸을 맡는지 옛 오버레이가 지정표에 '이 몸은 내 것'이라 묻는지로 본다
const run=async(o,e,src,force=false)=>{const w=world({overlays:true,...o}),D=w.D(),asked=[];w.win.__STORYWORLD_MOB_DIM_R1385__={...D,use:(t,k,b)=>{const v=force&&t+':'+k==='r1317:twinned'||D.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};w.draw({id:'t1',hp:9,...e},src);await settle();const A=w.win.__STORYWORLD_MOB3D_R1410__,B=w.win.__STORYWORLD_MOB3D_R1317__;return {neu:w.fetched.filter(u=>u.includes(GLB)).length+A.inspect().stats.loads,kind:A.kindOf('t1'),old:B.inspect().stats.loads+asked.filter(x=>x==='r1317:twinned').length};};
const dist4=x=>room0('dist04',x);
for(const [label,name,src] of [['새 원화',NAME,ART],['외곽선 구운 그림',NAME,'r409:o:1'],['옛 그림',NAME,OLDART],['짙은 형상',NAME+' · 짙은 형상',ART],['증원',NAME+' 증원',ART]]){const q=await run({room:dist4()},{name},src);ok(q.neu>=1,'켬: 새 모델을 부름 '+label);eq(q.kind,'stitchedHerald','종류 '+label);eq(q.old,0,'켬: 옛 전령를 부르지 않음 '+label);}
// 옛 전령는 지금 규칙표에서 3D 로 켜져 있다. 억지로 켜도 새 모델이 있으면 넘겨주는지 한 번 더 본다
{const q=await run({room:dist4()},{name:NAME},ART,true);eq(q.kind,'stitchedHerald','옛 전령를 켜도 새 모델');eq(q.old,0,'옛 전령를 켜도 겹치지 않음');}
// 쓰러진 뒤: 목록에서 빠져 이름이 비어도, 옛 전령가 켜져 있더라도 옛 모델로 바뀌지 않는다
{const room=dist4(),w=world({overlays:true,room}),D=w.D(),asked=[];w.win.__STORYWORLD_MOB_DIM_R1385__={...D,use:(t,k,b)=>{const v=t+':'+k==='r1317:twinned'||D.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};
 const e={id:'t1',hp:9,name:NAME};w.draw(e,OLDART);await settle();asked.length=0;w.gone(e,OLDART);await settle();ok(asked.includes('r1410:stitchedHerald'),'쓰러진 몸도 새 모델');ok(!asked.includes('r1317:twinned'),'쓰러져도 옛 전령가 아님 '+asked.join());}
{const q=await run({mode:'off',room:dist4()},{name:NAME},ART);eq(q.neu+q.old,0,'끔: 2D 그대로');}
{const q=await run({mode:null,webdriver:true,room:dist4()},{name:NAME},ART);eq(q.neu,0,'자동 검사 기준 화면은 새 모델을 부르지 않음');}
{const q=await run({room:room0('dist03',{survivalR600:surv()})},{name:NAME},ART);ok(q.neu>=1,'무한생존 켬');eq(q.old,0,'무한생존: 두 전령가 겹치지 않음');}
{const q=await run({room:dist4()},{name:NAME,boss:true},ART);eq(q.neu,0,'경계: 보스 표시가 있으면 쓰지 않음');}
{const s=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');ok(s.includes("stitchedHerald:['"+GLB+"',/(?!)/,'"+NAME+"',false]")&&s.includes('stitchedHerald:/053-dist04-stitched-herald/'),'표와 크기 재기');ok(fs.existsSync(RT+OLD),'옛 GLB 보존');ok(fs.existsSync(RT+ART),'2D 원화 보존');}
for(const f of ['mob-3d-hf-r1410.js','mob3d-master-r1396.js','mob-3d-r1317.js'])eq(fs.readFileSync(CS+f,'utf8'),fs.readFileSync(RT+f,'utf8'),'사본 같음 '+f);
console.log('R1810 cpu-check PASS',n);})().catch(e=>{console.error(e);process.exit(1);});
