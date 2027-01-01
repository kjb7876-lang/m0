// R1552~R1555 타격 순간 맞춤·맞은 반응·내딛기·영화 모드 줌 — CPU 검사(화면 검증 아님, GPU·실기기 미검증)
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>{try{return fs.readFileSync(path.join(R,'client-source',f),'utf8');}catch(_){return '';}};
const checks=[],ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d}),near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const FILES=['hit-sync-r1552.js','hit-impact-r1553.js'];
// ── 배선 ──
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
const html=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8'),pub=fs.readFileSync(path.join(R,'..','scripts','verify-r96-public.py'),'utf8');
for(const f of [...FILES,'slayer-r351.js']){let s='';try{s=fs.readFileSync(path.join(R,'runtime-text',f),'utf8');}catch(_){}ok(f+' 배포 사본·목록 해시가 원본과 같다',s&&s===C(f)&&man.get(f)===crypto.createHash('sha256').update(s).digest('hex'));}
for(const f of FILES){ok(f+' 스크립트 태그 하나',html.split('src="./'+f+'"').length===2);ok(f+' 공개 확인 목록',pub.includes("'"+f+"'"));}
ok('맞춤이 반응보다 먼저 실린다',html.indexOf(FILES[0])>0&&html.indexOf(FILES[0])<html.indexOf(FILES[1]));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1552/r1552-cpu-check.cjs'));
// ── 가짜 엔진: 실제 basicAttack 과 같은 순서(대기 확인 → 표적 → 콤보·쿨다운·자세 → 피해) ──
function world(o={}){
 const store=new Map(Object.entries(o.store||{}));
 const src=`
 let time=0,started=true,modal=false,loading=false,target=null,shake=0,zoom=1,W=960,H=540,TILE=34,uid=0;const cam={x:0,y:0};
 let settings={reducedMotion:${!!o.reduced}};
 const HEROES={hwando:{type:'blade',interval:.48,range:3.15},slayer:{type:'heavy',interval:.69,range:3.3},neon:{type:'chain',melee:true,interval:.42,range:3.15},lauren:{type:'spell',melee:true,interval:.54,range:3.15},seoha:{type:'precision',interval:.51,range:8.1},michaela:{type:'light',interval:.49,range:7},hunter:{type:'burst',interval:.39,range:8.3},gunner:{type:'memory',interval:.5,range:8.2}};
 let player={hero:'${o.hero||'hwando'}',x:0,y:0,hp:100,combo:0,attackCD:0,attackAnim:0,skillAnim:0,ultimateAnim:0,dashAnim:0,samong:0,moving:false,guard:false};
 let room={id:'${o.room||'dist01'}',enemies:[]};const log=[];const wall=${o.wall||'null'};
 const mk=(id,x,y,x2={})=>{const e={id,x,y,hp:1e4,maxHp:1e4,radius:.3,flash:0,hitTimer:0,...x2};room.enemies.push(e);return e;};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clearLine=()=>true,liveEnemies=()=>room.enemies.filter(e=>e.hp>0),facing=(x,y)=>x>0?'right':'left',storyAim22=()=>0;
 const nearestEnemy=r=>liveEnemies().filter(e=>distance(e,player)<=r).sort((a,b)=>distance(a,player)-distance(b,player))[0]||null;
 const blocked=(x,y)=>wall!==null&&x>wall;
 function moveActor(a,dx,dy,r){if(!blocked(a.x+dx,a.y,r))a.x+=dx;if(!blocked(a.x,a.y+dy,r))a.y+=dy;}
 let hitEnemy=function(e,v){if(!(e.hp>0))return false;e.hp-=v;e.flash=.12;log.push({k:'hit',t:time,id:e.id,v,cd:player.attackCD,combo:player.combo});return true;};
 let basicAttack=function(force=false){if(!started||modal||loading||player.hp<=0||player.attackCD>0)return;const h=HEROES[player.hero],e=nearestEnemy(h.range);if(!e&&!force)return;player.combo++;player.attackCD=h.interval*(window.haste||1);player.attackAnim=.24;log.push({k:'swing',t:time});if(e)hitEnemy(e,10,{friendly:true});};
 let tick=function(dt){if(modal||loading)return;time+=dt;if(jumpTo!==null){player.x=jumpTo;jumpTo=null;}for(const k of ['attackCD','attackAnim','skillAnim','ultimateAnim','dashAnim'])player[k]=Math.max(0,player[k]-dt);for(const e of room.enemies){e.flash=Math.max(0,e.flash-dt);if(window.walk)e.x-=window.walk*dt;}};
 const project=(x,y)=>({x:(x-y)*TILE*zoom+W/2,y:(x+y)*TILE*.5*zoom+H*.52}),actorHeight=()=>66*zoom;let shadow=()=>{};
 const drawn=[];let drawEnemy=e=>{drawn.push({id:e.id,x:e.x,y:e.y,knock:e.knockTimer});};let drawHero=()=>{shadow(1,1,18,{});drawn.push({id:'hero',x:player.x,y:player.y,zoom});};
 let draw=function(){drawn.length=0;for(const e of room.enemies)drawEnemy(e);drawHero();frameHero={x:player.x,y:player.y};};let frameHero=null;
 let jumpTo=null;const E={set jump(v){jumpTo=v},get frameHero(){return frameHero},get player(){return player},set player(v){player=v},get room(){return room},set room(v){room=v},get time(){return time},get modal(){return modal},set modal(v){modal=v},set loading(v){loading=v},set shake(v){shake=v},get zoom(){return zoom},set zoom(v){zoom=v},log,drawn,mk,attack:(...a)=>basicAttack(...a),tick:dt=>tick(dt),draw:()=>draw(),hit:(...a)=>hitEnemy(...a),setTarget:v=>{target=v}};`;
 const els={};const w={__STORYWORLD_HWANDO3D_R1302__:{inspect:()=>({shown:o.shown!==false,hero:o.hero||'hwando'})},__STORYWORLD_FEEL_R1421__:{shake:()=>o.shakeLevel??1,flash:()=>1}};
 if(o.coop)w.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};if(o.cinema)w.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:true})};
 if(o.contact){const st={contacts:0},g={globalAlpha:1,pts:[],stack:[],owner:{kind:'enemy'},scope(ow,f){f();},save(){g.stack.push(g.globalAlpha);},restore(){g.globalAlpha=g.stack.pop();},beginPath(){g.pts=[];},moveTo(x,y){g.pts.push([x,y]);},lineTo(x,y){g.pts.push([x,y]);},closePath(){},fill(){const X=g.pts.map(p=>p[0]),Y=g.pts.map(p=>p[1]);o.contact.fills.push({rx:(Math.max(...X)-Math.min(...X))/2,ry:(Math.max(...Y)-Math.min(...Y))/2,a:g.globalAlpha});}};o.ctx=g;w.__STORYWORLD_MOB_GROUND_R206__=Object.freeze({contactOnly(){if(o.contact.draws)st.contacts++;},inspect:()=>({stats:{...st}})});}
 let clock=0;const c=vm.createContext({window:w,ctx:o.ctx,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},performance:{now:()=>clock},document:{readyState:'complete',getElementById:id=>els[id]||=({style:{translate:''}})},console,setInterval:()=>0,clearInterval(){}});
 vm.runInContext(src,c);for(const f of o.files||FILES)vm.runInContext(C(f)||'0',c);
 const E=vm.runInContext('E',c);const run=(s,each)=>{const n=Math.round(s*60);for(let i=0;i<n;i++){E.tick(1/60);clock+=1000/60;each?.(E);}};
 return {E,w,run,els,store,sync:w.__STORYWORLD_HIT_SYNC_R1552__,imp:w.__STORYWORLD_HIT_IMPACT_R1553__};}
const T=(n,f)=>{try{f();}catch(e){ok(n+' (예외)',false,String(e.message).slice(0,160));}};
const hits=x=>x.E.log.filter(l=>l.k==='hit');
// ── R1552 ──
const WANT={hwando:.25,slayer:.25,neon:.16,lauren:.16,seoha:.16,michaela:.16};
for(const [h,t] of Object.entries(WANT))T(h,()=>{const x=world({hero:h});x.E.mk('a',1.5,0);x.E.attack();
 ok(h+': 누른 순간엔 피해가 없다',hits(x).length===0,hits(x));ok(h+': 누른 순간 공격 자세는 시작한다',x.E.player.attackAnim>.2&&x.E.player.attackCD>0);
 x.run(.4);const H=hits(x);ok(h+`: 닿는 순간(${t}초) 한 번만 맞는다`,H.length===1&&near(H[0].t,t,.018),H.map(q=>q.t));});
for(const h of ['hunter','gunner'])T(h,()=>{const x=world({hero:h});x.E.mk('a',1.5,0);x.E.attack();ok(h+' 는 예전처럼 누른 순간(다른 파일·겨눈 자세가 맡음)',hits(x).length===1&&hits(x)[0].t===0);});
T('간격',()=>{const base=world({files:[]}),x=world();for(const q of [base,x]){q.E.mk('a',1.5,0);q.run(6.01,E=>E.attack());}
 const a=hits(base).length,b=hits(x).length,iv=hits(x).slice(1).map((q,i)=>q.t-hits(x)[i].t);ok('이어 때려도 6초 동안 맞은 횟수가 같다(±1)',Math.abs(a-b)<=1,[a,b]);ok('맞는 간격이 원래 공격 간격과 같다',Math.max(...iv.map(v=>Math.abs(v-.4833)))<.035,iv.slice(0,5));});
T('빠른 공격',()=>{const base=world({files:[]}),x=world();for(const q of [base,x]){q.w.haste=.35;q.E.mk('a',1.5,0);q.run(4,E=>E.attack());}const a=hits(base).length,b=hits(x).length;ok('경계: 공격 간격이 아주 짧아도 횟수를 잃지 않는다',Math.abs(a-b)<=1,[a,b]);});
T('걷기',()=>{const x=world();x.E.mk('a',1.5,0);x.E.attack();x.run(.1);x.E.player.moving=true;x.run(1/60);ok('닿기 전에 걸으면 그 자리에서 바로 맞는다(피해 유지)',hits(x).length===1&&hits(x)[0].t<.13,hits(x));ok('걷는 상태는 그대로 둔다',x.E.player.moving===true);});
T('스킬 순서',()=>{const x=world();const e=x.E.mk('a',1.5,0);x.E.attack();x.run(.05);x.E.player.skillAnim=.6;x.E.hit(e,77,{friendly:true});const h=hits(x);ok('스킬이 바로 때려도 밀린 한 방이 먼저 들어간다',h.length===2&&h[0].v===10&&h[1].v===77,h.map(q=>q.v));});
T('필살검무',()=>{const x=world();x.E.mk('a',1.5,0);x.E.attack();x.run(.05);const t=x.E.time;x.E.player.threadDanceAtR63=t;x.E.tick(1/60);const h=hits(x);ok('T 를 누른 시각에 밀린 한 방이 들어간다(다음 틱이 아니라)',h.length===1&&h[0].t===t,h.map(q=>[q.t,t]));});
T('스킬 이동',()=>{const x=world();x.E.mk('a',1.5,0);x.E.mk('b',9,0);x.E.attack();x.run(.05);x.E.player.skillAnim=.6;x.E.jump=9;x.E.tick(1/60);const h=hits(x);ok('스킬이 자리를 옮기기 전에 원래 겨눈 적을 때린다',h.length===1&&h[0].id==='a',h.map(q=>q.id));});
T('스킬',()=>{const x=world();x.E.mk('a',1.5,0);x.E.attack();x.run(.05);x.E.player.skillAnim=.6;x.run(.1);ok('스킬로 넘어가면 바로 맞는다',hits(x).length===1);});
T('버림',()=>{for(const [n,f] of [['방이 바뀜',E=>{E.room={id:'z',enemies:E.room.enemies};}],['쓰러짐',E=>{E.player.hp=0;}],['영웅 바뀜',E=>{E.player.hero='neon';}],['불러오는 중',E=>{E.loading=true;}]]){const x=world();x.E.mk('a',1.5,0);x.E.attack();x.run(.05);f(x.E);x.run(.02);x.E.loading=false;x.run(.5);ok('닿기 전에 '+n+' → 피해 없음',hits(x).length===0,n);}});
T('창',()=>{const x=world();x.E.mk('a',1.5,0);x.E.attack();x.run(.05);x.E.modal=true;x.run(.5);ok('창이 열리면 멈춘 채 기다린다',hits(x).length===0);x.E.modal=false;x.run(.3);ok('창을 닫으면 이어서 맞는다',hits(x).length===1);});
T('적이 먼저 죽음',()=>{const x=world();const e=x.E.mk('a',1.5,0);x.E.attack();x.run(.05);e.hp=0;x.run(.4);ok('닿기 전에 적이 죽어도 오류 없이 헛스윙',hits(x).length===0&&x.sync.inspect().stats.errors===0&&x.E.log.some(l=>l.k==='swing'));});
T('맞지 않는 경우',()=>{const x=world();x.E.attack();ok('사거리 안에 적이 없으면 아무 일도 없다',x.E.player.attackAnim===0&&!x.sync.pending());const y=world();y.E.attack(true);y.run(.4);ok('강제 공격(빈손)은 헛스윙 한 번',y.E.log.filter(l=>l.k==='swing').length===1);});
for(const [n,o] of [['2D 영웅',{shown:false}],['협동',{coop:true}],['끄기',{store:{'storyworld.r1552.hitSync':'{"on":false}'}}]])T(n,()=>{const x=world(o);x.E.mk('a',1.5,0);x.E.attack();ok(n+' 은 예전처럼 누른 순간',x.sync&&hits(x).length===1&&hits(x)[0].t===0);});
T('다른 몸',()=>{const x=world();x.E.mk('a',1.5,0);x.run(.05);const me=x.E.player;x.E.player={...me,r720Ally:true};x.E.attack();ok('배치 영웅 몸이 때리면 바로',hits(x).length===1);x.E.player={...me};x.E.attack();ok('분신(다른 몸)이 때리면 바로',hits(x).length===2);x.E.player=me;});
T('순수',()=>{const p=world().sync.pure;ok('클립 접기: 처음·끝·정점',near(p.warpTime(0,.667),0)&&near(p.warpTime(.667,.667),.667)&&near(p.warpTime(.55*.667,.667),.32*.667));let m=-1,mono=true;for(let i=0;i<=50;i++){const v=p.warpTime(i/50,1);if(v<m)mono=false;m=v;}ok('클립 접기: 순서가 뒤집히지 않는다',mono);ok('이상한 값도 안전',p.leadFor('hwando',NaN)===.25&&p.leadFor('nobody',1)===0&&p.leadFor('hwando',.05)===0&&p.restOf(NaN,1)>0&&p.restOf(.4,9)===.02);});
// ── R3586: 점멸 직후 벤 칼 — 누르기 전에 시작된 점멸의 남은 자세(dashAnim)는 '끊긴 것'이 아니다 ──
for(const [h,t] of Object.entries(WANT))for(const left of [.26,.18,.01])T(h+' 점멸 뒤',()=>{const x=world({hero:h});x.E.mk('a',1.5,0);x.E.player.dashAnim=left;x.E.attack();
 ok(h+` 점멸 뒤(${left}초 남음): 누른 순간엔 피해가 없고 자세만 선다`,hits(x).length===0&&x.E.player.attackAnim>.2&&x.sync.pending(),hits(x));x.run(.4);const H=hits(x);
 ok(h+` 점멸 뒤(${left}초 남음): 칼이 닿는 ${t}초에 한 번 맞는다`,H.length===1&&near(H[0].t,t,.018)&&x.sync.inspect().stats.early===0,H.map(q=>q.t));});
// 엔진 점멸은 기술 자세(skillAnim .18)와 점멸 자세(dashAnim .26)를 함께 올린다 → 누른 때가 점멸 0초·.05초·.1초·.17초 뒤여도 같다
for(const [h,t] of Object.entries(WANT))for(const ago of [0,.05,.1,.17])T(h+' 진짜 점멸 뒤',()=>{const x=world({hero:h});x.E.mk('a',1.5,0);Object.assign(x.E.player,{skillAnim:.18-ago,dashAnim:.26-ago});x.E.attack();const n=hits(x).length;x.run(.4);const H=hits(x);
 ok(h+` 점멸하고 ${ago}초 뒤 누르면 ${t}초에 한 번 맞는다`,n===0&&H.length===1&&near(H[0].t,t,.018)&&x.sync.inspect().stats.early===0,H.map(q=>q.t));});
T('기술 돌진',()=>{for(const [sk,da] of [[.28,.18],[.21,.18],[.16,.13],[.6,.26]]){const x=world();x.E.mk('a',1.5,0);Object.assign(x.E.player,{skillAnim:sk,dashAnim:da});x.E.attack();ok(`회귀: 기술로 돌진하는 중(${sk}/${da})에 누르면 예전처럼 누른 순간`,hits(x).length===1&&hits(x)[0].t===0);}});
T('점멸 뒤 누르고 기술',()=>{for(const v of [.2,.6]){const x=world();x.E.mk('a',1.5,0);Object.assign(x.E.player,{skillAnim:.18,dashAnim:.26});x.E.attack();x.run(.05);const t=x.E.time;x.E.player.skillAnim=v;x.E.tick(1/60);ok(`점멸 자세가 남은 채 누른 뒤 기술(${v})을 쓰면 바로 먼저 때린다`,hits(x).length===1&&hits(x)[0].t===t,hits(x));}});
T('점멸 뒤 새 점멸',()=>{const x=world();x.E.mk('a',1.5,0);x.E.mk('b',9,0);x.E.player.dashAnim=.1;x.E.attack();x.run(.05);const t=x.E.time;x.E.player.dashAnim=.26;x.E.jump=9;x.E.tick(1/60);const h=hits(x);ok('누른 뒤 새로 점멸하면 자리를 옮기기 전에 바로 때린다',h.length===1&&h[0].id==='a'&&h[0].t===t,h.map(q=>[q.id,q.t,t]));});
T('막 점멸하고 또 점멸',()=>{const x=world();x.E.mk('a',1.5,0);x.E.player.dashAnim=.26;x.E.attack();x.E.tick(1/60);const t=x.E.time;x.E.player.dashAnim=.26;x.E.tick(1/60);ok('경계: 한 장면 뒤 같은 길이로 또 점멸해도 새 점멸로 읽는다',hits(x).length===1&&hits(x)[0].t===t,hits(x));});
T('점멸 없이 누른 뒤 점멸',()=>{const x=world();x.E.mk('a',1.5,0);x.E.attack();x.run(.05);const t=x.E.time;x.E.player.dashAnim=.26;x.E.tick(1/60);ok('회귀: 보통 공격 뒤 점멸하면 예전처럼 바로 때린다',hits(x).length===1&&hits(x)[0].t===t,hits(x));});
T('점멸 뒤 다른 끊김',()=>{for(const [n,f] of [['걷기',p=>{p.moving=true;}],['스킬',p=>{p.skillAnim=.6;}],['막기',p=>{p.guard=true;}],['필살',p=>{p.ultimateAnim=.6;}]]){const x=world();x.E.mk('a',1.5,0);x.E.player.dashAnim=.26;x.E.attack();x.run(.05);f(x.E.player);x.run(1/60);ok('점멸 뒤 벤 칼도 '+n+'로 끊기면 바로 맞는다',hits(x).length===1&&hits(x)[0].t<.08,hits(x));}
 for(const [n,f] of [['스킬',p=>{p.skillAnim=.3;}],['막기',p=>{p.guard=true;}],['필살',p=>{p.ultimateAnim=.3;}]]){const x=world();x.E.mk('a',1.5,0);x.E.player.dashAnim=.1;f(x.E.player);x.E.attack();ok('회귀: '+n+' 중에 누르면 예전처럼 누른 순간',hits(x).length===1&&hits(x)[0].t===0);}});
T('점멸 간격',()=>{const base=world({files:[]}),x=world();for(const q of [base,x]){q.E.mk('a',1.5,0);let n=0;q.run(6.01,E=>{if(n++%60===0)E.player.dashAnim=.26;E.attack();});}
 const a=hits(base),b=hits(x);ok('점멸을 섞어 이어 때려도 6초 동안 맞은 횟수와 피해가 같다(±1)',Math.abs(a.length-b.length)<=1&&b.every(q=>q.v===10),[a.length,b.length]);});
T('점멸 뒤 물러나는 적',()=>{const x=world();const e=x.E.mk('a',3,0);x.E.player.dashAnim=.26;x.E.attack();x.run(.02);x.w.walk=-3;x.run(.2);ok('점멸 뒤에도 사거리를 벗어나는 적은 놓치지 않고 먼저 때린다',hits(x).length===1&&hits(x)[0].t<.25,hits(x));ok('그때 자세도 이어진다(끊긴 자세로 두지 않는다)',x.E.log.length>0&&e.hp<1e4);});
ok('슬레이어 남향 2D 준비가 닿는 순간을 또 늦추지 않는다',/HIT_SYNC_R1552__\?\.releasing/.test(C('slayer-r351.js')));
// ── R1553 ──
const hitOne=(x,e)=>x.E.hit(e,10,{friendly:true});
T('밀림',()=>{const x=world();const e=x.E.mk('a',1.5,0);x.w.walk=0;hitOne(x,e);x.run(.034);ok('멈칫 .04초 동안 제자리',near(e.x,1.5,1e-9),e.x);x.run(.2);ok('뒤로 .2칸 안팎 밀린다',e.x-1.5>.18&&e.x-1.5<.26,e.x-1.5);ok('옆으로는 밀리지 않는다',near(e.y,0,1e-9));});
T('멈칫 중 걸음',()=>{const x=world();const e=x.E.mk('a',1.5,0);x.w.walk=2;hitOne(x,e);x.run(.034);ok('다가오던 몹도 맞는 순간 멈칫한다',near(e.x,1.5,1e-9),e.x);});
T('연타',()=>{const x=world();const e=x.E.mk('a',1.5,0);for(let i=0;i<10;i++){hitOne(x,e);x.run(1/60);}x.run(.3);ok('경계: 연달아 맞아도 한 번 밀린 만큼만',e.x-1.5<.26,e.x-1.5);});
T('사거리',()=>{const x=world();const e=x.E.mk('a',2.9,0);for(let i=0;i<8;i++){hitOne(x,e);x.run(.4);}ok('경계: 사거리 끝의 적을 밖으로 밀어내지 않는다',e.x<3.15,e.x);});
T('벽',()=>{const x=world({wall:1.55});const e=x.E.mk('a',1.5,0);hitOne(x,e);x.run(.3);ok('벽을 넘어 밀리지 않는다',e.x<=1.55+1e-9,e.x);});
T('안 밀림',()=>{for(const [n,o,r] of [['보스',{boss:true}],['중간보스',{midboss:true}],['공격 중인 몹',{attack:{angle:0}}],['구조물',{r170Tower:true}],['페르소나',{persona:true}]]){const x=world({room:r});const e=x.E.mk('a',1.5,0,o);hitOne(x,e);x.run(.3);ok(n+' 은 자리를 옮기지 않는다',near(e.x,1.5,1e-9),e.x);}});
/* R2181: 사용자 2026-12-24 '맘몬맵등 손대지말라고한명령 다 제거' — 맘몬 구역의 몹도 다른 지역처럼 밀린다 */
T('맘몬 구역도 밀림',()=>{for(const r of ['ep1b06','mammon01']){const x=world({room:r});const e=x.E.mk('a',1.5,0,{});hitOne(x,e);x.run(.3);ok('맘몬 구역('+r+') 몹도 밀린다',e.x>1.6,e.x);}});
T('떨림',()=>{for(const [n,o,px] of [['일반',{},4],['보스',{boss:true},9.01]]){const x=world();const e=x.E.mk('a',1.5,0,o);hitOne(x,e);let mx=0;const look=E=>{const y=[e.x,e.y];E.draw();const d=E.drawn[0];mx=Math.max(mx,Math.abs((d.x-d.y)-(y[0]-y[1]))*34);if(e.x!==y[0]||e.y!==y[1])mx=99;};look(x.E);/* 게임도 피해가 난 틱 바로 뒤에 그린다 */x.run(.2,look);ok(n+' 몹 그림이 3px 넘게 떨리고 자리는 그대로',mx>2.4&&mx<=px+.01,mx);x.E.draw();ok(n+' 떨림이 끝나면 제자리 그림',x.E.drawn[0].x===e.x&&e.knockTimer===undefined);}
 const y=world({reduced:true});const e=y.E.mk('a',1.5,0);hitOne(y,e);y.E.draw();ok('동작 줄이기면 떨지 않는다',y.E.drawn[0].x===1.5);});
T('화면',()=>{const go=(o,f)=>{const x=world(o);const e=x.E.mk('a',1.5,0,{boss:true});f(x,e);let m=0,n=0;x.run(.3,E=>{E.draw();const v=x.els.game?.style.translate||'';const p=v.split(/\s+/).map(parseFloat);if(v){m=Math.max(m,Math.abs(p[0]),Math.abs(p[1]||0));n++;}});return {m,n,end:x.els.game?.style.translate||''};};
 const basic=go({},(x,e)=>hitOne(x,e)),skill=go({},(x,e)=>{x.E.player.skillAnim=.5;hitOne(x,e);}),kill=go({},(x,e)=>{e.hp=5;hitOne(x,e);});
 ok('기본 공격으로는 화면이 흔들리지 않는다',basic.n===0,basic);ok('스킬 적중은 .1~.15초 흔들리고 멈춘다',skill.m>2&&skill.m<=4&&skill.n>=6&&skill.n<=9&&skill.end==='',skill);ok('보스 처치는 더 세게(6px 이하)',kill.m>skill.m&&kill.m<=6,kill);
 ok('설정에서 반동 0%면 없음',go({shakeLevel:0},(x,e)=>{x.E.player.skillAnim=.5;hitOne(x,e);}).n===0);ok('동작 줄이기면 없음',go({reduced:true},(x,e)=>{x.E.player.skillAnim=.5;hitOne(x,e);}).n===0);});
T('R750 과 함께',()=>{const x=world();const e=x.E.mk('a',1.5,0);x.E.player.skillAnim=.5;x.els.game={style:{translate:'2px 0px'}};hitOne(x,e);x.run(1/60);x.E.draw();ok('이미 있던 화면 반동 위에 더한다',parseFloat(x.els.game.style.translate)!==2);x.els.game.style.translate='';x.run(.3);x.E.draw();ok('끝나면 비운다',x.els.game.style.translate==='',x.els.game.style.translate);});
T('흰색',()=>{const p=world().imp.pure;ok('흰 번쩍임은 .08초까지만',p.whiteAt(0)>.4&&p.whiteAt(.07)>0&&p.whiteAt(.081)===0&&p.whiteAt(-1)===0);ok('그림 줄 이름에서 몹 id 를 읽는다',p.enemyId({},'enemy:dist00:story-patrol:0:2:1')==='dist00:story-patrol:0:2'&&p.enemyId({id:'enemy:a:b'},'x')==='a:b'&&p.enemyId(null,'hero:1')==='');});
// ── R1554·R1555 ──
T('내딛기 범위',()=>{const x=world();x.E.mk('a',2.5,0);x.E.attack();let moved=0;x.run(.5,E=>{E.draw();moved=Math.max(moved,Math.hypot(E.frameHero.x,E.frameHero.y));});ok('화면을 그리는 동안 영웅 자리는 그대로(몸 그림만 내딛음) — SW-0027',moved===0,moved);});
T('내딛기',()=>{const x=world();x.E.mk('a',2.5,0);x.E.attack();let far=0,back=0,at=0;x.run(.5,E=>{E.draw();const d=E.drawn.at(-1),px=(d.x-d.y)*34;if(px>far){far=px;at=E.time;}back=Math.min(back,px);if(E.player.x!==0)far=99;});ok('적 쪽으로 10~15px 내딛고 판정 자리는 그대로',far*1.12>=10&&far<=15,far);ok('가장 멀리 나간 때 = 닿는 순간',near(at,.25,.06),at);ok('치기 전에 살짝 젖힌다',back<-.5,back);x.E.draw();ok('끝나면 제자리',x.E.drawn.at(-1).x===0);
 const y=world();const n=y.E.mk('a',.6,0);y.E.attack();let m=9;y.run(.5,E=>{E.draw();m=Math.min(m,n.x-E.drawn.at(-1).x);});ok('경계: 붙어 있는 적 몸속으로 파고들지 않는다(원래 거리보다 가까워지지 않음)',m>=.6-1e-6,m);
 const z=world({wall:.05});z.E.mk('a',2.5,0);z.E.attack();let q=0;z.run(.5,E=>{E.draw();q=Math.max(q,E.drawn.at(-1).x);});ok('벽 속으로 내딛지 않는다',q<=.05,q);});
T('접지',()=>{
 for(const [n,draws,store,want] of [['땅 몹은 옅은 테 두 겹',true,{},2],['R206 이 안 그린 몹(떠다님·쓰러짐)은 없음',false,{},0],['끄면 없음',true,{'storyworld.r1553.impact':'{"mob":false}'},0]]){
  const fills=[],x=world({store,contact:{draws,fills}});const e=x.E.mk('a',1.5,0);x.w.__STORYWORLD_MOB_GROUND_R206__.contactOnly(e,18,{});
  ok('몹 접지 그림자: '+n,fills.length===want&&x.imp.inspect().stats.errors===0,[fills,x.imp.inspect().lastError]);
  if(want)ok('작고 옅다: 발밑 점(.4)의 1.6배 안, 겹쳐도 불투명도 .3 이하, 납작함',fills.every(f=>f.rx<=18*.4*1.6+1e-6&&f.ry<f.rx*.5)&&1-fills.reduce((a,f)=>a*(1-f.a),1)<=.3,fills);}});
T('줌',()=>{const z=(o,f)=>{const x=world(o);f?.(x);x.run(2,E=>E.draw());return [x.E.drawn.at(-1).zoom,x.E.zoom];};
 let v=z({cinema:true});ok('영화 모드는 1.1배로 그리고 엔진 줌 값은 그대로',near(v[0],1.1,.002)&&v[1]===1,v);v=z({});ok('보통 플레이는 그대로',v[0]===1&&v[1]===1,v);
 v=z({cinema:true},x=>{x.E.room.engaged=true;x.E.mk('b',6.7,-6.7,{boss:true});});ok('보스가 화면 밖으로 나가게 되면 덜 당긴다',v[0]<1.06,v);v=z({cinema:true,store:{'storyworld.r1553.impact':'{"zoom":false}'}});ok('줌만 끌 수 있다',v[0]===1,v);});
T('전체 끄기',()=>{const x=world({cinema:true,store:{'storyworld.r1553.impact':'{"on":false}'}});const e=x.E.mk('a',1.5,0);hitOne(x,e);x.run(.3,E=>E.draw());ok('전체 끄기면 아무것도 바꾸지 않는다',x.imp&&e.x===1.5&&x.E.drawn[0].x===1.5&&x.E.drawn.at(-1).zoom===1);});
T('협동',()=>{const x=world({coop:true});const e=x.E.mk('a',1.5,0);hitOne(x,e);x.run(.3);ok('협동에서는 적을 밀지 않는다(서로 다른 자리 방지)',x.imp&&e.x===1.5);});
const bad=checks.filter(c=>!c.pass);for(const c of bad)console.log('FAIL',c.name,JSON.stringify(c.detail)??'');console.log(`R1552 CPU ${checks.length-bad.length}/${checks.length}`);process.exit(bad.length?1:0);
