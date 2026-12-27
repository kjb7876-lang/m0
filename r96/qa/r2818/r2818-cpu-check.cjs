// R2818: 심사에서 돌아온 다섯과 약하던 둘을 새로 지은 모델(표의 종류·이름·원화는 그대로)
const L=[
 {kind:'relief153',name:'악몽 정찰체',zone:'hando01',glb:'assets/mob3d/r2818-hando01-nightmare-scout.glb',art:'assets/r1395/110-hando01-nightmare-scout/',turn:40},
 {kind:'relief164',name:'제출되지 못한 문장',zone:'murder04',glb:'assets/mob3d/r2818-murder04-unsubmitted-sentence.glb',art:'assets/r1395/118-murder04-unsubmitted-sentence/',turn:50},
 {kind:'gate28',name:'시간수문장 28',zone:'kair08',glb:'assets/mob3d/r2818-kair08-time-gatekeeper-28.glb',art:'assets/r1395/155-kair08-time-gatekeeper-28/',sit:true,others:['상위수문장 49','대수문장 01'],turn:40},
 {kind:'gate33',name:'시간수문장 33',zone:'kair09',glb:'assets/mob3d/r2818-kair09-time-gatekeeper-33.glb',art:'assets/r1395/162-kair09-time-gatekeeper-33/',others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'gate30',name:'시간수문장 30',zone:'kair08',glb:'assets/mob3d/r2818-kair08-time-gatekeeper-30.glb',art:'assets/r1395/157-kair08-time-gatekeeper-30/',sit:true,others:['상위수문장 49','대수문장 01'],turn:45},
 {kind:'relief150b',name:'시간핵의 명령 파동 3',zone:'kair03',glb:'assets/mob3d/r2818-kair03-timecore-order-wave-3.glb',art:'assets/r1395/106-kair03-timecore-order-wave-3/',twin:'relief150',turn:40},
 {kind:'stitchedHerald',name:'피로 꿰맨 전령',zone:'dist04',glb:'assets/mob3d/r2818-stitched-herald.glb',art:'assets/r1395/053-dist04-stitched-herald/',sit:true,old:['r1317:twinned'],oldGlb:'assets/r1317/mob-twinned-messenger-3d.glb',turn:40},
];
require('../mob3d/hull.cjs')('R2818',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);return require('../r2805/reach.cjs')(L.filter(m=>['relief153','stitchedHerald'].includes(m.kind)).map(m=>m.glb));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL '+b:'뻗기 PASS')});
