/* R4104 기믹 안내 상자('풀기 전에는 보스가 단단하다')가 떠 있는 동안, 위쪽에 선 보스가 치켜든 칼과 머리를 상자가 덮어 큰 예고가 안 보였다(늪의 군주 12-31 촬영 738장).
 * 안내가 떠 있을 때만 카메라가 조금 더 올려다본다. 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그려진 화면은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{const G=await openGame({seed:7,cheat:true}),run=G.run;run("window.__STORYWORLD_BOSS_SCENES_R2951__.set(true)");await G.go('dist02');
 run(`(()=>{auto=false;guide=false;const W=window.__STORYWORLD_WORLD_COMBAT_R78__,e=room.enemies.find(e=>e.nativeId==='mb-dist02');window.__e=e;const ds=room.exploration.worldR74?.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'));if(ds){player.x=ds.x+.5;player.y=ds.y+1.2;}room.enemies=[e];W.settle();interact();if(ds)W.beginBoss();if(e.spawnState!=='active'){e.spawnState='active';e.hp=e.maxHp;}})()`);G.skip();
 for(let i=0;i<14&&!run('window.__STORYWORLD_BOSS_DUEL_R4093__.owns(window.__e)&&window.__STORYWORLD_BOSS_SCENES_R2951__.inspect().mode==="fight"');i++)await G.step(1);
 const at=(dx,dy,note)=>run(`(()=>{const D=window.__STORYWORLD_BOSS_DUEL_R4093__,M=window.__STORYWORLD_GIMMICK_MUST_R2510__,e=window.__e,x=player.x,y=player.y;window.__STORYWORLD_GIMMICK_MUST_R2510__=${note==='none'?'undefined':note==='throw'?"{...M,notice(){throw new Error('x')}}":`{...M,notice:()=>${note?"({todo:'x'})":'null'}}`};player.x=e.x-(${dx});player.y=e.y-(${dy});let v;try{for(let i=0;i<150;i++)v=D.look(1/30);}finally{window.__STORYWORLD_GIMMICK_MUST_R2510__=M;player.x=x;player.y=y;}return[v[0],v[1]]})()`);
 const pos=(d,v)=>[-(d[0]+d[1])/2+(v[0]+v[1])/2,-(v[0]+v[1])/2];/* 화면 가운데에서 위로: 보스 발, 아래로: 영웅 발(칸) */
 for(const d of [[-3,-3],[-2,-2],[-3.4,-2.6]]){const p=pos(d,at(...d,true));T(p[0]<=.72&&p[1]<=2.45,'안내가 떠 있고 보스가 '+(-(d[0]+d[1])/2)+'칸 위: 보스 발 '+p[0].toFixed(2)+' 영웅 발 '+p[1].toFixed(2));}
 {const p=pos([-6,-6],at(-6,-6,true));T(p[1]<=2.45,'아주 멀리 위에 있어도 영웅이 아래 버튼까지 밀리지 않음 '+p[1].toFixed(2));}
 const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.02;T(same(at(1.6,1.6,true),at(1.6,1.6,false))&&same(at(1.5,-1.5,true),at(1.5,-1.5,false)),'보스가 아래나 옆이면 안내가 있어도 그대로');
 {const p=pos([-3,-3],at(-3,-3,false));T(Math.abs(p[1]-1.62)<.03,'안내가 없으면 전과 같음 영웅 '+p[1].toFixed(2));}
 T(same(at(-3,-3,'none'),at(-3,-3,false))&&same(at(-3,-3,'throw'),at(-3,-3,false)),'기믹 파일이 없거나 탈이 나도 전과 같음');T(run('window.__STORYWORLD_BOSS_DUEL_R4093__.inspect().stats.errors')===0,'오류 없음');
 console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.log('✗ '+e.stack);process.exit(1);});
