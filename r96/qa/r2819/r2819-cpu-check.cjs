// R2819: 전수조사에서 약하던 네 몹을 새로 지은 모델(표의 종류·이름·원화는 그대로)
const L=[
 {kind:'relief155',name:'기억절제 연결자',zone:'hando02',glb:'assets/mob3d/r2819-memory-excision-linker.glb',art:'assets/r1395/111-hando02-memory-excision-linker/',turn:40},
 {kind:'relief159',name:'빗속 횡단보도의 기억 잔향',zone:'murder01',glb:'assets/mob3d/r2819-rain-crosswalk-echo.glb',art:'assets/r1395/115-murder01-rain-crosswalk-echo-1/',turn:45},
 {kind:'drillKnight',name:'최초명령 훈련파동',zone:'kair01',glb:'assets/mob3d/r2819-first-order-drill-knight.glb',art:'assets/r1395/104-kair01-first-order-drill-wave/',others:['기계태엽 기사'],turn:45},
 {kind:'relief220',name:'외계 침공군',zone:'u201',glb:'assets/mob3d/r2819-alien-invader.glb',art:'assets/r1394/05-alien-invader/',samong:'sz115-S06-1',sit:true,turn:45},
];
require('../mob3d/hull.cjs')('R2819',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);return require('../r2805/reach.cjs')(L.filter(m=>['drillKnight','relief220'].includes(m.kind)).map(m=>m.glb));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL '+b:'뻗기 PASS')});
