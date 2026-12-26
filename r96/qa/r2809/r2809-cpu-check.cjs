// R2809 팔·창이 몸에 붙어 있어 무엇으로 때리는지 보이지 않던 떠다니는 몹 둘의 새 몸 CPU 검사. 재는 것은 ../mob3d/hull.cjs, 뻗은 팔은 ../r2805/reach.cjs. 한 종만: node r2809-cpu-check.cjs <종류>
//  팔과 창을 공격 원화에서 떠서 어깨에 달았다(tools/r2793/fl.py 의 limb, 사용자 12-26 "전수조사해서 퀄리티 계속업해줘").
const L=[
 {kind:'relief158',name:'백은 없는 그림자',zone:'hando03',glb:'assets/mob3d/r2809-shadow-without-white.glb',art:'assets/r1390/03-shadow-without-white/',turn:45},
 {kind:'relief207',name:'박수치는 객석의 잔영',zone:'u201',glb:'assets/mob3d/r2809-applause-stand-afterimage.glb',art:'assets/r1394/25-applause-stand-afterimage/',samong:'sz115-S06-1',turn:35},
];
require('../mob3d/hull.cjs')('R2809',__filename,L);
if(!process.argv[2]){const G=L.map(m=>m.glb);require('../r2801/fold.cjs')(G).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL '+b:'옆자락 PASS '+L.length);return require('../r2805/reach.cjs')(G);}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗은 팔 FAIL '+b:'뻗은 팔 PASS '+L.length);});}
