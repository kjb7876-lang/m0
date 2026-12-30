// R2817: 물건 몹 셋을 새로 지은 모델(뿌리 잔영은 R3830 으로 옮김, 표의 종류·이름·원화는 그대로)
const L=[
 {kind:'relief171',name:'기계화 복종 봉인구',zone:'cult01',glb:'assets/mob3d/r2817-mechanized-obedience-seal-orb.glb',art:'assets/r1452/16-mechanized-obedience-seal-orb/',turn:50},
 {kind:'relief150',name:'시간핵의 명령 파동',zone:'kair03',glb:'assets/mob3d/r2817-kair03-timecore-order-wave-5.glb',art:'assets/r1395/107-kair03-timecore-order-wave-5/',turn:40},
 {kind:'relief161',name:'지워진 CCTV 기록의 잔향',zone:'murder02',glb:'assets/mob3d/r2817-murder02-erased-cctv-echo-1.glb',art:'assets/r1395/116-murder02-erased-cctv-echo-1/',turn:40},
];
require('../mob3d/hull.cjs')('R2817',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);});
