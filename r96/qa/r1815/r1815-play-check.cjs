// R1815 제자리에서 치기 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 도는 검사. 그림·GPU·손맛 검증은 아니다.
//  사거리를 칼끝(1.9칸)으로 줄이자, 반자동 때 몸 앞면이 칼에 닿는 적(가운데까지 1.9~2.2칸) 앞에서 영웅이 치지도 않고 서 있었다(CI 의 R1672 ② cult02 가 잡음).
//  반자동은 스스로 걷지 않는다(사용자 2026-11-11 "이동은 하지말고 이동은 플레이어가 직접하도록", R705) → 걸어가지 않고, 칼이 몸에 닿으면 제자리에서 친다.
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const REACH=1.9,checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
(async()=>{
 const G=await openGame(),{run,go,step,hero,warp}=G,quiet=()=>run('player.specialCD=999;if(player.storyWER)player.storyWER.nextAuto=1e9;');/* 스스로 나가는 스킬(돌진 등)은 자리를 옮기고 적을 민다 → 끄고 기본 공격만 본다 */
 await G.settle();await go('dist01');run('auto=false');quiet();await step(2,quiet);/* 들어오며 나간 스킬이 끝날 때까지 */
 // 넓은 빈 바닥 하나와 적 둘만 남긴다. 확률 패시브·자동 스킬은 끄고, 출처 없이 들어온 피해(=칼로 때린 피해)만 센다
 run(`(()=>{settings.autoSkill=false;window.__STORYWORLD_PLAY_R115__?.set?.({assist:false});const rnd=Math.random;Math.random=()=>.999;window.__q={rnd,k:1e-6,hits:[]};const b=hitEnemy;hitEnemy=function(e,a,s,...r){const n=arguments.length,h=b.apply(this,n>2?[e,(+a||0)*window.__q.k,s,...r]:[e,(+a||0)*window.__q.k]);if(h&&s==null)window.__q.hits.push([e===window.__q.e?'e':e===window.__q.f?'f':'?',+Math.hypot(e.x-player.x,e.y-player.y).toFixed(2)]);return h;};
  const E=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss&&!(e.radius>.45));window.__q.e=E[0];window.__q.f=E[1];window.__q.rad=E[0].radius;
  let at=null;const free=(x,y)=>{for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(blocked(x+i*.5,y+j*.5,.4,room))return false;return true;};
  const n=room.exploration.entry;for(let r=4;r<60&&!at;r++)for(let k=0;k<32&&!at;k++){const x=n.x+r*Math.cos(k*Math.PI/16),y=n.y+r*Math.sin(k*Math.PI/16);if(free(x,y))at={x,y};}window.__q.at=at;window.__q.line=clearLine;})()`);
 const at=run('window.__q.at'),RAD=run('window.__q.rad');ok('빈 바닥을 찾았다',!!at&&RAD>.2&&RAD<.4,{at,RAD});if(!at)process.exit(1);
 // 적을 d 칸(각 a)에 세워 두고 sec 초 돌린다. 자리는 틱마다 되돌려 밀려나지 않게 한다. o.f 가 있으면 둘째 적도 세운다
 const play=async o=>{const a=o.a??0,E={x:at.x+Math.cos(a)*o.d,y:at.y+Math.sin(a)*o.d},F=o.f?{x:at.x+Math.cos(a+(o.f.a||0))*o.f.d,y:at.y+Math.sin(a+(o.f.a||0))*o.f.d}:null;
  const pin=()=>run(`(()=>{const q=window.__q;q.e.x=${E.x};q.e.y=${E.y};${F?`q.f.x=${F.x};q.f.y=${F.y};`:''}for(const v of room.enemies){v.hp=v.maxHp=1e9;v.attack=null;v.cd=9;}})()`);
  run(`(()=>{const q=window.__q,{e,f,at}=q;clearLine=${o.wall?'()=>false':'q.line'};room.enemies=${F?'[e,f]':'[e]'};for(const v of room.enemies){v.speed=0;v.damage=0;v.attack=null;v.spawnState='active';v.graceUntil=0;v.hidden=false;v.radius=${RAD};}e.radius=${o.rad??RAD};
   player.hero='${o.hero||'hwando'}';player.egoSovereignR1046=${!!o.ego};player.x=at.x;player.y=at.y;player.attackCD=0;player.guard=false;player.combo=0;player.moving=false;target=null;command=null;route=[];guide=false;auto=${o.auto!==false};keys.clear();projectiles.length=0;})()`);quiet();
  pin();for(let i=0;i<8;i++){run('player.attackCD=.3');await step(1/30);pin();}run(`window.__q.hits.length=0;player.combo=0;player.attackCD=0;{const {e,f}=window.__q;${o.more||''}}`);
  let far=0;await step(o.sec||3,()=>{if(o.free)run('for(const v of room.enemies){v.hp=v.maxHp=1e9;v.attack=null;v.cd=9;}');else pin();far=Math.max(far,hyp(hero(),at));if(o.each)run(o.each);});
  const hits=run('window.__q.hits').map(h=>[...h]),r={swings:run('player.combo'),e:hits.filter(h=>h[0]==='e').length,f:hits.filter(h=>h[0]==='f').length,far:+far.toFixed(2),gap:+run('Math.hypot(player.x-window.__q.e.x,player.y-window.__q.e.y)').toFixed(2),max:Math.max(0,...hits.map(h=>h[1])),range:run('HEROES[player.hero].range'),x:+(hero().x-at.x).toFixed(2)};run(`keys.clear();player.guard=false;command=null;route=[];clearLine=window.__q.line;window.__q.e.radius=${RAD}`);return r;};
 for(const [ko,x] of [['환도',{}],['EGO',{ego:true}],['슬레이어',{hero:'slayer'}]]){let r;const still=r=>r.far<.05;
  for(const [d,a] of [[1.4,0],[1.95,0],[2.05,2.2],[REACH+RAD-.02,-1.9]]){r=await play({...x,d,a});ok(`${ko}: 반자동 — 칼이 몸에 닿는 ${d.toFixed(2)}칸 적은 제자리에서 친다`,r.swings>=4&&r.e>=4&&still(r),r);}
  r=await play({...x,d:2.1,a:1,auto:false,more:"keys.add('attack');"});ok(ko+': A 를 누르고 있을 때도 제자리에서 친다',r.swings>=4&&r.e>=4&&still(r),r);
  for(const d of [REACH+RAD+.04,2.6,3.1]){r=await play({...x,d});ok(`${ko}: 반자동 — 칼이 안 닿는 ${d.toFixed(2)}칸 적은 안 맞고, 스스로 걸어가지도 않는다`,r.swings===0&&r.e===0&&still(r),r);}
  r=await play({...x,d:2.6,auto:false,more:"keys.add('attack');"});ok(ko+': A 를 누르고 있어도 안 닿는 적은 안 맞고 걷지 않는다',r.e===0&&still(r),r);
  r=await play({...x,d:2.4,rad:.55});ok(ko+': 몸집 큰 적(반지름 .55)은 2.40칸에서도 몸 앞면이 닿아 친다',r.swings>=4&&r.e>=4&&still(r),r);
  r=await play({...x,d:2.15,f:{d:2.4,a:.3},sec:5});ok(ko+': 끝에 닿는 적을 치는 동안 그 옆의 안 닿는 2.40칸 적은 안 맞는다',r.e>=6&&r.f===0,r);
  r=await play({...x,d:2.1,wall:true});ok(ko+': 벽 너머면 닿을 거리라도 치지 않는다',r.swings===0&&r.e===0&&still(r),r);
  r=await play({...x,d:3.6});ok(ko+': 닿는 적이 없으면 사거리는 1.9칸 그대로',Math.abs(r.range-REACH)<1e-9,r);
  r=await play({...x,d:3.1,free:true,sec:4,more:'command=e.id;target=e.id;'});ok(ko+': 직접 고른 적에게는 걸어가 붙어서 친다',r.swings>=3&&r.e>=3&&r.gap<REACH&&r.max<=REACH+RAD,r);}
 let r=await play({hero:'hunter',d:2.6});ok('원거리 영웅(헌터)은 그대로 쏜다',r.swings>=3&&r.far<.35,r);
 for(const [d,n] of [[3,1],[3.4,0]]){r=await play({hero:'neon',d});ok(`다른 근접 영웅(네온)은 그대로 — ${d}칸 ${n?'적을 친다':'적은 안 친다'}`,n?r.swings>=3:r.swings===0,r);}
 // 실제 무리 속에 서 있을 때: 적은 제 AI 로 움직이고 때린다. 칼이 닿는 적을 두고 1초 넘게 쉬지 않고, 칼은 닿는 적만 때리고, 스스로 걷지 않는다
 run('Math.random=window.__q.rnd');
 for(const id of ['hwando','slayer'])for(const z of ['cult02','dist01','kair07','u204','ep1b08']){await go(z);run(`player.hero='${id}';player.egoSovereignR1046=false;guide=false;auto=true;command=null;route=[];target=null;`);quiet();await step(.6,quiet);const en=run('room.exploration.entry'),c=run('room.enemies').filter(e=>e.hp>0&&e.squadR373&&!e.boss).sort((a,b)=>hyp(a,en)-hyp(b,en))[0];await warp(c.x+1.2,c.y+.6);run('window.__q.hits.length=0;player.combo=0;guide=false;auto=true;');
  let n=0,touch=0,rest=0,walk=0,last=0,at=run('time');await step(12,()=>{n++;quiet();const s=run('({t:time,k:player.combo,mv:!!player.moving,busy:player.skillAnim>0||player.dashAnim>0||player.hurtAnim>0,near:liveEnemies().some(e=>Math.hypot(e.x-player.x,e.y-player.y)<=1.9+e.radius&&clearLine(player,e))})');if(s.k!==last||s.busy||!s.near){last=s.k;at=s.t;}if(s.near)touch++;if(s.t-at>1)rest++;if(s.mv)walk++;});
  const row={touch:+(touch/n).toFixed(2),rest:+(rest/n).toFixed(2),walk:+(walk/n).toFixed(2),swings:run('player.combo'),max:Math.max(0,...run('window.__q.hits').map(h=>h[1]))};ok(`${id} ${z}: 무리 속 12초 — 칼이 닿는 적을 두고 쉬지 않고, 닿는 적만 때리며, 스스로 걷지 않는다`,row.rest<.02&&row.walk<.02&&row.max<=REACH+.62+.01&&(row.touch<.1||row.swings>0),row);}
 console.log(`R1815 play: ${checks.filter(Boolean).length}/${checks.length} 통과`);process.exit(checks.every(Boolean)?0:1);
})().catch(e=>{console.error(e);process.exit(1);});
