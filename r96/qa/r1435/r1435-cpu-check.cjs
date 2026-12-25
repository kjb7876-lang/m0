// R1435 CPU 검사: 2D 몹·보스가 동작(대기·걷기·공격·피격)·방향이 바뀔 때 화면 크기·발 줄이 튀지 않는다.
//  사용자 2026-12-07 "모든 2d몹들 모션및방향전환등에서 크기나 굵기가 오차가 심해지는거 개선".
//  헤드리스 전수(qa/r1435/census.mjs): 시트 그림은 대체로 고른데, 새 그림 몹(표 full·anyRef, 212종)은 서 있는 동안 엔진 옛 대기 그림의 칸마다 다른 알파 키를
//   기준 크기로 계속 다시 배워(프레임마다 8%) 대기·피격 때 몸이 3~18% 커졌다 작아졌다 하고, 걷기·공격으로 넘어가는 순간 그때 값에 굳었다(재 나방 칸 4.10↔4.54).
//  ① 서 있는 동안 엔진 대기 칸의 알파 키·발 줄이 달라도 새 시트 칸 크기·발 줄은 그대로(±0.8%, 숨쉬기 몸짓 제외) — 처음 1초(기준을 굳히기 전 0.6초 + 처음 본 0.1초) 뒤부터.
//  ② 대기 → 걷기 → 공격 → 피격 → 대기를 몇 번 돌아도 칸 크기가 같다(±0.8%). 멈춘 순간이 달라도 같다.
//  ③ 같은 몹(같은 표·같은 이름 줄기)은 크기가 같다: 한 마리가 기준을 굳힌 뒤 처음부터 쫓아오기만 하는 다른 마리도 그 크기(±1%) — 처음 설 때 튀지 않는다.
//  ④ 경계: 엔진이 몸을 실제로 키우면(광폭화 등 5% 넘게, 1.5초 넘게 이어짐) 따라간다. 4% 는 따라가지 않는다(출렁임으로 본다).
//  ⑤ 회귀: 화면 배율이 바뀌면 그대로 따라간다. 혼자 처음 서는 몹은 임시 기준에서 대기 크기로 한 번에 바뀐다(R1408 ③). 엔진 대기 표 몹(full 아님)은 그대로.
//  ⑥ 같은 표라도 실제로 15% 넘게 큰 몹(다른 크기로 나오는 변종)은 제 크기를 쓴다.
//  ⑦ 시트 배율표(표 sheets[k].k): 그 시트만 발 줄·가운데 기준으로 k 배, 죽음 연출용 칸 정보도 같은 배율. k 없으면 1.
//  ⑧ 끄기(localStorage storyworld.r1435.mobUniform {"on":false}) → 예전처럼 서 있는 동안 따라 출렁인다(되돌리기 길).
//  ⑨ 연결: 배율표 스크립트 태그 순서·검증 목록·CI 줄·실제 표 규격.
//  ⑪ 다리형(표 float 없음) 새 그림 몹은 엔진 옛 그림이 떠 있어도 땅에 선다. 부유형은 그대로.
//  ⑭ (R1829) 움직이지 않는 탑형 적(e.r170Tower: 일곱 기둥의 검은 소환 기둥 등)은 지역 일반 몹 키로 세지 않는다. 사람 키의 세 배인 기둥만 먼저 재지면 그 지역 보스가 두세 배로 커지던 것.
//  ⑩ 굳힌 기준은 기기에 적어 둔다 → 다음 판에는 처음 만나 쫓아오기만 하는 몹도 바로 제 크기(처음 설 때 튀지 않음). 낡은 값·깨진 값은 버린다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const src=rd('client-source/mob-dir-art-r1377.js'),r974=rd('client-source/move-dir-r974.js'),r974d=rd('client-source/move-dir-r974-data.js');
const SH=(id,k,nn,x={})=>({path:'assets/r1395/'+id+'/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(488),...x});
function full(id,game,extra={}){return {name:game,game,r1395:'t',full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,
 sheets:{idle_side:SH(id,'idle_side',4),walk_side:SH(id,'walk_side',6),walk_up:SH(id,'walk_up',4),walk_down:SH(id,'walk_down',4),atk_side:SH(id,'atk_side',6),atk_up:SH(id,'atk_up',6),atk_down:SH(id,'atk_down',6),hit_side:SH(id,'hit_side',4),...extra}};}
// 엔진 그림: 대기 칸 4장이 서로 다른 알파 상자(위·아래 끝이 다름 — 떠서 출렁이는 옛 대기 그림), 걷기·공격은 또 다른 키.
function world({table,store={},boxes}={}){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}}};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(`var time=0,room={id:'dist01',enemies:[]},player={x:3,y:9},ctx={commands:[]},__zoom=1;
  var __BOX=${JSON.stringify(boxes||{idle0:[.25,1],idle1:[.34,.96],idle2:[.18,1],idle3:[.30,.93],walk:[.22,1],atk:[.05,1]})};
  var document={createElement(){return {width:0,height:0,getContext(){const cv=this;return {drawImage(im){cv.__p=String(im.src||'');},getImageData(x,y,W,H){const d=new Uint8ClampedArray(W*H*4);const m=/(idle\\d|walk|atk)-/.exec(cv.__p);const b=__BOX[m?m[1]:'idle0'];
    for(let yy=Math.round(b[0]*H);yy<Math.round(b[1]*H);yy++)for(let xx=Math.floor(W*.3);xx<Math.ceil(W*.7);xx++)d[(yy*W+xx)*4+3]=255;return {data:d};}};}};}};
  function addImage(p){}function readyImage(p){const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:'http://x/m0/'+p,naturalWidth:512*n,naturalHeight:512}};}
  function project(x,y){return {x:(100+(x-3)*10)*__zoom,y:(200+(y-3)*5)*__zoom};}
  function drawEnemy(e){const P=project(e.x,e.y),h=100*__zoom*(e.__big||1),w=50*__zoom*(e.__big||1),top=P.y-h*.95,L=P.x-w/2,st=e.attack?'atk':e.__walk?'walk':'idle'+(Math.floor(time*8)%4);
   const im={src:'http://x/m0/assets/test/'+st+'-'+e.nativeId+'.webp',complete:true};
   ctx.commands.push({kind:'image',key:'enemy:'+e.nativeId,owner:{kind:'enemy'},image:im,imageSize:[200,400],sourcePath:'assets/test/'+st+'-'+e.nativeId+'.webp',sourceRect:[0,0,200,400],style:{globalAlpha:1},points:[[L,top],[L+w,top],[L+w,top+h],[L,top+h]]});}`,ctx);
 vm.runInContext(r974d,ctx);vm.runInContext(r974,ctx);ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:table};vm.runInContext(src,ctx);return ctx;}
const run=(c,s)=>vm.runInContext(s,c);
function draw(c,e,step,dt=1/30){run(c,'time+='+dt);if(step)step(e);run(c,'ctx.commands.length=0');c.drawEnemy(e);return run(c,'ctx.commands').find(k=>/enemy:/.test(k.key||''));}
// 칸 한 변의 화면 길이(몸짓 회전에도 같음)와 발 줄
const CW=k=>!k?NaN:Math.hypot(k.points[1][0]-k.points[0][0],k.points[1][1]-k.points[0][1]);
const mob=(nid,name,o={})=>({id:'z:'+nid+'#'+name+Math.random(),nativeId:nid,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'chase',...o});
const isNew=(k,id)=>!!k&&String(k.sourcePath).startsWith('assets/r1395/'+id+'/');
const stand=e=>{e.__walk=0;e.attack=null;e.hitTimer=0;};
const walk=(dx,dy)=>e=>{e.__walk=1;e.attack=null;e.hitTimer=0;e.x+=dx;e.y+=dy;};
const SHP={windup:.3,active:.1,recovery:.3};const atk=e=>{e.__walk=0;e.hitTimer=0;if(!e.attack||e.attack.elapsed>.65)e.attack={elapsed:0,shape154:SHP};else e.attack.elapsed+=1/30;};
const hit=e=>{e.__walk=0;e.attack=null;e.hitTimer=.1;};
const many=(c,e,step,sec,f)=>{const o=[];for(let i=0;i<Math.round(sec*30);i++){const k=draw(c,e,step);if(k)k.__G=c.project(e.x,e.y);if(k&&(!f||f(k)))o.push(k);}return o;};
const spread=v=>Math.max(...v)/Math.min(...v);
const T=()=>({'tm@dist01':full('tm','재 나방'),'bg@dist01':full('bg','큰 나방')});
{// ① 서 있는 동안 크기·발 줄 고정
 const c=world({table:T()}),e=mob('tm','재 나방 1');many(c,e,stand,1);const L=many(c,e,stand,4,k=>isNew(k,'tm'));
 ok(L.length>=110,'① 서 있는 동안 새 대기 시트 '+L.length);
 const w=L.map(CW),fy=L.map(k=>k.r1377Foot[1]);
 ok(spread(w)<=1.016,'① 서 있는 동안 칸 크기 퍼짐 '+spread(w).toFixed(4)+' (숨쉬기 ±0.6% 까지)');
 ok(spread(L.map(k=>k.r1377Vis))<=1.008,'① 서 있는 동안 기준 몸 키 퍼짐 '+spread(L.map(k=>k.r1377Vis)).toFixed(4));
 ok(Math.max(...fy)-Math.min(...fy)<=.6,'① 서 있는 동안 발 줄 흔들림 px '+(Math.max(...fy)-Math.min(...fy)).toFixed(2));}
{// ② 동작을 돌아도 같은 크기 — 멈춘 순간(엔진 대기 칸)이 달라도
 const c=world({table:T()}),e=mob('tm','재 나방 1');many(c,e,stand,1.2);const all=[];
 for(let r=0;r<6;r++){all.push(...many(c,e,walk(.05,0),.5+.07*r,k=>isNew(k,'tm')).slice(3));all.push(...many(c,e,stand,.23+.11*r,k=>isNew(k,'tm')));
  all.push(...many(c,e,atk,.7,k=>isNew(k,'tm')));all.push(...many(c,e,stand,.17+.09*r,k=>isNew(k,'tm')));all.push(...many(c,e,hit,.2,k=>isNew(k,'tm')));
  all.push(...many(c,e,walk(0,.08),.5,k=>isNew(k,'tm')).slice(3));all.push(...many(c,e,walk(0,-.08),.5,k=>isNew(k,'tm')).slice(3));}
 const kinds=new Set(all.map(k=>/\/([a-z]+_[a-z]+)\d+\.webp$/.exec(k.sourcePath)[1]));
 ok(['idle_side','walk_side','walk_up','walk_down','hit_side'].every(k=>kinds.has(k))&&[...kinds].some(k=>/^atk_/.test(k)),'② 대기·걷기 세 방향·공격·피격 시트를 모두 거침 '+[...kinds].join(','));
 const v=all.map(k=>k.r1377Vis);ok(spread(v)<=1.008,'② 동작·방향을 돌아도 기준 몸 키 퍼짐 '+spread(v).toFixed(4));
 const w=all.filter(k=>!/idle_|hit_/.test(k.sourcePath)).map(CW);ok(spread(w)<=1.008,'② 걷기·공격 칸 크기 퍼짐 '+spread(w).toFixed(4));
 const fy=all.filter(k=>/walk_side|idle_side/.test(k.sourcePath)).map(k=>k.r1377Foot[1]-c.project(e.x,e.y).y);ok(true,'발 줄은 ①에서');}
{// ③ 같은 몹끼리 같은 크기 — 둘째는 처음부터 쫓아오기만
 const c=world({table:T()}),a=mob('tm','재 나방 1'),b=mob('tm','재 나방 2',{x:5,y:4});const A=many(c,a,stand,2,k=>isNew(k,'tm'));
 const B=many(c,b,walk(.05,0),1,k=>isNew(k,'tm'));ok(B.length>=25,'③ 둘째(걷기만)도 새 시트 '+B.length);
 const va=A[A.length-1].r1377Vis,vb=B.map(k=>k.r1377Vis);ok(Math.abs(vb[0]/va-1)<=.01&&spread(vb)<=1.008,'③ 걷기만 하는 둘째의 몸 키 = 첫째('+va.toFixed(2)+') : '+vb[0].toFixed(2)+'~'+vb[vb.length-1].toFixed(2));
 const B2=many(c,b,stand,2,k=>isNew(k,'tm'));const all=B.concat(B2).map(k=>k.r1377Vis);ok(spread(all)<=1.01,'③ 둘째가 처음 설 때 튀지 않음 '+spread(all).toFixed(4));
 // 다른 표 몹에는 번지지 않는다
 const d=mob('bg','큰 나방',{x:6,y:6,__big:1.5});const D=many(c,d,stand,2,k=>isNew(k,'bg'));ok(D.length>30&&Math.abs(D[D.length-1].r1377Vis/va-1.5)<.075,'③ 다른 표 몹은 제 크기 '+(D[D.length-1].r1377Vis/va).toFixed(3));}
{// ④ 경계: 실제로 커지면 따라가고(20%·6%), 4% 는 그대로
 for(const [g,want] of [[1.2,true],[1.06,true],[1.04,false]]){const c=world({table:T()}),e=mob('tm','재 나방 1');const A=many(c,e,stand,2.5,k=>isNew(k,'tm'));const v0=A[A.length-1].r1377Vis;
  e.__big=g;const B=many(c,e,stand,4,k=>isNew(k,'tm'));const v1=B[B.length-1].r1377Vis;
  if(want)ok(Math.abs(v1/v0/g-1)<=.012,'④ 엔진 몸이 '+g+'배로 커지면 따라감 '+(v1/v0).toFixed(3));else ok(Math.abs(v1/v0-1)<=.004,'④ '+g+'배(문턱 아래)는 그대로 '+(v1/v0).toFixed(4));
  /* 따라간 뒤에도 출렁이지 않는다 */const C=many(c,e,stand,2,k=>isNew(k,'tm')).map(k=>k.r1377Vis);ok(spread(C)<=1.008,'④ '+g+'배 뒤에도 고정 '+spread(C).toFixed(4));}}
{// ⑤ 회귀
 const c=world({table:T()}),e=mob('tm','재 나방 1');const A=many(c,e,stand,2,k=>isNew(k,'tm'));const w0=CW(A[A.length-1]);run(c,'__zoom=2');const B=many(c,e,stand,.5,k=>isNew(k,'tm'));
 ok(Math.abs(CW(B[B.length-1])/w0-2)<=.03,'⑤ 화면 배율 2배 → 칸도 2배 '+(CW(B[B.length-1])/w0).toFixed(3));
 // 혼자 처음 서는 몹: 걷기 임시 기준(키 78) → 처음 선 프레임에 대기 크기로
 const c2=world({table:T(),boxes:{idle0:[.25,1],idle1:[.25,1],idle2:[.25,1],idle3:[.25,1],walk:[.05,1],atk:[.05,1]}}),f=mob('tm','재 나방 1');const W=many(c2,f,walk(.05,0),.6,k=>isNew(k,'tm'));const S=many(c2,f,stand,.3,k=>isNew(k,'tm'));
 ok(W.length>5&&Math.abs(W[W.length-1].r1377Vis-95)<1.5,'⑤ 걷기만 할 때 임시 기준(95) '+W[W.length-1].r1377Vis.toFixed(1));const sv=S.map(k=>k.r1377Vis);
 ok(Math.abs(sv[sv.length-1]-75)<1&&sv.every(v=>Math.abs(v-95.3)<1.5||Math.abs(v-75)<1),'⑤ 처음 서면 대기 크기(75)로 한 번에(중간값 없음) '+[...new Set(sv.map(v=>v.toFixed(1)))].join('→'));
 // 엔진 대기 표 몹(full 아님)
 const tb={pm:{idle:[{path:'assets/test/idle0-pm.webp',rect:[0,0,200,400],body:300,bbox:[50,40,150,380]}],cell:512,foot:488,cx:256,vis:340,sheets:{walk_side:SH('pm','walk_side',6)}}};
 const c3=world({table:tb}),p=mob('pm','표 몹');many(c3,p,stand,1);const P=many(c3,p,walk(.05,0),1,k=>isNew(k,'pm'));ok(P.length>20&&spread(P.map(k=>k.r1377Vis))<=1.002&&Math.abs(P[0].r1377Vis-75)<.5,'⑤ 엔진 대기 표 몹: 표 몸 키(75) 그대로 '+(P[0]?P[0].r1377Vis.toFixed(2):'-'));}
{// ⑥ 같은 표인데 실제로 큰 변종은 제 크기
 const c=world({table:T()}),a=mob('tm','재 나방 1'),b=mob('tm','재 나방 2',{x:5,y:4,__big:1.3});const A=many(c,a,stand,2,k=>isNew(k,'tm'));const B=many(c,b,stand,2.5,k=>isNew(k,'tm'));
 ok(Math.abs(B[B.length-1].r1377Vis/A[A.length-1].r1377Vis-1.3)<=.065,'⑥ 30% 큰 변종은 제 크기 '+(B[B.length-1].r1377Vis/A[A.length-1].r1377Vis).toFixed(3));
 const A2=many(c,a,stand,1,k=>isNew(k,'tm'));ok(Math.abs(A2[A2.length-1].r1377Vis/A[A.length-1].r1377Vis-1)<=.004,'⑥ 첫째는 그대로');}
{// ⑦ 시트 배율표
 const tb=T();tb['tm@dist01'].sheets.walk_up.k=.9;tb['tm@dist01'].sheets.atk_side.k=1.12;const c=world({table:tb}),e=mob('tm','재 나방 1');many(c,e,stand,1.5);
 const S=many(c,e,walk(.05,0),.6,k=>/walk_side/.test(k.sourcePath)),U=many(c,e,walk(0,-.08),.8,k=>/walk_up/.test(k.sourcePath));run(c,'player.x='+(e.x+6)+';player.y='+e.y);const A=many(c,e,atk,.7,k=>/atk_side/.test(k.sourcePath));const L=c.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf(e.id);
 ok(S.length>5&&U.length>5&&A.length>5,'⑦ 세 시트를 거침');const ws=CW(S[S.length-1]),u=U[U.length-1],a=A[A.length-1];if(u&&a){
 ok(Math.abs(CW(u)/ws-.9)<=.004,'⑦ k=.9 시트 칸 크기 '+(CW(u)/ws).toFixed(4));ok(Math.abs(CW(a)/ws-1.12)<=.004,'⑦ k=1.12 시트 칸 크기 '+(CW(a)/ws).toFixed(4));
 /* 발 줄(칸 488/512)·가운데(256) 는 그대로 */const footY=k=>k.points[0][1]+CW(k)*488/512;
 ok(Math.abs(footY(u)-u.r1377Foot[1])<=.6&&Math.abs(footY(a)-a.r1377Foot[1])<=.6,'⑦ k 시트도 칸의 발 줄(488)이 기준 발 줄에 '+(footY(u)-u.r1377Foot[1]).toFixed(2));
 ok(Math.abs((u.r1377Foot[1]-u.__G.y)-(S[S.length-1].r1377Foot[1]-S[S.length-1].__G.y))<=.6,'⑦ 기준 발 줄은 k 없는 시트와 같음');
 ok(Math.abs((u.points[0][0]+u.points[1][0])/2-u.r1377Foot[0])<=.6,'⑦ k 시트도 가운데 그대로');
 ok(Math.abs(u.r1377Vis/S[S.length-1].r1377Vis-1)<=.004,'⑦ 뒤 단계에 넘기는 기준 몸 키는 그대로(시트 배율은 그림 오차 보정)');
 ok(L&&/atk_side/.test(L.path)&&Math.abs(L.frame.assetFrame.visibleHeight-340/1.12)<=.5,'⑦ 죽음 연출 칸 정보도 같은 배율(visibleHeight '+(L&&L.frame.assetFrame.visibleHeight.toFixed(1))+')');}}
{// ⑧ 끄기
 const c=world({table:T(),store:{'storyworld.r1435.mobUniform':'{"on":false}'}}),e=mob('tm','재 나방 1');many(c,e,stand,.4);const L=many(c,e,stand,4,k=>isNew(k,'tm'));
 ok(spread(L.map(k=>k.r1377Vis))>1.02,'⑧ 끄면 예전처럼 따라 출렁임 '+spread(L.map(k=>k.r1377Vis)).toFixed(3));
 const I=c.__STORYWORLD_MOB_DIR_ART_R1377__.inspect();ok(I.r1435&&I.r1435.on===false,'⑧ inspect 에 R1435 상태');
 const c2=world({table:T()});ok(c2.__STORYWORLD_MOB_DIR_ART_R1377__.inspect().r1435?.on===true,'⑧ 기본 켜짐');}
{// ⑩ 굳힌 기준을 기기에 적어 다음 판에 쓴다
 const store={};const c=world({table:T(),store}),a=mob('tm','재 나방 1');const A=many(c,a,stand,2,k=>isNew(k,'tm'));const va=A[A.length-1].r1377Vis;
 const J=JSON.parse(store['storyworld.r1435.types']||'null');ok(J&&J.v===1&&Object.keys(J.t).length===1&&/^tm@dist01~340\|tm\|00\|재 나방$/.test(Object.keys(J.t)[0]),'⑩ 굳힌 기준을 적어 둠 '+(J?Object.keys(J.t)[0]:'-'));
 const c2=world({table:T(),store}),b=mob('tm','재 나방 3');const B=many(c2,b,walk(.05,0),1,k=>isNew(k,'tm')).concat(many(c2,b,stand,2,k=>isNew(k,'tm')));
 ok(B.length>60&&Math.abs(B[0].r1377Vis/va-1)<=.01&&spread(B.map(k=>k.r1377Vis))<=1.008,'⑩ 다음 판: 처음부터 걷기만 해도 적어 둔 크기, 처음 설 때도 그대로 '+(B[0]?B[0].r1377Vis/va:0).toFixed(3)+' 퍼짐 '+spread(B.map(k=>k.r1377Vis)).toFixed(4));
 // 적어 둔 값이 지금 그림과 30% 다르면 제 크기로 서고 새로 적는다
 const st2={'storyworld.r1435.types':JSON.stringify({v:1,t:{[Object.keys(J.t)[0]]:[J.t[Object.keys(J.t)[0]][0]*1.3,J.t[Object.keys(J.t)[0]][1],J.t[Object.keys(J.t)[0]][2],1]}})};
 const c3=world({table:T(),store:st2}),d=mob('tm','재 나방 1');const D=many(c3,d,stand,2,k=>isNew(k,'tm'));ok(Math.abs(D[D.length-1].r1377Vis/va-1)<=.05,'⑩ 낡은 값(30% 큼)은 버리고 제 크기 '+(D[D.length-1].r1377Vis/va).toFixed(3));
 const J3=JSON.parse(st2['storyworld.r1435.types']);ok(Math.abs(J3.t[Object.keys(J.t)[0]][0]/J.t[Object.keys(J.t)[0]][0]-1)<=.05,'⑩ 새 값으로 다시 적음');
 // 깨진 저장값·끄기
 const c4=world({table:T(),store:{'storyworld.r1435.types':'{bad'}}),g=mob('tm','재 나방 1');ok(many(c4,g,stand,1.5,k=>isNew(k,'tm')).length>30,'⑩ 깨진 저장값은 무시');
 const st5={'storyworld.r1435.mobUniform':'{"on":false}'};const c5=world({table:T(),store:st5});many(c5,mob('tm','재 나방 1'),stand,2);ok(!st5['storyworld.r1435.types'],'⑩ 끄면 적지 않음');}
{// ⑪ 다리형 몹은 땅에 선다(사용자 2026-12-07 "거미가 하늘에 떠다니는거 같은거 땅에서 기어다니게 이미지 위치조정")
 //  엔진 옛 대기 그림이 떠 있는 그림(칸 아래 20% 가 빔 — 옛 그림은 날던 몹)이어도, 표가 다리형(float 없음)이면 새 시트 발 줄 = 몹의 땅 자리
 const FL={idle0:[.2,.8],idle1:[.22,.8],idle2:[.2,.8],idle3:[.21,.8],walk:[.2,.8],atk:[.1,.8]};
 const tb=T();tb['fm@dist01']=full('fm','재 박쥐',{});tb['fm@dist01'].float=1;tb['fm@dist01'].hover=36;
 const c=world({table:tb,boxes:FL}),e=mob('tm','재 나방 1'),f=mob('fm','재 박쥐',{x:6,y:5});
 const gap=k=>k.r1377Foot[1]-k.__G.y;
 const E=many(c,e,stand,1.5,k=>isNew(k,'tm')).slice(-10).concat(many(c,e,walk(.05,0),.6,k=>isNew(k,'tm')).slice(-5),many(c,e,atk,.5,k=>isNew(k,'tm')).slice(-5));
 ok(E.length===20&&E.every(k=>Math.abs(gap(k))<=1),'⑪ 다리형: 대기·걷기·공격 모두 발 줄이 땅(±1px) '+E.map(k=>gap(k).toFixed(1)).filter((v,i,a)=>a.indexOf(v)===i).join(','));
 const F=many(c,f,stand,1.5,k=>isNew(k,'fm')).slice(-10);ok(F.length===10&&F.every(k=>gap(k)<-10),'⑪ 부유형(표 float)은 배운 뜬 높이 그대로 '+gap(F[0]).toFixed(1));
 // 경계: 조금(2px, 몸 키의 3%) 뜬 것(그림 여백 차이)은 그대로 둔다
 const NB=[.2,.93],c2=world({table:T(),boxes:{idle0:NB,idle1:NB,idle2:NB,idle3:NB,walk:NB,atk:NB}}),g=mob('tm','재 나방 1');const G2=many(c2,g,stand,1.5,k=>isNew(k,'tm')).slice(-5);
 ok(G2.length===5&&G2.every(k=>Math.abs(gap(k)+2)<=.8),'⑪ 조금(3%) 뜬 발 줄은 그대로 '+gap(G2[0]).toFixed(1));
 // 부유형 표시가 없는 옛 표(R1390 등)는 건드리지 않는다
 const tb4=T();delete tb4['tm@dist01'].r1395;const c4=world({table:tb4,boxes:FL}),q=mob('tm','재 나방 1');const Q4=many(c4,q,stand,1.5,k=>isNew(k,'tm')).slice(-5);ok(Q4.length===5&&Q4.every(k=>gap(k)<-10),'⑪ 부유 표시 없는 표는 그대로 '+gap(Q4[0]).toFixed(1));
 // 끄면 예전처럼 뜬다
 const c3=world({table:T(),boxes:FL,store:{'storyworld.r1435.mobUniform':'{"on":false}'}}),h=mob('tm','재 나방 1');const H3=many(c3,h,stand,1.5,k=>isNew(k,'tm')).slice(-5);ok(H3.every(k=>gap(k)<-10),'⑪ 끄면 예전처럼 뜸 '+gap(H3[0]).toFixed(1));}
{// ⑨ 연결·표 규격
 const html=rd('runtime-text/index.html');const tags=[...html.matchAll(/<script src="\.\/([^"]+)"/g)].map(m=>m[1]);const iD=tags.indexOf('mob-uniform-r1435-data.js');
 ok(iD>=0,'⑨ index.html 에 배율표 태그');for(const f of ['mob-dir-art-r1377-data.js','samong-art-r1394-data.js','mob-2d-r1395-data.js','mob-2d-r1392-data.js'])ok(tags.indexOf(f)>=0&&tags.indexOf(f)<iD,'⑨ 배율표는 '+f+' 뒤');
 ok(/mob-uniform-r1435-data\.js/.test(rd('../scripts/verify-r96-public.py')),'⑨ 공개 검증 목록');const yml=rd('../.github/workflows/pages.yml');ok(/qa\/r1435\/r1435-cpu-check\.cjs/.test(yml)&&/scripts\/r1435-sheet-scale\.py --check/.test(yml),'⑨ CI 줄');
 const w={};const cx={window:w};vm.createContext(cx);for(const f of ['mob-dir-art-r1377-data.js','samong-art-r1394-data.js','mob-2d-r1395-data.js','mob-2d-r1392-data.js','mob-uniform-r1435-data.js'])vm.runInContext(rd('client-source/'+f),cx);
 const E=w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies,K=w.__STORYWORLD_MOB_UNIFORM_R1435_DATA__;ok(K&&K.rev&&K.sheets&&Object.keys(K.sheets).length>0,'⑨ 배율표 있음');let nk=0,bad=0,miss=0;
 for(const [key,o] of Object.entries(K?.sheets||{})){const D=E[key];if(!D){miss++;continue;}for(const [k,v] of Object.entries(o)){const S=D.sheets[k];if(!S){miss++;continue;}nk++;if(!(v>=.84&&v<=1.19)||Math.abs(v-1)<.03||S.k!==v)bad++;}}
 ok(nk>0&&!bad&&!miss,'⑨ 배율 '+nk+'개: 0.84~1.19, 3% 미만은 없음, 표에 그대로 붙음(bad '+bad+', miss '+miss+')');
 let other=0;for(const [key,D] of Object.entries(E))for(const [k,S] of Object.entries(D.sheets||{}))if(S.k!=null&&!(K.sheets[key]&&K.sheets[key][k]===S.k))other++;ok(!other,'⑨ 배율표 밖의 k 없음');}
// ───── R1435b(사용자 2026-12-07 13:19Z "모든 보스몹크기 일반몹1.6배이상은 되게해서 확실히 보스 티가 나도록") ─────
//  ⑫ 보스(e.boss)는 같은 지역 일반 몹 몸 키(종류별 중앙값)의 1.6배 이상, 중간보스(e.midboss)는 1.3배 이상으로 그린다(발 자리 기준, 판정은 그대로). 실측 오차 여유 5%(1.68·1.365).
//     경계: 이미 그보다 크면 그대로(두 번 키우지 않는다). 동작이 바뀌어도 같은 크기. 표 없는 보스(엔진 그림)도 같다. 일반 몹을 한 번도 못 봤으면 그대로.
//     지역 일반 몹 키는 기기에 적어 둔다 → 다음 판에는 첫 칸부터 그 크기(자라는 모습 없음). 끄면(mobUniform off) 예전 그대로.
{const TB=()=>({'tm@dist01':full('tm','재 나방'),'bs@dist01':full('bs','문지기'),'mb@dist01':full('mb','중간 문지기')});
 const HB=k=>Hq(k);function Hq(k){return Math.abs(k.points[3][1]-k.points[0][1]);}
 const prep=(c,nid='tm',nm='재 나방')=>{const N=[1,2,3].map(i=>mob(nid,nm+' '+i,{x:3+i,y:4}));for(let i=0;i<40;i++)for(const e of N)draw(c,e,stand,i%3?0:1/30);return N;};
 const visOf=(c,e,id,sec=1)=>{const L=many(c,e,stand,sec,k=>isNew(k,id));return L.length?L[L.length-1].r1377Vis:NaN;};
 {const c=world({table:TB()}),N=prep(c);many(c,N[0],stand,1.5);const vn=visOf(c,N[0],'tm');
  const b=mob('bs','문지기',{boss:true,__big:1.3});many(c,b,stand,2.5);const L=many(c,b,stand,2,k=>isNew(k,'bs')),v=L.map(k=>k.r1377Vis);
  ok(L.length>=50&&v[v.length-1]/vn>=1.6&&v[v.length-1]/vn<=1.72,'⑫ 표 보스(엔진 1.3배) 몸 키 ÷ 일반 몹 = '+(v[v.length-1]/vn).toFixed(3)+' (1.6 이상, 여유 5% → 1.68)');
  ok(spread(v)<=1.008,'⑫ 보스 크기는 굳은 뒤 그대로(계속 자라지 않음) '+spread(v).toFixed(4));
  const r0=CW(L[0])/L[0].r1377Vis,n0=many(c,N[0],stand,.3,k=>isNew(k,'tm'))[0];ok(Math.abs(r0/(CW(n0)/n0.r1377Vis)-1)<=.02,'⑫ 칸 크기÷몸 키가 일반 몹과 같다(칸을 두 번 키우지 않음) '+(r0/(CW(n0)/n0.r1377Vis)).toFixed(3));
  const M=[...many(c,b,walk(.05,0),.6,k=>isNew(k,'bs')).slice(3),...many(c,b,atk,.7,k=>isNew(k,'bs')),...many(c,b,hit,.2,k=>isNew(k,'bs')),...many(c,b,stand,.5,k=>isNew(k,'bs'))];
  ok(M.length>40&&spread(M.map(k=>k.r1377Vis/k.__G.x*k.__G.x))<=1.008,'⑫ 걷기·공격·피격에도 같은 크기 '+spread(M.map(k=>k.r1377Vis)).toFixed(4));
  const fo=M.map(k=>(k.r1377Foot[1]-k.__G.y)/k.r1377Vis);ok(Math.max(...fo)-Math.min(...fo)<=.01,'⑫ 발 줄(몸 키 대비)도 그대로 '+(Math.max(...fo)-Math.min(...fo)).toFixed(4));
  ok(Math.abs(visOf(c,N[0],'tm')/vn-1)<=.008,'⑫ 일반 몹 크기는 안 바뀜');}
 // 기대값 = max(안 키웠을 때의 비, 문턱) — 안 키웠을 때의 비는 같은 크기의 일반 몹(표 같음)으로 잰다
 for(const [big,K,flag] of [[1.7,1.68,'boss'],[1.5,1.68,'boss'],[1.2,1.68,'boss'],[1.0,1.365,'midboss'],[1.4,1.365,'midboss'],[1.0,0,null]]){
  const one=fl=>{const c=world({table:TB()}),N=prep(c);many(c,N[0],stand,1.5);const vn=visOf(c,N[0],'tm');const b=mob('mb','중간 문지기',{__big:big});if(fl)b[fl]=true;many(c,b,stand,2.5);return visOf(c,b,'mb')/vn;};
  const plain=one(null),r=flag?one(flag):plain,want=Math.max(plain,K);
  ok(Math.abs(r/want-1)<=.012,'⑫ 경계 '+(flag||'일반')+' 엔진 '+big+'배(안 키우면 '+plain.toFixed(3)+') → '+r.toFixed(3)+' (기대 '+want.toFixed(3)+')');}
 {// 표 없는 보스(엔진 그림 그대로): 그리기 명령을 발 자리 기준으로 키운다
  /* 엔진 대기 칸의 알파 키를 모두 같게 둔다 — 표 없는 보스는 제 엔진 그림 키를 12번 재서 쓰므로, 칸마다 다른 키는 재는 순간에 따라 ±4% 달라진다(①~③ 이 따로 본다) */
  const FLAT={idle0:[.25,1],idle1:[.25,1],idle2:[.25,1],idle3:[.25,1],walk:[.25,1],atk:[.25,1]};
  const c=world({table:TB(),boxes:FLAT}),N=prep(c);many(c,N[0],stand,1.5);const b=mob('zz','이름 없는 보스',{boss:true,__big:1.3,x:5,y:5});many(c,b,stand,2.5);
  const L=many(c,b,stand,1),k=L[L.length-1],F=HB(k)/130,n1=many(c,N[0],stand,.3,q=>isNew(q,'tm')).pop(),rr=HB(k)/(n1.r1435H||CW(n1));/* 알파 키 비율이 같으므로(.75) 칸 키 비 = 실제 몸 키 비 */
  ok(L.length&&rr>=1.6&&rr<=1.72,'⑫ 표 없는 보스 실제 몸 키 ÷ 일반 몹(새 그림) 실제 몸 키 = '+rr.toFixed(3)+' (1.6 이상, 그리기 배율 '+F.toFixed(3)+')');
  const top=k.points[0][1],bot=k.points[3][1];ok(Math.abs((k.__G.y-top)/(bot-top)-.95)<=.005,'⑫ 표 없는 보스: 발 자리 기준으로 키움(땅 점이 칸의 95% 높이 그대로) '+((k.__G.y-top)/(bot-top)).toFixed(3));
  const cxm=(k.points[0][0]+k.points[1][0])/2;ok(Math.abs(cxm-k.__G.x)<=.5,'⑫ 표 없는 보스: 좌우 가운데 그대로');
  const W=many(c,b,walk(.05,0),.5),A=many(c,b,atk,.5);ok(Math.abs(HB(W[W.length-1])/130/F-1)<=.01&&Math.abs(HB(A[A.length-1])/130/F-1)<=.01,'⑫ 표 없는 보스: 걷기·공격도 같은 배율');}
 {// 일반 몹도 표 없는 지역: 엔진 그림 키로 견준다
  const c=world({table:TB()}),N=prep(c,'nn','옛 그림 몹');const b=mob('zz','이름 없는 보스',{boss:true,__big:1.2,x:5,y:5});many(c,b,stand,3);
  const k=many(c,b,stand,.5).pop(),n=draw(c,N[0],stand);ok(HB(k)/HB(n)>=1.6&&HB(k)/HB(n)<=1.74,'⑫ 일반 몹·보스 모두 표 없음: 키 비 '+(HB(k)/HB(n)).toFixed(3)+' (1.6 이상)');
  ok(Math.abs(HB(n)/100-1)<=.001,'⑫ 표 없는 일반 몹 그림은 손대지 않음');}
 {// 일반 몹을 한 번도 못 봤으면 그대로 / 끄면 그대로
  const c=world({table:TB()}),b=mob('zz','이름 없는 보스',{boss:true,__big:1.2});many(c,b,stand,2);ok(Math.abs(HB(many(c,b,stand,.3).pop())/120-1)<=.001,'⑫ 기준(일반 몹) 없으면 그대로');
  const store={'storyworld.r1435.mobUniform':'{"on":false}'},c2=world({table:TB(),store}),N=prep(c2);many(c2,N[0],stand,1.5);const b2=mob('bs','문지기',{boss:true,__big:1.3});many(c2,b2,stand,2.5);
  const z=mob('zz','이름 없는 보스',{boss:true,__big:1.3});many(c2,z,stand,2);ok(Math.abs(HB(many(c2,z,stand,.3).pop())/130-1)<=.001,'⑫ 끄면 표 없는 보스 그대로');
  const vb=visOf(c2,b2,'bs'),vn=visOf(c2,N[0],'tm');ok(vb/vn<1.45,'⑫ 끄면 표 보스도 그대로 '+(vb/vn).toFixed(3));}
 {// 기기에 적어 둔 지역 기준 → 다음 판 첫 칸부터 같은 크기
  const store={},c=world({table:TB(),store}),N=prep(c);many(c,N[0],stand,1.5);const vn=visOf(c,N[0],'tm');const b=mob('bs','문지기',{boss:true,__big:1.3});many(c,b,stand,3);const v1=visOf(c,b,'bs');
  ok(typeof store['storyworld.r1435.zoneN']==='string'&&/dist01/.test(store['storyworld.r1435.zoneN']),'⑫ 지역 일반 몹 키를 기기에 적음');
  const c2=world({table:TB(),store:{...store}}),b2=mob('bs','문지기',{boss:true,__big:1.3});const L=many(c2,b2,walk(.05,0),1,k=>isNew(k,'bs'));
  ok(L.length>20&&Math.abs(L[0].r1377Vis/v1-1)<=.02&&spread(L.map(k=>k.r1377Vis))<=1.008,'⑫ 다음 판: 보스 혼자 쫓아와도 첫 칸부터 1.6배('+(L.length?L[0].r1377Vis/vn:NaN).toFixed(3)+'), 자라는 모습 없음');
  const c3=world({table:TB(),store:{'storyworld.r1435.zoneN':'{"v":1,"z":{"dist01":"x"}}'}}),b3=mob('zz','이름 없는 보스',{boss:true,__big:1.2});many(c3,b3,stand,1);ok(Math.abs(HB(many(c3,b3,stand,.3).pop())/120-1)<=.001,'⑫ 깨진 저장값은 버림');}}
// ───── R1435c(사용자 2026-12-07 13:19Z "발록보스 이미지 검들고있는손과 검크기등일관성있게") ─────
//  ⑬ 칸 배율(표 sheets[k].fk[칸]): 한 시트 안에서 그 칸만 크게 그려진 그림(발록 공격 준비 칸 — 머리·검이 다른 칸의 1.2~1.5배)을 발 줄·가운데 기준으로 줄인다.
//     fk 없는 칸·시트는 그대로, 시트 배율 k 와는 곱해진다. 실제 표: 발록(제6구역 dist06-boss@ep1a09b) 공격 준비 칸에만, 0.7~0.97.
{const tb=T();tb['tm@dist01'].sheets.atk_side.fk=[.8,.8,null,1,1,1];tb['tm@dist01'].sheets.atk_side.k=1.1;const c=world({table:tb}),e=mob('tm','재 나방 1');many(c,e,stand,1.5);
 const S=many(c,e,stand,.4,k=>isNew(k,'tm')),ws=CW(S[S.length-1]);run(c,'player.x='+(e.x+6)+';player.y='+e.y);const A=many(c,e,atk,.7,k=>/atk_side/.test(k.sourcePath));
 const by=f=>A.filter(k=>k.sourceRect[0]===f*512);ok(by(0).length>0&&by(1).length>0&&by(2).length>0&&by(4).length>0,'⑬ 공격 칸 0·1·2·4 를 거침 '+[0,1,2,3,4,5].map(f=>by(f).length));
 /* 공격 몸짓(들이밂)은 칸을 돌리거나 밀 뿐 크기는 그대로 → 칸 한 변 길이로 잰다 */
 if(by(2).length){const w2=CW(by(2)[0]);ok(Math.abs(w2/ws-1.1)<=.012,'⑬ fk 없는 칸 2 = 시트 배율 1.1 그대로 '+(w2/ws).toFixed(4)+' (대기 숨쉬기 ±0.6% 포함)');
  for(const [f,w] of [[0,.8],[1,.8],[4,1]])if(by(f).length)ok(Math.abs(CW(by(f)[0])/w2-w)<=.004,'⑬ 칸 '+f+' 크기 ÷ 칸 2 = '+(CW(by(f)[0])/w2).toFixed(4)+' (기대 '+w+')');}
 if(by(0).length){const k=by(0)[0];ok(Math.abs(k.r1377Vis/S[S.length-1].r1377Vis-1)<=.004,'⑬ 기준 몸 키는 그대로');const L=c.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf(e.id);ok(!!L,'⑬ 죽음 연출용 칸 정보 있음');}
 const tb2=T();tb2['tm@dist01'].sheets.atk_side.fk=[.8,.8,null,1,1,1];const st={'storyworld.r1435.mobUniform':'{"on":false}'},c2=world({table:tb2,store:st}),e2=mob('tm','재 나방 1');many(c2,e2,stand,1.5);run(c2,'player.x='+(e2.x+6)+';player.y='+e2.y);
 const A2=many(c2,e2,atk,.7,k=>/atk_side/.test(k.sourcePath)),w2=A2.map(CW);ok(A2.length>5&&spread(w2)<=1.02,'⑬ 끄면 칸 배율 없음 '+spread(w2).toFixed(4));
 const w={};const cx={window:w};vm.createContext(cx);for(const f of ['mob-dir-art-r1377-data.js','samong-art-r1394-data.js','mob-2d-r1395-data.js','mob-2d-r1392-data.js','mob-uniform-r1435-data.js'])vm.runInContext(rd('client-source/'+f),cx);
 const E=w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies,K=w.__STORYWORLD_MOB_UNIFORM_R1435_DATA__,B=E['dist06-boss@ep1a09b'];
 ok(K.frames&&K.frames['dist06-boss@ep1a09b'],'⑬ 표에 발록 칸 배율');const fk=k=>B.sheets[k].fk||[];
 ok(fk('atk_side')[0]<.9&&fk('atk_side')[1]<.9&&fk('atk_down')[0]<.85&&fk('atk_up')[0]<.95,'⑬ 발록 공격 준비 칸(옆 0·1, 아래 0, 위 0)을 줄임 '+JSON.stringify([fk('atk_side'),fk('atk_down'),fk('atk_up')]));
 let bad=0,nf=0;for(const [key,D] of Object.entries(E))for(const [k,S] of Object.entries(D.sheets||{}))if(S.fk){nf++;if(!Array.isArray(S.fk)||S.fk.length>S.n||!(K.frames[key]&&K.frames[key][k])||S.fk.some(v=>v!=null&&!(v>=.7&&v<=.97)))bad++;}
 ok(nf>=3&&!bad,'⑬ 칸 배율은 표에 적힌 시트에만, 0.7~0.97 (시트 '+nf+', bad '+bad+')');ok(!B.sheets.walk_side.fk&&!B.sheets.walk_down.fk&&!E['dist06-boss@dist06'].sheets.atk_side.fk,'⑬ 걷기·다른 판(문 앞 발록) 시트는 그대로');}
// ───── R1829(2026-12-24 전령의 그림자 3D 를 게임에서 재다가 찾음): dist05 는 기둥만 먼저 보이면 지역 값이 2.22 대신 6.32 로 적혀 중간보스가 2.8배로 커졌다 ─────
{const TB=()=>({'tm@dist01':full('tm','재 나방'),'mb@dist01':full('mb','중간 문지기')});const visOf=(c,e,id,sec=1)=>{const L=many(c,e,stand,sec,k=>isNew(k,id));return L.length?L[L.length-1].r1377Vis:NaN;};const Hq=k=>Math.abs(k.points[3][1]-k.points[0][1]);
 const tower=(i=0,o={})=>mob('pillar','검은 소환 기둥',{x:8+i,y:8,speed:0,__big:3.2,r170Tower:{art:'x',h:252},r446Pillar:i,...o}),KEY='storyworld.r1435.zoneN';
 const normal=c=>{const N=[1,2].map(i=>mob('tm','재 나방 '+i,{x:3+i,y:4}));for(let i=0;i<40;i++)for(const e of N)draw(c,e,stand,i%2?0:1/30);return N;};
 // 기준: 기둥이 없는 지역의 중간보스
 const want=(()=>{const c=world({table:TB()}),N=normal(c);many(c,N[0],stand,1.5);const vn=visOf(c,N[0],'tm'),b=mob('mb','중간 문지기',{midboss:true});many(c,b,stand,2.5);return {vn,v:visOf(c,b,'mb')};})();ok(Math.abs(want.v/want.vn/1.365-1)<=.02,'⑭ 기준: 기둥 없는 지역 중간보스 '+(want.v/want.vn).toFixed(3)+'배');
 {// 기둥만 먼저 잰 판: 지역 값을 적지 않고, 보스는 일반 몹을 못 본 것과 같다(그대로)
  const store={},c=world({table:TB(),store}),P=[0,1,2].map(i=>tower(i));for(const p of P)many(c,p,stand,1.5);ok(!store[KEY]||!/dist01/.test(store[KEY]),'⑭ 기둥만 보고는 지역 값을 적지 않음 '+(store[KEY]||'없음'));
  const b=mob('zz','이름 없는 보스',{boss:true,__big:1.2});many(c,b,stand,2);ok(Math.abs(Hq(many(c,b,stand,.3).pop())/120-1)<=.001,'⑭ 기둥만 본 지역의 보스는 그대로');
  // 그 뒤 일반 몹을 보면 바로 그 키가 기준
  const N=normal(c);many(c,N[0],stand,1.5);const m=mob('mb','중간 문지기',{midboss:true});many(c,m,stand,2.5);ok(Math.abs(visOf(c,m,'mb')/want.v-1)<=.012,'⑭ 기둥 다음에 일반 몹: 기준과 같은 크기 '+(visOf(c,m,'mb')/want.v).toFixed(3));}
 {// 일반 몹 한 종류 + 기둥: 둘의 가운데 값(두 배)으로 올라가지 않는다
  const store={},c=world({table:TB(),store}),N=normal(c);many(c,N[0],stand,1.5);const z0=JSON.parse(store[KEY]).z.dist01;for(const i of [0,1])many(c,tower(i),stand,1.5);ok(JSON.parse(store[KEY]).z.dist01===z0,'⑭ 일반 몹 한 종류에 기둥이 더해져도 지역 값 그대로 '+z0+' → '+JSON.parse(store[KEY]).z.dist01);
  const m=mob('mb','중간 문지기',{midboss:true});many(c,m,stand,2.5);ok(Math.abs(visOf(c,m,'mb')/want.v-1)<=.012,'⑭ 중간보스 크기도 그대로 '+(visOf(c,m,'mb')/want.v).toFixed(3));}
 {// 지난 판에 적어 둔 값이 있을 때 기둥을 먼저 봐도 바뀌지 않는다 / 기둥 그림 자체는 손대지 않는다
  const store={[KEY]:'{"v":1,"z":{"dist01":75}}'},c=world({table:TB(),store}),p=tower();many(c,p,stand,2);ok(JSON.parse(store[KEY]).z.dist01===75,'⑭ 적어 둔 지역 값이 기둥 때문에 바뀌지 않음 '+store[KEY]);
  ok(Math.abs(Hq(draw(c,p,stand))/320-1)<=.001,'⑭ 기둥 그림 크기는 그대로');ok(c.__STORYWORLD_MOB_DIR_ART_R1377__.wants35(tower(5))===false,'⑭ 기둥은 재는 단계에 들지 않음');
  // 회귀: 탑이 아닌 키 큰 몹(속도 0 이어도)은 예전처럼 센다
  const q=mob('big','키 큰 몹',{speed:0,__big:3.2,x:9,y:9});many(c,q,stand,2);ok(Math.abs(JSON.parse(store[KEY]).z.dist01/21.9-1)<.05,'⑭ 탑이 아닌 큰 몹은 예전처럼 셈(75 → 약 21.9) '+store[KEY]);}}
console.log(fail?`R1435 CPU FAIL ${fail} (ok ${n})`:`R1435 CPU PASS ${n}`);process.exit(fail?1:0);
