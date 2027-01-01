// R4038 문지기 싸움 이펙트 검사 (첫 보스 '뿌리의 문지기' 기준 싸움). 화면 없이 셈과 규칙만 본다. node r96/qa/r4038/r4038-cpu-check.cjs
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..'),read=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return '';}};
let ok=0,bad=0;const t=(n,f)=>{let v=false,m='';try{v=f();}catch(e){m=' '+String(e&&e.message||e).slice(0,160);}if(v===true)ok++;else{bad++;console.log('실패 '+n+m+(v&&v!==true?' '+JSON.stringify(v).slice(0,200):''));}};
const src=read('client-source/gatekeeper-fx-r4038.js'),calls={each:[],rubble:[],foe:[],made:0};
function world(o={}){const W={console,Math,Number,JSON,Object,Array,String,Set,Map,WeakMap,WeakSet,Float32Array,Uint16Array,performance:{now:()=>0},localStorage:{getItem:()=>o.off?'off':null,setItem(){}},document:{readyState:'complete'},addEventListener(){}};W.window=W;W.globalThis=W;
 const e={id:'dist00-boss',nativeId:'dist00-boss',boss:true,hp:1000,maxHp:1000,x:10,y:10,attack:null};W.room={enemies:[e]};W.player={x:11,y:11,hp:100};W.time=5;W.__e=e;const log={each:[],rubble:[],foe:[],push:[]};W.__log=log;
 W.__STORYWORLD_HERO_SHADE_R1617__={kit:{each:f=>log.each.push(f),G:(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp:(v,a=0,b=1)=>v<a?a:v>b?b:v,host:()=>null,clock:()=>0,actor:()=>null}};
 W.__STORYWORLD_SOLID_FX_R4035__={rubble:(...a)=>{log.rubble.push(a);return true;}};W.__STORYWORLD_HERO_CLEAR_R4037__={foe:v=>log.foe.push(v)};
 W.__STORYWORLD_BOSS3D_R1590__={takes:()=>true,at:()=>null};
 if(o.duel!==false){W.__open=false;W.__STORYWORLD_BOSS_DUEL_R4093__={inspect:()=>({on:!o.duelOff,open:W.__open,count:3})};W.__STORYWORLD_FIRST_BOSS_R2460__={inspect:()=>({mode:o.mode||'fight'})};}
 vm.createContext(W);vm.runInContext(src,W);return W;}
const A=world(),X=A.__STORYWORLD_GATEKEEPER_FX_R4038__||{},P=X.pure||{},C=X.CFG||{};
const mv=(move,elapsed,more={})=>({id:'r4093:1',elapsed,angle:.6,committed:false,r4093:{move,windup:{chop:.65,sweep:1,twin:.8,crush:1.5}[move],active:{chop:.14,sweep:.18,twin:.14,crush:.16}[move],recovery:1,again:move==='twin'?.55:0},...more});

// ① 문지기의 몸이 먼저
t('예고 동안에는 몸 위의 그림을 거의 다 걷는다',()=>P.veil(0,true)>=.85&&P.veil(.3,true)>=.85);
t('닿는 순간에는 조금 보인다(한 대의 손맛)',()=>P.veil(0,false)>0&&P.veil(0,false)<=.55);
t('닿고 .2초면 몸 위가 비어 있다',()=>P.veil(.2,false)>=.85&&P.veil(9,false)>=.85);
t('걷히는 몫은 뒤로 가지 않고 1을 넘지 않는다',()=>{let q=0;for(let a=0;a<.6;a+=.01){const v=P.veil(a,false);if(v<q-1e-9||v>1)return [a,v];q=v;}return true;});
t('이상한 나이(NaN·음수)에도 0~1',()=>[NaN,-1,Infinity,undefined].every(a=>{const v=P.veil(a,false);return v>=0&&v<=1;}));
t('심지는 예고 동안 몸 위에서 옅다',()=>P.coreOver(true)<=.35&&P.coreOver(true)>0);
t('심지는 예고가 아니면 몸 위에서도 또렷하다',()=>P.coreOver(false)>=.8&&P.coreOver(false)<=1);
// ② 앞 띠는 바로 사라진다
const im=(n,p,k='scene')=>({kind:'image',key:'c'+n,owner:{kind:k,id:'x'},sourcePath:p}),SW='assets/r945/hwando-ink-sweep.webp';
t('먹 휩쓸기는 가장 새 것 하나만 남는다',()=>{const L=[im(1,SW),im(2,'assets/tile.webp'),im(3,SW),im(4,SW)],o=P.sift(L,.02);return o.length===2&&o[0].key==='c2'&&o[1].key==='c4';});
t('벤 뒤 .2초면 먹 휩쓸기가 모두 걷힌다',()=>P.sift([im(1,SW),im(2,SW),im(3,'a.webp')],.2).map(c=>c.key).join()==='c3');
t('걷을 것이 없으면 같은 목록을 그대로 준다',()=>{const L=[im(1,'a.webp'),{kind:'fill',key:'f'}];return P.sift(L,9)===L;});
t('위험 예고·몸·글씨는 건드리지 않는다',()=>{const L=[im(1,'assets/warn.webp','hazard'),{kind:'text',key:'t',text:'1'},im(3,SW,'hazard'),im(4,'assets/r945/hwando-ink-sweep.webp','enemy')];return P.sift(L,9)===L;});
t('빈 목록·이상한 값',()=>P.sift([],0).length===0&&P.sift([null,undefined],9).length===2);
t('새 베기가 나오면 앞 획의 점은 늙는다',()=>{const L=[{j:1,k:0,t:1},{j:1,k:0,t:1.1},{j:2,k:0,t:1.2}];P.stale(L);return L[0].t<-1e6&&L[1].t<-1e6&&L[2].t===1.2;});
t('한 획뿐이면 그대로',()=>{const L=[{j:3,k:0,t:1},{j:3,k:0,t:1.1}];P.stale(L);return L[0].t===1&&L[1].t===1.1;});
t('한 획이 꺾여 나뉜 것(j 소수)은 같은 획으로 본다',()=>{const L=[{j:3,k:0,t:1},{j:3+1/64,k:0,t:1.1}];P.stale(L);return L[0].t===1;});
const ef=(id,k='effect')=>({kind:'image',key:id,owner:{kind:k,id},sourcePath:'assets/x.webp'});
t('문지기가 칠 때 겹치던 주황 불꽃·땅 솟음 시트·충격파는 이 싸움에서 뺀다(팔의 띠와 입체 돌이 대신한다)',()=>P.sift([ef('r98:16:a'),ef('r163:pvfx-earth-rupture:24.2:1'),ef('r438:enemy:enemy-shockwave:3'),ef('r240:quake:24')],9).map(c=>c.owner.id).join()==='r240:quake:24');
t('같은 이름이라도 위험 예고(hazard)와 영웅의 것은 남긴다',()=>{const L=[ef('r98:16:a','hazard'),ef('r163:pvfx-resonant-break:1'),ef('r411:boss:boss-ground-fissure'),ef('r61:hazard:8','hazard'),ef('r438:hero:x')];return P.sift(L,9)===L;});
t('내려찍은 자리에 덮이던 네모난 흙 그림(R1682 slam)은 빼고 발자국은 남긴다',()=>P.sift([ef('r1682:slam:14.9:16','prop'),ef('r1682:step:3','prop')],9).map(c=>c.owner.id).join()==='r1682:step:3');
// ③ 이어 벨수록 커진다
t('첫 칼은 제 크기',()=>P.grow(1,false)===1);
t('이어 벨수록 커지고 다섯째가 가장 크다',()=>{for(let n=1;n<5;n++)if(!(P.grow(n+1,false)>P.grow(n,false)))return n;return P.grow(5,false)<=1.6&&P.grow(5,false)>=1.35;});
t('여섯째부터는 더 커지지 않는다',()=>P.grow(8,false)===P.grow(5,false)&&P.grow(999,false)===P.grow(5,false));
t('빈틈에는 조금 더, 그래도 두 배를 넘지 않는다',()=>P.grow(1,true)>1&&P.grow(5,true)>P.grow(5,false)&&P.grow(5,true)<=1.8);
t('이상한 수(0·NaN)는 첫 칼로',()=>P.grow(0,false)===1&&P.grow(NaN,false)===1);
t('1.5초 넘게 쉬면 처음부터 센다',()=>P.chain({n:4,at:1},2.4).n===5&&P.chain({n:4,at:1},2.6).n===1&&P.chain({n:0,at:-9},0).n===1);
// ④ 뿌리 팔이 지나간 궤적
t('큰 공격 둘만 궤적이 있다',()=>!!P.arm(mv('sweep',1.02))&&!!P.arm(mv('crush',1.52))&&P.arm(mv('chop',.66))===null&&P.arm(mv('twin',.81))===null);
t('예고 동안에는 보이지 않는다',()=>{for(const m of['sweep','crush']){const w=mv(m,0).r4093.windup;for(let q=0;q<w-.03;q+=.01){const a=P.arm(mv(m,q));if(a&&a.show)return[m,q];}}return true;});
t('닿기 조금 앞부터 자리를 적어 둔다',()=>P.arm(mv('sweep',.93))?.note===true&&P.arm(mv('sweep',.5))===null);
/* 바뀐 조건(12-31): 처음에는 공격이 터지는 때(1초·1.5초)를 닿는 때로 알았는데, 실제 엔진에서 재니 그때 팔은 아직 뒤로 당겨져 있고 .09초·.08초 뒤(터짐의 가운데, R4165)에 닿는다 */
t('닿는 순간 보인다',()=>P.arm(mv('sweep',1.09)).show&&P.arm(mv('crush',1.58)).show);
t('닿고 .2초 안에 사라진다',()=>P.arm(mv('sweep',1.2))===null&&P.arm(mv('crush',1.71))===null);
t('R4093 값이 없으면 조용하다',()=>P.arm(null)===null&&P.arm({elapsed:1})===null&&P.arm({elapsed:1,r4093:{}})===null);
t('두 팔 가운데 더 많이 움직인 팔을 고른다',()=>{const s=(d)=>[0,1,2].map(i=>({f:[0,0,0],h:[i*d,0,0]}));return P.busier(s(.1),s(.5))===1&&P.busier(s(.5),s(.1))===0&&P.busier([],s(.1))===1;});
t('팔의 띠는 팔뚝에서 시작해 손 너머까지',()=>{const q=P.edge([0,0,0],[1,0,0]);return q.a[0]>=0&&q.a[0]<=.7&&q.b[0]>1.1&&q.b[0]<=1.9;});
// ⑤ 내려찍기의 돌 파편
t('돌은 내려찍기에만, 공격이 간 쪽에 놓인다',()=>{const e={x:10,y:10},L=P.stones(e,mv('crush',1.5));return L.length>=2&&L.length<=3&&L.every(s=>{const dx=s.x-10,dy=s.y-10,a=dx*Math.cos(.6)+dy*Math.sin(.6);return a>.8&&a<3.2&&Math.hypot(dx,dy)-a<.6;})&&P.stones(e,mv('sweep',1)).length===0&&P.stones(e,mv('chop',1)).length===0;});
t('두 번 치기는 둘째가 닿을 때만 작은 돌이 튄다(첫째와 닿은 횟수를 모를 때는 없음)',()=>{const e={x:10,y:10},T=n=>Object.assign(mv('twin',1.4),n==null?{}:{landed4093:n}),L=P.stones(e,T(2)),big=Math.max(...P.stones(e,mv('crush',1.5)).map(q=>q.r));return L.length>=1&&L.length<=2&&L.every(q=>q.r<big*.75)&&!P.stones(e,T(1)).length&&!P.stones(e,T(0)).length&&!P.stones(e,T()).length;});
t('같은 공격이면 늘 같은 돌',()=>JSON.stringify(P.stones({x:1,y:2},mv('crush',1.5)))===JSON.stringify(P.stones({x:1,y:2},mv('crush',1.6))));
t('파편은 합쳐 열여덟 조각까지, 1.6초 안에 땅으로 꺼진다',()=>P.stones({x:1,y:2},mv('crush',1.5)).length*6<=18&&C.stone.life<=1.6);
// ⑥ 받아치기의 불꽃
t('받아친 순간에만 켜져 .2초 안에 꺼진다',()=>P.spark(0)>.8&&P.spark(.2)===0&&P.spark(-.01)===0&&P.spark(NaN)===0);
t('불꽃은 점점 옅어진다',()=>{let q=9;for(let a=0;a<.2;a+=.01){const v=P.spark(a);if(v>q+1e-9)return a;q=v;}return true;});
// ⑦ 실제 흐름(가짜 세계)
const run=(W,dt=1/60)=>{W.time+=dt;for(const f of W.__log.each)f({add(){}});};
t('R4093 이 없으면 아무 일도 하지 않는다',()=>{const W=world({duel:false}),q=W.__STORYWORLD_GATEKEEPER_FX_R4038__;W.__e.attack=mv('crush',1.52,{committed:true});for(let i=0;i<9;i++)run(W);return q.core()===null&&W.__log.rubble.length===0&&W.__log.foe.every(v=>v===null)&&q.inspect().stats.errors===0;});
t('R4093 을 끄면 쉰다',()=>{const W=world({duelOff:true});run(W);return W.__STORYWORLD_GATEKEEPER_FX_R4038__.core()===null;});
t('이 파일을 끄면 쉰다',()=>{const W=world({off:true});run(W);return W.__STORYWORLD_GATEKEEPER_FX_R4038__.core()===null&&W.__log.foe.every(v=>v===null);});
t('무대가 자면(다른 방) 쉰다',()=>{const W=world({mode:'sleep'});run(W);return W.__STORYWORLD_GATEKEEPER_FX_R4038__.core()===null;});
t('싸우는 동안 몸 자리를 R4037 에 알린다',()=>{const W=world();run(W);const v=W.__log.foe.at(-1);return !!v&&v.x===10&&v.y===10&&v.k>0&&v.k<=1;});
t('문지기가 쓰러지면 바로 거둔다',()=>{const W=world();run(W);W.__e.hp=0;run(W);return W.__log.foe.at(-1)===null&&W.__STORYWORLD_GATEKEEPER_FX_R4038__.core()===null;});
t('내려찍으면 닿은 때부터 돌이 놓이고 끝나면 멎는다',()=>{const W=world();run(W);W.__e.attack=mv('crush',1.49);run(W);if(W.__log.rubble.length)return 'early';W.__e.attack=mv('crush',1.51,{committed:true});run(W);const n=W.__log.rubble.length;W.time+=9;W.__log.rubble.length=0;run(W);return n>=2&&n<=3&&W.__log.rubble.length===0;});
t('받아쳐 끊긴 내려찍기는 땅을 치지 않는다',()=>{const W=world();run(W);W.__e.attack=mv('crush',1.49);run(W);W.__e.attack=null;W.__e.r4093={stagger:W.time+1.2,at:W.time};run(W);return W.__log.rubble.length===0;});
t('적과 영웅의 값을 바꾸지 않는다',()=>{const W=world();run(W);W.__e.attack=mv('crush',1.51,{committed:true});const a=JSON.stringify([W.__e,W.player,W.room]);run(W);return JSON.stringify([W.__e,W.player,W.room])===a;});
t('칼 심지에 주는 값: 크기와 문지기 자리',()=>{const W=world();run(W);const c=W.__STORYWORLD_GATEKEEPER_FX_R4038__.core();return !!c&&c.grow>=1&&c.foe.x===10&&c.foe.y===10&&c.foe.k>0;});
// ⑧ 규칙과 연결
t('게임 난수를 쓰지 않는다',()=>src.length>0&&!/Math\.random/.test(src));
t('ctx 의 흐림·그림자 필터를 쓰지 않는다',()=>src.length>0&&!/drop-shadow|blur\(/.test(src));
t('심지(R4036)가 이 값을 읽는다',()=>/GATEKEEPER_FX_R4038/.test(read('client-source/blade-core-r4036.js')));
t('영웅 둘레(R4037)에 두 번째 자리가 있고 평소에는 0',()=>{const s=read('client-source/hero-clear-r4037.js');return /r4037L:\{value:0\}/.test(s)&&/foe:/.test(s);});
t('실행본과 원본이 같다',()=>src.length>0&&['gatekeeper-fx-r4038.js','blade-core-r4036.js','hero-clear-r4037.js'].every(f=>read('client-source/'+f)===read('runtime-text/'+f)));
t('index 에 R4037 바로 뒤로 실린다',()=>/hero-clear-r4037\.js"><\/script>\s*<script src="\.\/gatekeeper-fx-r4038\.js"><\/script>/.test(read('runtime-text/index.html')));
t('공개판 대조 목록에 있다',()=>/gatekeeper-fx-r4038\.js/.test(read('../scripts/verify-r96-public.py')));
t('두 번 치기 둘째의 돌은 한 번만 놓이고 끝나면 멎는다',()=>{const W=world();run(W);const a=n=>mv('twin',1.36,{committed:true,landed4093:n});W.__e.attack=a(1);run(W);if(W.__log.rubble.length)return 'early';W.__e.attack=a(2);run(W);const n=W.__log.rubble.length;W.time+=9;W.__log.rubble.length=0;run(W);return n>=1&&n<=2&&W.__log.rubble.length===0;});
// ⑦ 실제 입력으로 찍은 영상에서 나온 셋(R4090 스레드)
const ink=(n,more={})=>({kind:'image',key:'k'+n,sourcePath:SW,owner:{kind:'effect',id:'e'+n,r350:true,r1034Ink:true},...more});
t('기본 베기의 먹 자국(R1034)도 .2초 안에 사라진다',()=>P.sift([ink(1)],.05).length===1&&P.sift([ink(1)],.2).length===0);
t('새로 베면 앞 먹 자국은 바로 사라진다(가장 새것 하나만)',()=>{const L=P.sift([ink(1),ink(2),ink(3)],.05);return L.length===1&&L[0].key==='k3';});
t('월섬 회천(W)의 십자 먹은 그대로 둔다',()=>{const L=[ink(1,{r1034Main:true}),ink(2)];return P.sift(L,9,true).length===2;});
t('먹 자국이 아닌 같은 갈래 그림은 그대로',()=>{const L=[{kind:'image',key:'a',sourcePath:SW,owner:{kind:'effect',id:'x'}}];return P.sift(L,9)===L;});
t('W 를 쓰는 동안을 스스로 알아챈다',()=>{const W=world();const M=[{k:'w'}];W.__STORYWORLD_HWANDO_INK_TRACE_R1034__={inspect:()=>({marks:M})};run(W);const Y=W.__STORYWORLD_GATEKEEPER_FX_R4038__;const a=Y.sift([ink(1)]).length;M[0]={k:'atk'};W.time+=1;run(W);return a===1&&Y.sift([ink(1)]).length===0;});
t('손이 아직 올라가는 동안에는 궤적을 시작하지 않는다',()=>P.fall([1,1.4,1.9].map(h=>({h:[0,h,0]})))===-1);
t('궤적은 손이 가장 높던 자리부터',()=>P.fall([1,1.6,2.4,2.1,1.2].map(h=>({h:[0,h,0]})))===2);
t('처음부터 내려오면 처음부터, 빈 목록과 하나짜리는 시작하지 않는다',()=>P.fall([2,1.5,1].map(h=>({h:[0,h,0]})))===0&&P.fall([])===-1&&P.fall([{h:[0,1,0]}])===-1);
t('이어 베기 둘째부터는 붉은 그림을 훨씬 옅게',()=>[2,3,4,6,7].every(n=>P.veil(0,false,n)>=.8)&&P.veil(0,false,1)<=.55);
t('다섯째 깊은 칼은 크게 보인다',()=>P.veil(0,false,5)<=.55&&P.veil(0,false,10)<=.55&&P.veil(.2,false,5)>=.85);
t('한 동작에서 연달아 나온 획은 한 칼로 센다',()=>P.chain({n:1,at:1},1.1).n===1&&P.chain({n:1,at:1},1.3).n===2);
const pts=j=>[{j:j-1,t:0},{j,t:0}];
t('출혈·독처럼 베지 않아도 줄어드는 체력은 새 칼로 보지 않는다',()=>{const W=world();let j=1;W.__STORYWORLD_HWANDO_INK_BAND_R2576__={pts:()=>pts(j)};run(W);const last=()=>W.__log.foe[W.__log.foe.length-1].k;W.time+=.1;W.__e.hp-=9;run(W);const hit=last();W.time+=1;W.__e.hp-=9;run(W);return hit<=.56&&last()>=.85;});
t('맞은 칼의 차례로 옅기를 고른다(둘째는 옅게, 다섯째는 크게)',()=>{const W=world();let j=1;W.__STORYWORLD_HWANDO_INK_BAND_R2576__={pts:()=>pts(j)};const L=[];for(let i=0;i<5;i++){run(W);W.time+=.1;W.__e.hp-=9;run(W);L.push(W.__log.foe[W.__log.foe.length-1].k);W.time+=.5;j++;}return L[0]<=.56&&L.slice(1,4).every(k=>k>=.8)&&L[4]<=.56||L;});
t('무대(R2460)가 센 칼 수를 쓴다: 첫 칼과 깊은 칼만 크게, 나머지는 옅게',()=>{const W=world(),st={cutsIn:7,deep:1};W.__STORYWORLD_FIRST_BOSS_R2460__={inspect:()=>({mode:'fight',stats:st})};run(W);const last=()=>W.__log.foe[W.__log.foe.length-1].k,L=[last()];for(let i=1;i<=5;i++){W.time+=.5;st.cutsIn++;if(i===4)st.deep++;run(W);L.push(last());}W.__e.hp-=5;W.time+=.3;run(W);L.push(last());return L[0]>=.85&&L[1]<=.56&&L[2]>=.8&&L[3]>=.8&&L[4]<=.56&&L[5]>=.8&&L[6]>=.85||L;});
// ⑨ 심사(12-31, 잠정 8.24)에서 나온 것. 팔의 길은 새 동작(R4166)과 R4093 을 얹은 실제 엔진에서 1/60초마다 잰 값이다: [공격이 터지기로 한 때부터 초, 손(x,y,높이), 팔꿈치(x,y,높이)]
const WAY={sweep:[[-.043,[.01,-.01,4.07],[.22,-.22,2.81]],[-.027,[-.09,.01,4.07],[.12,-.2,2.81]],[-.01,[-.16,.05,4.07],[.06,-.17,2.81]],[.007,[-.05,-.02,4.15],[.18,-.25,2.89]],[.023,[.16,-.18,4.2],[.4,-.42,2.95]],[.04,[.73,-.69,4.11],[.67,-.63,2.81]],[.057,[1.42,-1.32,3.44],[.9,-.8,2.42]],[.073,[1.73,-1.59,2.15],[.91,-.77,1.84]],[.09,[1.39,-1.25,.89],[.63,-.49,1.45]],[.095,[1.35,-1.23,.86],[.6,-.48,1.44]],[.105,[1.32,-1.2,.81],[.58,-.46,1.44]],[.122,[1.28,-1.15,.72],[.57,-.44,1.43]]],
 crush:[[-.053,[-.52,.52,2.63],[.1,-.1,2.21]],[-.037,[-.6,.53,2.64],[.01,-.09,2.21]],[-.02,[-.64,.55,2.63],[-.02,-.07,2.2]],[-.003,[-.66,.56,2.49],[-.03,-.08,2.14]],[.013,[-.71,.57,2.22],[-.05,-.09,2.03]],[.03,[-.74,.55,1.76],[-.07,-.12,1.91]],[.047,[-.61,.38,1.22],[-.05,-.18,1.79]],[.063,[-.18,-.08,.68],[.07,-.33,1.66]],[.08,[.53,-.79,.64],[.3,-.56,1.63]],[.085,[.53,-.79,.65],[.29,-.55,1.63]],[.095,[.58,-.84,.67],[.3,-.56,1.63]],[.112,[.64,-.93,.71],[.33,-.62,1.64]]]};
const at=(W,t)=>{let i=0;while(i<W.length-2&&W[i+1][0]<t)i++;const a=W[i],b=W[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),l=k=>[0,2,1].map(c=>a[k][c]+(b[k][c]-a[k][c])*u);return{h:l(1),f:l(2),t};},film=(m,hz,o=0)=>{const L=[];for(let t=-.05+o/hz;t<=.16;t+=1/hz)if(P.arm(mv(m,mv(m,0).r4093.windup+t))?.note)L.push(at(WAY[m],t));return L;};
const len=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i])),each=f=>{for(const m of['sweep','crush'])for(const hz of[60,30,20])for(const o of[0,.33,.66]){const v=f(film(m,hz,o),m,hz,o);if(v!==true)return[m,hz,o,v];}return true;};
t('실제 엔진이 때리는 때(터짐의 가운데)까지 손의 자리를 적는다',()=>P.arm(mv('sweep',1.09))?.note===true&&P.arm(mv('crush',1.58))?.note===true);
t('궤적은 손이 닿는 자리에서 끝난다(60·30·20장면)',()=>each((L,m)=>{const g=P.swing(L);if(!g)return 'none';const hit=WAY[m].find(q=>q[0]>=(m==='sweep'?.09:.08)),e=L[g[1]];return len(e.h,[hit[1][0],hit[1][2],hit[1][1]])<.45||[g,e.t];}));
t('들어 올리는 길은 넣지 않는다: 가장 빠른 걸음의 4분의 1보다 느린 앞쪽은 뺀다',()=>{const g=P.swing(film('sweep',60)),L=film('sweep',60);return !!g&&L[g[0]].t>=0&&L[g[1]].t>=.085||g;});
t('궤적 길이는 실제 휘두름의 7할 넘게',()=>each((L,m)=>{const g=P.swing(L);let a=0,b=0;for(let i=1;i<L.length;i++){const l=len(L[i].h,L[i-1].h);b+=l;if(g&&i>g[0]&&i<=g[1])a+=l;}return a/b>.7||+(a/b).toFixed(2);}));
t('멈춘 팔, 빈 목록, 하나짜리는 궤적이 없다',()=>P.swing([])===null&&P.swing([at(WAY.sweep,0)])===null&&P.swing([0,.02,.04].map(t=>({...at(WAY.sweep,0),t})))===null);
t('머리는 손가락 끝에 붙는다: 손목에서 .2~.45m, 팔의 방향으로만',()=>each(L=>L.every(q=>{const e=P.edge(q.f,q.h),d=len(e.b,q.h),u=q.h.map((v,c)=>(v-q.f[c])/len(q.h,q.f));return d>=.2&&d<=.45&&Math.abs(e.b.reduce((n,v,c)=>n+(v-q.h[c])*u[c],0)-d)<1e-6;})));
t('머리 쪽 폭은 팔 위에 있다(팔꿈치를 지나지 않는다)',()=>each(L=>L.every(q=>{const e=P.edge(q.f,q.h);return len(e.a,q.h)<len(q.f,q.h);})));
t('그리는 줄: 장면이 드물어도 다섯 점이 넘고, 시간이 뒤로 가지 않는다',()=>each(L=>{const R=P.ribbon(L);return R.length>=5&&R.every((r,i)=>!i||r.t>=R[i-1].t)||R.length;}));
t('줄은 꼬리로 갈수록 가늘다: 꼬리 끝은 머리 폭의 1할 아래, 한 번도 다시 굵어지지 않는다',()=>each(L=>{const R=P.ribbon(L),w=R.map(r=>len(r.a,r.b)/len(R.at(-1).a,R.at(-1).b));return w[0]<=.1&&w.every((v,i)=>!i||v>=w[i-1]-.03)||w.map(v=>+v.toFixed(2));}));
t('줄은 부드럽다: 60장면에서 이웃한 토막이 60도 넘게 꺾이지 않는다',()=>['sweep','crush'].every(m=>{const R=P.ribbon(film(m,60));for(let i=1;i<R.length-1;i++){const u=R[i].b.map((v,c)=>v-R[i-1].b[c]),v=R[i+1].b.map((q,c)=>q-R[i].b[c]),l=Math.hypot(...u)*Math.hypot(...v);if(l>.004&&u.reduce((n,q,c)=>n+q*v[c],0)/l<.5)return false;}return true;}));
// 같은 공격의 다른 동작에서 잰 두 길. 닿은 뒤에는 멈칫(게임 시간 .001초씩) 동안 손이 조금씩 되돌아온다 → 그 떨림을 띠에 이으면 머리가 꺾인다
const STOP={sweep:[[-.0267,[.902,-.902,.913],[.529,-.529,1.765]],[-.01,[.611,-.602,.823],[.291,-.281,1.675]],[.0067,[.207,-.171,.671],[.102,-.066,1.669]],[.0233,[-.397,.389,.964],[.005,-.012,1.812]],[.04,[-.548,.563,1.693],[.068,-.052,2.082]],[.0567,[-.496,.485,2.115],[.154,-.165,2.229]],[.0733,[-.311,.284,1.514],[.285,-.312,2.003]],[.09,[.829,-.831,.657],[.687,-.69,1.657]],[.091,[.83,-.874,.662],[.679,-.723,1.657]],[.092,[.843,-.884,.666],[.682,-.723,1.656]],[.093,[.859,-.899,.671],[.689,-.73,1.656]],[.094,[.874,-.915,.676],[.696,-.736,1.656]],[.095,[.89,-.93,.681],[.703,-.742,1.656]],[.1054,[.936,-.974,.687],[.721,-.759,1.645]],[.1221,[.951,-.96,.656],[.749,-.757,1.622]]],
 crush:[[-.0367,[-.621,.621,3.594],[-.093,.093,2.654]],[-.02,[-.861,.901,4.049],[-.304,.344,3.092]],[-.0033,[-1.054,1.056,3.935],[-.44,.442,3.07]],[.0133,[-1.078,1.1,3.638],[-.348,.371,3.047]],[.03,[-.85,.859,3.458],[-.136,.145,2.885]],[.0467,[-.447,.411,3.405],[.17,-.206,2.669]],[.0633,[.538,-.553,3.866],[.646,-.66,2.656]],[.08,[1.364,-1.421,.727],[.737,-.794,1.361]],[.081,[1.295,-1.329,.616],[.72,-.754,1.36]],[.082,[1.19,-1.224,.528],[.673,-.706,1.371]],[.083,[1.131,-1.161,.487],[.649,-.68,1.383]],[.084,[1.132,-1.16,.487],[.648,-.677,1.381]],[.0954,[1.136,-1.16,.491],[.639,-.663,1.364]],[.1121,[1.117,-1.142,.488],[.615,-.64,1.355]]]},stop=(m,n)=>STOP[m].slice(0,n).map(([t,h,f])=>({h:[h[0],h[2],h[1]],f:[f[0],f[2],f[1]],t}));
t('멈칫 동안 되돌아오는 손은 띠에 잇지 않는다: 끝은 닿은 장면(.08·.09초) 그대로',()=>['sweep','crush'].every(m=>{const c=STOP[m].findIndex(q=>q[0]>=.08);for(let n=c+1;n<=STOP[m].length;n++){const g=P.swing(stop(m,n));if(!g||g[1]!==c)return false;}return true;}));
t('다른 동작의 띠도 마지막에 꺾이지 않고 꼬리로 갈수록 가늘다',()=>['sweep','crush'].every(m=>{const R=P.ribbon(stop(m,99)),n=R.length,u=R[n-2].b.map((v,c)=>v-R[n-3].b[c]),v=R[n-1].b.map((q,c)=>q-R[n-2].b[c]);return u.reduce((k,q,c)=>k+q*v[c],0)>0&&len(R[0].a,R[0].b)<=.1*len(R[n-1].a,R[n-1].b);}));
// 카메라가 휘두르는 면과 나란하면 띠가 옆으로 서서 곧은 막대(칼 한 자루)로 보였다 → 띠는 늘 화면 쪽으로 편다
const EYE=[[.61,.5,.61],[.5,.707,.5],[-.7,.1,.7]].map(v=>v.map(q=>q/Math.hypot(...v))),each2=f=>EYE.every(v=>['sweep','crush'].every(m=>f(P.ribbon(stop(m,99),v),v)&&f(P.ribbon(film(m,60),v),v)&&f(P.ribbon(film(m,30),v),v)));
t('띠의 폭은 화면에서 줄어들지 않는다(9할 넘게)',()=>each2((R,v)=>R.length>4&&R.every(q=>{const d=q.a.map((n,c)=>n-q.b[c]),k=d.reduce((n,x,c)=>n+x*v[c],0),l=Math.hypot(...d);return Math.sqrt(Math.max(0,l*l-k*k))>=.9*l;})));
t('화면 쪽으로 펴도 꼬리로 갈수록 가늘고, 머리 폭은 .35~.8m',()=>each2(R=>{const w=R.map(q=>len(q.a,q.b));return w[0]<=.1*w.at(-1)&&w.at(-1)>=.35&&w.at(-1)<=.8&&w.every((x,i)=>!i||x>=w[i-1]-.03);}));
t('띠가 앞뒤로 뒤집히지 않는다',()=>each2(R=>R.every((q,i)=>!i||q.a.reduce((n,x,c)=>n+(x-q.b[c])*(R[i-1].a[c]-R[i-1].b[c]),0)>0)));
t('장면 사이의 손은 팔꿈치를 축으로 돈다: 두 장면을 곧은 줄로 잇지 않는다',()=>{const A=[{f:[0,0,0],h:[0,1.2,0],t:0},{f:[0,0,0],h:[0,1.19,.1],t:.016},{f:[0,0,0],h:[0,0,1.2],t:.033},{f:[0,0,0],h:[0,-1.19,.1],t:.05}],R=P.ribbon(A);return R.length>4&&R.every(q=>Math.abs(Math.hypot(...q.b)-1.5)<.06);});
t('공격 전에 팔을 천천히 겨누는 움직임(초당 17m)은 띠를 만들지 않는다',()=>P.swing([0,1,2,3,4,5,6].map(i=>({f:[0,1,0],h:[i*.05,2-i*.143,0],t:i*.009})))===null);
t('머리에서 가운데까지는 도톰하다: 가운데 폭이 머리의 6할 넘게',()=>each2(R=>{let l=0;const at=R.map((q,i)=>l+=i?len(q.b,R[i-1].b):0),m=R[at.findIndex(v=>v>=l/2)];return len(m.a,m.b)>=.6*len(R.at(-1).a,R.at(-1).b);}));
// 쓸기에서는 손목에서 뿌리 가지가 2m 더 뻗는다(뼈 wh0~wh4). 손목에서 시작한 띠는 화면에서 팔 한가운데에 묻혔다 → 띠의 머리는 뿌리 마디. 게임은 굵은 첫 마디(wh1)를 쓰고, 아래 잰 값은 가장 크게 도는 맨 끝(wh4)이다: [초, 뿌리 끝, 손, 팔꿈치]
const WHIP={sweep:[[-0.0433,[-2.226,2.25,-0.667],[-0.612,0.636,0.767],[-0.325,0.349,1.652]],[-0.0267,[-1.369,1.377,-1.589],[-0.193,0.201,0.64],[-0.118,0.125,1.649]],[-0.01,[0.315,-0.275,-2.131],[0.508,-0.468,0.761],[0.249,-0.209,1.726]],[0.0067,[1.822,-1.819,-1.295],[1.034,-1.031,1.281],[0.477,-0.475,1.857]],[0.0233,[2.283,-2.262,-0.067],[1.024,-1.003,1.854],[0.386,-0.364,2.072]],[0.04,[2.102,-2.095,0.425],[0.721,-0.714,2.091],[0.073,-0.067,2.165]],[0.0567,[1.938,-1.963,0.603],[0.496,-0.52,2.182],[-0.154,0.129,2.187]],[0.0733,[0.939,-0.939,-1.115],[0.305,-0.305,1.512],[-0.291,0.291,2.003]],[0.09,[-2.622,2.582,-0.971],[-0.859,0.819,0.659],[-0.717,0.677,1.658]],[0.091,[-2.615,2.601,-1.011],[-0.851,0.837,0.663],[-0.699,0.685,1.658]],[0.092,[-2.625,2.613,-1.05],[-0.862,0.849,0.668],[-0.701,0.688,1.658]],[0.093,[-2.638,2.628,-1.087],[-0.876,0.866,0.673],[-0.705,0.696,1.657]],[0.094,[-2.65,2.642,-1.123],[-0.89,0.882,0.678],[-0.71,0.703,1.657]],[0.095,[-2.661,2.655,-1.157],[-0.904,0.898,0.683],[-0.716,0.71,1.657]],[0.1054,[-2.682,2.677,-1.315],[-0.948,0.944,0.689],[-0.733,0.729,1.646]],[0.1221,[-2.688,2.673,-1.394],[-0.964,0.949,0.658],[-0.761,0.746,1.624]]],crush:[[-0.0367,[1.502,-1.502,3.213],[1.366,-1.366,2.985],[0.672,-0.672,2.366]],[-0.02,[1.78,-1.739,3.67],[1.638,-1.597,3.435],[0.919,-0.878,2.799]],[-0.0033,[1.784,-1.785,3.64],[1.639,-1.64,3.409],[0.899,-0.9,2.831]],[0.0133,[1.609,-1.575,3.542],[1.469,-1.436,3.306],[0.685,-0.652,2.903]],[0.03,[1.084,-1.086,3.606],[0.973,-0.975,3.342],[0.237,-0.238,2.841]],[0.0467,[0.524,-0.555,3.678],[0.454,-0.485,3.389],[-0.168,0.137,2.664]],[0.0633,[-0.504,0.484,4.157],[-0.558,0.537,3.866],[-0.666,0.645,2.657]],[0.08,[-1.513,1.447,0.462],[-1.433,1.367,0.73],[-0.806,0.74,1.362]],[0.081,[-1.354,1.325,0.329],[-1.305,1.276,0.619],[-0.729,0.7,1.361]],[0.082,[-1.224,1.193,0.229],[-1.207,1.176,0.53],[-0.689,0.658,1.372]],[0.083,[-1.146,1.116,0.184],[-1.148,1.118,0.489],[-0.665,0.636,1.383]],[0.084,[-1.147,1.119,0.184],[-1.149,1.121,0.489],[-0.665,0.637,1.382]],[0.085,[-1.148,1.121,0.185],[-1.15,1.123,0.49],[-0.665,0.638,1.38]],[0.0954,[-1.153,1.128,0.187],[-1.156,1.13,0.493],[-0.658,0.632,1.365]],[0.1121,[-1.179,1.135,0.185],[-1.182,1.138,0.49],[-0.679,0.635,1.356]]]},up3=v=>[v[0],v[2],v[1]],whip=(m,n=99)=>WHIP[m].slice(0,n).map(([t,w,h,f])=>({f:up3(f),h:P.grab(up3(f),up3(h),up3(w)),t}));
t('띠의 머리는 뿌리 끝에 붙는다(.1m 안)',()=>['sweep','crush'].every(m=>{const c=WHIP[m].findIndex(q=>q[0]>=.08),R=P.ribbon(whip(m,c+1),EYE[0]);return R.length>4&&len(R.at(-1).b,up3(WHIP[m][c][1]))<.1;}));
t('멈칫한 뒤에도 머리는 뿌리 끝 곁(쓸기 .5m, 내려찍기 .75m 안)',()=>['sweep','crush'].every(m=>{for(let n=8;n<=WHIP[m].length;n++){const c=WHIP[m].findIndex(q=>q[0]>=.08);if(n<=c+1)continue;const R=P.ribbon(whip(m,n),EYE[0]);if(!(R.length>4&&len(R.at(-1).b,up3(WHIP[m][n-1][1]))<(m==='sweep'?.5:.75)))return false;}return true;}));
t('뿌리 끝을 모르면 손을 쓴다',()=>{const f=[0,1,0],h=[0,0,0];return P.grab(f,h,null)===h&&P.grab(f,h,[NaN,0,0])===h;});
t('쓸기의 띠는 뿌리가 지나간 만큼 길다(3m 넘게)',()=>{const R=P.ribbon(whip('sweep'),EYE[0]);let l=0;for(let i=1;i<R.length;i++)l+=len(R[i].b,R[i-1].b);return l>3||l;});
t('뒤로 당기는 동안에는 띠를 보이지 않는다: 닿기 .05초 앞부터',()=>{for(const m of['sweep','crush']){const w=mv(m,0).r4093.windup;for(let q=0;q<w+.03;q+=.005)if(P.arm(mv(m,q))?.show)return[m,q];if(!P.arm(mv(m,w+.065))?.show)return m;}return true;});
const THREAD=i=>({kind:'image',key:'r106fx:iai-cut:'+i,owner:{kind:'effect',id:'r111:thread-slash:7:'+i}});
t('문지기 가슴의 흰 별(R111 실 베기, 일곱 겹)도 벤 순간에만 보인다',()=>{const L=[THREAD(1),{kind:'image',key:'body',owner:{kind:'enemy',id:'e'}},THREAD(2)];return P.sift(L,.05).length===3&&P.sift(L,.2).length===1&&P.sift(L,9).length===1;});
// 받아치기 불꽃: 칼과 손이 만나는 자리. 잰 값(영웅 발밑이 0): 칼끝, 손잡이, 문지기의 손
const PARRY=[[[-1.06,.27,.19],[-.42,.07,.88],[.15,-.38,1.71]],[[-1.09,-.38,.15],[-.54,-.13,.89],[-.44,-1.28,1.1]],[[.85,.33,.03],[.34,.08,.79],[-1.49,.14,1.12]],[[-.73,-.56,.02],[-.3,-.17,.79],[-.13,.12,1.16]]].map(r=>r.map(v=>[v[0],v[2],v[1]]));
const near=(p,a,b)=>{const d=b.map((v,i)=>v-a[i]),u=Math.max(0,Math.min(1,d.reduce((n,v,i)=>n+v*(p[i]-a[i]),0)/d.reduce((n,v)=>n+v*v,0)));return[len(p,a.map((v,i)=>v+d[i]*u)),u];};
t('불꽃은 칼날 위에서 튄다(칼날에서 .22m 안, 손잡이와 칼끝 사이)',()=>PARRY.every(([tip,grip,hand])=>{const p=P.meet(tip,grip,hand),[d,u]=near(p,grip,tip);return d<=.22&&u>=.25&&u<=.95;}));
t('불꽃은 영웅의 머리(높이 1.4m 위, 가운데 .35m)에 겹치지 않는다',()=>PARRY.every(([a,b,h])=>{const p=P.meet(a,b,h);return p[1]<1.4||Math.hypot(p[0],p[2])>.35;}));
t('문지기의 손 쪽으로 치우친다',()=>PARRY.every(([tip,grip,hand])=>{const p=P.meet(tip,grip,hand);return len(p,hand)<=len(tip,hand)+.01||len(p,hand)<=len(grip,hand)+.35;}));
t('조각은 칼끝 너머 위로 튄다: 영웅의 몸 쪽으로 가지 않는다',()=>PARRY.every(([tip,grip])=>{const d=P.fling(tip,grip),l=Math.hypot(...d),o=P.meet(tip,grip,tip);return Math.abs(l-1)<1e-6&&d[1]>.3&&d[0]*(tip[0]-grip[0])+d[2]*(tip[2]-grip[2])>0&&Math.hypot(o[0]+d[0]*.5,o[2]+d[2]*.5)>Math.hypot(o[0],o[2]);})&&P.fling(null,null)[1]===1);
t('칼이나 손을 모르면 불꽃 자리가 없다',()=>P.meet(null,[0,0,0],[0,0,0])===null&&P.meet([0,0,0],[0,1,0],null)===null);
t('곧은 바늘 별을 쓰지 않는다',()=>src.length>0&&!/star/.test(src));
// 칼 심지: 이어 베어도 덜 굵어지고, 짧은 칼길에서는 굵히지 않는다
t('다섯째 칼의 심지도 1.4배까지만 굵다',()=>P.grow(5,false)<=1.4&&P.grow(5,true)<=1.5);
{const W={window:null,localStorage:{getItem:()=>null},__STORYWORLD_HERO_SHADE_R1617__:{kit:{each(){},G:(f,d)=>{try{return f();}catch(_){return d;}},clamp:(v,a,b)=>v<a?a:v>b?b:v}}};W.window=W;vm.createContext(W);try{vm.runInContext(read('client-source/blade-core-r4036.js'),W);}catch(_){}const K=W.__STORYWORLD_BLADE_CORE_R4036__?.pure||{};
t('칼길이 .5m 보다 짧으면 심지를 굵히지 않고, 1.2m 부터 다 굵힌다',()=>K.swell(1.4,.3)===1&&K.swell(1.4,.5)===1&&Math.abs(K.swell(1.4,1.2)-1.4)<1e-9&&K.swell(1.4,.85)>1&&K.swell(1.4,.85)<1.4&&K.swell(undefined,2)===1);}
t('CI 가 이 검사를 돌린다',()=>/r4038-cpu-check\.cjs/.test(read('../.github/workflows/pages.yml')));
console.log(`R4038 CPU ${ok}/${ok+bad}`);process.exit(bad?1:0);
