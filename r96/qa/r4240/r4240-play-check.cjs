// R4240 소규모 전투(늪지대 dist02 를 자세히, R4241 이 넓힌 지역은 여덟 곳) — 보스 앞 가운데 방에서 동시에 셋까지만 싸우고 나머지는 이어서 걸어 들어오는지, 보상 합계·저장·다른 지역이 그대로인지.
//  빌드된 진짜 게임을 Node 안에서 돌린다. 그림·GPU·손맛 검증은 아니다.
'use strict';const {openGame,hyp}=require('../r1672/real-engine.cjs');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'ok   ':'FAIL ')+name+(d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
(async()=>{
 /* 777 은 레벨이 끝까지 올라 경험치를 잴 수 없다 → 새 여정에서 시험 지역까지 깬 것으로 두고 시작 */
 const G=await openGame({cheat:false}),{run,step,warp}=G;for(const [id,t] of [...G.h.timerTasks])if(t.f?.name==='gate')G.h.timerTasks.delete(id);for(let i=0;i<120;i++)G.pump(.25);
 const open=z=>run(`(()=>{const o=__STORYWORLD_STORY_PROFILE_R54__.campaignOrder.map(x=>x.id||x),n=o.indexOf('${z}');world={};o.forEach((id,i)=>{progress.STORY[id]=i<n;if(i<=n)visited.add('STORY:'+id);if(!(i<n)){delete progress.STORY[id];return;}player.progressionR62.clears['STORY:'+id]=true;for(const p of ['pre','post','body','firstPost','awakenPre'])for(let k=0;k<6;k++)readScenes.add('STORY:'+id+':'+p+':'+k);});serializeSave();room=null;})()`);
 const S=()=>run('window.__STORYWORLD_SMALL_FIGHTS_R4240__');ok('소규모 전투 겹이 있다',!!S());
 run(`window.__q={field:e=>e.hp>0&&!e.deadRecorded&&!e.boss&&!(e.midboss&&!e.wardChampionR81)&&!e.r61Summoned&&!e.r61Clone,phase:()=>__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase};
  window.__up=()=>room.enemies.filter(e=>__q.field(e)&&e.spawnState==='active');window.__all=()=>room.enemies.filter(__q.field);
  window.__kill=e=>{for(let i=0;i<9&&e.hp>0;i++)hitEnemy(e,1e9,{kind:'test'});if(e.hp>0){e.hp=0;killEnemy(e);}};`);
 /* 손으로만 싸우게: 자동 전투·소환수를 멈춘다 */
 const still=()=>run("auto=false;guide=false;player.attackCD=99;player.specialCD=99");
 const fresh=async z=>{open(z);await run(`enterRegion('${z}',null,{fastTravelR63:true,layer:'STORY',difficultyR63:'normal'})`);for(let i=0;i<40&&run('loading');i++)await step(.1);G.skip();};
 const rally=async z=>{await fresh(z);still();const g=run('room.exploration.worldWardR81.gatherAnchor');await warp(g.x,g.y);for(let i=0;i<60&&run('__q.phase()')!=='rally';i++)await step(.1);const got=run('__q.phase()')==='rally';/* 들어서자마자 순간이동한 시험이라 지역 첫머리의 홑몹(R1206)이 이제야 한 장면 섰다가 숨는다: 그 뒤부터 센다 */await step(.4);still();return got;};
 const on=v=>{const s=S();if(s)s.set({on:v});};

 // ① 보상·끝까지: 나온 적을 바로바로 쓰러뜨려도 셋을 넘지 않고, 켬/끔의 경험치·처치 목록이 같다
 const sweep=async()=>{const entered=await rally('dist02'),ids=run('__all().map(e=>e.id)'),champ=run('__all().filter(e=>e.wardChampionR81).map(e=>e.id)');const h=run("__all().flatMap(e=>__STORYWORLD_MOB_DENSITY_R3740__.heirs(e))");
  run('player.level=1;player.xp=0');const shown=run('__all().length-(window.__STORYWORLD_SMALL_FIGHTS_R4240__?.spares(room)||0)');const seen=new Set(),first=new Map();let peak=0,sec=0;
  for(let i=0;i<4000&&run('__q.phase()')==='rally';i++){still();const up=run('__up().map(e=>({id:e.id,x:e.x,y:e.y,d:Math.hypot(e.x-player.x,e.y-player.y)}))');peak=Math.max(peak,up.length);for(const e of up)if(!seen.has(e.id)){seen.add(e.id);first.set(e.id,{i,d:e.d});}
   if(i%30===29)run('{const e=__up().sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];if(e)__kill(e);}');await step(1/30);sec+=1/30;}
  const done=run('[...(room.defeatedActorIds||[])]');return{entered,ids,shown,champ,h,peak,seen,first,sec:+sec.toFixed(0),phase:run('__q.phase()'),xp:run('({lv:player.level,xp:player.xp})'),dead:[...ids,...h].filter(id=>done.includes(id)).length,total:ids.length+h.length,drops:run('(room.passivePointDropsR64||[]).length')};};
 on(true);const A=await sweep();on(false);const B=await sweep();on(true);
 ok('가운데 방에 스물 넘게 모인다(시험 조건)',A.entered&&A.ids.length>20&&A.champ.length===4,{모인:A.ids.length,중간보스:A.champ.length});
 ok('동시에 선 적이 셋을 넘지 않는다',A.peak<=3&&A.peak>=2,A.peak);
 ok('끄면 예전처럼 여럿이 함께 선다(회귀 대조)',B.peak>=6,B.peak);
 ok('중간보스 넷은 모두 나온다',A.champ.every(id=>A.seen.has(id)));
 ok('끝까지 멈추지 않고 문이 열린다',A.phase==='door'&&B.phase==='door',{켬:[A.phase,A.sec],끔:[B.phase,B.sec]});
 ok('화면의 남은 적 수는 실제로 나설 적만 센다',A.shown>0&&A.shown<=16&&A.shown<A.ids.length&&B.shown===B.ids.length,{켬:A.shown,끔:B.shown});ok('경험치 합계가 끈 판과 같다',A.xp.lv===B.xp.lv&&Math.abs(A.xp.xp-B.xp.xp)<1&&B.xp.lv<90&&B.xp.lv+B.xp.xp>2,{켬:A.xp,끔:B.xp});
 ok('모인 적이 모두 쓰러진 것으로 적힌다(물려받은 것까지)',A.dead===A.total&&B.dead===B.total,{켬:[A.dead,A.total],끔:[B.dead,B.total]});
 ok('뒤에 오는 적은 눈앞에서 솟지 않는다: 열에 아홉은 여덟 칸 밖에서',(l=>l.length>=6&&l.filter(v=>v.d>8).length>=l.length*.9)([...A.first.values()].filter(v=>v.i>3)),[...A.first.values()].map(v=>[v.i,+v.d.toFixed(1)]));

 // ② 아무도 안 잡을 때도 셋 이하, 걸어온 적이 실제로 영웅 곁에 닿는다
 await rally('dist02');let peak=0,who=null;await step(40,()=>{still();const k=run('__up().length');if(k>peak){peak=k;who=run("__up().map(e=>[e.id,e.name,!!e.wardChampionR81,+Math.hypot(e.x-player.x,e.y-player.y).toFixed(1),+(e.hp/e.maxHp).toFixed(2)].join())");}});ok('40초 동안 손을 놓아도 셋 이하',peak<=3,[peak,who]);
 run('for(const e of __up())if(!e.wardChampionR81)__kill(e)');let came=null,near=null,sec=0;const got=()=>run('__up().filter(e=>e.wardChampionR81).map(e=>Math.hypot(e.x-player.x,e.y-player.y))[0]');await step(16,()=>{still();sec+=1/30;const d=got();if(d>0&&came===null)came=sec;if(d<5&&near===null)near=sec;});ok('중간보스가 부른 지 4초 안에 영웅 곁까지 걸어온다(멀찍이 멈춰 서지 않는다)',came!==null&&near!==null&&near-came<=4,[came,near]);

 // ③ 싸우다 저장하고 이어하기
 run('{const e=__up()[0];if(e)__kill(e);}');await step(.2);
 const left=run('__all().map(e=>e.id).sort()'),raw=run('serializeSave()'),gone=run('[...room.defeatedActorIds]');G.h.context.__raw=typeof raw==='string'?raw:JSON.stringify(raw);run('window.__old=room');const said=await run('restoreSave(JSON.parse(__raw))');for(let i=0;i<60&&run('loading');i++)await step(.1);G.skip();still();await step(.3);
 const back=run('__all().map(e=>e.id).sort()');ok('이어하기가 되었다(방이 새로 섰다, 시험 조건)',said!==false&&run('room!==__old'),said);ok('이어하면 남은 적이 저장과 같다(사라지지도 되살아나지도 않는다)',run('__q.phase()')==='rally'&&JSON.stringify(left)===JSON.stringify(back)&&!back.some(id=>gone.includes(id)),{저장:left.length,이음:back.length,되살아남:back.filter(id=>!left.includes(id)).map(id=>[id,gone.includes(id)]),단계:run('__q.phase()')});
 peak=0;await step(6,()=>{still();peak=Math.max(peak,run('__up().length'));});ok('이어한 뒤에도 셋 이하',peak<=3&&peak>=1,peak);
 for(let i=0;i<3000&&run('__q.phase()')==='rally';i++){still();if(i%30===29)run('{const e=__up()[0];if(e)__kill(e);}');await step(1/30);}ok('이어한 싸움도 끝까지 간다',run('__q.phase()')==='door',run('__q.phase()'));

 // ④ 보스가 부르는 졸개
 const cap=run("(()=>{const C=__STORYWORLD_SUMMONS_R61__;return C.capacity(room).free;})()");ok('시험 지역에서는 보스 곁 졸개가 둘까지',cap===2,cap);
 const cap2=run("(()=>{const o=room.enemies;try{room.enemies=[...o,...[1,2].map(i=>({id:'t'+i,hp:1,maxHp:1,spawnState:'active',r61Summoned:{kind:'minion'}}))];return __STORYWORLD_SUMMONS_R61__.capacity(room).free;}finally{room.enemies=o;}})()");ok('둘이 서 있으면 더 부르지 않는다',cap2===0,cap2);
  const cap3=run("(()=>{const o=room.enemies,b=o.find(e=>e.boss&&e.hp>0);try{room.enemies=[...o,{id:'t1',hp:1,maxHp:1,spawnState:'active',r61Summoned:{kind:'minion'}},{id:'t2',hp:1,maxHp:1,spawnState:'active',r61Clone:true,r61Summoned:{kind:'clone'}}];const c=__STORYWORLD_SUMMONS_R61__.capacity(room,b);return[c.free,c.any,c.cloneFree];}finally{room.enemies=o;}})()");ok('졸개 한도는 보스의 둘째 분신을 막지 않는다',cap3[0]===0&&cap3[1]>=1&&cap3[2]===1,cap3);

 // ⑥ 겹침·가림(12-31 심사 8.31): 한 판의 둘은 이름과 종류가 다르고, 다른 쪽에서 들어오고, 하나가 겨루는 동안 다른 하나는 비켜 선다
 for(const [diff,lead] of [['normal',1],['hard',2]]){await rally('dist02');run(`room.difficultyR63='${diff}'`);
  const seen=new Set(run('__up().map(e=>e.id)')),from=[];let same=0,two=0,lap=0,lapN=0,veil=0,veilN=0,over=0;
  for(let i=0;i<4500&&run('__q.phase()')==='rally';i++){still();const u=run(`(()=>{const D=__STORYWORLD_DUEL_R1685__,L=__up(),B=(a,b,w,h)=>Math.max(0,1-Math.abs((a.x-a.y)-(b.x-b.y))/w)*Math.max(0,1-Math.abs((a.x+a.y)-(b.x+b.y))/2/h),N=L.filter(e=>Math.hypot(e.x-player.x,e.y-player.y)<6);let m=0;for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)m=Math.max(m,B(N[i],N[j],1.5,2.2));
    const f=N.some(e=>{const v=((e.x+e.y)-(player.x+player.y))/2,w=(e.x-e.y)-(player.x-player.y);return v>0&&Math.max(0,1-Math.abs(w)/1.25)*Math.max(0,1-v/1.9)>.3;});
    const P=L.filter(e=>!e.wardChampionR81),same=P.some((e,i)=>P.some((o,j)=>j>i&&o.name===e.name));
    return{same,near:N.length,m,f,lead:D.inspect().leads,L:L.map(e=>({id:e.id,a:Math.atan2(e.y-player.y,e.x-player.x),d:Math.hypot(e.x-player.x,e.y-player.y)}))};})()`);
   for(const e of u.L)if(!seen.has(e.id)){seen.add(e.id);if(e.d>8)from.push(e.a);}
   if(u.L.length>1)two++,same+=u.same;if(u.near>1)lapN++,lap+=u.m>.3;if(u.near)veilN++,veil+=u.f;over=Math.max(over,u.lead);
   /* 한 놈씩 6초쯤 겨룬다 */if(i%180===179)run('{const e=__up().sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];if(e)__kill(e);}');await step(1/30);}
  const turn=from.slice(1).map((a,i)=>Math.abs(Math.atan2(Math.sin(a-from[i]),Math.cos(a-from[i])))),tag=diff==='hard'?'하드':'보통';
  ok(tag+': 이름표가 같은 둘이 함께 서지 않는다',two>60&&same===0,{둘이상:two,겹친이름:same});
  ok(tag+': 잇달아 들어오는 적은 다른 쪽에서 온다(열에 일곱은 60도 넘게 벌어짐)',turn.length>=5&&turn.filter(v=>v>1.05).length>=turn.length*.7,turn.map(v=>+v.toFixed(1)));
  ok(tag+': 한꺼번에 나서는 보통 몹은 '+lead+'까지',over<=lead&&over>=1,over);
  ok(tag+': 가까이 선 둘의 몸이 3할 넘게 겹치는 시간은 셋에 하나를 넘지 않는다',lapN>60&&lap/lapN<=.34,+(lap/lapN).toFixed(2));
  ok(tag+': 영웅 앞을 가리는 시간은 여덟에 하나를 넘지 않는다',veilN>60&&veil/veilN<=.125,+(veil/veilN).toFixed(2));}

 /* 벽 앞에 붙어 선 영웅에게도 둘이 한 줄로 겹쳐 들어오지 않는다: 문 앞 북쪽 벽(재촬영 12초의 자리) */
 for(const spot of [[0,0],[2.5,-2.5],[0,-4],[8.3,1.6],[7,-1],[5,-3]]){await rally('dist02');run(`{const g=room.exploration.worldWardR81.gatherAnchor;for(let k=1;k>0;k-=.1){const x=g.x+${spot[0]}*k,y=g.y+${spot[1]}*k;if(!blocked(x,y,.3,room)){player.x=x;player.y=y;break;}}}`);await step(.2);run('for(const e of __up())__kill(e)');const born=new Map();let clash=0;
  await step(16,()=>{still();run('player.hp=player.maxHp||player.hp;{const L=__up(),near=L.filter(e=>Math.hypot(e.x-player.x,e.y-player.y)<4.6);if(near.length&&near.length===L.length&&(L.length>1||near[0].wardChampionR81))for(const e of near)__kill(e);}');const L=run("__up().map(e=>({id:e.id,x:e.x,y:e.y,d:Math.hypot(e.x-player.x,e.y-player.y)}))"),far=L.filter(e=>e.d>4);for(const e of L)born.set(e.id,1);for(let i=0;i<far.length;i++)for(let j=i+1;j<far.length;j++)if(Math.abs((far[i].x-far[i].y)-(far[j].x-far[j].y))<1.2&&Math.abs((far[i].x+far[i].y)-(far[j].x+far[j].y))<2.6)clash++;});
  ok('걸어 들어오는 둘이 겹쳐 오지 않는다 '+spot.join(),born.size>=4&&clash<=6,{본적:born.size,겹친장면:clash});}
 /* 재촬영 11~14초: 같은 쪽에서 들어온 둘 가운데 앞선 몹이 멈춰 주문을 외면, 뒤에 온 몹이 비켜 지나간다 */
 await rally('dist02');run('window.__two=null;for(const e of __up())if(!e.wardChampionR81)__kill(e)');let placed=0,passed=0,laps=0;
 await step(14,()=>{still();run('player.hp=player.maxHp||player.hp;for(const e of __up())if((e.wardChampionR81||e.r1206Fill)&&!window.__two)__kill(e)');
  const v=run(`(()=>{const L=__up().filter(e=>!e.wardChampionR81);if(!window.__two){if(L.length<2)return null;const D=e=>Math.hypot(e.x-player.x,e.y-player.y),[a,b]=L.sort((u,v)=>D(u)-D(v)),/* b 는 방금 걸어 들어선 쪽 */ok=k=>{for(let i=0;i<24;i++){const f=k+i*Math.PI/12,c=Math.cos(f),s=Math.sin(f);let g=true;for(let d=1;d<=9.5;d+=.5)for(const w of[-1.3,0,1.3])if(blocked(player.x+c*d-s*w,player.y+s*d+c*w,.3,room))g=false;if(g)return[c,s];}return null;},f=ok(Math.PI);if(!f)return'좁음';if(b.r1206Fill||D(b)<8)return null;window.__two={a,b,x:player.x+f[0]*5,y:player.y+f[1]*5};b.x=player.x+f[0]*9;b.y=player.y+f[1]*9;b.nav=[];}
   const{a,b,x,y}=window.__two;a.x=x;a.y=y;a.attack=null;const w=(a.x-a.y)-(b.x-b.y),v=(a.x+a.y)-(b.x+b.y);return{lap:Math.abs(w)<1&&Math.abs(v)<1.6,d:Math.hypot(b.x-player.x,b.y-player.y)};})()`);
  if(v?.d){placed++;laps+=v.lap;if(v.d<4.6)passed=1;}});
 ok('멈춰 선 몹을 뒤에 온 몹이 뚫고 지나가지 않는다',placed>60&&passed===1&&laps<=4,{잰장면:placed,지나감:passed,겹친장면:laps});
 /* 느린 컴퓨터(1초 30장)에서도 금빛 이름표가 달린 우두머리에 흰 이름을 또 쓰지 않는다 */
 await rally('dist02');const pl=run(`(()=>{const e=room.enemies.find(o=>o.hp>0&&o.squadLeaderR373),s=e.spawnState;e.spawnState='active';cam.x=player.x;cam.y=player.y;e.x=player.x+1;e.y=player.y;const has=()=>__STORYWORLD_MOB_SQUADS_R373__.plates().some(q=>q.id===e.id);drawEnemy(e);const a=has();time+=1/30;const b=has();time+=1;const c=has();time-=1+1/30;e.spawnState=s;return[a,b,c];})()`);ok('이름표는 다음 장면까지 기억하고 1초 뒤엔 잊는다',pl[0]&&pl[1]&&!pl[2],pl);

 // ⑤ 끄면 다른 지역도 예전 묶음 그대로(R4241 부터 모든 지역이 소규모라, 끈 판을 대조로 삼는다)
 on(false);await rally('dist04');const o=run('({up:__up().length,all:__all().length,cap:__STORYWORLD_SUMMONS_R61__.capacity(room).free,plan:__STORYWORLD_RALLY_WAVES_R905__.inspect().plan?.sizes})');ok('끄면 dist04 는 예전 묶음 그대로',o.up===o.plan?.[0]&&o.cap===6&&o.plan?.length===5&&S()?.planOf(run('room'))===null,o);on(true);
 // ⑥-2 넓힌 지역(R4241): 중간보스가 하나·둘·셋·넷인 곳. 셋까지만 서고, 중간보스가 모두 나오고, 문이 열리고, 경험치 합계가 끈 판과 같다
 for(const z of (process.env.ZONES||'dist00 ep1a09 ep1b02 dist06 u204 kair05 murder03 cult02').split(' ')){await rally(z);on(true);
  const pass=async v=>{on(v);const got=await rally(z),ids=run('__all().map(e=>e.id)'),h=run("__all().flatMap(e=>__STORYWORLD_MOB_DENSITY_R3740__.heirs(e))"),champ=run('__all().filter(e=>e.wardChampionR81).map(e=>e.id)');run('player.level=1;player.xp=0');let peak=0;const seen=new Set();
   for(let i=0;i<4000&&run('__q.phase()')==='rally';i++){still();for(const id of run('__up().map(e=>e.id)'))seen.add(id);peak=Math.max(peak,run('__up().length'));if(i%20===19)run('{const e=__up().sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];if(e)__kill(e);}');await step(1/30);}
   const done=run('[...(room.defeatedActorIds||[])]');return{got,n:ids.length,champ:champ.length,peak,all:champ.every(id=>seen.has(id)),phase:run('__q.phase()'),xp:run('[player.level,Math.round(player.xp)].join()'),dead:[...ids,...h].filter(id=>!done.includes(id)).length};};
  const a=await pass(true),b=await pass(false);on(true);
  ok(z+': 셋까지만 서고, 중간보스가 다 나오고, 문이 열리고, 보상이 끈 판과 같다',a.got&&a.n>8&&a.champ>0&&a.peak<=3&&a.all&&a.phase==='door'&&b.phase==='door'&&a.xp===b.xp&&a.dead===0&&b.peak>3,{켬:a,끔:b});}
 {/* ⑥-3 걸어 들어오는 동안만 몸빛 신호가 있다: 숨은 적·처음부터 선 적·다 들어온 적은 0 */on(true);await rally('dist04');const first=run('__up().map(e=>e.id)'),hi={};let bad0=0;const near={};
  for(let i=0;i<900;i++){still();run('player.hp=maxHP()');for(const [id,v,d,s] of run("room.enemies.filter(e=>e.hp>0).map(e=>[e.id,__STORYWORLD_SMALL_FIGHTS_R4240__.entering(e),Math.hypot(e.x-player.x,e.y-player.y),e.spawnState])")){hi[id]=Math.max(hi[id]||0,v);if(v>0&&(s!=='active'||first.includes(id)))bad0++;if(d<2.5&&s==='active'&&v===0&&hi[id]>.9)near[id]=1;}if(i%90===60)run('{const e=__up()[0];if(e)__kill(e);}');await step(1/30);}
  ok('걸어 들어오는 적만 밝아지고, 곁에 닿으면 꺼진다',Object.values(hi).filter(v=>v>.9).length>=2&&Object.keys(near).length>=1&&bad0===0,{밝음:Object.values(hi).filter(v=>v>.9).length,꺼짐:Object.keys(near).length,bad0});}
 {/* ⑥-4 매서움은 줄어든 적의 몫만 채운다: 가운데 방의 몹은 걸리고, 수를 줄이지 않은 분신과 끈 판은 걸리지 않는다 */on(true);await rally('dist04');const bite=()=>run("(()=>{const S=__STORYWORLD_SMALL_FIGHTS_R4240__,e=__up()[0],c=e.r61Clone,n=()=>S.inspect().stats.bites,a=n();player.hp=maxHP();hurt(1,e);const b=n();e.r61Clone=true;hurt(1,e);e.r61Clone=c;const d=n();player.hp=maxHP();return[b-a,d-b];})()"),x=bite();on(false);const y=bite();on(true);
  ok('한 대의 세기는 가운데 방의 몹만 오르고 분신과 끈 판은 그대로',x[0]===1&&x[1]===0&&y[0]===0&&y[1]===0,{켬:x,끔:y});}
 {/* ⑥-5 끝 보스는 boss 가 아니라 midboss 로 적힌 지역이 많다(묶음 259 의 qa/r4098 이 찾음: 늪의 뿔악마 군주가 1.5배로 아팠다). 문지기(wardChampionR81)만 가운데 방의 몹으로 친다 */await rally('dist04');const bite=(mid,ward)=>run("(()=>{const S=__STORYWORLD_SMALL_FIGHTS_R4240__,e=__up()[0],o=[e.midboss,e.wardChampionR81],a=S.inspect().stats.bites;e.midboss="+mid+";e.wardChampionR81="+ward+";player.hp=maxHP();hurt(1,e);[e.midboss,e.wardChampionR81]=o;player.hp=maxHP();return S.inspect().stats.bites-a;})()");
  const b=[bite(true,false),bite(true,true),bite(false,false)];ok('끝 보스의 한 대는 그대로, 중간보스와 보통 몹만 오른다',b[0]===0&&b[1]===1&&b[2]===1,b);}
 for(const z of ['dist02','dist04','last302']){/* ⑥-6 진짜 보스 싸움에서: 보스의 한 대와 쉼이 켜나 끄나 같다 */await fresh(z);run(`(()=>{const W=__STORYWORLD_WORLD_COMBAT_R78__,e=room.enemies.find(e=>String(e.nativeId).startsWith('mb-')||e.boss);window.__lord=e;const ds=room.exploration.worldR74?.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'));if(ds){player.x=ds.x+.5;player.y=ds.y+1.2;}room.enemies=[e];W.settle();interact();if(ds)W.beginBoss();})()`);G.skip();
  for(let i=0;i<40&&run('__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase')!=='boss';i++){await step(.5);G.skip();}
  const r=run(`(()=>{const S=__STORYWORLD_SMALL_FIGHTS_R4240__,e=window.__lord,a=S.inspect().stats.bites;player.hp=maxHP();hurt(1,e);player.hp=maxHP();return{ph:__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase,b:S.inspect().stats.bites-a,boss:!!e.boss,mid:!!e.midboss,id:e.nativeId};})()`);ok(z+' 보스의 한 대는 그대로',r&&r.id.startsWith('mb-'+z)&&r.ph==='boss'&&r.b===0,r);}
 ok('도는 동안 오류 0',S()&&S().inspect().stats.errors===0&&run('__STORYWORLD_RALLY_WAVES_R905__.inspect().stats.errors')===0,S()&&S().inspect());
 console.log(`R4240 play: ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
