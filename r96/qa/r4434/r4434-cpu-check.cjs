/* R4434 오만의 폐허핵의 둘만의 싸움에서, 머리 위를 도는 말의 고리가 보스의 가슴·얼굴을 가로지르지 않는다. 고리의 앞쪽이 머리 꼭대기보다 위에 그려져야 한다(화면에서 한 칸 앞은 높이 .7칸쯤 아래와 같음).
 * 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{const G=await openGame({seed:7,cheat:true}),run=G.run,SC='window.__STORYWORLD_BOSS_SCENES_R2951__',D='window.__STORYWORLD_BOSS_DUEL_R4093__';
 const fight=async duel=>{run(SC+'.set(true)');run(D+`.set(${duel})`);await G.go('ep1a10');run(`(()=>{auto=false;guide=false;const e=room.enemies.find(e=>e.nativeId==='mb-ep1a10');window.__e=e;room.enemies=[e];e.spawnState='active';e.hp=e.maxHp;player.x=e.x+1.6;player.y=e.y+1;})()`);G.skip();
  for(let i=0;i<14&&run(SC+'.inspect().mode')!=='fight';i++)await G.step(1,()=>run('player.hp=maxHP()'));await G.step(2,()=>run('player.hp=maxHP()'));
  return JSON.parse(run(`(()=>{const e=window.__e,Q=${SC}.kit.Q||${SC}.kit,L=Q.strands.filter(s=>s.kind==='ring'),f=s=>s.p.map(q=>[(q[0]-e.x+q[2]-e.y)/2,q[1]]);const hi=L.filter(s=>s.i>3).flatMap(f),lo=L.filter(s=>s.i<4).flatMap(f);return JSON.stringify({n:L.length,hi:Math.min(...hi.map(([d,h])=>h-.7*Math.max(0,d))),top:Math.max(...hi.map(q=>q[1])),lo:Math.max(...lo.map(q=>q[1]))})})()`));};
 const a=await fight(true);T(a.n===8,'고리 토막 여덟 그대로 '+a.n);T(a.hi>=3.3,'머리 위 고리의 앞쪽이 머리 위 '+a.hi?.toFixed(2));T(a.top<=5,'화면 밖으로 나갈 만큼 높지 않음 '+a.top?.toFixed(2));T(a.lo<.6,'발밑 고리는 그대로 '+a.lo?.toFixed(2));
 const b=await fight(false);T(b.top<3.8&&b.top>3.3,'둘만의 싸움을 끄면 예전 높이 '+b.top?.toFixed(2));T(run(SC+'.inspect().stats.errors')===0,'오류 없음 '+run(SC+'.inspect().lastError'));
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,500));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
