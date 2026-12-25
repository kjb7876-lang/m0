'use strict';
/* R2460 첫 보스 무대(뿌리의 문지기): 진행·공정함·값 고정·다른 방 무간섭을 화면 없이 확인한다. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../..'),SRC=path.join(ROOT,'client-source/first-boss-stage-r2460.js');
let n=0,bad=0;const ok=(v,m)=>{n++;if(!v)bad++;console.log((v?'ok ':'NOT OK ')+m);};
const near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
if(!fs.existsSync(SRC)){ok(false,'첫 보스 무대 파일이 있다');console.log(`${n-bad}/${n}`);process.exit(1);}
const code=fs.readFileSync(SRC,'utf8');
function world(o={}){const store=new Map(Object.entries(o.store||{})),heard=[],announced=[],acts=[];
 const boss={id:'b1',nativeId:'dist00-boss',name:'뿌리의 문지기',boss:true,hp:1000,maxHp:1000,damage:40,x:16,y:13,spawnState:'active',...(o.boss||{})};
 const c={console,Math,Number,String,Object,Array,JSON,Map,Set,WeakMap,WeakSet,Float32Array,Uint8Array,Infinity,NaN,isFinite,parseFloat,parseInt,Error,
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{webdriver:o.webdriver===true},
  matchMedia:()=>({matches:false}),settings:{reducedMotion:!!o.calm,shake:true,sound:false,volume:0},time:10,started:true,modal:false,loading:false,storyScene:null,zoom:1,zone:o.zone||'dist00',layer:'STORY',
  player:{x:18,y:15,hp:777,invincible:0},room:{id:o.zone||'dist00',layer:o.layer||'STORY',enemies:[boss],props:[],...(o.room||{})},log:{hurt:[],attacks:0,finish:0,cam:0},blocked:()=>false};
 c.window=c;c.globalThis=c;c.addEventListener=()=>{};
 c.__STORYWORLD_BOSS_GIMMICK_R1640__={on:f=>heard.push(f),active:()=>c.gim||null};
 c.__STORYWORLD_BOSS_STAGE_R1641__={announce:(e,t,at)=>announced.push([t,at])};
 if(o.coop)c.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};
 if(o.cinema)c.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:true})};
 if(o.b3)c.__STORYWORLD_BOSS3D_R1590__={act:(e,k,q)=>{acts.push([k,q]);return{dur:3,hit:1,marks:{snap:1.3}};},form:(e,f)=>acts.push(['form',f])};
 vm.createContext(c);
 vm.runInContext(`function hurt(d,s){log.hurt.push([d,s]);return globalThis.answer;}
 function tickEnemies(dt){for(const e of room.enemies)if(e.hp>0&&!(e.graceUntil>time)){log.attacks++;e.attack={k:1};e.x+=.01;}}
 function tick(dt){time+=dt;tickEnemies(dt);cameraTick();}
 function cameraTick(){log.cam++;log.eye=[player.x,player.y];}
 function finishEncounter(){log.finish++;}
 function killEnemy(e){if(e.deadRecorded)return;e.hp=0;e.deadRecorded=true;log.kills=(log.kills||0)+1;}
 function hitEnemy(e,v,s){if(!(e.hp>0))return false;e.hp-=v;if(e.hp<=0)killEnemy(e);return true;}`,c);
 vm.runInContext(code,c,{filename:'first-boss-stage-r2460.js'});
 const F=c.__STORYWORLD_FIRST_BOSS_R2460__;F.install();
 const run=(s,dt=1/60,f)=>{for(let i=0,k=Math.round(s/dt);i<k;i++){vm.runInContext(`tick(${dt})`,c);if(f&&f(i*dt)===false)break;}return F.inspect();};
 return{c,F,boss,run,heard,announced,acts,store,emit:ev=>heard.forEach(f=>f(ev))};}

// ── 고리의 모양과 공정함 ──
{const{F}=world(),p=F.pure,U=p.RULE.ult;
 ok(p.stageOf(1)===0&&p.stageOf(.6501)===0&&p.stageOf(.65)===1&&p.stageOf(.3001)===1&&p.stageOf(.3)===2&&p.stageOf(0)===2,'국면은 65%·30% 에서 바뀐다(경계 포함)');
 ok(p.ultPlan(1,false,1).length===3&&p.ultPlan(1,true,1).length===2&&p.ultPlan(2,false,1).length===4&&p.ultPlan(2,true,1).length===3,'굵은 뿌리를 베면 고리가 하나 줄어든다');
 ok(U.hit===.35&&U.cap===1.4&&4*U.hit<=U.cap+1e-9,'한 번 .35, 합 1.4 = R1346 고유 스킬과 같은 값');
 let lead=9,room=0,gap=9;for(let s=0;s<200;s++)for(const st of[1,2])for(const q of p.ultPlan(st,false,s,s*.7)){lead=Math.min(lead,q.at-q.warn);room=Math.max(room,q.r+q.half);gap=Math.min(gap,q.gap);}
 ok(lead>=1&&room<=6.2&&gap>=.5,`예고 1초 이상, 방 안(${room.toFixed(2)}칸), 틈 .5라디안 이상`);
 const q=p.ultPlan(1,false,3)[1],side=q.a+Math.PI/2,at=(r,a,t)=>p.ringHit(q,Math.cos(a)*r,Math.sin(a)*r,t);
 ok(at(q.r,side,q.at)&&at(q.r+q.half,side,q.at+.1)&&!at(q.r+q.half+.01,side,q.at)&&!at(q.r-q.half-.01,side,q.at),'고리 띠 안만 맞는다(경계 포함)');
 ok(!at(q.r,q.a,q.at)&&!at(q.r,q.a+Math.PI,q.at)&&!at(q.r,q.a+q.gap-.01,q.at)&&at(q.r,q.a+q.gap+.02,q.at),'마주 보는 두 틈은 비어 있다');
 ok(!at(q.r,side,q.at-.01)&&!at(q.r,side,q.at+U.live+.01),'예고 동안과 지나간 뒤에는 맞지 않는다');
 /* 걷기만 하는 영웅(초당 3.2칸)이 어디서 시작하든 다음 고리를 보고 피할 수 있나 */
 let hit=0,runs=0;const SP=3.2;for(const st of[1,2])for(let s=0;s<14;s++)for(let a=0;a<8;a++)for(const r0 of[1,2.35,3.9,5.5]){runs++;const plan=p.ultPlan(st,false,s*13+1,a);let x=Math.cos(a/8*6.283)*r0,y=Math.sin(a/8*6.283)*r0,h=0;
  for(let t=0;t<p.ultEnd(plan);t+=1/30){const nxt=plan.filter(q=>t>=q.warn&&t<=q.at+U.live).sort((m,k)=>m.at-k.at)[0];if(nxt){const safe=(X,Y)=>{const d=Math.hypot(X,Y);return d<nxt.r-nxt.half-.06||d>nxt.r+nxt.half+.06||p.inGap({...nxt,gap:nxt.gap-.05},Math.atan2(Y,X));};if(!safe(x,y)){let best=null,bd=9;for(let k=0;k<24;k++)for(let l=.1;l<bd;l+=.1){const X=x+Math.cos(k/24*6.283)*l,Y=y+Math.sin(k/24*6.283)*l;if(safe(X,Y)){bd=l;best=[Math.cos(k/24*6.283),Math.sin(k/24*6.283)];break;}}if(best){x+=best[0]*SP/30;y+=best[1]*SP/30;}}}
   if(plan.some(q=>p.ringHit(q,x,y,t)))h=1;}hit+=h;}
 ok(hit===0,`걸어서 모두 피할 수 있다(${runs}판 가운데 맞은 판 ${hit})`);
 ok(p.pulse(0,60)===1&&p.pulse(.24,60)>.5&&p.pulse(.9,60)<.05,'심장은 두 번 치고 쉰다');}

// ── 등장 ──
{const w=world();w.run(.2);ok(w.F.inspect().mode==='intro'&&w.F.owns(w.boss),'가까이 가면 등장이 시작된다');
 const a0=w.c.log.attacks,x0=w.boss.x;w.run(4.5);ok(w.c.log.attacks===a0&&near(w.boss.x,x0),'등장하는 동안 문지기는 때리지도 움직이지도 않는다');
 w.run(3);ok(w.F.inspect().mode==='fight'&&w.c.log.attacks>a0,'끝나면 싸움이 시작된다');ok(w.boss.hp===1000&&w.c.log.hurt.length===0,'체력과 피해를 건드리지 않는다');ok(w.F.inspect().stats.intros===1,'등장은 한 번');
 ok(w.c.player.x===18&&w.c.player.y===15,'카메라를 옮겨도 영웅 자리는 그대로');}
{const w=world({boss:{x:16,y:13}});w.c.player.x=40;w.run(1);ok(w.F.inspect().mode==='sleep','멀면 잠들어 있다');}
{const w=world({boss:{hp:200}});w.run(.5);const i=w.F.inspect();ok(i.mode==='fight'&&i.stage===2&&i.stats.intros===0&&i.stats.turns===0,'이어 하기: 지나간 등장과 전환은 다시 보여 주지 않는다');}
{const w=world({store:{'storyworld.r2460.seen':'1'}});let t=0;w.run(7,1/60,s=>{t=s;return w.F.inspect().mode!=='fight';});ok(t<4.2,`두 번째부터는 짧은 등장(${t.toFixed(1)}초)`);}
{const w=world({b3:true});w.run(7);ok(w.acts.some(a=>a[0]==='intro'),'보스 3D 동작이 있으면 함께 부른다');}

// ── 전환·기믹·고리 ──
{const w=world({b3:true});w.run(7);w.boss.hp=640;w.run(.1);ok(w.F.inspect().mode==='turn'&&w.F.inspect().stage===1,'65% 에서 전환');ok(w.acts.some(a=>a[0]==='form1')&&w.acts.some(a=>a[0]==='form'&&a[1]===1),'모습 1 로 바뀐다');
 const a0=w.c.log.attacks;w.run(1.5);ok(w.c.log.attacks===a0,'전환 동안 공격이 멈춘다');w.run(3);
 w.c.gim={spots:[{x:14,y:14,hits:0}]};w.emit({type:'start',e:w.boss,spots:[{x:14,y:14}]});const r0=w.F.inspect().roots;w.run(12);ok(w.F.inspect().stats.ults===0,'기믹이 살아 있는 동안에는 고리를 쓰지 않는다');
 w.c.gim=null;w.emit({type:'solve',e:w.boss});ok(w.acts.some(a=>a[0]==='kneel'),'베면 무릎을 꿇는다');w.boss.r1640Open=w.c.time+3;w.run(2.5);ok(w.F.inspect().stats.ults===0,'빈틈 동안에는 고리가 없다');
 let plan=null;w.run(4,1/60,()=>{plan=w.F.inspect().ult;return !plan;});ok(plan&&plan.length===2,'벤 뒤의 고리는 둘(하나 줄어듦)');ok(w.announced.length===1,'고리 이름을 예고한다');
 const at=q=>[16+Math.cos(q.a+Math.PI/2)*q.r,13+Math.sin(q.a+Math.PI/2)*q.r];w.run(4,1/60,()=>{const i=w.F.inspect(),q=i.ult&&i.ult.find(q=>!q.hit);if(!q)return !!i.ult;[w.c.player.x,w.c.player.y]=at(q);const e=w.boss;w.c.player.x+=e.x-16;w.c.player.y+=e.y-13;});
 const H=w.c.log.hurt;ok(H.length===2&&H.every(h=>near(h[0],40*.35)&&h[1].kind==='r1346-signature'&&h[1].source===w.boss),`서 있으면 고리마다 한 번, .35 씩(${H.length}번)`);
 w.run(12);ok(w.F.inspect().stats.ults===1,'전환 한 번에 고리도 한 번');ok(w.boss.hp===640,'보스 체력은 그대로');}
{const w=world();w.run(7);w.boss.hp=290;w.run(.1);ok(w.F.inspect().stage===2&&w.F.inspect().stats.turns===1,'한 번에 30% 밑으로 떨어지면 마지막 전환만');w.c.player.invincible=9;w.run(18);ok(w.F.inspect().stats.ults===1&&w.c.log.hurt.length===0,'기믹이 안 나와도 고리는 오고, 무적이면 맞지 않는다');}
{const w=world();w.run(7);w.boss.hp=640;w.run(4);w.emit({type:'miss',e:w.boss});let p=null;w.run(4,1/60,()=>{p=w.F.inspect().ult;return !p;});ok(p&&p.length===3,'베지 못하면 고리 셋이 곧 온다');}
{const w=world();w.run(7);w.c.answer='parried';w.boss.hp=640;let same=true;w.run(16,1/60,()=>{const i=w.F.inspect(),q=i.ult&&i.ult.find(q=>!q.hit);if(q){w.c.player.x=w.boss.x+Math.cos(q.a+Math.PI/2)*q.r;w.c.player.y=w.boss.y+Math.sin(q.a+Math.PI/2)*q.r;}});ok(w.F.inspect().stats.ults===1&&w.F.inspect().stats.hits===0,'막아 낸 고리는 맞은 것으로 세지 않는다');}

// ── 처치 ──
{const w=world();w.run(7);w.boss.hp=0;w.run(.05);vm.runInContext('finishEncounter()',w.c);ok(w.F.inspect().mode==='dead'&&w.c.log.finish===0,'처치 장면 동안 다음 이야기를 기다린다');vm.runInContext('finishEncounter()',w.c);w.run(3);ok(w.c.log.finish===0,'아직 장면 중');w.run(3.5);ok(w.c.log.finish===1,'장면이 끝나면 꼭 한 번 이어진다');}
{const w=world({calm:true});w.run(7);w.boss.hp=0;w.run(.05);vm.runInContext('finishEncounter()',w.c);ok(w.c.log.finish===1,'움직임 줄이기에서는 기다리지 않는다');}
{const w=world();w.run(7);w.boss.hp=0;vm.runInContext('finishEncounter()',w.c);w.run(.05);w.F.set(false);ok(w.c.log.finish===1,'장면 도중 꺼도 이야기는 이어진다');}
{const w=world();w.run(7);const old=w.c.room;w.c.room={id:'dist01',layer:'STORY',enemies:[],props:[]};w.c.zone='dist01';w.run(.1);const i=w.F.inspect();ok(i.mode===null&&i.roots===0&&i.meshes===0,'방을 나가면 모두 치운다');const a=w.c.log.attacks;w.c.room=old;w.c.zone='dist00';w.run(.3);ok(w.F.inspect().mode!==null,'돌아오면 다시 선다');}

// ── 끄기와 다른 방 ──
for(const[m,o]of[['끔',{store:{'storyworld.r2460.firstboss':'off'}}],['자동 검사 브라우저',{webdriver:true}],['다른 지역',{zone:'dist01'}],['함께하기',{coop:true}],['영화 모드',{cinema:true}],['무한생존',{room:{survivalR600:{}}}],['되찾아온 방',{room:{egoVisitId151:'x'}}],['사몽',{layer:'DREAM'}]]){const w=world(o);w.run(3);const i=w.F.inspect();ok(i.mode===null&&!w.F.owns()&&w.c.log.attacks===180&&w.c.zoom===1,`${m}: 원래 전투 그대로`);}
{const w=world({webdriver:true,store:{'storyworld.r2460.firstboss':'on'}});w.run(.3);ok(w.F.inspect().mode==='intro','자동 검사에서도 on 을 적으면 켜진다');}
{const w=world({zone:'dist00',boss:{nativeId:'other-boss'}});w.run(1);ok(w.F.inspect().mode===null,'다른 보스에게는 서지 않는다');}
{const w=world();w.run(1);w.c.time=0;w.run(30);w.boss.hp=640;w.run(20);w.boss.hp=200;w.run(20);w.boss.hp=0;w.run(8);const i=w.F.inspect();ok(i.stats.errors===0,'처음부터 끝까지 오류 0'+(i.lastError?': '+i.lastError:''));ok(i.bits<=180,'조각 수 상한');}
// ── 이어 붙인 곳 ──
{const rd=f=>fs.readFileSync(path.join(ROOT,'client-source',f),'utf8');ok(/R2460__\.owns\(e\)/.test(rd('boss-stage-r1641.js')),'R1641 등장 카드·전환 그림이 자리를 내준다');ok(/R2460__\.owns\(\)/.test(rd('boss-gimmick-r1640.js')),'R1640 2D 뿌리가 자리를 내준다');ok(/R2460__\?\.sig\?\.\(e,C\.rows,lead\)/.test(rd('boss-identity-r1346.js')),'R1346 고유 스킬이 진짜 뿌리를 부른다');
 const html=fs.readFileSync(path.join(ROOT,'runtime-text/index.html'),'utf8'),a=html.indexOf('src="./action-r2130.js"'),b=html.indexOf('src="./first-boss-stage-r2460.js"');ok(a>0&&b>a,'스크립트가 전투 연출(R2130) 뒤에 실린다');}
// ── 벨 때의 손맛(R2462) ── 피해·판정은 그대로, 뿌리 조각·심장의 움찔·짧은 멈칫만
{const w=world(),hit=(v=1,src)=>{w.c.__a=[w.boss,v,src];return vm.runInContext('hitEnemy(...__a)',w.c);},S=()=>w.F.inspect();w.run(8);const b0=S().bits,h0=w.boss.hp;ok(hit()===true&&w.boss.hp===h0-1,'벤 값은 그대로 들어간다');
 ok(S().stats.cutsIn===1&&S().bits>b0&&S().flinch>.3,'베면 뿌리 조각이 튀고 심장이 함께 움찔한다');hit();ok(S().stats.cutsIn===1,'같은 순간의 여러 피해는 한 번으로 센다');
 w.run(1);ok(S().flinch<.05,'움찔은 1초 안에 가라앉는다');w.run(2);const t=()=>w.c.time;let slow=[];for(let k=0;k<5;k++){hit();const a=t();w.run(.1);slow.push(+(t()-a).toFixed(3));w.run(.3);}
 ok(slow.slice(0,4).every(v=>v>.095)&&slow[4]<.07&&slow[4]>=.03,'이어 벤 다섯 번째에만 짧게 멈칫한다('+slow.join(', ')+')');ok(S().stats.deep===1,'깊은 한 칼은 다섯 번에 한 번');
 w.run(2);for(let k=0;k<3;k++){hit();w.run(.4);}w.run(2);for(let k=0;k<4;k++){hit();w.run(.4);}ok(S().stats.deep===1,'끊기면 처음부터 다시 센다');
 w.run(2);hit(1,{friendly:false});ok(S().stats.cutsIn===13,'적끼리 준 피해에는 반응하지 않는다');w.c.__x={hp:9,x:16,y:13};vm.runInContext('hitEnemy(__x,1)',w.c);ok(S().stats.cutsIn===13,'다른 적을 벨 때는 반응하지 않는다');}
{const w=world({calm:true});w.run(8);let a=w.c.time;for(let k=0;k<5;k++){w.c.__a=[w.boss,1];vm.runInContext('hitEnemy(...__a)',w.c);a=w.c.time;w.run(.1);}ok(near(w.c.time-a,.1,1e-3),'움직임 줄이기면 멈칫하지 않는다');}
// 고리를 블링크로 스치기
{const w=world();w.run(7);w.boss.hp=640;w.run(4);w.emit({type:'miss',e:w.boss});let n0=0;w.c.player.invReason='블링크 회피';w.run(9,1/60,()=>{const i=w.F.inspect(),q=i.ult&&i.ult.find(q=>!q.hit);if(q){w.c.player.invincible=.38;w.c.player.x=w.boss.x+Math.cos(q.a+Math.PI/2)*q.r;w.c.player.y=w.boss.y+Math.sin(q.a+Math.PI/2)*q.r;}});const i=w.F.inspect();ok(i.stats.grazes===3&&w.c.log.hurt.length===0,'블링크로 스친 고리마다 스침 연출, 피해 없음('+i.stats.grazes+')');}
// 기믹을 못 푸는 동안(R2510 의 pulse)
{const w=world();w.run(7);w.boss.hp=640;w.run(4);w.c.gim={spots:[{x:14,y:14,hits:0}]};w.emit({type:'start',e:w.boss,spots:[{x:14,y:14}]});w.run(12);ok(w.F.inspect().stats.ults===0,'첫 벌 전에는 고리가 없다');
 const h=w.boss.hp,r=w.F.inspect().roots;w.emit({type:'pulse',e:w.boss,n:1,kind:'heal'});ok(w.F.inspect().stats.pulses===1&&w.F.inspect().roots>r&&w.boss.hp===h,'벌 신호: 뿌리가 문지기를 다시 감싸고, 체력은 이쪽에서 건드리지 않는다');
 let p=null;w.run(4,1/60,()=>{p=w.F.inspect().ult;return !p;});ok(p&&p.length===3,'첫 벌 뒤에는 물건이 남아 있어도 고리 셋이 온다');w.run(12);const u=w.F.inspect().stats.ults;ok(u===1,'벌 하나에 고리도 한 번');
 w.emit({type:'pulse',e:w.boss,n:2,kind:'heal'});w.run(8);ok(w.F.inspect().stats.ults===2,'벌이 또 오면 고리도 또 온다');w.c.gim=null;w.emit({type:'solve',e:w.boss});p=null;w.run(9,1/60,()=>{p=w.F.inspect().ult;return !p;});ok(p&&p.length===2,'늦게라도 베면 고리가 하나 줄어든다');
 w.emit({type:'pulse',e:{},n:1});ok(w.F.inspect().stats.pulses===2,'다른 보스의 신호는 무시한다');}
// ── 분신·부하 ── 문지기에게 겹쳐 서지 않고, 큰 장면 동안에는 함께 멈춘다
{const w=world(),mk=(id,o)=>({id,hp:100,maxHp:100,x:w.boss.x+.3,y:w.boss.y+.2,spawnState:'active',r61Summoned:{version:1,owner:o,kind:'clone'},r61Clone:true});w.run(8);const a=mk('c1','b1'),b=mk('c2','other');w.c.room.enemies.push(a,b);w.run(.05);const d=e=>Math.hypot(e.x-w.boss.x,e.y-w.boss.y);
 ok(d(a)>=3&&Math.hypot(a.x-w.c.player.x,a.y-w.c.player.y)>=1.5&&Math.hypot(a.x-16,a.y-13)<=6,'분신은 문지기와 영웅에게서 떨어진 방 안에 솟는다('+d(a).toFixed(1)+'칸)');ok(d(b)<1,'이 문지기의 것이 아니면 그대로 둔다');ok(a.hp===100&&a.maxHp===100,'분신 체력은 그대로');
 const x=a.x,y=a.y;a.x+=1;w.run(.05);ok(Math.abs(a.x-x-1)<.2,'한 번만 옮긴다');w.boss.hp=640;w.run(.1);const ax=a.x,n=w.c.log.attacks;w.run(1);ok(near(a.x,ax)&&w.F.inspect().mode==='turn','국면이 바뀌는 동안 분신도 멈춘다');w.run(3);ok(a.x!==ax,'끝나면 다시 움직인다');
 const c=mk('c3','b1');w.c.blocked=()=>true;w.c.room.enemies.push(c);w.run(.05);ok(d(c)<1.5,'옮길 빈자리가 없으면 그대로 둔다');}
// ── 마지막 버팀 ── 큰 기술을 한 번 보이기 전에는 다음 문턱을 넘지 못한다. 한 방에 35% 넘게 깎는 영웅은 막지 않는다
{const go=(w,v)=>w.c.hitEnemy(w.boss,v,{});let w=world();w.run(8);
 for(let i=0;i<12;i++)go(w,100);ok(near(w.boss.hp,305)&&!w.c.log.kills,'첫 국면에서 몰아쳐도 둘째 국면을 건너뛰지 않는다('+w.boss.hp+')');
 w.run(.1);ok(w.F.inspect().stage===1&&w.F.inspect().mode==='turn','둘째 국면으로 바뀐다');w.run(3.4,1/60,()=>w.F.inspect().mode!=='ult');ok(w.F.inspect().mode==='ult','문턱에 닿아 있으면 기다리지 않고 큰 기술');
 go(w,200);ok(near(w.boss.hp,305),'큰 기술이 끝나기 전에는 셋째 국면으로 못 간다');w.run(6,1/60,()=>w.F.inspect().mode==='ult');go(w,10);w.run(.1);ok(w.F.inspect().stage===2,'끝나면 셋째 국면');
 w.c.gim={spots:[{hits:0}]};w.run(3.4,1/60,()=>w.F.inspect().mode==='turn');for(let i=0;i<5;i++)go(w,100);ok(near(w.boss.hp,100)&&!w.c.log.kills,'마지막 10% 에서 한 번 버틴다('+w.boss.hp+')');w.run(.1);
 ok(w.F.inspect().mode==='ult'&&w.F.inspect().ult.length===4,'기믹을 못 풀었어도 바로, 온전한 고리 넷');w.run(7,1/60,()=>w.F.inspect().mode==='ult');go(w,60);ok(near(w.boss.hp,40),'버팀은 한 번뿐');go(w,60);ok(w.c.log.kills===1&&w.boss.deadRecorded,'그다음엔 쓰러진다');
 w=world();w.run(8);go(w,1000);ok(w.c.log.kills===1,'한 방에 잡는 영웅은 막지 않는다');w=world();w.run(8);go(w,350);ok(near(w.boss.hp,650),'35% 한 방도 그대로');go(w,349);ok(near(w.boss.hp,305),'35% 아래 한 방은 문턱에 걸린다');
 w=world();w.run(8);go(w,349);go(w,349);w.run(.1);for(let i=0;i<6;i++)go(w,60);w.boss.hp+=9;w.run(3.4,1/60,()=>w.F.inspect().mode==='turn');w.run(.05);ok(w.F.inspect().mode==='ult','체력이 저절로 조금 차올라도 버팀은 바로 이어진다');
 w=world();w.run(8);w.c.log.kills=0;w.boss.hp=304;w.run(.02);ok(w.F.inspect().stage===1&&w.boss.hp===304,'지속 피해로 넘은 체력은 되돌리지 않고 국면만 차례로');
 w=world({zone:'dist01'});go(w,100);go(w,900);ok(w.c.log.kills===1,'다른 방은 그대로');w=world();w.run(8);w.F.set(false);for(let i=0;i<10;i++)go(w,100);ok(w.c.log.kills===1,'끄면 버팀도 없다');
 w=world({calm:true});w.run(8);for(let i=0;i<12;i++)go(w,100);ok(near(w.boss.hp,305),'움직임 줄이기에서도 싸움 차례는 같다');}
// ── 변신의 깃 ── 몸을 가리지 않게 날개 쪽(문지기 뒤, 양옆)에서 바깥으로 흩어진다
{const f=world().F.pure.moult||(()=>[{x:0,y:0,vx:0,vy:0,s:1}]);let ok1=true,ok2=true,ok3=true,L=0,R=0;for(let k=0;k<50;k++){const l=f();if(l.length>8)ok3=false;for(const b of l){const side=(b.x-b.y)*Math.SQRT1_2,vs=(b.vx-b.vy)*Math.SQRT1_2;if(!(b.x+b.y<-.3&&b.vx+b.vy<=.01))ok1=false;if(!(Math.abs(side)>=.6&&side*vs>0&&Math.abs(vs)>=1.2))ok2=false;if(!(b.s<=.3))ok3=false;side>0?R++:L++;}}
 ok(ok1,'깃은 문지기 뒤에서 나와 앞으로 오지 않는다');ok(ok2&&L===R&&L>0,'양옆으로 고르게, 바깥으로 흩어진다');ok(ok3,'여덟 장 이하, 등장 때의 절반 크기');}
// ── 끌어당김 ── 구석까지 간 문지기는 국면이 바뀔 때 뿌리가 한가운데로 끌어온다
{const go=(o,px,py)=>{const w=world(o);w.run(7);w.c.player.x=px;w.c.player.y=py;w.boss.hp=640;const at=[];let far=0,last=null;w.run(3.4,1/60,()=>{if(last)far=Math.max(far,Math.hypot(w.boss.x-last[0],w.boss.y-last[1]));last=[w.boss.x,w.boss.y];if(w.F.inspect().mode==='turn')at.push(last);return true;});return{w,at,far,b:at[at.length-1]};};
 const off=b=>Math.hypot(b[0]-16,b[1]-13),hero=(r)=>Math.hypot(r.b[0]-r.w.c.player.x,r.b[1]-r.w.c.player.y);
 let r=go({boss:{x:19.6,y:9.2}},20.4,8.5);ok(off(r.b)<=1,'구석에서 한가운데로 끌려온다('+off(r.b).toFixed(2)+')');ok(r.far<=.35,'순간이동하지 않고 미끄러져 온다('+r.far.toFixed(2)+')');ok(Math.hypot(r.w.boss.homeX-16,r.w.boss.homeY-13)<.01,'돌아갈 자리도 함께 바뀐다');
 r=go({boss:{x:17,y:13.6}},18.4,15);ok(Math.hypot(r.at[120][0]-r.at[0][0],r.at[120][1]-r.at[0][1])<.05,'가운데 가까이 있으면 그대로');
 r=go({boss:{x:19.6,y:9.2}},16.1,13.1);ok(hero(r)>=1.35&&off(r.b)<=2.2,'한가운데에 영웅이 서 있으면 겹치지 않고 곁에 선다('+hero(r).toFixed(2)+')');
 r=go({boss:{x:19.6,y:9.2}},16,13);ok(hero(r)>=1.35&&Number.isFinite(r.b[0]),'영웅이 정확히 한가운데여도 자리가 정해진다');}
// ── 렉 ── 어둠에 묻혀 안 보이는 겹은 싸우는 동안만 쉬고, 이름 폭은 장면마다 다시 재지 않는다
{const v=world().F.pure.veiled||(()=>null);ok(['turn','fight','ult'].every(m=>v('r1740-glow',m,.7)===true&&v('r1740-flow-3',m,.7)===true&&v('r1740-shade',m,.7)===true),'싸우는 동안 맵의 옅은 빛·흐름·그늘은 쉰다');
 ok(['r1740-decal','r1740-floor','r204-ground','r452-fringe','r2460-ground','r1740-glowworm',''].every(n=>v(n,'fight',.7)===false),'바닥 무늬와 다른 겹은 그대로 그린다');
 ok(v('r1740-glow','sleep',.6)===false&&v('r1740-glow','dead',.3)===false&&v('r1740-glow','gone',1)===false&&v('r1740-glow','intro',.9)===false&&v('r1740-glow','intro',.3)===true,'깨기 전과 쓰러진 뒤에는 맵의 빛이 돌아오고, 등장은 어두워진 다음에 쉰다');
 ok(['sleep','intro','fight','dead'].every(m=>v('r300-fog-1',m,.7)===true&&v('r98-sky-haze',m,.7)===true),'옛 안개는 늘 쉰다');
 {const o=(name,mask=4,children=[])=>({name,layers:{mask},children}),h=world().F.pure.hush||(()=>{}),glow=o('r1740-glow'),off=o('r1740-glow',0),decal=o('r1740-decal'),fog=o('r300-fog-0',2),ground=o('r204-ground'),r={scene:{children:[fog,o('',1)]},spatialRoot:{children:[ground,o('r1740-floor',1,[decal,glow,off])]}},H=new Map();
  h(r,'fight',.7,H);ok(glow.layers.mask===0&&fog.layers.mask===0&&decal.layers.mask===4&&ground.layers.mask===4,'맵 묶음 속에 든 빛까지 찾아 쉬게 한다');h(r,'fight',.7,H);h(r,'dead',.4,H);ok(glow.layers.mask===4&&fog.layers.mask===0&&off.layers.mask===0,'쓰러지면 빛만 원래 값으로 돌아오고, 남이 꺼 둔 것은 켜지 않는다');h({scene:{children:[]}},'fight',.7,H);ok(true,'맵 묶음이 없어도 오류 없음');}
 const W=require('../r1640/world.cjs').world({canon:true}),e=W.E.mk('dist00-boss',18,15,{cd:99});e.hp=600;W.run(6);let n=0;const m0=W.E.ctx?.measureText;if(m0)W.E.ctx.measureText=t=>{n++;return m0(t);};const seen=()=>W.E.drawn.filter(d=>d.text&&/굵은 뿌리/.test(d.text)).map(d=>[d.text,d.x,d.y].join());
 W.E.draw();const a=seen();n=0;for(let i=0;i<30;i++)W.E.draw();ok(!!m0&&W.g.active()&&a.length===1&&n<=1,'굵은 뿌리 이름의 폭은 서른 장면에 많아야 한 번 잰다('+n+')');ok(seen().join()===a.join(),'이름 자리는 그대로');W.run(2.5);n=0;W.E.draw();ok(n===1,'글꼴이 늦게 와도 곧 다시 잰다('+n+')');}
/* 처치 장면은 처음 한 번만 온전히(5초), 다음부터는 3초 남짓. 이야기는 어느 쪽이든 꼭 한 번 이어진다 */
{const kill=o=>{const w=world(o);w.run(8);w.boss.hp=0;w.run(.05);vm.runInContext('finishEncounter()',w.c);let at=0;w.run(8,1/60,t=>{if(w.c.log.finish){at=t;return false;}});w.run(3);return{w,at,n:w.c.log.finish};};
 const a=kill(),b=kill({store:Object.fromEntries(a.w.store)}),c=kill({store:{'storyworld.r2460.seen':'1'}});
 ok(a.at>4.5&&a.at<6.5&&a.n===1,'처음 쓰러뜨리면 장면 전체('+a.at.toFixed(1)+'초)');ok(b.at>2.6&&b.at<3.6&&b.n===1,'두 번째부터는 3초 남짓('+b.at.toFixed(1)+'초)');
 ok(Math.abs(c.at-a.at)<.2,'등장만 보고 아직 못 쓰러뜨렸으면 처치 장면은 처음 것 그대로');ok(b.w.F.inspect().mode==='dead'&&b.w.F.inspect().t>5.2,'짧은 장면도 뿌리가 가라앉는 데까지 간다');}
console.log(`R2460 ${n-bad}/${n}`);process.exit(bad?1:0);
