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
t('닿는 순간 보인다',()=>P.arm(mv('sweep',1)).show&&P.arm(mv('crush',1.5)).show);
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
t('CI 가 이 검사를 돌린다',()=>/r4038-cpu-check\.cjs/.test(read('../.github/workflows/pages.yml')));
console.log(`R4038 CPU ${ok}/${ok+bad}`);process.exit(bad?1:0);
