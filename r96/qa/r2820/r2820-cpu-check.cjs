// R2820: 네 다리로 걷는 사몽 몹 넷을 조각으로 새로 지은 모델(표의 종류·이름·원화는 그대로)
const L=[
 {kind:'relief235',name:'관람석의 시선',zone:'u201',glb:'assets/mob3d/r2820-stand-gaze.glb',art:'assets/r1394/07-stand-gaze/',samong:'sz115-S06-1',sit:true,turn:30},
 {kind:'relief240',name:'서로의 결말을 먹는 도시',zone:'u201',glb:'assets/mob3d/r2820-city-eating-endings.glb',art:'assets/r1394/10-city-eating-endings/',samong:'sz115-S06-1',sit:true,turn:30},
 {kind:'relief249',name:'막힌 이름들',zone:'u201',glb:'assets/mob3d/r2820-sealed-names.glb',art:'assets/r1394/12-sealed-names/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'relief227',name:'폭격기억 사이보그 사냥개',zone:'u201',glb:'assets/mob3d/r2820-bomb-memory-cyber-hound.glb',art:'assets/r1452/20-bomb-memory-cyber-hound/',samong:'sz115-S06-1',sit:true,turn:25},
];
require('../mob3d/hull.cjs')('R2820',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);});
