/* R4440 둘만의 보스 싸움을 나태의 껍데기 파수(ep1b02)로. 약속은 r4097/duel-check.cjs. 머리판 끝 거리는 보스 동작 스레드가 새 몸(R4426)에서 잰, 닿는 순간 몸 가운데에서 끝까지(옆).
 * 기어다니는 무거운 껍데기라 걸음은 짧고 준비는 길다. 같은 지역의 나태에 잠식된 남자와 무대를 이어 쓴다. */
require('../r4097/duel-check.cjs')({zone:'ep1b02',id:'mb-ep1b02',keep:'쓰레기 산 장면 공격',tips:{chop:1.25,sweep:1.5,twin:[1.7,1.25],crush:1.15},extra:async({run,T})=>{
 const D='window.__STORYWORLD_BOSS_DUEL_R4093__',s=run(`(()=>{const P=${D}.pure.BOSSES['mb-ep1b02']?.moves;return P?JSON.stringify([P.crush.windup>=1.45,P.crush.recovery>=1.9,P.sweep.shape.shape==='arc'&&P.sweep.shape.angle>=1.2,P.twin.shape.shape==='capsule',P.crush.shape.radius>=.7]):''})()`);
 T(s==='[true,true,true,true,true]','휩쓸기는 넓은 부채꼴, 첫 치기는 곧은 줄, 덮치기는 둥근 자리 '+s);
 T(/껍데기 파수/.test(run("window.__e.name")),'껍데기 파수로 잰 것 '+run('window.__e.name'));
}});
