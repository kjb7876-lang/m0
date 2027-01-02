/* R4443 둘만의 보스 싸움을 금이 간 비교잔영(ep1b03)으로. 약속은 r4097/duel-check.cjs. 손끝 거리는 보스 동작 스레드가 새 몸(#2219)에서 잰, 닿는 순간 몸 가운데에서 끝까지.
 * 무기 없이 떠 있는 잔영이라 두 손으로 치고, 평소 숨어 있던 가면 조각이 예고를 알린다. 같은 지역의 레비아탄과 무대를 이어 쓴다. */
require('../r4097/duel-check.cjs')({zone:'ep1b03',id:'mb-ep1b03',keep:'목을 감은 뱀 장면 공격',tips:{chop:1.4,sweep:1.35,twin:[1.5,1.4],crush:1.4},extra:async({run,T})=>{
 const D='window.__STORYWORLD_BOSS_DUEL_R4093__',s=run(`(()=>{const P=${D}.pure.BOSSES['mb-ep1b03']?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.shape==='arc'&&P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',P.crush.shape.radius>=.7]):''})()`);
 T(s==='[true,true,true,true,true]','쓸기는 넓은 부채꼴, 첫 치기는 곧은 줄, 덮치기는 둥근 자리 '+s);
 T(/비교잔영/.test(run("window.__e.name")),'비교잔영으로 잰 것 '+run('window.__e.name'));
}});
