// R2680 일반 몹 행동 전수 — 빌드된 진짜 게임을 Node 안에서 돌려, 지역마다 일반 몹 종류별로 '순간이동·근접 공격·원거리 공격' 횟수를 센다. 그림·GPU·손맛 검증은 아니다.
//  쓰기: node census.cjs STORY|DREAM|SAMONG|SURV 결과.jsonl [초] [지역,지역]   PART=0/3 으로 나눠 돌리기, SEED 환경값
const fs=require('fs'),{openGame,hyp}=require('../r1672/real-engine.cjs');
const JUMP=.42;/* 한 장면(1/30초)에 이만큼 옮겨지면 걸음이 아니다(가장 빠른 걸음 .2칸, 밀려남 .3칸) */
const major=e=>!!(/^중간보스/.test(e.name||'')||e.boss||e.midboss||e.persona||e.samongBoss||e.samongBossR170||e.r600Boss||e.towerR1431||e.cosmic||e.trial);
const thing=e=>!!(e.r170Tower||e.r75Tower||e.r446Pillar||e.r251Circle||e.towerR193||e.r193Tower||e.prop||e.object||e.stationary||e.hero||e.ally||e.friendly);
const ordinary=e=>!!e&&e.hp>0&&e.spawnState==='active'&&!major(e)&&!thing(e);
const norm=n=>{let s=String(n||'').trim();for(let i=0;i<4;i++)s=s.replace(/\s+(?:\d+|우두머리|증원|추격대|후속 증원)$/,'').trim();return s;};
const names=stack=>[...new Set([...String(stack).matchAll(/([\w.-]+\.js|index\.html|<anonymous>|evalmachine[^:)]*|[\w-]+script[^:)]*):(\d+)/g)].map(m=>m[1]+':'+m[2]))].filter(s=>!/census|harness|real-engine|node:/.test(s)).slice(0,4).join(' < ');
/* 이름을 못 찾으면 자리 글을 그대로 남긴다 */const who=stack=>names(stack)||String(stack).split('\n').filter(l=>!/census|harness/.test(l)).slice(1,4).map(l=>l.trim().slice(0,70)).join(' < ');
/* 몹의 자리에 귀를 달아, 한 번에 크게 옮긴 쪽을 적는다 */
function watch(e,log){if(e.__w)return;let x=e.x,y=e.y;const W={fx:x,fy:y,by:null};Object.defineProperty(e,'__w',{value:W,enumerable:false,configurable:true});
 for(const k of['x','y'])Object.defineProperty(e,k,{enumerable:true,configurable:true,get:()=>k==='x'?x:y,set(v){const o=k==='x'?x:y;if(Math.abs(v-o)>.28)W.by=new Error().stack;if(k==='x')x=v;else y=v;}});}
/* 한 몹의 공격 상태를 읽는다: melee 근접, ranged 원거리 */
function acts(e,now,shots){const o=[];if(e.attack&&!e.attack.storyWorldPose5&&!e.attack.r1210Fake&&!e.attack.r286Fake)o.push('melee');
 if(e.rangedWindup>0||['windup','fire'].includes(e.r1210?.mode)||e.r286?.mode==='aim')o.push('ranged');if(shots.has(e.id))o.push('shot');if(e.r61Action&&now<e.r61Action.endAt)o.push('r61:'+(e.r61Action.kind||e.r61Action.key||''));return o;}
async function play(G,label,sec,sink){const {h,run,step,hero,warp}=G,T=new Map(),jumps={};
 const L=run('room.enemies').filter(ordinary);if(!L.length)return null;const seen=new Map(),spots=[];
 /* 종류마다 그 몹이 가장 많이 모인 자리로 간다 */const kinds=new Map();for(const e of L){const k=norm(e.name);if(!kinds.has(k))kinds.set(k,[]);kinds.get(k).push(e);}
 for(const [k,l] of kinds){const c=l.map(e=>[e,l.filter(q=>hyp(q,e)<4).length]).sort((a,b)=>b[1]-a[1])[0][0];spots.push([k,c]);}
 const row=e=>{const k=norm(e.name);let r=T.get(k);if(!r)T.set(k,r={name:k,ai:e.r1214Ai??e.ai,ai0:e.ai,weapon:e.weapon,range:e.combatProfile?.attackShape?.range,n:0,melee:0,ranged:0,shot:0,jump:0,meleeD:0,r61:{}});return r;};
 const spots0=spots.slice(0,8),one=sec/spots0.length;
 for(const [k,c] of spots0){if(c.hp<=0)continue;await warp(c.x+2.6,c.y+.4);
  await step(Math.max(3,one),i=>{const now=run('time'),p=hero(),shots=new Set(run('projectiles').filter(s=>!s.__c&&(s.__c=1)).map(s=>s.owner));
   if(i%30===0){const t=Math.floor(i/30)%3;h.context.__k='ArrowRight';run(t===2?'keys.add(__k)':'keys.delete(__k)');}
   for(const e of run('room.enemies')){if(!ordinary(e))continue;watch(e);const r=row(e);if(e.hp<e.maxHp)e.hp=e.maxHp;const W=e.__w,d=Math.hypot(e.x-W.fx,e.y-W.fy);
    if(d>JUMP&&W.by){const b=who(W.by);r.jump++;jumps[b]=(jumps[b]||0)+1;}W.fx=e.x;W.fy=e.y;W.by=null;
    const a=acts(e,now,shots),was=seen.get(e)||[];for(const q of a)if(!was.includes(q)){if(q.startsWith('r61'))r.r61[q]=(r.r61[q]||0)+1;else{r[q]++;if(q==='melee')r.meleeD+=hyp(e,p);}}seen.set(e,a);}
  });run("keys.delete('ArrowRight')");}
 for(const r of T.values())r.n=(kinds.get(r.name)||[]).length;
 sink({label,rows:[...T.values()],jumps});return true;}
const tame=async G=>{G.h.context.__hk=1e-6;G.run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return b.call(this,e,(+a||0)*__hk,...r);};})()');};
module.exports={play,acts,norm,ordinary,major,thing,watch,who,tame,JUMP};
if(require.main===module)(async()=>{const mode=process.argv[2]||'STORY',out=process.argv[3]||'/tmp/r2680/census.jsonl',sec=+process.argv[4]||24,only=(process.argv[5]||'').split(',').filter(Boolean),[pi,pn]=(process.env.PART||'0/1').split('/').map(Number);
 const G=await openGame({seed:+process.env.SEED||11}),{run}=G;await G.settle();await tame(G);
 let jobs;if(mode==='SAMONG')jobs=run('Object.values(__STORYWORLD_SAMONG_ZONES_R115__.chapters).flat().map(z=>z.id)');else if(mode==='SURV')jobs=[...run('__STORYWORLD_SURVIVAL_R600__.stageIds()')].map((_,i)=>i);else jobs=run('Object.values(regionById).filter(r=>!r.safe).map(r=>r.id)');
 jobs=[...jobs];if(only.length)jobs=jobs.filter(z=>only.includes(String(z)));jobs=jobs.filter((_,i)=>i%pn===pi);
 for(const z of jobs){const t0=Date.now();try{run('room.engaged=false');G.h.context.__z=z;
   if(mode==='SAMONG'){await run('__STORYWORLD_SAMONG_R103__.goZone(__z)');await G.step(5);}
   else if(mode==='SURV'){if(!run('__STORYWORLD_SURVIVAL_R600__.here()')){run("__STORYWORLD_SURVIVAL_R600__.start('hwando','normal')");for(let i=0;i<60&&!run('__STORYWORLD_SURVIVAL_R600__.here()&&!loading&&__STORYWORLD_SURVIVAL_R600__.state().ready');i++)await G.step(.3);}run('__STORYWORLD_SURVIVAL_R600__.qaGo(__z)');await G.step(6);}
   else{if(mode==='STORY')await G.go(z);else{await run(`__STORYWORLD_CHEAT777__.go(__z,'${mode}')`);if(run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open'))run("__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal')");}await G.step(.6);if(run('room.id')!==z)throw Error('못 들어감 '+run('room.id'));}
   const ok=await play(G,mode+':'+z,sec,r=>fs.appendFileSync(out,JSON.stringify(r)+'\n'));console.log(z,ok?'ok':'몹 없음',((Date.now()-t0)/1000).toFixed(0)+'s');}catch(e){console.log(z,'!',String(e.message).slice(0,160));}}
 process.exit(0);})().catch(e=>{console.error(e);process.exit(1);});
