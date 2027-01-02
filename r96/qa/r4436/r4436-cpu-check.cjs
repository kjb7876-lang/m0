/* R4436 주사기 환영체의 둘만의 싸움에서, 무대 그림인 금빛 날개와 머리 위 약병이 몸을 따라간다: 무릎 꿇은 빈틈에는 함께 내려앉고, 칠 때와 빈틈에는 옅어진다.
 * 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{const G=await openGame({seed:7,cheat:true}),run=G.run,SC='window.__STORYWORLD_BOSS_SCENES_R2951__',D='window.__STORYWORLD_BOSS_DUEL_R4093__';
 const read=()=>JSON.parse(run(`(()=>{const K=${SC}.kit,Q=K.Q||K,W=Q.strands.filter(s=>s.kind==='wing'||s.kind==='arm'),v=Q.things.find(q=>q.kind==='vial'),d=${D}.inspect();return JSON.stringify({n:W.length,top:Math.max(...W.flatMap(s=>s.p.map(p=>p[1]))),low:Math.min(...W.flatMap(s=>s.p.map(p=>p[1]))),a:Math.max(...W.map(s=>s.a)),vial:v?v.h:null,move:d.move,open:d.open});})()`));
 const fight=async duel=>{run(SC+'.set(true)');run(D+`.set(${duel})`);await G.go('ep1a09');run(`(()=>{auto=false;guide=false;const e=room.enemies.find(e=>e.nativeId==='mb-ep1a10');window.__e=e;room.enemies=[e];e.spawnState='active';e.hp=e.maxHp=9e6;player.x=e.x+1.4;player.y=e.y;e.aggro=true;})()`);
  const keep=()=>run('player.hp=maxHP();__e.hp=__e.maxHp');for(let i=0;i<14&&run(SC+'.inspect().mode')!=='fight';i++)await G.step(1,keep);await G.step(1.5,keep);
  const O={calm:[],hit:[],open:[]};let run1=0,last='';for(let i=0;i<400;i++){await G.step(.1,keep);const r=read(),k=r.open?'open':r.move?'hit':'calm';run1=k===last?run1+1:0;last=k;if(run1>=5)O[k].push(r);}
  return O;};
 const mid=(L,k)=>{const s=L.map(r=>r[k]).sort((a,b)=>a-b);return s[s.length>>1];};
 const a=await fight(true);T(a.calm.length>3&&a.hit.length>3&&a.open.length>3,`세 순간을 모두 봄 ${a.calm.length}·${a.hit.length}·${a.open.length}`);
 T(a.open.every(r=>r.n===16),'날개 깃과 팔 열여섯 그대로');
 T(mid(a.open,'top')<=mid(a.calm,'top')-.45,`무릎 꿇으면 날개도 내려앉음 ${mid(a.calm,'top')?.toFixed(2)} → ${mid(a.open,'top')?.toFixed(2)}`);
 T(mid(a.open,'vial')<=mid(a.calm,'vial')-.45,`약병도 내려앉음 ${mid(a.calm,'vial')?.toFixed(2)} → ${mid(a.open,'vial')?.toFixed(2)}`);
 T(a.open.every(r=>r.low>=.05),'깃 끝이 바닥을 뚫지 않음');
 T(mid(a.hit,'a')<=.7&&mid(a.open,'a')<=.7,`칠 때와 빈틈에는 옅음 ${mid(a.hit,'a')}·${mid(a.open,'a')}`);T(mid(a.hit,'a')>=.3&&mid(a.open,'a')>=.3,'그래도 보임');T(mid(a.calm,'a')>mid(a.hit,'a'),'숨 고를 때는 더 또렷 '+mid(a.calm,'a'));
 const b=await fight(false);const all=[...b.calm,...b.hit,...b.open];T(all.length>20&&all.every(r=>r.a===1),'둘만의 싸움을 끄면 예전 그대로');T(run(SC+'.inspect().stats.errors')===0,'오류 없음 '+run(SC+'.inspect().lastError'));
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,500));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
