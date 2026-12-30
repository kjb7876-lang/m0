// R2801 옆모습이 뭉개지던 떠다니는 몹 열여덟을 다시 깎은 입체 몸의 CPU 검사. 재는 것은 ../mob3d/hull.cjs. 한 종만: node r2801-cpu-check.cjs <종류>
//  옆 원화가 실은 비스듬한 앞모습이라 몸 옆이 찌그러지던 것, 쓰러질 때만 내려가야 할 옆자락이 서 있을 때에도 내려앉아 겉이 안으로 뒤집히던 것을 함께 막는다.
const L=[
 {kind:'relief246',name:'종이 형상',zone:'u201',glb:'assets/mob3d/r2801-paper-figure.glb',art:'assets/r1452/22-paper-figure/',samong:'sz115-S06-1'},
 {kind:'relief156',name:'무명 검흔',zone:'hando02',glb:'assets/mob3d/r2801-hando02-nameless-sword-trace.glb',art:'assets/r1395/113-hando02-nameless-sword-trace/',turn:50},
];
require('../mob3d/hull.cjs')('R2801',__filename,L);
if(!process.argv[2])require('./fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);});
