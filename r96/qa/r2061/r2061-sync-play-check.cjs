// R2061 EGO 기본 공격: 피해·협주탄이 칼이 닿는 순간에 맞는가 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 도는 검사. 그림·GPU·손맛 검증은 아니다.
//  R1552 가 3D 영웅의 피해를 칼이 닿는 .25초에 맞췄지만 EGO 는 빠져 있었다: 게임 안에서 hero='hwando' 인데 서 있는 3D 몸은 'ego' 라 '제 몸이 안 보인다'고 읽고 누른 0초에 때렸다.
//  Node 에는 3D 화면이 없으므로 '어느 3D 몸이 서 있는가' 한 줄만 대신 답해 주고 나머지는 모두 진짜 코드다.
const {openGame}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p&&!process.env.DBG||d===undefined?'':' :: '+JSON.stringify(d).slice(0,420)));};
const near=(a,b,e)=>typeof a==='number'&&Math.abs(a-b)<=e,FR=1/60;
(async()=>{
 const G=await openGame(),{run,go,pump,skip,rest}=G;await G.settle();await go('dist01');
 run(`(()=>{settings.autoSkill=false;window.__STORYWORLD_PLAY_R115__?.set?.({assist:false});Math.random=()=>.999;auto=false;guide=false;
  const q=window.__q={log:[],t0:0},b=hitEnemy;hitEnemy=function(e,a,s,...r){const h0=e?.hp,h=b.apply(this,arguments);if(e===q.e&&e.hp<h0&&!s?.egoKitR1094)q.log.push(['hit',+(time-q.t0).toFixed(4)]);return h;};
  const m=makeShot;makeShot=function(x,y,a,v,p,o,...r){const s=m.apply(this,arguments);if(o?.egoKitR1094)q.log.push([o.egoKitR1094,+(time-q.t0).toFixed(4),player.combo]);return s;};
  const E=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss&&!(e.radius>.45));q.e=E[0];let at=null;const free=(x,y)=>{for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(blocked(x+i*.5,y+j*.5,.4,room))return false;return true;};
  const n=room.exploration.entry;for(let r=4;r<60&&!at;r++)for(let k=0;k<32&&!at;k++){const x=n.x+r*Math.cos(k*Math.PI/16),y=n.y+r*Math.sin(k*Math.PI/16);if(free(x,y))at={x,y};}q.at=at;
  const api=window.__STORYWORLD_HWANDO3D_R1302__;q.api=api;q.body=id=>{window.__STORYWORLD_HWANDO3D_R1302__=Object.freeze({...api,inspect:()=>({...api.inspect(),shown:!!id,hero:id||player.hero})});};})()`);
 if(!run('window.__q.at')){ok('빈 바닥을 찾았다',false);process.exit(1);}
 const tick=async n=>{for(let i=0;i<n;i++){run(`(()=>{const q=window.__q,e=q.e;e.x=q.at.x+1.4;e.y=q.at.y;e.hp=e.maxHp=1e9;e.attack=null;e.cd=9;e.speed=0;e.damage=0;player.hp=maxHP();player.specialCD=999;if(player.storyWER)player.storyWER.nextAuto=1e9;tick(1/60);})()`);pump(FR);skip();if(i%6===5)await rest();}};
 // body = 서 있는 3D 몸, ego = EGO 형상, n = 이어 누르는 획 수
 const play=async({hero='hwando',ego=true,body='ego',n=1,sec=.6,pre='',sync=true})=>{run(`(()=>{const q=window.__q,{e,at}=q;window.__STORYWORLD_HIT_SYNC_R1552__.set(${sync});room.enemies=[e];e.spawnState='active';e.graceUntil=0;e.hidden=false;e.radius=.3;player.hero='${hero}';player.egoSovereignR1046=${ego};q.body(${JSON.stringify(body)});player.x=at.x;player.y=at.y;player.ego=0;player.guard=false;player.moving=false;player.skillAnim=player.dashAnim=player.hurtAnim=0;target=e.id;command=null;route=[];guide=false;auto=false;keys.clear();projectiles.length=0;player.attackCD=9;})()`);
  await tick(40);run(`player.combo=0;player.attackCD=0;${pre};window.__q.log.length=0;window.__q.t0=time;window.__q.press=[];`);
  const total=Math.round(sec*60);for(let i=0;i<total;i++){run(`if(player.attackCD<=0&&window.__q.press.length<${n}&&!window.__STORYWORLD_HIT_SYNC_R1552__.pending()){window.__q.press.push(+(time-window.__q.t0).toFixed(4));basicAttack(true);}`);await tick(1);}
  return run('({log:window.__q.log.map(x=>[...x]),press:[...window.__q.press],combo:player.combo,cd:player.attackCD,err:window.__STORYWORLD_HIT_SYNC_R1552__.inspect().lastError})');};
 const hits=r=>[...new Set(r.log.filter(x=>x[0]==='hit').map(x=>x[1]))]/* 셋째 획의 강타는 같은 순간에 한 번 더 들어간다 → 때로 센다 */,shots=(r,k)=>r.log.filter(x=>x[0]===k);
 let r=await play({});ok('EGO: 누른 순간에는 피해가 없고 칼이 닿는 .25초에 한 번 들어간다',hits(r).length===1&&near(hits(r)[0],.25,FR+.002),r);
 r=await play({ego:false,body:'hwando'});ok('환도: 예전과 같이 .25초',hits(r).length===1&&near(hits(r)[0],.25,FR+.002),r);
 r=await play({body:null});ok('EGO 라도 3D 몸이 없으면(2D) 예전처럼 누른 순간',hits(r).length===1&&hits(r)[0]<.02,r);
 r=await play({body:'hwando'});ok('경계: EGO 로 막 바뀌어 아직 환도 몸이 서 있으면 기다리지 않는다',hits(r).length===1&&hits(r)[0]<.02,r);
 // 이어 베기: 협주탄은 세 번째·다섯 번째 피해 .08초 뒤 = 왼손을 뻗는 때
 const N=6;r=await play({n:N,sec:3.4});{const h=hits(r),lead=h.map((t,i)=>+(t-r.press[i]).toFixed(3)),L=shots(r,'lance'),O=shots(r,'small-orb');
  ok('EGO: 여섯 획 모두 누른 지 .25초 안팎에 닿는다',h.length===N&&r.press.length===N&&lead.every(v=>v>.18&&v<.27),{lead,press:r.press});
  ok('EGO: 셋째 획에 창 셋, 다섯째 획에 구슬 셋이 피해 .08초 뒤에 나간다(여섯째에 창 셋 더)',L.length===6&&O.length===3&&[2,5].every((k,j)=>L.slice(j*3,j*3+3).every(s=>near(s[1]-h[k],.08,.036)))&&O.every(s=>near(s[1]-h[4],.08,.036)),{h,L,O});}
 // 초당 피해: 첫 타만 늦고 간격은 그대로
 {const a=await play({n:99,sec:6,sync:false}),b=await play({n:99,sec:6}),A=hits(a),B=hits(b),iv=x=>(x[x.length-1]-x[0])/(x.length-1);ok('EGO: 6초 동안 맞은 횟수와 평균 간격이 맞춤을 껐을 때와 같다',A.length>=10&&Math.abs(A.length-B.length)<=1&&near(iv(A),iv(B),.012),{off:[A.length,iv(A)],on:[B.length,iv(B)]});}
 // 닿기 전에 형상이 바뀌면 남의 몸으로 때리지 않는다
 {const q=await play({n:1,sec:.1});const before=hits(q).length;run('player.egoSovereignR1046=false;window.__q.body("hwando");');await tick(30);const h=run('window.__q.log.filter(x=>x[0]==="hit").length');ok('경계: 닿기 전에 EGO 를 벗으면 그 획은 버린다(영웅을 바꾼 때와 같음)',before===0&&h===0,[before,h]);}
 // 닿기 전에 걸을 때의 규칙은 R1552·R1268(R1819)이 정한다 → 여기서는 EGO 가 환도와 똑같이 다뤄지는지만 본다
 {const walk=async o=>{const q=await play({n:1,sec:.1,...o}),before=hits(q).length;run('route=[{x:player.x,y:player.y+3}]');await tick(20);const h=[...run('window.__q.log.filter(x=>x[0]==="hit").map(x=>x[1])')],d=run('window.__STORYWORLD_HIT_SYNC_R1552__.pending()');run('route=[];player.moving=false');return [before,h,d];},a=await walk({}),b=await walk({ego:false,body:'hwando'});ok('경계: 닿기 전에 걸으면 환도와 똑같이 다룬다',JSON.stringify(a)===JSON.stringify(b)&&a[0]===0&&!a[2],{ego:a,hwando:b});}
 ok('맞춤 모듈 오류 없음',run('window.__STORYWORLD_HIT_SYNC_R1552__.inspect().stats.errors')===0&&run('window.__STORYWORLD_EGO_KIT_R1094__.inspect().stats.errors')===0,run('[window.__STORYWORLD_HIT_SYNC_R1552__.inspect().lastError,window.__STORYWORLD_EGO_KIT_R1094__.inspect().lastError]'));
 const n=checks.filter(Boolean).length;console.log(`R2061 sync play: ${n}/${checks.length} 통과`);process.exit(n===checks.length?0:1);
})().catch(e=>{console.error('FAIL 예외',e&&e.stack||e);process.exit(1);});
