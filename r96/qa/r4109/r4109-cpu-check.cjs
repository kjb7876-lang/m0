/* R4109 문지기도 체력 30%부터 광폭화(R205: 받는 피해 1/1.66, 초당 .6% 재생)한다. 빈틈 밖 .32배·버티는 힘 .48배와 겹쳐, 봇의 3할로 베는 사람은 재생을 못 이겼다(예전에는 이겼다)
 * → 광폭화한 뒤에는 그만큼 더 깊이 베인다. 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그려진 화면이나 사람의 플레이는 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);},D='window.__STORYWORLD_BOSS_DUEL_R4093__';
(async()=>{const G=await openGame({seed:7,cheat:true}),run=G.run;await G.go('dist00');
 run(`(()=>{auto=false;guide=false;const W=window.__STORYWORLD_WORLD_COMBAT_R78__,e=room.enemies.find(e=>e.nativeId==='dist00-boss');window.__e=e;const ds=room.exploration.worldR74?.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'));if(ds){player.x=ds.x+.5;player.y=ds.y+1.2;}room.enemies=[e];W.settle();interact();if(ds)W.beginBoss();if(e.spawnState!=='active'){e.spawnState='active';e.hp=e.maxHp;}})()`);G.skip();
 const near=()=>run(`(()=>{const e=window.__e,d=Math.hypot(e.x-player.x,e.y-player.y);player.hp=maxHP();if(d>2){player.x+=(e.x-player.x)/d*.08;player.y+=(e.y-player.y)/d*.08;}return 1})()`);
 for(let i=0;i<14&&!run(`${D}.inspect().count`);i++)await G.step(1,()=>{near();run('window.__e.hp=window.__e.maxHp');return true;});
 T(run(`${D}.owns(window.__e)`),'문지기 싸움이 돌고 있음');
 const cut=r=>run(`(()=>{const e=window.__e;e.r205Enraged=${r};e.hp=e.maxHp*.9;const h=e.hp;hitEnemy(e,40,{});return h-e.hp})()`),A=cut(false),B=cut(true);run('window.__e.r205Enraged=false');
 T(A>0&&B/A>=.8&&B/A<=1.05,'광폭화해도 한 칼의 깊이가 거의 그대로 '+(B/A).toFixed(2));
 /* 봇(12-31 여덟 영웅으로 잰 값, 초당 최대 체력의 1.97%쯤)의 3할로 베는 사람: 재생을 이기고 2분 안에 끝낸다 */
 const mx=run('window.__e.maxHp'),per=mx*.0197*.3*B/A/(1/1.66),net=per-mx*run('window.__STORYWORLD_BOSS_R205__.constants.ENRAGE_REGEN');T(net>0&&mx*.3/net<=120,'봇의 3할로 베어도 광폭화한 문지기를 2분 안에 이김 '+(net>0?(mx*.3/net).toFixed(0)+'초':'못 이김')+' (셈)');
 T(cut(false)===A,'광폭화 전의 깊이는 그대로');
 run(`${D}.set(false)`);const a=cut(false),b=cut(true);T(Math.abs(b/a-1/1.66)<.02,'끄면 예전 광폭화 그대로 '+(b/a).toFixed(2));
 console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.log('✗ '+(e?.stack||e));process.exit(1);});
