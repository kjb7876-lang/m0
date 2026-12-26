// R2810 심사(12-26)에서 조금 모자랐던 몹 열을 고친 새 몸 CPU 검사. 재는 것은 ../mob3d/hull.cjs, 뻗은 팔은 ../r2805/reach.cjs(종이 조각·깃 몹 셋은 팔이 없어 뺌). 한 종만: node r2810-cpu-check.cjs <종류>
//  수호병 투구 볏과 붉은 천, 마네킹 몸의 검은 얼룩, 공실 표기의 손과 팔꿈치, 골렘 자루 팔의 뻗음, 명령 파동 1 배 앞의 손, 붉은 교정 표시의 종이 날, 사진 망령의 빈 머리.
const L=[
 {kind:'relief239',name:'결말 접합체',zone:'u201',glb:'assets/mob3d/r2805-ending-splice.glb',art:'assets/r1394/11-ending-splice/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief163',name:'공실 표기 잔재',zone:'murder04',glb:'assets/mob3d/r2805-murder04-vacancy-mark-remnant.glb',art:'assets/r1395/117-murder04-vacancy-mark-remnant/',sit:true,turn:50},
 {kind:'relief231',name:'붉은 교정 표시',zone:'u201',glb:'assets/mob3d/r2807-red-correction-mark.glb',art:'assets/r1394/15-red-correction-mark/',samong:'sz115-S06-1',turn:40},
 {kind:'relief238',name:'찢어진 사진의 망령',zone:'u201',glb:'assets/mob3d/r2807-torn-photo-wraith.glb',art:'assets/r1394/08-torn-photo-wraith/',samong:'sz115-S06-1',turn:35},
 {kind:'relief150a',name:'시간핵의 명령 파동 1',zone:'kair03',glb:'assets/mob3d/r2807-kair03-timecore-order-wave-1.glb',art:'assets/r1395/105-kair03-timecore-order-wave-1/',twin:'relief150',turn:45},
];
require('../mob3d/hull.cjs')('R2810',__filename,L);
if(!process.argv[2])require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);const G=L.map(m=>m.glb).filter(g=>/r2805-/.test(g));return require('../r2805/reach.cjs')(G).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗은 팔 FAIL '+b:'뻗은 팔 PASS '+G.length);});});
