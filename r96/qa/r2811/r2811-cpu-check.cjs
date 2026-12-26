// R2811 옷자락 조각을 겹겹이 두른 새 몸(시간수문장 31·32·35·45·48, 옥상으로 돌아온 기억 잔향)과 총신 팔을 따로 지은 다음 자리를 노리는 사격 CPU 검사. 재는 것은 ../mob3d/hull.cjs, 뻗은 팔은 ../r2805/reach.cjs. 한 종만: node r2811-cpu-check.cjs <종류>
const L=[
 {kind:'gate31',name:'시간수문장 31',zone:'kair09',glb:'assets/mob3d/r2811-kair09-time-gatekeeper-31.glb',art:'assets/r1395/160-kair09-time-gatekeeper-31/',others:['상위수문장 49','대수문장 01'],turn:40},
 {kind:'gate35',name:'시간수문장 35',zone:'kair09',glb:'assets/mob3d/r2811-kair09-time-gatekeeper-35.glb',art:'assets/r1395/164-kair09-time-gatekeeper-35/',others:['상위수문장 49','대수문장 01'],turn:40},
 {kind:'gate45',name:'시간수문장 45',zone:'kair02',glb:'assets/mob3d/r2811-kair02-time-gatekeeper-45.glb',art:'assets/r1395/177-kair02-time-gatekeeper-45/',others:['상위수문장 49','대수문장 01'],turn:40},
 {kind:'gate32',name:'시간수문장 32',zone:'kair09',glb:'assets/mob3d/r2811-kair09-time-gatekeeper-32.glb',art:'assets/r1395/161-kair09-time-gatekeeper-32/',others:['상위수문장 49','대수문장 01'],turn:40},
 {kind:'relief166',name:'옥상으로 돌아온 기억 잔향',zone:'murder03',glb:'assets/mob3d/r2811-murder03-rooftop-memory-echo.glb',art:'assets/r1395/120-murder03-rooftop-memory-echo-1/',turn:40},
 {kind:'relief241',name:'다음 자리를 노리는 사격',zone:'u201',glb:'assets/mob3d/r2811-next-seat-shot.glb',art:'assets/r1394/16-next-seat-shot/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'gate48',name:'시간수문장 48',zone:'kair02',glb:'assets/mob3d/r2811-kair02-time-gatekeeper-48.glb',art:'assets/r1395/180-kair02-time-gatekeeper-48/',others:['상위수문장 49','대수문장 01'],turn:40},
 {kind:'relief252',name:'성벽과 시곗바늘의 잔해',zone:'kair05',glb:'assets/mob3d/r2811-wall-clockhand-wreck.glb',art:'assets/r1394/13-wall-clockhand-wreck/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'relief199',name:'얼굴 없는 학생',zone:'ep1a09',glb:'assets/mob3d/r2811-faceless-student.glb',art:'assets/r1452/21-faceless-student/',samong:'sz115-S06-1',sit:true,turn:45},
 {kind:'relief154',name:'붕괴선 파수병',zone:'hando02',glb:'assets/mob3d/r2811-hando02-collapse-line-sentry.glb',art:'assets/r1395/112-hando02-collapse-line-sentry/',turn:35},
];
require('../mob3d/hull.cjs')('R2811',__filename,L);
if(!process.argv[2])require('../r2805/reach.cjs')(['assets/mob3d/r2811-next-seat-shot.glb','assets/mob3d/r2811-kair02-time-gatekeeper-45.glb']).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL '+b:'뻗기 PASS 2')});
