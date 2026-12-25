// R1682 바닥이 답한다 — CPU 검사(화면 검증 아님). 진짜 엔진으로 도는 검사는 r1682-play-check.cjs, 그림은 r1682-art-check.py.
//  사용자 2026-12-23 "어느 지역을 가도 똑같은 … 연출이 반복되지 않도록", "같은 계열 적이라도 맵의 서사적 맥락에 따라 … 이펙트 톤이 구별되게".
//  지금까지: 땅을 치는 적은 눈밭·마루·늪 어디서나 같은 돌 시트 한 장, 달리는 발밑은 어디서나 같은 갈색 연기.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>path.join(R,'client-source',f),read=f=>fs.readFileSync(f,'utf8');
const checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d});
const F='ground-answer-r1682.js',HIT='melee-hitfx-r1340.js',R113='play-r113.js',src=fs.existsSync(C(F))?read(C(F)):'';ok('파일이 있다',!!src);
// ───────── ⓪ 실림 ─────────
{const man=new Map(JSON.parse(read(path.join(R,'runtime-manifest.json'))).files.map(f=>[f.path,f.sha256])),idx=read(path.join(R,'runtime-text','index.html')),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 for(const f of [F,R113,'vfx-r98.js']){const run=path.join(R,'runtime-text',f);ok(`배포 사본·목록 해시가 원본과 같다 ${f}`,fs.existsSync(run)&&fs.existsSync(C(f))&&read(run)===read(C(f))&&man.get(f)===sha(run));}
 const at=idx.indexOf(`src="./${F}"`);ok('index.html 이 한 번 싣고 R1340 다음에 온다',idx.split(`src="./${F}"`).length===2&&at>idx.indexOf(`src="./${HIT}"`));
 ok('공개판 대조 목록에 있다',read(path.join(R,'..','scripts','verify-r96-public.py')).includes(F));
 const y=read(path.join(R,'..','.github','workflows','pages.yml'));ok('pages.yml 이 세 검사를 돌린다',['r1682-cpu-check.cjs','r1682-play-check.cjs','r1682-art-check.py'].every(f=>y.includes('r96/qa/r1682/'+f)));
 for(const m of ['soil','ash','snow','sand','mud','clay','tile','wood','metal'])ok(`그림이 배포 목록에 있다 ${m}`,man.has(`assets/r1682/ground-${m}.webp`));}

// ───────── 가짜 엔진: R1340(진짜 파일)과 시트 재생기·그리기 기록 ─────────
function world(o={}){const store=new Map(Object.entries(o.store||{}));const w={console,Math,JSON,Date,WeakMap,WeakSet,Map,Set,Promise,performance:{now:()=>0},window:{},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},addEventListener(){},matchMedia:()=>({matches:!!o.system}),document:{readyState:'complete'}};
 w.window.localStorage=w.localStorage;vm.createContext(w);w.__o=o;
 vm.runInContext(`var time=1,room=null,settings={reducedMotion:${!!o.reduced}},player={x:10,y:10,hp:100},effects=[],__n={asked:[],play:[],img:[],scope:[],warm:[]},__have=new Set();
  var readyImage=p=>__have.has(p)||__o.ready!==false?{image:{src:p}}:null,addImage=()=>{},ensureImages=l=>{__n.asked.push(...l);return Promise.resolve();},actorHeight=()=>60,blocked=(x,y)=>__o.wall!==undefined&&(x<__o.wall||y<__o.wall),project=(x,y)=>({x:(x-y)*32,y:(x+y)*16});
  var ctx={globalAlpha:1,st:[],save(){this.st.push(this.globalAlpha);},restore(){this.globalAlpha=this.st.pop();},translate(){},scale(a,b){this.sx=a;},scope(s,f){__n.scope.push(s);return f();},drawImage(im,...a){__n.img.push({src:im.src,a,alpha:this.globalAlpha});}};
  var tick=function(dt){time+=dt;},drawExits=function(){__n.exits=(__n.exits||0)+1;},hurt=function(){return 'hit';},enterRegion=async function(){};
  const M={'mob-coast':{file:'mob-coast.webp',frame:[175,105],pivot:[80,90],columns:4,frames:12,fps:12}};
  window.__STORYWORLD_PIXELFX_R163__={has:n=>!!M[n],meta:()=>M,play:(n,x,y,o)=>{__n.play.push([n,x,y,o]);return{};},warm:l=>__n.warm.push(...l)};
  if(__o.level!==undefined)window.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>__o.level};
  var __room=(id,file,fam,extra={})=>({id,layer:'STORY',enemies:[],exploration:{surface:{art:{theme:fam,r81Environment:fam,...(file?{r118Tiles:{file}}:{})}}},...extra});room=__room('dist00','garden','garden');`,w);
 vm.runInContext(read(C(HIT)),w,{filename:HIT});if(src&&!o.bare)vm.runInContext(src,w,{filename:F});
 const run=s=>vm.runInContext(s,w);return{w,run,A:w.window.__STORYWORLD_GROUND_ANSWER_R1682__,n:()=>run('__n'),
  slam(id,file,fam,e={name:'늪의 뿔악마 군주'},q={k:1.3,rate:1.2,flip:true,tint:{a:[1,2,3]}},at=[14,14]){w.__a=[id,file,fam,e,q,at];return run(`(()=>{const[id,file,fam,e,q,at]=__a;room=__room(id,file,fam);return window.__STORYWORLD_MELEE_HITFX_R1340__.route(e,'mob-'+fam,at[0],at[1],{...q});})()`);}};}

if(src){const g=world(),A=g.A;
 // ───────── ① 표: 게임이 쓰는 바닥 그림이 빠짐없이 ─────────
 const used=new Map();for(const f of fs.readdirSync(path.join(R,'client-source')).filter(f=>/\.js$/.test(f)&&f!==F)){const s=read(C(f));if(!/\/tiles\//.test(s)&&!/r118Tiles/.test(s))continue;for(const m of s.matchAll(/file"?\s*:\s*["']([a-z0-9-]+)["']/g))if(['r118','r161','r1620','r1740','r930'].some(d=>fs.existsSync(path.join(R,'runtime-text/assets',d,'tiles',m[1]+'.webp'))))used.set(m[1],f);}
 const known=Object.keys(A.TILE);ok('게임이 까는 바닥 그림을 아흔 장 넘게 찾았다',used.size>=90,used.size);
 ok('바닥 그림마다 재질이 적혀 있다',[...used.keys()].every(k=>A.TILE[k]),[...used.keys()].filter(k=>!A.TILE[k]));
 const all=['r118','r161','r1620','r1740'].flatMap(d=>fs.readdirSync(path.join(R,'runtime-text/assets',d,'tiles')).filter(f=>/\.webp$/.test(f)).map(f=>f.slice(0,-5)));ok('없는 바닥 그림을 적지 않았다',known.every(k=>all.includes(k)||/^kc-/.test(k)),known.filter(k=>!all.includes(k)));
 const M=[...Object.keys(A.MATS),'water','stone'];ok('재질은 열한 가지 안에 있고 모두 쓰인다',[...Object.values(A.TILE),...Object.values(A.REGION),...Object.values(A.FAMILY)].every(m=>M.includes(m))&&M.every(m=>Object.values(A.TILE).includes(m)),M);
 ok('어느 한 재질이 바닥 그림의 셋 중 하나를 넘지 않는다',M.every(m=>Object.values(A.TILE).filter(v=>v===m).length<=known.length/3));
 ok('환경 갈래 열두 가지가 모두 적혀 있다',['garden','cave','ash','clinical','coast','domestic','forge','memory','neural','stone','snow','swamp'].every(k=>A.FAMILY[k]));
 for(const [n,id,file,fam,want] of [['늪','dist02','swampmud','swamp','mud'],['눈밭','ep1b09','snow','snow','snow'],['나태의 집 마루','ep1b02','slothhouse','domestic','wood'],['탐식의 주방','ep1b04','kitchen','domestic','clay'],['잿길(바닥 그림 없음)','dist05',null,'ash','ash'],['카이로 석판','kair04','p5g','stone','sand'],['젖은 도로','murder01','p7road','coast','water'],['옛 병동(바닥 그림 없음)','ep1a08',null,'clinical','tile'],['관측실 강판','u201',null,'neural','metal'],['두 사람의 성','hando01','p6a','stone','stone'],['꿈의 교실','sz115-RF-1','emptyclass','forge','wood'],['모르는 바닥','x9','nosuch','garden','soil'],['아무것도 모르는 곳','x9',null,'nosuch','stone']]){g.w.__q=[id,file,fam];ok(`① ${n} = ${want}`,g.run('window.__STORYWORLD_GROUND_ANSWER_R1682__.matOf(__room(...__q))')===want);}
 ok('① 방이 없거나 이상해도 돌로 답한다',A.matOf(null)==='stone'&&A.matOf({})==='stone');
 // ───────── ② 땅 치기: 몸 뒤에 서서 튄다 ─────────
 const base=world({bare:true}),B=base.slam('dist02','swampmud','swamp');ok('② (전제) 예전에는 늪에서도 돌이고, 영웅과 겹치면 .35 로 몸 위에 얹혔다',B.name==='mob-r1340-stone'&&base.slam('dist02','swampmud','swamp',undefined,undefined,[10.4,10.2]).o.alpha===.35,B);
 const look=(q,dt=.1)=>{q.run(`time+=${dt};__n.img.length=0;__n.scope.length=0;drawExits()`);return{I:q.n().img.map(i=>({...i})),S:q.n().scope.map(o=>({...o}))};};
 {const g=world(),r=g.slam('dist02','swampmud','swamp');ok('② 예전 몸 위 그림은 쉬고 여기서 맡는다',r&&r.skip===true,r);const h=g.A.inspect().hits;ok('② 늪에서는 진흙 시트',h.length===1&&h[0].name==='mob-r1682-mud',h);ok('② 화면 너비는 영웅 키의 2~3배',(()=>{const w=330/320*h[0].k*1.9;return w>=2&&w<=3;})(),h);
  const {I,S}=look(g);ok('② 그 재질의 내려치기 칸을 한 번 그린다',I.length===1&&I[0].src==='assets/r1682/ground-mud.webp'&&I[0].a[1]<640,I);ok('② 뒤집기를 지킨다',g.run('ctx.sx')<0);
  ok('② 서 있는 물건으로 그려 방의 빛을 받고 몸이 앞을 가린다',S.length===1&&S[0].kind==='prop'&&S[0].bodyPath===S[0].sourcePath&&S[0].bodyPath==='assets/r1682/ground-mud.webp',S);
  let last=-1,up=true,seen=0;for(let i=0;i<30;i++){const d=look(g,.03).I[0];if(!d)break;seen++;const n=d.a[0]/384+d.a[1]/320*6;if(n<last)up=false;last=n;}ok('② 칸이 차례로 넘어가 열한째 뒤에 사라진다',up&&last===11&&seen<25,[last,seen]);ok('② 다 튀면 남지 않는다',g.A.inspect().hits.length===0);}
 /* 불투명도: 가루(재·눈·물)는 적중 이펙트 설정값 그대로, 덩이·조각(흙·모래·진흙·타일·마루·쇠·돌)은 비치면 유령처럼 보이므로 1.4배(1 을 넘지 않음). 어느 쪽도 몸을 덮지 않는다 */
 for(const [n,a,solid] of [['눈',['ep1b09','snow','snow'],0],['재',['dist05',null,'ash'],0],['물',['murder01','p7road','coast'],0],['진흙',['dist02','swampmud','swamp'],1],['마루',['ep1b02','slothhouse','domestic'],1],['돌',['hando01','p6a','stone'],1]]){const at=l=>{const q=world(l===undefined?{}:{level:l});q.slam(...a);return look(q).I[0].alpha;},k=solid?1.4:1;ok(`② ${n}: 적중 이펙트 불투명도 설정을 따른다`,Math.abs(at()-.666*k)<1e-9&&Math.abs(at(.333)-.333*k)<1e-9&&at(1)===1&&at(0)===0,[at(),at(.333),at(1)]);}
 {const q=world(),a=q.slam('dist02','swampmud','swamp'),k=q.A.inspect().hits[0].k;q.slam('dist02','swampmud','swamp',{name:'늪의 뿔악마 군주',boss:true},{k:1.6,rate:1,flip:false});const b=q.A.inspect().hits.pop().k;ok('② 보스는 더 크다',b>k*1.15&&b<k*1.35,[k,b]);}
 {const w=d=>{const q=world();q.slam('dist02','swampmud','swamp',{name:'늪의 뿔악마 군주',defScale:d});return q.A.inspect().hits[0].k;};ok('② 몸집이 큰 적일수록 크게 튄다(1.5배를 넘지 않고, 작은 적도 줄지 않는다)',w(1.7)>w(1)*1.2&&w(6)<=w(1)*1.5&&w(.6)===w(1)&&w(undefined)===w(1)&&w(NaN)===w(1),[w(.6),w(1),w(1.7),w(6)]);}
 for(const [n,at,en,foes] of [['영웅이 뒤에 섰을 때',[11,11],{x:12,y:12},[]],['적이 뒤에 섰을 때',[11,11],{x:10.4,y:10.3},[]],['곁에 다른 적이 뒤에 섰을 때',[11,11],{x:12,y:12},[{x:9.9,y:9.8,hp:5}]]]){const q=world();q.w.__e2={name:'늪의 뿔악마 군주',...en,hp:5};q.w.__f2=foes;q.slam('dist02','swampmud','swamp',q.w.__e2,undefined,at);q.run('room.enemies.push(__e2,...__f2)');const o=look(q).S[0],min=Math.min(20,en.x+en.y,...foes.map(f=>f.x+f.y));ok(`② ${n}도 어느 몸보다 뒤다`,o.x+o.y<min&&o.x+o.y>min-1&&Math.abs((o.x-o.y)-(at[0]-at[1]))<1e-9,[o.x,o.y,min]);}
 {const q=world({wall:10.6});q.slam('dist02','swampmud','swamp',{name:'늪의 뿔악마 군주',x:12,y:12,hp:5},undefined,[11,11]);const o=look(q).S[0];ok('② 벽 속까지 물러나지는 않는다',o.x>=10.6&&o.x<=11,o);}
 {const q=world();q.run('room.enemies.push({x:3,y:3,hp:5},{x:9.9,y:9.8,hp:0})');q.slam('dist02','swampmud','swamp',{name:'늪의 뿔악마 군주',x:13,y:13,hp:5},undefined,[12.6,12.6]);q.run('room.enemies.push({x:3,y:3,hp:5},{x:12,y:11.9,hp:0})');const o=look(q).S[0];ok('② 멀리 있거나 쓰러진 적 때문에 물러나지 않는다',o.x+o.y>24.5,o);}
 for(const e of [{name:'핏빛 수호로 추격자'},{name:'늪에서 되살아난 혼령체'}]){const q=world(),r=q.slam('dist02','swampmud','swamp',e);ok(`② 베기·그 밖의 적은 손대지 않는다(${e.name})`,r.skip===true&&q.A.inspect().hits.length===0);}
 for(const [n,a,name,src] of [['돌바닥은 있던 돌 시트',['hando01','p6a','stone'],'mob-r1340-stone',/melee_hit_stone_12f/],['젖은 도로는 있던 물보라 시트',['murder01','p7road','coast'],'mob-coast',/mob-coast\.webp$/]]){const q=world(),r=q.slam(...a),h=q.A.inspect().hits,d=look(q);ok(`② ${n}를 그대로 쓰되 똑같이 몸 뒤에 세운다`,r.skip===true&&h[0].name===name&&d.I.length===1&&src.test(d.I[0].src)&&d.S[0].kind==='prop'&&d.S[0].bodyPath===d.I[0].src,[r,h,d.I[0]]);}
 {const q=world({ready:false}),r=q.slam('ep1b09','snow','snow');ok('② 그림이 아직 안 왔으면 예전 돌로 때우고 그림을 청한다',r.name==='mob-r1340-stone'&&q.n().asked.includes('assets/r1682/ground-snow.webp'),[r.name,q.n().asked]);for(let i=0;i<60;i++)q.slam('ep1b09','snow','snow');ok('② 청하기를 되풀이해 쏟아내지 않는다',q.n().asked.length<=2,q.n().asked.length);}
 {const q=world({store:{'storyworld.r1682.ground':'{"on":false}'}}),r=q.slam('dist02','swampmud','swamp');ok('② 끄면 예전 그대로',JSON.stringify(r)===JSON.stringify(base.slam('dist02','swampmud','swamp'))&&look(q).I.length===0);ok('③ 끄면 발밑도 예전 먼지',q.A.step(10,10,1)===false);}
 /* u201 실제 엔진(12-25): 참호 공명기사가 땅을 치는 그 순간 사냥개도 물면, 같은 발밑에 쇳조각이 두 겹으로 튀었다 */
 {const small={row:{path:'assets/r1684/left-metal.webp',frame:[256,192],pivot:[128,160],columns:4,frames:12,fps:15},path:'assets/r1684/left-metal.webp',k:.005},put=(q,x,y)=>q.A.raise({...small,x,y}),names=q=>q.A.inspect().hits.map(h=>h.name===small.path?'작은 것':'바닥'),slam=q=>q.run("window.__STORYWORLD_MELEE_HITFX_R1340__.route({name:'늪의 뿔악마 군주'},'mob-swamp',14,14,{k:1.3,rate:1.2})")/* 같은 방 그대로 */;
  const both=()=>{const q=world();q.slam('dist02','swampmud','swamp');q.run('time+=.8');for(let i=0;i<20&&q.A.inspect().hits.length;i++)q.run('time+=.2');return q;};
  {const q=both(),r=put(q,14.4,14.2);slam(q);ok('② 물린 조각이 막 튄 발밑을 땅이 치면 바닥만 답한다',r===true&&names(q).join()==='바닥',names(q));}
  {const q=both();slam(q);put(q,14.4,14.2);ok('② 순서가 거꾸로여도(땅이 먼저) 두 겹이 되지 않는다',names(q).join()==='바닥',names(q));}
  {const q=both();put(q,14.4,14.2);q.run('time+=.3');slam(q);ok('② .3초 앞서 남은 조각은 그대로 둔다',names(q).join()==='작은 것,바닥',names(q));}
  {const q=both();slam(q);q.run('time+=.3');put(q,14.4,14.2);ok('② .3초 뒤에 물린 자리에는 조각이 남는다',names(q).join()==='바닥,작은 것',names(q));}
  {const q=both();put(q,18,14);slam(q);put(q,14,18);ok('② 떨어진 자리의 조각은 그대로다',names(q).sort().join()==='바닥,작은 것,작은 것',names(q));}
  {const q=both();put(q,14.1,14);put(q,14.2,14);ok('② 물린 조각끼리는 예전 그대로다',names(q).length===2,names(q));}}
 {const q=world({store:{'storyworld.r1340.meleeHitFx':'{"on":false}'}});ok('② R1340 을 끈 설정은 그대로 지킨다',q.slam('dist02','swampmud','swamp')===null&&q.A.inspect().hits.length===0);}
 {const q=world();q.run("room=__room('dist02','swampmud','swamp')");for(let i=0;i<20;i++)q.run(`window.__STORYWORLD_MELEE_HITFX_R1340__.route({name:'늪의 뿔악마 군주'},'mob-swamp',${12+i},14,{k:1.3,rate:1.2})`);ok('② 한꺼번에 여덟까지만',q.A.inspect().hits.length===8,q.A.inspect().hits.length);q.run("room=__room('ep1b04','kitchen','domestic')");ok('② 지역이 바뀌면 앞 지역 것은 그리지 않는다',look(q).I.length===0);}
 /* 어느 지역에서나 똑같이 터지던 R98 꽃 모양 불꽃(sig-hit·contact)은, 땅이 대신 답한 그 한 방에서만 쉰다 */
 {const hit=(q,a,e={name:'늪의 뿔악마 군주'})=>{const at={id:1};q.slam(...a,{...e,attack:at});return q.A.took(at);};
  ok('② 땅이 답한 그 공격을 안다(진흙·돌·물)',hit(world(),['dist02','swampmud','swamp'])===true&&hit(world(),['hando01','p6a','stone'])===true&&hit(world(),['murder01','p7road','coast'])===true);
  ok('② 보스의 터짐은 보스전 것이라 그대로 둔다',hit(world(),['dist02','swampmud','swamp'],{name:'늪의 뿔악마 군주',boss:true})===false);
  ok('② 베는 적·그림이 없을 때·껐을 때는 예전 터짐이 그대로',hit(world(),['dist02','swampmud','swamp'],{name:'핏빛 수호로 추격자'})===false&&hit(world({ready:false}),['ep1b09','snow','snow'])===false&&hit(world({store:{'storyworld.r1682.ground':'{"on":false}'}}),['dist02','swampmud','swamp'])===false);
  const q=world();ok('② 이상한 값에도 던지지 않는다',q.A.took(null)===false&&q.A.took(undefined)===false&&q.A.took(3)===false&&q.slam('dist02','swampmud','swamp',{name:'늪의 뿔악마 군주',attack:null}).skip===true);
  const v=read(C('vfx-r98.js'));ok('② R98 이 그 공격을 적어 두고 그릴 때 묻는다(땅의 고리·판정·기록은 그대로)',/kind:'impact',by:a,/.test(v)&&/function drawImpactAir\(e,t\)\{if\(heldR1682\(e\)\)return;/.test(v)&&/heldR1682=e=>\{try\{return !!\(e\.by&&window\.__STORYWORLD_GROUND_ANSWER_R1682__\?\.took\(e\.by\)\);\}catch\(_\)\{return false;\}\}/.test(v));}
 ok('② R1340 의 다른 창구(분류·균열·적중)는 그대로',g.run("(()=>{const H=window.__STORYWORLD_MELEE_HITFX_R1340__;return H.classify({name:'늪의 뿔악마 군주'})==='ground'&&H.quake({name:'늪의 뿔악마 군주'})===true&&H.quake({name:'재 나방'})===false&&typeof H.ownsHit==='function'&&typeof H.inspect==='function'&&typeof H.set==='function';})()"));
 {const e={name:'늪의 뿔악마 군주',x:1,y:2,hp:9,attack:{id:1}},b=JSON.stringify(e);g.slam('dist02','swampmud','swamp',e);ok('② 적의 값을 건드리지 않는다',JSON.stringify(e)===b);}
 // ───────── ③ 발밑 ─────────
 const S=(q,id,file,fam)=>{q.w.__q=[id,file,fam];q.run('room=__room(...__q);__n.img.length=0;__n.scope.length=0');};
 for(const [n,file,fam,want] of [['흙','garden','garden',true],['재','castle','ash',true],['눈','snow','snow',true],['모래','p5g','stone',true],['진흙','swampmud','swamp',true],['물','p7road','coast',true],['마루','school','domestic',false],['타일','clinic','clinical',false],['쇠','corevault','neural',false],['돌','p6a','stone',false]]){const q=world();S(q,'z',file,fam);const r=q.A.step(10,10,1);ok(`③ ${n} 바닥: ${want?'재질이 대신 인다':'예전 먼지'}`,r===want&&q.A.inspect().steps===(want?1:0),[r,q.A.inspect()]);}
 {const q=world();S(q,'z','snow','snow');q.A.step(10,10,1);q.A.step(12,10,1);q.run('time+=.05;drawExits()');const I=q.n().img,s=q.n().scope;ok('③ 몸보다 먼저(출구 그림 뒤) 그 재질의 발걸음 칸을 그린다',q.n().exits===1&&I.length===2&&I.every(i=>i.src==='assets/r1682/ground-snow.webp'&&i.a[1]>=640&&i.a[1]<960),I);
  ok('③ .35 를 넘지 않는다',I.every(i=>i.alpha<=.35+1e-9),I.map(i=>i.alpha));ok('③ 서 있는 물건으로 그려 깊이와 방의 빛을 받는다(적·영웅 몸을 덮지 않는다)',s.length===2&&s.every(o=>o.kind==='prop'&&o.bodyPath===o.sourcePath&&o.bodyPath==='assets/r1682/ground-snow.webp'));
  q.run('time+=.2;__n.img.length=0;drawExits()');const a=q.n().img[0].a[0];q.run('time+=.12;__n.img.length=0;drawExits()');ok('③ 칸이 넘어간다',q.n().img[0].a[0]>a);q.run('time+=.3;__n.img.length=0;drawExits()');ok('③ 반 초 안에 사라진다',q.n().img.length===0);}
 {const q=world();S(q,'z','p7road','coast');q.A.step(10,10,1);q.run('time+=.05;drawExits()');const I=q.n().img;ok('③ 물결은 실금뿐이라 .75 까지, 역시 서 있는 물건으로',I.length===1&&I[0].alpha>.35&&I[0].alpha<=.75+1e-9&&q.n().scope[0].kind==='prop',I);}
 {const q=world();S(q,'z','garden','garden');for(let i=0;i<200;i++)q.A.step(4+(i%14)*.9,4+Math.floor(i/14)*.9,1);ok('③ 무리가 한꺼번에 달려도 스물넷까지',q.A.inspect().steps<=24&&q.A.inspect().steps>=20,q.A.inspect().steps);const b=q.A.inspect().steps;ok('③ 꽉 차도 영웅 발밑은 난다',q.A.step(10.1,10.1,1)===true&&q.run('(__n.img.length=0,drawExits(),__n.img.length)')===b);}
 {const q=world();S(q,'z','garden','garden');for(let i=0;i<30;i++)q.A.step(10,10,1);ok('③ 같은 자리에 겹쳐 쌓지 않는다',q.A.inspect().steps===1);q.A.step(40,40,1);ok('③ 멀리 있는 적의 발밑은 그리지 않는다',q.A.inspect().steps===1);ok('③ 이상한 자리는 받지 않는다',q.A.step(NaN,3,1)===false&&q.A.step(3,undefined,1)===false);
  q.run('time=0.2');q.run('drawExits()');ok('③ 시간이 되감겨도 오류가 없다',q.A.inspect().stats.errors===0);S(q,'y','school','domestic');q.run('drawExits()');ok('③ 지역이 바뀌면 앞 지역의 발밑을 그리지 않는다',q.n().img.length===0);}
 for(const [n,o] of [['게임 설정',{reduced:true}],['기기 설정',{system:true}]]){const q=world(o);S(q,'z','snow','snow');ok(`③ 움직임 줄이기(${n}): 발밑은 예전 먼지`,q.A.step(10,10,1)===false);}
 {const q=world({ready:false});S(q,'z','snow','snow');ok('③ 그림이 아직 없으면 예전 먼지',q.A.step(10,10,1)===false);}
 {const q=world({ready:false});S(q,'z','snow','snow');q.run('tick(.1)');ok('들어가면 그 재질 그림을 미리 청한다',q.n().asked.join()==='assets/r1682/ground-snow.webp',q.n().asked);for(let i=0;i<20;i++)q.run('tick(.1)');ok('엔진이 그림을 비워도 2초 안에 다시 청한다(쏟아내지는 않는다)',q.n().asked.length>=2&&q.n().asked.length<=3,q.n().asked.length);S(q,'y','p7road','coast');q.run('tick(.1)');ok('물바닥이면 물보라를 미리 데운다',q.n().warm.includes('mob-coast'));}
 // ───────── ④ 달리는 먼지(R113)가 묻는다 ─────────
 {const s=read(C(R113));ok('④ R113 이 먼지를 만들기 전에 묻고, 맡겼으면 만들지 않는다',/function dustAt\(x,y,k=1\)\{if\(groundR1682\(x,y,k\)\)\{stats\.dust\+\+;return;\}add\(/.test(s));ok('④ 창구가 없거나 던져도 예전 먼지',/groundR1682=\(x,y,k\)=>\{try\{const A=window\.__STORYWORLD_GROUND_ANSWER_R1682__;return !!\(A&&A\.step\(x,y,k\)\);\}catch\(_\)\{return false;\}\}/.test(s));}
 ok('오류가 없다',A.inspect().stats.errors===0,A.inspect());ok('켜고 끄기가 남는다',(()=>{A.set(false);const a=A.inspect().on;A.set({on:true});return a===false&&A.inspect().on===true;})());}
let bad=0;for(const c of checks){if(!c.p){bad++;console.log('FAIL',c.n,c.d===undefined?'':JSON.stringify(c.d).slice(0,500));}}
console.log(`R1682 cpu ${checks.length-bad}/${checks.length} 통과`);process.exit(bad?1:0);
