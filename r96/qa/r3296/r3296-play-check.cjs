'use strict';
// R3296 — 빌드된 진짜 게임을 Node 안에서 돌려 잰다(그림·GPU·손맛 검증은 아니다). 쓰기: node r3296-play-check.cjs [지역,지역 | edge]  이름을 안 주면 나눠서 나란히 돌린다. SEED 로 난수를 바꾼다.
//  보스 본체와 분신이 한 덩어리로 겹쳐 서지 않는다. '고치기 전'(main d7da9043, 난수 7·11·23, 보스 여섯): 함께 있는 시간 가운데 2칸 안이 가운데 값 85%, 간격 1.44칸.
const {spawn}=require('node:child_process'),{open}=require('../r2440/census.cjs');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log(`${c?'PASS':'FAIL'} ${m}`);};
const OLD={dist06:[9,13],dist01:[16,8],ep1b05:[14,12],u202:[17,9],ep1b04:[6,13],dist03:[19,8]};// 고치기 전(난수 7) 50초 동안 [분신, 본체]가 공격한 횟수
// 겹침과 공격 횟수는 여섯 보스를 합쳐 본다(사용자 2026-12-27 21:59Z '넣어'). 보스 하나로는 고치기 전에도 공격이 난수에 따라 2~22번으로 흔들린다.
async function fight(G,z,sec=50,before){const {run,go,step,warp}=G;run('room.engaged=false');await go(z);if(run('room.id')!==z)throw Error('못 들어감 '+z);await step(.6);
 const c=run(`(()=>{const b=room.enemies.find(e=>e.boss&&e.hp>0)||room.enemies.find(e=>e.midboss&&e.hp>0);if(!b)return null;for(const e of room.enemies)if(e!==b){e.hp=0;e.spawnState='dead';}b.spawnState='hidden';player.maxHp=player.hp=1e9;window.__b=b;return{x:b.x,y:b.y,n:b.name}})()`);if(!c)throw Error('보스 없음 '+z);await warp(c.x+2,c.y+2);
 // 4부부터 한 지역의 두 보스는 한 명씩 나온다(R4433). 방금 치운 앞 보스의 마지막 장면이 끝나야 다음 보스가 나오는 진짜 차례를 따른다(같이 세우면 그 장면 5초가 재는 시간에 섞인다)
 for(let i=0;i<20;i++){const q=run('window.__STORYWORLD_BOSS_SCENES_R2951__?.inspect?.()');if(q?.mode!=='dead'||q.done)break;await step(.5,()=>run('player.hp=player.maxHp'));}
 run("__b.spawnState='active';__b.graceUntil=0;room.engaged=true");
 let cast=null,cut=0;const gaps=[],seen=new WeakMap(),last=new WeakMap();let atk=0,batk=0,wall=0,jump=0,clones=0,t=0;
 before?.();await step(sec,()=>{run('player.hp=player.maxHp;for(const e of room.enemies)e.hp=e.maxHp');{const a=run('__b.r61Action');if(cast&&a!==cast&&cast.cancelled&&!cast.released)cut++;cast=a?.kind==='summon'?a:null;}const L=run('room.enemies').filter(e=>e.r61Clone&&e.hp>0);clones=Math.max(clones,L.length);{const b=run('__b'),a=!!b.attack||b.rangedWindup>0;if(a&&!seen.get(b))batk++;seen.set(b,a);}if(!L.length)return;t++;const A=[run('__b'),...L];let m=99;for(let a=0;a<A.length;a++)for(let b=0;b<a;b++)m=Math.min(m,Math.hypot(A[a].x-A[b].x,A[a].y-A[b].y));gaps.push(m);
  for(const e of A){if(e!==A[0]){const a=!!e.attack||e.rangedWindup>0;if(a&&!seen.get(e))atk++;seen.set(e,a);}G.h.context.__e=e;if(run('blocked(__e.x,__e.y,.2,room)'))wall++;const p=last.get(e);if(p&&Math.hypot(e.x-p[0],e.y-p[1])>.45)jump++;last.set(e,[e.x,e.y]);}});
 gaps.sort((a,b)=>a-b);return{name:c.n,cut,clones,near:gaps.filter(g=>g<2).length/Math.max(1,gaps.length),mid:gaps[gaps.length>>1]||0,atk,batk,wall,jump,sec:t/30};}
async function edge(G){const {run}=G;
 /* R4241(사용자 2026-12-31 '넓혀')이 보스 곁 졸개를 둘로 줄여 싸움의 흐름이 달라졌다. 아래 한 줄은 '예전' 모습과 견주는 대조라 그것도 끄고 잰다. 여섯 보스의 본 검사는 켠 채 그대로다 */run('window.__STORYWORLD_SMALL_FIGHTS_R4240__?.set({on:false})');
 /* 22초로는 분신을 부르기 전에 재기가 끝나는 난수가 있다(부르는 차례는 무대 공격과 섞인다). 본 검사와 같은 50초, 소환이 끊기면 난수를 바꾸는 같은 규칙으로 잰다. 기준 50%는 그대로다 */
 {const off=g=>()=>g.run('__STORYWORLD_CLONE_SPACE_R3296__.set(false)');let s=await fight(G,'dist01',50,off(G));for(let k=1;k<=2&&s.clones<2&&s.cut>0;k++){const g=await openOld((+process.env.SEED||7)+100*k);g.run('window.__STORYWORLD_SMALL_FIGHTS_R4240__?.set({on:false})');s=await fight(g,'dist01',50,off(g));}ok(s.clones>0&&s.near>.5,`끄면 예전처럼 겹친다(이 검사가 겹침을 정말 잰다) ${(s.near*100).toFixed(0)}%`);}
 run('__STORYWORLD_CLONE_SPACE_R3296__.set(true)');run('window.__STORYWORLD_SMALL_FIGHTS_R4240__?.set({on:true})');
 const m0=run('__STORYWORLD_CLONE_SPACE_R3296__.inspect().stats.moved');run('for(const e of room.enemies)if(e.r61Clone){e.hp=0;e.spawnState="dead";}');run('player.hp=player.maxHp');await G.step(1.5,()=>run('player.hp=player.maxHp;for(const e of room.enemies)if(e.r61Clone)e.hp=0;'));
 ok(run('__STORYWORLD_CLONE_SPACE_R3296__.inspect().stats.moved')===m0,'분신이 없으면 본체를 건드리지 않는다');ok(run('__STORYWORLD_CLONE_SPACE_R3296__.inspect().stats.errors')===0,'오류 없음');}
// R4097(사용자 12-31 11:48Z '이 방향으로 넓히기')부터 앞쪽 보스는 둘만의 싸움이라 분신을 부르지 않는다(그것은 qa/r4097 이 본다). 분신이 나오는 옛 싸움으로 돌려 놓고 잰다. 보스 여섯과 기준은 그대로다
const openOld=async seed=>{const G=await open(seed);G.run('window.__STORYWORLD_BOSS_DUEL_R4093__.set(false)');return G;};
async function part(z){const G=await openOld(+process.env.SEED||7);if(z==='edge')return edge(G);
 for(const id of z.split(',')){let s=await fight(G,id);
  // 영웅의 패링·회피 성공은 보스를 세워 준비하던 소환을 끊는다(설계된 보상, R1640). 그런 판은 분신이 모자라 겹침을 잴 수 없으니 난수만 바꿔 다시 잰다(두 번까지). 기준은 그대로다
  for(let k=1;k<=2&&s.clones<2&&s.cut>0;k++){console.log(`${id}: 소환이 ${s.cut}번 끊겨 난수를 바꿔 다시 잰다`);s=await fight(await openOld((+process.env.SEED||7)+100*k),id);}
  const tag=`${id} ${s.name}:`;console.log(tag,`분신 ${s.clones} · 함께 ${s.sec.toFixed(0)}초 · 2칸 안 ${(s.near*100).toFixed(0)}% · 가운데 간격 ${s.mid.toFixed(2)}칸 · 분신 공격 ${s.atk}번`);
  ok(s.clones===2&&s.sec>=25,tag+' 분신 둘과 충분히 싸웠다');ok(s.mid>=2.1,tag+' 가운데 간격 2.1칸 이상');
  ok(s.wall===0,tag+' 분신이 벽 속으로 밀려나지 않는다');ok(s.jump===0,tag+' 분신이 툭 튀지 않는다('+s.jump+')');console.log('합계용 '+JSON.stringify([s.near,s.atk,s.batk]));}}
const arg=process.argv[2];(async()=>{if(arg){await part(arg);console.log(`${arg}: ${n-bad}/${n} 통과`);process.exit(bad?1:0);}
 let code=0;const T=[];await Promise.all(['dist06,dist01','ep1b05,u202','ep1b04,dist03','edge'].map(a=>new Promise(r=>{const c=spawn(process.execPath,[__filename,a],{stdio:['ignore','pipe','inherit']});let o='';c.stdout.on('data',d=>o+=d);c.on('close',k=>{if(k)code=1;for(const m of o.matchAll(/^합계용 (.+)$/gm))T.push(JSON.parse(m[1]));process.stdout.write(o);r();});})));
 const sum=k=>T.reduce((q,x)=>q+x[k],0),was=k=>Object.values(OLD).reduce((q,x)=>q+x[k],0),near=sum(0)/T.length;
 ok(T.length===6,`여섯 보스를 모두 쟀다 (${T.length})`);ok(near<=.2,`여섯 보스 평균: 2칸 안에 겹치는 시간이 20% 아래 (${(near*100).toFixed(1)}%)`);
 ok(sum(1)>=was(0)*.75,`분신 공격 합계가 전의 75% 이상 (전 ${was(0)}번, 지금 ${sum(1)}번)`);ok(sum(2)>=was(1)*.75,`본체 공격 합계가 전의 75% 이상 (전 ${was(1)}번, 지금 ${sum(2)}번)`);if(bad)code=1;console.log('R3296 PLAY:',code?'실패 있음':'모두 통과');process.exit(code);})().catch(e=>{console.error(e);process.exit(1);});
