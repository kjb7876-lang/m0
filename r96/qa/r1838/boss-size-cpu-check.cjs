// R1838 CPU 검사: 싸우는 동안 보스의 크기가 변하지 않는다.
//  보스는 '그 지역 일반 몹 키의 1.68배(중간보스 1.365배)'로 그린다(R1435). 그런데 싸우다가 보스가 부하를 부르면 그 부하가 일반 몹 기준을 바꿔,
//  맞서 싸우던 보스가 그 자리에서 커지거나 줄었다(실측: 대수문장 02 가 1.71배에서 1.10배로, 세이렌 모르가 1.00배에서 1.68배로). 새 3D 몸도 이 크기를 따라간다.
//  ① 싸움이 시작된 뒤에는 다른 키의 일반 몹이 나와도 그대로(±1%): 큰 부하, 작은 부하, 여럿.
//  ② 경계: 싸움 전(다치지 않고, 치지 않고, 멀리 있음)에는 예전처럼 기준을 따라간다.
//  ③ 경계: 기준을 아직 모르는 채 싸움이 시작됐으면 처음 알게 됐을 때 한 번만 자라고, 그다음 부하에는 변하지 않는다.
//  ④ 회귀: 1.68배·1.365배 그대로. 다시 도전한 보스(새 몸)도 같은 크기다(앞 싸움의 부하는 지역 기준에 넣지 않는다). 표 없는 보스(엔진 그림)도 같다. 보스가 스스로 커지는 것(광폭화 6%)은 막지 않는다.
//  ⑥ 보스의 분신(r61Clone)과 보스가 부른 몹(r61Summoned)은 일반 몹 키로 세지 않는다(세이렌 모르가 제 분신의 1.68배로 커졌다). 분신은 늘 본체와 같은 배율이다.
//  ⑦ 예전에 기기에 적힌 값이 제 분신의 키(보스 키와 똑같음)면 쓰지 않는다. 다른 값은 그대로 쓴다.
//  ⑤ 싸움으로 보는 것: 체력이 깎임, 공격·기술 준비, 원거리 준비, 영웅이 7칸 안. 값이 깨져 있어도(NaN·없음) 터지지 않는다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const src=rd('client-source/mob-dir-art-r1377.js'),r974=rd('client-source/move-dir-r974.js'),r974d=rd('client-source/move-dir-r974-data.js');
const SH=(id,k,nn)=>({path:'assets/r1395/'+id+'/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(488)});
const full=(id,game)=>({name:game,game,r1395:'t',full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,sheets:Object.fromEntries([['idle_side',4],['walk_side',6],['walk_up',4],['walk_down',4],['atk_side',6],['atk_up',6],['atk_down',6],['hit_side',4]].map(([k,c])=>[k,SH(id,k,c)]))});
function world(table,store={}){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}}};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(`var time=0,room={id:'dist01',enemies:[]},player={x:30,y:30},ctx={commands:[]};
  var document={createElement(){return {width:0,height:0,getContext(){return {drawImage(){},getImageData(x,y,W,H){const d=new Uint8ClampedArray(W*H*4);for(let yy=0;yy<H;yy++)for(let xx=Math.floor(W*.3);xx<Math.ceil(W*.7);xx++)d[(yy*W+xx)*4+3]=255;return {data:d};}};}};}};
  function addImage(p){}function readyImage(p){const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:'http://x/m0/'+p,naturalWidth:512*n,naturalHeight:512}};}
  function project(x,y){return {x:100+(x-3)*10,y:200+(y-3)*5};}
  function drawEnemy(e){const P=project(e.x,e.y),h=100*(e.__big||1),w=50*(e.__big||1),top=P.y-h*.95,L=P.x-w/2,st=e.attack?'atk':e.__walk?'walk':'idle';const im={src:'http://x/m0/assets/test/'+st+'-'+e.nativeId+'.webp',complete:true};
   ctx.commands.push({kind:'image',key:'enemy:'+e.nativeId,owner:{kind:'enemy'},image:im,imageSize:[200,400],sourcePath:'assets/test/'+st+'-'+e.nativeId+'.webp',sourceRect:[0,0,200,400],style:{globalAlpha:1},points:[[L,top],[L+w,top],[L+w,top+h],[L,top+h]]});}`,ctx);
 vm.runInContext(r974d,ctx);vm.runInContext(r974,ctx);ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:table};vm.runInContext(src,ctx);return ctx;}
const run=(c,s)=>vm.runInContext(s,c);let ids=0;
const mob=(nid,name,o={})=>({id:'z:'+nid+'#'+(++ids),nativeId:nid,name,x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'chase',...o});
// 한 장면: 시간을 한 번만 흘리고 여러 몹을 차례로 그린다. 돌려주는 값 = 몹마다 화면의 몸 키(칸 높이)와 보스 배율
function frame(c,es,dt=1/30){run(c,'time+='+dt);return es.map(e=>{run(c,'ctx.commands.length=0');c.drawEnemy(e);const k=run(c,'ctx.commands').find(k=>/enemy:/.test(k.key||''));return k?{h:Math.hypot(k.points[3][0]-k.points[0][0],k.points[3][1]-k.points[0][1]),B:k.r1435B||1,vis:k.r1377Vis||0,src:k.sourcePath}:null;});}
const play=(c,es,sec,f)=>{const o=[];for(let i=0;i<Math.round(sec*30);i++){f?.(i);o.push(frame(c,es));}return o;};
const T=()=>({'bs@dist01':full('bs','큰 문지기'),'mb@dist01':full('mb','작은 문지기'),'nm@dist01':full('nm','일반 몹')});
const boss=(o={})=>mob('bs','보스 · 큰 문지기',{boss:true,...o}),nm=(big=1,id='nm',o={})=>mob(id,id==='nm'?'일반 몹':'부하 '+id,{__big:big,x:5,y:4,...o});
const last=(L,i=0)=>L[L.length-1][i],B=(L,i=0)=>L.map(r=>r[i]?.B).filter(Number.isFinite),spread=v=>Math.max(...v)/Math.min(...v);
/** 일반 몹을 본 뒤 보스가 제 크기로 자란 상태 */
const ready=(c,b,m=nm())=>{play(c,[m],1);play(c,[b,m],2.5);return m;};
{const c=world(T()),b=boss(),m=nm();ready(c,b,m);const L=play(c,[b,m],.5);ok(Math.abs(last(L).B-1.68)<.02,'④ 보스는 일반 몹의 1.68배 '+last(L).B.toFixed(3));
 const d=mob('mb','중간보스 · 작은 문지기',{midboss:true});play(c,[d,m],2.5);ok(Math.abs(last(play(c,[d,m],.2)).B-1.365)<.02,'④ 중간보스는 1.365배');}
// ① 싸움 중 부하
for(const [nm1,bigs] of [['작은 부하',[.45]],['큰 부하',[1.9]],['여러 부하',[.5,.6,1.7,.4]]])for(const [how,fight] of [['체력이 깎인 뒤',b=>{b.hp=90;}],['공격 준비 중',b=>{b.attack={elapsed:.1,shape154:{windup:.3,active:.1,recovery:.3}};}],['영웅이 가까이',(b,c)=>{run(c,'player.x=6;player.y=5');}],['원거리 준비',b=>{b.rangedWindup=.4;}],['기술 준비',b=>{b.r61Action={type:'x'};}]]){
 const c=world(T()),b=boss(),m=ready(c,b);fight(b,c);const v0=last(play(c,[b,m],.4)).B;const S=bigs.map((g,i)=>nm(g,'su'+i,{x:4+i,y:6}));const L=play(c,[b,m,...S],4,()=>{if(b.attack)b.attack.elapsed=.1;});
 ok(spread([v0,...B(L)])<=1.01,`① ${nm1}, ${how}: 보스 배율 ${v0.toFixed(3)} 그대로 (${Math.min(...B(L)).toFixed(3)}~${Math.max(...B(L)).toFixed(3)})`);}
{// 싸움이 시작된 뒤 다시 멀어지고 공격이 끝나도 그대로
 const c=world(T()),b=boss(),m=ready(c,b);b.attack={elapsed:.1,shape154:{windup:.3,active:.1,recovery:.3}};play(c,[b,m],.4);b.attack=null;const v0=last(play(c,[b,m],.3)).B,L=play(c,[b,m,nm(.4,'su0'),nm(.5,'su1')],3);ok(spread([v0,...B(L)])<=1.01,'① 공격이 끝난 뒤에 나온 부하에도 그대로 '+last(L).B.toFixed(3));}
{// ② 싸움 전
 const c=world(T()),b=boss(),m=ready(c,b),v0=last(play(c,[b,m],.3)).B;const L=play(c,[b,m,nm(.5,'su0'),nm(.5,'su1')],4);ok(last(L).B<v0*.8,'② 싸우기 전에는 일반 몹 기준을 따라간다 '+v0.toFixed(3)+' '+last(L).B.toFixed(3));
 run(c,'player.x=b9x=0,player.x=60');ok(Number.isFinite(last(play(c,[b,m],.2)).B),'② 영웅이 멀어도 값이 온전함');}
{// ③ 기준을 모르고 시작한 싸움
 const c=world(T()),b=boss({hp:80});const L0=play(c,[b],1.5);ok(B(L0).every(v=>v===1),'③ 기준이 없으면 제 크기');const m=nm(1);const L1=play(c,[b,m],3);const v1=last(L1).B;ok(Math.abs(v1-1.68)<.03,'③ 처음 알게 되면 한 번 자란다 '+v1.toFixed(3));
 const L2=play(c,[b,m,nm(.45,'su0'),nm(.5,'su1'),nm(.4,'su2')],4);ok(spread([v1,...B(L2)])<=1.01,'③ 그다음 부하에는 변하지 않는다 '+last(L2).B.toFixed(3));}
{// ④ 새 몸은 새로 잰다, 광폭화는 막지 않는다
 const c=world(T()),b=boss({hp:50}),m=ready(c,b);const S=[nm(.5,'su0'),nm(.5,'su1')];play(c,[b,m,...S],3);const v=last(play(c,[b,m],.2)).B;const b2=boss();play(c,[b2,m,...S],3);const w=last(play(c,[b2,m],.2)).B;ok(Math.abs(v-1.68)<.03&&Math.abs(w-v)<.02,'④ 다시 도전한 보스도 같은 크기 '+v.toFixed(3)+' '+w.toFixed(3));
 const P=[nm(.5,'su5'),nm(.5,'su6')];play(c,P,2);const b3=boss({x:20,y:20});play(c,[...P,b3],3);const u=last(play(c,[...P,b3],.2),2).B;ok(u<v*.8,'④ 보스가 없을 때 본 몹은 다시 기준이 된다 '+u.toFixed(3));
 const h0=last(play(c,[b,m],.3)).h;b.__big=1.06;const h1=last(play(c,[b,m],5)).h;ok(h1/h0>1.03&&h1/h0<1.09,'④ 광폭화 6% 는 그대로 커진다 '+(h1/h0).toFixed(3));}
{// ④ 표 없는 보스(엔진 그림)
 const c=world(T()),b=mob('zz','보스 · 표 없는 이',{boss:true,hp:60}),m=ready(c,b);const v0=last(play(c,[b,m],.3)).B,L=play(c,[b,m,nm(.45,'su0'),nm(.5,'su1')],4);ok(v0>1.4&&spread([v0,...B(L)])<=1.01,'④ 표 없는 보스도 그대로 '+v0.toFixed(3)+' '+last(L).B.toFixed(3));}
{// ⑤ 깨진 값
 for(const o of [{hp:undefined,maxHp:undefined},{hp:NaN},{x:3,y:3,maxHp:0},{attack:0,rangedWindup:NaN}]){const c=world(T()),b=boss();ready(c,b);Object.assign(b,o);let e=null;try{play(c,[b,nm(.5,'su0')],.5);}catch(x){e=x;}ok(!e,'⑤ 깨진 값에도 터지지 않음 '+JSON.stringify(o)+' '+(e||''));}
 const c=world(T()),b=boss();ready(c,b);run(c,'player=null');let e=null;try{play(c,[b],.3);}catch(x){e=x;}ok(!e,'⑤ 영웅이 없어도 '+(e||''));}
{// ⑥ 분신과 부른 몹
 for(const [w,mk] of [['분신',b=>mob('bs','큰 문지기 · 분신',{r61Clone:true,r61Summoned:{owner:b.id},x:5,y:3})],['부른 몹',b=>nm(1.4,'su0',{r61Summoned:{owner:b.id}})]]){const store={},c=world(T(),store),b=boss({hp:80}),q=mk(b);play(c,[b],1);c.room.enemies=[b,q];
  const L=play(c,[b,q],4);ok(B(L).every(v=>v===1)&&!/dist01/.test(store['storyworld.r1435.zoneN']||''),`⑥ ${w}만 있으면 보스는 제 크기 그대로 ${last(L).B.toFixed(3)} ${store['storyworld.r1435.zoneN']||''}`);}}
{const c=world(T()),b=boss({hp:80}),m=ready(c,b);play(c,[b,m],.5);const cl=mob('bs','큰 문지기 · 분신',{boss:true,r61Clone:true,r61Summoned:{owner:b.id},x:5,y:3});c.room.enemies=[b,m,cl,nm(.5,'su9')];const L=play(c,[b,m,cl,c.room.enemies[3]],3);
 ok(Math.abs(last(L).B-1.68)<.02&&Math.abs(last(L,2).B/last(L).B-1)<=.01,'⑥ 분신은 본체와 같은 배율 '+last(L).B.toFixed(3)+' '+last(L,2).B.toFixed(3));
 c.room.enemies=null;let e=null;try{play(c,[cl],.3);}catch(x){e=x;}ok(!e,'⑥ 본체를 못 찾아도 터지지 않음 '+(e||''));}
{// ⑦ 기기에 적힌 옛 값
 const own=(()=>{const st={},c=world(T(),st),x=mob('bs','큰 문지기');play(c,[x],2);return JSON.parse(st['storyworld.r1435.zoneN']).z.dist01;})();
 for(const [N,want,w] of [[own,1,'제 분신의 키'],[own*.99,1,'제 분신의 키 근처'],[own*.7,1.68*.7,'다른 몹의 키'],[own*1.1,1.68*1.1,'조금 더 큰 몹의 키']]){const c=world(T(),{'storyworld.r1435.zoneN':JSON.stringify({v:1,z:{dist01:N}})}),b=boss({hp:80});const v=last(play(c,[b],3)).B;ok(Math.abs(v-want)<.03,`⑦ 적힌 값이 ${w}: 배율 ${v.toFixed(3)} (바람 ${want.toFixed(3)})`);}}
console.log(fail?`r1838 보스 크기: FAIL ${fail} (통과 ${n})`:`r1838 보스 크기: ALL PASS ${n}`);process.exitCode=fail?1:0;
