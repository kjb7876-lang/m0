// R3740·R3741 완료 조건: 빌드된 진짜 게임을 Node 에서 켜서 본다(그림·손맛·렉 검증 아님).
//  ① 시험 지역(dist04) 일반 몹 30~40% 줄어듦, 분대마다 우두머리 하나, 종류는 하나도 안 사라짐, 다른 지역·우두머리급·보스는 그대로
//  ② 다 잡았을 때 경험치와 스킬포인트 굴림 횟수가 예전과 똑같음  ③ 한 무리의 단단함 합계는 예전의 80~100%
//  ④ 휘청: 준비 중에 크게 맞으면 끊김, 살짝 맞으면·이미 내리친 뒤면·막 휘청였으면 안 끊김  ⑤ 우두머리는 크게 벼른 뒤 곧바로 한 번 더
//  ⑥ 저장·불러오기, 끄기  ⑦ 사몽 각성: 약한 몹 한 방, 정예 두 방, 우두머리·준보스 세 방, 보스와 각성 밖은 그대로
'use strict';const assert=require('assert/strict');const {openGame}=require('../r1672/real-engine.cjs');
const D='__STORYWORLD_MOB_DENSITY_R3740__',C='__STORYWORLD_SAMONG_CAP_R3741__';let ok=0,bad=0;const test=async(n,f)=>{try{await f();ok++;console.log('ok   '+n);}catch(e){bad++;console.log('FAIL '+n+'\n     '+String(e&&e.message||e).split('\n').slice(0,6).join('\n     '));}};
const ORD="(e=>e.hp>0&&!e.boss&&!e.midboss&&!e.wardChampionR81&&!e.persona&&!e.trial&&!e.cosmic&&!e.r61Summoned)";
const species=n=>n.replace(/ 우두머리$/,'').replace(/\s*(후속 증원|증원|추격대)$/,'').replace(/\s+\d+$/,'').trim();
(async()=>{const G=await openGame({}),{run,step}=G;await G.settle();G.h.context.__D=D;
 const set=on=>run(`window.${D}?.set({on:${on}})`),make=(z,on,l='STORY')=>{set(on);G.h.context.__q=z;G.h.context.__l=l;return run('makeRoom(__q,__l)');};
 const F=run(ORD),ord=r=>r.enemies.filter(F),off=make('dist04',false),on=make('dist04',true);
 const seen=async v=>{set(v);run("room.engaged=false");await G.go('dist03');run("for(const k of Object.keys(world))if(/dist04/.test(k)&&/STORY/.test(k))delete world[k]");await G.go('dist04');await step(1);return run(`room.enemies.filter(e=>${ORD}(e)&&e.spawnState==='active').length`);},n0=await seen(false),n1=await seen(true);
 await test('① 시험 지역에 나와 있는 일반 몹이 30~40% 줄어든다',()=>{assert.equal(n0,44);assert.ok(n1<=n0*.7&&n1>=n0*.6,`${n0} → ${n1}`);});
 await test('① 분대마다 넷, 우두머리는 하나',()=>{const m={};for(const e of ord(on))if(e.squadR373)(m[e.squadR373]??=[]).push(e);const v=Object.values(m);assert.equal(v.length,7);for(const q of v){assert.equal(q.length,4);assert.equal(q.filter(e=>e.squadLeaderR373).length,1);}});
 await test('① 몹 종류·보스·지역 지킴이는 그대로',()=>{const k=r=>[...new Set(ord(r).map(e=>e.nativeId+'|'+species(e.name)))].sort(),big=r=>r.enemies.filter(e=>!F(e)).map(e=>e.id).sort();assert.deepEqual(k(on),k(off));assert.deepEqual(big(on),big(off));});
 await test('① 다른 지역과 사몽 층은 그대로',()=>{for(const [z,l] of [['dist03','STORY'],['dist05','STORY'],['ep1a08','STORY'],['dist04','DREAM']])assert.deepEqual(make(z,true,l).enemies.map(e=>e.id),make(z,false,l).enemies.map(e=>e.id),z+l);});
 await test('① 같은 지역을 다시 만들어도 늘 같은 몹이 남는다',()=>assert.deepEqual(make('dist04',true).enemies.map(e=>e.id),on.enemies.map(e=>e.id)));
 // ② 보상: 모두 잡고 견준다
 const clear=async v=>{set(v);run("delete world['STORY:dist04'];for(const k of Object.keys(world))if(/dist04/.test(k)&&/STORY/.test(k))delete world[k]");run('room.engaged=false');await G.go('dist03');run("for(const k of Object.keys(world))if(/dist04/.test(k)&&/STORY/.test(k))delete world[k]");await G.go('dist04');await step(.2);
  run(`0`);
  run(`{const kill=killEnemy;/* 저장이 돌 때마다 등급 상한이 경험치를 비우므로, 늘어난 만큼만 더해 센다 */let val=player.xp,sum=0;Object.defineProperty(player,'xp',{configurable:true,enumerable:true,get:()=>val,set:v=>{if(v>val)sum+=v-val;val=v;}});const total=()=>sum;const r=room,lv=player.level,t0=total(),rolls0=new Set(r.passivePointRollsR64||[]),n0=r.minionKills;let n=0;for(const e of r.enemies.filter(${ORD})){e.hp=0;kill(e);n++;}Object.defineProperty(player,'xp',{configurable:true,enumerable:true,writable:true,value:val});window.__out={xp:total()-t0,same:lv===player.level,n,rolls:(r.passivePointRollsR64||[]).filter(i=>!rolls0.has(i)).map(i=>i.replace(/^r64:\\d+:/,'')).sort()};}`);return JSON.parse(run('JSON.stringify(window.__out)'));};
 const r0=await clear(false),r1=await clear(true);
 await test('② 경험치 합계가 예전과 같다',()=>{assert.ok(r0.same&&r1.same,'레벨이 바뀌면 잴 수 없음');assert.ok(r0.xp>0);assert.ok(r1.n<r0.n,'마릿수 '+r1.n);assert.ok(Math.abs(r1.xp-r0.xp)<1e-6,`${r0.xp} → ${r1.xp}`);});
 await test('② 스킬포인트 굴림이 예전과 똑같은 몫이다',()=>{assert.equal(r0.rolls.length,r0.n);assert.ok(r1.n<r0.n);assert.deepEqual(r1.rolls,r0.rolls);});
 // 진짜 싸움터
 const fresh=async v=>{set(v);run('room.engaged=false');await G.go('dist03');run("for(const k of Object.keys(world))if(/dist04/.test(k)&&/STORY/.test(k))delete world[k]");await G.go('dist04');await step(.5);};
 const hits=async v=>{await fresh(v);return run(`(()=>{const q=room.enemies.filter(e=>${ORD}(e)&&e.squadR373),id=q[0].squadR373,L=q.filter(e=>e.squadR373===id),o={n:L.length,sum:0,lead:0};for(const e of L){e.graceUntil=0;const h=e.hp;hitEnemy(e,40,{kind:'qa',friendly:true});const d=h-e.hp;o.sum+=e.maxHp/d;if(e.squadLeaderR373)o.lead=e.maxHp/d;}return o;})()`);};
 const h0=await hits(false),h1=await hits(true);
 await test('③ 한 무리를 잡는 데 드는 피해 합계는 예전의 80~100%',()=>{assert.equal(h0.n,6);assert.equal(h1.n,4);const k=h1.sum/h0.sum;assert.ok(k>=.8&&k<=1,'비율 '+k.toFixed(3));});
 await test('③ 남은 몹 하나하나는 예전보다 단단하다',()=>{const k=(h1.sum-h1.lead)/3/((h0.sum-h0.lead)/5);assert.ok(k>=1.15&&k<=1.5,'비율 '+k.toFixed(3));});
 // ④ 휘청
 await fresh(true);const S=`(()=>{const e=room.enemies.find(e=>${ORD}(e)&&e.squadR373&&!e.squadLeaderR373&&!e.__used);e.__used=true;e.graceUntil=0;e.spawnState='active';return e;})()`;
 const poke=(e,frac,atk)=>{G.h.context.__e=e;G.h.context.__f=frac;G.h.context.__a=atk;return run(`(()=>{const e=__e;if(__a)e.attack=__a;const sh=e.combatProfile.attackShape;let g=0;const h=e.hp;while(h-e.hp<e.maxHp*__f&&g++<400&&e.hp>0)hitEnemy(e,3,{kind:'qa',friendly:true});return{attack:!!e.attack,open:window.__STORYWORLD_ACTION_R2130__.opening(e),hp:e.hp/e.maxHp};})()`);};
 const atk=(e,late)=>({elapsed:late?(e.combatProfile.attackShape.windup+.02):.05,angle:0,committed:!!late,id:9e6+Math.random(),shape154:e.combatProfile.attackShape,origin154:{x:e.x,y:e.y}});
 await test('④ 준비 중에 크게 맞으면 공격이 끊기고 잠깐 무너진다',()=>{const e=run(S),r=poke(e,.35,atk(e));assert.equal(r.attack,false);assert.ok(r.open>.4&&r.open<1.2,'빈틈 '+r.open);assert.equal(run('window.__STORYWORLD_DUEL_R1685__.state(__e)'),'open');});
 await test('④ 살짝 맞으면 끊기지 않는다',()=>{const e=run(S),r=poke(e,.08,atk(e));assert.equal(r.attack,true);assert.equal(r.open,0);assert.ok(run(D+'.stats().hits')>0,'새 규칙이 돌지 않음');});
 await test('④ 이미 내리친 공격은 끊기지 않는다',()=>{const e=run(S),r=poke(e,.35,atk(e,true));assert.equal(r.attack,true);assert.ok(run(D+'.stats().staggers')>0);});
 await test('④ 막 휘청인 몹은 곧바로 또 휘청이지 않는다(영원히 묶이지 않음)',async()=>{const e=run(S);poke(e,.3,atk(e));const n=run(D+'.stats().staggers');G.h.context.__e=e;run('__e.hp=__e.maxHp');const r=poke(e,.35,atk(e));assert.equal(r.attack,true);assert.equal(run(D+'.stats().staggers'),n);});
 await test('④ 보스와 지역 지킴이는 휘청이지 않는다',()=>{const e=run('(()=>{const e=room.enemies.find(e=>e.wardChampionR81);e.graceUntil=0;e.spawnState="active";return e;})()'),n=run(D+'.stats().staggers');poke(e,.35,atk(e));assert.equal(run(D+'.stats().staggers'),n);assert.ok(e.attack);});
 // ⑤ 우두머리 두 박
 await test('⑤ 우두머리는 길게 벼른 뒤 짧게 한 번 더 친다, 보통 몹은 한 박',async()=>{const P=run(D+'.pure');const L=[0,1,2,3].map(n=>P.beat(true,n)),M=[0,1,2].map(n=>P.beat(false,n));assert.ok(L[0]>=1.35&&L[1]<=.9&&L[1]>=.6&&L[2]===L[0]&&L[3]===L[1],JSON.stringify(L));assert.ok(M.every(v=>v===M[0]&&v>=1&&v<L[0]));
  await fresh(true);run(`{const e=room.enemies.find(e=>e.squadLeaderR373&&e.hp>0);window.__L=e;}`);/* 777 영웅의 자동 반격이 우두머리를 휘청이게 하지 않도록 이 동안만 막는다 */run('window.__h=hitEnemy;hitEnemy=()=>false');const at=run('({x:__L.x,y:__L.y})');let w=[],id=null;await G.warp(at.x+.9,at.y+.2);
  await step(14,()=>{run('__L.hp=__L.maxHp;for(const e of room.enemies)if(e!==__L&&e.hp>0&&Math.hypot(e.x-__L.x,e.y-__L.y)<9){e.cd=9;}');const a=run('__L.attack');if(a&&a.id!==id&&Number.isFinite(a.elapsed)&&!a.storyWorldPose5){id=a.id;w.push((a.castWindup150??a.shape154.windup)/a.shape154.windup);}});
  run('hitEnemy=__h');assert.ok(w.length>=2,'공격 '+w.length);assert.ok(w.some(v=>v>=1.3),'벼름 '+w);assert.ok(w.some(v=>v<=.95),'이어 침 '+w);});
 // ⑥ 저장: 777 없이 연 새 게임에서, 앞 지역을 모두 깬 사람으로(그래야 불러오기가 받아들인다)
 await test('⑥ 저장을 불러와도 수가 같고 잡은 몹은 안 돌아오며, 줄이기 전 저장도 열린다',async()=>{const N=await openGame({cheat:false});for(const [id,t] of [...N.h.timerTasks])if(t.f?.name==='gate')N.h.timerTasks.delete(id);const run=N.run,quiet=async()=>{for(let i=0;i<40&&run('loading');i++)await N.step(.1);N.skip();await N.step(.4);};
  run('hitEnemy=()=>false');/* 세는 동안 영웅이 자동으로 잡지 않게 */
  const stand=async on=>{run(`window.${D}.set({on:${on}})`);run(`(()=>{world={};const o=__STORYWORLD_STORY_PROFILE_R54__.campaignOrder.map(x=>x.id||x),n=o.indexOf('dist04');o.forEach((id,i)=>{progress.STORY[id]=i<n;if(i<=n){visited.add('STORY:'+id);if(i<n){player.progressionR62.clears['STORY:'+id]=true;for(const p of ['pre','post','body','firstPost','awakenPre'])for(let k=0;k<6;k++)readScenes.add('STORY:'+id+':'+p+':'+k);}}else delete progress.STORY[id];});serializeSave();room=null;})()`);await run("enterRegion('dist04',null,{fastTravelR63:true,layer:'STORY',difficultyR63:'normal'})");await quiet();assert.equal(run('room.id'),'dist04');};
  /* 분대에 안 든 순찰 둘은 드나들어 수가 흔들린다 → 분대원만 센다 */const count=()=>run(`room.enemies.filter(e=>${ORD}(e)&&e.squadR373).length`),reload=async()=>{run('window.__room=room');N.h.context.__s=JSON.stringify(run('serializeSave()'));const r=await run('restoreSave(JSON.parse(__s))');await quiet();assert.notEqual(r,false,'불러오기가 거절됨');assert.ok(run('room!==__room'),'방이 새로 만들어지지 않음');};
  await stand(true);const n=count(),id=run(`(()=>{const e=room.enemies.find(e=>e.squadLeaderR373&&e.hp>0);e.hp=0;killEnemy(e);return e.id;})()`);await reload();assert.equal(count(),n-1);N.h.context.__id=id;assert.equal(run('room.enemies.some(e=>e.id===__id&&e.hp>0)'),false);
  await stand(true);const n2=count();await stand(false);const was=count();assert.equal(was-n2,14,`${was} · ${n2}`);run(`window.${D}.set({on:true})`);await reload();assert.equal(count(),n2,'옛 저장 '+was+' → '+count());assert.equal(run(D+'.inspect().stats.errors'),0,run(D+'.inspect().lastError'));});
 // ⑦ 각성
 const blows=(kind,samong)=>{G.h.context.__k=kind;G.h.context.__s=samong;return run(`(()=>{const src=room.enemies.find(${ORD});const e={...src,id:'qa:'+__k+Math.random(),hp:1000,maxHp:1000,deadRecorded:false,spawnState:'active',graceUntil:0,squadLeaderR373:false,squadR373:null,samongElite:false,samongSubR170:false,boss:false,midboss:false};
   if(__k==='elite')e.samongElite=true;if(__k==='sub')e.samongSubR170=true;if(__k==='lead')e.squadLeaderR373=true;if(__k==='boss'){e.midboss=true;}room.enemies.push(e);const keep=player.samong,t=time;player.samong=__s;let n=0;const by=[];while(e.hp>0&&n<12){n++;hitEnemy(e,99999,{kind:'hero-samong-ultimate-r139',friendly:true});by.push(e.hp);time+=.5;}player.samong=keep;time=t;room.enemies=room.enemies.filter(x=>x!==e);return n;})()`);};
 await fresh(true);
 await test('⑦ 각성 중 약한 몹은 한 방',()=>{assert.equal(blows('weak',5),1);assert.equal(typeof run('window.'+C),'object','상한 파일 없음');});
 await test('⑦ 각성 중 정예는 두 방',()=>assert.equal(blows('elite',5),2));
 await test('⑦ 각성 중 준보스와 우두머리는 세 방',()=>{assert.equal(blows('sub',5),3);assert.equal(blows('lead',5),3);});
 await test('⑦ 보스급은 그대로, 각성이 아니면 그대로',()=>{assert.equal(blows('boss',5),1);assert.equal(blows('elite',0),1);assert.equal(blows('sub',0),1);assert.equal(typeof run('window.'+C),'object');});
 await test('⑦ 한순간에 여러 번 맞아도 한 방으로 친다(연타로 상한을 뚫지 못함)',()=>{const n=run(`(()=>{const src=room.enemies.find(${ORD}),e={...src,id:'qa:multi',hp:1000,maxHp:1000,deadRecorded:false,spawnState:'active',graceUntil:0,squadLeaderR373:false,samongElite:true};room.enemies.push(e);const k=player.samong;player.samong=5;for(let i=0;i<10;i++)hitEnemy(e,99999,{kind:'qa',friendly:true});player.samong=k;room.enemies=room.enemies.filter(x=>x!==e);return e.hp;})()`);assert.ok(n>300,'남은 체력 '+n);});
 await test('⑥ 끄면 모두 예전 그대로',async()=>{await fresh(false);const e=run(`room.enemies.find(${ORD})`),n=run(D+'.stats().staggers');poke(e,.35,atk(e));assert.equal(run(D+'.stats().staggers'),n);assert.ok(e.attack);run(`window.${C}.set({on:false})`);assert.equal(blows('elite',5),1);run(`window.${C}.set({on:true})`);set(true);});
 console.log(`\nR3740 ${ok} 통과, ${bad} 실패`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
