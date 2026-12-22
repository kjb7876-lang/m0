// R1574 앞질러 들어간 기본 공격에도 잔상(2D 소환 그림)이 나오게 — CPU 검사(화면 검증 아님)
//  R1572 는 영웅의 다른 피해(출혈 등)가 겨눈 적을 죽이기 직전에 누른 한 방을 먼저 넣는다. 그때 공격 자세 값이 다시 오르지 않아
//  R895 가 공격 시작을 '누른 순간'으로 남겨 두고, R1302 잔상은 공격 시작 뒤 0.12초 안의 적중만 받으므로 .12~.25초에 앞질러 맞은 한 방은 잔상이 빠졌다.
//  CI: main cdf5a631 SW-0027 browser.mjs:615(슬레이어, 적중 기록은 있는데 잔상 없음). 진짜 hit-sync-r1552 와 진짜 hero-motion-r895 의 sample 을 함께 돌린다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>{try{return fs.readFileSync(path.join(R,'client-source',f),'utf8');}catch(_){return '';}};
const checks=[],ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d}),near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const F='hit-sync-r1552.js',man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256])),run0=fs.readFileSync(path.join(R,'runtime-text',F),'utf8');
ok('배포 사본·목록 해시가 원본과 같다',run0===C(F)&&man.get(F)===crypto.createHash('sha256').update(run0).digest('hex'));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1574/r1574-cpu-check.cjs'));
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
 vm.runInContext(src,c);for(const f of o.files||['hit-sync-r1552.js'])vm.runInContext(C(f)||'0',c);
 const E=vm.runInContext('E',c);const run=(s,each)=>{const n=Math.round(s*60);for(let i=0;i<n;i++){E.tick(1/60);clock+=1000/60;each?.(E);}};
 return {E,w,run,els,store,sync:w.__STORYWORLD_HIT_SYNC_R1552__,imp:w.__STORYWORLD_HIT_IMPACT_R1553__};}
const m0=C('hero-motion-r895.js');
// 진짜 R895 sample 만 떼어 가짜 엔진 옆에서 매 장면 부른다. 잔상 규칙(R1302): 적중 시각이 공격 시작 뒤 -.065~+.12초
const cut=(a,b)=>{const i=m0.indexOf(a),j=m0.indexOf(b,i);if(i<0||j<0)throw Error('R895 자리를 못 찾음 '+a);return m0.slice(i,j);};
const R895=cut('const num=','const on=()=>');
function track(x){let t=0;const p=()=>x.E.player,box=vm.createContext({Math,Number,Object,window:{},stats:{samples:0,recastMerged:0,dashes:0},RULES:{recastMerge:.25},P:p,now:()=>x.E.time});vm.runInContext(R895+';var __s=()=>({...sample()});',box);return()=>vm.runInContext('__s()',box);}
const hitsOf=x=>x.E.log.filter(l=>l.k==='hit'&&l.v===10);
function play(o){const x=world(o),s=track(x),e=x.E.mk('a',1.5,0,{hp:o.hp??785,maxHp:o.hp??785});const dt=o.dt||1/60;s();x.E.attack();s();let n=0;const until=o.at;
 while(x.E.time<until-1e-9){x.E.tick(dt);s();n++;}
 if(o.other!==0)x.E.hit(e,o.other||2435,{friendly:true});if(o.before)o.before(x);x.E.tick(dt);const v=s();return{x,v,hit:hitsOf(x)[0],s};}
const T=(n,f)=>{try{f();}catch(e){ok(n+' (예외)',false,String(e.message).slice(0,160));}};
const seen=r=>!!r.hit&&r.hit.t-r.v.atkT0<=.12&&r.hit.t-r.v.atkT0>=-.065&&r.x.E.time-r.v.atkT0<=.12&&r.x.E.player.attackAnim>0;
for(const dt of [1/60,1/30,.05])for(const at of [.05,.1,.15,.2,.2333])T(`앞지르기 ${at} ${dt}`,()=>{const r=play({hero:'slayer',at,dt});ok(`누른 뒤 ${at}초에 앞질러 맞아도 잔상 조건에 든다 (한 장면 ${dt.toFixed(3)}초)`,seen(r),{hit:r.hit,atkT0:r.v.atkT0,t:r.x.E.time,anim:r.x.E.player.attackAnim});});
T('환도',()=>{const r=play({hero:'hwando',at:.15,hp:200});ok('환도도 같다',seen(r),r.v.atkT0);});
T('보통',()=>{const r=play({hero:'slayer',at:.25,other:0,hp:1e4});ok('회귀: 제때 맞은 한 방은 전처럼 잔상 조건에 든다',seen(r),[r.hit,r.v.atkT0]);});
T('걷기',()=>{const x=world({hero:'slayer'});x.E.mk('a',1.5,0);x.E.attack();for(let i=0;i<6;i++)x.E.tick(1/60);const a0=x.E.player.attackAnim;x.E.player.moving=true;x.E.tick(1/60);ok('회귀: 걷기로 끊은 한 방은 공격 자세를 늘리지 않는다',hitsOf(x).length===1&&x.E.player.attackAnim<=a0,[a0,x.E.player.attackAnim]);});
T('회피',()=>{const x=world({hero:'slayer'});x.E.mk('a',1.5,0);x.E.attack();for(let i=0;i<6;i++)x.E.tick(1/60);const a0=x.E.player.attackAnim;x.E.player.dashAnim=.3;x.E.tick(1/60);ok('회귀: 회피로 끊은 한 방도 자세를 늘리지 않는다',hitsOf(x).length===1&&x.E.player.attackAnim<=a0,[a0,x.E.player.attackAnim]);});
T('군무',()=>{const x=world({hero:'hwando'});x.E.mk('a',1.5,0);x.E.attack();for(let i=0;i<6;i++)x.E.tick(1/60);const a0=x.E.player.attackAnim;x.w.__STORYWORLD_DANCES_R74__={moving:()=>true};x.E.tick(1/60);ok('회귀: 군무가 시작될 때도 자세를 늘리지 않는다',hitsOf(x).length===1&&x.E.player.attackAnim<=a0,[a0,x.E.player.attackAnim]);});
T('간격',()=>{const r=play({hero:'slayer',at:.1});ok('공격 간격은 그대로다(누른 때부터 .69초)',near(r.x.E.player.attackCD+r.x.E.time,.69,.02),[r.x.E.player.attackCD,r.x.E.time]);ok('자세는 처음 길이(.24초)를 넘지 않는다',r.x.E.player.attackAnim<=.24+1e-9,r.x.E.player.attackAnim);});
const bad=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail??null)));console.log(`R1574 ${checks.length-bad.length}/${checks.length}`);process.exit(bad.length?1:0);
