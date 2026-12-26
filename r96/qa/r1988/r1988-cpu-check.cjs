// 순서표 119~131번 가운데 부조 인형(표의 card:true)으로 만든 몹의 CPU 검사. 재는 것은 ../mob3d/card.cjs 에 있고, 여기에는 몹마다 다른 값만 적는다. 한 종만: node r1988-cpu-check.cjs <종류>
require('../mob3d/card.cjs')('R1988',__filename,[
 {kind:'relief119',name:'기계화 감옥 공명기사',zone:'kair07',glb:'assets/mob3d/r1988-mechanized-prison-knight.glb',art:'assets/r1452/15-mechanized-prison-knight/',steps:true},// R1988 순서표 119
 {kind:'gate20',name:'시간수문장 20',zone:'kair07',glb:'assets/mob3d/r1990-kair07-time-gatekeeper-20.glb',art:'assets/r1395/146-kair07-time-gatekeeper-20/',others:['상위수문장 49','대수문장 01']},// R1990 순서표 121
 {kind:'gate24',name:'시간수문장 24',zone:'kair07',glb:'assets/mob3d/r1994-kair07-time-gatekeeper-24.glb',art:'assets/r1395/150-kair07-time-gatekeeper-24/',others:['상위수문장 49','대수문장 01']},// R1994 순서표 125
 {kind:'gate27',name:'시간수문장 27',zone:'kair08',glb:'assets/mob3d/r1997-kair08-time-gatekeeper-27.glb',art:'assets/r1395/154-kair08-time-gatekeeper-27/',others:['상위수문장 49','대수문장 01']},// R1997 순서표 128
 {kind:'gate29',name:'시간수문장 29',zone:'kair08',glb:'assets/mob3d/r1999-kair08-time-gatekeeper-29.glb',art:'assets/r1395/156-kair08-time-gatekeeper-29/',others:['상위수문장 49','대수문장 01']},// R1999 순서표 130
]);
