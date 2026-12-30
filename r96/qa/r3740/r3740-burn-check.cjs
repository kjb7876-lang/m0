// R3740 헌터의 이어지는 피해 — 줄인 지역의 버팀 나눗셈은 한 대에 한 번만 걸려야 한다. 직격에서 이미 나눈 값으로 화상·쪼개진 화살을 만들면 그 피해가 닿을 때 또 나뉜다.
//  빌드된 진짜 게임을 Node 안에서 돌린다. 그림·GPU·손맛 검증은 아니다.
const {openGame}=require('../r1672/real-engine.cjs');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'ok   ':'FAIL ')+name+(d===undefined?'':' '+JSON.stringify(d).slice(0,400)));};
const near=(a,b,t=.02)=>Number.isFinite(a)&&Number.isFinite(b)&&b!==0&&Math.abs(a/b-1)<=t;
(async()=>{
 const G=await openGame(),{run,go}=G;await G.settle();
 // burn 은 다섯 번 가운데 가장 작은 한 번: 싸우는 동안 몹이 잠깐 드러내는 빈틈(×1.77)에 걸린 때를 견줌에서 뺀다.
 // 한 몹을 한 번 맞히고, 이어지는 피해가 엔진에 들어갈 때의 값을 잰다. who: 0 = 보통 몹, 1 = 우두머리
 const shot=(on,who,src,value)=>run(`(()=>{const D=window.__STORYWORLD_MOB_DENSITY_R3740__,A=window.__STORYWORLD_HUNTER_ARROWS_R535__;D.set({on:${on}});
  const pool=room.enemies.filter(e=>e.hp>0&&e.squadR373&&e.spawnState==='active'),e=globalThis.__chk||pool.find(e=>!!e.squadLeaderR373===${!!who});globalThis.__chk=e;if(!e)return{none:pool.length};
  for(const o of room.enemies)if(o!==e&&o.hp>0)o.hp=o.maxHp=1e9;
  player.hero='hunter';const rnd=Math.random;Math.random=()=>.5;/* 켬과 끔이 같은 주사위로 */e.maxHp=1e9;e.hp=1e9;const seen=[];
  const direct0=e.hp;hitEnemy(e,${value},${src});const direct=direct0-e.hp;
  const shards0=projectiles.filter(p=>p.r535==='shard').length;let burn=Infinity,ticks=0;const given=[];
  const base=hitEnemy;hitEnemy=function(t,v,s,...a){const h=t.hp,r=base.call(this,t,v,s,...a);if(s?.kind==='r535-burn'&&t===e){burn=Math.min(burn,h-t.hp);given.push(v);ticks++;}return r;};
  let shard=null;try{for(let i=0;i<220&&ticks<5;i++){e.hp=1e9;player.hp=maxHP();tick(1/60);const p=projectiles.find(p=>p.r535==='shard');if(p&&!shard)shard={dmg:p.damage??p.dmg??p.power,v:p.r535V};}}finally{hitEnemy=base;Math.random=rnd;}
  return{who:e.id,direct,burn,ticks,shard,given};})()`);
 const W=(id)=>`{storyWER:true,sourceHero:'hunter',sourceSlot:'w',attackId9:'chk-${id}',friendly:true,owner:'hero',attackKind9:'skill'}`;
 let id=0;const both=async(zone,who,V=1000)=>{const r={};run(`window.__STORYWORLD_MOB_DENSITY_R3740__.set({on:true})`);await go(zone);await G.step(.6);/* 몹마다 약점이 달라 같은 방의 같은 몹으로 견준다 */run('globalThis.__chk=null');for(const on of [true,false])r[on?'on':'off']=shot(on,who,W(++id),V);const z=run(`(()=>{const D=window.__STORYWORLD_MOB_DENSITY_R3740__;D.set({on:true});const q=D.planOf(room);return{tough:q.tough,lead:q.lead};})()`);return{...r,k:who?z.lead:z.tough};};
 for(const [zone,who,name] of [['ep1b02',0,'보통 몹'],['ep1b02',1,'우두머리'],['dist01',0,'버팀이 낮은 지역의 보통 몹']]){const r=await both(zone,who);console.log(zone,name,JSON.stringify(r));
  ok(`${zone} ${name}: 화상이 다섯 번 들어간다`,r.on.ticks===5&&r.off.ticks===5,[r.on.ticks,r.off.ticks]);
  ok(`${zone} ${name}: 화상도 버팀만큼 한 번만 준다`,near(r.off.burn/r.on.burn,r.k),{잰것:+(r.off.burn/r.on.burn).toFixed(3),맞는값:r.k});
  ok(`${zone} ${name}: 화상 한 번마다 엔진에 주는 값은 켬과 끔이 같다`,r.on.given.length===5&&r.on.given.every((v,i)=>near(v,r.off.given[i])),[r.on.given[0],r.off.given[0]]);
  ok(`${zone} ${name}: 쪼개진 화살은 나누기 전 값으로 날아간다(맞을 때 나뉜다)`,near(r.on.shard?.v,r.off.shard?.v),{켬:r.on.shard,끔:r.off.shard});
  ok(`${zone} ${name}: 직격은 지금처럼 버팀만큼 준다`,near(r.off.direct/r.on.direct,r.k),+(r.off.direct/r.on.direct).toFixed(3));}
 // 경계: 버팀을 걸지 않는 자리에서는 달라지는 것이 없다
 const cut=run(`window.__STORYWORLD_MOB_DENSITY_R3740__.cut?.()`);ok('맞는 순간이 아니면 나눈 배율은 1',cut===1,cut);
 ok('도는 동안 오류 0',run('window.__STORYWORLD_MOB_DENSITY_R3740__').inspect().stats.errors===0,run('window.__STORYWORLD_MOB_DENSITY_R3740__').inspect().lastError);
 console.log(`R3740 burn: ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
