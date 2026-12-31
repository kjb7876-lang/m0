/* R4110 발록은 다른 보스보다 키가 훨씬 커서, 영웅 위쪽에 서면 뿔과 머리가 체력 줄 뒤로 들어갔다(12-31 촬영 110장). 발록 싸움에서만 카메라가 더 올려다본다.
 * 화면에서 잰 값: 발에서 뿔 끝까지 210픽셀, 한 칸 28픽셀 → 발이 화면 가운데보다 .8칸쯤 아래여야 뿔까지 보인다. 영웅은 아래 버튼까지 밀리지 않는다. 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그려진 화면은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{const G=await openGame({seed:7,cheat:true}),run=G.run;run("window.__STORYWORLD_BOSS_SCENES_R2951__.set(true)");await G.go('dist06');
 run(`(()=>{auto=false;guide=false;const W=window.__STORYWORLD_WORLD_COMBAT_R78__,e=room.enemies.find(e=>e.nativeId==='dist06-boss');window.__e=e;const ds=room.exploration.worldR74?.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'));if(ds){player.x=ds.x+.5;player.y=ds.y+1.2;}room.enemies=[e];W.settle();interact();if(ds)W.beginBoss();if(e.spawnState!=='active'){e.spawnState='active';e.hp=e.maxHp;}})()`);G.skip();
 for(let i=0;i<14&&!run('window.__STORYWORLD_BOSS_DUEL_R4093__.owns(window.__e)&&window.__STORYWORLD_BOSS_SCENES_R2951__.inspect().mode==="fight"');i++)await G.step(1);
 const at=(dx,dy,note)=>run(`(()=>{const D=window.__STORYWORLD_BOSS_DUEL_R4093__,M=window.__STORYWORLD_GIMMICK_MUST_R2510__,e=window.__e,x=player.x,y=player.y;window.__STORYWORLD_GIMMICK_MUST_R2510__=${note==='none'?'undefined':note==='throw'?"{...M,notice(){throw new Error('x')}}":`{...M,notice:()=>${note?"({todo:'x'})":'null'}}`};player.x=e.x-(${dx});player.y=e.y-(${dy});let v;try{for(let i=0;i<150;i++)v=D.look(1/30);}finally{window.__STORYWORLD_GIMMICK_MUST_R2510__=M;player.x=x;player.y=y;}return[v[0],v[1]]})()`);
 const pos=(d,v)=>[-(d[0]+d[1])/2+(v[0]+v[1])/2,-(v[0]+v[1])/2];/* 화면 가운데에서 위로: 보스 발, 아래로: 영웅 발(칸) */
 for(const d of [[-1.5,-1.5],[-1.9,-1.4],[-2.4,-2.4]]){const p=pos(d,at(...d,false));T(p[0]<=(d[0]<-2?-.3:-.7)&&p[1]<=2.8,'보스가 '+(-(d[0]+d[1])/2)+'칸 위: 보스 발 '+p[0].toFixed(2)+' 영웅 발 '+p[1].toFixed(2));
  const q=pos(d,at(...d,true));T(q[0]<=(d[0]<-2?-.7:-1.2)&&q[1]<=3.25,'기믹 안내까지 떠 있으면 더: 보스 발 '+q[0].toFixed(2)+' 영웅 발 '+q[1].toFixed(2));}
 {const p=pos([-6,-6],at(-6,-6,false)),q=pos([-6,-6],at(-6,-6,true));T(p[1]<=2.8&&q[1]<=3.25,'아주 멀리 위에 있어도 영웅이 아래 버튼까지 밀리지 않음 '+p[1].toFixed(2)+' '+q[1].toFixed(2));}
 /* 12-31 촬영 645~668장: 뒤로 물러서자마자 발록이 칼을 치켜들었는데(예고) 카메라가 늦어 .8초쯤 머리가 안 보였다. 물러선 뒤 .25초면 거의 다 올려다보고, 한 장(1/30초)에 튀지는 않으며, 내려올 때는 전처럼 천천히 */
 const slide=(dx,dy,from,secs)=>run(`(()=>{const D=window.__STORYWORLD_BOSS_DUEL_R4093__,e=window.__e,x=player.x,y=player.y,o=[];try{player.x=e.x-(${from[0]});player.y=e.y-(${from[1]});for(let i=0;i<150;i++)D.look(1/30);o.push([...D.look(0)]);player.x=e.x-(${dx});player.y=e.y-(${dy});for(let i=0;i<${Math.round(30*secs)};i++)o.push([...D.look(1/30)]);}finally{player.x=x;player.y=y;}return o})()`);
 {const d=[-1.8,-1.8],o=slide(...d,[-.2,-.2],.25),up=v=>-(v[0]+v[1])/2,full=up(at(...d,false)),p=pos(d,o.at(-1));T(full-up(o.at(-1))<=.25,'뒤로 물러선 뒤 .25초면 다 올려다봄(남은 몫 '+(full-up(o.at(-1))).toFixed(2)+'칸, 보스 발 '+p[0].toFixed(2)+')');
  let m=0;for(let i=1;i<o.length;i++)m=Math.max(m,Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));T(m<=.75,'한 장에 튀지 않음 '+m.toFixed(2)+'칸');
  const b=slide(1.6,1.6,d,.25),end=at(1.6,1.6,false);T(Math.hypot(b.at(-1)[0]-end[0],b.at(-1)[1]-end[1])>.4*Math.hypot(b[0][0]-end[0],b[0][1]-end[1]),'내려올 때는 전처럼 천천히');
  const z=[-1.2,-1.2],q=pos(z,at(...z,false));T(q[0]<=-1.1&&q[1]<=2.8,'칼을 치켜들어도 보이게 조금 더 여유: 보스 발 '+q[0].toFixed(2)+' 영웅 발 '+q[1].toFixed(2));}
 const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.02;T(same(at(1.6,1.6,true),at(1.6,1.6,false)),'보스가 아래면 그대로');
 T(run('window.__STORYWORLD_BOSS_DUEL_R4093__.inspect().stats.errors')===0,'오류 없음');
 console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})().catch(e=>{console.log('✗ '+e.stack);process.exit(1);});
