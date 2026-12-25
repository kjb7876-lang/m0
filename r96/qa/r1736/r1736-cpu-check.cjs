// R1736 CPU 검사: '말없이' 사라지는 적이 0.8초 동안 옛 그림(다른 몹 모습)으로 바뀌어 흐려지던 것.
//  때려서 잡으면(killEnemy) R462 재 소멸이 새 그림을 이어 쓴다(R1416). 그러나 사몽 '정화의 코어'에 닿은 적·구역이 정리돼 사라지는 적은
//  hp 0·deadAt 만 적히고 엔진 drawEnemy 가 0.8초 동안 흐려지게 그린다. 이때 R1377 표가 '죽은 적'이라며 손을 떼어 옛 그림이 나왔다
//  (클라우드 브라우저: 사몽 P-2 '뿌리에서 쏟아진 잔영' → m063.webp, kair04 '상위수문장 49' → guardian_49.webp).
//  ① 방금까지 새 그림이던 적은 흐려지는 동안에도 새 그림, 크기·발 자리 그대로. ② 좌우도 그대로. ③ 표 없는 적·한 번도 새 그림이 안 나온 적은 전처럼.
//  ④ 때려서 잡은 죽음(R1416)은 그대로. ⑤ 오래 안 그려진 적(3D 로 바뀜 등)은 새 그림을 억지로 쓰지 않는다. ⑥ 사몽 전용 표·보스도 같다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const r1377=rd('client-source/mob-dir-art-r1377.js'),r974=rd('client-source/move-dir-r974.js'),r974d=rd('client-source/move-dir-r974-data.js'),r462=rd('client-source/mob-death-r462.js');
const SH=(id,k,nn)=>({path:'assets/r1395/'+id+'/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(470)});
function full(id,game){return {name:game,game,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,
 sheets:{walk_side:SH(id,'walk_side',6),walk_up:SH(id,'walk_up',4),walk_down:SH(id,'walk_down',4),atk_side:SH(id,'atk_side',6),atk_up:SH(id,'atk_up',6),atk_down:SH(id,'atk_down',6)}};}
// 엔진: drawEnemy 가 옛 그림을 drawAssetFrame3 로 그리고(R462 가 엿봄) 그리기 명령을 남긴다(R1377 이 바꿔 끼움). 죽음은 drawBurnDeath3(fx).
function world(table,zone='dist01'){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Date,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(`var time=0,zoom=2,room={id:${JSON.stringify(zone)},enemies:[]},player={x:3,y:3},settings={},__burn=[],__draws=[];
  var ctx={commands:[],drawImage(){},fillRect(){},arc(){},ellipse(){},setTransform(){},save(){},restore(){},translate(){},scale(){},rotate(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},clip(){},fill(){},stroke(){},filter:'none',globalAlpha:1};
  var document={createElement(){return {width:0,height:0,getContext(){const cv=this;return {drawImage(im){cv.__p=String(im.src||'');},getImageData(x,y,W,H){const d=new Uint8ClampedArray(W*H*4);
    for(let yy=Math.floor(.25*H);yy<H;yy++)for(let xx=Math.floor(W*.3);xx<Math.ceil(W*.7);xx++)d[(yy*W+xx)*4+3]=255;return {data:d};}};}};}};
  function addImage(p){}function readyImage(p){const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:'http://x/m0/'+p,naturalWidth:512*n,naturalHeight:512,complete:true}};}
  function project(x,y){return {x:100+(x-3)*10,y:200+(y-3)*5};}
  function actorHeight(){return 60;}
  function sprite(p,x,y,h,o){__draws.push({fn:'sprite',path:p,h,flip:!!(o&&o.flip)});return true;}
  function drawAssetFrame3(p,f,x,y,h,o){__draws.push({fn:'frame',path:p,rect:f&&f.assetFrame&&f.assetFrame.sourceRect,pivot:f&&f.assetFrame&&f.assetFrame.pivot,vh:f&&f.assetFrame&&f.assetFrame.visibleHeight,h,flip:!!(o&&o.flip)});return true;}
  var OLD={path:'assets/r380/mobs/old-art.webp',assetFrame:{sourceRect:[0,0,200,400],pivot:[100,380],visibleHeight:300}};
  function drawEnemy(e){const P=project(e.x,e.y),h=100,w=50,top=P.y-h*.95,L=P.x-w/2,st=e.attack?'atk':e.__walk?'walk':'idle';
   drawAssetFrame3(OLD.path,OLD,P.x,P.y,h,{});
   ctx.commands.push({kind:'image',key:'enemy:'+e.nativeId,owner:{kind:'enemy'},image:{src:'http://x/m0/assets/test/'+st+'-'+e.nativeId+'.webp',complete:true},imageSize:[200,400],sourcePath:'assets/test/'+st+'-'+e.nativeId+'.webp',sourceRect:[0,0,200,400],style:{globalAlpha:1},points:[[L,top],[L+w,top],[L+w,top+h],[L,top+h]]});}
  function drawBurnDeath3(fx){__burn.push(fx.bodyPath);}
  function hitEnemy(){}function drawObjective(){}`,ctx);
 ctx.__STORYWORLD_AGE15_R1054__={on:true};
 // 옛 Dots 죽음 시트(R1065): 이름으로 옛 디자인 시트를 돌려준다
 ctx.__STORYWORLD_MOB_ATTACK_DOTS_R1065__={deathFrame(look,age){return /시험|재 나방/.test(look.name||'')?{path:'assets/r1111/mobs/old-death.webp',frame:{assetFrame:{sourceRect:[0,0,256,256],pivot:[128,240],visibleHeight:200}},id:'old'}:null;}};
 vm.runInContext(r974d,ctx);vm.runInContext(r974,ctx);ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:table};vm.runInContext(r1377,ctx);vm.runInContext(r462,ctx);return ctx;}
const run=(c,s)=>vm.runInContext(s,c);
function draw(c,e,step){run(c,'time+=1/30');if(step)step(e);run(c,'ctx.commands.length=0;__draws.length=0');c.drawEnemy(e);return run(c,'ctx.commands').find(k=>/enemy:/.test(k.key||''));}
const mob=(nid,name,o={})=>({id:'z:'+nid+'#'+name,nativeId:nid,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'chase',...o});
const walkStep=e=>{e.__walk=1;e.x+=.05;};
const H=k=>Math.abs(k.points[3][1]-k.points[0][1]),NEW=k=>/^assets\/r1395\//.test(k?.sourcePath||''),foot=k=>k.r1377Foot||[NaN,NaN];
// 엔진 말없는 죽음: 사몽 코어에 닿음(samong-r103) 과 같은 값
const silent=(c,e)=>{e.hp=0;e.deadRecorded=true;e.spawnState='dead';e.deadAt=run(c,'time');};
function fade(c,e){const L=[];for(let i=0;i<24;i++)L.push(draw(c,e));return L;}
for(const [name,o,zone,key] of [['일반 몹',{},'dist01','fa@dist01'],['중간보스',{midboss:true},'dist01','fa@dist01'],['보스',{boss:true},'dist01','fa@dist01']]){
 const c=world({[key]:full('fa','시험 짐승')},zone),e=mob('fa','시험 짐승',o);let k;for(let i=0;i<30;i++)k=draw(c,e,walkStep);ok(NEW(k),name+' 살아 있을 때 새 그림');
 const h0=H(k),f0=foot(k).slice(),flip0=k.points[1][0]<k.points[0][0];silent(c,e);const L=fade(c,e);
 ok(L.every(NEW),'① '+name+' 흐려지는 동안 새 그림 '+L.filter(NEW).length+'/'+L.length+' ('+(L.find(k=>!NEW(k))?.sourcePath||'')+')');
 ok(L.every(k=>Math.abs(H(k)/h0-1)<.06),'① '+name+' 크기 그대로');
 ok(L.every(k=>Math.hypot(foot(k)[0]-f0[0],foot(k)[1]-f0[1])<8),'① '+name+' 발 자리 그대로');
 ok(L.every(k=>(k.points[1][0]<k.points[0][0])===flip0),'② '+name+' 좌우 그대로');}
{// 왼쪽을 보던 적
 const c=world({'fa@dist01':full('fa','시험 짐승')}),e=mob('fa','시험 짐승');let k;for(let i=0;i<30;i++)k=draw(c,e,x=>{x.__walk=1;x.x-=.05;});const flip0=k.points[1][0]<k.points[0][0];silent(c,e);const L=fade(c,e);
 ok(L.every(k=>NEW(k)&&(k.points[1][0]<k.points[0][0])===flip0),'② 왼쪽으로 걷던 적도 그대로');}
{// ③ 표 없는 적, 새 그림이 한 번도 안 나온 적
 const c=world({'fa@dist01':full('fa','시험 짐승')}),o=mob('zz','표 없는 몹');for(let i=0;i<10;i++)draw(c,o,walkStep);silent(c,o);ok(fade(c,o).every(k=>/assets\/test\//.test(k.sourcePath)),'③ 표 없는 적은 전처럼 엔진 그림');
 const u=mob('fa','시험 짐승');silent(c,u);ok(fade(c,u).every(k=>/assets\/test\//.test(k.sourcePath)),'③ 새 그림이 한 번도 안 나온 적은 전처럼');}
{// ⑤ 1초 넘게 새 그림으로 안 그려진 적
 const c=world({'fa@dist01':full('fa','시험 짐승')}),e=mob('fa','시험 짐승');for(let i=0;i<20;i++)draw(c,e,walkStep);run(c,'time+=2');silent(c,e);ok(fade(c,e).every(k=>/assets\/test\//.test(k.sourcePath)),'⑤ 오래 안 그려진 적은 억지로 바꾸지 않음');}
{// ⑥ 사몽 전용 표
 const D=full('sm','뿌리에서 쏟아진 잔영');delete D.game;const c=world({'@samong:뿌리에서 쏟아진 잔영':D},'ep1a08'),e={...mob('m063','뿌리에서 쏟아진 잔영'),id:'sm103:1'};let k;for(let i=0;i<30;i++)k=draw(c,e,walkStep);ok(NEW(k),'⑥ 사몽 몹 새 그림');silent(c,e);const L=fade(c,e);ok(L.every(NEW),'⑥ 사몽 몹이 코어에 닿아 사라질 때도 새 그림 '+L.filter(NEW).length+'/'+L.length);}
{// ④ 때려서 잡은 죽음과 살아 있는 적의 판정 함수는 그대로
 const c=world({'fa@dist01':full('fa','시험 짐승')}),A=c.__STORYWORLD_MOB_DIR_ART_R1377__,e=mob('fa','시험 짐승');ok(A.wants(e)===true,'④ 산 적 wants 그대로');for(let i=0;i<20;i++)draw(c,e,walkStep);const p=A.lookOf(e.id)?.path;e.hp=0;ok(!!p&&A.lookOf(e.id)?.path===p,'④ 재 소멸이 쓰는 마지막 칸 그대로');
 ok(A.wants({...mob('fa','시험 짐승'),id:'없던 적',hp:0})===false,'④ 그려진 적 없는 죽은 적은 여전히 아님');ok(A.wants({...e,persona:true})===false&&A.wants({...e,disabled:true})===false,'④ 페르소나·꺼진 적 제외 그대로');}
console.log((fail?'FAIL ':'PASS ')+n+'/'+(n+fail));process.exit(fail?1:0);
