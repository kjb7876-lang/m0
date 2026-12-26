// 순서표 190~252번 가운데 부조 인형(표의 card:true)으로 만든 몹의 CPU 검사. 재는 것은 ../mob3d/card.cjs 에 있고, 여기에는 몹마다 다른 값만 적는다. 한 종만: node r2234-cpu-check.cjs <종류>
require('../mob3d/card.cjs')('R2234',__filename,[
 {kind:'relief199',name:'얼굴 없는 학생',zone:'ep1a09',glb:'assets/mob3d/r2235-faceless-student.glb',art:'assets/r1452/21-faceless-student/',steps:true,samong:true},// R2235 순서표 199
 {kind:'relief231',name:'붉은 교정 표시',zone:'ep1a10',glb:'assets/mob3d/r2243-red-correction-mark.glb',art:'assets/r1394/15-red-correction-mark/',samong:true},// R2243 순서표 231
 {kind:'relief233',name:'정해진 시각에 도착하지 못한 발자국',zone:'ep1a10',glb:'assets/mob3d/r2244-late-footsteps.glb',art:'assets/r1394/06-late-footsteps/',samong:true},// R2244 순서표 233
 {kind:'relief238',name:'찢어진 사진의 망령',zone:'ep1a10',glb:'assets/mob3d/r2246-torn-photo-wraith.glb',art:'assets/r1394/08-torn-photo-wraith/',samong:true},// R2246 순서표 238
]);
