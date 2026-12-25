// R1742 성문 수비 도중 보스방 문이 닫혀 있어도 길잡이는 수비 자리로 간다(보스방 문으로 새지 않는다).
// 빌드된 진짜 게임을 Node 안에서 돌린다. 브라우저·GPU·사람 손 검증은 아니다.
const {createHarness}=require('../harness.cjs');const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,900)));};
(async()=>{const h=createHarness({timeoutMs:240000}),run=c=>h.run(c),J=c=>JSON.parse(run(`JSON.stringify(${c}??null)`)),flush=()=>new Promise(r=>setImmediate(r));await h.boot();await run("newGame('hwando')");
 const skip=()=>run('for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);');skip();const F=run('window.__STORYWORLD_GUIDE_R272__').defenseRole;
 const o={guide:true,modal:false,loading:false,hp:10,enemyNear:false,goal:'defense-position',distance:20,shut:true};
 ok('순수: 문이 닫혀 있으면 수비 자리로 간다',F?.(o)==='go');ok('순수: 닿으면 지킨다(1칸 경계)',F?.({...o,distance:1})==='hold'&&F?.({...o,distance:1.01})==='go');
 ok('순수: 길이 있거나·적이 가깝거나·다른 목표거나·길잡이가 꺼졌으면 손대지 않는다',[{shut:false},{enemyNear:true},{goal:'objective'},{guide:false},{modal:true},{loading:true},{hp:0},{distance:NaN}].every(v=>F?.({...o,...v})===null));
 const load=async z=>{h.context.__z=z;await run("(async()=>{const all=regions.map(r=>r.id),i=all.indexOf(__z),raw=JSON.parse(JSON.stringify(serializeSave()));for(const q of all.slice(0,i))raw.progress.STORY[q]=true;raw.visited=all.slice(0,i+1).map(q=>'STORY:'+q);raw.zone=__z;raw.rooms={};raw.player.level=40;await restoreSave(raw);})()");await flush();skip();};
 const step=async(sec,stop)=>{const n=Math.round(sec*30);for(let i=0;i<n;i++){run('player.hp=maxHP();for(const e of room.enemies)if(!e.boss&&e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<9)e.hp=0;tick(1/30)');skip();if(i%10===9)await flush();if(stop&&stop())return i/30;}return sec;};
 const goal=()=>J('(g=>g&&g.point?{x:g.point.x,y:g.point.y,k:g.kind}:null)(__STORYWORLD_GUIDE_R75__.currentGoal())'),me=()=>J('({x:player.x,y:player.y})'),shut=()=>run('findPath(player,room.objective,room,.31).length')===0;
 await load('hando01');run('auto=true;guide=true;{const g=__STORYWORLD_DEFENSE_R75__.goal();if(g?.kind==="objective"){player.x=room.objective.x+1;player.y=room.objective.y+1;interact();}}');skip();
 for(const k of [1,2]){run('{const e=room.exploration.entry;player.x=e.x;player.y=e.y;route=[];player.nav=[];}');const g=goal(),closed=shut();ok(k+'번째: 수비가 시작됐고 보스방 문은 닫혀 있다',g?.k==='defense-position'&&closed,{g,closed});if(!g)continue;
  let far=99;const near=()=>{const p=me();far=Math.min(far,p.y);return Math.hypot(p.x-g.x,p.y-g.y)<=3;},t=await step(20,near);ok(k+'번째: 길잡이가 수비 자리에 20초 안에 닿는다',t<20,{t,p:me(),g});console.log('   도착',t.toFixed(1)+'초');
  await step(2,()=>{near();return false;});const g2=goal();if(run('__STORYWORLD_DEFENSE_R75__.inspect().state?.phase')==='warning'&&g2&&g2.x===g.x&&g2.y===g.y)/* 적이 몰려오면 싸우러, 다음 문 차례가 되면 그 문으로 움직이는 것이 맞다 */ok(k+'번째: 적이 오기 전에는 닿은 자리를 지킨다',near(),me());ok(k+'번째: 보스방 쪽(위)으로 새지 않는다',far>95,far);}
 const n=J('__STORYWORLD_GUIDE_R272__.inspect()');ok('오류 0',!n.stats.errors,n);
 const p=checks.filter(Boolean).length;console.log(`R1742 defense guide ${p}/${checks.length} 통과`);process.exit(p===checks.length?0:1);})().catch(e=>{console.error(e);process.exit(1);});
