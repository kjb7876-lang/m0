// 순서표 190~252번 가운데 부조 인형(표의 card:true)으로 만든 몹의 CPU 검사. 재는 것은 ../mob3d/card.cjs 에 있고, 여기에는 몹마다 다른 값만 적는다. 한 종만: node r2234-cpu-check.cjs <종류>
require('../mob3d/card.cjs')('R2234',__filename,[
 {kind:'relief199',name:'얼굴 없는 학생',zone:'ep1a09',glb:'assets/mob3d/r2235-faceless-student.glb',art:'assets/r1452/21-faceless-student/',steps:true,samong:true},// R2235 순서표 199
 {kind:'relief227',name:'폭격기억 사이보그 사냥개',zone:'u201',glb:'assets/mob3d/r2242-bomb-memory-cyber-hound.glb',art:'assets/r1452/20-bomb-memory-cyber-hound/',steps:true,samong:true},// R2242 순서표 227
 {kind:'relief233',name:'정해진 시각에 도착하지 못한 발자국',zone:'ep1a10',glb:'assets/mob3d/r2244-late-footsteps.glb',art:'assets/r1394/06-late-footsteps/',samong:true},// R2244 순서표 233
 {kind:'relief235',name:'관람석의 시선',zone:'ep1a10',glb:'assets/mob3d/r2245-stand-gaze.glb',art:'assets/r1394/07-stand-gaze/',steps:true,samong:true},// R2245 순서표 235
 {kind:'relief238',name:'찢어진 사진의 망령',zone:'ep1a10',glb:'assets/mob3d/r2246-torn-photo-wraith.glb',art:'assets/r1394/08-torn-photo-wraith/',samong:true},// R2246 순서표 238
 {kind:'relief240',name:'서로의 결말을 먹는 도시',zone:'ep1a10',glb:'assets/mob3d/r2248-city-eating-endings.glb',art:'assets/r1394/10-city-eating-endings/',steps:true,samong:true},// R2248 순서표 240
 {kind:'relief249',name:'막힌 이름들',zone:'ep1a10',glb:'assets/mob3d/r2251-sealed-names.glb',art:'assets/r1394/12-sealed-names/',steps:true,quick:0.14,samong:true},// R2251 순서표 249
]);
