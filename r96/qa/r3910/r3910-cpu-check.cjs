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
 ok('임팩트 문양은 1초 안에 사라짐',!at({},2.1).of('emblem'));
 const user=l=>at({},4,`window.__STORYWORLD_HIT_TRANSLUCENT_R1271__={level:()=>${l}}`).of('back').al;ok('이펙트 불투명도 슬라이더를 따름(.2 → 약 3분의 1, 1 이어도 .8 까지)',user(.2)<.25&&user(1)<=.8&&user(1)>=user(.666),[user(.2),user(.666),user(1)].join());
 ok('눈 컷이 끝날 때 영웅을 가리던 화면 고정 문양(R1244 sig)은 각성에서만 숨김',/html\.r3910-cut #r1244Cine\[data-mode="awake"\] \.r1244sig\{display:none/.test(rd(path.join(SRC,FILE))));
 ok('페르소나 각성의 옛 월식 막(R1174)도 같은 순간 겹쳐 영웅을 검게 덮었다 → 각성 컷 동안 숨김',/html\.r3910-cut #r1174Awake\{display:none/.test(rd(path.join(SRC,FILE))));
});
// ---- 보호막을 두른 채 각성해도 몸이 남는다(R1264 가 '가장 큰 영웅 그림'을 몸으로 기억해, 보호막 돔이 헌터 몸 자리를 차지했다) ----
attempt('몸 붙들기',()=>{const vm=require('vm'),run=(over,{size=[60,80],domes=true}={})=>{const sb={window:{addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete'},ctx:{commands:[]},time:1,player:{hero:'hunter',x:0,y:0,attackAnim:.2,skillAnim:0,ultimateAnim:0},project:(x,y)=>({x:x*64,y:y*64}),heroPaths:()=>[],ensureImages:()=>Promise.resolve(),body:'',Promise,Number,Object,Array,JSON,Math,String,Set,Date};
  const quad=(w,h)=>[[0,0],[w,0],[w,h],[0,h]],put=(p,w,h,al)=>sb.ctx.commands.push({kind:'image',owner:{kind:'hero'},sourcePath:p,image:{src:p},sourceRect:[0,0,10,10],imageSize:[10,10],points:quad(w,h),style:{globalAlpha:al}});
  sb.drawHero=()=>{if(domes)put(over,96,96,.26);put(sb.body,...size,1);};vm.createContext(sb);vm.runInContext(rd(path.join(SRC,'hero-art-hold-r1264.js')),sb);
  sb.body='assets/r143/walk/hunter/attack-l.webp';sb.drawHero();sb.time=1.4;sb.player.attackAnim=0;sb.player.ultimateAnim=1;sb.body='assets/r130/hunter/g-nw.webp';sb.ctx.commands=[];sb.drawHero();return sb.ctx.commands.map(c=>c.sourcePath);};
 for(const d of ['assets/r1027/barrier.webp','assets/r438/fx/hero-barrier.webp','assets/vfx/barrier-sigil.webp','assets/r1139/ego/shield.webp','assets/vfx/generated/v300/cross-seal.webp']){const got=run(d);ok('각성 순간 몸 자리에 몸 그림이 남음: '+d,got[0]===d&&got[1]==='assets/r143/walk/hunter/attack-l.webp',got.join(' / '));}
 ok('보호막이 없을 때는 예전 그대로 지금 몸으로 바꿈',run('x',{domes:false})[0]==='assets/r143/walk/hunter/attack-l.webp');
 const seed=[...rd(path.join(SRC,'hero-art-hold-r1264.js')).matchAll(/assets\/[\w\/.\-]+\.webp/g)].map(m=>m[0]),m=/const NOT_BODY=(\/.*\/i);/.exec(rd(path.join(SRC,'hero-art-hold-r1264.js')));ok('몸 그림 목록은 하나도 거르지 않음',!!m&&seed.length>50&&!seed.some(p=>eval(m[1]).test(p)),m?.[1]);});
// ---- 연결 ----
attempt('연결',()=>{const W=path.join(R,'..');for(const [n,f,re] of [['스크립트 태그','r96/runtime-text/index.html',/<script src="\.\/samong-awake-r3910\.js"><\/script>/],['공개판 확인 목록','scripts/verify-r96-public.py',/samong-awake-r3910\.js/],['CI 검사 줄','.github/workflows/pages.yml',/qa\/r3910\/r3910-cpu-check\.cjs/],['배포 목록','r96/runtime-inputs.json',/samong-awake-r3910\.js/],['그림 목록','r96/runtime-manifest.json',/r3910\/aura-persona\.webp/]])ok('연결 '+n,re.test(rd(path.join(W,f))));
 ok('배포본과 원본이 같음',rd(path.join(SRC,FILE))!==''&&rd(path.join(SRC,FILE))===rd(path.join(R,'runtime-text',FILE)));});
let bad=0;for(const [n,v,d] of rows){if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n+(v||!d?'':'  → '+d));}
console.log(`R3910 CPU ${rows.length-bad}/${rows.length} ${bad?'FAIL':'PASS'}`);process.exit(bad?1:0);
