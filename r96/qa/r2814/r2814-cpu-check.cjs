// R2814: 같은 몹이 만날 때마다 크기가 달랐다(헤드리스 실측 dist05 검은기둥 가고일 수호자: 굳은 기준 키 2.06·2.32·2.66, 새 3D 도 이 크기를 따라감).
//  엔진 옛 대기 그림이 여러 칸짜리 시트(날갯짓 네 칸, 몸 키가 칸의 59~95%)인데, 처음 0.6초에 우연히 본 칸들의 키로 기준을 굳혔기 때문 → 그 시트 한 줄 모든 칸의 평균으로 잰다.
//  정상: 처음 본 칸이 무엇이든·얼마나 짧게 보든 같은 크기 / 경계: 빈 칸·칸 하나짜리 그림·딱 나눠지지 않는 시트·아직 안 실린 그림·옛 저장값 / 회귀: 화면 배율, 몸이 실제로 커짐, 다른 줄의 칸은 안 섞임
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');const R=path.join(__dirname,'../..');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8'),SRC=['move-dir-r974-data','move-dir-r974','mob-dir-art-r1377'].map(f=>rd('client-source/'+f+'.js'));
assert.strictEqual(rd('client-source/mob-dir-art-r1377.js'),rd('runtime-text/mob-dir-art-r1377.js'),'공개본과 같은 코드');
const SH=(k,nn)=>({path:`assets/r1395/tm/${k}${nn}.webp`,n:nn,feet:Array(nn).fill(488)}),entry=()=>({name:'재 나방',game:'재 나방',r1395:'t',full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,
 sheets:Object.fromEntries([['idle_side',4],['walk_side',6],['walk_up',4],['walk_down',4],['atk_side',6],['atk_up',6],['atk_down',6],['hit_side',4]].map(([k,c])=>[k,SH(k,c)]))});
// 엔진 그림: cols×rows 칸 시트. boxes[줄][칸] = 몸의 위·아래(칸 높이 비율), null = 빈 칸. hold = 그 칸을 보여 주는 초
function world({boxes,w=200,W=null,store={},first=0,hold=.5,ready=true,index=null}={}){const cols=boxes[0].length,ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:(f,ms)=>{if(!(ms>=5000))f();return 1;},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}}};
 if(index)ctx.fetch=index;ctx.window=ctx;ctx.__B={boxes,w,W:W??cols*w,cols,first,hold,ready,row:0,reads:0};vm.createContext(ctx);
 vm.runInContext(`var time=0,room={id:'dist01',enemies:[]},player={x:3,y:9},ctx={commands:[]},__zoom=1;
  var document={createElement(){return {width:0,height:0,getContext(){const cv=this;return {drawImage(im,sx,sy){cv.__c=[Math.round((sx||0)/(__B.W/__B.cols)),Math.round((sy||0)/400)];},getImageData(x,y,W,H){__B.reads++;const d=new Uint8ClampedArray(W*H*4),b=__B.boxes[cv.__c[1]]?.[cv.__c[0]];
    if(b)for(let yy=Math.round(b[0]*H);yy<Math.round(b[1]*H);yy++)for(let xx=Math.floor(W*.3);xx<Math.ceil(W*.7);xx++)d[(yy*W+xx)*4+3]=255;return {data:d};}};}};}};
  function addImage(p){}function readyImage(p){const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:'http://x/m0/'+p,naturalWidth:512*n,naturalHeight:512}};}
  function project(x,y){return {x:(100+(x-3)*10)*__zoom,y:(200+(y-3)*5)*__zoom};}
  function drawEnemy(e){const P=project(e.x,e.y),h=100*__zoom*(e.__big||1),w=h/2,top=P.y-h*.95,L=P.x-w/2,q=__B,k=(q.first+Math.floor(time/q.hold))%q.cols,p='assets/test/sheet.png';
   const im={src:'http://x/m0/'+p,complete:q.ready,naturalWidth:q.W,naturalHeight:400*q.boxes.length};
   ctx.commands.push({kind:'image',key:'enemy:z',owner:{kind:'enemy'},image:im,imageSize:[q.W,400*q.boxes.length],sourcePath:p,sourceRect:[Math.round(k*q.W/q.cols),q.row*400,q.w,400],style:{globalAlpha:1},points:[[L,top],[L+w,top],[L+w,top+h],[L,top+h]]});}`,ctx);
 vm.runInContext(SRC[0],ctx);vm.runInContext(SRC[1],ctx);ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:{'tm@dist01':entry()}};vm.runInContext(SRC[2],ctx);return ctx;}
const mob=(name='재 나방')=>({id:'z:'+name+Math.random(),nativeId:'tm',name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'chase'});
const run=(c,e,sec,step)=>{let k=null,out=[];for(let i=0;i<Math.round(sec*30);i++){vm.runInContext('time+=1/30;ctx.commands.length=0',c);step?.(e);c.drawEnemy(e);k=vm.runInContext('ctx.commands',c).find(q=>String(q.sourcePath).startsWith('assets/r1395/tm/'));if(k)out.push(Math.hypot(k.points[1][0]-k.points[0][0],k.points[1][1]-k.points[0][1])/vm.runInContext('__zoom',c));}return out;};
const end=a=>{assert.ok(a.length>5,'새 시트가 그려짐');const q=a.slice(-20).sort((x,y)=>x-y);return q[q.length>>1];},near=(a,b,e,m)=>ok(Math.abs(a/b-1)<=e,`${m} ${a.toFixed(2)} ≠ ${b.toFixed(2)}`);
const FLAP=[[.22,1],[.05,1],[.27,1],[.40,1]]; // 날갯짓: 키 .78 .95 .73 .60
const flat=h=>[[[1-h,1]]],REF=end(run(world({boxes:flat(.765)}),mob(),3)); // 평균 키의 그림 한 장이었다면 나올 크기
// 정상: 처음 본 칸·칸을 보여 주는 시간이 달라도 같은 크기
for(const first of [0,1,2,3])for(const hold of [.12,.5,5]){near(end(run(world({boxes:[FLAP],first,hold}),mob(),3)),REF,.02,`첫 칸 ${first}·${hold}초`);}
// 처음 보자마자(굳히기 전)도 그 크기라 튀지 않는다
{const a=run(world({boxes:[FLAP],first:3,hold:5}),mob(),3);near(Math.max(...a)/Math.min(...a),1,.02,'처음부터 끝까지 한 크기');}
// 같은 판의 두 마리(칸이 어긋남)
{const c=world({boxes:[FLAP],hold:.8}),a=end(run(c,mob('재 나방 1'),2.1)),b=end(run(c,mob('재 나방 2'),2.1));near(a,b,.01,'두 마리');}
// 경계
near(end(run(world({boxes:[[...FLAP,null,null]],first:0,hold:9}),mob(),3)),REF,.02,'빈 칸은 세지 않음');
near(end(run(world({boxes:[FLAP],W:803,first:1,hold:9}),mob(),3)),REF,.02,'딱 나눠지지 않는 시트(803 / 200)');
{const c=world({boxes:[FLAP],first:3,hold:9,ready:false});const a=run(c,mob(),.5);c.__B.ready=true;ok(c.__B.reads===0,'안 실린 그림은 읽지 않음');near(end(run(c,mob(),3)),REF,.02,'실린 뒤 제 크기 '+a.length);}
{const c=world({boxes:[[[.1,1]]]});near(end(run(c,mob(),3)),end(run(world({boxes:[[[.1,1]]],first:0}),mob(),3)),.001,'한 칸 그림은 그 칸대로');}
// 옛 저장값: 우연한 칸으로 굳어 14% 작게 적힌 값은 새로 잰 값으로 바뀐다. 5% 안쪽이면 그대로 쓴다
{const st={};run(world({boxes:[FLAP],store:st}),mob(),3);const J=JSON.parse(st['storyworld.r1435.types']),k=Object.keys(J.t)[0],v=J.t[k][0];ok(k&&v>0,'적어 둠');
 for(const [f,want,m] of [[.86,1,'14% 작은 옛 값은 버림'],[1.14,1,'14% 큰 옛 값도'],[.96,.96,'4% 는 그대로']]){const s2={'storyworld.r1435.types':JSON.stringify({v:1,t:{[k]:[v*f,...J.t[k].slice(1)]}})};near(end(run(world({boxes:[FLAP],store:s2}),mob(),3)),REF*want,.02,m);}}
// 회귀
{const c=world({boxes:[FLAP],first:1,hold:.4}),e=mob(),a=end(run(c,e,2));vm.runInContext('__zoom=1.7',c);near(end(run(c,e,1)),a,.01,'화면 배율만 바뀌면 그대로');}
{const c=world({boxes:[FLAP],hold:.4}),e=mob(),a=end(run(c,e,2));e.__big=1.1;near(end(run(c,e,6)),a*1.1,.02,'몸이 실제로 커지면 따라감');}
near(end(run(world({boxes:[FLAP,[[.6,1],[.6,1],[.6,1],[.6,1]]],first:2,hold:9}),mob(),3)),REF,.02,'다른 줄(다른 동작)의 칸은 섞지 않음');
{const c=world({boxes:[FLAP],hold:.1});run(c,mob(),4);ok(c.__B.reads<=8,'칸마다 한 번만 읽음 '+c.__B.reads);}
// 한 줄에 걷기와 공격이 섞인 시트(목록 index.json 의 move·attack): 서 있기·걷기 칸만 잰다. 피로 꿰맨 전령은 엎드린 공격 다섯 칸 때문에 12.5% 작아질 뻔했다
const J=o=>({ok:true,json:()=>Promise.resolve(o)}),tick=async()=>{for(let i=0;i<12;i++)await null;},list=m=>({mobs:[{id:'t',path:'assets/test/sheet.png',...m}]});
const MOVE=[[.10,1],[.08,1],[.12,1],[.10,1],[.09,1],[.11,1]],LOW=Array(5).fill([.40,1]),TALL=Array(5).fill([.02,1]),W6=end(run(world({boxes:flat(.9)}),mob(),3));
(async()=>{
 for(const [atk,m] of [[LOW,'엎드린 공격'],[TALL,'치켜든 공격']])for(const first of [0,3]){const c=world({boxes:[[...MOVE,...atk]],first,hold:.3,index:()=>Promise.resolve(J(list({move:[0,1,2,3,4,5],attack:[6,7,8,9,10]})))});await tick();near(end(run(c,mob(),1.7)),W6,.02,m+' 칸은 빼고 잼');}
 {const c=world({boxes:[[...MOVE,...LOW]],first:7,hold:9,index:()=>Promise.resolve(J(list({move:[0,1,2,3,4,5],attack:[6,7,8,9,10]})))});await tick();const r=.9/.6;ok(end(run(c,mob(),3))>0,'공격 칸만 보여도 값이 있음 '+r);}
 {const K=[[.52,1],...Array(4).fill([.52,1]),...Array(3).fill([.66,1]),[.8,1]];const c=world({boxes:[K,K],index:u=>Promise.resolve(J(/r375/.test(u)?list({states:{idle:[0],move:[1,2,3,4],attack:[5,6,7],hit:[8]}}):{mobs:[]}))});c.__B.row=1;await tick();near(end(run(c,mob(),3)),end(run(world({boxes:flat(.48)}),mob(),3)),.02,'방향마다 한 줄인 시트(states)');}
 {const two=[[[.1,1],[.1,1],[.1,1]],[[.1,1],[.5,1],[.5,1]]];const c=world({boxes:two,index:()=>Promise.resolve(J(list({cols:3,move:[0,1,2,3],attack:[4,5]})))});await tick();near(end(run(c,mob(),3)),W6,.02,'칸이 다음 줄로 넘어가는 시트');}
 {const c=world({boxes:[[...MOVE,...LOW]],hold:.3,index:()=>Promise.reject(Error('끊김'))}),e=mob();await tick();ok(end(run(c,e,3))>0,'목록을 못 읽어도 그려짐');}
 {const q=[];const c=world({boxes:[[...MOVE,...LOW]],hold:.3,index:()=>new Promise(r=>q.push(()=>r(J(list({move:[0,1,2,3,4,5],attack:[6,7,8,9,10]})))))}),e=mob();run(c,e,2);for(const f of q)f();await tick();near(end(run(c,e,2)),W6,.02,'목록이 늦게 와도 그 뒤 제 크기');}
 // 실제 목록: 심사에서 나온 시트들이 걷기 칸만 쓰게 되는지(경로가 맞는지)
 {const A=world({boxes:[FLAP],index:u=>Promise.resolve(J(JSON.parse(rd('runtime-text/'+u))))});await tick();const f=A.__STORYWORLD_MOB_DIR_ART_R1377__.standCells;assert.strictEqual(typeof f,'function','standCells');
  for(const id of ['twin-head-corpse','root-bound-ghoul','superego-inquisitor','censer-priest','ember-hound','signal-golem','clockwork-sentinel'])assert.deepStrictEqual([...f('assets/r275/mobs/'+id+'.webp').cells],[0,1,2,3,4,5],id);
  assert.deepStrictEqual([...f('http://x/m0/assets/r380/mobs/swamp-mage-darkgreen-v1.webp').cells],[0,1,2,3]);assert.deepStrictEqual([...f('assets/r375/mobs/kair-44.webp').cells],[0,1,2,3,4]);ok(!f('assets/r198/mobs/M007-move.png'),'목록에 없는 시트는 한 줄 모두');n+=9;}
 console.log('R2814 cpu-check PASS '+n);
})().catch(e=>{console.error(e);process.exit(1);});
