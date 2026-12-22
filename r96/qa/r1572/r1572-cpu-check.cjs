// R1572 누른 기본 공격이 헛스윙으로 사라지지 않게 — CPU 검사(화면 검증 아님)
//  R1552 뒤로 피해가 0.16~0.25초 늦게 들어가는데, 그 사이 (가) 확률로 나온 군무가 영웅을 멀리 옮기거나 (나) 영웅의 다른 피해(출혈·먹빛 등)가 겨눈 적을 먼저 죽이면 누른 한 방이 빗나갔다.
//  CI: SW-0027 browser.mjs:649(환도 군무)·615(슬레이어 출혈). 가짜 엔진은 r1552 검사와 같은 것.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>{try{return fs.readFileSync(path.join(R,'client-source',f),'utf8');}catch(_){return '';}};
const checks=[],ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d}),near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const F='hit-sync-r1552.js',man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256])),run0=fs.readFileSync(path.join(R,'runtime-text',F),'utf8');
ok('배포 사본·목록 해시가 원본과 같다',run0===C(F)&&man.get(F)===crypto.createHash('sha256').update(run0).digest('hex'));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1572/r1572-cpu-check.cjs'));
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
const T=(n,f)=>{try{f();}catch(e){ok(n+' (예외)',false,String(e.message).slice(0,160));}};
const hits=x=>x.E.log.filter(l=>l.k==='hit');
const dance=(x,on=true)=>{x.w.__STORYWORLD_DANCES_R74__={moving:p=>on&&p===x.E.player};};
T('군무',()=>{const x=world();x.E.mk('a',1.5,0);x.E.attack();x.run(.05);dance(x);x.E.jump=40;x.E.tick(1/60);const h=hits(x);ok('군무가 영웅을 옮기기 전에 누른 한 방이 겨눈 적에게 들어간다',h.length===1&&h[0].id==='a',h);x.run(.5);ok('군무 뒤에 한 번 더 들어가지 않는다',hits(x).length===1);});
T('군무 중 누름',()=>{const x=world();x.E.mk('a',1.5,0);dance(x);x.E.attack();ok('군무가 도는 중에 누르면 기다리지 않고 바로 때린다',hits(x).length===1&&hits(x)[0].t===0);});
T('군무 없음',()=>{const x=world();x.E.mk('a',1.5,0);dance(x,false);x.E.attack();x.run(.4);const h=hits(x);ok('회귀: 군무가 없으면 칼이 닿는 .25초에 맞는다',h.length===1&&near(h[0].t,.25,.018),h);});
T('다른 피해로 죽음',()=>{const x=world({hero:'slayer'});const e=x.E.mk('a',1.5,0,{hp:785,maxHp:785});x.E.attack();x.run(.1);x.E.hit(e,2435,{friendly:true,kind:'story-slayer-blood-r947'});const h=hits(x);ok('출혈이 겨눈 적을 죽이기 전에 누른 한 방이 먼저 들어간다',h.length===2&&h[0].v===10&&h[1].v===2435,h.map(q=>q.v));x.run(.4);ok('죽은 뒤 헛스윙을 더 하지 않는다',x.E.log.filter(l=>l.k==='swing').length===1);});
T('배율',()=>{const x=world();const e=x.E.mk('a',1.5,0,{hp:200,maxHp:200});x.E.attack();x.run(.1);x.E.hit(e,100,{friendly:true});ok('경계: 배율로 커져 죽일 수 있는 피해(체력의 절반)도 앞질러 때린다',hits(x)[0].v===10);});
T('작은 피해',()=>{const x=world();const e=x.E.mk('a',1.5,0);x.E.attack();x.run(.1);x.E.hit(e,50,{friendly:true});x.run(.4);const h=hits(x);ok('회귀: 못 죽이는 작은 피해면 칼이 닿을 때까지 기다린다',h.length===2&&h[0].v===50&&near(h[1].t,.25,.018),h.map(q=>[q.v,q.t]));});
T('다른 적',()=>{const x=world();x.E.mk('a',1.5,0);const b=x.E.mk('b',2.5,0,{hp:10});x.E.attack();x.run(.1);x.E.hit(b,999,{friendly:true});x.run(.4);const h=hits(x);ok('회귀: 겨누지 않은 적이 죽는 것은 기다림에 영향이 없다',h.length===2&&h[1].id==='a'&&near(h[1].t,.25,.018),h.map(q=>[q.id,q.t]));});
T('사거리 이탈',()=>{const x=world();const e=x.E.mk('a',3.05,0);x.w.walk=-2;x.E.attack();x.run(.4);const h=hits(x);ok('겨눈 적이 사거리 밖으로 물러나기 직전에 때린다',h.length===1&&h[0].id==='a',[h,e.x]);});
T('사거리 끝에 서 있음',()=>{const x=world();x.E.mk('a',3.14,0);x.E.attack();x.run(.4);const h=hits(x);ok('회귀: 사거리 끝이라도 제자리면 칼이 닿을 때 맞는다',h.length===1&&near(h[0].t,.25,.018),h);});
T('다가오는 적',()=>{const x=world();x.E.mk('a',3.1,0);x.w.walk=3;x.E.attack();x.run(.4);const h=hits(x);ok('회귀: 다가오는 적은 칼이 닿을 때 맞는다',h.length===1&&near(h[0].t,.25,.018),h);});
T('이상한 값',()=>{const x=world();const e=x.E.mk('a',1.5,0);x.E.attack();x.run(.05);x.E.hit(e,NaN,{});x.w.__STORYWORLD_DANCES_R74__={moving(){throw Error('x');}};x.run(.05);ok('피해 값이 숫자가 아니거나 군무 조회가 터져도 오류로 세지 않는다',x.sync.inspect().stats.errors===0);});
const bad=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail??null)));console.log(`R1572 ${checks.length-bad.length}/${checks.length}`);process.exit(bad.length?1:0);
