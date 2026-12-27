// R2821: 두 발로 걷는 몹 넷을 조각으로 새로 지은 모델(표의 종류·이름·원화는 그대로)
const L=[
 {kind:'relief252',name:'성벽과 시곗바늘의 잔해',zone:'kair05',glb:'assets/mob3d/r2821-wall-clockhand-wreck.glb',art:'assets/r1394/13-wall-clockhand-wreck/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'relief241',name:'다음 자리를 노리는 사격',zone:'u201',glb:'assets/mob3d/r2821-next-seat-shot.glb',art:'assets/r1394/16-next-seat-shot/',samong:'sz115-S06-1',sit:true,turn:40},
 {kind:'relief163',name:'공실 표기 잔재',zone:'murder04',glb:'assets/mob3d/r2821-vacancy-mark-remnant.glb',art:'assets/r1395/117-murder04-vacancy-mark-remnant/',sit:true,turn:40},
 {kind:'samRopeSparrer',name:'검은 고리의 대련생',zone:'ep1a09',samong:'sz115-S03-3',glb:'assets/mob3d/r2821-black-loop-sparrer.glb',art:'assets/r1394/19-black-loop-sparrer/',sit:true,others:['흑백 잔상의 투사'],turn:40},
];
require('../mob3d/hull.cjs')('R2821',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);return require('../r2805/reach.cjs')(L.map(m=>m.glb));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL '+b:'뻗기 PASS '+L.length);});
