// R2819: 전수조사에서 약하던 몹을 새로 지은 모델(빗속 횡단보도 잔향은 R3829 로 옮김, 표의 종류·이름·원화는 그대로)
const L=[
 {kind:'relief155',name:'기억절제 연결자',zone:'hando02',glb:'assets/mob3d/r2819-memory-excision-linker.glb',art:'assets/r1395/111-hando02-memory-excision-linker/',turn:40},
];
require('../mob3d/hull.cjs')('R2819',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);});
