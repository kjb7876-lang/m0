/* R4107 둘만의 보스 싸움을 전령의 그림자(dist05)로. 약속은 r4097/duel-check.cjs. 칼끝 거리는 보스 동작 스레드가 새 몸(#2186)에서 잰 값(내딛는 만큼은 뺌) */
require('../r4097/duel-check.cjs')({zone:'dist05',id:'mb-dist05',keep:'전령의 장면 공격',tips:{chop:2,sweep:2,twin:[2,2],crush:2.5},extra:async({run,T})=>{
 const s=run("(()=>{const P=window.__STORYWORLD_BOSS_DUEL_R4093__.pure.BOSSES['mb-dist05']?.moves;return P?JSON.stringify([P.crush.shape.shape,P.crush.shape.radius<=.5,P.sweep.shape.angle>=1.2,P.crush.windup>=1.4,P.crush.recovery>=2]):''})()");
 T(s==='["capsule",true,true,true,true]','뼈팔 뻗기는 좁은 곧은 줄이라 옆걸음으로 비킴 '+s);}});
