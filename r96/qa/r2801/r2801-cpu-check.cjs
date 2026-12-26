// R2801 옆모습이 뭉개지던 떠다니는 몹 열여덟을 다시 깎은 입체 몸의 CPU 검사. 재는 것은 ../mob3d/hull.cjs. 한 종만: node r2801-cpu-check.cjs <종류>
//  옆 원화가 실은 비스듬한 앞모습이라 몸 옆이 찌그러지던 것, 쓰러질 때만 내려가야 할 옆자락이 서 있을 때에도 내려앉아 겉이 안으로 뒤집히던 것을 함께 막는다.
const L=[
 {kind:'gate19',name:'시간수문장 19',zone:'kair07',glb:'assets/mob3d/r2801-kair07-time-gatekeeper-19.glb',art:'assets/r1395/145-kair07-time-gatekeeper-19/',sit:true,others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'gate23',name:'시간수문장 23',zone:'kair07',glb:'assets/mob3d/r2801-kair07-time-gatekeeper-23.glb',art:'assets/r1395/149-kair07-time-gatekeeper-23/',others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'gate28',name:'시간수문장 28',zone:'kair08',glb:'assets/mob3d/r2801-kair08-time-gatekeeper-28.glb',art:'assets/r1395/155-kair08-time-gatekeeper-28/',sit:true,others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'gate29',name:'시간수문장 29',zone:'kair08',glb:'assets/mob3d/r2801-kair08-time-gatekeeper-29.glb',art:'assets/r1395/156-kair08-time-gatekeeper-29/',others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'gate30',name:'시간수문장 30',zone:'kair08',glb:'assets/mob3d/r2801-kair08-time-gatekeeper-30.glb',art:'assets/r1395/157-kair08-time-gatekeeper-30/',sit:true,others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'gate31',name:'시간수문장 31',zone:'kair09',glb:'assets/mob3d/r2801-kair09-time-gatekeeper-31.glb',art:'assets/r1395/160-kair09-time-gatekeeper-31/',sit:true,others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'gate33',name:'시간수문장 33',zone:'kair09',glb:'assets/mob3d/r2801-kair09-time-gatekeeper-33.glb',art:'assets/r1395/162-kair09-time-gatekeeper-33/',others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'gate35',name:'시간수문장 35',zone:'kair09',glb:'assets/mob3d/r2801-kair09-time-gatekeeper-35.glb',art:'assets/r1395/164-kair09-time-gatekeeper-35/',others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'gate45',name:'시간수문장 45',zone:'kair02',glb:'assets/mob3d/r2801-kair02-time-gatekeeper-45.glb',art:'assets/r1395/177-kair02-time-gatekeeper-45/',others:['상위수문장 49','대수문장 01'],turn:50},
 {kind:'relief156',name:'무명 검흔',zone:'hando02',glb:'assets/mob3d/r2801-hando02-nameless-sword-trace.glb',art:'assets/r1395/113-hando02-nameless-sword-trace/',turn:50},
 {kind:'relief159',name:'빗속 횡단보도의 기억 잔향',zone:'murder01',glb:'assets/mob3d/r2801-murder01-rain-crosswalk-echo-1.glb',art:'assets/r1395/115-murder01-rain-crosswalk-echo-1/',turn:50},
 {kind:'relief164',name:'제출되지 못한 문장',zone:'murder04',glb:'assets/mob3d/r2801-murder04-unsubmitted-sentence.glb',art:'assets/r1395/118-murder04-unsubmitted-sentence/',turn:50},
 {kind:'relief171',name:'기계화 복종 봉인구',zone:'cult01',glb:'assets/mob3d/r2801-mechanized-obedience-seal-orb.glb',art:'assets/r1452/16-mechanized-obedience-seal-orb/',turn:50},
 {kind:'gate20',name:'시간수문장 20',zone:'kair07',glb:'assets/mob3d/r2801-kair07-time-gatekeeper-20.glb',art:'assets/r1395/146-kair07-time-gatekeeper-20/',others:['상위수문장 49','대수문장 01']},
 {kind:'gate32',name:'시간수문장 32',zone:'kair09',glb:'assets/mob3d/r2801-kair09-time-gatekeeper-32.glb',art:'assets/r1395/161-kair09-time-gatekeeper-32/',sit:true,others:['상위수문장 49','대수문장 01']},
 {kind:'relief162',name:'새빛호텔 화재 기록의 잔향',zone:'murder02',glb:'assets/mob3d/r2801-saebit-hotel-fire-echo.glb',art:'assets/r1452/11-saebit-hotel-fire-echo/'},
 {kind:'relief207',name:'박수치는 객석의 잔영',zone:'u201',glb:'assets/mob3d/r2801-applause-stand-afterimage.glb',art:'assets/r1394/25-applause-stand-afterimage/',samong:'sz115-S06-1'},
 {kind:'relief246',name:'종이 형상',zone:'u201',glb:'assets/mob3d/r2801-paper-figure.glb',art:'assets/r1452/22-paper-figure/',samong:'sz115-S06-1'},
];
require('../mob3d/hull.cjs')('R2801',__filename,L);
if(!process.argv[2])require('./fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);});
