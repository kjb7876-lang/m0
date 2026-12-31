// R3910 완료 조건(사용자 2026-12-30 "사몽각성 최대 발동확률 절반으로 낮춰주고 최대 지속시간 2배로 늘려줘 … 연출 aaa급게임으로 개선하면서 사몽각성렉도 줄여줘").
//  각성은 확률이 아니라 'EGO 일곱 번 + 재사용 대기'로 켜지므로 발동 확률 절반 = 켜지는 빈도 절반으로 읽는다.
//  엔진의 awaken·강화 글·저장 상한은 index.html 원문을 그대로 뽑아 쓰고, R62·R169 덧셈은 같은 순서로 흉내 낸다. 그림은 진짜 R571·R572 를 함께 실어 명령 수를 센다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),SRC=path.join(R,'client-source'),FILE='samong-awake-r3910.js';
const html=fs.readFileSync(path.join(R,'runtime-text/index.html'),'utf8'),rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return '';}};
const rows=[];const ok=(n,v,d='')=>rows.push([n,!!v,d]);const near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const FORMS=['hwando','ego','persona','seoha','neon','michaela','lauren','hunter','slayer','gunner'];
const line=re=>{const m=html.match(re);if(!m)throw Error('엔진 원문 못 찾음 '+re);return m[0];};
const AWAKEN=line(/^function awaken\(reason\)\{.*$/m),UPS=line(/\{id:'samongTime'[^}]*\},\{id:'samongCooldown'[^}]*\}/);

function stage(o={}){const store={...(o.store||{})},ops=[],els={},timers=[];
 const C=new Proxy({globalAlpha:1,globalCompositeOperation:'source-over',fillStyle:'',strokeStyle:'',lineWidth:1},{get(t,k){if(k==='scope')return o.scopes?(w,f)=>{o.scopes.push({...w,at:ops.length});return f();}:undefined;if(k in t)return t[k];return(...a)=>{ops.push([String(k),a,t.globalAlpha]);};},set(t,k,v){t[k]=v;return true;}});
 const el=()=>{const c=new Set();return{style:{setProperty(k,v){this[k]=v;}},dataset:{},children:[],attrs:{},textContent:'',className:'',classList:{add:(...x)=>x.forEach(y=>c.add(y)),remove:(...x)=>x.forEach(y=>c.delete(y)),toggle:(x,v)=>{(v===undefined?!c.has(x):v)?c.add(x):c.delete(x);},contains:x=>c.has(x)},appendChild(x){this.children.push(x);return x;},setAttribute(k,v){this.attrs[k]=v;},getAttribute(k){return this.attrs[k]??null;},querySelector:()=>null,remove(){}};};
 const doc={readyState:'complete',documentElement:el(),head:el(),body:el(),hidden:false,createElement:()=>el(),getElementById:i=>i==='awakeHero'||i==='cutin'||i==='stage'?(els[i]??=el()):null,querySelector:()=>null,addEventListener(){}};
 const sb={console,JSON,Set,Map,WeakMap,Object,Array,Number,String,Boolean,Error,Proxy,isFinite,Date,performance:{now:()=>sb.__wall*1000},__wall:0,document:doc,addEventListener(){},matchMedia:()=>({matches:!!o.reduce}),setInterval:f=>{timers.push(f);return timers.length;},clearInterval(){},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}}};
 sb.window=sb;sb.ctx=C;vm.createContext(sb);
 vm.runInContext(`var started=true,modal=false,loading=false,layer='DREAM',zone='z',time=100,zoom=.8,cam={x:0,y:0},W=1280,H=720,shake=0,flash=0,TILE=64,settings={lowFx:false,reducedMotion:${!!o.reducedMotion}},effects=[],delayed=[],e568HeroActionContext=null;
  var ups=${JSON.stringify(o.ranks||{})},aura={dream:${o.dream||0},cool:${o.cool||1}},UPGRADES=[${UPS}],HEROES={hwando:{name:'환도'},seoha:{name:'윤서하'}},room={enemies:[]};
  var player={hero:'${o.hero||'hwando'}',personaHeroR1113:${o.hero==='lauren'&&!!o.persona},x:5,y:5,hp:100,samong:0,samongCD:0,invincible:0,egoCount:7,pending:true,revived:{}};
  var rank=id=>ups[id]||0,maxHP=()=>100,layerKey=()=>layer+':'+zone,shown=[],died=0,ticked=[],hero=0;
  function showAwakening(r){shown.push([r,player.samong]);document.getElementById('awakeHero').textContent='환도 · '+(7+rank('samongTime'))+'초'+(r==='story'?' · 현실의 기억':'');}
  function toast(){}function saveGame(){}function sound(){}function fx(){}function sigil(){}function stopEffects(){}function audit(){}
  ${AWAKEN}
  {const b=awaken;awaken=function(...a){const p=player,w=p.samong,r=b.apply(this,a);if(p===player&&w<=0&&p.samong>0){p.samong+=aura.dream;p.samongCD=Math.max(.22,p.samongCD*aura.cool);}return r;};}
  function hurt(d){if(player.hp<=0)return'ignored';player.hp-=d;if(player.hp<=0){const key=layerKey();if(layer==='DREAM'&&!player.revived[key]&&player.samongCD<=0&&player.samong<=0){player.revived[key]=true;player.hp=50;awaken('crisis');return'revived';}died++;return'dead';}return'hit';}
  function tick(dt){ticked.push(dt);time+=dt;for(const k of ['samong','samongCD','invincible'])player[k]=Math.max(0,player[k]-dt);if(player.pending&&player.samongCD<=0&&player.samong<=0)awaken('seven');}
  function cameraTick(dt){zoom+=(.8-zoom)*.5;}function drawHero(){hero++;}function drawEffect(){}function hitEnemy(e){return true;}
  function project(x,y){return{x:640+(x-player.x)*40,y:380+(y-player.y)*20};}function actorHeight(){return 80;}
  function readyImage(p){return ${o.noart?'null':"{image:{path:p,naturalWidth:2000,naturalHeight:2000,width:2000,height:2000}}"};}function ensureImages(){return Promise.resolve();}function urlFor(p){return p;}`,sb);
 if(o.pre)vm.runInContext(o.pre+';window.StoryPhase1=StoryPhase1;window.__SP=StoryPhase1.CommandScene',sb);
 if(o.pre0)vm.runInContext(o.pre0,sb);
 if(o.coop)sb.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};
 if(o.persona)sb.__STORYWORLD_PERSONA_HERO_R1113__={active:()=>true};if(o.ego)sb.__STORYWORLD_EGO_SOVEREIGN_R1046__={formActive:()=>true};
 for(const f of o.files||[FILE])vm.runInContext(fs.readFileSync(path.join(SRC,f),'utf8'),sb,{filename:f});
 return{sb,ops,store,timers,run:c=>vm.runInContext(c,sb),A:sb.__STORYWORLD_SAMONG_AWAKE_R3910__};}
const attempt=(name,f)=>{try{f();}catch(e){ok(name+' 실행',false,String(e&&e.stack||e).split('\n').slice(0,2).join(' | '));}};

// ---- ① 지속 2배·빈도 절반 ----
attempt('수치',()=>{
 for(const [n,o,D,Cd] of [['강화 없음',{},14,154],['지속만 끝까지',{ranks:{samongTime:4}},22,154],['둘 다 끝까지',{ranks:{samongTime:4,samongCooldown:5}},22,92.4],['지속 한 단계',{ranks:{samongTime:1}},16,154]]){
  const s=stage(o),r=s.run("awaken('seven')");ok(`${n}: 지속 ${D}초·대기 ${Cd}초`,r===true&&near(s.run('player.samong'),D)&&near(s.run('player.samongCD'),Cd),s.run('[player.samong,player.samongCD]').join());}
 const m=stage({ranks:{samongTime:4,samongCooldown:5},dream:7.9,cool:.25});m.run("awaken('seven')");
 ok('오라까지 끝까지: 18.9초 → 37.8초, 끝난 뒤 12초는 쉰다',near(m.run('player.samong'),37.8)&&near(m.run('player.samongCD'),49.8),m.run('[player.samong,player.samongCD]').join());
 const st=stage();st.run("layer='STORY';player.samongCD=30");ok('이야기 각성도 2배(대기 무시는 그대로)',st.run("awaken('story')")===true&&near(st.run('player.samong'),14));
 const no=stage();no.run("layer='STORY'");ok('꿈 층 밖의 일반 각성은 여전히 안 켜짐',no.run("awaken('seven')")===false&&no.run('player.samong')===0);
 const cd=stage();cd.run('player.samongCD=5');ok('대기 중이면 안 켜지고 값도 그대로',cd.run("awaken('seven')")===false&&cd.run('player.samongCD')===5);
 const on=stage();on.run("awaken('seven');player.samong=3;player.samongCD=80");on.run("awaken('seven');awaken('story')");ok('이미 켜져 있으면 다시 늘리지 않음',on.run('player.samong')===3&&on.run('player.samongCD')===80);
 const dbl=stage({files:[FILE,FILE]});dbl.run("awaken('seven')");ok('두 번 실려도 한 번만 2배',near(dbl.run('player.samong'),14));
 const off=stage({store:{'storyworld.r3910.awake':'{"on":false}'}});off.run("awaken('seven')");ok('끄면 예전 값 7초·77초',near(off.run('player.samong'),7)&&near(off.run('player.samongCD'),77));
 const co=stage({coop:true});co.run("var other={hero:'seoha',hp:9,samong:0,samongCD:0,revived:{}},me=player;player=other;awaken('seven');player=me");ok('함께하기에서 다른 사람 각성도 2배, 내 값은 그대로',near(co.run('other.samong'),14)&&co.run('player.samong')===0);
});
attempt('빈도',()=>{
 // EGO 일곱 번을 모으는 데 charge 초 걸린다고 보고 한 시간을 굴려 켜진 횟수를 센다
 const count=(o,charge)=>{const s=stage(o);s.run('player.pending=false');return s.run(`(()=>{let n=0,c=0;for(let t=0;t<3600;t+=.1){for(const k of ['samong','samongCD'])player[k]=Math.max(0,player[k]-.1);if(player.samong<=0&&!player.pending){c+=.1;if(c>=${charge}){player.pending=true;c=0;}}if(player.pending&&player.samongCD<=0&&player.samong<=0&&awaken('seven')){n++;player.pending=false;}}return n;})()`);};
 for(const [n,o,ch] of [['강화 없음',{},20],['둘 다 끝까지',{ranks:{samongTime:4,samongCooldown:5}},10],['오라까지 끝까지',{ranks:{samongTime:4,samongCooldown:5},dream:7.9,cool:.25},6]]){
  const a=count({...o,store:{'storyworld.r3910.awake':'{"on":false}'}},ch),b=count(o,ch);ok(`${n}: 한 시간 ${a}번 → ${b}번(절반 ±8%)`,Math.abs(b/a-.5)<=.08,(b/a).toFixed(3));}
});
// ---- 자동 리뷰(PR #2069)가 찾은 두 가지 ----
attempt('저장·다시 열기 뒤 위기 부활',()=>{
 const EX=line(/^ function exportPlayer\(.*$/m),IM=line(/^ function importPlayer\(.*$/m);
 const game=cd=>{const s=stage();s.run("var MAX=99999,HERO_LEVEL_CAP=100,integer=(v,d=0)=>Number.isFinite(+v)?Math.floor(+v):d,clamp62=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0)),normalized=x=>x||{},state=()=>({}),copy=x=>JSON.parse(JSON.stringify(x));"+EX+"\n"+IM);s.run("player.pending=false;awaken('seven');player.samong=0;player.samongCD="+cd);return s;};
 const reload=(s,cut)=>{const d=JSON.parse(JSON.stringify(s.run('exportPlayer()')));if(cut)cut(d);s.run('player={hero:player.hero,x:5,y:5,hp:100,samong:0,samongCD:0,invincible:0,egoCount:0,pending:false,revived:{}}');s.sb.__d=d;return s.run('importPlayer(player,__d)')===true&&s;},hit=s=>s.run('player.hp=10;hurt(50)');
 ok('저장 전: 남은 대기 76초면 부활',hit(game(76))==='revived');ok('저장 뒤 다시 열어도 남은 대기 76초면 부활',hit(reload(game(76)))==='revived');
 ok('저장 뒤에도 예전 대기가 안 지났으면(78초) 부활하지 않음',hit(reload(game(78)))==='dead');
 ok('이 값이 없는 예전 저장은 예전 규칙 그대로',hit(reload(game(76),d=>{for(const k in d.awakening)if(/R3910/.test(k))delete d.awakening[k];}))==='dead');
 ok('망가진 값은 안전한 숫자로',[NaN,-5,'x',1e9].every(v=>{const s=reload(game(76),d=>{d.awakening.extraR3910=v;}),n=s.run('player.awakeExtraR3910');return Number.isFinite(n)&&n>=0&&n<=200;}));
 const n=stage();n.run("var MAX=99999,integer=(v,d=0)=>Number.isFinite(+v)?Math.floor(+v):d,clamp62=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0)),state=()=>({}),copy=x=>x;"+EX);ok('각성한 적 없으면 저장 모양은 예전과 같음',n.run('Object.keys(exportPlayer().awakening).join()')==='samong,samongCD,ego,egoCD,egoCount,pending');});
attempt('적의 문양',()=>{const s=stage({pre0:"var VFX={crown:'c',clock:'k'},seen=[];function fx(type,x,y,o){seen.push([type,x,o&&o.asset].join());return 5;}"});s.run("player.pending=false;awaken('seven')");
 for(const w of [.2,1.1,1.5]){s.sb.__wall=w;ok('각성 '+w+'초: 보스 경고·소환 문양(시계·왕관)은 그대로 보임',s.run("seen=[];[fx('sigil',9,9,{asset:VFX.clock}),fx('sigil',9,9,{asset:VFX.crown}),fx('sigil',5,5,{asset:VFX.clock}),seen.length].join()")==='5,5,5,3');}});
// 함께하기: player 는 지금 다루는 사람을 가리키는 대리(Proxy)이고 localPlayer 는 진짜 사람이다. 범위 공격은 엔진의 hurtOne 이 사람마다 base.hurt 를 바로 부른다
attempt('함께하기 위기 부활·연출',()=>{const ONE=line(/^ function hurtOne\(.*$/m);
 const co=(mode='host')=>{const s=stage({pre0:`var mode='${mode}',mk=id=>({coopIdR62:id,hero:id==='a'?'hwando':'seoha',x:id==='a'?5:8,y:5,hp:100,samong:0,samongCD:0,invincible:0,egoCount:7,pending:false,revived:{}}),A=mk('a'),B=mk('b'),activeActor=null,real=()=>activeActor||A;
  player=new Proxy({},{get:(_,k)=>k==='__coopFacadeR62'?true:real()[k],set:(_,k,v)=>{real()[k]=v;return true;}});
  function withPlayer(p,f){const o=activeActor;activeActor=p;try{return f();}finally{activeActor=o;}}
  window.__STORYWORLD_COOP_SIM_R62__={mode:()=>mode,localPlayer:()=>A,currentPlayer:real,withPlayer};
  var damageScope=0,base={hurt},lane=p=>p.lane||(p.lane={}),n0=0,sourceToken=()=>++n0,markDead=()=>{},nativeStatusHits=new Map();
  ${ONE}
  hurt=function(v,src){if(damageScope)return base.hurt(v,src);let r;for(const q of src&&src.area?[A,B]:[real()])if(q.hp>0)r=hurtOne(v,src,q);return r;};`});return s;};
 const cd=(s,a,b)=>s.run(`for(const q of [A,B])withPlayer(q,()=>awaken('seven'));A.samong=B.samong=0;A.samongCD=${a};B.samongCD=${b};A.hp=B.hp=10;hurt(50,{area:true});[A.hp>0,B.hp>0,A.samongCD,B.samong>0].join()`);
 let r=cd(co(),120,76);ok('범위 공격: 예전 대기가 지난 사람만 부활(남은 76초), 안 지난 사람(120초)은 그대로',r==='false,true,120,true',r);
 r=cd(co(),76,120);ok('범위 공격: 거꾸로도 사람마다 제 값으로',/^true,false/.test(r),r);r=cd(co(),76,76);ok('범위 공격: 둘 다 지났으면 둘 다 부활',/^true,true/.test(r),r);
 {const s=co();s.run("withPlayer(B,()=>awaken('seven'));B.samong=0;B.samongCD=76;hurt(5,{area:true})");ok('죽지 않은 범위 피격은 남은 대기를 건드리지 않음',s.run('B.samongCD')===76&&s.run('B.hp')===95);}
 const S=s=>s.run('__STORYWORLD_SAMONG_AWAKE_R3910__.inspect()').stats,on=s=>s.sb.document.documentElement.classList.contains('r3910-on');
 {const s=co();s.run("awaken('seven')");ok('방장: 내 영웅이 각성하면 새 연출이 시작',S(s).shows===1&&on(s));s.sb.__wall=1;s.run('tick(.016)');ok('방장: 다음 장면에도 이어지고 물결이 한 번 터짐',on(s)&&S(s).bursts===1);s.run('A.samong=0;tick(.016)');ok('방장: 끝나면 걷힘',!on(s));}
 {const s=co();s.run("withPlayer(B,()=>awaken('seven'));tick(.016)");ok('다른 사람이 각성해도 내 화면 겹은 안 켜짐',S(s).shows===0&&!on(s));}
 {const s=co('guest');s.run('tick(.016);A.samong=14;tick(.016)');ok('손님: 방장이 보내 준 값으로 각성이 시작되면 물결까지 나옴',on(s)&&S(s).bursts===1&&S(s).shows===1,JSON.stringify(S(s)));s.run('for(let i=0;i<20;i++)tick(.016)');ok('손님: 물결은 한 번만',S(s).bursts===1);}
 {const s=co('guest');s.run('B.samong=14;tick(.016)');ok('손님: 남의 각성에는 내 화면 겹이 안 켜짐',!on(s));}
});
attempt('위기 부활',()=>{
 const s=stage();s.run("awaken('seven');player.pending=false;player.samong=0;player.samongCD=78");ok('예전이라면 아직 대기(77초 안): 부활 없음',s.run('hurt(999)')==='dead');
 const t=stage();t.run("awaken('seven');player.pending=false;player.samong=0;player.samongCD=76");const r=t.run('hurt(999)');ok('예전 대기가 지났으면 예전처럼 부활하고 각성(더 자주 죽지 않게)',r==='revived'&&t.run('died')===0&&near(t.run('player.samong'),14),r);
 const u=stage();u.run("awaken('seven');player.pending=false;player.samong=0;player.samongCD=40");u.run('hurt(10)');ok('죽지 않은 피격은 남은 대기를 건드리지 않음',u.run('player.samongCD')===40&&u.run('player.samong')===0);
 u.run("player.pending=true;tick(.1)");ok('부활용 옛 대기로 일곱 번 각성이 앞당겨지지 않음',u.run('player.samong')===0);
});
attempt('글',()=>{const s=stage({ranks:{samongTime:2}});const T=id=>s.run(`UPGRADES.find(u=>u.id==='${id}').text`);
 ok('지속 강화 글: +2초·기본 14초·최대 22초',/\+2초/.test(T('samongTime'))&&/14초/.test(T('samongTime'))&&/22초/.test(T('samongTime')),T('samongTime'));
 ok('대기 강화 글: 154초·92.4초',/154초/.test(T('samongCooldown'))&&/92\.4초/.test(T('samongCooldown')),T('samongCooldown'));
 s.run("awaken('seven')");ok('각성 이름표에 실제 초(18초)',/18초/.test(s.run("document.getElementById('awakeHero').textContent")),s.run("document.getElementById('awakeHero').textContent"));
 ok('R177 수치판이 새 값을 읽음',/SAMONG_AWAKE_R3910__/.test(rd(path.join(SRC,'samong-hud-r177.js')))&&near(s.A.seconds(),18)&&near(s.A.wait(),154));
 const off=stage({store:{'storyworld.r3910.awake':'{"on":false}'}});ok('끄면 강화 글도 예전 그대로',/기본 7초/.test(off.run("UPGRADES[0].text")));
 ok('경계의 안개 오라 글도 2배(16 × 단계)',/증가량 16 × 단계 \/ \(단계 \+ 20\)초/.test(html));});
attempt('저장',()=>{const ex=html.match(/samong:clamp62\(p\?\.samong,0,(\d+)\),samongCD:clamp62\(p\?\.samongCD,0,(\d+)\)/),im=html.match(/\['samong',(\d+)\],\['samongCD',(\d+)\]/),va=html.match(/out\.samongCD=clamp\(finite\(p\.samongCD\),0,(\d+)\)/);
 ok('저장·불러오기·검사 상한이 38초·154초를 자르지 않음',ex&&im&&va&&+ex[1]>=38&&+ex[2]>=154&&+im[1]>=38&&+im[2]>=154&&+va[1]>=154,[ex,im,va].map(m=>m&&m.slice(1).join('/')).join(' '));});

// ---- ② 연출 ----
attempt('연출',()=>{const s=stage(),P=s.A.pure,R2=s.A.RULES;
 ok('형상 열 가지 모두 불꽃·물결 시트가 있음',FORMS.every(f=>['aura','burst'].every(k=>fs.existsSync(path.join(R,'runtime-text/assets/r3910',`${k}-${f}.webp`)))&&s.A.forms.includes(f)));
 const slow=[];for(let t=-.2;t<3;t+=.01)slow.push(P.slow(t));ok('느려짐은 켜는 순간에만(1.1초 안), .1 아래로 멈추지 않고 되돌아옴',P.slow(-.1)===1&&P.slow(0)<.3&&Math.min(...slow)>=.1&&P.slow(1.1)===1&&P.slow(NaN)===1);
 let lost=0;for(let t=0;t<1.2;t+=.001)lost+=(1-P.slow(t))*.001;ok('조작을 빼앗는 시간 합계 .9초 아래',lost>.3&&lost<.9,lost.toFixed(2));
 let j=0,z0=P.zoom(-1);for(let t=0;t<3;t+=1/60){const z=P.zoom(t);if(z<z0-.001&&t<R2.hit)j++;z0=z;}ok('카메라: 터질 때까지 천천히 다가가고 끝나면 제자리(최대 1.2배)',j===0&&P.zoom(3)===1&&P.zoom(R2.hit-.01)>1.03&&P.zoom(R2.hit+.03)<=1.2&&P.zoom(NaN)===1);
 ok('컷(R1244)의 임팩트 장면과 물결이 같은 순간(±.08초)',Math.abs(R2.hit-1.6*.58)<=.08,R2.hit);
 const lv=[14,10,3,1,.3,0].map(P.level);ok('유지 동안 1, 마지막 1초에 사그라듦, 0 에서 0',lv[0]===1&&lv[2]===1&&lv[4]<.6&&lv[4]>0&&lv[5]===0,lv.join());
 ok('마지막 3초만 맥박',P.pulse(10)===0&&P.pulse(3.2)===0&&[2.9,2,1,.5].some(x=>P.pulse(x)>.3)&&P.pulse(0)===0);
 const form=(o)=>stage(o).A.form();ok('형상 가르기: 환도·EGO·페르소나·라우렌',form({})==='hwando'&&form({ego:true})==='ego'&&form({hero:'lauren',persona:true})==='persona'&&form({hero:'lauren'})==='lauren');
 // 실제 느려짐
 const run=o=>{const q=stage(o);q.run("ticked.length=0;player.pending=false;awaken('seven')");q.sb.__wall+=.02;q.run('tick(1/60)');return q.run('ticked[0]')*60;};
 ok('켜는 순간 게임이 느려짐',run({})<.35,run({}));ok('움직임 줄이기면 느려지지 않음',near(run({reducedMotion:true}),1));ok('함께하기에서는 느려지지 않음',near(run({coop:true}),1));
 const z=stage();z.run("player.pending=false;awaken('seven')");for(let i=0;i<200;i++){z.sb.__wall+=1/60;z.run('cameraTick(1/60)');}ok('카메라 배율이 쌓이지 않고 원래 값으로',near(z.run('zoom'),.8,1e-6),z.run('zoom'));
 const f=stage();f.run("player.pending=false;awaken('seven')");f.sb.__wall=.02;f.run('cameraTick(1/60)');f.run("room={enemies:[]};player.samong=0;tick(1/60)");f.sb.__wall=5;f.run('cameraTick(1/60);cameraTick(1/60)');ok('각성이 갑자기 끊겨도(이동·쓰러짐) 배율·속도 되돌아옴',near(f.run('zoom'),.8,.02)&&near(f.run('(ticked.length=0,tick(1/60),ticked[0])')*60,1));
});
// ---- ③ 명령 수: 코드로 그린 도형 대신 시트 ----
attempt('명령 수',()=>{const files=['samong-surge-r571.js','samong-theme-r572.js',FILE],n=(s,k)=>s.ops.filter(o=>k.includes(o[0])).length;
 for(const hero of ['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner']){const s=stage({hero,files});s.run("player.pending=false;awaken('seven');time+=2");s.sb.__wall=3;
  s.run("for(let i=0;i<24;i++){e568HeroActionContext={kind:'skill'};hitEnemy({id:'e'+i,x:i,y:3,hp:5},5,{storyWER:true});}e568HeroActionContext=null;time+=.05;1");
  s.run("window.__STORYWORLD_SAMONG_THEME_R572__.theme(player.hero).draw=()=>{}");/* 몸 둘레 문양은 게임에서 이미 Dots 시트(R590·R562~R564·R1153) */
  s.ops.length=0;s.run('drawHero()');const sh=n(s,['fill','stroke','fillRect','arc']),im=n(s,['drawImage']);ok(`${hero}: 도형 0개·그림 10장 이하(적중 24번 뒤)`,sh===0&&im>=3&&im<=10,`도형 ${sh} 그림 ${im}`);}
 const q=stage({files,noart:true});q.run("player.pending=false;awaken('seven');time+=2");q.sb.__wall=3;q.ops.length=0;q.run('drawHero()');ok('시트가 아직 안 왔으면 예전 오라로(빈 화면 없음)',n(q,['fill'])>5);
 const d=stage({files});d.run('drawHero()');ok('각성이 아닐 때는 아무것도 안 그림',n(d,['fill','stroke','drawImage'])===0,d.ops.length);
 const b=stage({files});b.run("player.pending=false;awaken('seven');time+=2");b.sb.__wall=3;b.ops.length=0;b.run('drawHero()');ok('몸 앞 불꽃의 몸 자리 알파 .3 아래(R1369)',b.A.RULES.front*.24<=.3&&b.ops.filter(o=>o[0]==='drawImage').every(o=>o[2]>0&&o[2]<=1));
 const x=stage({files:['samong-surge-r571.js',FILE]});x.run("player.pending=false;awaken('seven');player.hp=0");x.ops.length=0;x.run('drawHero()');ok('쓰러지면 오라 없음',n(x,['fill','drawImage'])===0);
});
// ---- 또렷함: 첫 촬영에서 R1369 가 몸 뒤 불꽃까지 '몸 위 겹침'으로 보고 .3 아래로 눌러 각성이 거의 안 보였다 ----
attempt('또렷함',()=>{const files=['samong-surge-r571.js','samong-theme-r572.js',FILE];
 const at=(o,wall,go='')=>{const sc=[],s=stage({files,scopes:sc,...o});s.run("player.pending=false;awaken('seven');time+=.5");s.sb.__wall=wall;if(go)s.run(go);sc.length=0;s.ops.length=0;s.run('drawHero()');return{s,sc:sc.filter(w=>/^r3910:/.test(w.id)),of:id=>{const w=sc.find(x=>x.id==='r3910:'+id);return w?{w,al:s.ops.slice(w.at).find(o=>o[0]==='drawImage')?.[2]}:null;}};};
 for(const hero of ['hwando','slayer']){const m=at({hero},4),b=m.of('back'),f=m.of('front');
  ok(`${hero}: 몸 뒤 불꽃은 몸 위 겹침 규칙에서 빼고 .55~.75`,b?.w.r1369edge===true&&b.al>=.55&&b.al<=.75,b&&b.al);
  ok(`${hero}: 몸 앞 불꽃은 규칙(.3)에 그대로 맡김`,f&&!f.w.r1369edge);}
 const I=at({},.95+.06);for(const id of ['ring','burst','emblem']){const g=I.of(id);ok('임팩트: '+id+' 이 몸 뒤에서 또렷하게',g?.w.r1369edge===true&&g.al>=.6,g&&g.al);}
 // 3D 영웅은 몸 패스(층 2, 순서 -12~-9)에 그려져, 기록 순서로 '뒤'인 이펙트도 이펙트 패스(층 3)라 영웅을 통째로 덮었다
 const lay=o=>{const s=stage({files:[FILE],pre:"var StoryPhase1={CommandScene:class{applySpatialPolicy(row,c){row.mesh.layers.set(3);row.mesh.renderOrder=c.order;return 7;}}}"});const row={mesh:{layers:{m:0,set(v){this.m=v;}},renderOrder:0,material:{}}};const r=new s.sb.__SP().applySpatialPolicy(row,{owner:o,order:222});return[row.mesh.layers.m,row.mesh.renderOrder,r];};
 for(const id of ['ring','burst','emblem','back']){const w=(I.of(id)||{}).w,l=w?lay(w):[];ok(`${id}: 영웅·몹 몸보다 먼저 그려 몸을 덮지 않음`,l[0]===2&&l[1]<-12&&l[2]===7,l.join());}
 {const l=lay(at({},4).of('front').w),m=lay({id:'r101:aura-back:hero'});ok('몸 앞 불꽃과 남의 이펙트 자리는 그대로',l[0]===3&&l[1]===222&&m[0]===3&&m[1]===222);}
 // 끝나는 고리는 몸 밑에 깔려 서하의 얼음 바닥 같은 큰 바닥 기술에 통째로 묻혔다 → 앞쪽 반원만 이펙트 층에 그린다(발보다 아래라 몸은 덮지 않음)
 {const e=at({},4,'player.samong=.3'),d=e.s,sc=e.sc.map(w=>w.id),w=e.of('ringfront')?.w,D=w?d.ops.slice(w.at).find(o=>o[0]==='drawImage')[1]:null,foot=380;
  ok('끝나는 고리: 앞쪽 반원은 이펙트 층에, 발 자리보다 아래에만',w&&!w.r3910behind&&D&&D[6]>=foot-1&&D[8]>8&&D[5]<640&&D[5]+D[7]>640,D&&D.slice(1).map(v=>+v.toFixed?.(1)).join());
  ok('끝나기 .42초 전까지는 앞쪽 반원이 없음',!at({},4,'player.samong=.6').of('ringfront')&&sc.includes('r3910:ring'));}
 ok('임팩트 문양은 1초 안에 사라짐',!at({},2.1).of('emblem'));
 const user=l=>at({},4,`window.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>${l}}`).of('back').al;ok('이펙트 불투명도 슬라이더를 따름(.2 → 약 3분의 1, 1 이어도 .8 까지)',user(.2)<.25&&user(1)<=.8&&user(1)>=user(.666),[user(.2),user(.666),user(1)].join());
 ok('눈 컷이 끝날 때 영웅을 가리던 화면 고정 문양(R1244 sig)은 각성에서만 숨김',/html\.r3910-cut #r1244Cine\[data-mode="awake"\] \.r1244sig\{display:none/.test(rd(path.join(SRC,FILE))));
 ok('페르소나 각성의 옛 월식 막(R1174)도 같은 순간 겹쳐 영웅을 검게 덮었다 → 각성 컷 동안 숨김',/html\.r3910-cut #r1174Awake\{display:none/.test(rd(path.join(SRC,FILE))));
});
// ---- 터지는 순간 영웅 둘레 비우기(1차 심사 8.34: 쓰러지는 몹의 검은 그림자와 남은 피해 숫자가 환도를 덮었다) ----
attempt('비우기',()=>{const c=stage().A.pure.clear,H=stage().A.RULES.hit;
 ok('쓰러지는 몹은 터지는 .6초 동안 영웅 둘레 1.6칸 안에서만 .3 아래로',[0,1,1.6].every(d=>c(H+.05,d)<=.3&&c(H+.55,d)<=.3)&&c(H+.2,2.8)===1,[c(H+.05,0),c(H+.55,1.6),c(H+.2,2.8)].join());
 ok('컷 처음과 터진 뒤 1초에는 그대로, 이상한 값도 그대로',c(0,0)===1&&c(H+1,0)===1&&c(-1,0)===1&&c(NaN,0)===1&&c(H+.2,NaN)===1);
 let j=0,p=c(0,0);for(let t=0;t<3;t+=1/60){const v=c(t,0);j=Math.max(j,Math.abs(v-p));p=v;}ok('갑자기 꺼지거나 켜지지 않음(한 장면 .25 아래)',j<.25,j.toFixed(2));
 const boot="ctx.commands=[];var alphaOf=e=>{ctx.commands=[{kind:'image',owner:{kind:'hero'},style:{globalAlpha:1}}];drawEnemy(e);return ctx.commands.map(c=>c.style.globalAlpha).join();};";
 const mk=(o={},wall=1.1)=>{const s=stage({pre0:"function drawEnemy(e){ctx.commands.push({kind:'image',owner:{kind:'enemy'},style:{globalAlpha:.8}});return 5;}",...o});s.run(boot);s.run("player.pending=false;awaken('seven')");s.sb.__wall=wall;return s;};
 const s=mk(),near0=s.run('alphaOf({x:5.5,y:5,hp:0})').split(',').map(Number);ok('쓰러지는 가까운 몹만 옅게, 앞서 그린 영웅은 그대로',near0[0]===1&&near0[1]<.25,near0.join());
 ok('살아 있는 몹·먼 몹·보스는 그대로',s.run('alphaOf({x:5.5,y:5,hp:3})')==='1,0.8'&&s.run('alphaOf({x:9,y:5,hp:0})')==='1,0.8'&&s.run('alphaOf({x:5.5,y:5,hp:0,boss:true})')==='1,0.8');
 // 엔진은 죽음 효과만 drawEffect 를 거치지 않고 깊이 줄에서 drawBurnDeath3 로 바로 그린다
 {const put="{ctx.commands.push({kind:'image',owner:{kind:'scene'},style:{globalAlpha:.8}});}",d=mk({pre0:`function drawEnemy(e){return 5;}function drawBurnDeath3(e)${put}function draw(){drawBurnDeath3(window.__row);return 9;}function drawEffect(e)${put}`}),q=(f,e)=>d.run(`ctx.commands=[],${f}(${JSON.stringify(e)}),ctx.commands[0].style.globalAlpha`),D='enemyBurnDeath';
  // 게임에서는 다른 파일(R1590·R981 등)이 켜진 뒤에도 죽음 그리기를 바꿔 끼운다 → 그 뒤에도 옅어지고, 그리기가 끝나면 남의 것을 그대로 돌려놓아야 한다
  const late=e=>d.run(`ctx.commands=[];drawBurnDeath3=window.__late=function(e)${put};window.__row=${JSON.stringify(e)};draw();[ctx.commands[0].style.globalAlpha,drawBurnDeath3===window.__late].join()`);
  ok('목록에서 빠진 뒤 죽음 효과로 그려지는 몹도 옅게(나중에 바꿔 끼운 그리기 포함)',late({type:D,x:5.5,y:5}).split(',')[0]<.25&&late({type:D,x:5.5,y:5}).endsWith('true'),late({type:D,x:5.5,y:5}));
  ok('먼 몹·보스·중간보스의 죽음은 그대로',late({type:D,x:9,y:5})==='0.8,true'&&late({type:D,x:5.5,y:5,boss:true})==='0.8,true'&&late({type:D,x:5.5,y:5,midboss:true})==='0.8,true');
  ok('그리기가 도중에 죽어도 남의 것은 돌려놓음',d.run("drawBurnDeath3=window.__late=()=>{throw Error('x')};try{draw()}catch(_){};drawBurnDeath3===window.__late"));
  ok('터지는 동안 새로 뜬 가까운 피해 숫자도 옅게, 먼 숫자·다른 효과는 그대로',q('drawEffect',{type:'text',x:5.5,y:5})<.25&&q('drawEffect',{type:'text',x:9,y:5})===.8&&q('drawEffect',{type:'burst',x:5.5,y:5})===.8);
  d.sb.__wall=2.5;ok('비우기가 끝나면 모두 원래대로',late({type:D,x:5.5,y:5})==='0.8,true'&&q('drawEffect',{type:'text',x:5.5,y:5})===.8);}
 {const g=(wall,o={id:'r2703-ground',kind:'projectile'})=>{const d=mk({pre:"var StoryPhase1={CommandScene:class{applySpatialPolicy(row,c){row.mesh.layers.set(3);row.mesh.renderOrder=c.order;return 7;}}}"},wall),row={mesh:{layers:{m:0,set(v){this.m=v;}},renderOrder:0,material:{opacity:.6}}};new d.sb.__SP().applySpatialPolicy(row,{owner:o,order:222});return[row.mesh.layers.m,row.mesh.renderOrder,row.mesh.material.opacity];},i=g(1.1),l=g(2.5),x=g(1.1,{id:'r3200-other',kind:'projectile'});
  ok('터지는 동안 땅에 깔린 몹 공격 예고는 지우지 않고(절반쯤 남김) 영웅 발밑으로(물결 고리보다는 위)',i[0]===2&&i[1]<-12&&i[1]>-13.4&&i[2]>=.24&&i[2]<=.33,i.join());
  ok('그 뒤의 예고·다른 투사체 자리는 그대로',l[0]===3&&l[1]===222&&l[2]===.6&&x[0]===3&&x[1]===222&&x[2]===.6,[...l,...x].join());}
 ok('그리기 되돌림값은 그대로',s.run('ctx.commands=[],drawEnemy({x:5,y:5,hp:0})')===5);
 ok('유지 동안에는 그대로',mk({},4).run('alphaOf({x:5.5,y:5,hp:0})')==='1,0.8');ok('끄면 그대로',mk({store:{'storyworld.r3910.awake':'{"on":false}'}}).run('alphaOf({x:5.5,y:5,hp:0})')==='1,0.8');
 const t=stage();t.run("player.pending=false;effects=[{type:'text',x:5.4,y:5,age:.2,life:.75},{type:'text',x:12,y:5,age:.2,life:.75},{type:'burst',x:5,y:5,age:.2,life:.75}];awaken('seven')");t.sb.__wall=.05;t.run('tick(1/60)');
 const L=t.run("effects.map(e=>e.life-e.age).join()").split(',').map(Number);ok('컷이 시작되면 영웅 둘레의 남은 피해 숫자만 곧 사라짐',L[0]>0&&L[0]<=.12&&near(L[1],.55)&&near(L[2],.55),L.join());
 t.run("effects=[{type:'text',x:5.4,y:5,age:0,life:.75}]");t.sb.__wall=3;t.run('tick(1/60)');ok('유지 동안의 피해 숫자는 그대로',near(t.run('effects[0].life'),.75));
 ok('각성 컷 동안 지역 제목을 숨김',/html\.r3910-cut #banner\{[^}]*(?:opacity:0|visibility:hidden)/.test(rd(path.join(SRC,FILE))));
});
// ---- 보호막을 두른 채 각성해도 몸이 남는다(R1264 가 '가장 큰 영웅 그림'을 몸으로 기억해, 보호막 돔이 헌터 몸 자리를 차지했다) ----
attempt('몸 붙들기',()=>{const vm=require('vm'),run=(over,{size=[60,80],domes=true}={})=>{const sb={window:{addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete'},ctx:{commands:[]},time:1,player:{hero:'hunter',x:0,y:0,attackAnim:.2,skillAnim:0,ultimateAnim:0},project:(x,y)=>({x:x*64,y:y*64}),heroPaths:()=>[],ensureImages:()=>Promise.resolve(),body:'',Promise,Number,Object,Array,JSON,Math,String,Set,Date};
  const quad=(w,h)=>[[0,0],[w,0],[w,h],[0,h]],put=(p,w,h,al)=>sb.ctx.commands.push({kind:'image',owner:{kind:'hero'},sourcePath:p,image:{src:p},sourceRect:[0,0,10,10],imageSize:[10,10],points:quad(w,h),style:{globalAlpha:al}});
  sb.drawHero=()=>{if(domes)put(over,96,96,.26);put(sb.body,...size,1);};vm.createContext(sb);vm.runInContext(rd(path.join(SRC,'hero-art-hold-r1264.js')),sb);
  sb.body='assets/r143/walk/hunter/attack-l.webp';sb.drawHero();sb.time=1.4;sb.player.attackAnim=0;sb.player.ultimateAnim=1;sb.body='assets/r130/hunter/g-nw.webp';sb.ctx.commands=[];sb.drawHero();return sb.ctx.commands.map(c=>c.sourcePath);};
 for(const d of ['assets/r1027/barrier.webp','assets/r438/fx/hero-barrier.webp','assets/vfx/barrier-sigil.webp','assets/r1139/ego/shield.webp','assets/vfx/generated/v300/cross-seal.webp']){const got=run(d);ok('각성 순간 몸 자리에 몸 그림이 남음: '+d,got[0]===d&&got[1]==='assets/r143/walk/hunter/attack-l.webp',got.join(' / '));}
 ok('보호막이 없을 때는 예전 그대로 지금 몸으로 바꿈',run('x',{domes:false})[0]==='assets/r143/walk/hunter/attack-l.webp');
 const seed=[...rd(path.join(SRC,'hero-art-hold-r1264.js')).matchAll(/assets\/[\w\/.\-]+\.webp/g)].map(m=>m[0]),m=/const NOT_BODY=(\/.*\/i);/.exec(rd(path.join(SRC,'hero-art-hold-r1264.js')));ok('몸 그림 목록은 하나도 거르지 않음',!!m&&seed.length>50&&!seed.some(p=>eval(m[1]).test(p)),m?.[1]);});
// ---- R3912(사용자 2026-12-31 "헌터 사몽각성때 멋없는 파이어볼그림나오는거 이런류 모든영웅사몽각성에서 삭제해줘 사몽각성씬은 간지나는것만 연출되도록해줘") ----
//  파이어볼 = R1244 눈 컷이 열리기 직전 화면을 가로지르던 '베기' 시트(열 형상 모두). 같은 종류 둘: 각성 중 떠오르던 R1033 초상 띠, 영웅 노바 자리의 흐린 코드 십자(R343).
attempt('겉도는 그림 빼기',()=>{const css=s=>s.sb.document.head.children.map(e=>e.textContent).join('\n'),rule=(c,sel)=>(c.split('}').find(r=>r.split('{')[0].split(',').some(x=>x.trim()===sel))||'').split('{')[1]||'';
 const s=stage(),c=css(s),root=s.sb.document.documentElement.classList;
 ok('각성 전에 이미 준비(첫 장면부터 안 보이게)',root.contains('r3910-skin')&&c.length>0);
 ok('눈 컷의 날아가는 그림을 어느 형상·어느 컷에서도 안 그림',/display:none!important/.test(rule(c,'html.r3910-skin #r1244Cine .r1244slash')));
 ok('각성 동안 떠오르는 초상 띠를 안 띄움(평소 패시브는 그대로)',/display:none!important/.test(rule(c,'html.r3910-on #r1033Cutin'))&&!/r3910-skin[^{]*#r1033Cutin/.test(c));
 const kf=n=>{const i=c.indexOf('@keyframes '+n+'{');if(i<0)return'';let d=0,j=c.indexOf('{',i);const a=j;for(;j<c.length;j++){if(c[j]==='{')d++;if(c[j]==='}'&&!--d)break;}return c.slice(a+1,j);};
 for(const [mode,name,dur] of [['awake','r3912SlitA',1.6],['passive','r3912SlitP',1.1]]){const r=rule(c,`html.r3910-skin #r1244Cine.on[data-mode="${mode}"][data-lite="0"] .r1244slit`),k=kf(name);
  ok(`${mode}: 빈자리 없이 켜지는 첫 장면부터 칼금이 그어짐`,r.includes(name)&&new RegExp('\\b'+String(dur).replace('.','\\.')+'s').test(r)&&/^0%\{[^}]*scaleY\(\.0[1-9]/.test(k),k.slice(0,120));
  const full=+(k.match(/(\d+)%\{[^}]*scaleY\(1\)/)||[])[1];ok(`${mode}: .4초 안에 눈이 다 열림`,full>0&&full/100*dur<=.4,full);
  ok(`${mode}: 끝나면 확실히 닫힘`,/100%\{[^}]*scaleY\(0\)[^}]*visibility:hidden/.test(k));}
 const gone=+(kf('r3912SlitA').match(/(\d+)%\{[^}]*scaleY\(\.02\)/)||[])[1];ok('눈이 닫히는 때와 물결이 솟는 때가 맞물림(±.1초)',Math.abs(gone/100*1.6-s.A.RULES.hit)<=.1,gone);
 const off=stage({store:{'storyworld.r3910.awake':'{"on":false}'}});ok('끄면 예전 컷 그대로',!off.sb.document.documentElement.classList.contains('r3910-skin'));
 const flip=stage();flip.A.set(false);const a=flip.sb.document.documentElement.classList.contains('r3910-skin');flip.A.set(true);ok('설정을 껐다 켜면 바로 따라감',!a&&flip.sb.document.documentElement.classList.contains('r3910-skin'));
 // 글: 왼쪽이 내려온 컷(기울기 음수)은 글이 눈 그림 위에 얹혔다 → 올라간 쪽(오른쪽) 아래로
 const T={};for(const m of rd(path.join(SRC,'cinema-cutin-r1244.js')).matchAll(/^ (\w+):\{eye:.*?tilt:(-?\d+)/gm))T[m[1]]=+m[2];
 ok('각성 글이 눈 그림에 얹히지 않음: 기울기 음수 형상만 오른쪽',Object.keys(T).length===10&&Object.entries(T).every(([f,t])=>(t<0)===/right:/.test(rule(c,`html.r3910-skin #r1244Cine[data-mode="awake"][data-form="${f}"] .r1244plate`))),JSON.stringify(T));
});
// 심사 권고: 환도의 회색 빛은 눈이 벌어지기 시작하면 바로 가는 날이 됨(벌어지는 동안 관처럼 두꺼우면 안 됨), 기억사수 글은 더 오른쪽
attempt('환도 칼날·기억사수 글',()=>{const t=rd(path.join(SRC,'samong-awake-r3910.js'));
 for(const k of ['A','P']){const o=JSON.parse(new RegExp(`slitKf\\('r3912Slit${k}',(\\[[^\\]]+\\])`).exec(t)[1]),b=new RegExp(`r3912Slit${k}Blade\\{0%,(\\d+)%\\{transform:scaleY\\((\\d+)\\)\\}(\\d+)%,100%\\{transform:scaleY\\(1\\)`).exec(t);
  ok(`${k}: 그어지는 동안 굵고 벌어지기 시작하면 가는 날`,!!b&&+b[1]>=o[0]&&+b[2]>=6&&+b[3]<=o[1]+1&&+b[3]<o[2]);}
 ok('기억사수 글은 다른 형상보다 오른쪽',+/data-form="gunner"\] \.r1244plate\{right:([\d.]+)vw/.exec(t)[1]<6);
});
// 소환된 슬레이어의 갈라지는 땅(R108 fissure)이 여러 겹 더해져 각성 화면을 하얗게 덮던 것(EGO 각성 촬영에서 확인)
attempt('갈라진 땅의 하얀 덩어리',()=>{const eden=rd(path.join(SRC,'fx-eden-r108.js')),src=/PRE\.fissure=([\s\S]*?return true;\});/.exec(eden)?.[1]||/PRE\.fissure=([\s\S]*?\n return true;\});?/.exec(eden)[1].replace(/;$/,'');
 const run=live=>{const L=[],ctxs={window:{__STORYWORLD_SAMONG_AWAKE_R3910__:live==null?undefined:{live:()=>live}},ready:()=>true,NEED:{},heroOf:()=>({}),tierK:()=>1,screenAngle:a=>a,rnd:()=>.5,P:(x,y)=>({x,y}),smooth:v=>Math.max(0,Math.min(1,v)),S(){},lowFx:()=>false,reduced:()=>false,clipU:(n,v,x,y,h,o)=>{L.push(o.alpha);return true;},Math};
  const f=vm.runInNewContext('('+src+')',ctxs);const r=f({n:9,step:.075,t:.7,a:0,x:0,y:0,seed:1},.4,80);return{r,sum:L.reduce((a,b)=>a+b,0),max:Math.max(...L),n:L.length};};
 const off=run(false),none=run(null),on=run(true);
 ok('각성이 아니면 예전 그대로',off.r===true&&off.sum>9&&off.sum===none.sum);
 ok('각성 중에는 더해지는 밝기가 절반 아래',on.r===true&&on.sum<off.sum*.5&&on.max<=.5);
 ok('각성 중에도 갈라진 땅은 보임',on.n>=9&&on.max>=.3);
});
attempt('노바 십자',()=>{const eden=rd(path.join(SRC,'fx-eden-r108.js')),d2s=rd(path.join(SRC,'fx-d2s-r106.js'));
 for(const hero of ['hunter','neon','hwando']){const s=stage({hero});s.run("player.pending=false;awaken('seven')");s.sb.__wall=3;s.ops.length=0;
  ok(`${hero}: 각성 중 노바는 그 영웅의 물결 고리 시트로`,s.A.nova({hero,x:5,y:5},.2,80)===true&&s.ops.filter(o=>o[0]==='drawImage').length===1&&s.ops.every(o=>!['fill','stroke','arc'].includes(o[0])));
  s.ops.length=0;ok(`${hero}: 고리가 끝난 뒤·잘못된 때에도 십자로 돌아가지 않고 그림도 없음`,[.9,5,NaN,-1].every(t=>s.A.nova({hero,x:5,y:5},t,80)===true)&&!s.ops.some(o=>o[0]==='drawImage'));
  ok(`${hero}: 남의 노바는 건드리지 않음`,s.A.nova({hero:hero==='neon'?'seoha':'neon',x:5,y:5},.2,80)===false);
  s.run('player.samong=0');ok(`${hero}: 각성이 아니면 예전 그대로`,s.A.nova({hero,x:5,y:5},.2,80)===false);}
 const n=stage({noart:true});n.run("player.pending=false;awaken('seven')");ok('시트가 아직 안 왔으면 예전 그림으로',n.A.nova({hero:'hwando',x:5,y:5},.2,80)===false);
 ok('노바 그리기가 먼저 물어봄',/PRE\.nova=[\s\S]{0,900}SAMONG_AWAKE_R3910__\?\.nova\?\.\(e,T,h\*k\)/.test(eden));
 ok('EGO 진입 고리(십자·성광)는 각성이 켜지면 물러남',/e\.kind==='egoRing'\)\{if\(window\.__STORYWORLD_SAMONG_AWAKE_R3910__\?\.live\?\.\(\)\)return;/.test(eden));
 const v=stage();ok('live: 각성 중에만 참',v.A.live()===false&&(v.run("player.pending=false;awaken('seven')"),v.A.live()===true)&&(v.run('player.samong=0'),v.A.live()===false));
});
// ---- 연결 ----
attempt('연결',()=>{const W=path.join(R,'..');for(const [n,f,re] of [['스크립트 태그','r96/runtime-text/index.html',/<script src="\.\/samong-awake-r3910\.js"><\/script>/],['공개판 확인 목록','scripts/verify-r96-public.py',/samong-awake-r3910\.js/],['CI 검사 줄','.github/workflows/pages.yml',/qa\/r3910\/r3910-cpu-check\.cjs/],['배포 목록','r96/runtime-inputs.json',/samong-awake-r3910\.js/],['그림 목록','r96/runtime-manifest.json',/r3910\/aura-persona\.webp/]])ok('연결 '+n,re.test(rd(path.join(W,f))));
 ok('배포본과 원본이 같음',rd(path.join(SRC,FILE))!==''&&rd(path.join(SRC,FILE))===rd(path.join(R,'runtime-text',FILE)));});
let bad=0;for(const [n,v,d] of rows){if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n+(v||!d?'':'  → '+d));}
console.log(`R3910 CPU ${rows.length-bad}/${rows.length} ${bad?'FAIL':'PASS'}`);process.exit(bad?1:0);
