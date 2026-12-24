// R1649 CPU 검사: 새 그림으로 바꾼 몹·보스가 옛 그림의 오려내기 선에 잘리지 않는다.
//  대수문장 01·02·04·06 의 옛 엔진 그림은 한 장(아틀라스)에 네 자세가 붙어 있어, 엔진이 자세마다 테두리 다각형(assetFrame.clipPolygonPx)으로 오려 그린다.
//  R1377 은 그 그리기 명령에서 그림과 네 모서리만 새 시트로 바꾸고 오려내기 선은 그대로 두었다 → 망토를 크게 펼치는 새 공격 그림이 옛 몸 윤곽대로 직선으로 잘렸다.
//  ① 네 보스의 네 자세(대기·준비·치기·회수) 모두: 새 그림의 네 모서리가 남은 오려내기 선 안에 있다(= 잘리는 곳이 없다). 좌우를 뒤집어도 같다.
//  ② 경계: 몸을 그리기 전부터 걸려 있던 바깥 오려내기는 그대로 남는다. 오려내기가 없던 몹은 그대로 없다. 기록기에 clips 가 없는 낡은 화면에서도 멈추지 않는다.
//  ③ 회귀: 새 그림이 없는 몹은 옛 오려내기를 그대로 쓴다(없애면 옆 자세 조각이 같이 보인다).
//  ④ 느린 연결에서 공격 시트만 아직 안 읽힌 보스는 그동안 옛 공격 그림을 보스 배율(1.6배)로 키워 그린다. 이때 오려내기 선도 같은 배율로 따라간다(그림만 커지면 옛 그림이 잘린다).
//  ⑤ 오려내기 목록은 여러 그리기 명령이 함께 쓴다 → 바꿀 때 원래 것을 고치지 않는다.
//  ⑥ 전수: 실제 엔진 자료에서 오려내기 다각형을 가진 모든 자세를 찾아, 새 그림 표가 있는 몹은 ① 을 지킨다. 연결(CI 줄).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(c)n++;else{fail++;console.log('FAIL',m);}};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const SRC={r974d:rd('client-source/move-dir-r974-data.js'),r974:rd('client-source/move-dir-r974.js'),data:rd('client-source/mob-dir-art-r1377-data.js'),r1395:rd('client-source/mob-2d-r1395-data.js'),r1377:rd('client-source/mob-dir-art-r1377.js')};
// 실제 엔진 자료(portable-data)에서 자세마다의 오려내기 다각형을 꺼낸다
const PAGE=rd('runtime-text/index.html'),FR=[];
{const re=/"(\w+)":\{"path":"([^"]+)","assetFrame":(\{[^{}]*?"clipPolygonPx":\[(?:\[[^\]]*\],?)+\][^{}]*\})/g;let m;while((m=re.exec(PAGE))){let f;try{f=JSON.parse(m[3]);}catch(_){continue;}FR.push({pose:m[1],path:m[2],f});}}
const ATLAS=[...new Set(FR.map(q=>q.path))];
ok(ATLAS.length===4&&FR.length===16,'엔진 자료에서 오려내기 자세 16개(보스 넷 × 넷)를 찾음: '+ATLAS.length+' 장 '+FR.length+' 자세');
const GUARD=[['kair-great-01','대수문장 01','kair05'],['kair-great-02','대수문장 02','kair06'],['kair-great-04','대수문장 04','kair07'],['kair-great-06','대수문장 06','kair10']];
// 가짜 엔진: 실제 clipSourceFrame150 과 같은 셈으로 다각형을 화면 자리에 옮겨 기록기 clips 에 넣는다. 바깥 오려내기는 ctx.clips 에 미리 걸 수 있다
function world({zone='kair05',late='',store={},noClips=false,outer=null}={}){const c={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}}};
 c.window=c;vm.createContext(c);c.__OUTER=outer;c.__NOCLIPS=noClips;c.__LATE=late;c.__ZONE=zone;
 vm.runInContext(`var time=0,room={id:__ZONE,layer:'STORY',enemies:[]},player={x:3,y:9},ctx={commands:[]};if(!__NOCLIPS)ctx.clips=__OUTER?__OUTER.slice():[];
  var document={createElement(){return {width:0,height:0,getContext(){return {drawImage(){},getImageData(x,y,W,H){const d=new Uint8ClampedArray(W*H*4);for(let yy=Math.round(H*.1);yy<H;yy++)for(let xx=Math.floor(W*.3);xx<Math.ceil(W*.7);xx++)d[(yy*W+xx)*4+3]=255;return {data:d};}};}};}};
  function addImage(p){}function readyImage(p){if(__LATE&&/assets\\/r1395\\//.test(p)&&p.includes(__LATE))return null;const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:'http://x/m0/'+p,complete:true,naturalWidth:512*n,naturalHeight:512}};}
  function project(x,y){return {x:400+(x-3)*40,y:300+(y-3)*20};}
  function drawEnemy(e){const P=project(e.x,e.y),A=e.__frame.f,[sx,sy,sw,sh]=A.sourceRect,[px,py]=A.pivot,k=(e.__h||110)/A.visibleHeight,g=e.__flip?-1:1,at=(x,y)=>[P.x+(x-px)*k*g,P.y+(y-py)*k];
   const own=e.__plain?[]:[{paths:[{points:A.clipPolygonPx.map(([x,y])=>at(x-sx,y-sy)),closed:true}],rule:'nonzero'}],cl=[...(ctx.clips||[]),...own];
   const row={kind:'image',key:'enemy:'+e.nativeId,owner:{kind:'enemy',id:'enemy:'+e.id},image:{src:'http://x/m0/'+e.__frame.path,complete:true},imageSize:[1254,1254],sourcePath:e.__frame.path,sourceRect:[sx,sy,sw,sh],style:{globalAlpha:1},points:[at(0,0),at(sw,0),at(sw,sh),at(0,sh)]};if(!__NOCLIPS)row.clips=cl;ctx.commands.push(row);e.__own=own;}`,c);
 for(const k of ['r974d','r974','data','r1395','r1377'])vm.runInContext(SRC[k],c);return c;}
const run=(c,s)=>vm.runInContext(s,c);
const mob=(id,name,o={})=>({id:'z:'+id+'#'+Math.random(),nativeId:id,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'chase',...o});
function draw(c,e,step,dt=1/30){run(c,'time+='+dt);if(step)step(e);run(c,'ctx.commands.length=0');c.drawEnemy(e);return run(c,'ctx.commands').find(k=>k.key==='enemy:'+e.nativeId);}
const many=(c,e,step,sec)=>{let k;for(let i=0;i<Math.round(sec*30);i++)k=draw(c,e,step);return k;};
const isNew=k=>!!k&&/^assets\/r1395\//.test(String(k.sourcePath));
const inside=([x,y],P)=>{let a=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)a=!a;}return a;};
// 그림 네모를 11×11 로 찍어 오려내기를 모두 지나 남는 비율(1 = 한 군데도 안 잘림)
const kept=k=>{const [A,B,,D]=k.points,L=k.clips||[];let a=0,t=0;for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){const u=.005+.99*i/10,v=.005+.99*j/10,q=[A[0]+(B[0]-A[0])*u+(D[0]-A[0])*v,A[1]+(B[1]-A[1])*u+(D[1]-A[1])*v];t++;if(L.every(c=>c.paths.some(p=>inside(q,p.points))))a++;}return a/t;};
const SH={windup:.4,active:.1,recovery:.3},POSE={idle:e=>{e.attack=null;},windup:e=>{e.attack={elapsed:.2,shape154:SH};},strike:e=>{e.attack={elapsed:.45,shape154:SH};},recover:e=>{e.attack={elapsed:.65,shape154:SH};}};
const frameOf=(id,pose)=>FR.find(q=>q.path.includes('great-'+id.slice(-2)+'-atlas')&&q.pose===pose);
let table=null;
for(const [id,name,zone] of GUARD)for(const flip of [false,true]){const c=world({zone}),e=mob(id,name,{boss:true,__flip:flip,__frame:frameOf(id,'idle')});table=table||c.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;
 many(c,e,POSE.idle,1.2);
 for(const pose of ['idle','windup','strike','recover']){e.__frame=frameOf(id,pose);const k=many(c,e,POSE[pose],.1),v=k?kept(k):NaN;
  ok(isNew(k),'① '+name+' '+pose+' 새 그림으로 바뀜');ok(v===1,'① '+name+' '+pose+(flip?' (뒤집힘)':'')+' 새 그림이 '+Math.round((1-v)*100)+'% 잘림');}}
{// ② 바깥 오려내기는 남고, 없던 몹은 없고, 기록기에 clips 가 없어도 멈추지 않는다
 const box={paths:[{points:[[0,0],[2000,0],[2000,2000],[0,2000]],closed:true}],rule:'nonzero'},c=world({outer:[box]}),e=mob('kair-great-01','대수문장 01',{boss:true,__frame:frameOf('kair-great-01','idle')}),k=many(c,e,POSE.idle,1.2);
 ok(isNew(k)&&k.clips.length===1&&k.clips[0]===box,'② 바깥에서 걸린 오려내기 하나만 남음 ('+(k.clips||[]).length+')');
 const c2=world(),e2=mob('kair-great-01','대수문장 01',{boss:true,__plain:true,__frame:frameOf('kair-great-01','idle')}),k2=many(c2,e2,POSE.idle,1.2);ok(isNew(k2)&&Array.isArray(k2.clips)&&k2.clips.length===0,'② 오려내기 없던 몹은 빈 목록 그대로');
 const c3=world({noClips:true}),e3=mob('kair-great-01','대수문장 01',{boss:true,__frame:frameOf('kair-great-01','idle')}),k3=many(c3,e3,POSE.idle,1.2);ok(isNew(k3)&&!(k3.clips&&k3.clips.length),'② clips 가 없는 기록기에서도 그대로 그려짐');}
{// ③ 새 그림이 없는 몹(같은 옛 그림)은 옛 오려내기 그대로
 const c=world(),e=mob('no-table-mob','표 없는 몹',{__frame:frameOf('kair-great-01','idle')}),k=many(c,e,POSE.idle,1.2);ok(!isNew(k)&&k.clips.length===1&&JSON.stringify(k.clips)===JSON.stringify(e.__own),'③ 표 없는 몹은 오려내기 그대로');}
{// ④ 공격 시트만 안 읽힌 보스: 옛 그림을 보스 배율로 키우면 오려내기도 같은 배율. 그림 네모에서 본 다각형 자리(0~1)가 엔진이 준 것과 같아야 한다
 const store={'storyworld.r1435.zoneN':'{"v":1,"z":{"kair05":2}}'},c=world({late:'/atk_',store}),e=mob('kair-great-01','대수문장 01',{boss:true,__h:60,__frame:frameOf('kair-great-01','idle')}),k0=many(c,e,POSE.idle,2);e.__frame=frameOf('kair-great-01','strike');/* 처음 1.5초는 옛 그림을 비워 두므로(R1504) 그 뒤를 본다 */const k=many(c,e,POSE.strike,2);
 ok(isNew(k0),'④ 대기 시트는 읽혀 새 그림');
 const F=e.__frame.f,W=Math.abs(k.points[1][0]-k.points[0][0]),H=Math.abs(k.points[3][1]-k.points[0][1]),g=H/(F.sourceRect[3]*60/F.visibleHeight),rel=k.clips[0].paths[0].points.map(([x,y])=>[(x-k.points[0][0])/W,(y-k.points[0][1])/H]),want=F.clipPolygonPx.map(([x,y])=>[(x-F.sourceRect[0])/F.sourceRect[2],(y-F.sourceRect[1])/F.sourceRect[3]]);
 ok(!isNew(k)&&g>1.05,'④ 새 시트가 없으면 옛 그림을 키워 그림 (배율 '+g.toFixed(2)+')');const off=Math.max(...rel.map(([x,y],i)=>Math.max(Math.abs(x-want[i][0]),Math.abs(y-want[i][1]))));ok(off<.01,'④ 오려내기 선이 그림과 함께 커짐 (어긋남 '+(off*100).toFixed(1)+'%)');
 ok(JSON.stringify(e.__own[0].paths[0].points)!==JSON.stringify(k.clips[0].paths[0].points)&&k.clips[0]!==e.__own[0],'⑤ 엔진이 준 오려내기 목록은 고치지 않고 새로 만듦');}
{// ⑤ 새 그림으로 바꿀 때도 엔진 목록 원본은 그대로
 const c=world(),e=mob('kair-great-02','대수문장 02',{boss:true,__frame:frameOf('kair-great-02','strike')});run(c,"room.id='kair06'");many(c,e,POSE.idle,1.2);const k=draw(c,e,POSE.strike);ok(isNew(k)&&e.__own.length===1&&e.__own[0].paths[0].points.length===e.__frame.f.clipPolygonPx.length,'⑤ 엔진 오려내기 원본이 남아 있음');}
{// ⑥ 전수: 다각형을 가진 그림을 쓰는 보스 넷이 모두 새 그림 표를 가졌고, 그 표의 시트 칸은 정사각 512 라 옛 다각형과 모양이 다르다
 for(const [id,,zone] of GUARD){const D=table&&table[id+'@'+zone];ok(D&&D.full&&D.cell===512&&D.sheets.atk_down&&D.sheets.atk_side&&D.sheets.atk_up,'⑥ '+id+' 새 그림 표');}
 ok(ATLAS.every(p=>GUARD.some(([id])=>p.includes('great-'+id.slice(-2)+'-atlas'))),'⑥ 오려내기 그림을 쓰는 보스는 이 넷뿐');
 ok(/node r96\/qa\/r1649\/r1649-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'⑥ CI 줄');}
console.log('R1649',n,'통과,',fail,'실패');process.exit(fail?1:0);
