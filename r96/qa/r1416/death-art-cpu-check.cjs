// R1416 CPU 검사: 몹이 죽을 때 옛 2D 그림이 나오던 것(사용자 2026-12-02 "몹들죽을때예전몹그림안나오게").
//  헤드리스 전수(qa/r1416/death-census.mjs, dist01·hando03): 새 2D 표(R1377·R1390·R1392·R1394·R1395) 몹 65마리 모두 죽는 장면이 옛 그림 —
//   (가) R462 죽음(재 소멸)은 '살아 있을 때 마지막 몸 그림'을 drawEnemy 안의 sprite/drawAssetFrame3 로 기억하는데, R1377 새 그림은 그 뒤(R974 바깥 post)에
//        그리기 명령만 바꿔 끼우므로 기억되는 건 엔진 옛 그림이었다.
//   (나) 옛 그림 이름으로 R1065 옛 Dots 죽음 시트(md-72-ash-moth-death 등 옛 디자인)를 골랐다.
//   (다) 보스·중간보스는 R462 밖이라 엔진 쓰러짐(profile.frames.death 옛 그림)이 그대로.
//  ① 새 시트를 그린 몹은 R1377 이 그 칸(경로·칸·발 기준점·몸 키·좌우)을 lookOf 로 내놓는다. 표 없는 몹은 null(회귀).
//  ② R462 재 소멸은 새 그림 칸으로 그린다(옛 그림·옛 Dots 죽음 시트 안 씀). 그린 크기 = 살아 있을 때 몸 키.
//  ③ 보스·중간보스도 새 그림이 있으면 같은 재 소멸로 새 그림. ④ 새 그림 없는 몹은 예전 그대로(옛 기억 그림·Dots 죽음 시트, 보스는 엔진).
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
{// ① R1377 lookOf
 const D=full('fa','시험 짐승'),c=world({'fa@dist01':D}),e=mob('fa','시험 짐승'),A=c.__STORYWORLD_MOB_DIR_ART_R1377__;let k;for(let i=0;i<20;i++)k=draw(c,e,walkStep);
 ok(typeof A.lookOf==='function','① R1377 exposes lookOf');const L=A.lookOf&&A.lookOf(e.id);
 ok(L&&L.path===k.sourcePath,'① lookOf path = last drawn new sheet ('+(L&&L.path)+' vs '+k.sourcePath+')');
 ok(L&&JSON.stringify(L.frame.assetFrame.sourceRect)===JSON.stringify(k.sourceRect),'① lookOf cell = drawn cell');
 ok(L&&L.frame.assetFrame.pivot[0]===256&&L.frame.assetFrame.pivot[1]===470,'① pivot = sheet foot point (cx, feet row)');
 const vis=H(k)*D.vis/D.cell;ok(L&&Math.abs(L.h*2/vis-1)<.02,'① look height × zoom = drawn body height ('+(L&&L.h*2)+' vs '+vis.toFixed(1)+')');
 const drawnFlip=k.points[1][0]<k.points[0][0];ok(L&&L.flip===drawnFlip,'① flip matches drawn facing');
 e.x-=3;for(let i=0;i<10;i++)draw(c,e,x=>{x.__walk=1;x.x-=.05;});k=draw(c,e,x=>{x.__walk=1;x.x-=.05;});const L2=A.lookOf?.(e.id);ok(L2&&L2.flip===(k.points[1][0]<k.points[0][0]),'① flip follows walking left');
 ok(A.lookOf?.('nope')===null,'① unknown id → null');
 const o=mob('zz','표 없는 몹');for(let i=0;i<10;i++)draw(c,o,walkStep);ok(A.lookOf?.(o.id)===null,'① mob without table → null (engine art untouched)');}
{// ② R462 재 소멸은 새 그림
 const D=full('fb','시험 짐승'),c=world({'fb@dist01':D}),e=mob('fb','시험 짐승');let k;for(let i=0;i<20;i++)k=draw(c,e,walkStep);
 const {draws}=die(c,e),body=draws.filter(d=>!/assets\/(vfx|r190|r411|r1359|r976|r108)\//.test(d.path));
 ok(body.length>0,'② death draws a body ('+JSON.stringify(draws.map(d=>d.path))+')');
 ok(body.every(d=>d.path.startsWith('assets/r1395/fb/')),'② death body is the new sheet only ('+body.map(d=>d.path).join(',')+')');
 ok(!body.some(d=>/old/.test(d.path)),'② no old art / old Dots death sheet in death');
 const vis=H(k)*D.vis/D.cell;ok(body.length&&Math.abs(body[0].h/vis-1)<.03,'② death body height = alive body height ('+(body[0]&&body[0].h)+' vs '+vis.toFixed(1)+')');
 ok(body.length&&JSON.stringify(body[0].rect)===JSON.stringify(k.sourceRect),'② death uses the last drawn cell');}
{// ③ 보스·중간보스도 새 그림이면 재 소멸로 새 그림
 const D=full('bb','시험 우두머리'),c=world({'bb@dist01':D});for(const o of [{boss:true},{midboss:true}]){const e=mob('bb','시험 우두머리',o);for(let i=0;i<20;i++)draw(c,e,walkStep);
  const {draws,burn}=die(c,e),body=draws.filter(d=>!/assets\/(vfx|r190|r411|r1359|r976|r108)\//.test(d.path));
  ok(burn.filter(Boolean).length===0,'③ '+Object.keys(o)[0]+': engine old death body not drawn ('+JSON.stringify(burn)+')');ok(body.length&&body.every(d=>d.path.startsWith('assets/r1395/bb/')),'③ '+Object.keys(o)[0]+': death body new sheet ('+body.map(d=>d.path).join(',')+')');}}
{// ⑤ 3초 넘게 새 그림으로 안 그려진 몹(3D 로 바뀜 등)은 옛 기억 그대로
 const D=full('fs','시험 짐승'),c=world({'fs@dist01':D}),e=mob('fs','시험 짐승');for(let i=0;i<20;i++)draw(c,e,walkStep);run(c,'time+=4');
 ok(c.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)===null,'⑤ stale new look (4 s) not offered');}
{// ④ 회귀: 새 그림 없는 몹은 예전 그대로
 const c=world({});const e=mob('ox','재 나방');for(let i=0;i<5;i++)draw(c,e,walkStep);
 const {draws}=die(c,e);ok(draws.some(d=>d.path==='assets/r1111/mobs/old-death.webp'),'④ mob without new art keeps its Dots death sheet');
 const g=mob('oy','다른 몹');for(let i=0;i<5;i++)draw(c,g,walkStep);const r2=die(c,g);ok(r2.draws.some(d=>d.path==='assets/r380/mobs/old-art.webp'),'④ mob without new art keeps its remembered body');
 const b=mob('ob','다른 보스',{boss:true});for(let i=0;i<5;i++)draw(c,b,walkStep);const r3=die(c,b);ok(r3.burn.length===1,'④ boss without new art → engine death as before');}
console.log((fail?'FAIL ':'PASS ')+n+' ok, '+fail+' fail');process.exit(fail?1:0);
