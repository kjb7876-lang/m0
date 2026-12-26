// 순서표 150~175번 가운데 부조 인형(표의 card:true)으로 만든 몹의 CPU 검사. 재는 것은 ../mob3d/card.cjs 에 있고, 여기에는 몹마다 다른 값만 적는다. 한 종만: node r2216-cpu-check.cjs <종류>
require('../mob3d/card.cjs')('R2216',__filename,[
 {kind:'relief152',name:'성벽 침식 봉인병',zone:'hando01',glb:'assets/mob3d/r2217-hando01-wall-erosion-seal-soldier.glb',art:'assets/r1395/108-hando01-wall-erosion-seal-soldier/',steps:true},// R2217 순서표 152
 {kind:'relief156',name:'무명 검흔',zone:'hando02',glb:'assets/mob3d/r2221-hando02-nameless-sword-trace.glb',art:'assets/r1395/113-hando02-nameless-sword-trace/'},// R2221 순서표 156
 {kind:'relief159',name:'빗속 횡단보도의 기억 잔향',zone:'murder01',glb:'assets/mob3d/r2223-murder01-rain-crosswalk-echo-1.glb',art:'assets/r1395/115-murder01-rain-crosswalk-echo-1/',also:['끊어진 통화의 인과 잔향']},// R2223 순서표 159
 {kind:'relief163',name:'공실 표기 잔재',zone:'murder04',glb:'assets/mob3d/r2226-murder04-vacancy-mark-remnant.glb',art:'assets/r1395/117-murder04-vacancy-mark-remnant/',steps:true},// R2226 순서표 163
 {kind:'relief164',name:'제출되지 못한 문장',zone:'murder04',glb:'assets/mob3d/r2227-murder04-unsubmitted-sentence.glb',art:'assets/r1395/118-murder04-unsubmitted-sentence/'},// R2227 순서표 164
 {kind:'relief165',name:'은폐기록 연결체',zone:'murder04',glb:'assets/mob3d/r2228-murder04-concealed-record-link.glb',art:'assets/r1395/119-murder04-concealed-record-link/'},// R2228 순서표 165
 {kind:'relief171',name:'기계화 복종 봉인구',zone:'cult01',glb:'assets/mob3d/r2231-mechanized-obedience-seal-orb.glb',art:'assets/r1452/16-mechanized-obedience-seal-orb/'},// R2231 순서표 171
 {kind:'relief150a',name:'시간핵의 명령 파동 1',zone:'kair03',glb:'assets/mob3d/r2216-kair03-timecore-order-wave-1.glb',art:'assets/r1395/105-kair03-timecore-order-wave-1/',twin:'relief150'},// R2216 순서표 150 의 다른 원화
]);
