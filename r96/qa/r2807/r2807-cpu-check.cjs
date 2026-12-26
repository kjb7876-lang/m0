// R2807 종이 조각·깃·옷자락으로 이루어진 몹 다섯의 새 몸 CPU 검사. 재는 것은 ../mob3d/hull.cjs. 한 종만: node r2807-cpu-check.cjs <종류>
//  깎아 만든 몸은 얇은 조각의 날이 둥글어져 미달이었다 → 원화 조각을 테두리대로 떠서 얇은 판으로 둘렀다(사용자 12-26 "모든몹 3d화해줘 고품질로").
const L=[
 {kind:'relief231',name:'붉은 교정 표시',zone:'u201',glb:'assets/mob3d/r2807-red-correction-mark.glb',art:'assets/r1394/15-red-correction-mark/',samong:'sz115-S06-1',turn:40},
 {kind:'relief238',name:'찢어진 사진의 망령',zone:'u201',glb:'assets/mob3d/r2807-torn-photo-wraith.glb',art:'assets/r1394/08-torn-photo-wraith/',samong:'sz115-S06-1',turn:35},
 {kind:'relief199',name:'얼굴 없는 학생',zone:'u201',glb:'assets/mob3d/r2807-faceless-student.glb',art:'assets/r1452/21-faceless-student/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'relief150a',name:'시간핵의 명령 파동 1',zone:'kair03',glb:'assets/mob3d/r2807-kair03-timecore-order-wave-1.glb',art:'assets/r1395/105-kair03-timecore-order-wave-1/',twin:'relief150',turn:45},
 {kind:'gate07',name:'시간수문장 07',zone:'kair05',glb:'assets/mob3d/r2807-kair05-time-gatekeeper-07.glb',art:'assets/r1395/130-kair05-time-gatekeeper-07/',others:['상위수문장 49','대수문장 01'],turn:40},
];
require('../mob3d/hull.cjs')('R2807',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);});
