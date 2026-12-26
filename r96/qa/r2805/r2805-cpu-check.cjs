// R2805 때리는 순간 팔·무기가 사라져 보이던 몹 열하나의 새 몸 CPU 검사. 재는 것은 ../mob3d/hull.cjs, 뻗은 팔은 reach.cjs. 한 종만: node r2805-cpu-check.cjs <종류>
//  팔·다리·무기는 공격 원화에서 곧게 뻗은 것을 따로 떠서 지어 달았다(사용자 12-26 "모든몹 3d화해줘 고품질로").
const L=[
 {kind:'drillKnight',name:'최초명령 훈련파동',zone:'kair01',glb:'assets/mob3d/r2805-first-order-drill-knight.glb',art:'assets/r1395/104-kair01-first-order-drill-wave/',others:['기계태엽 기사']},
 {kind:'relief208',name:'불면병동 무안 환자',zone:'u201',glb:'assets/mob3d/r2805-insomnia-faceless-patient.glb',art:'assets/r1394/24-insomnia-faceless-patient/',samong:'sz115-S06-1',sit:true,turn:35},
 {kind:'relief239',name:'결말 접합체',zone:'u201',glb:'assets/mob3d/r2805-ending-splice.glb',art:'assets/r1394/11-ending-splice/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief252',name:'성벽과 시곗바늘의 잔해',zone:'u201',glb:'assets/mob3d/r2805-wall-clockhand-wreck.glb',art:'assets/r1394/13-wall-clockhand-wreck/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief119',name:'기계화 감옥 공명기사',zone:'kair07',glb:'assets/mob3d/r2805-mechanized-prison-knight.glb',art:'assets/r1452/15-mechanized-prison-knight/',sit:true,turn:50},
 {kind:'relief163',name:'공실 표기 잔재',zone:'murder04',glb:'assets/mob3d/r2805-murder04-vacancy-mark-remnant.glb',art:'assets/r1395/117-murder04-vacancy-mark-remnant/',sit:true,turn:50},
 {kind:'relief205',name:'규칙을 어기지 않는 마네킹',zone:'u201',glb:'assets/mob3d/r2805-rule-keeping-mannequin.glb',art:'assets/r1394/20-rule-keeping-mannequin/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief193',name:'기운 누더기 골렘',zone:'u201',glb:'assets/mob3d/r2805-patched-rag-golem.glb',art:'assets/r1394/17-patched-rag-golem/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'fallenSentinel',name:'중간보스 · 쓰러진 수호병',zone:'ep1a09b',glb:'assets/mob3d/r2805-fallen-sentinel.glb',art:'assets/r1395/212-fallen-sentinel-mid/',sit:true,others:['쓰러진 수호병','쓰러진 수호병 증원','거미줄에 묶인 수호병','되살아난 수호기사','보라검 추격천사'],turn:50},
 {kind:'stitchedHerald',name:'피로 꿰맨 전령',zone:'dist04',glb:'assets/mob3d/r2805-stitched-herald.glb',art:'assets/r1395/053-dist04-stitched-herald/',sit:true,old:['r1317:twinned'],oldGlb:'assets/r1317/mob-twinned-messenger-3d.glb',turn:40},
 {kind:'blindCultist',name:'흑장미 눈가린 신도',zone:'cult01',glb:'assets/mob3d/r2805-blindfold-cultist.glb',art:'assets/r1392/01-blindfold-cultist/',sit:true,old:['r1317:rose'],oldGlb:'assets/r1317/sw-glb-rose.glb',turn:40},
];
require('../mob3d/hull.cjs')('R2805',__filename,L);
if(!process.argv[2]){const G=L.map(m=>m.glb);require('../r2801/fold.cjs')(G).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);return require('./reach.cjs')(G);}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗은 팔 FAIL '+b:'뻗은 팔 PASS '+L.length);});}
