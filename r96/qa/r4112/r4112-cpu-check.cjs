/* R4112 둘만의 싸움에서 보스가 영웅 곁에서 앞뒤로 갈팡질팡하지 않는다(심사 12-31: r2440 boss 가 1분에 16.1번, 기준 15). 물러서다 다가서기(또는 그 반대)로 바꾸기 전에 잠깐 자리를 지킨다.
 * 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그려진 화면은 아니다. */
'use strict';
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{for(const [zone,id] of [['dist03','mb-dist03'],['dist06','dist06-boss']]){const G=await openGame({seed:7,cheat:true}),run=G.run;run("window.__STORYWORLD_BOSS_SCENES_R2951__.set(true)");await G.go(zone);
 run(`(()=>{auto=false;guide=false;const W=window.__STORYWORLD_WORLD_COMBAT_R78__,e=room.enemies.find(e=>e.nativeId==='${id}'||e.id==='${id}');window.__e=e;const ds=room.exploration.worldR74?.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'));if(ds){player.x=ds.x+.5;player.y=ds.y+1.2;}room.enemies=[e];W.settle();interact();if(ds)W.beginBoss();if(e.spawnState!=='active'){e.spawnState='active';e.hp=e.maxHp;}})()`);G.skip();
 for(let i=0;i<14&&!run('window.__STORYWORLD_BOSS_DUEL_R4093__.owns(window.__e)&&(window.__STORYWORLD_BOSS_SCENES_R2951__.inspect().mode==="fight")');i++)await G.step(1);
 T(run('window.__STORYWORLD_BOSS_DUEL_R4093__.owns(window.__e)'),zone+': 둘만의 싸움이 시작됨');
 /* 영웅을 보스에게서 dist(t) 칸에 두고 secs 초: 보스가 제 발로 간 쪽(+ 멀어짐, - 다가옴)의 기록 */
 const film=async(dist,secs)=>{const R=[];for(let i=0;i<secs*30;i++){run(`(()=>{const e=window.__e;player.hp=player.maxHp;e.hp=e.maxHp*.95;const a=Math.atan2(player.y-e.y,player.x-e.x),d=${dist(i/30).toFixed(4)};player.x=e.x+Math.cos(a)*d;player.y=e.y+Math.sin(a)*d;window.__q=[e.x,e.y,player.x,player.y]})()`);await G.step(1/30);R.push(run(`(()=>{const e=window.__e,q=window.__q,a=[q[0]-q[2],q[1]-q[3]],d=Math.hypot(...a)||1;return[time,((e.x-q[0])*a[0]+(e.y-q[1])*a[1])/d,e.attack?1:0]})()`));}return R;};
 const flips=R=>{let last=0,at=-9;const g=[];for(const[t,v,atk]of R){if(Math.abs(v)<.004)continue;const s=Math.sign(v);if(atk&&s<0){last=0;continue;}/* 치며 내딛는 한 발은 뺀다 */if(last&&s!==last)g.push(t-at);last=s;at=t;}return g;};
 const band=flips(await film(t=>1.97+.2*Math.sin(t*2*Math.PI*1.1),14));
 T(band.every(g=>g>=.33),zone+': 물러서기와 다가서기 사이에 .33초 넘게 자리를 지킴(바꾼 '+band.length+'번, 가장 짧은 사이 '+(band.length?Math.min(...band).toFixed(2):'없음')+'초)');
 const near=await film(()=>1.3,3),back=near.filter(r=>r[1]>.004).length;T(back>8,zone+': 바짝 붙으면 여전히 물러섬 '+back+'장');
 const far=await film(()=>4,2.5),go=far.findIndex(r=>r[1]<-.004);T(far.some(r=>r[1]<-.004)&&(far[go][0]-far[0][0]<=1.9),zone+': 멀어지면 여전히 다가감 '+(go<0?'안 감':(far[go][0]-far[0][0]).toFixed(2)+'초 뒤'));
 T(run('window.__STORYWORLD_BOSS_DUEL_R4093__.inspect().stats.errors')===0,zone+': 오류 없음');}
 console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.log('✗ '+e.stack);process.exit(1);});
