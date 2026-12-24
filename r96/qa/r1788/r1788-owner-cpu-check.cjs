// R1788 계산 검사 ②: 배치 영웅의 이펙트는 그 영웅의 색으로 남는다.
//  전수조사(무한생존, EGO 로 플레이하며 아무것도 안 함): 배치 영웅 여덟의 확률 패시브·이어지는 스킬이 모두 조종 영웅의 먹빛(R1095)으로 물들었다.
//  까닭: 그 파일들은 제 목록에 쌓아 두고 나중에(조종 영웅 차례에) 그리거나 때려서, 누구 것인지 적힌 데가 없었다(주인 표시 r720Hero 규칙은 R1558c).
//   ① 영웅 전용 파일이 그리는 것 → 파일 번호로 주인을 안다   ② 그 뒤늦은 타격 → sourceHero 로 안다   ③ 두 영웅이 함께 쓰는 파일(천체 R946·중력 R561·시전 R102)은 스스로 적는다
//   ④ 페르소나와 라우렌을 함께 배치해도 라우렌 색이 페르소나 색으로 바뀌지 않는다(R1113)
//   ⑤ 이펙트 목록이 가득 차(160) 앞에서 빠지거나 통째로 갈려도 새로 쌓인 것에 주인이 적힌다   ⑥ 나중에 겹쳐 싼 파일(R1553 조각·R1032 재발동)도 맞는 순간의 주인을 안다
//   ⑦ 나눠 들어가는 타격(R972 도트·다단히트)과 치명 재발동(R1032)의 뒤 몫도 처음 때린 영웅 것이다(피해는 그대로)   ⑧ 맞은 자리의 불티(R98)·먹 튐(R1561b)·연타 색(R160)도 때린 영웅을 따른다
//   ⑨ 한 타격이 둘레 적에게 번져(R118) 섬광(R101)이 여럿 나거나, 맞는 순간 안에서 다른 타격이 또 들어가도 저마다 제 것이다
//   ⑩ 거꾸로도 번지지 않는다: 페르소나·EGO 의 색과 그림은 제 것에만 — 조종 영웅의 시전 이펙트, 다른 배치 영웅의 이펙트·방벽·오라는 그대로
//  가짜 엔진 검사다. 화면은 브라우저로 따로 센다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=k=>rd('client-source/'+k);
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
const TAG='__STORYWORLD_ACTING_ALLY_R720__';
const HEROES={hwando:{name:'환도',type:'blade',power:36,interval:.48,range:3.15},slayer:{name:'슬레이어',type:'heavy',power:48,interval:.69,range:3.3},seoha:{name:'윤서하',type:'precision',power:30,interval:.51,range:8.1},neon:{name:'네온',type:'chain',power:24,interval:.42,range:3.15},
 michaela:{name:'미카엘라',type:'light',power:27,interval:.49,range:7},lauren:{name:'라우렌',type:'spell',power:27,interval:.54,range:3.15},hunter:{name:'헌터',type:'burst',power:23,interval:.39,range:8.3},gunner:{name:'기억사수',type:'memory',power:30,interval:.5,range:8.2}};
const bare=()=>{const C={console,Math,Number,Object,Array,Set,Map,WeakMap,WeakSet,JSON,String,Date,Error,Promise,Symbol,RegExp,URL,parseFloat,Uint8ClampedArray,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},performance:{now:()=>0},setInterval:()=>0,clearTimeout(){},setTimeout:()=>0,addEventListener(){},time:0};C.window=C;C.globalThis=C;return C;};

// 무한생존 가짜 엔진 + 진짜 hero-defense-r720.js. main 을 조종하고 friends 를 배치한다
function camp(main,friends,files=[],pre=''){const C=bare(),timers=[],el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},insertBefore(){},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){}}),load=[];
 C.setTimeout=(f,ms)=>timers.push([f,+ms||0]);const add=o=>{if(C.effects.length>=160)C.effects.shift();C.effects.push(o);return o;};/* 엔진 fx 와 같다 */
 Object.assign(C,{document:{getElementById:()=>null,head:el(),body:el(),createElement:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}},addEventListener:(t,f)=>{if(t==='load')load.push(f);},HEROES:structuredClone(HEROES),VFX:{},TILE:64,zoom:1,W:960,H:540,started:true,modal:false,loading:false,storyScene:null,time:10,layer:'STORY',zone:'dist00',settings:{},target:null,command:null,route:[],
  player:{hero:main,x:50,y:52,hp:100,maxHp:100,level:1,upgrades:{},combo:0,direction:'front',attackCD:0,progressionR62:{ranks:{}}},structuredClone:v=>JSON.parse(JSON.stringify(v)),effects:[],projectiles:[],
  room:{id:'dist00',engaged:true,props:[{id:'r600:core',r600CoreProp:true,x:50,y:50}],enemies:[],survivalR600:{centre:{x:50,y:50},arena:{x0:1,y0:1,x1:99,y1:99}}},heroArt:Object.fromEntries(Object.keys(HEROES).map(id=>[id,{idle:{front:id},attack:{front:id}}])),
  project:(x,y)=>({x:x*10,y:y*10}),actorHeight:()=>66,shadow(){},sprite(){},texture(){},urlFor:p=>p,heroPaths:()=>[],ensureImages:async()=>0,readyImage:p=>({image:{},path:p}),toast(){},refreshIcons(){},clearControls(){},openPanel(){},closePanel(){},facing:()=>'front',killEnemy(){},delay(){},imageCache:new Map(),releaseImageMemory(){},attackPower:()=>10});
 const rec={commands:[],globalAlpha:1};for(const k of ['save','restore','beginPath','ellipse','stroke','fill','fillRect','setLineDash'])rec[k]=()=>{};C.ctx=rec;const hits=[],owners=[];
 const drawn=[];C.drawHero=C.drawProp=C.drawProjectile=()=>{};C.drawEffect=()=>{drawn.push([C.player.hero,C[TAG]??null]);};C.basicAttack=()=>{C.player.attackCD=.5;};C.tick=dt=>{C.time+=dt;};C.fx=o=>{C.effects.push({age:0,life:1,...o});};C.makeShot=()=>{};
 C.StoryPhase1={DrawCommands:class{scope(o,f){owners.push(o);return f();}}};
 const r101={hits:0,list:[],n:0,gap:0,lit:new WeakMap()};C.__STORYWORLD_POLISH_R101__=Object.freeze({inspect:()=>({stats:{hits:r101.hits}})});
 C.hitEnemy=(e,v,s)=>{hits.push({v,s,by:C[TAG]??null,body:C.player.hero});C.swapFx?.();add({type:'e568HeroImpact',age:0,life:1,targetIdE568:String(e.id),x:e.x,y:e.y});C.afterFx?.();if(e.flash&&!(C.time-(r101.lit.get(e)??-9)<r101.gap)){r101.lit.set(e,C.time);r101.hits++;r101.list.push({id:'r101:'+(++r101.n),x:e.x,y:e.y,of:e.id});}C.nest?.(e,s);return true;};/* gap = R101 의 '한 적에 .08초 하나' 규칙, nest = 맞은 뒤 안에서 또 때리는 패시브 */
 C.__STORYWORLD_SURVIVAL_R600__=Object.freeze({here:()=>true,active:()=>true,state:()=>({ready:true,phase:'fight',i:0,loop:0,over:false,core:{hp:900,stats:{range:9,max:900}}}),inspect:()=>({stats:{starts:1}})});
 C.__STORYWORLD_PERSONA_HERO_R1113__={unlocked:()=>true,setForm(){},formActive:()=>false,data:{profile:{name:'페르소나'}}};
 vm.createContext(C);vm.runInContext(src('hero-defense-r720.js'),C);if(pre)vm.runInContext(pre,C);for(const f of files)vm.runInContext(src(f),C);for(const f of load)f();
 /* 다른 파일이 load 때 그 바깥을 또 싼다(R1553·R1032 처럼 맞은 뒤에 그림을 쌓는다) */const late=[];{const b=C.hitEnemy;C.hitEnemy=(e,v,s,...r)=>{const o=b(e,v,s,...r);late.push(C[TAG]??null);return o;};}for(const [f,ms] of timers.splice(0))if(ms<=50)f();const A=C.__STORYWORLD_HERO_DEFENSE_R720__;A.qaGive(99999);const placed=friends.map((h,i)=>{Object.assign(C.player,{x:50+[0,3,-3,0][i],y:50+[3,0,0,-3][i]});const r=A.buy(h);return r.ok&&r.placed;});Object.assign(C.player,{x:50,y:52});for(let i=0;i<3;i++)C.tick(.05);
 const dc=new C.StoryPhase1.DrawCommands(),me=C.player;
 // 주인 o 로 한 줄 그린다 → 기록된 명령의 주인 표시, 그리는 동안의 몸, 끝난 뒤 되돌아왔는지
 const draw=o=>{const k=rec.commands.length;let hero=null;dc.scope(o,()=>{hero=C.player.hero;rec.commands.push({kind:'image',style:{}});});return {mark:rec.commands[k].r720Hero??null,hero,said:owners.at(-1)?.r720Hero??null,back:C.player===me&&(C[TAG]??null)===null};};
 const hit=(s,e={id:'e',x:51,y:52,hp:9})=>{const h=hits.length,l=late.length;C.hitEnemy(e,7,s);return {mark:C.effects.findLast(f=>f.type==='e568HeroImpact').r720Hero??null,late:late[l]??null,by:hits[h].by,v:hits[h].v,body:hits[h].body,back:C.player===me&&(C[TAG]??null)===null};};
 return {C,A,placed:placed.every(Boolean),draw,hit,hits,r101,me,paint:e=>{C.drawEffect(e);return drawn.at(-1);}};}
const fx=(id,o)=>({id,kind:'effect',x:50,y:51,...o});

// ── ① 파일 번호가 곧 주인 ──
const OWN={slayer:['r947:lattice','r947:hit','r947:needle','r585:slam:1','r1379:nova:3','r1379:mark:2','r425:tornado','r425:spin-back','r425:spin-front','r425:crosses','r425:aura-back'],seoha:['r949:col:1.2','r949:arbelia','r564:clone:-1.2','r564:ice:b:r1','r564:stop:4','r1153:gears:1.00:2.00'],
 neon:['r951:storm:1','r951:fog:2','r951:lance:3','r562:pool:1','r562:tox:b:r9','r437:4:cast'],michaela:['r948:volley:1','r563:pillar:2','r563:sky:1','r247:fx'],hunter:['r952:form:1','r952:fx:2','r535:gate:1','r535:volley:2'],gunner:['r953:friend','r953:mend','r1153:reticle:1.00:2.00']};
for(const [hero,ids] of Object.entries(OWN)){const w=camp('hwando',[hero]);const L=[...ids,'r1027:hit-'+hero+':1.234'].map(id=>[id,w.draw(fx(id))]),miss=L.filter(([,v])=>v.mark!==hero||v.hero!==hero||!v.back);
 ok(`① 정상: 배치 ${HEROES[hero].name}의 이펙트 ${L.length}가지 모두 그 영웅 것으로 그린다`,w.placed&&!miss.length,miss.map(([id,v])=>[id,v.mark,v.hero]));}
{const w=camp('hwando',['slayer','seoha','neon','michaela']);const L=Object.entries(OWN).filter(([h])=>['slayer','seoha','neon','michaela'].includes(h)).map(([h,i])=>[h,w.draw(fx(i[0])).mark]);ok('① 정상: 넷을 함께 배치해도 저마다 제 것',w.placed&&L.every(([h,m])=>h===m),L);}
{const w=camp('hwando',['neon']);ok('① 경계: 판에 없는 영웅의 번호는 건드리지 않는다',OWN.slayer.concat(OWN.seoha,OWN.gunner).every(id=>{const v=w.draw(fx(id));return v.mark===null&&v.hero==='hwando';}));
 const L=['r9470:x','r947b:x','xr947:x','r425:spear-tip','r425:xcross:1','r1153:st:r1','r1153:sigil-neon-back','r561:well:1','r946:repulse:1','r1561:impact-shards','r1561b:hit-splash','r101:5','r102:7','r1027:hit-lauren:1','r1027:barrier:1','','neon'].map(id=>[id,w.draw(fx(id)).mark]);ok('① 경계: 비슷한 번호·함께 쓰는 번호는 짐작하지 않는다',L.every(v=>v[1]===null),L.filter(v=>v[1]!==null));
 const M=[fx('r951:storm',{enemy:true}),fx('r951:storm',{pxfSide:'enemy'}),{...fx('r951:storm'),kind:'enemy'},{...fx('r951:storm'),kind:'prop'},{...fx('r951:storm'),kind:'hero'}].map(o=>w.draw(o).mark);ok('① 경계: 적·조형물·몸의 줄에는 붙이지 않는다',M.every(v=>v===null),M);
 const o=Object.freeze(fx('r951:storm'));let e=null,v=null;try{v=w.draw(o);}catch(x){e=String(x);}ok('① 경계: 굳은 주인표(Object.freeze)여도 오류 없이 붙는다',!e&&v.mark==='neon',[e,v]);
 const p=fx('r951:storm');w.draw(p);ok('① 경계: 그 파일이 다시 쓸 주인표는 바꾸지 않는다(교대한 뒤 옛 이름이 남지 않게)',!('r720Hero' in p),p);
 ok('① 경계: 이미 적힌 주인이 먼저다',w.draw(fx('r951:storm',{r720Hero:'slayer'})).mark==='slayer');
 let er=null;for(const q of [null,undefined,{},{kind:'effect'},{kind:'effect',id:7}])try{w.draw(q);}catch(x){er=String(x);}ok('① 경계: 주인표가 비었거나 이름이 글자가 아니어도 오류 없음',er===null,er);}
{/* 적에게 걸린 중독 표시(R1153)는 네온의 독(R562)뿐이다 — 조종 영웅이 걸린 중독이나 다른 상태는 짐작하지 않는다 */const w=camp('hwando',['neon','slayer']);w.C.room.enemies.push({id:'m7',hp:5},{id:'a:b',hp:5});
 ok('① 정상: 적에게 걸린 중독 표시는 배치 네온 것(초록이 먹빛으로 바래지 않는다)',['r1153:st:m7:poison','r1153:st:a:b:poison'].every(id=>w.draw(fx(id)).mark==='neon'),['r1153:st:m7:poison','r1153:st:a:b:poison'].map(id=>w.draw(fx(id)).mark));
 const L=['r1153:st:actor:poison','r1153:st:m9:poison','r1153:st:m7:burn','r1153:st:m7','r1153:st::poison'].map(id=>[id,w.draw(fx(id)).mark]);ok('① 경계: 조종 영웅이 걸린 중독·모르는 적·다른 상태에는 붙지 않는다',L.every(v=>v[1]===null),L);
 const q=camp('hwando',['slayer']);q.C.room.enemies.push({id:'m7',hp:5});ok('① 경계: 네온이 판에 없으면 붙지 않는다',q.draw(fx('r1153:st:m7:poison')).mark===null);}
{const w=camp('slayer',['neon']);const v=w.draw(fx('r947:lattice'));ok('① 회귀: 조종하는 슬레이어 자신의 이펙트에는 붙지 않는다',v.mark===null&&v.hero==='slayer',v);}
{const w=camp('hwando',[]);ok('① 회귀: 배치 영웅이 없으면 아무것도 안 바뀐다',Object.values(OWN).flat().every(id=>{const v=w.draw(fx(id));return v.mark===null&&v.said===null&&v.hero==='hwando';}));}

// ── ② 뒤늦은 타격 ──
{const w=camp('hwando',['slayer','hunter','lauren','neon']),S=h=>({kind:'x',friendly:true,owner:'hero',sourceHero:h});
 for(const h of ['slayer','hunter','neon']){const v=w.hit(S(h));ok(`② 정상: 배치 ${HEROES[h].name}의 패시브가 나중에 때려도 그 튀는 그림은 그 영웅 것`,v.mark===h&&v.by===h&&v.back,v);}
 {const v=w.hit(S('slayer'));ok('② 회귀: 피해는 그대로이고 몸도 바꿔 끼우지 않는다(배치 위력이 두 번 곱해지지 않게)',v.v===7&&v.body==='hwando',v);}
 ok('② 경계: 헌터가 부른 그림자 슬레이어의 타격은 헌터 것',w.hit({...S('slayer'),r952:'shade'}).mark==='hunter');
 ok('② 경계: 두 형상이 함께 쓰는 이름(라우렌·환도)은 짐작하지 않는다',w.hit(S('lauren')).mark===null&&w.hit(S('hwando')).mark===null);
 ok('② 경계: 스스로 적은 주인이 먼저다',w.hit({...S('slayer'),r720Hero:'lauren'}).mark==='lauren');
 ok('② 경계: 주인 없는 타격·빈 값은 그대로',[undefined,null,{},{sourceHero:null},{sourceHero:'constructor'}].every(s=>w.hit(s).mark===null));
 w.hit(S('neon'),{id:'f',x:60,y:60,hp:9,flash:true});const o=fx('r101:1',{x:60,y:60,r101:true});ok('② 정상: 적중 섬광(R101)도 그 영웅 것으로 짝이 맞는다',w.draw(o).mark==='neon',o);}
{const w=camp('slayer',['neon']);const v=w.hit({sourceHero:'slayer',owner:'hero',friendly:true});ok('② 회귀: 조종 영웅의 타격에는 붙지 않는다',v.mark===null&&v.by===null,v);}
{const w=camp('hunter',['neon']);ok('② 회귀: 조종하는 헌터의 그림자 타격에도 붙지 않는다',w.hit({sourceHero:'slayer',r952:'shade',owner:'hero'}).mark===null);}
{const w=camp('hwando',['lauren']);const b=w.A.bodies()[0];ok('③ 준비: R720 이 몸의 영웅 이름을 알려 준다',w.A.heroOf?.(b)==='lauren'&&w.A.heroOf?.(w.me)===null&&w.A.heroOf?.(null)===null,[w.A.heroOf?.(b),w.A.heroOf?.(w.me)]);}
{const w=camp('hwando',['persona']);ok('③ 준비: 페르소나 형상은 페르소나로',w.placed&&w.A.heroOf?.(w.A.bodies()[0])==='persona',w.A.heroOf?.(w.A.bodies()[0]));}

// ── ⑤ 목록이 가득 차거나 갈려도 ──
{const old=(k,o={})=>({type:'burst',age:0,life:1,k,...o}),S={sourceHero:'neon',owner:'hero',friendly:true},SH={r720Hero:'neon',friendly:true};
 for(const [name,s] of [['뒤늦은 타격',S],['날아간 탄',SH]]){const w=camp('hwando',['neon']);w.C.effects=Array.from({length:160},(_,i)=>old(i));const v=w.hit(s);ok(`⑤ 정상: 목록이 가득 차 맨 앞이 빠져도 ${name}의 그림에 주인이 적힌다`,w.C.effects.length===160&&v.mark==='neon',[w.C.effects.length,v.mark]);ok(`⑤ 경계: 있던 것에는 적히지 않는다(${name})`,w.C.effects.slice(0,-1).every(f=>!('r720Hero' in f)));}
 {const w=camp('hwando',['neon']);w.C.effects=Array.from({length:12},(_,i)=>old(i));w.C.swapFx=()=>{w.C.effects=w.C.effects.filter(f=>f.k%2);};const v=w.hit(S);ok('⑤ 정상: 도는 동안 목록이 통째로 갈려도 적힌다',v.mark==='neon'&&w.C.effects.length===7&&w.C.effects.slice(0,-1).every(f=>!('r720Hero' in f)),[v.mark,w.C.effects.length]);}
 {const w=camp('hwando',['neon']),SENT={type:'x',life:Infinity,age:0},POOL={type:'y',life:1,age:0,r720Shared:true};w.C.effects=[old(0),SENT,old(1),POOL];w.C.afterFx=()=>{for(const q of [SENT,POOL]){w.C.effects.splice(w.C.effects.indexOf(q),1);w.C.effects.push(q);}};const v=w.hit(S);ok('⑤ 경계: 함께 쓰는 자리표가 맨 뒤로 옮겨 와도 새것은 적히고 자리표는 그대로',v.mark==='neon'&&!('r720Hero' in SENT)&&!('r720Hero' in POOL)&&!('r720Hero' in w.C.effects[0]),w.C.effects.map(f=>[f.type,f.r720Hero]));}
 {const w=camp('hwando',['neon']);w.C.effects=[];const v=w.hit(S);ok('⑤ 경계: 빈 목록에서도',v.mark==='neon'&&w.C.effects.length===1);w.C.effects=null;let e=null;w.C.swapFx=()=>{w.C.effects=[];};try{w.hit(S);}catch(x){e=String(x);}ok('⑤ 경계: 목록이 없다가 생겨도 오류 없이 적힌다',!e&&w.C.effects[0]?.r720Hero==='neon',[e,w.C.effects]);}
 {/* 엔진의 타격 그림(pxfSprite)은 기록 32개를 돌려 쓴다: 같은 물건이 pxfEvent 만 바뀌어 다시 쌓인다 */
  const w=camp('hwando',['neon','hunter']),R={type:'pxfSprite',age:0,life:.3},use=(ev,o={})=>{w.C.effects=w.C.effects.filter(f=>f!==R);Object.assign(R,{pxfEvent:ev,...o});w.C.effects.push(R);};
  w.C.afterFx=()=>use('a');const a=w.hit(S);ok('⑤ 정상: 다시 쓰는 기록도 그 영웅 것으로 적힌다',R.r720Hero==='neon'&&a.mark==='neon'&&w.paint(R)[1]==='neon',[R.r720Hero,a.mark]);
  w.C.afterFx=()=>use('b');const b=w.hit({r720Hero:'hunter',friendly:true});ok('⑤ 정상: 다른 영웅이 이어 쓰면 새 주인으로 바뀌고, 그 앞에 쌓인 것도 빠지지 않는다',R.r720Hero==='hunter'&&b.mark==='hunter'&&w.paint(R)[1]==='hunter',[R.r720Hero,b.mark]);
  w.C.afterFx=null;use('c');const d=w.paint(R);ok('⑤ 회귀: 조종 영웅이 이어 쓰면 앞서 쓴 배치 영웅의 이름이 남지 않는다',d[0]==='hwando'&&d[1]===null&&!R.r720Hero,[d,R.r720Hero]);
  use('d');w.hit(S);ok('⑤ 회귀: 조종 영웅이 쓴 뒤 배치 영웅이 때려도 그 기록은 조종 영웅 것',!R.r720Hero&&w.paint(R)[1]===null,R.r720Hero);
  w.C.afterFx=()=>use('e',{life:Number.MAX_SAFE_INTEGER});w.hit(S);ok('⑤ 경계: 되풀이하는 그림(수명이 아주 긴 기록)에도 주인이 적힌다',R.r720Hero==='neon',R.r720Hero);
 }
 {const w=camp('hwando',['neon']),L={type:'r113Layer',age:0,life:1e9};w.C.afterFx=()=>w.C.effects.push(L);const v=w.hit(S);ok('⑤ 경계: 돌가루처럼 모두가 함께 쓰는 층(수명 1e9)은 한 영웅 것이 되지 않는다',!('r720Hero' in L)&&v.mark==='neon',[L,v.mark]);}
 {const w=camp('hwando',['neon']);w.C.effects=Array.from({length:160},(_,i)=>old(i));for(let i=0;i<5;i++)w.hit(S);w.hit({sourceHero:'hwando',owner:'hero',friendly:true});const L=w.C.effects.slice(-6).map(f=>f.r720Hero??null);ok('⑤ 회귀: 이어서 때려도 저마다 — 배치 다섯 뒤 조종 영웅 것은 비어 있다',L.slice(0,5).every(h=>h==='neon')&&L[5]===null,L);}}

// ── ⑥ 나중에 겹쳐 싼 파일 ──
{const w=camp('hwando',['hunter','neon']),v=[w.hit({r720Hero:'hunter',friendly:true}),w.hit({sourceHero:'neon',friendly:true}),w.hit({sourceHero:'hwando',friendly:true}),w.hit(undefined)];ok('⑥ 정상: 맞은 뒤에 그림을 쌓는 파일도 누가 때렸는지 안다(배치 영웅의 탄·뒤늦은 타격)',v[0].late==='hunter'&&v[1].late==='neon',v.map(x=>x.late));
 ok('⑥ 회귀: 조종 영웅·주인 없는 타격에는 없다',v[2].late===null&&v[3].late===null&&v.every(x=>x.back),v.map(x=>x.late));ok('⑥ 회귀: 겹쳐 싸도 피해는 한 번, 그대로',v.every(x=>x.v===7&&x.body==='hwando'),v);}

// ── ⑦ 나눠 들어가는 타격(R972)·치명 재발동(R1032) ──
//  처음 맞을 때는 배치 영웅 것인데, 나머지 몫은 나중에 조종 영웅 차례(tick)에 들어가 그 그림이 모두 조종 영웅의 먹빛이었다
function after(w,s,{act=null,sec=3,also=null,e={id:'d',x:70,y:71,hp:1e6,flash:true}}={}){const h=w.hits.length,old=new Set(w.C.effects),rays=[],go=()=>w.C.hitEnemy(e,100,s);w.r101.list.length=0;
 const look=()=>{for(const q of w.r101.list.splice(0))rays.push(w.draw(fx(q.id,{x:q.x,y:q.y,r101:true})).mark);};act?w.A.asHero(act,go):go();look();also?.();look();for(let t=0;t<sec;t+=.05){w.C.tick(.05);look();}
 const L=w.hits.slice(h);return {v:L.map(q=>+q.v.toFixed(3)),by:L.map(q=>q.by),body:L.map(q=>q.body),mark:w.C.effects.filter(q=>!old.has(q)).map(q=>q.r720Hero??null),rays,back:w.C.player===w.me&&(w.C[TAG]??null)===null};}
const each=(L,v)=>L.length>0&&L.every(x=>x===v),HERO_SHOT=(h,o={})=>({attackId9:'special:1',sourceHero:h,r720Hero:h,friendly:true,owner:'hero',...o}),SPLIT=['skill-style-r972.js'];
for(const [nm,hero,s,want,act] of [
 ['헌터 화살(불꽃 도트)','hunter',HERO_SHOT('hunter'),[60,10,10,10,10]],
 ['윤서하 최초명령(시간 메아리)','seoha',{kind:'story-wer',sourceSlot:'r',sourceHero:'seoha',r720Hero:'seoha',friendly:true},[50,50]],
 ['미카엘라 빛기둥(성화 도트, sourceHero 만 적힘)','michaela',{kind:'r563-q-pillar',sourceHero:'michaela',friendly:true},[60,10,10,10,10]],
 ['네온 전격(감전 도트, 몸을 끼운 채 때림)','neon',{attackId9:'special:4',friendly:true,owner:'hero'},[null,11.667,11.667,11.667],'neon'],
 ['슬레이어 적혈 폭발(출혈 도트, 몸을 끼운 채 때림)','slayer',{kind:'r425',r425:'r-burst',friendly:true},[null,10,10,10,10],'slayer'],
 ['페르소나 중력 압궤(다단, 라우렌 이름의 출처)','persona',{kind:'r561-collapse',sourceHero:'lauren',r720Hero:'persona',friendly:true},[33.333,33.333,33.333]]]){
 const w=camp('hwando',[hero],SPLIT),r=after(w,s,{act}),E=w.C.__STORYWORLD_SKILL_STYLE_R972__.inspect().stats.errors;
 ok(`⑦ 정상: 배치 ${nm} — 뒤이은 몫의 그림까지 모두 그 영웅 것`,w.placed&&r.v.length===want.length&&each(r.by,hero)&&each(r.mark,hero)&&r.back&&E===0,[r.by,r.mark,E]);
 ok(`⑦ 정상: ${nm} — 적중 섬광(R101)도 모두 그 영웅 것`,r.rays.length===want.length&&each(r.rays,hero),r.rays);
 ok(`⑦ 회귀: ${nm} — 나뉜 피해는 그대로이고 뒤 몫에 몸을 끼우지 않는다`,want.every((v,i)=>v===null||Math.abs(r.v[i]-v)<.01)&&each(r.body.slice(1),'hwando'),[r.v,r.body]);}
{const w=camp('hwando',['neon'],SPLIT),r=after(w,{attackId9:'special:3',sourceHero:'hwando',friendly:true,owner:'hero'});ok('⑦ 회귀: 조종하는 환도의 연참에는 아무 이름도 붙지 않는다',r.v.join()==='50,50'&&each(r.by,null)&&each(r.mark,null)&&each(r.rays,null)&&r.back,r);}
{const w=camp('hwando',['hunter'],SPLIT),e={id:'d',x:70,y:71,hp:1e6,flash:true},r=after(w,HERO_SHOT('hunter'),{e,also:()=>w.C.hitEnemy(e,100,{attackId9:'special:9',sourceHero:'hwando',friendly:true,owner:'hero'})});
 ok('⑦ 경계: 같은 적을 조종 영웅과 배치 영웅이 함께 때려도 섞이지 않는다',r.by.join()==='hunter,,,hunter,hunter,hunter,hunter'&&r.mark.join()===r.by.join()&&r.rays.join()===r.by.join(),[r.by,r.mark,r.rays]);}
{const w=camp('hwando',['hunter'],SPLIT),r=after(w,HERO_SHOT('hunter'),{also:()=>{w.A.remove(0);}});ok('⑦ 경계: 불꽃이 남은 사이 그 영웅을 치워도 오류 없이 그 영웅 것',w.A.allies().length===0&&each(r.mark,'hunter')&&r.v.length===5&&r.back&&w.C.__STORYWORLD_SKILL_STYLE_R972__.inspect().stats.errors===0,[w.A.allies().length,r]);}
const GEAR=`__STORYWORLD_SURVIVAL_R600__=Object.freeze({...__STORYWORLD_SURVIVAL_R600__,state:()=>({ready:true,phase:'fight',i:0,loop:0,over:false,lv:99,core:{hp:900,stats:{range:9,max:900}}})});`;
{const w=camp('hwando',['hunter'],['gear-r1032.js'],GEAR),G=w.C.__STORYWORLD_GEAR_R1032__;G.qaRoll(()=>0);const r=after(w,HERO_SHOT('hunter',{attackId9:'a'}),{sec:.5}),m=after(w,{kind:'basic',friendly:true},{sec:.5});
 ok('⑦ 정상: 배치 영웅 탄의 치명 재발동(R1032)도 그 영웅 것',r.v.length===2&&each(r.by,'hunter')&&each(r.mark,'hunter')&&each(r.rays,'hunter')&&r.back,r);
 ok('⑦ 회귀: 재발동 피해는 그대로, 조종 영웅의 재발동에는 이름이 없다',r.v.join()==='150,52.5'&&m.v.join()==='150,52.5'&&each(m.by,null)&&each(m.mark,null)&&G.inspect().lastError===null,[r.v,m,G.inspect().lastError]);}

// ── ⑨ 한 번에 여러 적 ──
//  영웅의 모든 타격은 둘레 적에게 번진다(R118, 여섯~열). 번진 적의 섬광은 안쪽에서 태어나는데 하나만 적어 두어, 둘째부터는 조종 영웅의 먹빛이었다
{const FILES=['combat-r118.js'],Q=(h,o={})=>({attackId9:'special:1',attackKind9:'skill',sourceHero:h,r720Hero:h,friendly:true,owner:'hero',...o}),ME={attackId9:'special:2',attackKind9:'skill',sourceHero:'hwando',friendly:true,owner:'hero'};
 const mob=(id,x,y,o={})=>({id,x,y,hp:1e6,radius:.4,spawnState:'active',flash:true,...o}),field=(friends,L)=>{const w=camp('hwando',friends,FILES);w.r101.gap=.08;w.C.room.enemies.push(...L);return w;};
 const lights=w=>w.r101.list.splice(0).map(q=>[q.of,w.draw(fx(q.id,{x:q.x,y:q.y,r101:true})).mark]),str=L=>L.map(v=>v[0]+':'+(v[1]||'-')).join(' '),clean=w=>w.C.__STORYWORLD_COMBAT_R118__.inspect().stats.errors===0;
 {const L=[mob('a',70,70),mob('b',70.6,70),mob('c',70,70.7),mob('far',80,80)],w=field(['neon'],L);w.C.hitEnemy(L[0],100,Q('neon'));const n=w.hits.map(q=>q.s?.r118Splash?'번짐':'본'),r=str(lights(w));
  ok('⑨ 준비: 진짜 번짐(R118)이 둘레 둘에게 들어가고 먼 적은 그대로',w.placed&&n.join()==='본,번짐,번짐'&&clean(w),[n,w.C.__STORYWORLD_COMBAT_R118__.inspect().stats.lastError]);
  ok('⑨ 정상: 번진 적 셋의 섬광이 모두 그 영웅 것',r==='a:neon b:neon c:neon',r);}
 {const L=[mob('a',70,70),mob('a2',70.6,70),mob('b',20,20),mob('b2',20.5,20),mob('c',40,80),mob('c2',40,80.5)],w=field(['neon','hunter'],L);w.C.hitEnemy(L[0],100,Q('neon'));w.C.hitEnemy(L[4],100,ME);w.C.hitEnemy(L[2],100,Q('hunter'));const r=str(lights(w));
  ok('⑨ 정상: 같은 순간 네온·환도·헌터가 저마다 무리를 때려도 섞이지 않는다',r==='a:neon a2:neon c:- c2:- b:hunter b2:hunter',r);}
 {const L=[mob('a',70,70),mob('b',70.6,70)],w=field(['neon'],L);w.C.hitEnemy(L[0],100,{...ME,r118Splash:true});const r0=str(lights(w));w.C.time+=.05;w.C.hitEnemy(L[0],100,Q('neon'));const r1=str(lights(w));w.C.time+=.1;w.C.hitEnemy(L[0],100,ME);const r2=str(lights(w));
  ok('⑨ 경계: 맞은 적은 막 번쩍여서 쉬고 둘레 적만 번쩍이면, 그 하나가 그 영웅 것',r0==='a:-'&&r1==='b:neon',[r0,r1]);
  ok('⑨ 회귀: 쉬어 간 자리에 옛 이름이 남지 않는다 — 이어 때린 조종 영웅의 섬광은 제 것',/^a:-/.test(r2),r2);}
 {const L=[mob('a',70,70),mob('b',71.2,70),mob('c',72.4,70)],w=field(['neon'],L);for(const e of [L[0]])w.C.hitEnemy(e,100,{...ME,r118Splash:true});lights(w);w.C.time+=.05;w.C.hitEnemy(L[0],100,ME);w.C.hitEnemy(L[1],100,Q('neon'));const r=str(lights(w));
  ok('⑨ 경계: 줄지어 선 셋 — 환도의 번짐이 둘째를, 네온의 번짐이 셋째를 밝히면 저마다 제 것',r==='b:- c:neon',r);}
 for(const [name,late] of [['섬광이 난 뒤',false],['섬광이 나기 전',true]]){const L=[mob('a',70,70),mob('d',30,30)],w=field(['neon','hunter'],L);let on=true;const go=e=>{if(on&&e===L[0]){on=false;w.C.hitEnemy(L[1],50,Q('hunter',{r118Splash:true}));}};if(late){w.C.afterFx=()=>{const f=w.C.effects.at(-1);if(f.targetIdE568==='a')go(L[0]);};}else w.C.nest=go;
  w.C.hitEnemy(L[0],100,Q('neon',{r118Splash:true}));const r=str(lights(w));ok(`⑨ 경계: 맞는 순간 안에서 다른 영웅의 타격이 또 들어가도(${name}) 저마다 제 것`,r===(late?'d:hunter a:neon':'a:neon d:hunter'),r);}
 {const L=[mob('a',70,70),mob('b',70.6,70),mob('c',70,70.7)],w=field(['neon'],L);w.C.hitEnemy(L[0],100,ME);const r=str(lights(w));w.C.time+=.2;w.C.hitEnemy(L[1],100,Q('neon'));const r2=str(lights(w));
  ok('⑨ 회귀: 조종 영웅의 번짐에는 아무 이름도 붙지 않고, 이어 같은 자리를 때린 네온의 것은 네온 것',r==='a:- b:- c:-'&&r2==='b:neon a:neon c:neon',[r,r2]);}
 {const run=friends=>{const L=[mob('a',70,70),mob('b',70.6,70),mob('c',70,70.7)],w=field(friends,L);w.C.hitEnemy(L[0],100,ME);return w.hits.map(q=>[q.v,q.body,q.s?.kind||'본']);},A=run([]),B=run(['neon']);ok('⑨ 회귀: 번진 피해·횟수·몸은 배치 영웅이 있든 없든 같다',A.length===3&&JSON.stringify(A)===JSON.stringify(B),[A,B]);}
 {const L=[mob('a',70,70),mob('b',70.6,70,{flash:false})],w=field(['neon'],L);w.C.hitEnemy(L[0],100,Q('neon'));const r=str(lights(w));L[1].flash=true;w.C.time+=.2;w.C.hitEnemy(L[1],100,{...ME,r118Splash:true});const r2=str(lights(w));
  ok('⑨ 경계: 번졌지만 번쩍이지 않은 적에는 이름이 남지 않는다',r==='a:neon'&&r2==='b:-',[r,r2]);}
 {const L=[mob('a',70,70),...Array.from({length:14},(_,i)=>mob('n'+i,70+.3*Math.cos(i),70+.3*Math.sin(i)))],w=field(['neon'],L);w.C.hitEnemy(L[0],100,Q('neon'));const r=lights(w);ok('⑨ 경계: 빽빽한 무리(번짐 한도 열)에서도 모두 그 영웅 것',r.length===11&&r.every(v=>v[1]==='neon'),r.map(v=>v[1]));}}

// ── ③ 함께 쓰는 파일이 스스로 적는 주인 ──
function lone(file,extra=''){const g={console,Math,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},setTimeout:()=>0,clearTimeout(){},addEventListener(){}};g.window=g;vm.createContext(g);
 vm.runInContext(`var time=0,started=true,loading=false,modal=null,storyScene=null,zoom=1,TILE=34,shake=0,target=null;
 var me={hero:'hwando',x:4,y:4,hp:100,maxHp:100,ap:10,specialCD:0,level:9,upgrades:{},progressionR62:{ranks:{}}},ally=Object.defineProperty({hero:'lauren',form:'lauren',x:10,y:10,hp:100,maxHp:100,ap:10,specialCD:0,level:9,upgrades:{},progressionR62:{ranks:{}}},'r720Ally',{value:true}),player=me;
 var room={id:'z1',engaged:true,enemies:[],props:[]},effects=[],projectiles=[],HEROES={},settings={};function blocked(){return false;}function moveActor(){}function majorActor3(){return false;}function damageable3(){return true;}function clearLine(){return true;}
 function liveEnemies(){return room.enemies.filter(e=>e.hp>0);}function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}function nearestEnemy(){return liveEnemies()[0]||null;}function attackPower(){return 10;}function rank(){return 0;}function storyAim22(){return 0;}function sound(){}
 var hits=[];function hitEnemy(e,v,s){hits.push(s);return true;}function special(){if(player.specialCD>0)return;player.specialCD=10;}function fx(type,x,y,opt={}){effects.push({type,x,y,age:0,life:.4,...opt});}
 function tick(){}function draw(){}function drawEffect(){}function drawProjectile(){}function project(x,y){return{x:(x-y)*34+480,y:(x+y)*17};}function actorHeight(){return 66;}function readyImage(){return null;}function ensureImages(){return Promise.resolve();}function addImage(){}
 var scopes=[],grad={addColorStop(){}};var ctx={globalAlpha:1,globalCompositeOperation:'source-over',createRadialGradient(){return grad;},createLinearGradient(){return grad;},scope(o,f){scopes.push(o);f();}};for(const k of ['translate','rotate','scale','setLineDash','drawImage','save','restore','beginPath','closePath','ellipse','arc','fill','stroke','moveTo','lineTo','quadraticCurveTo','bezierCurveTo','fillRect'])ctx[k]=()=>{};
 var swap=(p,f)=>{const q=player;player=p;window.${TAG}=p===ally?ally.form:null;try{return f();}finally{player=q;window.${TAG}=null;}};
 window.__STORYWORLD_HERO_DEFENSE_R720__={heroOf:b=>b&&b.r720Ally?b.form:null,asOwner:(o,f)=>swap(o,f),asHero:(id,f)=>ally.hero===id?swap(ally,f):f()};${extra}`,g);
 vm.runInContext(src(file),g);const run=s=>vm.runInContext(s,g);
 g.mob=()=>run(`room.enemies.push({id:'m'+room.enemies.length,x:11,y:10,hp:1e6,maxHp:1e6,radius:.3,spawnState:'active'})`);
 g.go=(k,dt=.05)=>{for(let i=0;i<k;i++)run(`time+=${dt};tick(${dt});for(const e of effects.slice())drawEffect(e)`);};g.marks=re=>g.scopes.filter(o=>re.test(String(o.id))).map(o=>o.r720Hero??null);g.run=run;return g;}
const all=(L,v)=>L.length>0&&L.every(x=>x===v);
const CEL='__STORYWORLD_LAUREN_CELESTIAL_R946__',proc=(g,k,who)=>{g.run(`${CEL}.qaReset?.();${CEL}.qaForce('${k}');swap(${who},()=>hitEnemy(room.enemies[0],1,{kind:'basic',sourceHero:'lauren',first:1}))`);g.run('hits=hits.filter(s=>!s.first)');};
for(const form of ['lauren','persona'])for(const k of ['repulse','red','blue','violet','meteor']){const g=lone('lauren-celestial-r946.js');g.mob();g.run(`ally.form='${form}'`);proc(g,k,'ally');g.go(80);const m=g.marks(/^r946:/),h=g.run('hits');
 ok(`③ 정상: 배치 ${form==='persona'?'페르소나':'라우렌'}의 천체 ${k} — 그림도 타격도 그 영웅 것`,all(m,form)&&all(h.map(s=>s.r720Hero??null),form)&&g[CEL].inspect().stats.errors===0,[m.length,[...new Set(m)],h.length,h[0],g[CEL].inspect().stats.lastError]);}
{const g=lone('lauren-celestial-r946.js');g.mob();g.run(`me.hero='lauren';me.x=me.y=10`);proc(g,'repulse','me');g.go(8);const h=g.run('hits');ok('③ 회귀: 조종하는 라우렌의 천체에는 붙지 않는다',all(g.marks(/^r946:/),null)&&g.scopes.every(o=>!('r720Hero' in o))&&h.length>0&&h.every(s=>!('r720Hero' in s)),[g.scopes.length,h]);
 g.run(`time+=9`);proc(g,'blue','ally');proc(g,'red','me');g.scopes.length=0;g.go(6);ok('③ 경계: 조종·배치 것이 섞여 떠 있어도 저마다 제 주인',all(g.marks(/^r946:blue/),'lauren')&&all(g.marks(/^r946:red/),null),g.scopes.map(o=>[o.id,o.r720Hero]).slice(0,6));}
for(const form of ['lauren','persona']){const g=lone('lauren-gravity-r561.js');g.mob();g.run(`ally.form='${form}';swap(ally,()=>special())`);g.go(40);const m=g.marks(/^r561:well/);ok(`③ 정상: 배치 ${form==='persona'?'페르소나':'라우렌'}의 중력 결계는 그 영웅 것`,all(m,form),[m.length,[...new Set(m)]]);
 g.scopes.length=0;g.run(`swap(ally,()=>fx('storySourceSkill',11,10,{storyWER:true,stage:'release',sourceHero:'lauren',sourceSlot:'r'}))`);g.go(4);ok('③ 정상: 짓누름(R)도 그 영웅 것',all(g.marks(/^r561:crush/),form),g.marks(/^r561:crush/).slice(0,3));}
{const g=lone('lauren-gravity-r561.js',`readyImage=p=>/lauren/.test(p)?{image:{src:p}}:null;`);g.mob();g.run(`swap(ally,()=>special())`);g.go(40);ok('③ 정상: 무너지는 그림(시트)도 그 영웅 것',all(g.marks(/^r561:collapse/),'lauren')&&all(g.marks(/^r561:well.*:(?:back|front)$/),'lauren'),g.marks(/^r561:collapse/).slice(0,3));}
{const g=lone('lauren-gravity-r561.js');g.mob();g.run(`me.hero='lauren';special()`);g.go(20);ok('③ 회귀: 조종하는 라우렌의 결계에는 붙지 않는다',g.marks(/^r561:/).length>0&&g.scopes.every(o=>!('r720Hero' in o)));}
{const g=lone('hero-fx-r102.js',`var performance={now:()=>0};var document={createElement:()=>({getContext:()=>null,style:{}}),getElementById:()=>null,head:{appendChild(){}}};`);g.mob();g.run(`ally.hero=ally.form='neon';swap(ally,()=>special())`);g.go(3);const a=g.marks(/^r102:/);g.scopes.length=0;g.run(`effects.length=0;me.hero='slayer';special()`);g.go(2);
 const b=g.scopes.filter(o=>/^r102:/.test(o.id)),mine=b.filter(o=>o.r720Hero==null);ok('③ 정상: 배치 영웅의 시전 그림(R102)은 그 영웅 것',all(a,'neon'),a);ok('③ 회귀: 조종 영웅의 시전 그림에는 붙지 않는다',mine.length>0,b.map(o=>[o.id,o.r720Hero]));}

// ── ⑦ 경계 · ⑧ 맞은 자리의 불티·먹 튐·연타 색 ──
for(const [nm,api] of [['R720 이 없어도','undefined'],['옛 R720 이어도','{heroOf:()=>null}']]){const g=lone('skill-style-r972.js',`window.__STORYWORLD_HERO_DEFENSE_R720__=${api};var vals=[];hitEnemy=(e,v,s)=>{vals.push(+v.toFixed(3));return true;};`);g.mob();g.run(`hitEnemy(room.enemies[0],100,{attackId9:'special:1',sourceHero:'hunter',r720Hero:'hunter'})`);g.go(60);
 ok(`⑦ 경계: ${nm} 나눠 들어가는 타격은 그대로 들어간다`,g.run('vals').join()==='60,10,10,10,10'&&g.__STORYWORLD_SKILL_STYLE_R972__.inspect().stats.errors===0,g.run('vals'));}
{const g=lone('vfx-r98.js',`var hazards=[];function groundImage(){}hitEnemy=(e,v,s)=>{hits.push(s);e.hp-=v;return true;};`);g.mob();g.mob();g.run(`swap(ally,()=>hitEnemy(room.enemies[0],1,{}));hitEnemy(room.enemies[1],1,{})`);g.go(2);const L=g.scopes.filter(o=>/^r98:/.test(o.id)),of=n=>L.filter(o=>o.id.startsWith('r98:'+n+':')).map(o=>o.r720Hero??null);
 ok('⑧ 정상: 배치 영웅이 맞힌 불티(R98)는 그 영웅 것',each(of(1),'lauren')&&g.__STORYWORLD_VFX_R98__.inspect().stats.errors===0,[L.map(o=>[o.id,o.r720Hero]),g.__STORYWORLD_VFX_R98__.inspect().lastError]);ok('⑧ 회귀: 조종 영웅이 맞힌 불티에는 이름이 없다',each(of(2),null)&&L.filter(o=>/^r98:2:/.test(o.id)).every(o=>!('r720Hero' in o)||o.r720Hero===undefined),L.map(o=>[o.id,o.r720Hero]));}
{const splash=(played,who)=>{const g=lone('hit-splash-r1561b.js',`var H=540,W=960,document={readyState:'complete'};window.__STORYWORLD_PERSONA_HERO_R1113__={formActive:()=>${played==='persona'}};me.hero='${{persona:'lauren',ego:'hwando'}[played]||played}';ally.hero='${{persona:'lauren',ego:'hwando'}[who]||who||'neon'}';ally.form='${who||'neon'}';`);g.mob();
  g.run(`${who?'swap(ally,()=>{player=me;':'(()=>{'}__STORYWORLD_HIT_SPLASH_R1561B__.hit(room.enemies[0],{dx:1,dy:0,own:true})})${who?'':'()'};time+=.05;drawEffect(effects[0]||{})`);const I=g.__STORYWORLD_HIT_SPLASH_R1561B__.inspect();return [I.stats.spawned,g.marks(/^r1561b:/)[0]??null,I.stats.errors];};
 const is=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 for(const [nm,a,b,want] of [['정상: 페르소나를 조종해도 배치 네온이 맞힌 자리에는 네온의 먹 튐이 난다','persona','neon',[1,'neon',0]],['정상: 배치 페르소나는 제 그림이 따로 있으므로 조종 영웅의 먹 튐을 빌리지 않는다','hwando','persona',[0,null,0]],['회귀: 조종하는 페르소나는 예전처럼 건너뛴다','persona',null,[0,null,0]],['회귀: 조종하는 환도는 예전처럼 나고 이름이 없다','hwando',null,[1,null,0]],['회귀: 배치 네온은 예전처럼 네온 것','hwando','neon',[1,'neon',0]]]){const v=splash(a,b);ok('⑧ '+nm,is(v,want),v);}}
{const PAL=`window.__STORYWORLD_HERO_FX_R102__={PALETTE:{hwando:{a:[1,1,1],b:[1,1,1]},neon:{a:[2,2,2],b:[2,2,2]},lauren:{a:[3,3,3],b:[3,3,3]}}};var used=[],setInterval=()=>0;window.__STORYWORLD_FX_SPRITES_R106__={on:()=>true,pal:()=>null,draw:(k,F)=>used.push(F.a[0]),along(){}};`,tone=(who,melee)=>{const g=lone('combat-r160.js',PAL+(who?`ally.hero='${{ego:'hwando',persona:'lauren'}[who]||who}';ally.form='${who}';`:''));g.mob();const hit=`hitEnemy(room.enemies[0],1,{friendly:true,r160Basic:true})`;g.run(who?`swap(ally,()=>{${melee?'':'player=me;'}${hit}})`:hit);g.go(3);return [[...new Set(g.run('used'))].join(),g.marks(/^r160:/)[0]??null,g.__STORYWORLD_COMBAT_R160__.inspect().stats.errors];};
 for(const [nm,who,melee,want] of [['정상: 배치 네온의 탄이 맞은 자리의 연타 그림은 네온 색','neon',false,['2','neon',0]],['정상: 배치 EGO 는 환도 색 벌','ego',false,['1','ego',0]],['정상: 배치 페르소나는 라우렌 색 벌(언주로 옮겨지는 것은 R1113)','persona',false,['3','persona',0]],['회귀: 몸을 끼운 채 때린 네온도 네온 색','neon',true,['2','neon',0]],['회귀: 조종하는 환도는 환도 색, 이름 없음',null,false,['1',null,0]]]){const v=tone(who,melee);ok('⑧ '+nm,JSON.stringify(v)===JSON.stringify(want),v);}}

// ── ④ 페르소나와 라우렌을 함께 배치 ──
{const seen=[];const g=bare(),proto={render(f){seen.push(...f.commands);}};Object.assign(g,{player:{hero:'hwando',x:1,y:1,hp:9},room:{id:'x',enemies:[]},started:true,loading:false,modal:false,storyScene:null,zoom:1,actorHeight:()=>66,project:(x,y)=>({x,y}),toast(){},HEROES,StoryPhase1:{ThreeRenderer:{prototype:proto}},tick(){},updateHUD(){},serializeSave:()=>({player:{}}),restoreSave:async()=>{},
  document:{baseURI:'http://x/',createElement:()=>({getContext:()=>null,style:{}}),getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}}},Image:class{}});
 vm.createContext(g);vm.runInContext(src('ego-sovereign-r1046.js'),g);vm.runInContext(src('persona-hero-r1113.js'),g);g.__STORYWORLD_HERO_DEFENSE_R720__={has:id=>id==='persona'||id==='lauren'};
 const V='rgba(164,98,255,0.8)',cmd=(id,own={},o={})=>({kind:'stroke',key:id,owner:{id,kind:'effect',...own},style:{strokeStyle:V,globalAlpha:1},...o}),L=[cmd('r561:well:1:core',{r720Hero:'lauren'}),cmd('r946:repulse:1:ring',{},{r720Hero:'lauren'}),cmd('r561:well:2:core',{r720Hero:'persona'}),cmd('r561:well:3:core')];
 proto.render({commands:L});const c=seen.map(v=>v.style.strokeStyle);
 ok('④ 정상: 라우렌 것이라 적힌 그림은 보랏빛 그대로',c[0]===V&&c[1]===V,c);ok('④ 회귀: 페르소나 것과 주인 없는 것은 예전처럼 언주로',c[2]!==V&&c[3]!==V,c);}

// ── ⑩ 거꾸로 번지는 것: 누구를 조종하든 저마다 제 색·제 그림 ──
//  차례 비교 전수조사에서 나옴: 페르소나를 배치하면 조종 영웅의 시전 이펙트(r102:번호)까지 언주로 구워졌고(그 번호를 라우렌 틀 것으로 짐작), 페르소나·EGO 로 플레이하면 그 형상의 색·방벽 그림이 배치 영웅 것에도 씌워졌다.
{const Q=(o={},c={})=>({kind:'image',key:'k',image:{naturalWidth:8,naturalHeight:8,width:8,height:8},points:[[0,0],[40,0],[40,40],[0,40]],sourceRect:[0,0,8,8],imageSize:[8,8],style:Object.freeze({filter:'none',globalAlpha:.8,globalCompositeOperation:'lighter'}),...c,owner:{kind:'effect',...o}}),keep=c=>!c.r1113tint&&!c.r1113&&(c.style.filter||'none')==='none'&&c.style.globalAlpha===.8;
 const persona=(played,{form=false,has=['persona'],egoForm=false,noEgoApi=false}={})=>{const seen=[],g=bare(),proto={render(f){seen.length=0;seen.push(...f.commands);}};Object.assign(g,{player:{hero:played,x:1,y:1,hp:9},room:{id:'x',enemies:[]},started:true,loading:false,modal:false,storyScene:null,zoom:1,actorHeight:()=>66,project:(x,y)=>({x,y}),toast(){},HEROES,StoryPhase1:{ThreeRenderer:{prototype:proto}},tick(){},updateHUD(){},serializeSave:()=>({player:{}}),restoreSave:async()=>{},
   document:{baseURI:'http://x/',createElement:()=>({getContext:()=>null,style:{}}),getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}}},Image:class{}});
  vm.createContext(g);if(egoForm)vm.runInContext(src('ego-sovereign-r1046-data.js'),g);vm.runInContext(src('ego-sovereign-r1046.js'),g);vm.runInContext(src('persona-hero-r1113.js'),g);g.__STORYWORLD_HERO_DEFENSE_R720__={has:id=>has.includes(id)};if(form){const A=g.__STORYWORLD_PERSONA_HERO_R1113__;A.unlock('silent');A.setForm(true);}if(egoForm){g.player.egoSovereignR1046=true;if(noEgoApi)g.__STORYWORLD_EGO_SOVEREIGN_R1046__=undefined;}return Object.assign(L=>{proto.render({commands:L});return L;},{ego:()=>g.__STORYWORLD_EGO_SOVEREIGN_R1046__?.formActive?.()});};
 const FX=[['시전 그림(R102)',{id:'r102:5'},{sourcePath:'assets/r100/sig-gather-teal.webp'}],['시전 조각(R106)',{id:'r102:6'},{sourcePath:'r106fx:glow:64.224.208:226.232.242'}],['시전 선',{id:'r102:7'},{kind:'stroke',style:{strokeStyle:'rgba(64,224,208,0.8)',globalAlpha:.8}}],['맞힌 섬광(R101)',{id:'r101:3',r101:true},{sourcePath:'assets/r100/sig-hit-violet.webp'}],['맞힌 그림(R411)',{id:'r411:hero-hit:4',r411:true},{sourcePath:'assets/x/hit.webp'}],['픽셀 이펙트',{id:'pxf:3',pxfSide:'hero'},{sourcePath:'assets/pxf-1/a.webp'}]];
 for(const h of ['neon','slayer','hwando','seoha']){const L=persona(h)(FX.slice(0,3).map(([,o,c])=>Q(o,c)));ok(`⑩ 정상: 페르소나를 배치해도 조종하는 ${HEROES[h].name}의 시전 이펙트는 제 색`,L.every(keep)&&(L[2].style.strokeStyle==='rgba(64,224,208,0.8)'),L.map(c=>[c.owner.id,c.style.filter||c.style.strokeStyle]));}
 {const L=persona('neon')(FX.map(([,o,c])=>Q({...o,r720Hero:'persona'},c)));ok('⑩ 정상: 배치 페르소나의 이펙트 여섯 가지는 플레이할 때처럼 모두 언주로(라우렌 보라가 남지 않는다)',L.every(c=>c.r1113tint===true),L.map((c,i)=>[FX[i][0],!!c.r1113tint]));
  const M=persona('neon')([Q({id:'r101:9',r101:true},{sourcePath:'assets/r100/sig-hit-violet.webp',r720Hero:'persona'})]);ok('⑩ 정상: 표시가 명령에 적혀 있어도 같다',M[0].r1113tint===true);}
 {const E=persona('neon')([Q({id:'r102:8',r720Hero:'persona',side:'enemy'},{sourcePath:'assets/x.webp'}),Q({id:'r101:8',r101:true,r720Hero:'persona',pxfSide:'enemy'},{sourcePath:'assets/r100/sig-hit-violet.webp'})]);ok('⑩ 경계: 적 쪽 표시가 있으면 물들이지 않는다',E.every(keep));
  const R=persona('neon')([Q({id:'fx:25'},{sourcePath:'r102:lauren|0|assets/x/lauren-stigma-puncture.webp'}),Q({id:'r561:well:3:front'},{sourcePath:'assets/r561/lauren/lauren-gravity-well-front.webp'}),Q({id:'r106d2s:4'},{sourcePath:'r106fx:cross:164.98.255:226.232.242'})]);ok('⑩ 회귀: 이름이 없어도 라우렌만의 그림이면 예전처럼 배치 페르소나 것으로 본다',R.every(c=>c.r1113tint===true),R.map(c=>!!c.r1113tint));}
 // EGO 로 플레이하며 페르소나를 배치: EGO 의 천체 공명(R946)과 EGO 가 부른 라우렌의 그림에는 이름이 없다 → 라우렌 그림이라고 페르소나 색으로 구우면 안 된다
 {const LA=[['천체 공명 그림',{id:'r946:red:3:orb'},{sourcePath:'assets/r946/repulse-star.webp'}],['천체 공명 선',{id:'r946:blue:4:ring'},{kind:'stroke',style:{strokeStyle:'rgba(164,98,255,0.8)',globalAlpha:.8}}],['부른 라우렌의 우물',{id:'r561:well:3:front'},{sourcePath:'assets/r561/lauren/lauren-gravity-well-front.webp'}],['부른 라우렌의 적중',{id:'fx:25'},{sourcePath:'r102:lauren|0|assets/x/lauren-stigma-puncture.webp'}],['부른 라우렌의 십자',{id:'r106d2s:4'},{sourcePath:'r106fx:cross:164.98.255:226.232.242'}]],mk=h=>LA.map(([,o,c])=>Q(h?{...o,r720Hero:h}:o,c)),stay=(c,i)=>!c.r1113tint&&!c.r1113&&c.style===c.s0&&c.sourcePath===LA[i][2].sourcePath,run=(W,h)=>{const L=mk(h);for(const c of L)c.s0=c.style;return W(L);},bad=L=>L.map((c,i)=>stay(c,i)?null:LA[i][0]).filter(Boolean);
  const E=persona('hwando',{egoForm:true}),L=run(E);ok('⑩ 정상: EGO 로 플레이하며 페르소나를 배치해도 EGO 의 천체 공명과 EGO 가 부른 라우렌의 그림은 제 색',E.ego()===true&&L.every(stay),[E.ego(),bad(L)]);
  ok('⑩ 회귀: 그때도 배치 페르소나 것이라 적힌 그림은 언주로',run(E,'persona').every(c=>c.r1113tint===true));ok('⑩ 회귀: 그때 배치 라우렌 것이라 적힌 그림은 보랏빛 그대로',run(E,'lauren').every(stay));
  const H=run(persona('hwando'));ok('⑩ 회귀: EGO 가 아닌 환도로 플레이하면 예전처럼 배치 페르소나 것으로 본다',H.every(c=>c.r1113tint===true),bad(H));
  const X=persona('hwando',{egoForm:true,noEgoApi:true});let er=null;try{X(mk());}catch(e){er=String(e);}ok('⑩ 경계: EGO 파일이 없어도 멈추지 않는다',er===null,er);}
 const BAR={sourcePath:'http://x/assets/r1027/barrier.webp'},FR=['neon','michaela','hunter','ego'];
 {const W=persona('lauren',{form:true,has:FR}),own=W(FX.map(([,o,c])=>Q(o,c)).concat(Q({kind:'hero',id:'hero:1'},BAR)));ok('⑩ 회귀: 페르소나로 플레이하면 제 이펙트와 방벽은 예전처럼 언주로',own.every(c=>c.r1113tint===true),own.map(c=>[c.owner.id,!!c.r1113tint]));
  for(const h of FR){const L=W(FX.map(([,o,c])=>Q({...o,r720Hero:h},c)).concat(Q({kind:'hero',id:'hero:2',r720Hero:h},BAR),Q({kind:'hero',id:'hero:2'},{...BAR,r720Hero:h}),Q({kind:'scene',id:'scene'},{sourcePath:'r106fx:cross:164.98.255:226.232.242',r720Hero:h})));
   ok(`⑩ 정상: 페르소나로 플레이해도 배치 ${HEROES[h]?.name||'EGO'}의 이펙트와 방벽은 제 색`,L.every(keep),L.filter(c=>!keep(c)).map(c=>[c.owner.kind,c.owner.id]));}}
 // EGO 로 플레이할 때: 방벽 그림 바꾸기(R1139b)·환도 이펙트 감추기(R1265)·환도 색 옮기기(R1139)는 제 것에만
 const egoWorld=()=>{const g=bare(),hooks={},P={render(){}};Object.assign(g,{player:{hero:'hwando',x:0,y:0,hp:9,shield:20},room:{enemies:[]},project:(x,y)=>({x,y}),actorHeight:()=>60,floatText(){},readyImage:p=>({image:{naturalWidth:2048,naturalHeight:256,width:2048,height:256,src:p}}),StoryPhase1:{ThreeRenderer:{prototype:P}},__STORYWORLD_POST_HOOKS__:{register:(k,h)=>{hooks[k]=h;}},__STORYWORLD_EGO_SOVEREIGN_R1046__:{formActive:()=>true,active:()=>true,inspect:()=>({rc151:false})},
   document:{readyState:'complete',head:{appendChild(){}},body:{classList:{add(){},remove(){},toggle(){},contains:()=>false}},getElementById:()=>null,createElement:()=>({getContext:()=>null,style:{}})}});vm.createContext(g);for(const f of ['ego-polish-r1139.js','ego-dots-r1139b.js','ego-fx-split-r1265.js'])vm.runInContext(src(f),g);g.__STORYWORLD_EGO_FX_SPLIT_R1265__.__setBake(im=>({...im,baked:true}));g.floatText('되비친 집착',0,0);return g;};
 {const g=egoWorld(),D=g.__STORYWORLD_EGO_DOTS_R1139B__,mk=()=>[Q({kind:'hero',id:'hero:1'},{...BAR,sourceRect:[0,0,160,160]}),Q({kind:'hero',id:'hero:2',r720Hero:'michaela'},{...BAR,sourceRect:[0,0,160,160]}),Q({kind:'hero',id:'hero:3'},{...BAR,sourceRect:[0,0,160,160],r720Hero:'neon'})],L=mk();D.process(L);
  ok('⑩ 회귀: EGO 의 되비친 집착은 제 방패 그림으로 바뀐다',/r1139\/ego\/shield/.test(L[0].sourcePath),L[0].sourcePath);ok('⑩ 정상: 그동안에도 배치 미카엘라·네온의 방벽은 제 그림 그대로',[L[1],L[2]].every(c=>/r1027\/barrier/.test(c.sourcePath)&&c.style.globalAlpha===.8),[L[1].sourcePath,L[2].sourcePath]);}
 {const g=egoWorld(),E=g.__STORYWORLD_EGO_FX_SPLIT_R1265__,PA=['assets/r100/sig-hit-pale.webp','assets/r100/sig-hit-gold.webp','assets/r100/sig-slash-gold.webp','r945:cloud:1'],L=PA.map(p=>Q({id:'r101:2'},{sourcePath:p})),M=PA.flatMap(p=>[Q({id:'r101:2',r720Hero:'michaela'},{sourcePath:p}),Q({id:'r101:2'},{sourcePath:p,r720Hero:'gunner'})]);E.process(L);E.process(M);
  ok('⑩ 회귀: EGO 로 플레이하면 제 것에 섞인 환도 은·금 그림은 예전처럼 감춘다',L.slice(0,3).every(c=>c.style.globalAlpha===0)&&/^r1265:ego:/.test(L[3].sourcePath),L.map(c=>[c.sourcePath,c.style.globalAlpha]));
  ok('⑩ 정상: 배치 영웅이 쓰는 같은 은·금 시트는 감추지 않는다',M.every((c,i)=>c.style.globalAlpha===.8&&c.sourcePath===PA[i>>1]),M.map(c=>[c.sourcePath,c.style.globalAlpha]));}
 {const g=egoWorld(),A=g.__STORYWORLD_EGO_POLISH_R1139__,INKF='grayscale(1) contrast(1.5) brightness(0.92)',a=[Q({id:'x'},{sourcePath:'assets/r100/sig-aura-red.webp',style:{filter:INKF,globalAlpha:.8}}),Q({id:'x',r720Hero:'slayer'},{sourcePath:'assets/r100/sig-aura-red.webp',style:{filter:INKF,globalAlpha:.8}})];A.cleanClones(a);
  ok('⑩ 회귀: EGO 분신 몫 오라는 예전처럼 지운다',a[0].style.globalAlpha===0);ok('⑩ 정상: 배치 영웅의 오라는 지우지 않는다',a[1].style.globalAlpha===.8);}}

// ── 연결 ──
{const m=JSON.parse(rd('runtime-manifest.json')).files,sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',f))).digest('hex');
 for(const f of ['hero-defense-r720.js','lauren-celestial-r946.js','lauren-gravity-r561.js','hero-fx-r102.js','persona-hero-r1113.js','skill-style-r972.js','gear-r1032.js','vfx-r98.js','hit-splash-r1561b.js','combat-r160.js'])ok('연결: '+f+' 배포 사본·목록 해시 같음',src(f)===rd('runtime-text/'+f)&&m.find(r=>r.path===f)?.sha256===sha(f));
 ok('연결: CI 가 이 검사를 돌린다',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1788/r1788-owner-cpu-check.cjs'));}
console.log(`R1788 주인: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
