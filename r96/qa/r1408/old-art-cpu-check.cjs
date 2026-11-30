// R1408 CPU 검사: 새 2D 몹 그림(R1390·R1392·R1394·R1395 전면 재설계, 표 full·anyRef)이 실제 플레이에서 옛 그림으로 나오던 것.
//  사용자 2026-11-30 "새로운 2d자산몹이 나오고 적용되었는데 예전 2d몹이 나오는문제수정개선".
//  헤드리스 전수(qa/r1408/census.mjs, dist00·dist01): 표에 든 몹도 새 그림 0% —
//   (가) anyRef 몹은 '서 있을 때만' 크기 기준을 배워서, 쫓아오고 때리기만 하는 몹(실제 플레이 대부분)은 기준이 끝내 없어 엔진 옛 그림 그대로.
//   (나) 같은 지역에서 같은 엔진 id 를 다른 이름 몹이 같이 쓴다 → id 표의 game 이름이 안 맞으면 버리기만 해서, 같은 지역 다른 id 표(이름이 맞는)를 못 씀
//       (보랏빛 알집지기 4 = dist01-sp1, 표는 dist01-sp2 / 재 나방 우두머리 = dist01-s1 / 뿌리 추적자 = a11-c1).
//   (다) 알파 몸통 재기(abox)가 그림이 아직 안 실린 첫 순간의 '모름(null)'을 영구 캐시.
//  ① 처음부터 걷기만 하는 full 몹 → 몇 칸 안에 새 walk 시트. ② 처음부터 때리기만 하는 full 몹 → 새 atk 시트.
//  ③ 움직이며 배운 임시 기준은 처음 서 있을 때 그 대기 크기로 바로 바뀐다(크기 흔들림 없음).
//  ④ 같은 지역 이름 맞춤: 다른 id 표라도 이름 줄기가 맞으면 그 표, 더 긴 이름이 먼저. ⑤ 이름 안 맞는 몹(표에 없는 다른 몹)·다른 지역은 그대로 옛 그림(회귀).
//  ⑥ 그림이 늦게 실려도 실린 뒤 기준을 배운다. ⑦ full 아닌 R1377 몹(엔진 대기 표)은 지금 그대로 — 대기를 못 봤으면 바꾸지 않는다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const src=rd('client-source/mob-dir-art-r1377.js'),r974=rd('client-source/move-dir-r974.js'),r974d=rd('client-source/move-dir-r974-data.js');
const SH=(id,k,nn)=>({path:'assets/r1395/'+id+'/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(488)});
function full(id,game,extra={}){return {name:game,game,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,
 sheets:{walk_side:SH(id,'walk_side',6),walk_up:SH(id,'walk_up',4),walk_down:SH(id,'walk_down',4),atk_side:SH(id,'atk_side',6),atk_up:SH(id,'atk_up',6),atk_down:SH(id,'atk_down',6),...extra}};}
// 엔진 그림: 서 있으면 idle(몸 알파 칸 위 25%~아래 100%), 걸으면 walk(같은 키), 때리면 atk(몸이 더 큼: 위 5%~) — 알파 상자는 document 가짜가 경로로 돌려준다
function world({table,zone='dist01',late=false}={}){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(`var time=0,room={id:${JSON.stringify(zone)},enemies:[]},player={x:3,y:3},ctx={commands:[]},__late=${late},__frames=0;
  var __BOX={idle:[.25,1],walk:[.25,1],atk:[.05,1]};
  var document={createElement(){return {width:0,height:0,getContext(){const cv=this;return {drawImage(im){cv.__p=String(im.src||'');},getImageData(x,y,W,H){const d=new Uint8ClampedArray(W*H*4);const m=/(idle|walk|atk)-/.exec(cv.__p);const b=__BOX[m?m[1]:'idle'];
    for(let yy=Math.floor(b[0]*H);yy<Math.ceil(b[1]*H);yy++)for(let xx=Math.floor(W*.3);xx<Math.ceil(W*.7);xx++)d[(yy*W+xx)*4+3]=255;return {data:d};}};}};}};
  function addImage(p){}function readyImage(p){const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:'http://x/m0/'+p,naturalWidth:512*n,naturalHeight:512}};}
  function project(x,y){return {x:100+(x-3)*10,y:200+(y-3)*5};}
  function drawEnemy(e){__frames++;const P=project(e.x,e.y),h=100,w=50,top=P.y-h*.95,L=P.x-w/2,st=e.attack?'atk':e.__walk?'walk':'idle';
   const im={src:'http://x/m0/assets/test/'+st+'-'+e.nativeId+'.webp',complete:!(__late&&__frames<4)};
   ctx.commands.push({kind:'image',key:'enemy:'+e.nativeId,owner:{kind:'enemy'},image:im,imageSize:[200,400],sourcePath:'assets/test/'+st+'-'+e.nativeId+'.webp',sourceRect:[0,0,200,400],style:{globalAlpha:1},points:[[L,top],[L+w,top],[L+w,top+h],[L,top+h]]});}`,ctx);
 vm.runInContext(r974d,ctx);vm.runInContext(r974,ctx);ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:table};vm.runInContext(src,ctx);return ctx;}
const run=(c,s)=>vm.runInContext(s,c);
function draw(c,e,dt=1/30,step){run(c,'time+='+dt);if(step)step(e);run(c,'ctx.commands.length=0');c.drawEnemy(e);return run(c,'ctx.commands').find(k=>/enemy:/.test(k.key||''));}
const H=k=>Math.abs(k.points[3][1]-k.points[0][1]);
const mob=(nid,name,o={})=>({id:'z:'+nid+'#'+name,nativeId:nid,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'chase',...o});
const isNew=(k,id)=>!!k&&String(k.sourcePath).startsWith('assets/r1395/'+id+'/');
const walkStep=e=>{e.__walk=1;e.x+=.05;};
const SHP={windup:.3,active:.1,recovery:.3};const atkStep=e=>{if(!e.attack||e.attack.elapsed>.65)e.attack={elapsed:0,shape154:SHP};else e.attack.elapsed+=1/30;};
// 엔진 대기 몸 키(화면 px) = 100 × 0.75
const VIS=75,visOf=(k,D)=>H(k)*D.vis/D.cell;
{// ① 처음부터 걷기만 → 새 walk 시트
 const D=full('fa','시험 짐승'),c=world({table:{'fa@dist01':D}}),e=mob('fa','시험 짐승');let k,first=-1;
 for(let i=0;i<30;i++){k=draw(c,e,1/30,walkStep);if(first<0&&isNew(k,'fa'))first=i;}
 ok(first>=0&&first<=3,'① walking-only full mob shows new sheet within 4 frames (first new frame '+first+', last '+(k&&k.sourcePath)+')');
 ok(isNew(k,'fa')&&/walk_side/.test(k.sourcePath),'① still new walk_side after 1s ('+(k&&k.sourcePath)+')');
 ok(Math.abs(visOf(k,D)/VIS-1)<.03,'① walking body ≈ engine body height ('+visOf(k,D).toFixed(1)+' vs '+VIS+')');}
{// ② 처음부터 때리기만 → 새 atk 시트
 const D=full('fb','시험 짐승'),c=world({table:{'fb@dist01':D}}),e=mob('fb','시험 짐승');run(c,'player.x=6;player.y=3');let k,first=-1;
 for(let i=0;i<30;i++){k=draw(c,e,1/30,atkStep);if(first<0&&isNew(k,'fb'))first=i;}
 ok(first>=0&&first<=3,'② attacking-only full mob shows new atk sheet within 4 frames (first '+first+')');
 ok(isNew(k,'fb')&&/atk_side/.test(k.sourcePath),'② still new atk_side ('+(k&&k.sourcePath)+')');}
{// ③ 공격 그림(몸 95%)으로 배운 임시 기준 → 처음 서 있을 때 대기 기준(75%)으로 바로
 const D=full('fc','시험 짐승'),c=world({table:{'fc@dist01':D}}),e=mob('fc','시험 짐승');run(c,'player.x=6;player.y=3');
 for(let i=0;i<10;i++)draw(c,e,1/30,atkStep);e.attack=null;let k;for(let i=0;i<3;i++)k=draw(c,e);
 ok(isNew(k,'fc'),'③ standing after attacks → new neutral cell');
 const v=Math.hypot(k.points[3][0]-k.points[0][0],k.points[3][1]-k.points[0][1])*D.vis/D.cell;
 ok(Math.abs(v/VIS-1)<.03,'③ provisional (attack-frame) size replaced by idle size at once ('+v.toFixed(1)+' vs '+VIS+')');
 for(let i=0;i<30;i++)k=draw(c,e,1/30,walkStep);ok(Math.abs(visOf(k,D)/VIS-1)<.03,'③ later walking keeps the idle size ('+visOf(k,D).toFixed(1)+')');}
{// ④⑤ 같은 지역 이름 맞춤
 const T={'sp1@dist01':full('sp1','재 나방'),'sp2@dist01':full('sp2','보랏빛 알집지기'),'g1@dist01':full('g1','뿌리 추적자'),'g2@dist01':full('g2','뿌리 추적자 우두머리'),'oz@dist09':full('oz','먼 지역 몹')};
 const c=world({table:T}),W=c.__STORYWORLD_MOB_DIR_ART_R1377__.wants;
 const pick=e=>{let k;for(let i=0;i<6;i++)k=draw(c,e,1/30,walkStep);return (/assets\/r1395\/(\w+)\//.exec(k.sourcePath)||[])[1]||null;};
 ok(pick(mob('sp1','보랏빛 알집지기 4'))==='sp2','④ "보랏빛 알집지기 4" on id sp1 → 알집지기 table (sp2)');
 ok(pick(mob('s1','재 나방 우두머리'))==='sp1','④ "재 나방 우두머리" on id s1 (no table) → 재 나방 table');
 ok(pick(mob('a11','뿌리 추적자'))==='g1','④ "뿌리 추적자" on other id → 뿌리 추적자 table');
 ok(pick(mob('a11','뿌리 추적자 우두머리'))==='g2','④ longer game name wins ("뿌리 추적자 우두머리" → g2)');
 ok(pick(mob('sp1','재 나방 3'))==='sp1','④ own id still used when its name matches');
 ok(pick(mob('sp1','진흙등 거미 2'))===null&&!W(mob('sp1','진흙등 거미 2')),'⑤ name not in any table → engine art (no 재 나방 on a spider)');
 ok(!W(mob('x9','먼 지역 몹')),'⑤ other zone\'s table name does not spread here');
 run(c,"room.id='dist09'");ok(!W(mob('sp1','보랏빛 알집지기 4')),'⑤ dist01 names do not apply in dist09');ok(W(mob('oz','먼 지역 몹')),'⑤ dist09 own key still applies');
 ok(!W(mob('sp1','보랏빛 알집지기',{persona:1}))&&!W(mob('sp2','보랏빛 알집지기',{hp:0})),'⑤ persona / dead unchanged');}
{// ⑥ 그림이 늦게 실림(첫 3번 complete=false) → 실린 뒤 배움
 const D=full('fd','시험 짐승'),c=world({table:{'fd@dist01':D},late:true}),e=mob('fd','시험 짐승');let k,first=-1;
 for(let i=0;i<20;i++){k=draw(c,e,1/30,walkStep);if(first<0&&isNew(k,'fd'))first=i;}
 ok(first>=3&&first<=6,'⑥ late-loading engine art: learns once loaded (first new frame '+first+')');}
{// ⑦ R1408b(사용자 2026-11-30 03:11Z "고쳐서 새그림으로 나오게"): full 아닌 R1377 몹(엔진 대기 표)도 대기를 못 봤으면 지금 몸 그림으로 임시 기준 → 시트가 있는 방향은 새 그림.
 //   처음 엔진 대기 그림(표 idle)을 보면 그 표 몸통 키로 바로 바꾼다. 시트가 없는 몹(표 sheets 비어 있음·block 만)은 그대로 엔진 그림.
 const D={idle:[{path:'assets/test/idle-old.webp',rect:[0,0,200,400],body:300,bbox:[0,0,200,350]}],cell:512,foot:488,cx:256,vis:340,sheets:{walk_side:SH('old','walk_side',6),atk_side:SH('old','atk_side',6)}};
 const c=world({table:{old:D}}),e=mob('old','옛 몹');let k,first=-1;for(let i=0;i<20;i++){k=draw(c,e,1/30,walkStep);if(first<0&&isNew(k,'old'))first=i;}
 ok(first>=0&&first<=3,'⑦ non-full R1377 mob walking before any idle → new walk sheet within 4 frames (first '+first+', '+k.sourcePath+')');
 ok(Math.abs(visOf(k,D)/VIS-1)<.03,'⑦ provisional size = engine body ('+visOf(k,D).toFixed(1)+')');
 const c2=world({table:{old2:{...D,sheets:{atk_side:SH('old2','atk_side',6)}}}}),e2=mob('old2','옛 몹');run(c2,'player.x=6;player.y=3');let k2,f2=-1;
 for(let i=0;i<20;i++){k2=draw(c2,e2,1/30,atkStep);if(f2<0&&isNew(k2,'old2'))f2=i;}ok(f2>=0&&f2<=3,'⑦ non-full mob attacking before any idle → new atk sheet (first '+f2+')');
 /* 엔진 대기(표 idle: 몸 300/400, 발 350/400)를 보면 그 표 크기로: 몸 키 100×300/400=75 */e2.attack=null;e2.__walk=0;e2.nativeId='old2';
 const c3=world({table:{old3:{...D,idle:[{path:'assets/test/idle-old3.webp',rect:[0,0,200,400],body:200,bbox:[0,0,200,350]}]}}}),e3=mob('old3','옛 몹');
 for(let i=0;i<10;i++)draw(c3,e3,1/30,walkStep);e3.__walk=0;for(let i=0;i<3;i++)draw(c3,e3);let k3;for(let i=0;i<20;i++)k3=draw(c3,e3,1/30,walkStep);
 ok(Math.abs(visOf(k3,D)/50-1)<.03,'⑦ engine idle seen → table idle body (200/400 → 50) replaces provisional ('+visOf(k3,D).toFixed(1)+')');
 const c4=world({table:{blk:{idle:D.idle,cell:512,foot:488,cx:256,vis:340,sheets:{},block:['assets/test/walk-blk']}}}),e4=mob('blk','블록 몹');let k4;for(let i=0;i<20;i++)k4=draw(c4,e4,1/30,walkStep);
 ok(k4.sourcePath==='assets/test/walk-blk.webp','⑦ entry without sheets (block only) keeps engine art — no provisional hold ('+k4.sourcePath+')');}
{// ⑧ 연결
 const html=rd('runtime-text/index.html');ok(rd('runtime-text/mob-dir-art-r1377.js')===src,'⑧ runtime-text copy of mob-dir-art-r1377.js');
 ok(/R1408/.test(src),'⑧ R1408 marker in module');}
if(fail){console.log('R1408 old-2D-art CPU check FAILED —',fail,'failed,',n,'passed');process.exit(1);}
console.log('R1408 old-2D-art CPU check OK —',n,'checks');
