/* R4438 천사의 가면(ep1a11)의 둘만의 싸움에서, 무대가 머리 뒤 허공에 띄우던 큰 금빛 고리를 거둔다. 보스 모델에 이미 머리 고리가 있어 둘로 보였고, 무릎을 꿇어도 허공에 남았다.
 * 등장 장면에는 그대로 나타나고, 둘만의 싸움을 끄면 예전 그대로다. 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{let G,run;const SC='window.__STORYWORLD_BOSS_SCENES_R2951__',D='window.__STORYWORLD_BOSS_DUEL_R4093__';
 const mode=()=>run(SC+'.inspect().mode'),halo=()=>run(`(()=>{const K=${SC}.kit,Q=K.Q||K,q=Q.things.filter(q=>q.kind==='halo');return q.length?Math.max(...q.map(q=>q.a*(q.fade??1))):-1})()`),faces=()=>run(`(()=>{const K=${SC}.kit,Q=K.Q||K;return Q.things.filter(q=>q.kind==='face').length})()`);
 /* 한 방에서 한 번 싸우면 방이 바뀌므로 판마다 새로 연다 */const fight=async(id,duel)=>{G=await openGame({seed:7,cheat:true});run=G.run;run(SC+'.set(true)');run(D+`.set(${duel})`);await G.go('ep1a11');run(`(()=>{auto=false;guide=false;const e=room.enemies.find(e=>e.id==='${id}'||e.nativeId==='${id}');window.__e=e;room.enemies=[e];e.spawnState='active';e.hp=e.maxHp;player.x=e.x+1.4;player.y=e.y;e.aggro=true;})()`);
  const keep=()=>run('player.hp=maxHP()'),hold=()=>{keep();run('__e.hp=Math.max(__e.hp,__e.maxHp*.9)');};let intro=0;for(let i=0;i<60&&mode()!=='fight';i++){await G.step(.25,hold);if(mode()==='intro')intro=Math.max(intro,halo());}
  let late=0;await G.step(2,hold);await G.step(8,()=>{hold();late=Math.max(late,halo());});const mid=halo(),f=faces();/* 국면이 바뀌어도 */run('__e.hp=__e.maxHp*.3');let turn=0;await G.step(6,()=>{keep();run('__e.hp=Math.max(__e.hp,__e.maxHp*.28)');turn=Math.max(turn,halo());});
  /* 마지막 장면 */run('__e.hp=0;killEnemy(__e)');let dead=0;await G.step(3,()=>{keep();dead=Math.max(dead,halo());});return {intro,late,mid,f,turn,dead};};
 for(const [id,nm] of [['mb-ep1a11','웃는 가면'],['a11-boss','루시퍼']]){const a=await fight(id,true),s=JSON.stringify(a,(k,v)=>typeof v==='number'?+v.toFixed(2):v);
  T(a.intro>.9,nm+': 등장 장면에는 고리가 나타남 '+s);T(a.late<=.02,nm+': 싸움이 시작되면 고리를 거둠 '+a.late.toFixed(2));T(a.turn<=.02&&a.dead<=.02,nm+': 국면이 바뀌거나 쓰러질 때도 다시 나타나지 않음 '+a.turn.toFixed(2)+'·'+a.dead.toFixed(2));T(a.f>=6,nm+': 둘레의 얼굴 가면은 그대로 '+a.f);}
 const b=await fight('a11-boss',false);T(b.late>.95,'둘만의 싸움을 끄면 예전 그대로 '+b.late.toFixed(2));T(b.turn>.95,'끄면 국면이 바뀔 때 고리가 떨어지는 장면도 그대로 '+b.turn.toFixed(2));T(run(SC+'.inspect().stats.errors')===0,'오류 없음 '+run(SC+'.inspect().lastError'));
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,500));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
