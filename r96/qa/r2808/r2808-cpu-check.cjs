// R2808 때리는 순간 팔이 뻗지 않던 두 발 몹 다섯의 새 몸 CPU 검사. 재는 것은 ../mob3d/hull.cjs, 뻗은 팔은 ../r2805/reach.cjs. 한 종만: node r2808-cpu-check.cjs <종류>
//  이미 심사를 넘었지만 모델 126개를 재 보니 팔이 몸에 붙어 있어, R2805 처럼 팔·다리를 공격 원화에서 떠서 지어 달았다(사용자 12-26 "전수조사해서 퀄리티 계속업해줘").
const L=[
 {kind:'relief220',name:'외계 침공군',zone:'u201',glb:'assets/mob3d/r2808-alien-invader.glb',art:'assets/r1394/05-alien-invader/',samong:'sz115-S06-1',sit:true,turn:45},
 {kind:'relief200',name:'칠판을 벗어난 글씨',zone:'u201',glb:'assets/mob3d/r2808-chalk-escaped-writing.glb',art:'assets/r1394/03-chalk-escaped-writing/',samong:'sz115-S06-1',sit:true,turn:45},
 {kind:'relief203',name:'다시 일으켜 세워진 도전자',zone:'u201',glb:'assets/mob3d/r2808-re-raised-challenger.glb',art:'assets/r1394/18-re-raised-challenger/',samong:'sz115-S06-1',sit:true,turn:50},
 {kind:'relief152',name:'성벽 침식 봉인병',zone:'hando01',glb:'assets/mob3d/r2808-hando01-wall-erosion-seal-soldier.glb',art:'assets/r1395/108-hando01-wall-erosion-seal-soldier/',sit:true,turn:45},
 {kind:'samRopeSparrer',name:'검은 고리의 대련생',zone:'ep1a09',glb:'assets/mob3d/r2808-samong-black-loop-sparrer.glb',art:'assets/r1394/19-black-loop-sparrer/',samong:'sz115-S03-3',others:['흑백 잔상의 투사'],sit:true,turn:50},
];
require('../mob3d/hull.cjs')('R2808',__filename,L);
if(!process.argv[2]){const G=L.map(m=>m.glb);require('../r2801/fold.cjs')(G).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);return require('../r2805/reach.cjs')(G);}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗은 팔 FAIL '+b:'뻗은 팔 PASS '+L.length);});}
