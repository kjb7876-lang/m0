// R1741 보스방 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 걷고 싸워 보는 검사. 그림·GPU·손맛 검증은 아니다.
//  지역마다: 문을 열고 걸어 들어가면 보스가 나온다 → 벽감·날개 끝까지 하나하나 걸어가 닿고(걸리지 않고) 가운데로 되돌아온다.
//  그동안 보스는 벽 속·바닥 밖에 서지 않고, 영웅을 따라 자리를 옮기거나 공격한다.
//  (예전 저장 불러오기는 WebGL 이 없는 Node 에서 거절되므로 r1741-cpu-check 의 감싸기 검사와 브라우저로 본다)
//  node r1741-play-check.cjs [지역…|--all]  (기본 = 기둥·날개가 많은 여섯 곳)
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push({n,p:!!p});console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,700)));},r1=v=>+(+v).toFixed(1);
(async()=>{
 const G=await openGame(),{run,go,step,hero,warp}=G,B=run('window.__STORYWORLD_BOSS_ROOMS_R1741__');ok('빌드된 게임에 보스방 윤곽이 실려 있다',!!B);if(!B)process.exit(1);await G.settle();
 run('__STORYWORLD_QUEST_GATE_R1093__?.set({on:false});__STORYWORLD_CLUE_GATE_R1060__?.set({on:false});');/* 보스 문 앞 퀘스트·단서는 이 검사가 보는 것이 아니다(제 검사 r840·r1060·r1093 이 있다) */
 const args=process.argv.slice(2),zones=args.includes('--all')?Object.keys(B.ROOMS):args.length?args:['u205','dist05','kair08','ep1b08','cult01','last303'];
 const phase=()=>run('__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase'),bosses=()=>run("room.enemies.filter(e=>(e.boss||e.midboss)&&!e.wardChampionR81&&e.hp>0&&e.spawnState==='active')");
 // 길을 찾아 스틱을 밀어 걷는다(순간이동 아님). 닿으면 걸린 시간, 못 닿으면 -1
 const walk=async(t,sec,each)=>{let path=null,at=-9,done=-1;await step(sec,i=>{run('window.__STORYWORLD_BOSS_CINEMATIC_R568__?.skip?.()');/* 보스 등장 장면은 건너뛴다(사람이 건너뛰기를 누른 것과 같다) */const p=hero();if(hyp(p,t)<.9){done=i/30;return false;}if(!path||i-at>24){at=i;path=JSON.parse(run(`JSON.stringify(clearLine(player,{x:${t.x},y:${t.y}},room)?[{x:${t.x},y:${t.y}}]:(findPath({x:player.x,y:player.y},{x:${t.x},y:${t.y}},room,.31)||[]).map(q=>({x:q.x,y:q.y})))`));}
   while(path.length>1&&hyp(path[0],p)<.35)path.shift();const q=path[0]||t,dx=q.x-p.x,dy=q.y-p.y,x=(dx-dy)/2,y=(dx+dy)/4,k=Math.hypot(x,y)||1;run(`joystickVector={x:${x/k},y:${y/k}}`);each&&each(i);});run('joystickVector={x:0,y:0}');return done;};
 for(const z of zones){const got=await go(z);if(got!==z){ok(z+' 들어감',false,got);continue;}await step(.3);
  run("room.enemies.forEach(e=>{if(e.hp>0&&!e.boss&&!e.midboss||e.wardChampionR81){e.hp=0;killEnemy(e);}})");await step(.3);
  const d=run('room.exploration.worldR74.doors.find(d=>d.id===(room.exploration.bossDoorId||"door-0"))');await warp(d.x,d.y+2.2);for(let i=0;i<12&&phase()!=='boss';i++){run("room.enemies.forEach(e=>{if(e.hp>0&&(!e.boss&&!e.midboss||e.wardChampionR81)){e.hp=0;killEnemy(e);}})");/* 문 앞을 지키는 인물(R790)의 부탁은 길잡이처럼 바로 받는다 */run('window.__g=guide;guide=true;interact();guide=window.__g');G.skip();await step(.2);}
  if(!run('room.enemies.some(e=>(e.boss||e.midboss)&&!e.wardChampionR81)')&&phase()==='exit'){/* 보스가 없는 중립 지역: 문이 열리고 방 안을 다닐 수 있으면 된다 */let n=0;for(const[x,y]of[...B.cells(z)].map(k=>k.split(':').map(Number)).filter((c,i)=>i%60===0&&!(c[0]<9&&c[1]<11)))if(!run(`blocked(${x+.5},${y+.5},.3,room)`)){n++;const t=await walk({x:x+.5,y:y+.5},25);if(t<0)n=-99;}ok(`${z}: 보스가 없는 지역, 방 안 ${n}곳을 걸어 다닌다`,n>=3,n);continue;}
  const open=phase()==='boss';if(!open){ok(z+' 보스 문이 열린다',false,phase());continue;}
  const S=[...B.cells(z)].map(k=>k.split(':').map(Number)).filter(([x,y])=>!(x<9&&y<11)),has=new Set(S.map(c=>c.join(':'))),solid=([x,y])=>[-1,0,1].every(j=>[-1,0,1].every(i=>has.has((x+i)+':'+(y+j))));
  // 벽감·날개 끝: 보스 자리에서 가장 먼 트인 칸부터, 서로 5칸 넘게 떨어진 것을 여섯 곳까지
  const tips=[];for(const c of S.filter(solid).sort((a,b)=>Math.hypot(b[0]-16,b[1]-13)-Math.hypot(a[0]-16,a[1]-13)))if(tips.length<6&&tips.every(t=>Math.hypot(t[0]-c[0],t[1]-c[1])>5))tips.push(c);
  const props=run('room.props').filter(p=>p.solid),bad=[],seen={n:0,moved:0,hits:0,last:new Map()};const watch=()=>{for(const b of bosses()){seen.n++;const q=seen.last.get(b.id);if(q)seen.moved+=Math.min(1,Math.hypot(b.x-q[0],b.y-q[1]));seen.last.set(b.id,[b.x,b.y]);if(b.attack||b.rangedWindup>0)seen.hits++;const X=Math.floor(b.x),Y=Math.floor(b.y);if(!has.has(X+':'+Y)&&!(X<9&&Y<11)&&!b.airborne)bad.push([b.name,r1(b.x),r1(b.y)]);}};
  const into=await walk({x:16.5,y:14.5},14,watch);await step(1.5,watch);const born=bosses().map(b=>b.name),res=[];
  for(const[x,y]of tips){let q={x:x+.5,y:y+.5};if(run(`blocked(${q.x},${q.y},.35,room)`))continue;const a=await walk(q,14,watch);await step(.6,watch);const b=await walk({x:16.5,y:14.5},14,watch);res.push([x,y,r1(a),r1(b)]);}
  ok(`${z}: 문에서 걸어 들어가면 보스가 나온다`,into>=0&&born.length>0,{into,born,at:hero()});
  ok(`${z}: 벽감·날개 끝 ${res.length}곳에 걸어서 닿고 가운데로 되돌아온다`,res.length>=2&&res.every(q=>q[2]>=0&&q[3]>=0),res);
  ok(`${z}: 보스는 벽 속·바닥 밖에 서지 않는다`,!bad.length,bad.slice(0,5));
  ok(`${z}: 보스가 움직이거나 공격한다`,seen.n>0&&(seen.moved>1||seen.hits>0),{n:seen.n,moved:r1(seen.moved),hits:seen.hits});
  // 다음 지역으로 가려면 싸움이 끝나야 한다: 보스를 쓰러뜨리면 나가는 문 단계가 된다
  let end='';for(let i=0;i<40&&(end=phase())!=='exit';i++){run("room.enemies.forEach(e=>{if(e.hp>0&&e.spawnState==='active'){e.hp=0;killEnemy(e);}})");G.skip();await step(.5);}ok(`${z}: 보스를 쓰러뜨리면 나가는 문 단계가 된다`,end==='exit',end);}
 const bad=checks.filter(c=>!c.p);console.log(`\nR1741 play ${checks.length-bad.length}/${checks.length} passed`);process.exit(bad.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
