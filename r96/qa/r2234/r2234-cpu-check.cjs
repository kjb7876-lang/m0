// 순서표 190~252번 가운데 부조 인형(표의 card:true)으로 만든 몹의 CPU 검사. 재는 것은 ../mob3d/card.cjs 에 있고, 여기에는 몹마다 다른 값만 적는다. 한 종만: node r2234-cpu-check.cjs <종류>
require('../mob3d/card.cjs')('R2234',__filename,[
 {kind:'relief199',name:'얼굴 없는 학생',zone:'ep1a09',glb:'assets/mob3d/r2235-faceless-student.glb',art:'assets/r1452/21-faceless-student/',steps:true,samong:true},// R2235 순서표 199
 {kind:'relief233',name:'정해진 시각에 도착하지 못한 발자국',zone:'ep1a10',glb:'assets/mob3d/r2244-late-footsteps.glb',art:'assets/r1394/06-late-footsteps/',samong:true},// R2244 순서표 233
 {kind:'relief252',name:'성벽과 시곗바늘의 잔해',zone:'kair05',glb:'assets/mob3d/r2252-wall-clockhand-wreck.glb',art:'assets/r1394/13-wall-clockhand-wreck/',steps:true,samong:true},// R2252 순서표 252
]);
