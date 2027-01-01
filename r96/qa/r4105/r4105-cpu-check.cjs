/* R4105 둘만의 보스 싸움을 첫 동료의 악마잔영(dist04)으로. 약속은 r4097/duel-check.cjs. 칼끝 거리는 보스 동작 스레드가 새 몸(#2182)에서 잰 값(내딛는 만큼은 뺌) */
require('../r4097/duel-check.cjs')({zone:'dist04',id:'mb-dist04',keep:'동료의 칼 장면 공격',tips:{chop:2.8,sweep:2.7,twin:[2.6,2.9],crush:2.9},extra:async({run,T})=>{
 const s=run("(()=>{const P=window.__STORYWORLD_BOSS_DUEL_R4093__.pure.BOSSES['mb-dist04']?.moves;return P?JSON.stringify([P.crush.shape.shape,P.crush.shape.angle>=1.2,P.crush.windup>=1.4,P.crush.recovery>=2]):''})()");
 T(s==='["arc",true,true,true]','발도는 앞을 넓게 훑음: 옆걸음이 아니라 뒤로 물러서거나 막아 피함 '+s);}});
