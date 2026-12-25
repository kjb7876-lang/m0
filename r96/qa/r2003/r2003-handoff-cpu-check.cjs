// R2003 쓰러진 몹에게 다른 종류의 옛 3D 가 겹쳐 붙던 버그 CPU 검사.
//  살아 움직이는 쓰레기들은 2D 그림 일부가 인장 잔류체 그림(seal_residual)이라, 옛 오버레이(R1317)가 이 몹을 '인장 잔류체'로 적어 둔다.
//  살아 있을 때는 새 모델이 이기지만, 쓰러져 방 목록에서 빠지면 새 모델 종류가 옛 표의 짝(sealHeap)과 달라 옛 다리 모델이 함께 그려졌다.
//  실제 오버레이 파일을 vm 에서 돌린다. 정상(산 동안)·경계(쓰러진 뒤)·회귀(진짜 인장 잔류체, 끔, 새 모델이 없는 몹)를 본다.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const CS=path.resolve(__dirname,'../../client-source')+'/',KEY='storyworld.r1396.mob3d';let n=0;const eq=(a,b,m)=>{assert.strictEqual(a,b,m);n++;};
const OVER=['r1312','r1315','r1316','r1317','r1322','r1322c','r1329','r1330','r1338','r1343','r1382','hf-r1410'].map(x=>'mob-3d-'+x+'.js');
function world(mode='on',zone='ep1b02'){
 const store={[KEY]:mode},raf=[],room={id:zone,layer:'STORY',enemies:[]},win={__STORYWORLD_SURVIVAL_WINGS_R1430__:{duelSide:()=>null}},three={scene:{add(){}},T:{Vector3:class{}},projection:{height:720},camera:null,commands:{render(){}}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three}}};
 const ctx={window:win,navigator:{webdriver:false},location:{search:''},room,player:{x:0,y:0},time:1,settings:{lowFx:false},matchMedia:()=>({matches:false}),console,performance:{now:()=>1},requestAnimationFrame:f=>{raf.push(f);return 1;},setInterval:()=>({unref(){}}),setTimeout,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},fetch:()=>new Promise(()=>{}),URL,WeakSet,WeakMap};
 vm.createContext(ctx);for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js',...OVER])vm.runInContext(fs.readFileSync(CS+f,'utf8'),ctx,{filename:f});
 const B=win.__STORYWORLD_MOB_DIM_R1385__,asked=new Set();win.__STORYWORLD_MOB_DIM_R1385__={...B,use:(t,k,b)=>{const v=B.use(t,k,b);if(v)asked.add(t+':'+k);return v;}};
 const cmd=(e,src,alive)=>{raf.splice(0).forEach(g=>g());asked.clear();three.commands.render([{kind:'image',key:'k'+e.id,sourcePath:src,owner:{kind:'enemy',id:'enemy:'+e.id,x:0,y:0,boss:false,alive},style:{globalAlpha:1},order:1}]);const N=win.__STORYWORLD_MOB3D_R1410__.kindOf(e.id);return [...(N&&asked.has('r1410:'+N)?['r1410:'+N]:[]),...[...asked].filter(x=>!x.startsWith('r1410:')).sort()].join();};// 옛 오버레이가 짝(OWN)을 물어보는 r1410 질문은 그리기가 아니라서 뺀다
 return {win,live(e,src){if(!room.enemies.includes(e))room.enemies.push(e);return cmd(e,src,true);},dead(e,src){const i=room.enemies.indexOf(e);if(i>=0)room.enemies.splice(i,1);return cmd(e,src,false);}};}
const SEAL='assets/episode1b/generated-v394/seal_residual.webp',OWN='assets/r1395/061-ep1b02-moving-trash/walk_side6.webp';
for(const nm of ['살아 움직이는 쓰레기들','살아 움직이는 쓰레기들 · 짙은 형상'])for(const [a,b] of [[SEAL,SEAL],[SEAL,OWN],[OWN,SEAL]]){const w=world(),e={id:'t1',hp:9,name:nm};
 eq(w.live(e,a),'r1410:movingTrash',nm+' 산 동안 새 모델 하나 '+a);eq(w.live(e,b),'r1410:movingTrash',nm+' 산 동안 새 모델 하나 '+b);
 for(let i=0;i<3;i++)eq(w.dead(e,b),'r1410:movingTrash',nm+' 쓰러진 뒤에도 새 모델 하나 '+b+' '+i);}
{const w=world('on','ep1b01'),e={id:'t2',hp:9,name:'일흔두 번째 인장 잔류체'};eq(w.live(e,SEAL),'r1410:sealHeap','회귀: 진짜 인장 잔류체');eq(w.dead(e,SEAL),'r1410:sealHeap','회귀: 진짜 인장 잔류체 쓰러짐');}
{const w=world('off'),e={id:'t3',hp:9,name:'살아 움직이는 쓰레기들'};eq(w.live(e,SEAL),'','끔: 3D 없음');eq(w.dead(e,SEAL),'','끔: 쓰러져도 3D 없음');}
{const w=world('on','ep1b01'),e={id:'t4',hp:9,name:'이름 모를 몹'};eq(w.live(e,SEAL),'r1317:seal','회귀: 새 모델이 없는 몹은 옛 모델 그대로');eq(w.dead(e,SEAL),'r1317:seal','회귀: 쓰러져도 옛 모델 그대로');}
console.log('R2003 handoff cpu-check PASS',n);
