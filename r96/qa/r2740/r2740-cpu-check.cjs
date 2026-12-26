'use strict';
// R2740 — 배치·소환 영웅을 최신 3D 로 세우고, 배치를 뺀 소환은 부른 영웅마다 한 명(EGO 만 둘)으로.
//  사용자 2026-12-26 01:28Z "무한생존배치 및 ego가 영웅소환, 여러 영웅들이 영웅을 소환하는 스킬사용하면 최신고품질3d영웅으로 소환해주고 배치를 제외한 영웅소환은 하나의 영웅만 …
//   소환된영웅사라지면 새로 소환하도록 ego는 최대 2영웅만 동시소환가능하도록".
// 빌드된 site 의 실제 게임 코드를 Node 안에서 돌린다(화면 픽셀·GPU 검증 아님).
const {createHarness}=require('../harness.cjs');
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' '+JSON.stringify(d)));};
const wait=async k=>{for(let i=0;i<k;i++)await new Promise(r=>setImmediate(r));};
const G0=f=>{try{return f();}catch(_){return null;}};
(async()=>{
 const h=createHarness({timeoutMs:120000}),run=s=>h.run(s);
 await h.boot();await h.start();run('for(let i=0;i<70&&storyScene;i++)advanceScene();if(modal)closePanel(true);auto=false;guide=false;settings.autoSkill=false;modal=loading=false;');await wait(6);
 run(`__STORYWORLD_PASSIVE_UNLOCK_R1025__.set(false);__STORYWORLD_SKILL_UNLOCK_R1275__.set(false);
  window.qFoes=()=>{const L=room.enemies.filter(e=>!e.boss).slice(0,3);room.enemies=L;L.forEach((e,i)=>{e.x=player.x+1.5;e.y=player.y+i*.4-.4;e.hp=e.maxHp=1e9;e.speed=0;e.damage=0;});return L.length;};
  window.qStep=n=>{for(let i=0;i<n;i++){qFoes();player.hp=maxHP();tick(.05);}};
  window.qHero=(id,ego)=>{player.hero=id;player.egoSovereignR1046=!!ego;player.r720Ally===undefined;};
  window.qNames=()=>({ego:__STORYWORLD_EGO_SUMMON_R1157__.inspect().summons.map(s=>s.hero),squad:__STORYWORLD_HUNTER_SQUAD_R952__.bodies().map(b=>b.hero),seoha:__STORYWORLD_SEOHA_EPOCH_R949__.inspect().summons.map(s=>s.hero)});`);
 ok(run('qFoes()')>0,'준비: 허수아비 적');
 // ── 소환 수 ──
 const U='__STORYWORLD_PASSIVE_UNLOCK_R1025__';
 ok(run(U+".summonCount('seoha')")===1,'서하 소환 수(모두 열림) = 1',run(U+".summonCount('seoha')"));
 run(U+'.set(true)');for(const lv of [15,25,75,777])ok(run(`(()=>{const k=player.level;player.level=${lv};const v=${U}.summonCount('seoha');player.level=k;return v;})()`)===1,'서하 소환 수 Lv'+lv+' = 1');
 ok(run(`(()=>{const k=player.level;player.level=1;const v=${U}.summonCount('seoha');player.level=k;return v;})()`)===0,'경계: 배우기 전(Lv1)에는 0');run(U+'.set(false)');
 {run("qHero('seoha');window.qA=__STORYWORLD_SEOHA_EPOCH_R949__;ensureImages(['hunter','slayer','michaela','gunner','hwando','lauren','neon'].flatMap(id=>heroPaths(id)))");await wait(40);
  const seen=[];for(let k=0;k<3;k++){run("qA.qaReset();qA.qaForce('heroes');qA.qaRandom(()=>0);qFoes();hitEnemy(room.enemies[0],1,{kind:'basic',sourceHero:'seoha'});qA.qaRandom(null)");const a=run('qNames()').seoha;seen.push(a.length);
   if(k===0){run("qA.qaForce('heroes');qA.qaRandom(()=>0);for(let i=0;i<12;i++){qStep(4);hitEnemy(room.enemies[0],1,{kind:'basic',sourceHero:'seoha'});}qA.qaRandom(null)");ok(run('qNames()').seoha.length===1,'서하: 살아 있는 동안 또 불러도 한 명',run('qNames()'));}
   run('qStep(180)');ok(run('qNames()').seoha.length===0,'서하: 시간이 지나면 사라짐 '+k,run('qNames()'));}
  ok(seen.every(x=>x===1),'서하: 부를 때마다 정확히 한 명, 사라진 뒤 새로 부름',seen);}
 {run("qHero('hunter');window.qH=__STORYWORLD_HUNTER_SQUAD_R952__");for(const tier of ['call','shade','squad']){run(`qH.force('${tier}');qFoes();player.attackCD=0;target=room.enemies[0].id;basicAttack();`);const b=run('qNames()').squad;
   ok(b.filter(x=>x!=='hunter').length===1,'헌터 '+tier+': 부른 다른 영웅은 한 명',b);run(`qH.force('${tier}');player.attackCD=0;basicAttack();`);ok(run('qNames()').squad.filter(x=>x!=='hunter').length===1,'헌터 '+tier+': 살아 있는 동안 겹쳐 부르지 않음');run('qStep(170)');ok(run('qNames()').squad.length===0,'헌터 '+tier+': 시간이 지나면 사라짐');}}
 {run("qHero('hwando',true);window.qE=__STORYWORLD_EGO_SUMMON_R1157__");const E=()=>run('qNames()'),ready=run('!!qE.qaSummon()');ok(ready,'EGO: 첫 소환');run('qE.qaSummon()');ok(E().ego.length===2,'EGO: 동시에 둘까지',E());run('qE.qaSummon()');ok(E().ego.length===2,'EGO: 셋째는 거절',E());run('qStep(150)');
  run('qE.set(false);qE.set(true)');
  // 헌터만 나오게 골라 부른다
  const call=id=>run(`(()=>{qHero('hwando',true)/* 게임 시간이 흐르면 아직 열지 않은 형상 표시는 꺼진다 */;for(let i=0;i<400;i++){const v=i/400;qE.qaRandom(()=>v);const k=qE.inspect().live;if(!qE.qaSummon())return null;const s=qE.inspect().summons;if(s[s.length-1].hero==='${id}'){qE.qaRandom(null);return '${id}';}qE.set(false);qE.set(true);}return null;})()`);
  // EGO 는 그림이 온 영웅만 부른다. 그림은 뒤늦게 오므로 올 때까지 기다린다
  const come=async id=>{for(let i=0;i<40;i++){if(call(id)===id)return true;await new Promise(f=>setTimeout(f,100));}return false;};
  ok(await come('hunter'),'준비: EGO 가 헌터를 부름',E());run(`window.qB=qE.bodies()[0];qE.qaAs(qB,()=>{qH.force('squad',qB);qFoes();qB.attackCD=0;target=room.enemies[0].id;basicAttack();})`);
  let q=E(),total=q.ego.length+q.squad.filter(x=>x!=='hunter').length;ok(total===2,'EGO+헌터: 헌터가 부른 슬레이어까지 둘',q);
  run('qE.qaSummon()');q=E();ok(q.ego.length+q.squad.filter(x=>x!=='hunter').length===2,'EGO: 헌터가 부른 슬레이어가 있으면 더 부르지 않음',q);
  run('qE.set(false);qE.set(true);qStep(2)');ok(E().squad.length===0,'EGO 소환이 끝나면 헌터가 부른 슬레이어도 함께 사라짐',E());
  ok(await come('hunter'),'준비: 다시 헌터');run('qE.qaSummon()');ok(E().ego.length===2,'준비: 둘째도 부름',E());
  run(`window.qB=qE.bodies()[0];qE.qaAs(qB,()=>{qH.force('call',qB);qFoes();qB.attackCD=0;target=room.enemies[0].id;basicAttack();})`);q=E();ok(q.ego.length+q.squad.filter(x=>x!=='hunter').length===2,'EGO: 이미 둘이면 부른 헌터도 슬레이어를 더 부르지 않음',q);
  run('qE.set(false);qE.set(true)');}
 // 윤서하가 부른 헌터는 또 다른 영웅을 부르지 않는다(부른 영웅이 둘이 되던 것)
 {run("qHero('seoha');qA.qaReset();qFoes();qA.qaTrio(['hunter']);window.__keepU=__STORYWORLD_PASSIVE_UNLOCK_R1025__;__STORYWORLD_PASSIVE_UNLOCK_R1025__={...__keepU,summonList:()=>['hunter']};qA.qaForce('heroes');qA.qaRandom(()=>0);hitEnemy(room.enemies[0],1,{kind:'basic',sourceHero:'seoha'});qA.qaRandom(null)");
  ok(run('qNames()').seoha.join()==='hunter','준비: 윤서하가 헌터를 부름',run('qNames()'));run("for(let i=0;i<30;i++){qH.force('call');qStep(5);qFoes();}");ok(run('qNames()').squad.length===0,'윤서하가 부른 헌터는 슬레이어를 부르지 않음',run('qNames()'));run("window.__STORYWORLD_PASSIVE_UNLOCK_R1025__=__keepU;qStep(180)");}
 // ── 가벼운 삼각형 목록 ── 영웅 파일마다 있고, 꼭짓점 수가 지금 파일과 맞고, 훨씬 가볍다
 {const fs=require('fs'),path=require('path'),S=path.join(__dirname,'../../runtime-text/assets'),glbs={hwando:'r1583/hwando-3d.glb'};for(const f of fs.readdirSync(S+'/r1600'))if(/-3d\.glb$/.test(f))glbs[f.replace('-3d.glb','')]='r1600/'+f;
  for(const [id,f] of Object.entries(glbs)){const b=fs.readFileSync(path.join(S,f)),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),P=j.meshes.flatMap(m=>m.primitives).map(p=>[j.accessors[p.attributes.POSITION].count,j.accessors[p.indices].count]),l=G0(()=>fs.readFileSync(path.join(S,'r2740',id+'-lod.bin')));
   if(!l){ok(false,'가벼운 목록 있음 '+id);continue;}const n=l.readUInt32LE(0),L=Array.from({length:n},(_,i)=>[l.readUInt32LE(4+i*12),l.readUInt32LE(8+i*12)]),was=P.reduce((s,p)=>s+p[1],0)/3,now=L.reduce((s,p)=>s+p[1],0)/3;
   ok(P.every(([v])=>L.filter(q=>q[0]===v).length===1)&&now<was*.45&&L.every(q=>q[1]>0&&q[1]%3===0),'가벼운 목록이 지금 '+id+' 파일과 맞음 '+Math.round(was)+' → '+now,{P,L});}}
 // ── 3D 몸 ──
 const A=h.context.__STORYWORLD_ALLY_HERO3D_R2740__;ok(!!A,'새 파일 ally-hero3d-r2740 이 게임에 있음');
 if(A){const p=A.pure,o=(x,k={})=>({kind:'image',owner:{kind:'hero',id:'hero:1',...k},sourcePath:x});
  ok(['r130/hero/a.webp','r143/x.webp','r1238/slayer.webp','r1257/w.webp','r1139/ego/slash-right.webp'].every(x=>p.isBody(o('assets/'+x))),'몸 그림을 알아봄');
  ok(['r1027/barrier.webp','r100/sig-aura-red.webp','r1048/fx/ego_slash.webp','r72/sigil.webp'].every(x=>!p.isBody(o('assets/'+x))),'이펙트 그림은 남김');
  ok(!p.isBody({kind:'image',owner:{kind:'enemy',id:'e1'},sourcePath:'assets/r130/a.webp'})&&!p.isBody({kind:'fill',owner:{kind:'hero'}})&&!p.isBody(null),'경계: 몹·도형·빈 값은 몸이 아님');
  ok(p.isBody({kind:'image',owner:{kind:'effect',id:'r953:cloak'}})&&p.isBody({kind:'image',owner:{kind:'effect',id:'r425:spear-tip'}})&&!p.isBody({kind:'image',owner:{kind:'effect',id:'r101:aura-back:hero'}}),'2D 자리에 붙던 망토·창끝 빛은 빼고 발밑 고리는 남김');
  ok(p.idOf({hero:'hwando',egoSovereignR1046:true})==='ego'&&p.idOf({hero:'lauren',personaHeroR1113:true})==='persona'&&p.idOf({hero:'hwando'})==='hwando'&&p.idOf({hero:'neon',egoSovereignR1046:true})==='neon','형상(EGO·페르소나)을 바르게 고름');
  const R=h.context.__STORYWORLD_HERO2D_RULES_R1374__;run("qHero('slayer');window.qAlly=(id)=>{const b={...player,hero:id};Object.defineProperty(b,'r720Ally',{value:true});return b;}");
  ok(R.is2D(run("window.q1=qAlly('neon')"))===true,'모델이 오기 전에는 예전 2D 그대로');
  A.qaReady(['neon','ego']);ok(R.is2D(run('q1'))===false,'모델이 오면 배치·소환 몸은 3D');ok(R.is2D(run("qAlly('lauren')"))===true,'경계: 모델이 안 온 다른 영웅은 2D');
  ok(R.is2D(run('player'))===R.is2D(run('player')),'조종 영웅 판정은 그대로');A.set(false);ok(R.is2D(run('q1'))===true,'끄면 예전 2D');A.set(true);A.qaReady(null);
  // 그리기: 몸 그림에 표지가 붙고, 화면에 넘길 때 빠진다
  A.qaReady(['slayer']);const got=run(`(()=>{const b=qAlly('slayer');b.x+=1;const keep=player,old=ctx,rec=new StoryPhase1.DrawCommands();ctx=rec;player=b;try{drawHero();}finally{player=keep;ctx=old;}return rec.finish();})()`),mk=got.filter(c=>c.r2740);
  ok(mk.length>0&&mk.every(c=>c.r2740.p.hero==='slayer'),'배치 몸의 2D 그림에 표지가 붙음',{all:got.length,marked:mk.length});
  const left=got.slice();const L=A.pure.take(left);ok(left.every(c=>!c.r2740)&&L.length===1&&L[0].p.hero==='slayer','화면에 넘길 때 2D 몸은 빠지고 3D 로 세울 몸 하나가 나옴',{left:left.filter(c=>c.r2740).length,n:L.length});
  const twice=got.slice();ok(A.pure.take(twice).length===1&&twice.length===left.length,'같은 장면을 두 번 그려도 같음');
  const main=run(`(()=>{const old=ctx,rec=new StoryPhase1.DrawCommands();ctx=rec;try{drawHero();}finally{ctx=old;}return rec.finish();})()`);ok(main.every(c=>!c.r2740),'회귀: 조종 영웅 그림에는 표지가 없음');
  // 다른 파일이 뒤늦게 drawHero 를 표지 없이 또 감싸도(실제로 생김: 겹이 둘 다 일하면 2D 몸이 3D 뒤에 남는다) 몸 그림은 한 겹만 맡아 빠진다
  run('(()=>{const b=drawHero;drawHero=function(){return b.apply(this,arguments);};})()');A.hook();const again=run(`(()=>{const b=qAlly('slayer');b.x+=1;const keep=player,old=ctx,rec=new StoryPhase1.DrawCommands();ctx=rec;player=b;try{drawHero();}finally{player=keep;ctx=old;}return rec.finish();})()`);
  ok(again.filter(c=>c.r2740).length===mk.length,'회귀: 누가 또 감싸도 몸 그림에 표지가 그대로 붙음',{was:mk.length,now:again.filter(c=>c.r2740).length});
  ok(h.context.__STORYWORLD_MOB_DEPTH_R1689__.fighters?.().length===1,'몹 앞뒤 정하기가 지금 선 3D 배치 영웅 하나를 셈');A.pure.take(again);A.qaReady(null);
 }
 // ── 같은 모델 파일은 한 번만 받기 ── 조종 영웅(R1302)과 배치·소환 영웅(R2740)이 같은 파일을 쓴다. CI 1835 에서 영웅을 차례로 바꾸면 10번이 아니라 15번 받은 것을 잡음
 {const S=h.context.__STORYWORLD_ALLY_HERO3D_R2740__?.pure.shareFetch;ok(typeof S==='function','모델 바이트를 나눠 쓰는 길이 있음');
  if(S){const w=run('window'),keep=w.fetch,got=[];let gone=true;w.fetch=u=>{got.push(u);return Promise.resolve(u.includes('gone')&&gone?{ok:false,status:404}:{ok:true,status:200,arrayBuffer:async()=>new ArrayBuffer(8)});};
   try{S();const D=async u=>{const q=await w.fetch(u,{credentials:'same-origin'});if(!q.ok)throw Error('HTTP '+q.status);return q.arrayBuffer();},A='assets/r1305/a-3d.glb',B='assets/r1302/b-3d.glb',C='assets/r1305/gone-3d.glb';
    const [a,b]=await Promise.all([D(A),D(A)]);ok(a===b&&a.byteLength===8&&got.length===1,'함께 달라고 해도 한 번만 받음',{got});await D(A);await D(B);ok(got.length===2,'나중에 달라고 해도 다시 받지 않고, 다른 파일은 따로 받음',{got});
    const e=await D(C).then(()=>null,x=>String(x.message));ok(/404/.test(e||''),'경계: 못 받으면 그 이유가 그대로 전해짐',e);await wait(3);gone=false;ok((await D(C).catch(()=>null))?.byteLength===8,'회귀: 실패는 기억하지 않아 다시 받을 수 있음');
    const n0=got.length;await D('assets/r1396/mob-3d.glb');await D('assets/r1396/mob-3d.glb');ok(got.length===n0+2,'경계: 영웅 모델이 아닌 파일은 손대지 않음');S();S();const f=w.fetch;S();ok(w.fetch===f,'여러 번 걸어도 한 겹');}finally{w.fetch=keep;}}}
 // ── 몹과의 앞뒤 ──
 {const D=h.context.__STORYWORLD_MOB_DEPTH_R1689__;ok(typeof D.fighters==='function','몹 앞뒤 정하기가 3D 배치·소환 영웅도 봄');}
 console.log(JSON.stringify({total:n,failed:bad,method:'node vm + 실제 게임 코드, 픽셀·GPU·실제 플레이 아님'}));process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
