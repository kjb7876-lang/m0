// R2130 역동 전투 연출 검사(빌드된 진짜 게임을 Node 안에서). 그림·GPU·손맛 검증이 아니다.
//  node r96/qa/r2130/r2130-action-check.cjs [이름 일부]
const {openGame}=require('../r1672/real-engine.cjs'),{waitPumped}=require('./bench.cjs');
const only=process.argv[2]||'';let pass=0,fail=0;const ok=(n,c,d)=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n+(c||d===undefined?'':' '+JSON.stringify(d)));};
const near=(a,b,e=1e-6)=>Math.abs(a-b)<=e,X='window.__STORYWORLD_ACTION_R2130__';
const SCENE=`(()=>{window.__stage=(list,o={})=>{settings.lowFx=false;keys.clear();auto=false;guide=false;route.length=0;player.moving=false;player.hp=maxHP();player.guard=false;player.parry=0;player.counter=0;player.invincible=0;player.attackCD=0;
  const sv=window.__STORYWORLD_SURVIVAL_R600__.here();if(sv){const A=room.survivalR600.arena;player.x=A.cx;player.y=A.cy;}else if(window.__spot){player.x=window.__spot.x;player.y=window.__spot.y;}
  /* 준비물만: 쓰러진 몹은 엔진이 줄에서 빼므로 본 몹을 모아 두고 되살려 쓴다 */const pool=window.__pool||(window.__pool=[]);for(const e of room.enemies)if(!e.boss&&!e.midboss&&!e.miniBoss&&!pool.includes(e))pool.push(e);const base=pool;const E=[];
  for(let i=0;i<list.length;i++){const e=base[i];if(!e)throw Error('몹이 모자람 '+base.length);const [dx,dy,hp=1]=list[i];Object.assign(e,{x:player.x+dx,y:player.y+dy,hp,maxHp:Math.max(hp,100),spawnState:'active',visible:true,deadRecorded:false,deathBurnEmittedRC144:false,attack:null,cd:9,rangedWindup:0,speed:0,r2130Test:true,flash:0});e.deadAt=0;E.push(e);}
  room.enemies=E.concat(o.keep||[]);effects.length=0;projectiles.length=0;hazards.length=0;if(!o.soft)${X}?.qaReset?.();/* soft: 느린 화면 몫을 되채우지 않고 이어서 */window.__E=E;return E.length;};
 window.__far=()=>{/* 둘레가 트인 자리 */const L=room.exploration;for(let r=2;r<40;r+=1)for(let a=0;a<12;a++){const x=L.entry.x+Math.cos(a/12*6.283)*r,y=L.entry.y+Math.sin(a/12*6.283)*r;let free=true;for(let k=0;k<16&&free;k++)for(const q of [1.5,3,4.5])if(blocked(x+Math.cos(k/16*6.283)*q,y+Math.sin(k/16*6.283)*q,.3,room)){free=false;break;}if(free)return window.__spot={x,y};}return null;};})()`;
(async()=>{
 // ── 순수 규칙 ──
 let P=null;{const fs=require('fs'),vm=require('vm'),f=__dirname+'/../../client-source/action-r2130.js';const w={};w.window=w;try{vm.runInNewContext(fs.readFileSync(f,'utf8'),w);P=w.__STORYWORLD_ACTION_R2130__.pure;}catch(e){ok('모듈을 읽는다',false,String(e).slice(0,160));}}
 if(P){
  ok('쓸어버림 세기: 2=0 · 3=1 · 5=1 · 6=2 · 11=2 · 12=3 · 999=3',[2,3,5,6,11,12,999].map(P.tier).join()==='0,1,1,2,2,3,3');ok('이상한 수는 0',[NaN,-1,undefined,null,'x'].map(P.tier).every(v=>v===0));
  ok('떼 판정은 여섯부터 켜지고 셋까지 남아야 꺼진다',P.crowded(false,5)===false&&P.crowded(false,6)===true&&P.crowded(true,4)===true&&P.crowded(true,3)===false);
  const a=P.flightAt(0),b=P.flightAt(1),m=P.flightAt(.5);ok('날아가기: 처음은 제자리·바닥, 끝은 다 간 자리·바닥',near(a.go,0)&&near(a.lift,0)&&near(b.go,1)&&near(b.lift,0),[a,b]);ok('가운데에서 떠 있고 앞쪽에서 더 빨리 간다',m.lift>.9&&m.go>.5,m);ok('기울기는 40도 안(종이처럼 눕히지 않는다)',[0,.1,.3,.5,.7,.9,1].every(u=>Math.abs(P.flightAt(u).tilt)<=40*Math.PI/180+1e-9));
  ok('날아가는 거리는 1칸 이상 3.4칸 이하이고 셀수록 멀다',P.reach(0,false)>=1&&P.reach(3,true)<=3.4&&P.reach(3,true)>P.reach(1,false)&&P.reach(1,false)>P.reach(0,false));
  ok('당김: 시작 0, 정점은 값의 90% 이상, 끝나면 0',P.punchAt(0,.1)===0&&Math.max(...Array.from({length:60},(_,i)=>P.punchAt(i/120,.1)))>=.09&&P.punchAt(.6,.1)===0&&P.punchAt(-1,.1)===0&&P.punchAt(NaN,.1)===0);
  ok('이정표는 7·77·777 뿐',[6,7,8,17,76,77,78,770,777].filter(P.milestone).join()==='7,77,777');}
 // ── 이야기 모드 ──
 const g=await openGame({seed:7}),{run,step}=g;await g.go('dist01');run(SCENE);const has=run(`!!${X}`);ok('게임에 실려 있다',has);if(!has){console.log(`${pass} passed, ${fail} failed`);process.exit(1);}
 const J=s=>JSON.parse(run(`JSON.stringify(${s})`)),I=()=>J(X+'.inspect()'),T=async(n,f)=>{if(only&&!n.includes(only))return;try{await f();}catch(e){ok(n+' (오류)',false,String(e.stack||e).slice(0,260));}};
 const tick=(n,dt=1/60)=>run(`for(let i=0;i<${n};i++){tick(${dt});cameraTick(${dt});}`);
 ok('둘레가 트인 자리를 찾는다',!!run('__far()'));
 await T('죽음',async()=>{run('__stage([[1.4,0,1],[-3,3,1e6]]);hitEnemy(__E[0],50)');run('tick(1/60)');const f=J(`effects.filter(q=>q.type==='enemyBurnDeath').map(q=>({x:q.x,y:q.y,f:q.r2130Fly||null}))`)[0];
  ok('영웅이 쓰러뜨린 몹은 때린 쪽으로 날아간다',f?.f&&f.x-run('player.x')>1.4+.9&&near(f.y,run('player.y'),.4),f);ok('떨어질 자리는 막힌 곳이 아니다',f&&!run(`blocked(${f?.x},${f?.y},.2,room)`));
  ok('그려도 오류가 없고 몹 판정 자리는 그대로다',run('(()=>{const a=JSON.stringify(room.enemies.map(e=>[e.x,e.y,e.hp]));for(let i=0;i<30;i++){tick(1/60);draw();}return JSON.stringify(room.enemies.map(e=>[e.x,e.y,e.hp]))===a;})()')&&I().stats.errors===0,I().lastError);});
 await T('벽',async()=>{const w=run(`(()=>{const c=__spot;for(let r=1;r<30;r+=.25)for(let a=0;a<16;a++){const ux=Math.cos(a/16*6.283),uy=Math.sin(a/16*6.283),x=c.x+ux*r,y=c.y+uy*r;if(!blocked(x,y,.3,room)&&!blocked(x+ux*.7,y+uy*.7,.3,room)&&blocked(x+ux*1.4,y+uy*1.4,.3,room))return {x,y,ux,uy};}return null;})()`);
  ok('벽 곁 자리를 찾는다',!!w);if(!w)return;run(`window.__s0=__spot;__spot={x:${w.x},y:${w.y}};__stage([[${w.ux*.7},${w.uy*.7},1]]);hitEnemy(__E[0],50);tick(1/60);__spot=__s0`);const f=J(`effects.filter(q=>q.type==='enemyBurnDeath').map(q=>({x:q.x,y:q.y}))`)[0];
  ok('벽을 뚫고 날아가지 않는다',f&&!run(`blocked(${f?.x},${f?.y},.2,room)`)&&(f.x-w.x)*w.ux+(f.y-w.y)*w.uy<1.4,f);});
 await T('보스',async()=>{run('__stage([[1.4,0,1]]);__E[0].boss=true;hitEnemy(__E[0],50);tick(1/60)');ok('보스는 날아가지 않는다',J(`effects.filter(q=>q.r2130Fly).length`)===0);run('__E[0].boss=false');});
 await T('스토리 떼',async()=>{run('__stage(Array.from({length:8},(_,i)=>[Math.cos(i*.785)*1.8,Math.sin(i*.785)*1.8,1]));for(const e of __E)hitEnemy(e,50);tick(1/60)');const q=I();ok('이야기에서는 한꺼번에 쓰러뜨려도 쓸어버림 연출이 없다',q.stats.sweeps===0&&q.crescents===0&&q.chain===0,q);});
 await T('일기토 카메라',async()=>{run('__stage([[1.8,0,1e6]])');const z0=run('zoom');tick(150);const z=run('zoom'),k=I().zoom;ok('한 놈과 맞서면 카메라가 1.15~1.3배 다가간다',k>=1.15&&k<=1.3&&near(z/z0,k,.02),[z0,z,k]);
  ok('다가간 동안에도 누른 자리가 맞는다',run('(()=>{const p={x:player.x+2,y:player.y-1},q=project(p.x,p.y),b=unproject(q.x,q.y);return Math.hypot(p.x-b.x,p.y-b.y);})()')<1e-6);
  ok('영웅은 화면 안쪽에 있다',run('(()=>{const q=project(player.x,player.y);return q.x>W*.25&&q.x<W*.75&&q.y>H*.25&&q.y<H*.75;})()'));
  run('room.enemies=[]');tick(300);ok('적이 없으면 원래 배율로 돌아온다',near(run('zoom'),z0,1e-3)&&near(I().zoom,1,1e-3),[z0,run('zoom')]);});
 await T('빈틈',async()=>{run('__stage([[1.6,0,1e6],[-1.8,1,1e6]])');ok('처음에는 빈틈이 없다',run(`${X}.opening(__E[0])`)===0);const r=run('guardStart();hurt(10,__E[0])');ok('튕기면 그 적에게만 빈틈이 생긴다',r==='parried'&&run(`${X}.opening(__E[0])`)>.5&&run(`${X}.opening(__E[1])`)===0,[r,I().lastError]);
  run('guardEnd();hitEnemy(__E[1],5)');ok('다른 적을 베면 되받아 베기가 아니다',I().stats.counters===0);run('hitEnemy(__E[0],5)');ok('빈틈을 베면 되받아 베기 한 번',I().stats.counters===1&&I().strokes>=1&&run(`${X}.opening(__E[0])`)===0,I());run('hitEnemy(__E[0],5)');ok('같은 빈틈으로 두 번은 안 된다',I().stats.counters===1);
  run('tick(1/60);__stage([[1.6,0,1],[-1.8,1,1e6]]);guardStart();hurt(10,__E[0]);guardEnd();hitEnemy(__E[0],50)');ok('빈틈을 벤 한 번에 쓰러져도 되받아 베기로 센다',I().stats.counters===1&&I().strokes>=1,I());
  run('tick(1/60);__stage([[1.6,0,1e6]]);guardStart();hurt(10,__E[0]);guardEnd()');const was=run(`${X}.opening(__E[0])`);tick(90);ok('빈틈은 저절로 닫힌다',was>.5&&run(`${X}.opening(__E[0])`)===0);
  run('tick(1/60);__stage([[1.6,0,1e6]]);player.blinkCD=0;player.invincible=.38;player.invReason="블링크 회피";hurt(10,__E[0])');ok('블링크로 흘려도 빈틈이 생긴다',run(`${X}.opening(__E[0])`)>.5);ok('없는 적·이상한 값은 0',run(`[null,undefined,{},5].map(v=>${X}.opening(v)).join()`)==='0,0,0,0');});
 await T('결정타',async()=>{run('__stage([[1.6,0,1]]);hitEnemy(__E[0],50)');let q=I();ok('마지막 한 놈을 베면 결정타 연출',q.stats.finishers===1&&q.slow>0,q);const d=run('(()=>{let real=0;const t0=time;while('+X+'.inspect().slow>0&&real<2){tick(1/60);real+=1/60;}return [real,time-t0];})()');ok('느린 화면은 .3초 안에 끝나고 그동안 시간은 멎지 않고 느리게 흐른다',d[0]<=.3&&d[1]>0&&d[1]<d[0]*.6,d);
  run('__stage([[1.6,0,1],[2.4,1,1e6]]);hitEnemy(__E[0],50)');ok('아직 적이 남았으면 결정타가 아니다',I().stats.finishers===0,I());});
 await T('판정',async()=>{const m=on=>run(`(()=>{${X}.set(${on});__stage([[1.4,0,5000],[1.6,.8,40],[-1.5,0,5000]]);const r=Math.random;let s=9;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647;};try{const o=[];for(let i=0;i<6;i++){for(const e of __E)if(e.hp>0)hitEnemy(e,30+i);}for(const e of __E)o.push(+e.hp.toFixed(6),e.deadRecorded,+e.x.toFixed(6),+e.y.toFixed(6));o.push(player.hp,player.counter,player.attackCD,player.blinkCD);return JSON.stringify(o);}finally{Math.random=r;${X}.set(true);}})()`);const a=m(true),b=m(false);ok('피해·자리·재사용 시간은 켜든 끄든 같다',a===b,[a,b]);});
 await T('끄기',async()=>{run(`${X}.set(false);__stage([[1.4,0,1]]);guardStart();hurt(10,__E[0]);guardEnd();hitEnemy(__E[0],50);tick(1/60)`);const q=I();ok('끄면 아무 연출도 없다',!q.stats.flights&&!q.stats.finishers&&!q.stats.counters&&q.slow===0&&J('effects.filter(q=>q.r2130Fly).length')===0,q);run(`${X}.set(true)`);});
 await T('움직임 줄이기',async()=>{run('settings.reducedMotion=true;__stage([[1.4,0,1]]);hitEnemy(__E[0],50);tick(1/60)');const q=I();tick(60);ok('움직임 줄이기에서는 느린 화면·당김·날아가기가 없다',q.slow===0&&near(I().zoom,1,1e-6)&&q.stats.flights===0,q);run('settings.reducedMotion=false');});
 // ── 무한생존 ──
 const s=await openGame({seed:7,cheat:false,journey:false});await waitPumped(s,s.run(`__STORYWORLD_SURVIVAL_R600__.start('hwando','easy')`));s.run(SCENE);/* 준비물만: 본진 수정이 먼저 쏘아 죽이거나 레벨 고르기 창이 시간을 멈추지 않게 */s.run('{const h=hitEnemy;hitEnemy=function(e,v,o){return o?.r600Core?false:h.apply(this,arguments);};const t=tick;tick=function(){if(modal)modal=false;return t.apply(this,arguments);};}');
 /* 무한생존은 타이머로 멈췄다 잇는다 → 진짜 화면처럼 타이머도 함께 돌린다 */const live=async(n,dt=1/60)=>{for(let i=0;i<n;i++){s.run(`tick(${dt})`);s.pump(dt);s.skip();if(i%5===4)await s.rest();}};const S=n=>s.run(n),SI=()=>JSON.parse(S(`JSON.stringify(${X}.inspect())`)),U=async(n,f)=>{if(only&&!n.includes(only))return;try{await f();}catch(e){ok(n+' (오류)',false,String(e.stack||e).slice(0,260));}};
 for(let i=0;i<40&&S('room.enemies.filter(e=>!e.boss&&!e.midboss&&!e.miniBoss).length')<14;i++)await s.step(1);
 const ring=(n,hp)=>`Array.from({length:${n}},(_,i)=>[Math.cos(i*6.283/${n})*2,Math.sin(i*6.283/${n})*2,${hp}])`;
 await U('쓸어버림',async()=>{S(`__stage(${ring(12,1)});for(let i=0;i<3;i++)tick(1/60);for(const e of __E){e.x=player.x+(e.x-player.x);hitEnemy(e,50);}`);S('tick(1/60)');const q=SI();ok('열둘을 한꺼번에 쓰러뜨리면 가장 센 쓸어버림 한 번',q.stats.sweeps===1&&q.lastTier===3,q);ok('먹 초승달·당김·느린 화면이 함께 온다',q.crescents>=1&&q.crescents<=3&&q.slow>0,q);ok('연격 수를 센다',q.chain===12,q.chain);
  ok('모두 바깥으로 날아간다',JSON.parse(S(`JSON.stringify(effects.filter(q=>q.r2130Fly).map(q=>Math.hypot(q.x-player.x,q.y-player.y)))`)).filter(d=>d>2.6).length>=9);await live(40);ok('돌려도 오류가 없다',SI().stats.errors===0,SI().lastError);
  S('room.enemies=[]');await live(240);ok('한동안 못 쓰러뜨리면 연격이 끊긴다',SI().chain===0,SI().chain);});
 await U('느린 화면 아끼기',async()=>{/* 기본 타격 멈칫(R1553·R1559)이 이미 쓰는 몫은 빼고, 이 연출이 더한 몫만 잰다 */const lap=async on=>{S(`${X}.set(${on})`);S(`${X}.qaReset()`);const t0=S('time');for(let k=0;k<10;k++){S(`__stage(${ring(12,1)},{soft:true});tick(1e-4);for(const e of __E)hitEnemy(e,50);`);await live(30);}return [S('time')-t0,SI().stats.sweeps,SI().stats.slows];};const off=await lap(false),on=await lap(true);S(`${X}.set(true)`);ok('5초 내내 쓸어도 더 느려진 몫은 8% 안',on[1]>=5&&off[1]===0&&on[0]>off[0]-5*.08,[on,off]);});
 await U('적은 떼',async()=>{S(`__stage(${ring(2,1)});tick(1/60);for(const e of __E)hitEnemy(e,50);tick(1/60)`);ok('무한생존이라도 몹이 적으면 쓸어버림이 아니다',SI().stats.sweeps===0&&SI().crescents===0,SI());});
 await U('이펙트 상한',async()=>{S(`for(let k=0;k<12;k++){__stage2=0;const n=Math.min(14,room.enemies.length);}__stage(${ring(12,1e6)});for(let k=0;k<20;k++){for(const e of __E)hitEnemy(e,1);tick(1/60);}`);const q=SI();ok('초승달 3장·획 4장을 넘지 않고 이펙트 줄에는 표지 하나만',q.crescents<=3&&q.strokes<=4&&S(`effects.filter(q=>q.r2130Sentinel).length`)<=1,q);});
 // 그리기는 맨 끝에: 이 준비물에는 WebGL 이 없어, 무한생존에서 그리면 Three 렌더러가 멈춤을 걸고 그 뒤로 시간이 흐르지 않는다(연출을 꺼도 같다)
 await U('그리기',async()=>{S(`__stage(${ring(12,1)});for(const e of __E)hitEnemy(e,50);tick(1/60);`);const q=SI();S('for(let i=0;i<6;i++){draw();cameraTick(1/60);}');ok('획과 날아가는 몸을 그려도 오류가 없다',q.crescents>=1&&q.flying>=9&&SI().stats.errors===0,[q,SI().lastError]);});
 console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
