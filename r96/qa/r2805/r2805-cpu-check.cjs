// R2805 때리는 순간 팔·무기가 사라져 보이던 몹 셋의 새 몸 CPU 검사. 재는 것은 ../mob3d/hull.cjs, 뻗은 팔은 reach.cjs. 한 종만: node r2805-cpu-check.cjs <종류>
//  팔·다리·무기는 공격 원화에서 곧게 뻗은 것을 따로 떠서 지어 달았다(사용자 12-26 "모든몹 3d화해줘 고품질로").
const L=[
 {kind:'drillKnight',name:'최초명령 훈련파동',zone:'kair01',glb:'assets/mob3d/r2805-first-order-drill-knight.glb',art:'assets/r1395/104-kair01-first-order-drill-wave/',others:['기계태엽 기사']},
 {kind:'relief208',name:'불면병동 무안 환자',zone:'u201',glb:'assets/mob3d/r2805-insomnia-faceless-patient.glb',art:'assets/r1394/24-insomnia-faceless-patient/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'stitchedHerald',name:'피로 꿰맨 전령',zone:'dist04',glb:'assets/mob3d/r2805-stitched-herald.glb',art:'assets/r1395/053-dist04-stitched-herald/',sit:true,old:['r1317:twinned'],oldGlb:'assets/r1317/mob-twinned-messenger-3d.glb',turn:40},
];
require('../mob3d/hull.cjs')('R2805',__filename,L);
if(!process.argv[2]){const G=L.map(m=>m.glb);require('../r2801/fold.cjs')(G).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);return require('./reach.cjs')(G);}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗은 팔 FAIL '+b:'뻗은 팔 PASS '+L.length);});}
