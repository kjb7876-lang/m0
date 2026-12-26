// R2799 옆모습 작은 그림뿐이던 사몽 몹 둘: 화형식당 앞치마 식객, 찢긴 호외 속 사람(게임 안 이름은 '찢긴 호외의 잔향'). 옷을 입은 몸을 새로 짓는다(도구 r96/tools/r2799). 재는 것은 ../mob3d/hull.cjs. 한 종만: node r2799-cpu-check.cjs <종류>
require('../mob3d/hull.cjs')('R2799',__filename,[
 {kind:'apronDiner',name:'화형식당 앞치마 식객',zone:'u204',samong:'sz115-S04-3',glb:'assets/mob3d/r2799-apron-diner.glb',art:'assets/r200/shades/',artFile:'diner-ghoul.webp',sit:true,arm:true,others:['박수치는 객석의 잔영','불면병동 무안 환자']},
 {kind:'extraMan',name:'찢긴 호외의 잔향',zone:'last302',samong:'sz115-S05-6',glb:'assets/mob3d/r2799-torn-extra-man.glb',art:'assets/r380/mobs/',artFile:'samong-s05-wraith-officer-v2.webp',sit:true,others:['호외 신문의 밀고자 잔영','물감 철로의 유령 승객']},
]);
