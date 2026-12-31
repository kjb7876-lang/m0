// R4224: ① 병원에서 조형물에 스친 적이 가까운 빈자리를 두고 6칸 넘게 튀던 것 ② 집결이 시작될 때 눈앞에서 싸우던 적까지 다른 자리로 옮겨지던 것.
const fs=require('fs'),path=require('path'),{createHarness}=require('../harness.cjs');let n=0,bad=0;const ok=(v,m)=>{n++;if(!v){bad++;console.log('실패:',m);}};
const SKIP='for(let i=0;i<300&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';
(async()=>{const h=createHarness({timeoutMs:60000});await h.boot();const J=c=>JSON.parse(h.run(`JSON.stringify(${c})`));
 const go=async z=>{await h.run(`enterRegion('${z}',null,{layer:'STORY',difficultyR63:'hard',fastTravelR63:true})`);h.run(SKIP);h.run('for(let i=0;i<3;i++){player.invincible=999;tick(1/30);}');h.run(SKIP);};
 await h.run("newGame('hwando')");h.run(SKIP);h.run("for(const k of Object.keys(regionById))progress.STORY[k]=true;");
 await go('dist00');await go('ep1a08');
 // 지도 전체를 한 번에 보면 느린 서버에서 한 번 실행 한도(60초)를 넘으므로 같은 자리를 칸 묶음으로 나눠 본다(보는 자리와 기준은 그대로)
 const part=(from,to)=>J(`(()=>{const N=__STORYWORLD_HOSPITAL_NAV_R52__,e=room.enemies.find(e=>e.hp>0&&!e.boss),near=(x,y)=>{for(let d=.1;d<=1.01;d+=.1)for(let i=0;i<32;i++){const a=i*Math.PI/16;if(N.isSafe(e,x+Math.cos(a)*d,y+Math.sin(a)*d,room))return d;}return null;};
  let seen=0,far=0,worst=0,at=null,unsafe=0;for(const c of room.exploration.floorCells.slice(${from},${to}))for(const [u,v]of[[.2,.3],[.7,.6]]){const x=c[0]+u,y=c[1]+v;if(N.isSafe(e,x,y,room))continue;const d=near(x,y);if(d===null)continue;seen++;const p=N.nearest(e,x,y,room);if(!p||!N.isSafe(e,p.x,p.y,room)){unsafe++;continue;}const m=Math.hypot(p.x-x,p.y-y);if(m>d+.35){far++;if(m>worst){worst=m;at=[x,y,d];}}}return{seen,far,worst,at,unsafe};})()`);
 const cells=h.run('room.exploration.floorCells.length'),R={seen:0,far:0,worst:0,at:null,unsafe:0};let looked=0;for(let i=0;i<cells;i+=60){const q=part(i,i+60);looked+=Math.min(60,cells-i);R.seen+=q.seen;R.far+=q.far;R.unsafe+=q.unsafe;if(q.worst>R.worst){R.worst=q.worst;R.at=q.at;}}
 ok(cells>0&&looked===cells,'바닥 칸을 빠짐없이 봄 '+looked+'/'+cells);
 Object.assign(R,J(`(()=>{const N=__STORYWORLD_HOSPITAL_NAV_R52__,e=room.enemies.find(e=>e.hp>0&&!e.boss),s=room.exploration.floorCells.map(c=>({x:c[0]+.5,y:c[1]+.5})).find(p=>N.isSafe(e,p.x,p.y,room)),q=N.nearest(e,s.x,s.y,room);return{same:q.x===s.x&&q.y===s.y,out:N.nearest(e,-50,-50,room),nan:N.nearest(e,NaN,0,room)};})()`));
 ok(R.seen>20,'벽·조형물에 걸친 자리를 충분히 봄 '+R.seen);ok(R.far===0,'바로 곁에 빈자리가 있으면 멀리 옮기지 않음 '+JSON.stringify([R.far,R.worst,R.at]));ok(R.unsafe===0,'옮긴 자리는 모두 안전함');ok(R.same,'안전한 자리는 그대로');ok(R.out&&Number.isFinite(R.out.x+R.out.y)&&R.nan&&Number.isFinite(R.nan.x+R.nan.y),'지도 밖·잘못된 자리도 되돌릴 곳이 있음');
 // ② 집결
 for(const zone of ['dist05','ep1a09','dist04']){h.run("delete progress.STORY['"+zone+"']");await go('dist01');await go(zone);
  const S=J(`(()=>{const W=__STORYWORLD_WORLD_COMBAT_R78__,g=room.exploration.worldWardR81.gatherAnchor,f=room.enemies.filter(e=>e.hp>0&&!e.boss&&!(e.midboss&&!e.wardChampionR81));player.x=g.x;player.y=g.y;
   const spots=[];for(let k=0;k<64&&spots.length<2;k++){const a=k*Math.PI/8,d=2.6+(k>>4)*.8,p={x:g.x+Math.cos(a)*d,y:g.y+Math.sin(a)*d};if(!blocked(p.x,p.y,.7)&&clearLine(player,p)&&spots.every(q=>distance(p,q)>1.6))spots.push(p);}
   const near=f.filter(e=>!e.wardChampionR81).slice(0,spots.length);near.forEach((e,i)=>{e.x=spots[i].x;e.y=spots[i].y;e.spawnState='active';e.speed=0;e.speedR=0;});globalThis.__n=near;globalThis.__p=near.map(e=>({x:e.x,y:e.y}));globalThis.__f=f;return{phase:W.state(room).phase,total:f.length,near:near.length};})()`);
  ok(S.phase==='route'&&S.near===2,zone+': 싸우던 적 둘을 영웅 곁에 세움 '+JSON.stringify(S));
  let k=0;for(;k<20&&h.run('__STORYWORLD_WORLD_COMBAT_R78__.state(room).phase')==='route';k++)h.run('player.hp=maxHP();player.invincible=999;{const g=room.exploration.worldWardR81.gatherAnchor;player.x=g.x;player.y=g.y;}__n.forEach((e,i)=>{e.x=__p[i].x;e.y=__p[i].y;e.hp=e.maxHp;});tick(1/30)');
  const Q=J(`({phase:__STORYWORLD_WORLD_COMBAT_R78__.state(room).phase,rallied:__STORYWORLD_WORLD_COMBAT_R78__.state(room).rallied?.length,moved:__n.map((e,i)=>+Math.hypot(e.x-__p[i].x,e.y-__p[i].y).toFixed(2)),st:__n.map(e=>e.spawnState),alive:__f.filter(e=>e.hp>0).length,active:__f.filter(e=>e.hp>0&&e.spawnState==='active').length,far:__f.filter(e=>e.hp>0&&!__n.includes(e)&&Math.hypot(e.x-player.x,e.y-player.y)>30).length,wall:__f.filter(e=>e.hp>0&&blocked(e.x,e.y,.2)).length})`);
  ok(Q.phase==='rally'&&Q.rallied===S.total,zone+': 집결이 시작되고 적 수는 그대로 '+JSON.stringify(Q));ok(Q.moved.every(d=>d<1)&&Q.st.every(s=>s==='active'),zone+': 눈앞의 적은 그 자리에 깨어 있음 '+JSON.stringify([Q.moved,Q.st]));ok(Q.far===0&&Q.wall===0,zone+': 나머지는 집결 자리로 모임');ok(Q.active<Q.alive,zone+': 묶음 나눠 깨우기 그대로 '+Q.active+'/'+Q.alive);}
 ok(fs.readFileSync(path.join(__dirname,'../../../.github/workflows/pages.yml'),'utf8').includes('r4224-cpu-check.cjs'),'CI 에 넣음');
 console.log(bad?`R4224 실패 ${bad} / ${n}`:`R4224 통과 ${n}`);process.exit(bad?1:0);})().catch(e=>{console.log('실패:',e);process.exit(1);});
