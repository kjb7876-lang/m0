// R1740 새 지형에서 드러난 결함 — 카이로 7번 맵의 '올가미' 대형이 넓은 방에서 조여 오지 않고 5칸 밖에 서 있었다. 빌드된 게임을 Node 안에서 돌리는 검사(그림·GPU·손맛 검증 아님).
//  원인: 일반 원거리 몹(hybrid·ranged)은 3~6칸 띠에서 쿨다운 동안 제자리에 선다(R1053 ②, 사용자 2026-11-15 '갈팡질팡 안 하게').
//        예전 지형은 방이 좁아 올가미가 3칸 안팎에 섰으므로 보이지 않았다. 새 방은 넓어 둘레 5칸에 서고, 그 띠에 걸려 끝내 안 조였다.
//  기대: ① 깨어난 뒤 5초 안에 모두 4.4칸 안으로 좁혀 온다 ② 거리 띠의 안쪽 끝(R1053 keepNear 3칸)보다 더 파고들지 않는다 ③ 조인 뒤에는 R1053 ② 그대로 그 언저리에 선다(들락날락 없음, 서로 밀리는 폭만)
//        (걷지 못하는 붙박이 몹 speed 0 은 뺀다)  ④ 회귀: 올가미가 아닌 대형의 원거리 몹은 예전처럼 띠 안에서 제자리다.
const path=require('path'),{openGame,hyp}=require(path.join(__dirname,'..','r1672','real-engine.cjs'));
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'ok   ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
(async()=>{const G=await openGame(),{h,run,go,step,warp}=G;const T=()=>run('window.__STORYWORLD_PRESS_R1672__');
 const squads=()=>{const I=T().inspect(),all=run('room.enemies');return I.squads.filter(q=>!String(q.id).startsWith('rally')).map(q=>({...q,l:all.filter(e=>e.squadR373===q.id&&e.hp>0&&!e.r170Tower&&e.r446Pillar===undefined)})).filter(q=>q.l.length>=4);};
 /* R3740(사용자 2026-12-30 '몹수를 반으로 줄이고 두번리젠'·'다른 스토리 지역으로 넓혀')이 분대를 셋씩 나눠 보낸다. 여섯이 함께 서는 모양은 그것을 끈 채로 재고, 켠 판의 모양은 qa/r3740 이 본다 */run('window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:false})');await G.settle();h.context.__hk=1e-6;h.context.__quiet=1;run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return b.call(this,e,(+a||0)*__hk,...r);};})()');/* 777 영웅이 한 방에 쓰러뜨리지 않게 영웅 피해만 거의 0 으로 */
 /* R2680(사용자 2026-12-26 "근접몹은 근접공격하도록 해줘"): 엔진 표에 hybrid 라도 근접 역할로 정한 몹은 거리 띠에 서지 않고 붙어서 친다 → 이 검사가 지키는 '쏘는 몹의 거리 띠'에서는 뺀다 *//* 이제 근접 몹이 붙으므로 영웅의 자동 반격이 나간다. 그 밀쳐냄(연출)은 올가미의 걸음이 아니므로 영웅을 가만히 두고 잰다 */
 run('(()=>{const b=hitEnemy;hitEnemy=function(...a){return __quiet?undefined:b.apply(this,a);};})()');const shooter=e=>(e.ai==='hybrid'||e.ai==='ranged')&&!run('window.__STORYWORLD_MOB_RULES_R2680__')?.meleeOnly(e);
 const watch=async(q,sec)=>{const row=q.l.map(e=>({e,at0:0,path:[]}));await warp(q.x,q.y);const p=run('({x:player.x,y:player.y})');for(const r of row)r.at0=hyp(r.e,p);
  await step(sec,i=>{for(const r of row){r.e.hp=r.e.maxHp;if(i%3===0)r.path.push(hyp(r.e,p));}});return row;};
 await go('kair07');await step(.6);
 const Q=squads().filter(q=>q.form==='noose'&&q.l.filter(shooter).length>=4);const wide=Q.filter(q=>q.l.filter(e=>hyp(e,q)>4.6).length>=4);
 ok('kair07 에 둘레 4.6칸 넘게 벌어진 올가미가 있다(이 결함이 드러나는 자리)',wide.length>=1,{squads:Q.map(q=>q.l.map(e=>+hyp(e,q).toFixed(1)))});
 for(const q of wide.slice(0,2)){const row=(await watch(q,8)).filter(r=>r.at0>4.6&&r.e.speed>0&&shooter(r.e)),at=s=>row.map(r=>+r.path[Math.min(r.path.length-1,s*10)].toFixed(2));
  ok('① 깨어난 뒤 5초 안에 올가미가 4.4칸 안으로 조여 온다',at(5).every(d=>d<=4.4),{from:row.map(r=>+r.at0.toFixed(2)),at5:at(5)});
  ok('② 거리 띠 안쪽 끝(3칸)보다 더 파고들지 않는다',row.every(r=>Math.min(...r.path)>=3),row.map(r=>+Math.min(...r.path).toFixed(2)));
  ok('③ 다 조인 뒤(5초~8초)에는 제자리에 선다(움직인 폭 반 칸 이하)',row.every(r=>{const l=r.path.slice(50);return Math.max(...l)-Math.min(...l)<=.5;}),row.map(r=>{const l=r.path.slice(50);return+(Math.max(...l)-Math.min(...l)).toFixed(2);}));}
 // ④ 회귀: 다른 대형
 /* R2680 뒤로 엔진 AI 로 쏘는 몹은 몇 지역에만 남았다 → 그 몹이 선 분대를 찾아 4.5칸 떨어진 데 서서 잰다 */
 const K=()=>run('window.__STORYWORLD_ENEMY_RULES_R1053__').inspect().stats.mobKept,inBand=(q,p)=>q.l.filter(e=>shooter(e)&&e.speed>0&&e.weapon!=='blade'&&hyp(e,p)>3.3&&hyp(e,p)<5.7);let far=null;
 for(const z of ['dist02','kair08','kair05']){await go(z);await step(.6);
  for(const q of squads().filter(q=>q.form!=='noose'&&q.l.filter(shooter).length>=2)){const s=q.l.filter(shooter),c={x:s.reduce((a,e)=>a+e.x,0)/s.length,y:s.reduce((a,e)=>a+e.y,0)/s.length};
   for(let a=0;a<8&&!far;a++){const p={x:c.x+Math.cos(a*Math.PI/4)*4.5,y:c.y+Math.sin(a*Math.PI/4)*4.5};if(run('blocked')(p.x,p.y,.4))continue;await warp(p.x,p.y);await step(1.5);
    const l=inBand(q,run('player'));if(l.length<2)continue;const k0=K();await step(3,()=>{for(const e of l)e.hp=e.maxHp;});far={z,form:q.form,mobs:l.length,kept:K()-k0};}
   if(far)break;}
  if(far)break;}
 ok('④ 올가미가 아닌 대형에서는 R1053 의 거리 띠(제자리)가 그대로 듣는다',!!far&&far.kept>=30,far);
 ok('도는 동안 R1672·R1053 오류 0',!T().inspect().lastError&&!run('window.__STORYWORLD_ENEMY_RULES_R1053__').inspect().lastError);
 console.log(`R1740 noose cpu: ${n-bad}/${n} passed`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
