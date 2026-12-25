// R1743 길 위의 장치(R1674)는 적이 한꺼번에 모여드는 문턱(집결실 입구 감지점)에서 떨어져 있어야 한다.
// 문턱 가까이 놓이면 장치를 치러 다가간 순간 집결이 먼저 터져, 장치가 붙들 분대가 없어진다(고요의 성채에서 실제로 일어남).
// 진짜 게임(빌드된 site)을 Node 안에서 켜서 잰다. 그림·GPU·손맛 검증은 아니다.
const {openGame}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d)));};
const ZONES=['kair08','ep1b04','cult03','kair09'],
 /* 고요의 성채에서 실제로 장치가 문턱 앞에 놓였을 때 적이 선 자리(드문드문 선 적은 들어갈 때마다 자리가 다르다) */
 CROWD=[[71,72],[86,36],[31,72],[85,9],[58,72.9],[44.9,71.5],[30.1,71.5],[31,72.9],[16,12],[71,58],[43,9],[31,57],[38,32],[63.5,76.5],[95,22],[82.5,48.5],[28.5,35.5],[36.5,76.5],[49.5,12.5],[74.5,65.5],[76.5,13.5],[71.7,71.2],[87,35.8],[31.9,72.6],[85.3,10],[70.5,58.9],[42,9.4],[30,56.6],[37.5,31.1],[63.8,75.5],[95.9,21.4],[83.5,48.6],[29.2,36.3],[35.9,77.4],[48.8,13.3],[3.5,2.5],[11.5,76.5],[45.5,8.5],[21.5,37.5]],
 REACH=1.7;/* 근접 영웅이 장치를 칠 수 있는 거리 */
(async()=>{const G=await openGame(),{run,go,step}=G;await G.settle();const near=[],none=[];
 for(const z of ZONES){await go(z);if(z==='kair09'){const N='__STORYWORLD_MAP_NODE_R1674__';run(`${N}.set({on:false})`);await step(.2);run(`${N}.set({on:true})`);for(let i=0;i<20;i++){run(`${JSON.stringify(CROWD)}.forEach(([x,y],i)=>{const e=room.enemies[i];if(e){e.x=x;e.y=y;}})`);await step(1/30);}}else await step(.9);const o=JSON.parse(run(`JSON.stringify((()=>{const p=room.props.find(p=>p.r1674Node),W=room.exploration.worldWardR81,b=W.gatherBounds;if(!p)return null;return{x:p.x,y:p.y,triggers:(W.rallyTriggers||[]).length,gap:Math.min(99,...(W.rallyTriggers||[]).map(t=>Math.hypot(t.x-p.x,t.y-p.y)-(t.r||2.2)),Math.hypot(W.gatherAnchor.x-p.x,W.gatherAnchor.y-p.y)-5.5,Math.hypot(Math.max(b[0]-.5-p.x,0,p.x-b[2]-.5),Math.max(b[1]-.5-p.y,0,p.y-b[3]-.5)))}})())`));
  if(o)console.log('   '+z,o.x.toFixed(1),o.y.toFixed(1),'문턱까지',o.gap.toFixed(1));if(!o||!o.triggers)none.push(z);else if(o.gap<REACH*2)near.push([z,+o.x.toFixed(1),+o.y.toFixed(1),+o.gap.toFixed(2)]);}
 ok('들어간 지역 모두 장치와 집결 문턱이 있다',!none.length,none);
 ok('장치 둘레 어디에 서서 쳐도 집결 문턱을 밟지 않는다',!near.length,near);
 const trip=JSON.parse(run(`JSON.stringify((()=>{const t=room.exploration.worldWardR81.rallyTriggers[0];return{r:t.r,x:t.x,y:t.y}})())`));ok('문턱 넓이는 그대로다(2.2칸)',trip.r===2.2,trip);
 const n=checks.filter(Boolean).length;console.log(`R1743 device ${n}/${checks.length} 통과`);process.exit(n===checks.length?0:1);})().catch(e=>{console.error(e);process.exit(1);});
