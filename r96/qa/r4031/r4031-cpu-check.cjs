'use strict';
/* R4031(사용자 2026-12-31 카드 "필요할 때만 받기"): 새 3D 몸이 서는 몹은 2D 공격·걷기·피격 시트를 받지 않는다(서 있는 시트 한 장만).
 * ① 3D 길이 열려 있고 몸이 보이면 서 있는 시트만 받고, 때리고 걷고 맞아도 그 시트로 자리를 잡는다(3D 크기 기준이 흔들리지 않게)
 * ② 모델이 오는 동안에도 몸 그림이 비지 않는다  ③ 3D 가 꺼졌거나, 그 몹의 3D 가 없거나, 읽기에 실패하면 바로 모두 받는다
 * ④ 그래픽이 끊기거나 마릿수 한도에 걸려 몸이 안 보이면 잠시 뒤 모두 받는다. 받는 동안은 서 있는 그림, 받은 뒤엔 예전 동작
 * ⑤ 방 입장·일기토 미리 받기도 같다  ⑥ 설 그림이 없는 표는 그대로  ⑦ 끄기 스위치  ⑧ 3D 손잡이가 아예 없으면 예전 그대로 */
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0,bad=0;const ok=(m,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+m+(p||d===undefined?'':' '+JSON.stringify(d)));};
const src=rd('client-source/mob-dir-art-r1377.js'),r974=rd('client-source/move-dir-r974.js'),r974d=rd('client-source/move-dir-r974-data.js');
const SH=(k,c)=>({path:'assets/r1395/test/'+k+c+'.webp',n:c,feet:Array(c).fill(488)});
const MOVES={walk_side:SH('walk_side',6),walk_up:SH('walk_up',4),walk_down:SH('walk_down',4),atk_side:SH('atk_side',6),atk_up:SH('atk_up',6),atk_down:SH('atk_down',6)};
const entry=(id,o={})=>({name:'시험 몹',cell:512,foot:488,cx:256,vis:340,idle:[{path:'assets/test/donor-'+id+'.webp',rect:[0,0,200,400],body:300,bbox:[0,0,200,350]}],sheets:{...MOVES,...(o.idle?{idle_side:SH('idle_side',4),hit_side:SH('hit_side',3)}:{})},...(o.full===false?{}:{full:1})});
function world(o={}){const store={...(o.store||{})},ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,performance:{now:()=>0},setTimeout:f=>{f();return 1;},setInterval:f=>{ctx.tick=f;return 1;},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}}};
 ctx.window=ctx;ctx.asked=new Set();ctx.ready=new Set();ctx.auto=o.auto!==false;vm.createContext(ctx);
 const B=ctx.B={host:true,lane:true,state:'on',boss:'no'};
 if(!o.none){ctx.__STORYWORLD_MOB3D_R1410__={host3d:()=>B.host,lane:()=>B.host&&B.lane,body3d:()=>B.host&&B.lane?B.state:'no'};ctx.__STORYWORLD_BOSS3D_R1590__={shows:()=>B.host&&B.boss==='on',body3d:()=>B.host?B.boss:'no'};}
 vm.runInContext(`var time=0,room={id:'tz00',enemies:[]},player={x:3,y:3},ctx={commands:[]};
  function addImage(p){asked.add(p);if(auto)ready.add(p);}
  function readyImage(p){if(!ready.has(p))return {ready:false};const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:'http://x/m0/'+p,naturalWidth:512*n,naturalHeight:512}};}
  function project(x,y){return {x:100+(x-3)*10,y:200+(y-3)*5};}
  function drawEnemy(e){const P=project(e.x,e.y),h=100,w=50,top=P.y-h*.95,L=P.x-w/2;
   ctx.commands.push({kind:'image',key:'enemy:'+e.nativeId,owner:{kind:'enemy'},image:{src:'http://x/m0/assets/test/x.webp'},imageSize:[200,400],sourcePath:'assets/test/'+(e.hitTimer>0?'hurt-':'donor-')+e.nativeId+'.webp',sourceRect:[0,0,200,400],style:{globalAlpha:1},points:[[L,top],[L+w,top],[L+w,top+h],[L,top+h]]});}`,ctx);
 vm.runInContext(r974d,ctx);vm.runInContext(r974,ctx);ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:o.table};vm.runInContext(src,ctx);return ctx;}
const draw=(c,e,dt=1/30)=>{vm.runInContext('time+='+dt+';ctx.commands.length=0',c);c.drawEnemy(e);return vm.runInContext('ctx.commands',c).find(k=>/enemy:/.test(k.key||''));};
const mob=id=>({id:id+'#1',nativeId:id,name:'시험 몹',x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'chase'});
const mine=c=>[...c.asked].filter(p=>/r1395\/test/.test(p)).map(p=>p.split('/').pop().replace(/\d*\.webp/,'')).sort();
const hit=(c,e,t)=>{e.attack={kind:'melee',phase:'windup',startedAt:t,hitAt:t+.4,endAt:t+.8,windup:.4,angle:0};e.state='attack';};
// 서기, 걷기, 맞기, 때리기를 모두 지나간다. 그린 칸의 시트 이름들을 돌려준다
function play(c,e){const seen=new Set(),add=k=>seen.add(k?String(k.sourcePath).split('/').pop().replace(/\d*\.webp/,''):'(없음)');for(let i=0;i<10;i++)add(draw(c,e));
 for(let i=0;i<20;i++){e.x+=.08;add(draw(c,e));}for(let i=0;i<20;i++){e.y-=.08;add(draw(c,e));}
 e.hitTimer=.12;for(let i=0;i<3;i++)add(draw(c,e));e.hitTimer=0;hit(c,e,vm.runInContext('time',c));for(let i=0;i<20;i++)add(draw(c,e));e.attack=null;e.state='chase';for(let i=0;i<5;i++)add(draw(c,e));return [...seen].sort();}
const ALL=['atk_down','atk_side','atk_up','walk_down','walk_side','walk_up'],ALLI=[...ALL,'hit_side','idle_side'].sort(),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
for(const [t,idle,stand] of [['대기 시트가 있는 몹',true,'idle_side'],['대기 시트가 없는 몹(중립 칸)',false,'walk_side']]){
 const c=world({table:{m:entry('m',{idle})}}),e=mob('m');c.B.state='new';draw(c,e);c.B.state='on';const S=play(c,e);
 ok('① '+t+': 서 있는 시트만 받는다',eq(mine(c),[stand]),mine(c));ok('① '+t+': 늘 그 시트로 자리를 잡는다',eq(S,[stand]),S);}
{const c=world({table:{m:entry('m',{idle:true})}}),e=mob('m');c.B.state='load';const S=play(c,e);ok('② 모델이 오는 동안 서 있는 그림으로 보인다',eq(S,['idle_side'])&&eq(mine(c),['idle_side']),[S,mine(c)]);}
{const c=world({table:{m:entry('m',{idle:true})}}),e=mob('m');c.B.state='load';for(let i=0;i<700;i++)draw(c,e,1/60);ok('② 모델이 10초 넘게 안 오면 모두 받는다',eq(mine(c),ALLI),mine(c));}
for(const [t,f] of [['3D 를 끔',B=>B.lane=false],['3D 화면이 아예 없음',B=>B.host=false],['이 몹의 3D 가 없음(또는 읽기 실패)',B=>B.state='no']]){
 const c=world({table:{m:entry('m',{idle:true})}}),e=mob('m');f(c.B);draw(c,e);ok('③ '+t+': 첫 장면에 모두 받는다',eq(mine(c),ALLI),mine(c));const S=play(c,e);ok('③ '+t+': 예전 동작 그대로',S.includes('walk_side')&&S.includes('atk_side')&&S.includes('hit_side')&&S.includes('idle_side'),S);}
{const c=world({table:{m:entry('m',{idle:true})}}),e=mob('m');for(let i=0;i<30;i++)draw(c,e);const a=mine(c);c.B.host=false;draw(c,e);ok('④ 그래픽이 끊기면 바로 모두 받는다',eq(a,['idle_side'])&&eq(mine(c),ALLI),[a,mine(c)]);}
{const c=world({table:{m:entry('m',{idle:true})}}),e=mob('m');for(let i=0;i<30;i++)draw(c,e);c.B.state='wait';for(let i=0;i<60;i++)draw(c,e);const a=mine(c);for(let i=0;i<90;i++)draw(c,e);
 ok('④ 잠깐(2초) 안 보이는 것으로는 받지 않는다',eq(a,['idle_side']),a);ok('④ 몸이 4초 넘게 안 보이면(마릿수 한도) 모두 받는다',eq(mine(c),ALLI),mine(c));const S=play(c,e);ok('④ 그 뒤로 예전 동작',S.includes('atk_side')&&S.includes('walk_side'),S);}
{const c=world({table:{m:entry('m',{idle:true})},auto:false}),e=mob('m');draw(c,e);c.ready.add('assets/r1395/test/idle_side4.webp');for(let i=0;i<10;i++)draw(c,e);c.B.host=false;const S=play(c,e);
 ok('④ 끊긴 뒤 받는 동안에도 서 있는 새 그림이 보인다',eq(S,['idle_side']),S);}
{const c=world({table:{b:entry('b',{idle:true})}}),e=Object.assign(mob('b'),{boss:true});c.B.state='no';c.B.boss='load';draw(c,e);c.B.boss='on';const S=play(c,e);ok('① 새 3D 보스도 서 있는 시트만',eq(mine(c),['idle_side'])&&eq(S,['idle_side']),[mine(c),S]);
 c.B.boss='no';draw(c,e);ok('③ 보스의 3D 가 안 되면 모두 받는다',eq(mine(c),ALLI),mine(c));}
{const c=world({table:{m:entry('m',{idle:true})}});vm.runInContext("room.enemies=[{id:'m#1',nativeId:'m',name:'시험 몹',hp:9}]",c);c.B.state='new';c.tick();ok('⑤ 방 입장: 서 있는 시트만',eq(mine(c),['idle_side']),mine(c));
 const d=world({table:{m:entry('m',{idle:true})}});vm.runInContext("room.enemies=[{id:'m#1',nativeId:'m',name:'시험 몹',hp:9}]",d);d.B.host=false;d.tick();ok('⑤ 방 입장, 3D 없음: 모두',eq(mine(d),ALLI),mine(d));}
for(const h of [true,false]){const c=world({table:{'m@tz09':entry('m',{idle:true})}});c.B.host=h;c.__STORYWORLD_MOB_DIR_ART_R1377__.warmDuel('m','시험 몹','tz09');ok('⑤ 일기토 미리 받기: '+(h?'3D 면 한 장':'2D 면 모두'),eq(mine(c),h?['idle_side']:ALLI),mine(c));}
{const c=world({table:{m:entry('m',{full:false})}}),e=mob('m');draw(c,e);ok('⑥ 설 그림이 없는 표는 그대로 모두',eq(mine(c),ALL),mine(c));}
{const c=world({table:{m:entry('m',{idle:true})},store:{'storyworld.r4031.lite':'off'}}),e=mob('m');draw(c,e);ok('⑦ 끄면 예전처럼 모두',eq(mine(c),ALLI),mine(c));}
{const c=world({table:{m:entry('m',{idle:true})},none:true}),e=mob('m');draw(c,e);ok('⑧ 3D 손잡이가 없으면 예전처럼 모두',eq(mine(c),ALLI),mine(c));}
{const c=world({table:{m:entry('m',{idle:true})}}),e=mob('m');c.B.state='new';draw(c,e);const d0=vm.runInContext('ctx.commands',c).length;c.B.state='wait';for(let i=0;i<300;i++){vm.runInContext('time+=1/30;ctx.commands.length=0',c);c.__STORYWORLD_MOB_DIR_ART_R1377__.post(e,vm.runInContext('ctx.commands',c),0);}
 ok('④ 화면 밖이라 안 그려지는 동안은 기다린 시간으로 세지 않는다',d0>0&&eq(mine(c),['idle_side']),mine(c));}
// 손잡이가 실제 파일에 있는가(이름이 바뀌면 조용히 예전 동작으로 돌아가므로)
{const a=rd('client-source/mob-3d-hf-r1410.js'),b=rd('client-source/boss3d-atelier-r1590.js');ok('⑨ R1410 에 host3d·lane·body3d',/host3d:/.test(a)&&/\blane:/.test(a)&&/body3d:/.test(a));ok('⑨ R1590 에 body3d',/body3d[,:]/.test(b));}
console.log((bad?'FAIL ':'PASS ')+(n-bad)+'/'+n);process.exit(bad?1:0);
