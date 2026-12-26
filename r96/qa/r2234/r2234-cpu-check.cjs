// 순서표 190~252번 가운데 부조 인형(표의 card:true)으로 만든 몹의 CPU 검사. 재는 것은 ../mob3d/card.cjs 에 있고, 여기에는 몹마다 다른 값만 적는다. 한 종만: node r2234-cpu-check.cjs <종류>
require('../mob3d/card.cjs')('R2234',__filename,[
 {kind:'relief199',name:'얼굴 없는 학생',zone:'ep1a09',glb:'assets/mob3d/r2235-faceless-student.glb',art:'assets/r1452/21-faceless-student/',steps:true,samong:true},// R2235 순서표 199
 {kind:'relief205',name:'규칙을 어기지 않는 마네킹',zone:'ep1b08',glb:'assets/mob3d/r2238-rule-keeping-mannequin.glb',art:'assets/r1394/20-rule-keeping-mannequin/',steps:true,samong:true},// R2238 순서표 205
 {kind:'relief233',name:'정해진 시각에 도착하지 못한 발자국',zone:'ep1a10',glb:'assets/mob3d/r2244-late-footsteps.glb',art:'assets/r1394/06-late-footsteps/',samong:true},// R2244 순서표 233
]);
