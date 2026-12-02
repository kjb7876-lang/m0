// R1418 CPU 검사(사용자 2026-12-02 외부 검수 "발록은 죽는 순간 작아지고, 뿌리의 문지기는 옛 그림과 새 그림이 겹치는 경우").
//  헤드리스 재현: ① 발록 — 살아 있을 때 새 그림 몸 244px(R1229 발록 크기 고정이 R1377 칸을 뒤에서 키움)인데 죽음(R462)은 R1377 이 칸을 놓을 때 키(126px, 52%)로 그림.
//   ② 뿌리의 문지기 — R620 보스 움직임의 교차 보간 잔상(r620Ghost, 투명도 .61·.27)이 옛 r104 그림으로 새 그림 위에 겹침(260프레임 중 50).
//  ① lookOf 의 몸 키는 그 프레임 마지막(뒤 단계가 고친) 그리기 명령 크기를 따른다. ② 새 2D 표(R1377 wants) 보스는 R620 교차 잔상을 만들지 않는다(표 없는 보스는 그대로).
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
// 죽음 한 장면: hp 0 → 엔진 fx(옛 몸 그림) → 나이 .2초에 drawBurnDeath3 → 그린 몸 그림들
function die(c,e,major){e.hp=0;const fx={type:'enemyBurnDeath',x:e.x,y:e.y,age:.2,life:.72,sourceId:e.id,actorId:e.id,bodyPath:'assets/r380/mobs/old-death-engine.webp',bodyFrame:null,boss:!!e.boss,midboss:!!e.midboss};/* 엔진 spawnBurnDeath3 와 같게 보스 표시 */
 run(c,'__draws.length=0;__burn.length=0');c.drawBurnDeath3(fx);return {draws:run(c,'__draws.slice()'),burn:run(c,'__burn.slice()')};}
const H=k=>Math.abs(k.points[3][1]-k.points[0][1]);

const r620=rd('client-source/boss-motion-r620.js');
{// ① 뒤 단계가 새 그림 칸을 키우면(발록 R1229) 죽음 몸 키도 그 크기
 const D=full('fb','시험 짐승'),c=world({'fb@dist01':D}),e=mob('fb','시험 짐승');let k;for(let i=0;i<20;i++)k=draw(c,e,walkStep);
 const P=k.points,fx=(P[2][0]+P[3][0])/2,fy=P[3][1];k.points=P.map(([x,y])=>[fx+(x-fx)*2,fy+(y-fy)*2]);/* R1229 처럼 발 기준 2배 */
 const L=c.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf(e.id),vis2=H(k)*D.vis/D.cell;
 ok(L&&Math.abs(L.h*2/vis2-1)<.02,'① look height follows the final drawn cell (×2 after R1377: '+(L&&(L.h*2).toFixed(1))+' vs '+vis2.toFixed(1)+')');
 const {draws}=die(c,e),body=draws.filter(d=>d.path.startsWith('assets/r1395/fb/'));ok(body.length&&Math.abs(body[0].h/vis2-1)<.03,'① death body height = final alive height ('+(body[0]&&body[0].h)+' vs '+vis2.toFixed(1)+')');
 e.hp=100;for(let i=0;i<3;i++)k=draw(c,e,walkStep);const L2=c.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf(e.id),v1=H(k)*D.vis/D.cell;ok(L2&&Math.abs(L2.h*2/v1-1)<.02,'① without later scaling: look height = drawn height ('+(L2&&(L2.h*2).toFixed(1))+' vs '+v1.toFixed(1)+')');}
{// ② R620 교차 잔상: 새 2D 표 보스는 만들지 않음, 표 없는 보스는 그대로
 function bw(wantsNew){const c={Math,String,Number,Array,Object,JSON,Map,WeakMap,Set,Symbol,isFinite,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}}};c.window=c;vm.createContext(c);
  vm.runInContext(`var time=0,room={id:'z'},player={x:0,y:0},ctx={commands:[]};function addImage(){}function readyImage(p){return {ready:true,image:{src:p}};}
   function drawEnemy(e){const p=e.attack?'assets/r104/bosses/zz-boss-p2.webp':'assets/r104/bosses/zz-boss-p4.webp';ctx.commands.push({kind:'image',owner:{kind:'enemy'},image:{src:p},sourcePath:p,sourceRect:[0,0,400,400],style:{globalAlpha:1},points:[[50,100],[150,100],[150,200],[50,200]]});}`,c);
  c.__STORYWORLD_MOB_DIR_ART_R1377__={wants:e=>!!wantsNew};vm.runInContext(r620,c);
  const e={id:'b',nativeId:'zz-boss',name:'시험 보스',boss:true,x:3,y:3,hp:100,hitTimer:0};let ghosts=0;
  for(let i=0;i<60;i++){vm.runInContext('time+=1/30',c);e.attack=(i%6)<3?{elapsed:0}:null;vm.runInContext('ctx.commands.length=0',c);c.drawEnemy(e);ghosts+=vm.runInContext('ctx.commands',c).filter(k=>k.r620Ghost).length;}return ghosts;}
 const g0=bw(false),g1=bw(true);
 ok(g0>0,'② boss without new 2D art keeps R620 cross-fade ghosts ('+g0+')');
 ok(g1===0,'② boss with new 2D art (R1377 wants) gets no R620 cross-fade ghost of engine art ('+g1+')');}
{// ③ 무한생존: 표 이름 끝 번호(R1395 '기계화 망각거미 1')를 이름 맞춤에서 뗀다 — 같은 지역 다른 엔진 id 로 나온 '기계화 망각거미'(u202-e2, 그 id 표는 복종 봉인구)
 const T={'x1@zz':{...full('x1','시험 거미 1'),name:'시험 거미 1'},'x2@zz':full('x2','복종 시험구')};const c=world(T,'zz'),W=c.__STORYWORLD_MOB_DIR_ART_R1377__;
 let k;const e=mob('x2','시험 거미');for(let i=0;i<6;i++)k=draw(c,e,walkStep);
 ok(W.wants(e)&&String(k.sourcePath).startsWith('assets/r1395/x1/'),'③ "시험 거미" on another id → table "시험 거미 1" ('+k.sourcePath+')');
 const g=mob('x2','복종 시험구');for(let i=0;i<6;i++)k=draw(c,g,walkStep);ok(String(k.sourcePath).startsWith('assets/r1395/x2/'),'③ own-id mob keeps its table ('+k.sourcePath+')');
}
console.log((fail?'FAIL ':'PASS ')+n+' ok, '+fail+' fail');process.exit(fail?1:0);
