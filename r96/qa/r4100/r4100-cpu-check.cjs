/* R4100 둘만의 보스 싸움을 핏빛 수호로 추격자(dist03)로. 약속은 r4097/duel-check.cjs. 칼끝 거리는 보스 동작 스레드가 새 몸(#2181)에서 잰 값에서 내딛는 만큼을 뺀 것 */
require('../r4097/duel-check.cjs')({zone:'dist03',id:'mb-dist03',keep:'일곱 그림자 장면 공격',tips:{chop:2.45,sweep:3.05,twin:[3.2,2.5],crush:2.6},extra:async({run,T})=>{
 const s=run("(()=>{const P=window.__STORYWORLD_BOSS_DUEL_R4093__.pure.BOSSES['mb-dist03']?.moves;return P?JSON.stringify([P.twin.shape.shape,P.twin.shape2?.shape,P.crush.shape.shape,P.crush.shape.radius]):''})()");
 T(s==='["capsule","arc","capsule",0.5]','찌르기는 옆으로 비켜설 수 있는 좁은 줄 '+s);}});
