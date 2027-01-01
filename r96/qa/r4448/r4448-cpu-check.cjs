/* R4448 보스마다 하나뿐인 고유 특성(사용자 2027-01-01 "뒤쪽까지 각각 보스 고유 특성 서사에 맞게"). 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그림·손맛 검증은 아니다.
 *  나태에 잠식된 남자 = 쌓임: 치기를 미루고, 미룬 것이 둘 쌓이면 쉬지 않고 이어 친다. 미루는 동안 베면 쌓인 것이 떨어진다. 정본 "오랫동안 미뤄 둔 시간이 한꺼번에 쏟아지는 것 같았다"
 *  레비아탄 = 시선: 보던 곳만 본다. 옆으로 돌면 늦게 따라오고, 보지 않는 쪽은 깊이 베인다. 정본 "내가 움직여도 그녀의 시선은 옮겨 오지 않았다" */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__';
const open=async(zone,id)=>{const G=await openGame({seed:7,cheat:true}),run=G.run;run(SC+'.set(true)');await G.go(zone);
 run(`(()=>{auto=false;guide=false;player.level=1;const W=window.__STORYWORLD_WORLD_COMBAT_R78__,e=room.enemies.find(e=>e.id==='${id}'||e.nativeId==='${id}');window.__e=e;const d=room.exploration.worldR74?.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'));if(d){player.x=d.x+.5;player.y=d.y+1.2;}room.enemies=[e];W.settle();interact();if(d)W.beginBoss();if(e.spawnState!=='active'){e.spawnState='active';e.hp=e.maxHp;}
  /* 영웅을 보스 둘레의 정한 각·거리에 세운다 */window.__put=(a,d)=>{const e=window.__e;for(const o of[0,.2,-.2,.4,-.4]){const x=e.x+Math.cos(a+o)*d,y=e.y+Math.sin(a+o)*d;if(!blocked(x,y,.3)){player.x=x;player.y=y;player.nav=[];route=[];return true;}}return false;};
  window.__keep=()=>{const e=window.__e;player.hp=maxHP();e.hp=Math.max(e.hp,e.maxHp*.8);room.enemies=room.enemies.filter(q=>q===e);};window.__ang=()=>Math.atan2(player.y-.15-window.__e.y,player.x-window.__e.x);})()`);G.skip();
 run('window.__put(.785,2)');for(let i=0;i<14&&run(SC+'.inspect().mode')!=='fight';i++)await G.step(1,()=>run('window.__keep()'));return{G,run};};
const st=run=>run(`JSON.parse(JSON.stringify(${R}?.inspect?.()||{}))`);
(async()=>{try{
 { // ── 쌓임
  const{G,run}=await open('ep1b02','b02-boss'),log=[];let cur=null,pileMax=0,lift=0,inPut=0,t=0;
  const look=()=>{run('window.__keep()');const q=run(`(()=>{const e=window.__e,a=e.attack;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d>2.2)window.__put(Math.atan2(player.y-e.y,player.x-e.x),1.9);return{t:time,id:a?.r4093?a.id:null,move:a?.r4093?.move,W:a?.castWindup150,rec:a?.r4093?.recovery,el:a?.elapsed}})()`),s=st(run);t=q.t;
   if(q.id&&q.id!==cur)log.push({t:q.t,move:q.move,W:q.W,rec:q.rec,chain:s.chain});if(!q.id&&cur)log.at(-1).end=q.t;cur=q.id;pileMax=Math.max(pileMax,s.pile||0);if(s.slack>0&&q.id)inPut++;const n=run(`${SC}.kit.things.filter(q=>q.kind==='r4448-pile').length`);if(n!==(s.pile||0)+(s.chain||0))lift++;return true;};
  await G.step(75,look);const gaps=log.slice(1).map((q,i)=>[+(q.t-(log[i].end??q.t)).toFixed(2),i]),/* 이어 치는 중이던 것(chain>0)의 다음 사이. 마지막 것은 재다 끝났을 수 있어 뺀다 */quick=gaps.filter(g=>log[g[1]].chain>0),s=st(run);console.log('  공격 사이',gaps.map(g=>g[0]).join(' '));
  T(s.trait==='pile'&&s.postponed>=3,'치기를 미룸 '+s.postponed);T(pileMax===2,'미룬 것은 둘까지 쌓임 '+pileMax);T(inPut===0,'미루는 동안에는 치지 않음 '+inPut);
  T(s.bursts>=1&&quick.length>=s.bursts*2-2&&quick.length<=s.bursts*2&&quick.every(g=>g[0]<.6&&log[g[1]].rec<.5),'둘 쌓이면 쉬지 않고 셋을 이어 침 '+s.bursts+'번 / 바로 이어진 것 '+quick.length);
  const M=run(`JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(${D}.pure.BOSSES['b02-boss'].moves).map(([k,m])=>[k,[m.windup+m.active/2,m.recovery]]))))`);
  T(log.every(q=>Math.abs(q.W-M[q.move][0])<.02),'이어 칠 때도 동작마다 예고는 늘 같음');
  const last=log.find((q,i)=>i>1&&log[i-1].chain===1&&q.chain===0);T(last&&last.rec>=M[last.move][1]+.6,'마지막 치기 뒤에는 지쳐 더 오래 빔 '+(last&&last.rec-M[last.move][1]));
  T(lift===0,'미룬 만큼 쓰레기 더미에서 떠오른 물건이 보임(어긋난 장면 '+lift+')');
  // 미루는 동안 베기
  let hit=false;await G.step(40,()=>{look();const q=st(run);if(q.slack>.5&&q.pile>0){const a=q.pile;run(`(()=>{const e=window.__e;e.hp=e.maxHp*.95;for(let i=0;i<40&&${R}.inspect().pile===${a};i++)hitEnemy(e,e.maxHp*.004,{});})()`);hit=[a,st(run).pile];return false;}return true;});T(hit&&hit[1]===hit[0]-1,'미루는 동안 베면 쌓인 것이 하나 떨어짐 '+hit);
  // 이어 치기를 받아치면 끊긴다
  let par=null;await G.step(60,()=>{look();if(par)return false;const q=st(run);if(q.chain>0)run(`(()=>{const a=window.__e.attack;if(a?.r4093&&!a.committed){const l=a.castWindup150-a.elapsed;if(l<.1&&l>0){player.guard=true;player.parry=.25;}}})()`);if(run(`${D}.inspect().stagger`)>.8){par=st(run);return false;}return true;});run('player.guard=false');
  T(par&&par.chain===0&&par.pile===0,'이어 치는 것을 받아치면 나머지가 모두 사라짐 '+JSON.stringify(par&&[par.chain,par.pile]));
  // 경계: 국면이 바뀌면 쌓인 것을 잊는다
  run('window.__e.hp=window.__e.maxHp*.6');let turned=false;await G.step(20,()=>{run('player.hp=maxHP();window.__e.hp=Math.max(window.__e.maxHp*.45,Math.min(window.__e.hp,window.__e.maxHp*.6))');turned=turned||run(SC+'.inspect().mode')==='turn';return !turned;});await G.step(.2);T(turned&&st(run).chain===0&&st(run).slack<=0,'국면이 바뀌는 동안에는 이어 치기도 미루기도 없음 '+turned);
  T(st(run).errors===0&&run(`${D}.inspect().stats.errors`)===0,'오류 없음 '+st(run).lastError);}
 { // ── 시선
  const{G,run}=await open('ep1b03','b03-boss');const turn=(a,b)=>Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)));let prev=null,fast=0,log=0,cur=null;
  const look=()=>{run('window.__keep()');const s=st(run);if(prev!==null&&s.gaze!=null)fast=Math.max(fast,turn(prev,s.gaze)*30);prev=s.gaze;const id=run('window.__e.attack?.r4093?window.__e.attack.id:null');if(id&&id!==cur)log++;cur=id;return s;};
  await G.step(25,()=>{look();run('(()=>{const e=window.__e,d=Math.hypot(e.x-player.x,e.y-player.y);if(d>2.4)window.__put(Math.atan2(player.y-e.y,player.x-e.x),2.2)})()');});T(st(run).trait==='gaze'&&log>=6,'앞에 서 있으면 예전처럼 침 '+log);
  // 등 뒤로 돌기
  const cutAt=()=>run('(()=>{const e=window.__e;e.attack=null;e.hp=e.maxHp*.95;const h=e.hp;hitEnemy(e,40,{});return h-e.hp})()');
  let front=0,back=0,wait=0;for(let k=0;k<20&&!front;k++){await G.step(.2,look);run('window.__put('+st(run).gaze+',1.9)');if(!run(D+'.inspect().open'))front=cutAt();}
  fast=0;prev=null;for(let k=0;k<20&&!back;k++){await G.step(.1,look);if(!run(D+'.inspect().open')){run('window.__put('+st(run).gaze+'+Math.PI,1.9)');prev=null;back=cutAt();}}
  T(back>front*2.4,'보지 않는 쪽에서 베면 깊음 앞 '+front.toFixed(1)+' 뒤 '+back.toFixed(1));
  await G.step(4);for(let i=0;i<60&&run('!!window.__e.attack');i++)await G.step(.1);run('window.__put('+st(run).gaze+'+Math.PI,1.9)');prev=null;fast=0;let t0=run('time'),struck=0,seen=null;const px=run('[player.x,player.y]');
  await G.step(6,()=>{const s=look();run(`player.x=${px[0]};player.y=${px[1]}`);const a=run('window.__e.attack?.r4093?window.__e.attack.angle:null'),d=turn(s.gaze,run('window.__ang()'));if(a!==null&&d>1.45&&turn(a,run('window.__ang()'))<.7)struck++;if(seen===null&&d<.35)seen=run('time')-t0;});
  T(fast<=2.4,'고개는 천천히 돌아감(초당 라디안) '+fast.toFixed(2));T(struck===0,'보지 않는 쪽을 곧장 치지 않음 '+struck);T(seen!==null&&seen>=1.1&&seen<=4,'기다리면 결국 돌아봄 '+(seen&&seen.toFixed(1))+'초');
  T(st(run).errors===0&&run(`${D}.inspect().stats.errors`)===0,'오류 없음 '+st(run).lastError);}
 { // ── 특성이 없는 보스는 그대로
  const{G,run}=await open('dist06','dist06-boss');await G.step(12,()=>run('window.__keep()'));T(st(run).trait===null&&run(`${D}.inspect().count`)>=3,'표에 없는 보스(발록)는 그대로 싸움 '+st(run).trait);}
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
