// R1419 CPU 검사(묶음57 추가 검수 SW-R1416-death-art-QA-20261202-B57-addendum ①, PR #1226 리뷰 r4765099682).
//  R1416 이후 새 2D 그림(R1377) 보스가 죽으면 R462 가 새 그림 몸으로 재 소멸을 그리는데, R92 보스 소멸(visual-r92-boss, 뿌리의 문지기 등 5보스 기본 켜짐)도
//  killEnemy 에서 따로 재생을 시작해 drawHero 뒤에 옛 assets/r92/boss/<id>-death.png 몸을 한 번 더 그렸다(두 몸 겹침).
//  고침: 새 그림 표정(R1377 lookOf)이 있고 R462 가 켜져 있으면 R92 는 그 보스 재생을 시작하지 않는다. 새 그림 없는 보스·R462 끔은 그대로 R92.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const r1377=rd('client-source/mob-dir-art-r1377.js'),r974=rd('client-source/move-dir-r974.js'),r974d=rd('client-source/move-dir-r974-data.js'),r462=rd('client-source/mob-death-r462.js'),r92=rd('client-source/visual-r92-boss.js');
const SH=(id,k,nn)=>({path:'assets/r1395/'+id+'/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(470)});
function full(id,game){return {name:game,game,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,
 sheets:{walk_side:SH(id,'walk_side',6),walk_up:SH(id,'walk_up',4),walk_down:SH(id,'walk_down',4),atk_side:SH(id,'atk_side',6),atk_up:SH(id,'atk_up',6),atk_down:SH(id,'atk_down',6)}};}
const INDEX={bosses:{'dist00-boss':{path:'assets/r92/boss/dist00-boss-death.png',cell:[256,256],pivot:[128,240],visibleHeight:200,sequence:[0,1,2,3],defaultOn:true},
 'zz-boss':{path:'assets/r92/boss/zz-boss-death.png',cell:[256,256],pivot:[128,240],visibleHeight:200,sequence:[0,1,2,3],defaultOn:true}}};
async function world(table,zone){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Date,Error,Promise,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
 ctx.window=ctx;ctx.fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve(INDEX)});ctx.StoryPhase1={};vm.createContext(ctx);
 vm.runInContext(`var time=0,zoom=2,zone=${JSON.stringify(zone)},room={id:${JSON.stringify(zone)},enemies:[]},player={x:3,y:3},settings={},__draws=[];
  var ctx={commands:[],drawImage(){},fillRect(){},arc(){},ellipse(){},setTransform(){},save(){},restore(){},translate(){},scale(){},rotate(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},clip(){},fill(){},stroke(){},filter:'none',globalAlpha:1};
  var document={getElementById(){return null;},createElement(){return {width:0,height:0,getContext(){const cv=this;return {drawImage(im){cv.__p=String(im.src||'');},getImageData(x,y,W,H){const d=new Uint8ClampedArray(W*H*4);
    for(let yy=Math.floor(.25*H);yy<H;yy++)for(let xx=Math.floor(W*.3);xx<Math.ceil(W*.7);xx++)d[(yy*W+xx)*4+3]=255;return {data:d};}};}};}};
  function addImage(p){}function readyImage(p){const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:'http://x/m0/'+p,naturalWidth:512*n,naturalHeight:512,complete:true}};}
  function project(x,y){return {x:100+(x-3)*10,y:200+(y-3)*5};}
  function actorHeight(){return 60;}
  function sprite(p,x,y,h,o){__draws.push({fn:'sprite',path:p,h});return true;}
  function drawAssetFrame3(p,f,x,y,h,o){__draws.push({fn:'frame',path:p,h});return true;}
  var OLD={path:'assets/r104/bosses/old-boss.webp',assetFrame:{sourceRect:[0,0,200,400],pivot:[100,380],visibleHeight:300}};
  function drawEnemy(e){if(!(e.hp>0))return;const P=project(e.x,e.y),h=100,w=50,top=P.y-h*.95,L=P.x-w/2;
   drawAssetFrame3(OLD.path,OLD,P.x,P.y,h,{});
   ctx.commands.push({kind:'image',key:'enemy:'+e.nativeId,owner:{kind:'enemy'},image:{src:'http://x/m0/assets/test/idle-'+e.nativeId+'.webp',complete:true},imageSize:[200,400],sourcePath:'assets/test/idle-'+e.nativeId+'.webp',sourceRect:[0,0,200,400],style:{globalAlpha:1},points:[[L,top],[L+w,top],[L+w,top+h],[L,top+h]]});}
  function killEnemy(e){if(e.deadRecorded)return;e.hp=0;e.deadRecorded=true;}
  function drawBurnDeath3(fx){__draws.push({fn:'burn',path:fx.bodyPath});}
  function drawHero(){}
  function hitEnemy(){}function drawObjective(){}`,ctx);
 ctx.__STORYWORLD_AGE15_R1054__={on:true};
 vm.runInContext(r92,ctx);/* 실제 순서: visual-r92-boss 가 R1377·R462 보다 앞 */
 vm.runInContext(r974d,ctx);vm.runInContext(r974,ctx);ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:table};vm.runInContext(r1377,ctx);vm.runInContext(r462,ctx);
 const run=s=>vm.runInContext(s,ctx);run('drawEnemy({id:"warm",nativeId:"x",hp:1,x:0,y:0,boss:true})');await new Promise(r=>setImmediate(r));return ctx;}
// 한 보스: 살아서 몇 프레임(새 그림 기억) → killEnemy → 죽음 .2초 동안 drawEnemy·drawBurnDeath3·drawHero 를 프레임마다
async function scene(o){const c=await world(o.table,o.zone),run=s=>vm.runInContext(s,c);if(o.r462off)c.__STORYWORLD_MOB_DEATH_R462__.set({on:false});
 const e={id:'z:'+o.nid+'#b',nativeId:o.nid,name:o.name,boss:true,x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'chase'};
 for(let i=0;i<12;i++){run('time+=1/30');e.x+=.02;e.__walk=1;run('ctx.commands.length=0');c.drawEnemy(e);}
 c.killEnemy(e);let r92=0,newBody=0,frames=0;const fx={type:'enemyBurnDeath',x:e.x,y:e.y,age:0,life:.72,sourceId:e.id,actorId:e.id,bodyPath:'assets/r104/bosses/old-boss-death.webp',bodyFrame:null,boss:true};
 for(let i=0;i<12;i++){run('time+=1/30;__draws.length=0;ctx.commands.length=0');fx.age+=1/30;c.drawEnemy(e);c.drawBurnDeath3(fx);c.drawHero();
  const d=run('__draws.slice()');const a=d.filter(x=>/assets\/r92\/boss\//.test(x.path)).length,b=d.filter(x=>/assets\/r1395\//.test(x.path)).length;r92+=a;newBody+=b;if(a&&b)frames++;}
 return {r92,newBody,both:frames,api:c.__STORYWORLD_VISUAL_R92_BOSS__.inspect().stats};}
(async()=>{
 const T={'dist00-boss@dist00':full('dist00-boss','뿌리의 문지기')};
 const s1=await scene({table:T,zone:'dist00',nid:'dist00-boss',name:'뿌리의 문지기'});
 ok(s1.newBody>0,'① 새 그림 보스 죽음: R462 새 그림 몸이 그려짐 ('+s1.newBody+')');
 ok(s1.r92===0,'① 새 그림 보스 죽음: R92 옛 소멸 몸을 함께 그리지 않음 (R92 그림 '+s1.r92+', 같은 프레임 둘 다 '+s1.both+')');
 const s2=await scene({table:{},zone:'zz',nid:'zz-boss',name:'시험 보스'});
 ok(s2.r92>0,'② 새 그림 없는 보스는 R92 소멸 그대로 ('+s2.r92+')');
 const s3=await scene({table:T,zone:'dist00',nid:'dist00-boss',name:'뿌리의 문지기',r462off:true});
 ok(s3.r92>0&&s3.newBody===0,'③ R462 끔이면 새 그림 보스도 R92 소멸 그대로 (R92 '+s3.r92+', 새 '+s3.newBody+')');
 console.log((fail?'FAIL ':'PASS ')+n+' ok, '+fail+' fail');process.exit(fail?1:0);})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
