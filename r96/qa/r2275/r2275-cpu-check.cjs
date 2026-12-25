// R2275 CPU 검사: 새 2D 그림이 없는 보스·중간보스(첫 동료의 악마잔영, 숨이 끊긴 전령의 그림자)가 죽는 순간 몸이 갑자기 작아지고 발 자리가 바뀌던 것.
//  원인: 살아 있을 때는 R104 자세 그림을 R1435 가 '일반 몹의 1.3~1.6배'로 키워 그리는데, 엔진 죽음(drawBurnDeath3)은 명목 키(actorHeight×spriteRect×defScale)로 그렸다.
//   헤드리스 실측: 전령의 그림자는 산 몸 약 190px 이 죽자마자 약 60px 이 되었다.
//  ① 엔진 죽음 몸 = 마지막으로 화면에 그려진 그 보스의 그림·칸·좌우·화면 높이·발 자리. ② 엔진 죽음 길은 그대로(한 번 부름). ③ 화면 배율이 바뀌어도 맞음.
//  ④ 회귀: 새 그림 보스는 재 소멸(엔진 안 씀), 일반 몹은 예전 기억, 불면귀 죽음 시트(fx.r764)·오래된(3초) 기억·한 번도 안 그려진 보스는 손대지 않음.
//  ⑤ 처치되지 않은 채(hp 0) 방에 남은 보스를 그려도 마지막 산 그림 기억이 바뀌지 않음.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const r1377=rd('client-source/mob-dir-art-r1377.js'),r974=rd('client-source/move-dir-r974.js'),r974d=rd('client-source/move-dir-r974-data.js'),r462=rd('client-source/mob-death-r462.js');
const SH=(id,k,nn)=>({path:'assets/r1395/'+id+'/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(470)});
function full(id,game){return {name:game,game,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,
 sheets:{walk_side:SH(id,'walk_side',6),walk_up:SH(id,'walk_up',4),walk_down:SH(id,'walk_down',4),atk_side:SH(id,'atk_side',6),atk_up:SH(id,'atk_up',6),atk_down:SH(id,'atk_down',6)}};}
// 엔진: drawEnemy 가 옛 그림을 drawAssetFrame3 로 그리고(R462 가 엿봄) 그리기 명령을 남긴다(R1377 이 바꿔 끼움). 죽음은 drawBurnDeath3(fx).
function world(table,zone='dist01',extra=''){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Date,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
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
  function drawEnemy(e){const P=project(e.x,e.y),h=e.__h||100,w=h/2,fl=e.__left,top=P.y-h*.95,L=fl?P.x+w/2:P.x-w/2,st=e.attack?'atk':e.__walk?'walk':'idle';
   drawAssetFrame3(OLD.path,OLD,P.x,P.y,h,{});
   ctx.commands.push({kind:'image',key:'enemy:'+e.nativeId,owner:{kind:'enemy'},image:{src:'http://x/m0/assets/test/'+st+'-'+e.nativeId+'.webp',complete:true},imageSize:[200,400],sourcePath:'assets/test/'+st+'-'+e.nativeId+'.webp',sourceRect:[0,0,200,400],style:{globalAlpha:1},points:(W=>[[L,top],[L+W,top],[L+W,top+h],[L,top+h]])(fl?-w:w)});}
  function drawBurnDeath3(fx){__burn.push(JSON.parse(JSON.stringify(fx)));}
  function hitEnemy(){}function drawObjective(){}`,ctx);if(extra)vm.runInContext(extra,ctx);
 ctx.__STORYWORLD_AGE15_R1054__={on:true};
 // 옛 Dots 죽음 시트(R1065): 이름으로 옛 디자인 시트를 돌려준다
 ctx.__STORYWORLD_MOB_ATTACK_DOTS_R1065__={deathFrame(look,age){return /시험|재 나방/.test(look.name||'')?{path:'assets/r1111/mobs/old-death.webp',frame:{assetFrame:{sourceRect:[0,0,256,256],pivot:[128,240],visibleHeight:200}},id:'old'}:null;}};
 vm.runInContext(r974d,ctx);vm.runInContext(r974,ctx);ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:table};vm.runInContext(r1377,ctx);vm.runInContext(r462,ctx);return ctx;}
const run=(c,s)=>vm.runInContext(s,c);
function draw(c,e,step){run(c,'time+=1/30');if(step)step(e);run(c,'ctx.commands.length=0;__draws.length=0');c.drawEnemy(e);return run(c,'ctx.commands').find(k=>/enemy:/.test(k.key||''));}
const mob=(nid,name,o={})=>({id:'z:'+nid+'#'+name,nativeId:nid,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'chase',...o});
const walkStep=e=>{e.__walk=1;e.x+=.05;};
// 죽음 한 장면: hp 0 → 엔진 fx(옛 몸 그림) → 나이 .2초에 drawBurnDeath3 → 그린 몸 그림들
function die(c,e,major){e.hp=0;const fx={type:'enemyBurnDeath',x:e.x,y:e.y,age:.2,life:.72,sourceId:e.id,actorId:e.id,bodyPath:'assets/r380/mobs/old-death-engine.webp',bodyFrame:null,bodyHeight:120,bodyDirection:'front',bakedFacing:'front',embers:[],bodyOptions:{flip:false,angle:0,filter:'saturate(.9)',alpha:1},rc150AshCacheKey:'옛 열쇠',...(e.__fx||{}),boss:!!e.boss,midboss:!!e.midboss};/* 엔진 spawnBurnDeath3 와 같게 보스 표시 */
 run(c,'__draws.length=0;__burn.length=0');c.drawBurnDeath3(fx);return {draws:run(c,'__draws.slice()'),burn:run(c,'__burn.slice()')};}
const H=k=>Math.abs(k.points[3][1]-k.points[0][1]);
const near=(a,b,t)=>Math.abs(a/b-1)<=t;
// 엔진이 이 fx 로 그릴 때의 화면 상자(drawAssetFrame3: 칸 높이 = 키/visibleHeight 배, 발 = pivot)
function box(c,fx){const a=fx.bodyFrame&&fx.bodyFrame.assetFrame;if(!a)return null;const P=c.project(fx.x,fx.y),k=fx.bodyHeight/a.visibleHeight,flip=fx.bakedFacing==='left'?fx.bodyDirection==='right':fx.bakedFacing==='right'?fx.bodyDirection==='left':false;
 return {h:a.sourceRect[3]*k,top:P.y-a.pivot[1]*k,flip,left:P.x-(flip?-1:1)*a.pivot[0]*k};}
for(const kind of ['boss','midboss'])for(const h of [60,100,190,331])for(const left of [false,true]){const t=kind+' '+h+'px '+(left?'왼쪽':'오른쪽');
 const c=world({}),e=mob('mb'+h,'표 없는 보스',{[kind]:true,__h:h,__left:left});let k;for(let i=0;i<10;i++)k=draw(c,e,walkStep);const {burn}=die(c,e),f=burn[0];
 ok(burn.length===1,'② '+t+': 엔진 죽음 한 번');ok(f.bodyPath===k.sourcePath,'① '+t+': 마지막 그림 '+f.bodyPath);const b=box(c,f);
 ok(b&&near(b.h,H(k),.01),'① '+t+': 화면 높이 '+(b&&b.h)+' ↔ '+H(k));ok(b&&Math.abs(b.top-k.points[0][1])<1,'① '+t+': 머리 자리 '+(b&&b.top)+' ↔ '+k.points[0][1]);
 ok(b&&b.flip===left,'① '+t+': 좌우');ok(b&&Math.abs(b.left-k.points[0][0])<1,'① '+t+': 옆 자리');}
{// ③ 죽는 동안 화면 배율이 바뀜
 const c=world({}),e=mob('mz','표 없는 보스',{midboss:true,__h:200});for(let i=0;i<10;i++)draw(c,e,walkStep);e.hp=0;const fx={type:'enemyBurnDeath',x:e.x,y:e.y,age:.2,life:.9,sourceId:e.id,bodyPath:'x',bodyFrame:null,bodyHeight:120,midboss:true};
 run(c,'__burn.length=0');c.drawBurnDeath3(fx);run(c,'zoom=3');c.drawBurnDeath3(fx);const B=run(c,'__burn');ok(near(B[1].bodyHeight/B[0].bodyHeight,1.5,.01),'③ 배율 2→3 이면 몸도 1.5배 '+B.map(b=>b.bodyHeight));}
{// ④ 회귀
 const D=full('nb','새 그림 보스');let c=world({'nb@dist01':D}),e=mob('nb','새 그림 보스',{boss:true});for(let i=0;i<20;i++)draw(c,e,walkStep);let r=die(c,e);
 ok(!r.burn.some(b=>b.bodyPath)&&r.draws.some(d=>d.path.startsWith('assets/r1395/nb/')),'④ 새 그림 보스는 재 소멸');
 c=world({});e=mob('zz','표 없는 몹');for(let i=0;i<10;i++)draw(c,e,walkStep);ok(c.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf(e.id)===null,'④ 표 없는 몹 lookOf 는 그대로 null');r=die(c,e);ok(r.draws.some(d=>d.path==='assets/r380/mobs/old-art.webp'),'④ 일반 몹은 예전 기억');
 const same=(name,o,pre)=>{const c=world({}),e=mob('q','표 없는 보스',{boss:true,...o});if(pre)pre(c,e);const {burn}=die(c,e),f=burn[0];ok(f&&f.bodyPath==='assets/r380/mobs/old-death-engine.webp'&&f.bodyHeight===120&&f.bodyFrame===null,'④ '+name+': 엔진 값 그대로 '+(f&&f.bodyPath));};
 same('한 번도 안 그려진 보스',{});same('불면귀 죽음 시트',{__fx:{r764:{who:'boss'}}},(c,e)=>{for(let i=0;i<5;i++)draw(c,e,walkStep);});
 same('3초 넘은 기억',{},(c,e)=>{for(let i=0;i<5;i++)draw(c,e,walkStep);run(c,'time+=4');});}
{// ⑤ hp 0 인 채 그려져도 기억은 산 그림
 const c=world({}),e=mob('hz','표 없는 보스',{boss:true,__h:180});let k;for(let i=0;i<5;i++)k=draw(c,e,walkStep);e.hp=0;e.__walk=0;e.__h=90;draw(c,e);const {burn}=die(c,e),f=burn[0];ok(f.bodyPath===k.sourcePath&&near(box(c,f)?.h||0,180,.01),'⑤ 산 그림 기억 유지 '+f.bodyPath);}
{// ⑥ 재가 되는 몸은 영웅을 가리는 이펙트가 아니라 몸이다: R350 '영웅 앞 이펙트 옅게'에서 뺀다(owner.r350). 불꽃·연기·앞서 그린 것은 그대로
 const emit=`const P=p=>ctx.commands.push({kind:'image',sourcePath:p,owner:OW,style:{globalAlpha:1}});`;
 // 엔진 재 소멸이 남기는 명령 흉내: r462 가 감싼 안쪽에서 나오게 새 세계의 엔진 함수를 바꾼다
 const c2=world({}, 'dist01',`var OW={kind:'scene',id:'scene'};drawBurnDeath3=function(fx){${emit}P('assets/vfx/burn-flame.webp');P('original-actor-canvas');ctx.commands.push({kind:'fill',owner:OW,paths:[]});};`);
 for(const [t,o] of [['보스',{boss:true}],['중간보스',{midboss:true}],['일반 몹',{}]]){run(c2,`ctx.commands=[{kind:'image',sourcePath:'original-actor-canvas',owner:OW}]`);
  const fx={type:'enemyBurnDeath',x:3,y:3,age:.1,life:.9,sourceId:'none'+t,bodyPath:'x',bodyFrame:null,bodyHeight:120,...o};c2.drawBurnDeath3(fx);const L=run(c2,'ctx.commands');
  ok(L.length===4&&L[2].owner.r350===true&&L[2].owner.kind==='scene','⑥ '+t+': 재가 되는 몸은 옅게에서 뺌');ok(!L[0].owner.r350&&!L[1].owner.r350&&!L[3].owner.r350&&!run(c2,'OW').r350,'⑥ '+t+': 앞서 그린 것·불꽃·면은 그대로');}
 // 새 그림 보스의 재 소멸(R462)도 몸만
 const D=full('nb','새 그림 보스'),c3=world({'nb@dist01':D},'dist01',`var OW={kind:'scene',id:'scene'};const d0=drawAssetFrame3;drawAssetFrame3=function(p,...a){ctx.commands.push({kind:'image',sourcePath:p,owner:OW});return d0(p,...a);};`);
 const b=mob('nb','새 그림 보스',{boss:true});for(let i=0;i<20;i++)draw(c3,b,walkStep);run(c3,'ctx.commands.length=0');die(c3,b);const L=run(c3,'ctx.commands').filter(k=>k.kind==='image'),B=L.filter(k=>k.sourcePath.startsWith('assets/r1395/nb/'));
 ok(B.length>0&&B.every(k=>k.owner.r350===true),'⑥ 새 그림 보스 몸 '+B.length);ok(L.filter(k=>!B.includes(k)).every(k=>!k.owner.r350),'⑥ 새 그림 보스 연기는 그대로');}
{// ⑦ 아주 큰 몸(화면 배율 뺀 키나 폭 300 넘음, 사몽 검은 뿌리 702)은 엔진 가림막(192칸)이 굵은 네모로 깨져 보인다 → 새 그림 보스와 같은 어두운 재로, 처음부터 옅어지며. 그보다 작으면 엔진 재 소멸 그대로
 for(const kind of ['boss','midboss'])for(const [h,big] of [[1200,true],[620,true],[580,false],[380,false]]){const c=world({}),e=mob('g'+h,'큰 보스',{[kind]:true,__h:h});let k;for(let i=0;i<10;i++)k=draw(c,e,walkStep);const {burn,draws}=die(c,e),own=draws.filter(d=>d.path===k.sourcePath);
  if(big){ok(!burn.some(b=>b.bodyPath),'⑦ '+kind+' '+h+': 엔진 가림막 안 씀');ok(own.length===1&&near(own[0].h,h,.01),'⑦ '+kind+' '+h+': 제 몸 한 번, 키 그대로 '+JSON.stringify(own));}
  else ok(burn.length===1&&burn[0].bodyPath===k.sourcePath,'⑦ '+kind+' '+h+': 엔진 그대로');}
 const c=world({},'dist01',"const d0=drawAssetFrame3;drawAssetFrame3=function(p,...a){const o=a[4]||{};ctx.commands.push({kind:'image',al:o.alpha??1,sourcePath:'http://x/m0/'+p+'?v=1',order:ctx.commands.length,owner:{kind:'scene',id:'scene'}});return d0(p,...a);};");
 const go=(h,age)=>{const e=mob('o'+h+age,'큰 보스',{boss:true,__h:h});let k;for(let i=0;i<10;i++)k=draw(c,e,walkStep);run(c,"ctx.commands=[{kind:'image',sourcePath:'floor',order:0,owner:{kind:'scene'}},{kind:'image',sourcePath:'prop',order:1,spatialRole:'body',owner:{kind:'prop'}},{kind:'image',sourcePath:'hero',order:2,spatialRole:'body',owner:{kind:'hero'}}]");const p0=k.sourcePath;e.hp=0;c.drawBurnDeath3({type:'enemyBurnDeath',x:3,y:3,age,life:.9,sourceId:e.id,bodyPath:'x',bodyHeight:120,boss:true});return [run(c,'ctx.commands').slice(3),p0];};
 {const A=[.02,.15,.45,.9].map(a=>go(1200,a)[0].find(q=>q.owner.r350)?.al??0);ok(A[0]>.9&&A[1]<.95&&A[2]<.6&&A[3]<.1&&A.every((v,i)=>!i||v<A[i-1]),'⑦ 넓은 몸이 검은 덩어리로 남지 않게 처음부터 고르게 옅어짐 '+A);}
 ok(go(1200,.15)[0].some(q=>q.owner.r350),'⑦ 큰 몸도 옅게에서 뺌');ok(go(1200,1.3)[0].length===0,'⑦ 끝나면 아무것도 안 남음');}
console.log(JSON.stringify({n:n+fail,fail}));process.exit(fail?1:0);
