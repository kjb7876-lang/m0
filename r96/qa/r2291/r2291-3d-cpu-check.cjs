// R2291 색 변형의 3D: 3D 단추를 켰을 때도 대신 선 몹이 제 색으로 서는가(2D 와 같은 색표 TINT).
//  정상 = 몸 재질만 복사해 물들임, 경계 = 색 없음·모르는 색·두 번 부름, 회귀 = 같은 종류의 보통 몹과 먹선은 그대로, 옅어짐(R1791)과 함께 씀.
//  셰이더가 실제로 그려지는지는 화면(헤드리스)에서 따로 본다.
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
(async()=>{
const {pathToFileURL}=require('url'),T=await import(pathToFileURL(ROOT+'/docs/vendor/three/build/three.module.js').href),w=world({room:room0('cult05')});vm.runInContext(fs.readFileSync(CS+'mob-roster-r2291.js','utf8'),vm.createContext({window:w.win,localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,document:{},console}));
const A=w.win.__STORYWORLD_MOB3D_R1410__,R=w.win.__STORYWORLD_MOB_ROSTER_R2291__;eq(typeof A.tintBody,'function','tintBody 공개');
const hook=function(s){s.fragmentShader=s.fragmentShader.replace('END','OLD END');},key=()=>'k',body=new T.MeshStandardMaterial({transparent:true}),ink=new T.MeshBasicMaterial({transparent:true,opacity:.6});body.onBeforeCompile=hook;body.customProgramCacheKey=key;
const mob=()=>{const a=new T.Mesh(undefined,body),b=new T.Mesh(undefined,ink);b.userData.r1410Ink=true;return {kind:'k1',meshes:[a,b]};},x=mob(),y=mob(),z=mob(),q=mob();
A.tintBody(x,null);ok(x.meshes[0].material===body,'색이 없으면 그대로');A.tintBody(x,'없는 색');ok(x.meshes[0].material===body,'모르는 색이면 그대로');
A.tintBody(x,'moss');const m=x.meshes[0].material;ok(m!==body,'몸은 물든 복사본');ok(x.meshes[1].material===ink,'먹선은 그대로');ok(y.meshes[0].material===body,'같은 종류의 보통 몹은 그대로');
A.tintBody(z,'moss');ok(z.meshes[0].material===m,'같은 색은 재질을 함께 씀');A.tintBody(q,'steel');ok(q.meshes[0].material!==m,'다른 색은 다른 재질');ok(q.meshes[0].material.customProgramCacheKey()!==m.customProgramCacheKey()&&m.customProgramCacheKey()!=='k','묶음 열쇠가 색마다 다름');
A.tintBody(x,'moss');ok(x.meshes[0].material===m,'두 번 불러도 겹쳐 물들지 않음');
{const s={fragmentShader:'#include <colorspace_fragment>\n#include <tonemapping_fragment>\n}'};m.onBeforeCompile(s);const c=R.tints.moss.c,rgb=[1,3,5].map(i=>(parseInt(c.slice(i,i+2),16)/255).toFixed(4)).join(',');ok(s.fragmentShader.includes('vec3('+rgb+')'),'2D 와 같은 색 '+rgb);ok(s.fragmentShader.includes(R.tints.moss.k.toFixed(3)),'2D 와 같은 세기');}
A.fadeBody(x,.5);near(x.meshes[0].material.opacity,.5,'쓰러질 때 옅어짐');ok(x.meshes[0].material.customProgramCacheKey()===m.customProgramCacheKey(),'옅어져도 물든 채');A.fadeBody(x,1);ok(x.meshes[0].material===m,'되살아나면 물든 재질');near(m.opacity,1,'함께 쓰는 재질은 그대로');
{// 이름이 늦게 바뀐 몹(정리표·R200·R380 이 첫 그리기 뒤에 이름을 고르는 순서): 3D 종류를 새 이름으로 다시 고른다
 const SRC='assets/none/plain.webp',V=world({room:room0('kair07')}),K=V.win.__STORYWORLD_MOB3D_R1410__,go=e=>{V.draw(e,SRC);},NM='시간수문장 19',e={id:'late',hp:9,name:'아직 이름 없는 몹'};
 go(e);eq(K.kindOf('late'),null,'모르는 이름은 3D 없음');e.name=NM;const f={id:'fresh',hp:9,name:NM};go(f);const want=K.kindOf('fresh');ok(want,'처음부터 그 이름인 몹은 3D '+want);V.gone({id:'x9',hp:9,name:'x'},SRC);go({id:'tick',hp:9,name:'x'});
 V.draw(e,SRC);eq(K.kindOf('late'),want,'이름이 늦게 바뀐 몹도 같은 3D');
 e.name='아직 이름 없는 몹';V.draw(e,SRC);eq(K.kindOf('late'),null,'이름이 다른 것이 되면 3D 도 놓음');
 V.gone(f,SRC);eq(K.kindOf('fresh'),want,'쓰러져 방에서 빠진 몹은 하던 종류 그대로');}
const t=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');ok(/i=create\(eid,b\.kid\);[^\n]*tintBody\(i,/.test(t),'몹을 세울 때 물들임');eq(fs.readFileSync(RT+'mob-3d-hf-r1410.js','utf8'),t,'사본');
console.log('R2291 3D cpu-check PASS',n);})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
