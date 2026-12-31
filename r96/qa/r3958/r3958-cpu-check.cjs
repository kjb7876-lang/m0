'use strict';
// R3958 쓰러진 뒤 바로 다시 싸우기 + 한지 창 단추 글자. 게임 전역을 흉내 낸 작은 세상에서 진짜 파일을 돌린다.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,700):'');}else console.log('ok  ',m);},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m,[a,b]);
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},cs=f=>rd(path.join(R,'client-source',f)),N='death-retry-r3958.js',src=cs(N);
// ── 0. 연결 ──
ok(src.length>0,'파일이 있다');ok(src&&rd(path.join(R,'runtime-text',N))===src,'사본 같음');
{const h=rd(path.join(R,'runtime-text/index.html'));eq(h.split('<script src="./'+N+'"></script>').length-1,1,'스크립트 태그 하나');ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'공개판 기대 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3958/r3958-cpu-check.cjs'),'CI 검사 줄');
 // 원래 창과 귀환이 이 파일이 기대는 모양 그대로인가
 ok(h.includes('<button id="reviveHome" class="primary">쉼터로 돌아가기</button><button id="deathLoad">저장 지점 불러오기</button>'),'원래 쓰러짐 창 단추');
 ok(/await enterRegion\(lastHub,null,\{restore:true\}\);toast\('기억을 보존하고 쉼터로 돌아왔습니다\.'/.test(h),'귀환은 enterRegion 을 한 번 부른다');}
// ── 작은 세상 ──
function makeWorld(o={}){const els=new Map(),timers=[];
 const mk=(id,cls)=>{const e={id,className:cls||'',textContent:'',onclick:null,disabled:false,children:[],isConnected:true,classList:{remove(c){e.className=e.className.split(' ').filter(x=>x!==c).join(' ');},add(c){e.className=(e.className+' '+c).trim();},contains:c=>e.className.split(' ').includes(c)},setAttribute(){},focus(){W.focused=id||e.id;},before(x){const i=acts.children.indexOf(e);acts.children.splice(i,0,x);els.set(x.id,x);},prepend(x){e.children.unshift(x);els.set(x.id,x);}};return e;};
 let acts=mk('acts');const W={log:[],focused:null,cls:new Set(),raf:[],now:0};
 const S={performance:{now:()=>W.now},requestAnimationFrame:f=>{W.raf.push(f);return 1;},console,Math,JSON,Object,Array,Number,String,Promise,WeakMap,Map,Set,Date,
  setInterval:f=>{timers.push(f);return timers.length;},clearInterval(){},setTimeout:(f,ms)=>{W.log.push(['timeout',ms]);W.later=f;(W.after=W.after||[]).push([ms,f]);return W.after.length;},clearTimeout(){},
  localStorage:{getItem:k=>o.off&&k==='storyworld.r3958.retry'?'off':null},navigator:{webdriver:false},
  document:{getElementById:id=>els.get(id)||null,createElement:()=>mk('')/* id 는 파일이 넣는다 */,activeElement:null,head:{appendChild(){}},body:{classList:{add:c=>W.cls.add(c),remove:c=>W.cls.delete(c)}},documentElement:{appendChild(){}}}};
 S.window=S;S.document.activeElement=S.document.body;vm.createContext(S);
 vm.runInContext(`var started=true,loading=false,storyScene=null,modal=false,guide=false,layer='STORY',zone='dist01',lastHub='hub',time=100;
 var regionById={hub:{id:'hub',safe:true},dist01:{id:'dist01',title:'가'},hando02:{id:'hando02'},last301:{id:'last301'}};
 var player={hp:777,x:10,y:10},room={id:'dist01',layer:'STORY',enemies:[],engaged:false,finalizing:false};var world={'STORY:dist01':room};
 var calls=[],toasts=[];function toast(t){toasts.push(t);}function maxHP(){return 777;}function blocked(x,y){return x<0;}function clearLine(a,b){return !(a.wall||b.wall);}
 function clearControls(){}function closePanel(){modal=false;}
 var banners=0;function banner(){banners++;}
 async function enterRegion(id,from,o){calls.push([id,from,o||null]);if(!(o&&o.quiet))banner();if(this&&this.failNow)return false;zone=id;loading=false;modal=false;if(o&&o.position){player.x=o.position.x;player.y=o.position.y;}else{player.x=1;player.y=1;}room=world[layer+':'+id]||(world[layer+':'+id]={id,layer,enemies:[]});return true;}
 async function returnHome(){for(const e of room.enemies)if(e.boss&&room.engaged){e.hp=e.maxHp;e.spawnState='hidden';}room.engaged=false;player.hp=maxHP();guide=false;await enterRegion(lastHub,null,{restore:true});toast('기억을 보존하고 쉼터로 돌아왔습니다.',3);}
 function openPanel(html){modal=true;opened(html);}`,S);
 const beat={id:'r450Beat',style:{opacity:'1'}};S.opened=html=>{els.clear();els.set('r450Beat',beat);acts=mk('acts');if(/id="reviveHome"/.test(html)){for(const[i,c]of[['reviveHome','primary'],['deathLoad','']]){const b=mk(i,c);acts.children.push(b);els.set(i,b);}}};
 vm.runInContext(src,S);
 return{S,els,acts:()=>acts,W,tick(k=1){for(let i=0;i<k;i++)for(const f of timers)f();},run:c=>vm.runInContext(c,S),api:S.__STORYWORLD_DEATH_RETRY_R3958__};}
const DEAD='<button id="reviveHome" class="primary">쉼터로 돌아가기</button><button id="deathLoad">저장 지점 불러오기</button>';
const die=w=>{w.run('player.hp=0');w.S.openPanel(DEAD);};
(async()=>{if(src){
// ── 1. 창: 다시 일어나기가 맨 앞의 으뜸 단추, 옛 두 길은 그대로 ──
{const w=makeWorld();w.tick();die(w);eq(w.acts().children.map(b=>b.id),['deathRetryR3958','reviveHome','deathLoad'],'단추 셋, 다시 일어나기가 먼저');
 const b=w.els.get('deathRetryR3958');ok(b&&b.classList.contains('primary')&&!w.els.get('reviveHome').classList.contains('primary'),'으뜸 단추는 하나');ok(b&&/다시 일어나기/.test(b.textContent),'단추 글',b&&b.textContent);
 w.S.openPanel('<h2>메뉴</h2>');eq(w.acts().children.length,0,'다른 창에는 넣지 않는다');
 w.run('player.hp=50');w.S.openPanel(DEAD);ok(!w.els.has('deathRetryR3958'),'살아 있으면 넣지 않는다');}
// ── 2. 안전했던 자리 ──
{const w=makeWorld();w.run("player.x=20;player.y=20");w.tick();w.run("player.x=40;player.y=20;room.enemies=[{id:'a',hp:10,maxHp:10,x:44,y:20,spawnState:'active'}]");w.tick(3);die(w);await w.api.retry();
 const c=w.S.calls;eq(c.length,1,'지역에 한 번만 들어간다');eq(c[0][0],'dist01','쉼터가 아니라 쓰러진 그 지역');eq([c[0][2].position.x,c[0][2].position.y],[20,20],'적이 다가오기 전 자리');ok(c[0][2].restore===true&&c[0][2].noStory===true,'본 이야기를 다시 틀지 않는다',c[0][2]);
 eq(w.S.player.hp,777,'체력은 쉼터로 갈 때와 같다');eq(w.S.room.enemies[0].hp,10,'살아 있던 적은 그대로');ok(!/쉼터|잠에들/.test(w.S.toasts.at(-1)),'마지막 알림이 쉼터 이야기가 아니다',w.S.toasts);
 c.length=0;await w.S.enterRegion('hub',null,{});eq(c[0][0],'hub','그 뒤의 이동은 원래대로');}
{const w=makeWorld();w.run("player.x=20");w.tick();w.run("player.x=30");w.tick();w.run("player.x=60;room.enemies=[{id:'a',hp:9,x:31,y:10,spawnState:'active'}]");w.tick();w.run("room.enemies.push({id:'b',hp:9,x:61,y:10,spawnState:'active'})");w.tick();die(w);w.run("room.enemies[0].x=60");await w.api.retry();eq(w.S.player.x,30,'60 은 지금 적이 있어 건너뛰고 그 앞 자리');}
{const w=makeWorld();w.run("player.x=20");w.tick();w.run("room.enemies=[{id:'a',hp:0,x:20,y:10,spawnState:'active'},{id:'h',hp:5,x:21,y:10,spawnState:'hidden'}]");die(w);await w.api.retry();eq(w.S.player.x,20,'쓰러진 적과 숨은 적은 세지 않는다');}
{const w=makeWorld();w.run("room.enemies=[{id:'a',hp:9,x:11,y:10,spawnState:'active'}]");w.tick(4);die(w);await w.api.retry();ok(w.S.calls[0][0]==='dist01'&&!w.S.calls[0][2].position,'편한 자리가 없었으면 그 지역 들머리',w.S.calls);}
{const w=makeWorld();w.run("player.x=20");w.tick();w.run("room={id:'dist01',layer:'STORY',enemies:[]};world['STORY:dist01']=room;player.x=33");die(w);await w.api.retry();ok(!w.S.calls[0][2].position,'다른 방(새로 연 방)의 자리는 쓰지 않는다',w.S.calls);}
{const w=makeWorld();w.run("player.x=-3");w.tick();die(w);await w.api.retry();ok(!w.S.calls[0][2].position,'막힌 자리는 쓰지 않는다');}
// 게임에서 보고 더한 것: 몹은 보이는 6.5~7.5칸에서 알아챈다(R2680). 그보다 멀면 안전한 자리이고, 벽 너머는 가까워도 못 본다. 쫓아오던 몹은 13칸에서 놓는다
{const w=makeWorld();w.run("player.x=20;room.enemies=[{id:'a',hp:9,x:29,y:10,spawnState:'active'}]");w.tick();die(w);await w.api.retry();eq(w.S.player.x,20,'아홉 칸 밖의 쉬는 적은 괜찮다');}
{const w=makeWorld();w.run("player.x=20;room.enemies=[{id:'a',hp:9,x:27,y:10,spawnState:'active'}]");w.tick();die(w);await w.api.retry();ok(!w.S.calls[0][2].position,'일곱 칸에서 보이는 적이 있으면 안 된다');}
{const w=makeWorld();w.run("player.x=20;room.enemies=[{id:'a',hp:9,x:26,y:10,spawnState:'active',wall:1}]");w.tick();die(w);await w.api.retry();eq(w.S.player.x,20,'벽 너머 여섯 칸은 괜찮다');}
{const w=makeWorld();w.run("player.x=20;room.enemies=[{id:'a',hp:9,x:23,y:10,spawnState:'active',wall:1}]");w.tick();die(w);await w.api.retry();ok(!w.S.calls[0][2].position,'벽 너머라도 세 칸은 안 된다');}
{const w=makeWorld();w.run("player.x=8");w.tick();w.run("player.x=20");w.tick();w.run("room.enemies=[{id:'a',hp:9,x:31,y:10,spawnState:'active'}];window.__STORYWORLD_MOB_RULES_R2680__={mode:()=>'chase'}");die(w);await w.api.retry();eq(w.S.player.x,8,'쫓아오던 적에게서는 더 멀리 떨어진 자리');}
// ── 3. 우두머리 ──
{const w=makeWorld();w.run("player.x=50");w.tick();w.run("room.engaged=true;player.x=70;room.enemies=[{id:'B',boss:true,hp:300,maxHp:9000,x:90,y:10,spawnState:'active'}]");w.tick(5);die(w);await w.api.retry();
 eq(w.S.player.x,50,'우두머리를 부르기 전 자리');eq(w.S.room.enemies[0].hp,9000,'우두머리 체력은 처음부터(깎아 둔 채 이어 싸울 수 없다)');ok(w.S.room.engaged===false,'싸움은 풀린다');ok(/우두머리/.test(w.S.toasts.at(-1)),'우두머리도 되돌아갔다고 알린다',w.S.toasts);}
// ── 4. 넣지 않는 곳 ──
for(const[k,c]of[['성문 수비','zone="hando02";room.id="hando02"'],['지도록 정한 싸움','zone="last301";room.id="last301"'],['되찾아온 방','room.egoVisitId151="x"'],['무한생존','room.survivalR600={}'],['함께하기','window.__STORYWORLD_COOP_SIM_R62__={mode:()=>"host"}'],['영화 모드','window.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:true})}'],['쉼터','zone="hub";room={id:"hub",layer:"STORY",enemies:[]}'],['사몽 단계','room.samongR103={}']]){const w=makeWorld();w.tick();w.run(c);die(w);eq(w.acts().children.map(b=>b.id),['reviveHome','deathLoad'],k+': 원래 창 그대로');ok(w.els.get('reviveHome').classList.contains('primary'),k+': 으뜸 단추 그대로');}
{const w=makeWorld({off:true});w.tick();die(w);eq(w.acts().children.length,2,'끄면 원래 창 그대로');}
// ── 5. 두 번 누르기·실패·이미 살아남 ──
{const w=makeWorld();w.tick();die(w);const a=w.api.retry(),b=w.api.retry();await a;await b;eq(w.S.calls.length,1,'두 번 눌러도 한 번');}
{const w=makeWorld();w.tick();w.run('player.hp=10');eq(await w.api.retry(),false,'살아 있으면 아무 일도 없다');eq(w.S.calls.length,0,'이동도 없다');}
{const w=makeWorld();w.tick();die(w);w.run("var keep=enterRegion;enterRegion=async()=>{throw Error('x')};var broken=enterRegion");await w.api.retry().catch(()=>{});ok(w.run('enterRegion===broken'),'실패해도 이동 함수를 제자리에 돌려놓는다');}
{const w=makeWorld();w.tick();die(w);w.run('loading=true');eq(await w.api.retry(),false,'불러오는 중에는 하지 않는다');ok(w.run('typeof enterRegion')==='function'&&w.S.calls.length===0,'이동 없음');}
}
// ── 5-2. 게임에서 보고 더한 것: 지역 이름을 처음 온 것처럼 다시 띄우지 않고, 멈춘 싸움 자막이 창을 가리지 않는다 ──
{const w=makeWorld();w.tick();die(w);eq(w.els.get('r450Beat').style.opacity,'0','쓰러짐 창 앞의 싸움 자막은 거둔다');await w.api.retry();eq(w.S.banners,0,'같은 자리에서 일어날 때 지역 이름을 띄우지 않는다');await w.S.enterRegion('hub',null,{});eq(w.S.banners,1,'다른 지역으로 갈 때는 예전처럼 띄운다');}
{const w=makeWorld();w.S.openPanel('<h2>메뉴</h2>');eq(w.els.get('r450Beat').style.opacity,'1','다른 창은 자막을 건드리지 않는다');}
// ── 5-3. 감은 눈에서 바로 뜬다: 같은 지역인데 여행 그림(불러오는 창·가림막 R1138)이 스쳐 가지 않는다 ──
const eye=(w,ph)=>{w.S.__STORYWORLD_EYELID_R1091__={state:()=>({phase:ph})};};
{const w=makeWorld();w.tick();eye(w,'shut');die(w);const p=w.api.retry();ok(w.api.rising()===true&&w.W.cls.has('r3958rise'),'일어나는 동안 창과 가림막을 감춘다');await p;ok(w.api.rising(),'가림막이 걷힐 때까지 눈을 감고 있다');
 w.els.set('r1138Curtain',{});const step=()=>{for(const f of w.W.raf.splice(0))f();};step();ok(w.api.rising(),'가림막이 있으면 더 기다린다');w.els.delete('r1138Curtain');step();ok(!w.api.rising()&&!w.W.cls.has('r3958rise'),'걷히면 눈을 뜬다');}
{const w=makeWorld();w.tick();eye(w,'shut');die(w);await w.api.retry();w.els.set('r1138Curtain',{});w.W.now=6000;for(const f of w.W.raf.splice(0))f();ok(!w.api.rising(),'아무리 늦어도 5초 안에는 뜬다');}
{const w=makeWorld();w.tick();eye(w,'shut');die(w);w.run('var go;var slow=enterRegion;enterRegion=async function(...a){loading=true;await new Promise(r=>go=r);return slow.apply(this,a);}');const p=w.api.retry();await null;const late=w.W.after.find(x=>x[0]>=1000&&x[0]<=1500);ok(!!late,'그림을 오래 받으면');if(late){late[1]();ok(!w.W.cls.has('r3958rise'),'불러오는 창을 다시 보여 준다(까만 화면으로 멈춰 있지 않게)');}w.run('go&&go()');await p;}
{const w=makeWorld();w.tick();eye(w,'idle');die(w);const p=w.api.retry();ok(!w.api.rising()&&!w.W.cls.has('r3958rise'),'눈 연출을 껐으면 예전처럼');await p;}
{const w=makeWorld();w.tick();eye(w,'shut');die(w);w.run("enterRegion=async()=>false");await w.api.retry();ok(!w.api.rising()&&!w.W.cls.has('r3958rise'),'못 들어가면 알림 창이 보인다');}
{/* 가림막이 걷히며 같은 그림을 .55초 동안 옅게 지우는 것(R2066)도 눈 뜨는 앞을 스쳐 갔다 */const w=makeWorld();w.tick();eye(w,'shut');die(w);await w.api.retry();for(const f of w.W.raf.splice(0))f();ok(w.W.cls.has('r3958hush'),'옅어지는 여행 그림도 감춘다');const t=w.W.after.filter(x=>x[0]>=700&&x[0]<=1000).at(-1);ok(!!t,'잠깐만');if(t)t[1]();ok(!w.W.cls.has('r3958hush'),'그 뒤로는 다른 이동의 그림을 건드리지 않는다');ok(/r3958hush \.r2066fade/.test(src)&&/:has\(#loadFill\)/.test(src),'감추는 것은 불러오는 창뿐(메뉴는 보인다)');}
{const e=cs('eyelid-r1091.js');ok(/__STORYWORLD_DEATH_RETRY_R3958__\?\.rising/.test(e),'눈꺼풀이 묻는다');}
// ── 6. 한지 창: 바탕색이 번지는 동안 잰 색으로 글자를 칠하지 않는다 ──
{const h=cs('ui-hanji-r1086.js');let anim=true;const attrs=new Map(),T=[];
 const btn={nodeType:1,tagName:'BUTTON',childNodes:[{nodeType:3,nodeValue:'쉼터로 돌아가기'}],getAttribute:k=>attrs.get(k)||null,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)};
 const panel={nodeType:1,querySelectorAll:()=>[btn],getClientRects:()=>[1],parentElement:null};btn.parentElement=panel;
 const cl=new Set(['r1085Ink','r1086Hanji']);const doc={readyState:'complete',documentElement:{classList:{contains:c=>cl.has(c),add:c=>cl.add(c),remove:c=>cl.delete(c)},appendChild(){}},head:{appendChild(){}},getElementById:i=>i==='panel'?panel:i==='uiHanjiR1086'?{}:null,createElement:()=>({style:{}}),addEventListener(){},getAnimations:()=>anim?[{playState:'running',transitionProperty:'background-color',effect:{target:btn}}]:[]};
 const S={console,Date,document:doc,localStorage:{getItem:()=>null},setTimeout:(f,ms)=>{T.push(f);return T.length;},getComputedStyle:e=>e===btn?{color:'rgb(239,230,208)',webkitTextFillColor:'rgb(239,230,208)',backgroundColor:anim?'rgba(0,0,0,0)':'rgb(30,26,24)',backgroundImage:'none'}:{backgroundColor:'rgb(228,218,194)',backgroundImage:'none'}};S.window=S;vm.createContext(S);vm.runInContext(h,S);
 S.__STORYWORLD_UI_HANJI_R1086__.scan();eq(attrs.get('data-r1086fix')||null,null,'번지는 동안에는 칠하지 않는다');
 const later=T.length;anim=false;for(const f of T.splice(0))f();ok(later>0,'끝난 뒤 다시 잰다');eq(attrs.get('data-r1086fix')||null,null,'검은 단추의 밝은 글씨는 그대로');
 // 회귀: 정말 안 읽히는 글씨는 여전히 고친다
 S.getComputedStyle=e=>e===btn?{color:'rgb(40,34,30)',webkitTextFillColor:'rgb(40,34,30)',backgroundColor:'rgb(30,26,24)',backgroundImage:'none'}:{backgroundColor:'rgb(228,218,194)',backgroundImage:'none'};S.__STORYWORLD_UI_HANJI_R1086__.scan();eq(attrs.get('data-r1086fix'),'paper','검은 바탕의 검은 글씨는 한지색으로');
 // 끝나지 않는 움직임이 있어도 끝없이 다시 재지 않는다
 anim=true;attrs.clear();T.length=0;let k=0;S.__STORYWORLD_UI_HANJI_R1086__.scan();while(T.length&&k<200){k++;T.shift()();}ok(k<40,'다시 재기는 몇 번에서 멈춘다',k);}
console.log((bad?'실패 ':'통과 ')+(n-bad)+'/'+n);process.exit(bad?1:0);})();
