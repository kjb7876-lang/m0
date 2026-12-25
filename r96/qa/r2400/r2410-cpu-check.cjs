// R2410 기억사수 폭격 조준·슬레이어 십자검·헌터 분대 발밑과 진 선 — CPU 검사(화면 검증 아님)
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');let good=0,all=0;
const ok=(n,f)=>{let p=false,d='';try{const r=f();p=r===true;d=p?'':JSON.stringify(r);}catch(e){d=String(e.stack||e).slice(0,300);}all++;good+=p;console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+(d||'').slice(0,420)));};
const PRE=`var log=[],code=[],asked=[],own=null,base={globalAlpha:1,globalCompositeOperation:'source-over',lineWidth:1,strokeStyle:'',fillStyle:'',filter:'none',st:[],save(){this.st.push([this.globalAlpha,this.globalCompositeOperation]);},restore(){const s=this.st.pop();if(s)[this.globalAlpha,this.globalCompositeOperation]=s;},
 drawImage(im,sx,sy,sw,sh,x,y,w,h){log.push({src:im.src,own,sx,sy,a:this.globalAlpha,op:this.globalCompositeOperation,w,h});},stroke(){log.push({k:'stroke',own});},scope(o,f){const p=own;own=o;try{return f();}finally{own=p;}}},
 ctx=new Proxy(base,{get(t,k){return k in t?t[k]:typeof k==='string'?()=>{}:undefined;}});function project(x,y){return{x:(x-y)*32+480,y:(x+y)*16};}function actorHeight(){return 60;}
 var clock=10,late=/^$/;Object.defineProperty(globalThis,'time',{get(){return clock;}});var TILE=32,zoom=1,settings={},started=true,modal=null,loading=false,storyScene=null,shake=0,auto=false,guide=false,effects=[],HEROES={gunner:{name:'',special:'',range:8},slayer:{interval:.6,range:3},hunter:{interval:.4,range:8}};
 function readyImage(p){return late.test(p)?null:{image:{src:p,width:256,height:256,naturalWidth:256,naturalHeight:256}};}function ensureImages(a){asked.push(...a);return Promise.resolve();}
 var room={id:'r1',props:[],engaged:true,enemies:[0,1,2].map(i=>({id:'e'+i,x:23+i,y:20+i%2,hp:1e6,maxHp:1e6,radius:.3,spawnState:'active'}))},player={hero:HERO,x:20,y:20,hp:100,direction:'right',attackCD:0,specialCD:0,storyWER:{ready:{},buffs:{}},upgrades:{}};
 function liveEnemies(){return room.enemies;}function nearestEnemy(){return room.enemies[0];}function damageable3(){return true;}function clearLine(){return true;}function blocked(){return false;}function attackPower(){return 100;}function hitEnemy(){return true;}function storyAim22(){return 0;}function facing(){return 'right';}
 function sound(){}function special(){}function tick(){}function updateHUD(){}function serializeSave(){return {};}function drawEffect(){}function drawProp(){}function drawHero(){}function fx(){}function floatText(){}function heroPaths(){return [];}var heroArt={hunter:{idle:{front:'h'}},slayer:{idle:{front:'s'}},gunner:{idle:{front:'g'}}};
 function basicAttack(){if(player.attackCD>0)return;player.attackCD=.4;}async function enterRegion(){}`;
const mk=(hero,file,late,extra='')=>{const g={localStorage:{getItem(){return null;},setItem(){}},console,Math,Date,setTimeout(){return 0;},addEventListener(){}};g.window=g;vm.createContext(g);vm.runInContext(`var HERO='${hero}';`+PRE+extra,g);if(late)g.late=late;
 const S=(...a)=>g.code.push(a[0]);g.__STORYWORLD_FX_SPRITES_R106__={draw:S,along:S,warm(){}};g.__STORYWORLD_WER__=Object.freeze({cast(){},defs:{}});g.__STORYWORLD_DOTS_STATUS_R1153__={reticle(){g.code.push('reticle');}};
 vm.runInContext(C('hero-halo-r2406.js'),g);vm.runInContext(C(file),g);return g;};
const step=(g,sec,dt=.02)=>vm.runInContext(`for(let i=0;i<${Math.round(sec/dt)};i++){clock+=${dt};player.attackCD=Math.max(0,player.attackCD-${dt});tick(${dt});}`,g);
const frame=g=>{vm.runInContext("log.length=0;code.length=0;for(const p of room.props.slice())drawProp(p);for(const e of effects.slice())drawEffect(e);",g);return g.log.slice();};
/* ---- 기억사수 폭격 조준 ---- */
const aim=(sec,late)=>{const g=mk('gunner','gunner-arms-r561.js',late);step(g,.1);if(vm.runInContext("__STORYWORLD_WER__.cast('r',false)",g)!==true)throw new Error('시전 실패');step(g,sec);const L=frame(g);return {g,L,A:L.filter(q=>/r2406\/gunner/.test(q.src||'')),code:g.code.slice()};};
ok('폭격 조준: 새 그림 한 장이 떨어질 자리에 깔린다',()=>{const r=aim(.6);return r.A.length===1||r.A.length;});
ok('폭격 조준: 코드 고리·눈금선·흰 조준 원을 더 그리지 않는다',()=>{const c=aim(.6).code.filter(k=>['ring','line','glow','reticle'].includes(k));return c.length===0||c;});
ok('폭격 조준: 몸 뒤 땅에 깔리고(투사체·groundAligned) 투명도 .66 아래, 더하는 합성 없음',()=>{const q=aim(.6).A[0];return !!q&&q.own?.kind==='projectile'&&q.own.groundAligned===true&&q.a<=.66&&q.a>=.3&&q.op==='source-over'||q;});
ok('폭격 조준: 떨어질 때까지 칸이 앞으로만 넘어간다(열여섯 칸 가운데 열두 칸 이상)',()=>{const s=[];for(let t=.02;t<1.58;t+=.04){const q=aim(t).A[0];if(!q)return ['없음',t];s.push(q.sy/152*8+q.sx/256);}for(let i=1;i<s.length;i++)if(s[i]<s[i-1])return s;return new Set(s).size>=12&&s[0]===0||s;});
ok('폭격 조준: 떨어진 뒤에는 조준 그림이 남지 않는다',()=>aim(1.75).A.length===0);
ok('폭격 조준: 그림을 못 받으면 예전 고리(빈 화면이 되지 않는다)',()=>{const r=aim(.6,/r2406/);return r.A.length===0&&r.code.includes('ring')||r.code;});
ok('폭격 조준: 첫 시전 전에 그림을 부른다',()=>{const g=mk('gunner','gunner-arms-r561.js',/r2406/);step(g,.1);return g.asked.some(p=>/r2406\/gunner/.test(p))||g.asked;});
/* ---- 슬레이어 성혈검우 ---- */
const sword=(sec)=>{const g=mk('slayer','slayer-blood-passive-r947.js');g.__STORYWORLD_SLAYER_BLOOD_PASSIVE_R947__.force('swords');vm.runInContext('basicAttack();',g);step(g,sec);return frame(g).filter(q=>/slayer-sword/.test(q.src||''));};
ok('십자검: 떨어지는 동안은 단단한 물건(투사체)이라 겹침 옅게에 눌리지 않는다',()=>{const L=sword(.2).filter(q=>/fall/.test(q.src));return L.length>=2&&L.every(q=>q.own?.kind==='projectile'&&!q.own.groundAligned)||L.map(q=>q.own);});
ok('십자검: 떨어지는 동안 가장 진해도 투명도 .666 을 넘지 않고, .55 아래로 묻히지도 않는다',()=>{const L=sword(.2).filter(q=>/fall/.test(q.src)),m=Math.max(...L.map(q=>q.a));return L.length>=2&&m<=.666&&m>=.55||L.map(q=>q.a);});
ok('십자검: 이웃한 두 자루의 크기가 7~15% 다르다(도장처럼 겹치지 않는다)',()=>{const L=[...new Set(sword(.2).filter(q=>/fall/.test(q.src)).map(q=>+q.w.toFixed(2)))].sort((x,y)=>x-y);return L.length>=2&&L[L.length-1]/L[0]>=1.07&&L[L.length-1]/L[0]<=1.15||L;});
ok('십자검: 꽂힌 뒤에는 이펙트로 돌아가 적 몸을 가리지 않는다',()=>{const L=sword(.9).filter(q=>/stab/.test(q.src));return L.length>=1&&L.every(q=>q.own?.kind==='effect')||L.map(q=>q.own);});
/* ---- 헌터 분대 ---- */
const squad=(sec,late)=>{const g=mk('hunter','hunter-squad-r952.js',late);g.__STORYWORLD_HUNTER_SQUAD_R952__.force('squad');vm.runInContext('basicAttack();',g);step(g,sec);const L=frame(g);return {g,L,H:L.filter(q=>/r2406\/hunter/.test(q.src||''))};};
ok('분대: 진의 두 날개와 분신 넷 발밑이 새 불씨 그림이다',()=>{const H=squad(1.5).H,n=r=>H.filter(q=>q.sy===r*152).length;return n(0)===2&&n(1)===4||[n(0),n(1)];});
ok('분대: 불씨 금이 눌리거나 늘어나지 않고(높이/너비 .4~1), 발밑 그을음은 몸 너비보다 넓다',()=>{const H=squad(1.5).H,e=H.filter(q=>q.sy===0).map(q=>q.h/q.w),s=H.filter(q=>q.sy===152).map(q=>q.w);return e.length>0&&e.every(v=>v>=.4&&v<=1)&&s.every(v=>v>=60*1.4)||[e,s];});
ok('분대: 노란 선 조각·붉은 고리·코드 화살촉 선이 함께 나오지 않는다',()=>{const B=squad(1.5).L.filter(q=>q.k==='stroke'||/hs04|hs05/.test(q.src||''));return B.length===0||B.length;});
ok('분대: 모두 몸 뒤에 깔리고 투명도 .66 아래',()=>{const H=squad(1.5).H;return H.length>0&&H.every(q=>q.own?.kind==='projectile'&&q.own.groundAligned===true&&q.a<=.66)||H.map(q=>[q.own,q.a]).slice(0,2);});
ok('분대: 시간이 지나면 칸이 바뀐다(멈춘 그림이 아니다)',()=>{const S=new Set();for(const t of [1,1.1,1.2,1.3,1.4,1.6])S.add(squad(t).H.filter(q=>q.sy===0)[0]?.sx);return S.size>=3||[...S];});
ok('분대: 새 그림을 못 받으면 예전 시트',()=>{const r=squad(1.5,/r2406/);return r.H.length===0&&r.L.some(q=>/hs04/.test(q.src||''))&&r.L.some(q=>/hs05/.test(q.src||''))||r.L.length;});
ok('분대: 헌터를 고르면 첫 발동 전에 그림을 받아 둔다',()=>{const g=mk('hunter','hunter-squad-r952.js',/r2406/);step(g,.1);return g.asked.some(p=>/r2406\/hunter/.test(p))||g.asked;});
ok('분대: 오류 없이 끝난다',()=>{const g=squad(1.5).g;step(g,7);const i=g.__STORYWORLD_HUNTER_SQUAD_R952__.inspect();return !i.active&&i.errors===0||[i.active,i.lastError];});
/* ---- 이어 붙이기 ---- */
ok('실행본 사본이 같고 자산·검사 줄이 이어져 있다',()=>{const T=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8'),M=fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8'),Y=fs.readFileSync(path.join(R,'..','.github/workflows/pages.yml'),'utf8');const bad=['hero-halo-r2406.js','gunner-arms-r561.js','slayer-blood-passive-r947.js','hunter-squad-r952.js'].filter(f=>T(f)!==C(f));for(const k of ['gunner','hunter'])if(!M.includes(`assets/r2406/${k}.webp`))bad.push(k);if(!Y.includes('r2410-cpu-check.cjs')||!Y.includes('r2410-sheet-check.py'))bad.push('ci');return bad.length===0||bad;});
console.log('R2410 CPU '+good+'/'+all);process.exit(good===all?0:1);
