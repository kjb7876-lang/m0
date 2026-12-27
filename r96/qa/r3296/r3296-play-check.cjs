'use strict';
// R3296 — 빌드된 진짜 게임을 Node 안에서 돌려 잰다(그림·GPU·손맛 검증은 아니다). 쓰기: node r3296-play-check.cjs [지역,지역 | edge]  이름을 안 주면 나눠서 나란히 돌린다. SEED 로 난수를 바꾼다.
//  보스 본체와 분신이 한 덩어리로 겹쳐 서지 않는다. '고치기 전'(main d7da9043, 난수 7·11·23, 보스 여섯): 함께 있는 시간 가운데 2칸 안이 가운데 값 85%, 간격 1.44칸.
const {spawn}=require('node:child_process'),{open}=require('../r2440/census.cjs');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log(`${c?'PASS':'FAIL'} ${m}`);};
const OLD={dist06:[9,13],dist01:[16,8],ep1b05:[14,12],u202:[17,9],ep1b04:[6,13],dist03:[19,8]};// 고치기 전(난수 7) 50초 동안 [분신, 본체]가 공격한 횟수
async function fight(G,z,sec=50,before){const {run,go,step,warp}=G;run('room.engaged=false');await go(z);if(run('room.id')!==z)throw Error('못 들어감 '+z);await step(.6);
 const c=run(`(()=>{const b=room.enemies.find(e=>e.boss&&e.hp>0)||room.enemies.find(e=>e.midboss&&e.hp>0);if(!b)return null;for(const e of room.enemies)if(e!==b){e.hp=0;e.spawnState='dead';}b.spawnState='active';b.graceUntil=0;room.engaged=true;player.maxHp=player.hp=1e9;window.__b=b;return{x:b.x,y:b.y,n:b.name}})()`);if(!c)throw Error('보스 없음 '+z);await warp(c.x+2,c.y+2);
 const gaps=[],seen=new WeakMap(),last=new WeakMap();let atk=0,batk=0,wall=0,jump=0,clones=0,t=0;
 before?.();await step(sec,()=>{run('player.hp=player.maxHp;for(const e of room.enemies)e.hp=e.maxHp');const L=run('room.enemies').filter(e=>e.r61Clone&&e.hp>0);clones=Math.max(clones,L.length);{const b=run('__b'),a=!!b.attack||b.rangedWindup>0;if(a&&!seen.get(b))batk++;seen.set(b,a);}if(!L.length)return;t++;const A=[run('__b'),...L];let m=99;for(let a=0;a<A.length;a++)for(let b=0;b<a;b++)m=Math.min(m,Math.hypot(A[a].x-A[b].x,A[a].y-A[b].y));gaps.push(m);
  for(const e of A){if(e!==A[0]){const a=!!e.attack||e.rangedWindup>0;if(a&&!seen.get(e))atk++;seen.set(e,a);}G.h.context.__e=e;if(run('blocked(__e.x,__e.y,.2,room)'))wall++;const p=last.get(e);if(p&&Math.hypot(e.x-p[0],e.y-p[1])>.45)jump++;last.set(e,[e.x,e.y]);}});
 gaps.sort((a,b)=>a-b);return{name:c.n,clones,near:gaps.filter(g=>g<2).length/Math.max(1,gaps.length),mid:gaps[gaps.length>>1]||0,atk,batk,wall,jump,sec:t/30};}
async function edge(G){const {run}=G;
 {const s=await fight(G,'dist01',22,()=>run('__STORYWORLD_CLONE_SPACE_R3296__.set(false)'));ok(s.clones>0&&s.near>.5,`끄면 예전처럼 겹친다(이 검사가 겹침을 정말 잰다) ${(s.near*100).toFixed(0)}%`);}
 run('__STORYWORLD_CLONE_SPACE_R3296__.set(true)');
 const m0=run('__STORYWORLD_CLONE_SPACE_R3296__.inspect().stats.moved');run('for(const e of room.enemies)if(e.r61Clone){e.hp=0;e.spawnState="dead";}');run('player.hp=player.maxHp');await G.step(1.5,()=>run('player.hp=player.maxHp;for(const e of room.enemies)if(e.r61Clone)e.hp=0;'));
 ok(run('__STORYWORLD_CLONE_SPACE_R3296__.inspect().stats.moved')===m0,'분신이 없으면 본체를 건드리지 않는다');ok(run('__STORYWORLD_CLONE_SPACE_R3296__.inspect().stats.errors')===0,'오류 없음');}
async function part(z){const G=await open(+process.env.SEED||7);if(z==='edge')return edge(G);
 for(const id of z.split(',')){const s=await fight(G,id),tag=`${id} ${s.name}:`;console.log(tag,`분신 ${s.clones} · 함께 ${s.sec.toFixed(0)}초 · 2칸 안 ${(s.near*100).toFixed(0)}% · 가운데 간격 ${s.mid.toFixed(2)}칸 · 분신 공격 ${s.atk}번`);
  ok(s.clones===2&&s.sec>=25,tag+' 분신 둘과 충분히 싸웠다');ok(s.near<=.2,tag+' 본체·분신이 2칸 안에 겹치는 시간이 20% 아래');ok(s.mid>=2.1,tag+' 가운데 간격 2.1칸 이상');
  ok(s.wall===0,tag+' 분신이 벽 속으로 밀려나지 않는다');ok(s.jump===0,tag+' 분신이 툭 튀지 않는다('+s.jump+')');ok(s.atk>=Math.floor(OLD[id][0]*.6),tag+` 분신은 여전히 싸운다(전 ${OLD[id][0]}번, 지금 ${s.atk}번)`);ok(s.batk>=Math.floor(OLD[id][1]*.6),tag+` 본체도 여전히 싸운다(전 ${OLD[id][1]}번, 지금 ${s.batk}번)`);}}
const arg=process.argv[2];(async()=>{if(arg){await part(arg);console.log(`${arg}: ${n-bad}/${n} 통과`);process.exit(bad?1:0);}
 let code=0;await Promise.all(['dist06,dist01','ep1b05,u202','ep1b04,dist03','edge'].map(a=>new Promise(r=>{const c=spawn(process.execPath,[__filename,a],{stdio:'inherit'});c.on('exit',k=>{if(k)code=1;r();});})));console.log('R3296 PLAY:',code?'실패 있음':'모두 통과');process.exit(code);})().catch(e=>{console.error(e);process.exit(1);});
