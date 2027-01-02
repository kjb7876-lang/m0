/* R4437 둘만의 보스 싸움을 2부 첫 보스 교만의 잔향·제72문(솔로몬의 봉인식, ep1b01)으로. 약속은 r4097/duel-check.cjs. 손끝 거리는 보스 동작 스레드가 새 몸(R4425)에서 잰, 닿는 순간 몸 가운데에서 손끝까지(옆).
 * 이 보스는 '72 그림자 소환'과 지역의 도깨비불을 섞어 쏟던 보스라, 직접 치는 것이 대부분이어야 한다. */
require('../r4097/duel-check.cjs')({zone:'ep1b01',id:'mb-ep1b01',keep:'솔로몬의 봉인식 장면 공격',tips:{chop:.85,sweep:1.7,twin:[2,.82],crush:.79},extra:async({run,T})=>{
 const D='window.__STORYWORLD_BOSS_DUEL_R4093__',s=run(`(()=>{const P=${D}.pure.BOSSES['mb-ep1b01']?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.shape==='arc'&&P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',P.crush.shape.radius>=.7]):''})()`);
 T(s==='[true,true,true,true,true]','후리기는 넓은 부채꼴, 첫 찌르기는 곧은 줄, 덮치기는 둥근 자리 '+s);
 T(/제72문/.test(run("window.__e.name")),'제72문으로 잰 것 '+run('window.__e.name'));
}});
