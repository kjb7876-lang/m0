// R1791 뿌리 추적자(dist00) 새 3D CPU 검사.
//  ① 판정: 켬이면 새 모델 하나만(옛 r1312:stalker 와 겹치지 않음), 늪 뿌리 추적자·침식 근위·끔·자동 검사·보스는 예전 그대로.
//  ② 때리는 순간: 준비 시간이 달라도 공격 동작의 '닿는 순간'이 게임 판정 순간과 같다(정상·경계·깨진 값·원거리·연속 공격).
//  ③ GLB: 뼈대, 동작 다섯, 크기, 삼각형, 투명 조각 없음, 닿는 순간 표시, 늘어남(R1339 기준).
//  실제 파일을 vm 에서 돌린다(R1781·R1806 과 같은 무대). 화면은 따로(헤드리스), GPU 실기기는 미검증.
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
 const N=w.win.__STORYWORLD_MOB3D_R1410__;return {old:asked.filter(x=>x==='r1312:stalker').length,guard:asked.filter(x=>x==='r1312:guard').length,swamp:asked.filter(x=>x==='r1329:swampStalker').length,neu:N.inspect().stats.loads,kind:N.kindOf('t1'),api:N};}
const GLB='assets/r1791/dist00-root-tracker.glb',OLD='assets/r1312/mob-root-stalker-3d.glb',ART='assets/r1395/047-dist00-root-tracker/walk_side6.webp',R74='assets/m/root-stalker-r74.webp',NAME='뿌리 추적자';
(async()=>{
const home=x=>room0('dist00',x);
// ① 판정
for(const [label,name,src] of [['새 원화',NAME,ART],['옛 한 장 그림',NAME,R74],['외곽선 구운 그림',NAME,'r409:o:1'],['짙은 형상',NAME+' · 짙은 형상',R74],['증원',NAME+' 증원',R74],['번호',NAME+' 3',R74]]){const q=await run({room:home()},{name},src);eq(q.kind,'rootTracker','켬 종류 '+label);eq(q.neu,1,'켬 새 모델 '+label);eq(q.old,0,'켬 옛 모델과 겹치지 않음 '+label);}
{const q=await run({room:room0('dist02')},{name:'늪 뿌리 추적자'},'assets/r380/mobs/swamp-root-stalker-darkgreen-v2-walk-d1.webp');ok(q.kind!=='rootTracker','회귀 늪 추적자는 이 모델 아님');/* R1977 부터 늪 추적자도 제 새 모델 */const own=require('../mob3d/names.cjs').get('늪 뿌리 추적자');eq(q.neu,own?1:0,'회귀 늪 추적자 새 모델 수');if(own){eq(q.kind,own,'회귀 늪 추적자는 제 모델');eq(q.swamp,0,'회귀 늪 추적자 옛 모델과 겹치지 않음');}else ok(q.swamp>=1,'회귀 늪 추적자는 예전 r1329 길');}
{const q=await run({room:home()},{name:'뿌리에 묶인 근위'},'assets/m/root-bound-ghoul-1.webp');eq(q.guard,1,'회귀 뿌리에 묶인 근위 예전 길');eq(q.old+q.neu,0,'회귀 뿌리에 묶인 근위에 추적자 모델 없음');/* 침식 근위는 R1807 새 모델(r1806-cpu-check) */}
{const q=await run({mode:'off',room:home()},{name:NAME},ART);eq(q.old+q.neu,0,'끔 2D 그대로');}
{const q=await run({mode:null,webdriver:true,room:home()},{name:NAME},R74);eq(q.neu,0,'자동 검사 기준 화면은 새 모델 없음');}
{const q=await run({room:home()},{name:NAME,boss:true},ART);eq(q.neu,0,'경계 보스 표시');}
{const q=await run({room:room0('dist01',{survivalR600:surv()})},{name:NAME},ART);eq(q.neu,1,'무한생존 켬');eq(q.old,0,'무한생존 겹침 없음');}
// ①-2 쓰러지는 동안: 몹이 방 목록에서 빠져 이름을 못 찾아도 옛 모델로 바뀌지 않는다
for(const src of [ART,'r409:o:1']){const w=world({room:home()}),D=w.win.__STORYWORLD_MOB_DIM_R1385__,asked=[],e={id:'t1',hp:9,name:NAME};w.win.__STORYWORLD_MOB_DIM_R1385__={...D,use:(t,k,b)=>{const v=D.use(t,k,b);if(v)asked.push(t+':'+k);return v;}};w.draw(e,src);await settle();asked.length=0;w.gone(e,src);
 eq(asked.filter(x=>x==='r1312:stalker').length,0,'쓰러질 때 옛 모델로 바뀌지 않음 '+src);ok(asked.includes('r1410:rootTracker'),'쓰러질 때도 새 모델 '+src);}
// ② 때리는 순간
{const S=(await run({room:home()},{name:NAME},ART)).api.strikeTime;eq(typeof S,'function','strikeTime 공개');const d=1,s=.5,mk=(el,x={})=>({state:'attack',attack:{elapsed:el,castWindup150:.8,shape154:{windup:.45,active:.15,recovery:.35},...x}});
 const at=(el,x)=>S({poseT:0},mk(el,x),d,s,0);
 near(at(0),0,'시작');near(at(.8),.5,'판정 순간 = 닿는 순간');near(at(.4),.25,'준비 절반');
 for(const W of [.05,.2,.45,1,2.4])near(at(W,{castWindup150:W}),.5,'준비 '+W+'초');
 near(at(.45,{castWindup150:undefined}),.5,'castWindup150 없으면 모양 표');near(S({poseT:0},{state:'attack',attack:{elapsed:.3},combatProfile:{attackShape:{windup:.3,active:.1,recovery:.2}}},d,s,0),.5,'combatProfile 모양');
 let last=-1;for(let el=0;el<=1.6;el+=.02){const t=at(el);ok(t>=last-1e-9&&t>=0&&t<=d,'되돌아가지 않음 '+el.toFixed(2));last=t;}
 near(at(1.31),d*.999,'회수 끝 = 동작 끝',.002);near(at(9),d*.999,'오래 남은 기록은 끝 자세');near(at(-3),0,'음수 시각');near(at(0,{castWindup150:0}),.0,'준비 0초도 유한',.5);ok(Number.isFinite(at(NaN))&&Number.isFinite(at(Infinity)),'깨진 시각은 유한');
 // 가짜 공격 자세(R1028)는 판정이 없으니 쓰지 않는다
 {const i={poseT:.3};near(S(i,mk(.8,{storyWorldPose5:true}),d,s,.1),.1,'가짜 자세는 스스로 흐름');}
 // 원거리: 남은 준비 시간이 0 이 될 때 닿는 순간, 그 뒤 이어 흐르고, 다음 준비가 시작되면 처음부터
 {const i={poseT:0},r=v=>S(i,{state:'attack',rangedWindup:v},d,s,.05);let p=-1;for(const v of [1.2,.9,.5,.3,.1,.02]){const t=r(v);ok(t>=p,'원거리 앞으로만 '+v);p=t;}near(p,.48,'원거리 닿기 직전');near(r(0),.53,'놓은 뒤 이어 흐름');near(r(1),0,'다음 준비는 처음부터');}
 // 연속 근접 공격
 {const i={poseT:0};S(i,mk(1.3),d,s,.05);near(S(i,mk(.1),d,s,.05),.0625,'다음 공격은 처음부터');}
 const src=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');const others=src.match(/const STRIKE=\{([^}]*)\}/);ok(others&&/rootTracker:\.5/.test(others[1]),'표에 적은 몹만 맞춤');ok(!/fallenKnight|violetAngel|timeGate/.test(others[1]),'회귀 다른 몹 공격 재생은 그대로');}
// ②-2 눈높이: 2D 원화처럼 낮은 눈높이로 보이게 세로는 늘리고 카메라 쪽 깊이는 줄인다. 발은 땅에, 화면 가로는 그대로
{const A=(await run({room:home()},{name:NAME},ART)).api,E=A.eyeMatrix;eq(typeof E,'function','eyeMatrix 공개');const C=Math.PI/4,rot=(v,a)=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)],
  mul=(m,v)=>[0,1,2].map(r=>m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r]),el=35.26*Math.PI/180,eye=18*Math.PI/180;
 // 화면 좌표: 가로 = 카메라 오른쪽, 세로 = 높이·cos(각) − 카메라 쪽 깊이·sin(각)
 const scr=(w,e)=>{const c=rot(w,-C);return [c[0],c[1]*Math.cos(e)-c[2]*Math.sin(e)];};
 for(const yaw of [0,C,1.3,Math.PI,-2.2,7.9])for(const v of [[1,0,0],[0,1,0],[0,0,1],[.4,1.2,-.7],[-.3,.05,.9]]){const w=rot(mul(E(yaw,el,18),v),yaw),got=scr(w,el),want=scr(rot(v,yaw),eye);near(got[0],want[0],'가로 그대로',1e-9);near(got[1],want[1],'낮은 눈높이로 본 세로',1e-9);if(v[1]===0)near(w[1],0,'발은 땅에',1e-12);}
 for(const [e,d] of [[el,0],[el,undefined],[NaN,18],[0,18],[Math.PI/2,18]])eq(E(.3,e,d),null,'경계 바꾸지 않음 '+e+' '+d);
 eq(E(.3,18*Math.PI/180,18),null,'이미 같은 눈높이');ok(E(NaN,el,18)===null,'깨진 방향');
 const t=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8').match(/const EYE=\{([^}]*)\}/);ok(t&&t[1].trim()==='rootTracker:18','표에 적은 몹만 — 다른 몹은 그대로');}
// ②-3 바깥 옅은 테: 2D 몹의 한지빛 테(R1393)처럼 어두운 바닥에서 윤곽을 세운다. 먹선 바깥, 몸보다 먼저, 겹쳐도 더해지지 않게(밝은 쪽만 남김)
{const A=(await run({room:home()},{name:NAME},ART)).api;eq(typeof A.shells,'function','shells 공개');const s=A.shells('rootTracker'),o=A.shells('fallenKnight');
 eq(s.length,2,'먹선 + 옅은 테');eq(s[0].slot,0,'먹선이 몸 바로 뒤');ok(!s[0].pale,'첫 껍질은 먹선');const r=s[1];ok(r.pale===true&&r.slot===1,'옅은 테는 먹선보다 먼저');ok(r.width>s[0].width*2&&r.width<=.04,'먹선 바깥 폭 '+r.width);ok(r.opacity>.1&&r.opacity<=.6,'옅음 '+r.opacity);
 const c=[r.color>>16,r.color>>8&255,r.color&255];ok(Math.min(...c)>150&&c[0]>=c[2],'한지빛 '+c);
 for(const k of ['fallenKnight','violetAngel','없는 몹',undefined])eq(JSON.stringify(A.shells(k)),JSON.stringify([s[0]]),'회귀 다른 몹은 먹선 하나 '+k);
 const t=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');ok(/MaxEquation/.test(t)&&/depthWrite:!ink\.pale/.test(t),'겹친 자리도 한 겹 밝기, 깊이는 안 씀');}
// ③ 파일
{const src=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');ok(src.includes("rootTracker=['"+GLB+"',/(?!)/,'"+NAME+"',false]")&&/rootTracker=\/047-dist00-root-tracker\//.test(src),'표와 크기 재기');for(const f of [OLD,ART])ok(fs.existsSync(RT+f),'원본 보존 '+f);
 for(const f of ['mob-3d-hf-r1410.js','mob3d-master-r1396.js','mob-3d-r1312.js'])eq(fs.readFileSync(CS+f,'utf8'),fs.readFileSync(RT+f,'utf8'),'사본 같음 '+f);
 ok(fs.existsSync(RT+GLB),'새 GLB 있음 '+GLB);const b=fs.readFileSync(RT+GLB);ok(b.length<=1.8e6,'1.8MB 이하 '+b.length);const j=JSON.parse(b.slice(20,20+b.readUInt32LE(12)).toString('utf8'));
 eq(j.skins.length,1,'뼈대 하나');eq((j.animations||[]).map(a=>a.name.split('_')[0]).sort().join(),'Attack,Death,Hit,Idle,Walk','동작 다섯');
 const dur=Object.fromEntries(j.animations.map(a=>[a.name.split('_')[0],Math.max(...a.samplers.map(s=>j.accessors[s.input].max[0]))]));ok(dur.Attack>=.8&&dur.Attack<=1.3&&dur.Death<=1.7&&dur.Hit<=.5,'동작 길이 '+JSON.stringify(dur));
 const tri=j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0);ok(tri<=30000,'삼각형 '+tri);ok(j.materials.every(m=>(m.alphaMode||'OPAQUE')==='OPAQUE'),'투명 조각 없음');
 const nodes=j.skins[0].joints.length;for(const a of j.animations)ok(new Set(a.channels.filter(c=>c.target.path==='rotation').map(c=>c.target.node)).size>=nodes-1,'모든 뼈에 값 '+a.name);
 const out=cp.execFileSync(process.execPath,[ROOT+'/r96/qa/r1339/stretch-check.mjs',RT+GLB],{encoding:'utf8'}),g=k=>Number(out.match(new RegExp(k.replace('.','\\.')+'=\\s*([\\d.]+)'))[1]);ok(g('slab%')<=.6&&g('p99.9')<=.05&&g('gap')<=.02,'늘어남 '+out.trim());}
// ④ 2차 심사 지적: 한 손을 가슴 높이로 내밀고, 주둥이가 길고, 앞발이 뒤에서도 보이게 바깥에 있고, 칠 때 얼굴은 뒤에 두고 팔만 뻗는다
{const {pathToFileURL}=require('url'),{MeshoptDecoder}=await import(pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await MeshoptDecoder.ready;const M=await require('../r1792/skin.cjs').open(fs.readFileSync(RT+GLB),MeshoptDecoder),P=M.pose('Idle',0),A=M.pose('Attack',.5);
 const hi=(Q,a,g)=>Math.max(...Q.filter(g).map(p=>p[a])),snout=Q=>hi(Q,2,p=>Math.abs(p[0])<.13&&p[1]>.45),H=hi(P,1,()=>true);
 const hand=hi(P,2,p=>p[0]>.42&&p[1]>H*.33);ok(hand>.88,'가슴 높이로 내민 손 '+hand.toFixed(2));ok(snout(P)>.72,'긴 주둥이 '+snout(P).toFixed(2));const foot=Math.min(...P.filter(p=>p[1]<.06&&p[2]>.2).map(p=>p[0]));ok(foot>.14,'앞발이 바깥에 '+foot.toFixed(2));
 const claw=hi(A,2,p=>p[0]<-.05);ok(claw>1.1,'집게가 닿음 '+claw.toFixed(2));ok(snout(A)<.58,'칠 때 얼굴은 뒤에 '+snout(A).toFixed(2));ok(claw-snout(A)>.6,'팔이 얼굴보다 멀리 '+(claw-snout(A)).toFixed(2));}
// ⑤ 사라지는 순간: 쓰러진 몸이 한 장면에 툭 없어지지 않고 마지막 FADE_OUT 초 동안 옅어진다. 같은 종류의 다른 몹(재질을 함께 씀)은 그대로
{const {pathToFileURL}=require('url'),T=await import(pathToFileURL(ROOT+'/docs/vendor/three/build/three.module.js').href),A=(await run({room:home()},{name:NAME},ART)).api;eq(typeof A.fadeLevel,'function','fadeLevel 공개');eq(typeof A.fadeBody,'function','fadeBody 공개');
 for(const [left,want] of [[9,1],[.4,1],[.2,.5],[.1,.25],[0,0],[-1,0],[NaN,1],[undefined,1]])near(A.fadeLevel(left),want,'남은 시간 '+left);
 const hook=()=>1,key=()=>'k',body=new T.MeshStandardMaterial({transparent:true}),ink=new T.MeshBasicMaterial({transparent:true,opacity:.6});body.onBeforeCompile=hook;body.customProgramCacheKey=key;
 const mob=()=>({meshes:[new T.Mesh(undefined,body),new T.Mesh(undefined,[ink,body])]}),x=mob(),y=mob();A.fadeBody(x,1);ok(x.meshes[0].material===body,'다 보일 때는 재질을 만들지 않음');
 A.fadeBody(x,.5);const m=x.meshes[0].material;near(m.opacity,.5,'몸 절반');near(x.meshes[1].material[0].opacity,.3,'테는 제 짙기에서 절반');ok(x.meshes[1].material[1]===m,'같은 재질은 한 번만 복사');ok(m!==body&&m.onBeforeCompile===hook&&m.customProgramCacheKey===key&&m.transparent,'셰이더 손질은 그대로');near(body.opacity,1,'함께 쓰는 재질은 그대로');ok(y.meshes[0].material===body,'다른 몹은 그대로');
 let gone=0;m.addEventListener('dispose',()=>gone++);A.fadeBody(x,.25);ok(x.meshes[0].material===m,'장면마다 새로 만들지 않음');near(m.opacity,.25,'더 옅게');A.fadeBody(x,0);near(m.opacity,0,'끝');A.fadeBody(x,1);ok(x.meshes[0].material===body&&x.meshes[1].material[0]===ink,'되살아나면 처음 재질');eq(gone,1,'복사본은 놓아 줌');A.fadeBody(x,1);eq(gone,1,'두 번 놓지 않음');
 const t=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');ok(/fadeBody\(i,dead\?fadeLevel\(/.test(t),'쓰러짐 동작에 이어짐');ok(/function dispose\(i\)\{try\{fadeBody\(i,1\)/.test(t),'없앨 때 복사본도 놓음');}
console.log('R1791 cpu-check PASS',n);})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
