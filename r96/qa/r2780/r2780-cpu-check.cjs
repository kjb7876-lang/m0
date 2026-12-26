// R2780 불면귀 마을(last302·last303)의 새 3D 넷(R2055~R2058): 두 지역 모두에서 열리고, 죽을 때 2D 몸이 옆에 한 번 더 나오지 않는다.
//  (사용자 2026-12-26 "불면귀마을몹등 모든몹 3d화해줘 고품질로" → 이 마을을 2D 로 두던 옛 결정이 바뀜)
//  마을 사람의 죽음은 R763 이 스스로 그려서(R462 를 거치지 않음) R1336 이 '죽는 몸'으로 옮겨 달지 못했다 → 3D 몸이 쓰러지는 옆에 2D 그림이 겹친다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),T=require('../mob3d/lib.cjs').tools;
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+'/'+b);
const rd=p=>fs.readFileSync(path.join(R,p),'utf8'),FOUR=['herbWifeNew','fisherNew','sobokNew','insomniaFog'];
// ① 두 지역 모두 열림, 다른 잠긴 지역·끔은 그대로
for(const z of ['last302','last303']){const D=T.world({room:T.room0(z)}).win.__STORYWORLD_MOB_DIM_R1385__;for(const k of FOUR){eq(D.use('r1410',k,false),true,z+' 에서 '+k+' 열림');eq(D.opened('r1410',k),true,z+' opened '+k);}
 eq(D.active('r1410',false),true,z+' 새 오버레이 켜짐');eq(D.active('r1317',true),false,z+' 옛 3D 는 잠김');eq(D.use('r1317','herbwife',true),false,z+' 옛 아낙 3D 는 잠김');eq(D.use('r1410','rootTracker',true),false,z+' 다른 새 몹은 잠김');
 const off=T.world({mode:'off',room:T.room0(z)}).win.__STORYWORLD_MOB_DIM_R1385__;for(const k of FOUR)eq(off.use('r1410',k,true),false,z+' 끔 '+k);}
for(const z of ['u204','u205']){const D=T.world({room:T.room0(z)}).win.__STORYWORLD_MOB_DIM_R1385__;for(const k of FOUR)eq(D.use('r1410',k,true),false,z+' 에서는 안 열림 '+k);}
{const D=T.world({room:T.room0('dist01')}).win.__STORYWORLD_MOB_DIM_R1385__;for(const k of FOUR)eq(D.use('r1410',k,false),true,'잠기지 않은 지역(순찰·무한생존 손님)에서도 3D '+k);}
// ② 죽는 몸: 실제 파일 둘(R1336 과 R763 의 drawBurnDeath3 감싸기·drawDying)을 이어 돌린다
const src=rd('client-source/bulmyeongwi-r760.js'),cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw Error('자리 없음 '+a);return src.slice(i,j);};
function make({shown=['m1'],noAdopt=false}={}){
 const win={__STORYWORLD_MOB3D_R1410__:{inspect:()=>({instances:shown.map(id=>({id,visible:true}))})}};win.window=win;
 const sb={window:win,localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,console,ctx:{commands:[]},time:10,effects:[],prefs:{on:true},stats:{deaths:0},fail(e){sb.err=e;},readyImage:()=>({image:{naturalWidth:9}}),project:(x,y)=>({x:x*10,y:y*10}),clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),D:'assets/r763/villagers/',CELL:256,PIV:[128,234.67],T:()=>sb.time,ready:()=>true};vm.createContext(sb);
 sb.drawAssetFrame3=(p,f,x,y,h,o)=>{sb.ctx.commands.push({kind:'image',sourcePath:'https://h/m0/'+p,owner:{kind:'scene',id:'scene',x:0,y:0},style:{globalAlpha:o.alpha}});return true;};
 sb.spawnBurnDeath3=function(){};sb.drawBurnDeath3=function(fx){sb.ctx.commands.push({kind:'image',sourcePath:'assets/engine/flame.webp',owner:{kind:'scene',id:'scene'}});};sb.drawBurnDeath3.__r462=true;
 if(!noAdopt)vm.runInContext(rd('client-source/mob-3d-death-r1336.js'),sb);
 vm.runInContext(cut('const V={fisher:','const pathOf='),sb);vm.runInContext(cut('const pathOf=','const PROJ='),sb);vm.runInContext(cut('function frameOf(','const ready='),sb);
 vm.runInContext(cut('const LIFE={fisher:','// ── 소리: 피격 신음')+';wrapDeath();',sb);
 return {sb,win,draw(fx,t=10){sb.time=t;const k=sb.ctx.commands.length;sb.drawBurnDeath3(fx);if(sb.err)throw sb.err;return sb.ctx.commands.slice(k);},fx:(k,o={})=>({sourceId:'m1',x:6,y:2,age:.3,life:2.4,bodyHeight:60,r462:null,r763:{k,flip:false},...o})};}
for(const k of ['herbwife','fisher','sobok']){const w=make(),fx=w.fx(k),C=w.draw(fx);eq(C.length,1,k+' 몸 하나');const o=C[0].owner;eq(o.kind,'enemy',k+' 죽는 몸은 enemy 주인(3D 가 받아 감)');eq(o.id,'enemy:m1',k+' 누구의 몸');eq(o.alive,false,k+' 죽은 몸');eq(o.r1336Dying,true,k+' 죽는 몸 표시');eq(o.x,6,k+' 자리 x');eq(o.y,2,k+' 자리 y');ok(!o.r350,k+' 유령 표시 없음');
 // 두 번째 장면부터 3D 몸이 잠깐 안 보여도 판정이 바뀌지 않는다(중간에 2D 가 튀어나오지 않음)
 w.win.__STORYWORLD_MOB3D_R1410__={inspect:()=>({instances:[]})};eq(w.draw(fx,10.5)[0].owner.kind,'enemy',k+' 끝까지 같은 판정');
 const d=make({shown:[]}).draw(make().fx(k))[0].owner;eq(d.kind,'scene',k+' 회귀: 2D 로 보이던 몹은 예전 그대로');eq(d.r1336Dying,undefined,k+' 회귀: 2D 표시 없음');}
{const w=make({noAdopt:true}),C=w.draw(w.fx('fisher'));eq(C.length,1,'경계: R1336 이 없어도 그려짐');eq(C[0].owner.kind,'scene','경계: R1336 이 없으면 2D 그대로');}
{const w=make();w.win.__STORYWORLD_MOB3D_DEATH_R1336__.set(false);eq(w.draw(w.fx('fisher'))[0].owner.kind,'scene','경계: R1336 끔이면 2D 그대로');}
{const w=make();w.sb.ctx={};w.sb.drawAssetFrame3=()=>true;let e=null;try{w.draw=null;w.sb.time=10;w.sb.drawBurnDeath3(w.fx('fisher'));}catch(x){e=x;}ok(!e&&!w.sb.err,'경계: 기록기가 없는 2D 캔버스에서도 오류 없음 '+(e||w.sb.err||''));}
{const w=make(),C=w.draw({sourceId:'m1',x:1,y:1,age:.1,r462:{look:{path:'assets/engine/flame.webp',name:'x'}}});eq(C[0].sourcePath,'assets/engine/flame.webp','회귀: 마을 사람이 아닌 죽음은 엔진 길');}
{const w=make(),fx=w.fx('fisher',{r2130Fly:{x:4,y:3,t:.4}});w.win.__STORYWORLD_ACTION_R2130__={pure:{flightAt:u=>({go:Math.max(0,Math.min(1,u))})}};eq(w.draw(fx,10)[0].owner.x,4,'날아가는 몸은 맞은 자리에서');eq(w.draw(fx,10.4)[0].owner.x,6,'떨어진 자리로');}
for(const f of ['bulmyeongwi-r760.js','mob-3d-death-r1336.js','mob3d-master-r1396.js','mob-3d-r1317.js','mob-3d-hf-r1410.js'])ok(rd('client-source/'+f)===rd('runtime-text/'+f),'원본 = 사본 '+f);
ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r2780/r2780-cpu-check.cjs'),'CI 줄');
{const s=rd('client-source/mob-3d-hf-r1410.js');ok(/sobokNew:\{[^}]*line:0x[4-7]/.test(s),'소복 처녀는 옅은 윤곽선(흰 옷에 검은 점선이 섰음)');ok(/inkOf=id=>NEW3D\[id\]\?\.line\?/.test(s),'윤곽선 색을 표에서 읽음');ok(!/herbWifeNew:\{[^}]*line:/.test(s),'다른 몹은 그대로');}
if(fail){console.log('R2780 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R2780 cpu-check PASS '+n);
