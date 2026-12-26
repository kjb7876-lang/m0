// 순서표 150~175번 가운데 부조 인형(표의 card:true)으로 만든 몹의 CPU 검사. 재는 것은 ../mob3d/card.cjs 에 있고, 여기에는 몹마다 다른 값만 적는다. 한 종만: node r2216-cpu-check.cjs <종류>
require('../mob3d/card.cjs')('R2216',__filename,[
 {kind:'relief165',name:'은폐기록 연결체',zone:'murder04',glb:'assets/mob3d/r2228-murder04-concealed-record-link.glb',art:'assets/r1395/119-murder04-concealed-record-link/'},// R2228 순서표 165
 {kind:'relief175',name:'기계화 제8단계 자비 교정관',zone:'cult02',glb:'assets/mob3d/r2232-mechanized-stage8-mercy-corrector.glb',art:'assets/r1452/17-mechanized-stage8-mercy-corrector/',steps:true},// R2232 순서표 175
]);
