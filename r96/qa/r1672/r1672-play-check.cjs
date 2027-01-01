// R1672 지역마다 다른 적의 접근 방식 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 도는 검사. 그림·GPU·손맛 검증은 아니다.
//  · 정상 입장(777 지역 이동)으로 들어가 대형이 실제 지도에서 서는지, 다가가면 깨어나 때리는지, 뒤에서 나타나는지, 집결이 그 지역 모양인지 본다.
//  · 회귀: 분대가 흩어지지 않는다(R170), 끄면 R373 분대 그대로, 표에 없는 마을은 손대지 않는다.
const {openGame,hyp}=require('./real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,500)));};
(async()=>{
 const G=await openGame(),{h,run,go,step,hero,warp,free,reach}=G;
 const T=()=>run('window.__STORYWORLD_PRESS_R1672__');ok('빌드된 게임에 모듈이 실려 있다',!!T());if(!T()){console.log('R1672 play 0/'+checks.length);process.exit(1);}
 const squads=()=>{const I=T().inspect(),all=run('room.enemies');return I.squads.filter(q=>!String(q.id).startsWith('rally')).map(q=>{const l=all.filter(e=>e.squadR373===q.id&&e.hp>0&&!e.r170Tower&&e.r446Pillar===undefined);return{...q,l,ab:l.map(e=>({a:(e.x-q.x)*q.tx+(e.y-q.y)*q.ty,b:-(e.x-q.x)*q.ty+(e.y-q.y)*q.tx,s:e.spawnState}))};});};
 /* R3740(사용자 2026-12-30 '몹수를 반으로 줄이고 두번리젠'·'다른 스토리 지역으로 넓혀')이 분대를 셋씩 나눠 보낸다. 여섯이 함께 서는 모양은 그것을 끈 채로 재고, 켠 판의 모양은 qa/r3740 이 본다 */run('window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:false})');await G.settle();

 const span=(l,k)=>Math.max(...l.map(p=>p[k]))-Math.min(...l.map(p=>p[k]));
 const SIGN={ring:q=>q.ab.filter(p=>Math.hypot(p.a,p.b)>1.9).length>=5&&!q.ab.some(p=>p.a<-1.2&&Math.abs(p.b)<.9),noose:q=>q.ab.filter(p=>Math.hypot(p.a,p.b)>3).length>=5,pincer:q=>q.ab.filter(p=>p.b<-1).length>=2&&q.ab.filter(p=>p.b>1).length>=2&&!q.ab.some(p=>Math.abs(p.b)<.4),front:q=>span(q.ab,'b')>=2.4&&span(q.ab,'b')>span(q.ab,'a')*1.6,/* R2680(사용자 2026-12-26 "일반몹 블링크등 순간이동 없애버려"): 셋이 숨었다 등 뒤에 솟지 않고 여섯 모두 보이게 서 있다 */rear:q=>q.l.length>=5&&q.l.every(e=>e.spawnState==='active'),
  file:q=>span(q.ab,'a')>=4.2&&span(q.ab,'b')<=1.3,ahead:q=>span(q.ab,'a')<=2.4&&span(q.ab,'b')<=3.4,wind:q=>q.ab.every(p=>p.b>.8)||q.ab.every(p=>p.b<-.8),swirl:q=>q.ab.filter(p=>Math.hypot(p.a,p.b)>1.8).length>=5&&q.ab.some(p=>p.a<-1.2),guard:q=>Math.max(...q.ab.map(p=>p.a))-Math.min(...q.ab.map(p=>p.a))>=3,near:q=>q.ab.every(p=>Math.hypot(p.a,p.b)<=3.2),late:q=>q.ab.every(p=>Math.hypot(p.a,p.b)<=3.2)};
 // ① 대형이 진짜 지도에 선다
 const plan=[['dist01','ring'],['kair07','noose'],['ep1b06','noose'],['dist03','pincer'],['dist05','front'],['murder02','rear'],['cult02','file'],['ep1b09','ahead'],['kair01','wind'],['murder03','swirl'],['kair04','guard'],['cult01','near']];const seen={};
 for(const [z,form] of plan){const got=await go(z);await step(.6);const q=squads().filter(q=>q.l.length>=4);const hit=q.filter(q=>q.form===form&&SIGN[form](q));seen[z]=q.length;
  ok(`① ${z}: 분대가 '${form}' 모양으로 선다`,got===z&&q.length>=3&&q.every(s=>s.placed)&&hit.length>=Math.ceil(q.length/2),{got,squads:q.map(s=>[s.form,+s.half.toFixed(1),s.ab.map(p=>[+p.a.toFixed(1),+p.b.toFixed(1)].join(','))]).slice(0,4)});
  const bad=q.flatMap(s=>s.l).filter(e=>!free(e.x,e.y,.27)||!reach(e));ok(`① ${z}: 모두 빈 바닥이고 입구에서 걸어갈 수 있다`,!bad.length,bad.map(e=>[e.name,+e.x.toFixed(1),+e.y.toFixed(1)]));
  const en=run('room.exploration.entry'),dn=Math.min(...run('room.enemies').filter(e=>e.hp>0&&e.squadR373&&!e.boss).map(e=>hyp(e,en)));ok(`① ${z}: 입구 바로 앞(4칸)에는 서지 않는다`,dn>=4,+dn.toFixed(1));}
 {await go('cult05');await step(.6);const f=new Set(squads().map(q=>q.form));ok('① cult05(만화경): 한 지역에 여러 대형이 섞여 있다',f.size>=3,[...f]);}

 // ② 다가가면 깨어나 때린다(서서 구경만 하는 적이 되지 않는다)
 h.context.__hk=1e-6;run('(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return b.call(this,e,(+a||0)*__hk,...r);};})()');/* 777 영웅은 한 방에 다 쓰러뜨리므로, 때리는지 볼 때만 영웅 피해를 거의 0 으로 */
 for(const z of ['dist01','kair07','cult02','u204','kair02']){await go(z);await step(.6);const q=squads().filter(q=>q.l.length>=4).sort((a,b)=>hyp(a,run('room.exploration.entry'))-hyp(b,run('room.exploration.entry')))[0];const b=q.l.map(e=>[e.x,e.y]);
  await step(1);const still=q.l.every((e,i)=>Math.hypot(e.x-b[i][0],e.y-b[i][1])<.35);
  for(let i=0;i<450&&run('window.__STORYWORLD_DANCES_R74__?.moving?.(player)===true');i++)await step(1/30);/* 군무가 도는 동안 옮기면 끝날 때 제자리로 되돌려 놓는다 → 먼저 끝나기를 기다린다 */
  await warp(q.x,q.y);let starts=0;const lastA=new Set(),hit=q.l.map(()=>false),own=q.l.map(()=>0);let at=q.l.map(e=>[e.x,e.y]);/* 나섰다 = 스스로 공격을 시작했거나 제 발로 0.4칸 넘게 걸었다. 영웅에게 맞아 밀려난 거리는 세지 않는다(사용자 2026-12-24 카드 '고치기': 밀려난 거리가 섞여 운에 따라 결과가 바뀌었다) */
  await step(9,()=>{for(const e of q.l){if(e.hp>0)e.hp=e.maxHp;}q.l.forEach((e,i)=>{const on=!!(e.attack||e.rangedWindup>0||e.r1210?.mode);if(on){hit[i]=true;if(!lastA.has(e)){starts++;lastA.add(e);}}else lastA.delete(e);if(e.moving&&!(e.hitTimer>0))own[i]+=Math.hypot(e.x-at[i][0],e.y-at[i][1]);at[i]=[e.x,e.y];});});
  const awake=T().inspect().squads.find(s=>s.id===q.id)?.awake,out=q.l.filter((e,i)=>hit[i]||own[i]>.4).length;ok(`② ${z}: 깨기 전엔 제자리, 다가가면 모두 나서서 9초 안에 여섯 번 넘게 공격을 시작한다`,still&&awake===true&&out===q.l.length&&starts>=6,{still,awake,out,of:q.l.length,starts,hit,own:own.map(v=>+v.toFixed(2))});}
 h.context.__hk=1;
 // ③ 뒤에서 솟지 않음 — R2680(사용자 2026-12-26 "일반몹 블링크등 순간이동 없애버려")에서 바뀐 규칙: 숨었다가 등 뒤에 나타나던 셋이 처음부터 보이고, 다가가면 제자리에서 걸어온다
 {await go('murder02');await step(.6);const q=squads().filter(q=>q.form==='rear')[0];if(!q)ok('③ 뒤쪽 분대가 있다',false);else{const p={x:q.x-q.tx*3.6,y:q.y-q.ty*3.6},w=free(p.x,p.y)?p:q;ok('③ 숨은 적이 없다',q.l.every(e=>e.spawnState==='active'),q.l.map(e=>e.spawnState));
   const from=q.l.map(e=>({x:e.x,y:e.y}));await warp(w.x,w.y);let leap=0;await step(5,()=>q.l.forEach((e,i)=>{leap=Math.max(leap,hyp(e,from[i]));from[i]={x:e.x,y:e.y};}));ok('③ 다가가도 한 장면에 옮겨 앉지 않고 걸어서 나선다',leap<.42&&T().inspect().squads.find(s=>s.id===q.id)?.awake===true,+leap.toFixed(2));}}
 run('window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:true})');/* R4241(사용자 2026-12-31 '넓혀')은 집결을 셋까지의 작은 싸움으로 바꾼다. 여럿이 지역 모양으로 둘러서는 것은 그것을 끈 채로 재고, 켠 판은 qa/r4240 이 본다 */run('window.__STORYWORLD_SMALL_FIGHTS_R4240__?.set({on:false})');
 // ④ 집결
 for(const [z,test] of [['dist01',(l,H)=>new Set(l.map(e=>Math.floor((Math.atan2(e.y-H.y,e.x-H.x)+Math.PI)/(Math.PI/2))%4)).size>=3],['dist03',(l,H,u)=>{const s=l.map(e=>-(e.x-H.x)*u.y+(e.y-H.y)*u.x);return s.filter(v=>v>1).length>=2&&s.filter(v=>v<-1).length>=2;}],['dist05',(l,H,u)=>l.filter(e=>(e.x-H.x)*u.x+(e.y-H.y)*u.y>.5).length>=l.length*.75]]){
  await go(z);await step(.5);const before=run('room.enemies').filter(e=>e.hp>0&&!e.boss&&!e.midboss).length,g=run('room.exploration.worldWardR81.gatherAnchor');h.context.__toasts=[];run('if(!window.__t0){window.__t0=toast;toast=function(t){__toasts.push(String(t));return window.__t0.apply(this,arguments);};}');await warp(g.x,g.y);const n=await step(3,()=>run("__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase")!=='rally');await step(.1);
  const phase=run("__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase"),H=hero(),d=run("room.exploration.worldR74.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'))"),k=hyp(d,H)||1,u={x:(d.x-H.x)/k,y:(d.y-H.y)/k},l=run('room.enemies').filter(e=>e.hp>0&&e.spawnState==='active'&&!e.boss&&!e.midboss&&!e.wardChampionR81&&!e.persona);
  ok(`④ ${z}: 집결이 그 지역 모양으로 선다`,phase==='rally'&&l.length>=4&&test(l,H,u),{phase,n,l:l.map(e=>[+(e.x-H.x).toFixed(1),+(e.y-H.y).toFixed(1)]),u});
  ok(`④ ${z}: 집결한 적은 빈 바닥이고 영웅에 붙어 나오지 않으며 수가 줄거나 늘지 않는다`,l.every(e=>free(e.x,e.y,.26)&&hyp(e,H)>=2.2)&&run('room.enemies').filter(e=>e.hp>0&&!e.boss&&!e.midboss).length===before,{min:+Math.min(...l.map(e=>hyp(e,H))).toFixed(2),before});
  ok(`④ ${z}: 집결 안내 글은 한 번`,h.context.__toasts.filter(t=>/집결했습니다|둘러쌌|양옆|막아섰/.test(t)).length===1,h.context.__toasts);
  // 다 쓰러뜨리면 문으로 넘어간다(숨은 적이 남아 진행이 막히지 않는다)
  let done=false;await step(40,i=>{if(i%6===0)run("room.enemies.forEach(e=>{if(e.hp>0&&!e.boss&&!e.midboss&&e.spawnState==='active'&&!(time<e.graceUntil)){e.hp=0;killEnemy(e);}})");done=run("__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase")==='door';return !done;});ok(`④ ${z}: 적을 다 쓰러뜨리면 문 단계로 넘어간다`,done,run('room.enemies').filter(e=>e.hp>0&&!e.boss).map(e=>[e.name,e.spawnState]).slice(0,6));}

 // ⑤ 회귀: 손대지 않는 곳과 끈 상태
 {await go('village');await step(.6);const I=T().inspect();ok('⑤ 마을(표에 없는 지역)은 손대지 않는다',I.zone===null&&!I.squads.length,I.zone);}
 {T().set({on:false});await go('ep1b04');await step(.6);const by=new Map();for(const e of run('room.enemies'))if(e.squadR373&&e.hp>0&&!e.r446Pillar){if(!by.has(e.squadR373))by.set(e.squadR373,[]);by.get(e.squadR373).push(e);}const wide=[...by.values()].filter(l=>l.length>=4).map(l=>{const c={x:l.reduce((s,e)=>s+e.x,0)/l.length,y:l.reduce((s,e)=>s+e.y,0)/l.length};return Math.max(...l.map(e=>hyp(e,c)));});
  ok('⑤ 끄면 R373 분대가 뭉친 그대로다(여섯이 4.2칸 안, 흩어지지 않음)',wide.length>=3&&wide.every(v=>v<=4.2)&&!T().inspect().squads.length,wide.map(v=>+v.toFixed(1)));T().set({on:true});}
 const I=T().inspect();ok('⑥ 도는 동안 모듈 오류 0',I.stats.errors===0,I.lastError);
 const bad=h.logs.filter(l=>/press-pattern-r1672|PRESS_R1672/.test(JSON.stringify(l)));ok('⑥ 게임 기록에도 이 파일의 오류가 없다',!bad.length,bad.slice(0,2));
 const f=checks.filter(c=>!c.p).length;console.log(`R1672 play ${checks.length-f}/${checks.length} 통과`);process.exit(f?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
