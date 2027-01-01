/* R4103 보스의 변신·포효 몸짓이 공격 동작을 덮지 않는다. 3D 몸은 큰 동작(변신 3.5초·포효)을 하던 공격보다 먼저 끝까지 보여 주는데, 싸움(R4093)은 변신 뒤 1.7초에 다음 공격을 시작했다
 * → 예고도 치는 동작도 안 보인 채 맞았다(늪의 뿔악마 군주 12-31 촬영). 진짜 엔진(빌드한 site)을 Node 에서 돌리고 3D 몸은 흉내로 끼운다. 그려진 화면은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',M='window.__mode';
async function one(zone,id){const G=await openGame({seed:+process.env.SEED||7,cheat:true}),run=G.run;run("window.__STORYWORLD_BOSS_SCENES_R2951__.set(true)");await G.go(zone);
 run(`(()=>{auto=false;guide=false;const W=window.__STORYWORLD_WORLD_COMBAT_R78__,e=room.enemies.find(e=>e.nativeId==='${id}');window.__e=e;const ds=room.exploration.worldR74?.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'));if(ds){player.x=ds.x+.5;player.y=ds.y+1.2;}room.enemies=[e];W.settle();interact();if(ds)W.beginBoss();if(e.spawnState!=='active'){e.spawnState='active';e.hp=e.maxHp;}
  const B=window.__STORYWORLD_BOSS3D_R1590__;window.__L={state:'ready',eid:String(e.id),big:null,lastT:0,A:{}};window.__fresh=true;window.__STORYWORLD_BOSS3D_R1590__={...B,kinds:{zz:'zz'},live:k=>k==='zz'?window.__L:null};
  window.__w=()=>{const e=window.__e;player.hp=maxHP();e.hp=Math.max(e.hp,e.maxHp*.8);room.enemies=room.enemies.filter(q=>q===e);if(window.__fresh)window.__L.lastT=time;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d>2){player.x+=(e.x-player.x)/d*.08;player.y+=(e.y-player.y)/d*.08;}};})()`);G.skip();
 const play=(s,f)=>G.step(s,i=>{run('window.__w()');return f?f(i):true;}),att=()=>run('!!window.__e.attack?.r4093'),n=()=>run(`${D}.inspect().count`);
 const fight=async()=>{for(let i=0;i<14&&!run(`${D}.inspect().count`);i++)await play(1);await play(6,()=>att());/* 치던 것이 끝난 틈 */};
 const big=(clip,o='')=>run(`window.__L.big={clip:'${clip}',el:0,H:0,syn:null,seg:-1,src:window.__e.attack||null,open:0${o}};1`);
 await fight();console.log(zone);
 {big('form2');const a=n(),x=run('[window.__e.x,window.__e.y]');await play(3.5);const y=run('[window.__e.x,window.__e.y]');T(n()===a&&!att(),'변신하는 3.5초 동안 새 공격을 시작하지 않음 '+(n()-a));T(Math.hypot(y[0]-x[0],y[1]-x[1])<.05,'변신하며 미끄러지지 않음');
  run('window.__L.big=null');await play(3,()=>!att());T(att(),'변신이 끝나면 곧 다시 침');}
 await play(6,()=>att());{big('form1');const a=n();await play(7);T(n()>a,'변신이 끝났다는 소식이 없어도 싸움이 멈추지 않음 '+(n()-a));run('window.__L.big=null');}
 await play(6,()=>att());{big('form1');run('window.__fresh=false;window.__L.lastT=time-1');const a=n();await play(3.4,()=>n()===a);T(n()>a,'3D 몸을 안 그리는 동안(2D·숨은 화면)에는 기다리지 않음');run('window.__fresh=true;window.__L.big=null');}
 await play(6,()=>att());{big('form1');run("window.__L.eid='남'");const a=n();await play(3.4,()=>n()===a);T(n()>a&&run('window.__L.big.soft')!==true,'남의 몸은 보지 않음');run("window.__L.eid=String(window.__e.id);window.__L.big=null");}
 const cut=()=>run('(()=>{const b=window.__L.big,a=window.__e.attack;return !!(b&&b.soft&&a&&a!==b.src)})()');/* 3D 몸이 큰 동작을 놓고 공격을 보이는 조건 그대로 */
 for(const c of ['roar','kneel','stagger']){await play(6,()=>att());big(c);await play(4,()=>!att());await play(.05);T(att()&&cut(),c+' 가운데 공격이 시작되면 공격 동작이 먼저 보임');run('window.__L.big=null');}
 await play(6,()=>att());await play(4,()=>!att());await play(.3);big('roar');await play(.05);T(att()&&cut(),'예고 도중에 포효가 끼어들어도 공격 동작이 이어짐');run('window.__L.big=null');
 run('window.__STORYWORLD_BOSS3D_R1590__=undefined');{const a=n();await play(8);T(n()>a&&run(`${D}.inspect().stats.errors`)===0,'3D 가 없는 판에서도 그대로 싸움 '+run(`${D}.inspect().lastError`));}}
(async()=>{await one('dist00','dist00-boss');await one('dist02','mb-dist02');console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.log('✗ '+e.stack);process.exit(1);});
