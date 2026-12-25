// 사몽 방에서 '꼭두각시' 길(samong-r161)로 그려지는 몹의 3D: 그림의 주인이 'r161:puppet:<몹 id>' 라서 새 3D 가 못 알아보던 것(종이 형상).
//  정상 = 사몽 3D 가 있는 이름이면 그 모델을 고른다, 경계 = 3D 가 없는 이름·그림자 줄만 있을 때·2D 로 볼 때는 그림을 그대로 둔다, 회귀 = 보통 주인(enemy:)과 고유 몹 주인(r248:mob:)은 그대로
'use strict';const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',KEY='storyworld.r1396.mob3d';let n=0;const eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;};
const settle=()=>new Promise(r=>setTimeout(r,0)),OVER=['mob-3d-r1312.js','mob-3d-r1315.js','mob-3d-r1316.js','mob-3d-r1317.js','mob-3d-r1322.js','mob-3d-r1322c.js','mob-3d-r1329.js','mob-3d-r1330.js','mob-3d-r1338.js','mob-3d-r1343.js','mob-3d-r1382.js','mob-3d-hf-r1410.js'];
async function run({mode='on',room,name,owner,src='assets/r1452/22-paper-figure/idle_side4.webp',extra=[]}){
 const store={[KEY]:mode},raf=[],win={__STORYWORLD_SURVIVAL_WINGS_R1430__:{duelSide:()=>null}},three={scene:{add(){}},T:{Vector3:class{}},projection:{height:720},camera:null,commands:{render(){}}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three}}};
 const ctx={window:win,navigator:{webdriver:false},location:{search:''},room:{layer:'STORY',enemies:[{id:'t1',hp:9,name}],...room},player:{x:0,y:0},time:1,settings:{lowFx:false},matchMedia:()=>({matches:false}),console,performance:{now:()=>1},requestAnimationFrame:f=>{raf.push(f);return 1;},setInterval:()=>({unref(){}}),setTimeout,
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},fetch:()=>new Promise(()=>{}),URL,WeakSet,WeakMap};
 vm.createContext(ctx);for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js',...OVER])vm.runInContext(fs.readFileSync(CS+f,'utf8'),ctx,{filename:f});
 const row=(id,p,k)=>({kind:'image',key:k,sourcePath:p,owner:{kind:'enemy',id,x:0,y:0,boss:false,alive:true},style:{globalAlpha:1},order:1}),cmds=[...(owner?[row(owner,src,'b')]:[]),...extra.map((q,i)=>row(q[0],q[1],'x'+i))];
 let seen=null;raf.splice(0).forEach(g=>g());const N=win.__STORYWORLD_MOB3D_R1410__;three.commands.render(cmds);await settle();return {loads:N.inspect().stats.loads,kind:N.kindOf('t1'),left:cmds.length};}
const DREAM={id:'ep1a10',samongR103:{key:'RF',zone:'sz115-RF-1'}},P='r161:puppet:t1';
(async()=>{
 for(const name of ['종이 형상','막힌 이름들','찢어진 사진의 망령','서로의 결말을 먹는 도시']){const r=await run({room:DREAM,name,owner:P});eq(r.loads,1,name+': 꼭두각시 길로 그려져도 새 3D 를 부름');eq(typeof r.kind,'string',name+': 종류를 고름');
  const q=await run({room:DREAM,name,owner:'enemy:t1'});eq(q.loads,1,name+': 보통 길도 그대로');eq(q.kind,r.kind,name+': 두 길이 같은 모델');}
 {const r=await run({room:DREAM,name:'종이 형상',owner:P,extra:[['enemy:t1','assets/r88/shadow-soft.webp']]});eq(r.loads,1,'그림자 줄이 함께 있어도 부름');}
 for(const name of ['추녀의 한탄','SUPER EGO 판결인장','이름 없는 몹']){const r=await run({room:DREAM,name,owner:P});eq(r.loads,0,name+': 사몽 3D 가 없으면 2D 그대로');eq(r.left,1,name+': 그림을 숨기지 않음');}
 {const r=await run({room:DREAM,name:'종이 형상',owner:P,mode:'off'});eq(r.loads,0,'2D 로 볼 때는 2D');}
 {const r=await run({room:DREAM,name:'종이 형상',owner:'r999:other:t1'});eq(r.loads,0,'모르는 주인은 건드리지 않음');}
 {const r=await run({room:DREAM,name:'종이 형상',owner:'r248:mob:t1'});eq(r.loads,1,'고유 몹 주인은 그대로');}
 console.log(JSON.stringify({pass:n,fail:0}));})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
