/* 둘만의 보스 싸움(R4093)을 넓힌 보스마다 같은 약속을 지키는지: 직접 치는 넷, 읽히는 예고와 빈틈, 덤 피해 쉬기, 그 보스의 장면 공격은 남기기.
 * 쓰는 법: require('./duel-check.cjs')({zone,id,keep,tips}) (tips = 보스 동작 스레드가 모델에서 잰, 내딛은 뒤 칼끝까지의 거리(칸). 두 번 치기는 [첫째,둘째]) · 진짜 엔진(빌드한 site)을 Node 에서 돌린다. 그림·손맛 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],D='window.__STORYWORLD_BOSS_DUEL_R4093__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__';
module.exports=async({zone,id,key=id,keep,tips,extra,pre,cutAt=.9})=>{try{
 const G=await openGame({seed:+process.env.SEED||7,cheat:true}),run=G.run;run("window.__STORYWORLD_BOSS_SCENES_R2951__.set(true)");/* 보스의 시험(R4523~)은 제 검사(qa/r4522)가 따로 본다. 여기서는 시험 사이의 기본 싸움을 잰다 */run('window.__STORYWORLD_BOSS_TRIAL_R4523__?.set?.(false)');await G.go(zone);if(pre)run(pre);/* 그 지역만의 이야기 규칙을 탑·무한생존과 같게 맞출 때(R4492) */
 run(`(()=>{auto=false;guide=false;player.level=1;const W=window.__STORYWORLD_WORLD_COMBAT_R78__,e=room.enemies.find(e=>e.id==='${id}'||e.nativeId==='${id}');window.__e=e;const ds=room.exploration.worldR74?.doors.find(d=>d.id===(room.exploration.bossDoorId||'door-0'));if(ds){player.x=ds.x+.5;player.y=ds.y+1.2;}room.enemies=[e];W.settle();interact();if(ds)W.beginBoss();if(e.spawnState!=='active'){e.spawnState='active';e.hp=e.maxHp;}let b=null;for(let i=0;i<24;i++){const a=Math.PI/4+(i%2?-1:1)*Math.ceil(i/2)*.262,x=e.x+Math.cos(a)*3,y=e.y+Math.sin(a)*3;if(!blocked(x,y,.4)){b=[x,y];break;}}player.x=b[0];player.y=b[1];player.nav=[];route=[];
  /* 다가서기: 벽 속으로는 못 들어간다(R4118: 넓은 병원 방에서 이 검사가 영웅을 벽에 밀어 넣어 보스가 못 봄). 막혔으면 보스 곁의 빈자리로 */window.__toward=(d,s)=>{const e=window.__e,x=player.x+(e.x-player.x)/d*s,y=player.y+(e.y-player.y)/d*s;if(!blocked(x,y,.3)){player.x=x;player.y=y;return;}for(let i=0;i<16;i++){const a=i*.393,X=e.x+Math.cos(a)*2,Y=e.y+Math.sin(a)*2;if(!blocked(X,Y,.35)){player.x=X;player.y=Y;player.nav=[];return;}}};
  window.__hurts=[];const o=hurt;hurt=function(d,s){const h=player.hp,r=o.apply(this,arguments);window.__hurts.push([time,h-player.hp,s===window.__e?'boss':(s?.kind||s?.type||s?.name||'?'),r]);return r;};
  window.__log=[];window.__cur=null;window.__watch=()=>{const e=window.__e,a=e.attack;e.hp=Math.max(e.hp,e.maxHp*.8);room.enemies=room.enemies.filter(q=>q===e||q.r61Summoned);if(a&&a!==window.__cur)window.__log.push({t:time,move:a.r4093?.move||null,W:a.castWindup150,shape:a.shape154?.shape});if(!a&&window.__cur&&window.__log.length)window.__log.at(-1).end=time;window.__cur=a;};})()`);G.skip();
 const near=()=>run(`(()=>{const e=window.__e,d=Math.hypot(e.x-player.x,e.y-player.y);if(d>2)window.__toward(d,.08);window.__watch();return 1})()`),play=(sec,each)=>G.step(sec,i=>{near();return each?each(i):true;});
 const s0=run(`JSON.parse(JSON.stringify(${D}.inspect().stats.moves))`);await G.step(2);
 T(run(`${SC}.inspect().mode`)==='intro'&&run('!window.__e.attack'),'등장 장면 동안에는 치지 않음 '+run(`${SC}.inspect().mode`));
 for(let i=0;i<12&&run(`${SC}.inspect().mode`)!=='fight';i++)await play(1);run('window.__log=[];window.__hurts=[]');await play(45);
 const L=run('JSON.parse(JSON.stringify(window.__log))'),H=run('window.__hurts.map(q=>[...q])'),sum=f=>H.filter(f).reduce((s,q)=>s+q[1],0),all=sum(()=>1),own=sum(q=>q[2]==='boss'),gaps=L.slice(1).map((q,i)=>q.t-L[i].t);
 if(process.env.LOG)console.log(L.map((q,i)=>q.move+'@'+q.t.toFixed(1)).join(' '),'|',H.filter(q=>q[1]>0).map(q=>[q[0].toFixed(1),q[1].toFixed(0),q[2]].join(':')).join(' '));console.log('  공격',L.length,'간격',med(gaps)?.toFixed(2),'가장 긴',Math.max(...gaps).toFixed(2),'피해',all.toFixed(0),'직접',own.toFixed(0),[...new Set(H.filter(q=>q[1]>0).map(q=>q[2]))].join(','));
 T(L.length>=11&&L.length<=22,'45초에 직접 치는 것이 11~22번');T(med(gaps)>=2&&med(gaps)<=3.7,'치는 간격 가운데값 2.0~3.7초');T(L.length&&L.every(q=>q.move)&&new Set(L.map(q=>q.move)).size===4,'네 동작이 모두 나옴');
 T(all>0&&own/all>=.7,'받는 피해의 70% 이상이 직접 공격(전에는 돌진까지 넣어 20% 안팎)');T(all<=45*8,'가만히 맞고만 있어도 문지기 싸움보다 더 아프지 않음(초당 8 이하)');
 T(!H.some(q=>q[1]>0&&/story-pattern|tornado|storm|r62/.test(q[2])),'덤으로 쏟아지던 무늬·회오리·폭풍이 쉼');
 T(run('window.__e.r61Action')==null&&run('room.enemies.length')===1,'분신을 부르지 않음');
 const B=run(`(()=>{const P=${D}.pure,b=P.BOSSES?.['${key}'];return b?Object.fromEntries(Object.keys(b.moves).map(k=>[k,P.beats(k,b.moves).hits[0]])):null})()`);T(B&&L.length&&L.every(q=>Math.abs(q.W-B[q.move])<.02),'동작마다 예고가 늘 같음');
 // 맞는 거리는 보이는 칼끝까지(R4100): 두 번 치기의 둘째는 제 모양으로
 if(tips){const R=run(`(()=>{const M=${D}.pure.BOSSES['${key}']?.moves||{};return Object.fromEntries(Object.entries(M).map(([k,m])=>[k,m.again?[m.shape.range,(m.shape2||m.shape).range]:[m.shape.range]]))})()`),row=Object.entries(tips).map(([k,v])=>[k,[v].flat(),[...(R[k]||[])]]);
  T(row.every(([,v,r])=>r.length===v.length&&r.every((x,i)=>x<=v[i]+.051&&x>=v[i]-.15)),'맞는 거리가 보이는 칼끝과 같음 '+row.map(([k,v,r])=>k+' '+r+'/'+v).join(' '));
  const S2=await(async()=>{run('window.__s2=[]');await play(30,()=>{run(`(()=>{const a=window.__e.attack;if(a?.r4093?.move==='twin')window.__s2[a.landed4093||0]=a.shape154.range+a.shape154.shape})()`);return !run('!!(window.__s2[0]&&window.__s2[1])');/* 두 번 치기의 끝자락에서 재기 시작해도 첫째·둘째를 모두 본 뒤에 끝낸다 */});return run('[...window.__s2]')})(),W=run(`(()=>{const m=${D}.pure.BOSSES['${key}']?.moves.twin,q=m&&(m.shape2||m.shape);return m?[m.shape.range+m.shape.shape,q.range+q.shape]:[]})()`);
  T(W.length===2&&S2[0]===W[0]&&S2[1]===W[1],'두 번 치기의 둘째는 첫째가 닿은 뒤 제 모양을 씀 '+S2+' / '+W);await play(3);}
 // 그 보스의 장면 공격(R3051)은 남는다: 네댓 번 친 뒤 한 번
 T(run('window.__STORYWORLD_SCENE_ATTACKS_R3050__?.inspect().stats.started??-1')>=1||H.some(q=>q[2]==='r3050-scene')||run(`${D}.inspect().stats.roots`)>=2,keep+'의 차례가 돌아옴 '+run(`${D}.inspect().stats.roots`));
 // 비켜서기
 /* 앞에서 치던 것이 끝난 뒤부터 센다 */await play(5,()=>run('!!window.__e.attack'));run('window.__hurts=[];window.__n0='+D+'.inspect().stats.misses');await G.step(12,()=>{run(`(()=>{window.__watch();const e=window.__e,a=e.attack;if(a?.r4093&&!a.committed&&a.castWindup150-a.elapsed<.1){const L=[[6,0],[-6,0],[0,6],[0,-6],[4,4],[-4,-4],[4,-4],[-4,4]].map(q=>[e.x+q[0],e.y+q[1]]).find(q=>!blocked(q[0],q[1],.3));if(L){player.x=L[0];player.y=L[1];}}else if(!a){const d=Math.hypot(e.x-player.x,e.y-player.y);if(d>2)window.__toward(d,.4);}})()`);});
 T(run(`${D}.inspect().stats.misses-window.__n0`)>=2&&!run('window.__hurts.some(q=>q[2]==="boss"&&q[1]>0)'),'예고를 보고 비켜서면 맞지 않음 '+run(`${D}.inspect().stats.misses-window.__n0`));
 // 내딛는 걸음(R4431): 치기 직전에 다가선 만큼이 정말 남는가. 중간보스는 '공격 중 제자리' 규칙(R1268)이 그 걸음을 되돌리고 있었다
 {let best=0;run('window.__sp=null');await play(18,()=>{best=Math.max(best,run(`(()=>{const e=window.__e,a=e.attack;if(!a?.r4093)return 0;if(window.__sp?.a!==a){const p=[2.3,2.1,1.9].flatMap(d=>[0,.5,-.5,1,-1,2,-2,3].map(o=>{const g=Math.atan2(player.y-e.y,player.x-e.x)+o;return[e.x+Math.cos(g)*d,e.y+Math.sin(g)*d];})).find(q=>!blocked(q[0],q[1],.3));if(p){player.x=p[0];player.y=p[1];}window.__sp={a,x:e.x,y:e.y};return 0;}return a.committed?Math.hypot(e.x-window.__sp.x,e.y-window.__sp.y):0;})()`)||0);return best<.3;});T(best>=.3,'치기 직전에 내딛는 걸음이 남음 '+best.toFixed(2));}
 // 받아치기
 let par=false;for(let k=0;k<3&&!par;k++){run('window.__hurts=[]');await play(10,()=>{par=run(`(()=>{const a=window.__e.attack;player.guard=false;if(a?.r4093&&!a.committed){const l=a.castWindup150-a.elapsed;if(l<.1&&l>0){player.guard=true;player.parry=.25;}}return window.__hurts.some(q=>q[3]==='parried'&&q[2]==='boss')})()`);return !par;});}
 T(par&&run(`${D}.inspect().stagger`)>.8,'받아치면 자세가 무너짐');run('player.guard=false');
 // 빈틈에 베어야 깊다
 {let shut=0,open=0;const cut=()=>run(`(()=>{const e=window.__e;e.hp=e.maxHp*${cutAt};const h=e.hp;hitEnemy(e,40,{});return h-e.hp})()`);await play(20,()=>{const q=run('(()=>{const a=window.__e.attack;return a?.r4093?[a.elapsed,a.castWindup150+(a.r4093.again||0)+a.r4093.active]:null})()');if(q&&!shut&&q[0]>.2&&q[0]<.5)shut=cut();if(q&&!open&&q[0]>q[1]+.1)open=cut();return !(shut&&open);});T(shut>0&&open>0&&shut/open>.25&&shut/open<.45,'같은 한 칼이 빈틈 밖에서는 얕음 '+(shut/open).toFixed(2));}
 // 카메라는 둘 사이로
 {const q=[];for(let k=0;k<12&&!q.length;k++){await play(.5);if(run(`${SC}.inspect().mode`)==='fight')q.push(...run(`(()=>{for(let i=0;i<60;i++){tick(1/60);if(typeof cameraTick==='function')cameraTick(1/60);}const c=${SC}.inspect().cam,e=window.__e;return[c.x,c.y,e.x-player.x,e.y-player.y,c.z]})()`));}
  T(q.length&&Math.hypot(q[0],q[1])>.05&&Math.hypot(q[0],q[1])<=2.2&&(q[0]-q[1])*(q[2]-q[3])>=-1e-6&&Math.abs(q[4]-1)<.05,'장면의 카메라가 둘 사이로 조금 기울고 확대는 그대로 '+q.map(v=>v.toFixed(2)).join());}
 // 국면이 바뀌는 동안 멈춤
 {let seen=false;run('window.__watch=()=>{}');for(let i=0;i<60&&!seen;i++){run('window.__e.hp=Math.min(window.__e.hp,window.__e.maxHp*.6)');await G.step(.1);seen=run(`${SC}.inspect().mode`)==='turn';}const a=run('!window.__e.attack');T(seen&&a,'국면이 바뀌는 장면 동안 치던 것을 멈춤 '+seen);}
 if(extra)await extra({G,run,play,T});
 // 끄기·다른 보스
 run(`${D}.set(false);window.__cur=null;window.__log=[]`);for(let i=0;i<8&&run(`${SC}.inspect().mode`)!=='fight';i++)await G.step(1);await G.step(10,()=>{run('(()=>{const a=window.__e.attack;if(a&&a.r4093)window.__log.push(1)})()');});T(run('window.__log.length')===0&&run(`${D}.owns(window.__e)`)===false,'끄면 예전 싸움 그대로');run(`${D}.set(true)`);
 T(run(`${D}.owns({nativeId:'mb-none',hp:5,midboss:true})`)===false,'표에 없는 보스는 건드리지 않음');
 T(run(`${D}.inspect().stats.errors`)===0,'오류 없음 '+run(`${D}.inspect().lastError`));
 console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);
}catch(e){console.log('✗ '+(e?.stack||e));process.exit(1);}};
